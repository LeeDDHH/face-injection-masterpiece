import { expect, test } from '@playwright/test'
import { artworks } from '../src/artworks.ts'
import { consecutiveDiffs, openArtwork, readRegion, shutter, waitForFace } from './helpers.ts'

// Fake camera: e2e/fixtures/talking.mjpeg (8 s of a NASA astronaut talking to a webcam, public domain).
// The mouth opens and closes, the eyes blink and squint, and the head moves. See e2e/README.md.

/**
 * Median grayscale change of a slot between samples (0–255) that shows it follows the face.
 * Measured 2026-12-14 on artworks[0]: eyes 31.9, mouth 32.0. A frozen slot gives ~0.
 */
const MOTION_MIN = 10

const SAMPLES = 30
const INTERVAL_MS = 200

test('말하는 얼굴의 눈·입 움직임을 칸이 따라간다', async ({ page }) => {
  const artwork = artworks[0]
  await openArtwork(page)
  await waitForFace(page)

  const eyes: number[][] = []
  const mouth: number[][] = []
  const corner: number[][] = []
  let faceFound = 0
  for (let i = 0; i < SAMPLES; i++) {
    eyes.push(await readRegion(page, artwork.slots.eyes))
    mouth.push(await readRegion(page, artwork.slots.mouth))
    corner.push(await readRegion(page, { x: 0, y: 0, width: 80, height: 80 }))
    if (await shutter(page).isEnabled()) faceFound++
    await page.waitForTimeout(INTERVAL_MS)
  }

  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
  const eyeMotion = median(consecutiveDiffs(eyes))
  const mouthMotion = median(consecutiveDiffs(mouth))
  test.info().annotations.push({
    type: 'motion',
    description: `face ${faceFound}/${SAMPLES}, eyes ${eyeMotion.toFixed(1)}, mouth ${mouthMotion.toFixed(1)}`,
  })

  // The face stays tracked through the clip.
  expect(faceFound / SAMPLES).toBeGreaterThanOrEqual(0.9)
  // The slots show the moving face, not a frozen frame.
  expect(eyeMotion).toBeGreaterThan(MOTION_MIN)
  expect(mouthMotion).toBeGreaterThan(MOTION_MIN)
  // The painting outside the slots does not change.
  expect(Math.max(...consecutiveDiffs(corner))).toBe(0)
})
