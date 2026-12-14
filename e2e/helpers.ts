import { expect, type Page } from '@playwright/test'
import type { Rect } from '../src/geometry.ts'

declare global {
  interface Window {
    __tracks: MediaStreamTrack[]
  }
}

/** Record every camera track so tests can check the camera is released. Call before page.goto. */
export async function trackCamera(page: Page) {
  await page.addInitScript(() => {
    window.__tracks = []
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      const stream = await original(constraints)
      window.__tracks.push(...stream.getTracks())
      return stream
    }
  })
}

export const liveTracks = (page: Page) =>
  page.evaluate(() => window.__tracks.filter((t) => t.readyState === 'live').length)

export const canvasData = (page: Page) =>
  page.evaluate(() => document.querySelector<HTMLCanvasElement>('canvas.composite')!.toDataURL('image/png'))

export const shutter = (page: Page) => page.locator('button.shutter')

/** Open the select screen and start the camera on the artwork at `index`. */
export async function openArtwork(page: Page, index = 0) {
  await page.goto('/')
  await page.locator('button.card').nth(index).click()
}

/** The shutter is enabled only while a face is detected. */
export async function waitForFace(page: Page) {
  await expect(shutter(page)).toBeEnabled({ timeout: 30_000 })
}

/** Grayscale pixels (0–255) of a rect of the live canvas, in artwork pixels. */
export function readRegion(page: Page, rect: Rect): Promise<number[]> {
  return page.evaluate((r) => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.composite')!
    const { data } = canvas.getContext('2d')!.getImageData(r.x, r.y, r.width, r.height)
    const gray: number[] = []
    for (let i = 0; i < data.length; i += 4) gray.push((data[i] + data[i + 1] + data[i + 2]) / 3)
    return gray
  }, rect)
}

/** Mean absolute difference of two equally sized grayscale regions (0–255). */
export function meanAbsDiff(a: number[], b: number[]): number {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i])
  return sum / a.length
}

/** Sample a region `count` times, `intervalMs` apart. */
export async function sampleRegion(page: Page, rect: Rect, count: number, intervalMs: number) {
  const samples: number[][] = []
  for (let i = 0; i < count; i++) {
    samples.push(await readRegion(page, rect))
    await page.waitForTimeout(intervalMs)
  }
  return samples
}

/** Differences between consecutive samples. */
export const consecutiveDiffs = (samples: number[][]) => samples.slice(1).map((s, i) => meanAbsDiff(samples[i], s))

/** Box blur (radius r) of a grayscale image, via an integral image. */
function boxBlur(gray: number[], width: number, r: number): Float64Array {
  const height = gray.length / width
  const sat = new Float64Array((width + 1) * (height + 1))
  for (let y = 0; y < height; y++) {
    let row = 0
    for (let x = 0; x < width; x++) {
      row += gray[y * width + x]
      sat[(y + 1) * (width + 1) + x + 1] = sat[y * (width + 1) + x + 1] + row
    }
  }
  const out = new Float64Array(gray.length)
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(height, y + r + 1)
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(width, x + r + 1)
      const sum = sat[y1 * (width + 1) + x1] - sat[y0 * (width + 1) + x1] - sat[y1 * (width + 1) + x0] + sat[y0 * (width + 1) + x0]
      out[y * width + x] = sum / ((y1 - y0) * (x1 - x0))
    }
  }
  return out
}

/**
 * How far the picture inside a slot moved between two frames, in slot pixels: the shift (dx, dy)
 * within ±maxShift that best aligns the blurred frames. Blurring cancels per-pixel camera noise,
 * so for a still face this is the crop moving (jitter).
 */
export function estimateShift(a: number[], b: number[], width: number, maxShift = 12, blur = 4) {
  const height = a.length / width
  const A = boxBlur(a, width, blur)
  const B = boxBlur(b, width, blur)
  let best = { dx: 0, dy: 0, err: Infinity }
  for (let dy = -maxShift; dy <= maxShift; dy++) {
    for (let dx = -maxShift; dx <= maxShift; dx++) {
      let err = 0
      let n = 0
      // Compare only the central area so every shift sees the same number of pixels.
      for (let y = maxShift; y < height - maxShift; y++) {
        for (let x = maxShift; x < width - maxShift; x++) {
          err += Math.abs(A[y * width + x] - B[(y + dy) * width + x + dx])
          n++
        }
      }
      err /= n
      if (err < best.err) best = { dx, dy, err }
    }
  }
  return { dx: best.dx, dy: best.dy, distance: Math.hypot(best.dx, best.dy) }
}
