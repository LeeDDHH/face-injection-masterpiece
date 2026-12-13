import type { Rect } from './geometry'

export interface SlotSource {
  dest: Rect
  /** Crop of the camera frame, or null when no face is tracked. */
  source: Rect | null
}

const BORDER = 3

/**
 * Draw the painting, then each slot: the mirrored camera crop when tracked,
 * otherwise an empty square so the user sees where their face will go.
 */
export function drawComposite(
  ctx: CanvasRenderingContext2D,
  painting: HTMLImageElement,
  video: HTMLVideoElement,
  slots: SlotSource[],
): void {
  const { width, height } = ctx.canvas
  ctx.drawImage(painting, 0, 0, width, height)

  for (const { dest, source } of slots) {
    if (source) {
      ctx.save()
      // Mirror horizontally inside the slot, like a selfie preview.
      ctx.translate(dest.x + dest.width, dest.y)
      ctx.scale(-1, 1)
      ctx.drawImage(video, source.x, source.y, source.width, source.height, 0, 0, dest.width, dest.height)
      ctx.restore()
    } else {
      ctx.fillStyle = '#2b2621'
      ctx.fillRect(dest.x, dest.y, dest.width, dest.height)
    }
    ctx.lineWidth = BORDER
    ctx.strokeStyle = '#1d1a17'
    ctx.strokeRect(dest.x, dest.y, dest.width, dest.height)
  }
}
