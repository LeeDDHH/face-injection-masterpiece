import { useCallback, useEffect, useRef, useState } from 'react'
import type { Artwork } from './artworks'
import { activeSlots, COMPOSITE_MODES, type CompositeMode } from './compositeMode'
import { drawComposite, type SlotSource } from './compositor'
import { EYE_INDICES, MOUTH_INDICES, loadFaceLandmarker } from './faceLandmarker'
import { useI18n } from './i18n/context'
import type { Messages } from './i18n/messages'
import { fitToAspect, landmarkBounds, smoothRect, type Rect } from './geometry'

type Status =
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'error'; error: ErrorKey }

const PADDING = { eyes: 0.25, mouth: 0.4 }
const SMOOTHING = 0.45

interface Props {
  artwork: Artwork
  mode: CompositeMode
  onModeChange: (mode: CompositeMode) => void
  /** True flips the camera image the other way from the default selfie mirror. */
  flipped: boolean
  onFlippedChange: (flipped: boolean) => void
  onCapture: (blob: Blob) => void
  onBack: () => void
}

type ErrorKey = Extract<keyof Messages, `error${string}`>

/** Message key, not text, so the error re-renders in the new language after a switch. */
function describeError(err: unknown): ErrorKey {
  if (err instanceof DOMException) {
    if (err.name === 'NotAllowedError') return 'errorPermissionDenied'
    if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') return 'errorNoCamera'
    if (err.name === 'NotReadableError') return 'errorCameraBusy'
  }
  if (!window.isSecureContext) return 'errorInsecure'
  return 'errorGeneric'
}

const MODE_LABEL = { eyes: 'modeEyes', mouth: 'modeMouth', both: 'modeBoth' } as const satisfies Record<
  CompositeMode,
  keyof Messages
>

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`image load failed: ${src}`))
    img.src = src
  })
}

