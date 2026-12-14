import { expect, test } from '@playwright/test'
import { artworks } from '../src/artworks.ts'
import { estimateShift, openArtwork, sampleRegion, waitForFace } from './helpers.ts'

// Fake camera: e2e/fixtures/face-noisy.mjpeg (the still Rembrandt face with fresh sensor-like noise
// in every frame). The face never moves, so the landmarks only wobble from the noise, as with a real
// camera. The test measures how far the picture inside each slot shifts between frames.

/**
 * Max shift of the slot picture between frames, in artwork pixels.
 * Measured 2026-12-14 on artworks[0]: eyes ≤ 3.6 px, mouth ≤ 6.4 px (SMOOTHING 0.45; 7.2 px with smoothing off).
 * The estimator itself errs by ≤ 1 px on noise alone. This guards against large wobble, not fine tuning.
 */
const JITTER_LIMIT_PX = 10

for (const slot of ['eyes', 'mouth'] as const) {
  test(`정지한 얼굴(카메라 노이즈)에서 ${slot === 'eyes' ? '눈' : '입'} 칸이 떨리지 않는다`, async ({ page }) => {
    const rect = artworks[0].slots[slot]
    await openArtwork(page)
    await waitForFace(page)
    await page.waitForTimeout(2_000) // let the smoothing settle
    const samples = await sampleRegion(page, rect, 20, 150)
    const shifts = samples.slice(1).map((s, i) => estimateShift(samples[i], s, rect.width))
    const max = Math.max(...shifts.map((s) => s.distance))
    test.info().annotations.push({ type: 'jitter', description: `${slot}: max ${max.toFixed(1)} px` })
    expect(max).toBeLessThanOrEqual(JITTER_LIMIT_PX)
  })
}
