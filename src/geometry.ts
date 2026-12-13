export interface Point {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Bounding box of the given landmark indices, in pixels of a frame of frameWidth x frameHeight. */
export function landmarkBounds(
  landmarks: readonly Point[],
  indices: readonly number[],
  frameWidth: number,
  frameHeight: number,
): Rect | null {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const i of indices) {
    const p = landmarks[i]
    if (!p) continue
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x)
    maxY = Math.max(maxY, p.y)
  }
  if (!Number.isFinite(minX)) return null
  return {
    x: minX * frameWidth,
    y: minY * frameHeight,
    width: (maxX - minX) * frameWidth,
    height: (maxY - minY) * frameHeight,
  }
}

/**
 * Grow a box by `padding` (0.3 = 30% larger) around its center, then grow the
 * shorter side so the result has the given width/height aspect ratio.
 * The box never shrinks, so the whole feature stays inside the crop.
 */
export function fitToAspect(box: Rect, aspect: number, padding: number): Rect {
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  let width = box.width * (1 + padding)
  let height = box.height * (1 + padding)
  if (width / height < aspect) width = height * aspect
  else height = width / aspect
  return { x: cx - width / 2, y: cy - height / 2, width, height }
}

/** Exponential smoothing between the previous and the new crop to reduce jitter. */
export function smoothRect(prev: Rect | null, next: Rect, alpha: number): Rect {
  if (!prev) return next
  const mix = (a: number, b: number) => a + (b - a) * alpha
  return {
    x: mix(prev.x, next.x),
    y: mix(prev.y, next.y),
    width: mix(prev.width, next.width),
    height: mix(prev.height, next.height),
  }
}

/** Unique landmark indices referenced by a list of MediaPipe connections. */
export function connectionIndices(connections: readonly { start: number; end: number }[]): number[] {
  const set = new Set<number>()
  for (const c of connections) {
    set.add(c.start)
    set.add(c.end)
  }
  return [...set]
}
