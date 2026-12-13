import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { connectionIndices } from './geometry'

// Served from our own origin (see scripts/copy-mediapipe-wasm.mjs and public/models).
const WASM_BASE = '/mediapipe/wasm'
const MODEL_PATH = '/models/face_landmarker.task'

export const EYE_INDICES = connectionIndices([
  ...FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,
  ...FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,
])
export const MOUTH_INDICES = connectionIndices(FaceLandmarker.FACE_LANDMARKS_LIPS)

let pending: Promise<FaceLandmarker> | null = null

async function create(): Promise<FaceLandmarker> {
  const fileset = await FilesetResolver.forVisionTasks(WASM_BASE)
  const options = (delegate: 'GPU' | 'CPU') => ({
    baseOptions: { modelAssetPath: MODEL_PATH, delegate },
    runningMode: 'VIDEO' as const,
    numFaces: 1,
  })
  try {
    return await FaceLandmarker.createFromOptions(fileset, options('GPU'))
  } catch (err) {
    console.warn('GPU delegate failed, falling back to CPU', err)
    return FaceLandmarker.createFromOptions(fileset, options('CPU'))
  }
}

/** Shared landmarker; a failed load is not cached so the user can retry. */
export function loadFaceLandmarker(): Promise<FaceLandmarker> {
  if (!pending) {
    pending = create().catch((err) => {
      pending = null
      throw err
    })
  }
  return pending
}