export function CameraScreen({ artwork, mode, onModeChange, flipped, onFlippedChange, onCapture, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { t, locale } = useI18n()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<Status>({ kind: 'loading' })
  const [faceFound, setFaceFound] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [capturing, setCapturing] = useState(false)
  const [captureFailed, setCaptureFailed] = useState(false)
  // While the photo is encoded the preview holds the captured frame, so what the user sees is
  // what they get, and the encoder does not compete with face detection for the main thread.
  const capturingRef = useRef(false)
  // The frame loop reads the mode from a ref so switching modes does not restart the camera.
  const modeRef = useRef(mode)
  useEffect(() => {
    modeRef.current = mode
  }, [mode])
  // Same for the flip, so toggling it does not restart the camera.
  const flippedRef = useRef(flipped)
  useEffect(() => {
    flippedRef.current = flipped
  }, [flipped])

  useEffect(() => {
    let cancelled = false
    let stream: MediaStream | null = null
    let frame = 0
    const video = videoRef.current!

    async function start() {
      const mediaPromise = navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        .then((m) => {
          // Track the stream as soon as it exists so cleanup always stops it,
          // even if the screen closed or the model failed meanwhile.
          stream = m
          if (cancelled) m.getTracks().forEach((t) => t.stop())
          return m
        })
      const [landmarker, painting, media] = await Promise.all([
        loadFaceLandmarker(),
        loadImage(artwork.image),
        mediaPromise,
      ])
      if (cancelled) return

      const canvas = canvasRef.current!
      video.srcObject = media
      await video.play()
      if (cancelled) return

      canvas.width = artwork.width
      canvas.height = artwork.height
      const ctx = canvas.getContext('2d')!
      const { eyes, mouth } = artwork.slots
      let eyeCrop: Rect | null = null
      let mouthCrop: Rect | null = null
      let lastVideoTime = -1
      let lastFound = false
      setStatus({ kind: 'ready' })

      const loop = () => {
        if (cancelled) return
        if (capturingRef.current) {
          frame = requestAnimationFrame(loop)
          return
        }
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          const result = landmarker.detectForVideo(video, performance.now())
          const face = result.faceLandmarks[0]
          const vw = video.videoWidth
          const vh = video.videoHeight
          const eyeBox = face ? landmarkBounds(face, EYE_INDICES, vw, vh) : null
          const mouthBox = face ? landmarkBounds(face, MOUTH_INDICES, vw, vh) : null
          if (eyeBox && mouthBox) {
            eyeCrop = smoothRect(eyeCrop, fitToAspect(eyeBox, eyes.width / eyes.height, PADDING.eyes), SMOOTHING)
            mouthCrop = smoothRect(
              mouthCrop,
              fitToAspect(mouthBox, mouth.width / mouth.height, PADDING.mouth),
              SMOOTHING,
            )
          } else {
            eyeCrop = null
            mouthCrop = null
          }
          const found = eyeCrop !== null
          if (found !== lastFound) {
            lastFound = found
            setFaceFound(found)
          }
        }
        const crops = { eyes: eyeCrop, mouth: mouthCrop }
        const slots: SlotSource[] = activeSlots(modeRef.current).map((name) => ({
          dest: artwork.slots[name],
          source: crops[name],
        }))
        drawComposite(ctx, painting, video, slots, !flippedRef.current)
        frame = requestAnimationFrame(loop)
      }
      frame = requestAnimationFrame(loop)
    }

    start().catch((err) => {
      console.error(err)
      stream?.getTracks().forEach((t) => t.stop())
      if (!cancelled) setStatus({ kind: 'error', error: describeError(err) })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
    }
  }, [artwork, attempt])

  const capture = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || capturing) return
    setCapturing(true)
    setCaptureFailed(false)
    capturingRef.current = true
    const done = (blob: Blob | null) => {
      capturingRef.current = false
      setCapturing(false)
      // null: the browser could not encode the image (e.g. out of memory). Tell the user and
      // resume the live preview so they can try again.
      if (blob) onCapture(blob)
      else setCaptureFailed(true)
    }
    try {
      // The canvas holds exactly the composite frame on screen right now.
      canvas.toBlob(done, 'image/jpeg', 0.92)
    } catch (err) {
      console.error(err)
      done(null)
    }
  }, [capturing, onCapture])

  const canCapture = status.kind === 'ready' && faceFound && !capturing

  return (
    <section className="screen camera">
      <header className="bar">
        <button className="link" onClick={onBack}>
          {t.backToSelect}
        </button>
        <span className="bar-title">{artwork.title[locale]}</span>
      </header>

      <div className="stage">
        <canvas ref={canvasRef} className="composite" aria-label={t.liveCanvasLabel} />
        <video ref={videoRef} className="hidden-video" playsInline muted />
        {status.kind === 'loading' && (
          <div className="overlay" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.loading}
          </div>
        )}
        {capturing && (
          <div className="overlay capturing" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.capturing}
          </div>
        )}
        {status.kind === 'error' && (
          <div className="overlay error" role="alert">
            <p>{t[status.error]}</p>
            <button
              className="primary"
              onClick={() => {
                setStatus({ kind: 'loading' })
                setFaceFound(false)
                setAttempt((n) => n + 1)
              }}
            >
              {t.retry}
            </button>
          </div>
        )}
      </div>

      {captureFailed ? (
        <p className="hint error" role="alert">
          {t.captureFailed}
        </p>
      ) : (
        <p className="hint" aria-live="polite">
          {status.kind === 'ready' && (faceFound ? t.hintFaceFound : t.hintNoFace)}
        </p>
      )}

      <div className="mode-picker" role="radiogroup" aria-label={t.modeGroupLabel}>
        {COMPOSITE_MODES.map((m) => (
          <button
            key={m}
            role="radio"
            aria-checked={mode === m}
            className={mode === m ? 'mode selected' : 'mode'}
            onClick={() => onModeChange(m)}
          >
            {t[MODE_LABEL[m]]}
          </button>
        ))}
      </div>

      <button
        className={flipped ? 'flip selected' : 'flip'}
        aria-pressed={flipped}
        onClick={() => onFlippedChange(!flipped)}
      >
        {t.flip}
      </button>

      <div className="actions">
        <button className="primary shutter" onClick={capture} disabled={!canCapture} aria-busy={capturing}>
          {t.shutter}
        </button>
      </div>
    </section>
  )
}
