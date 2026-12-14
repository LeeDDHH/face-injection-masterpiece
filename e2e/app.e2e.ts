import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { artworks } from '../src/artworks.ts'
import {
  canvasData,
  liveTracks,
  openArtwork,
  shutter,
  trackCamera,
  waitForFace,
} from './helpers.ts'

// Fake camera: e2e/fixtures/face.mjpeg (face crop of Rembrandt's 1660 self-portrait, public domain).
// A still image: everything here is about app behavior. Tracking and jitter tests are in motion.e2e.ts and jitter.e2e.ts.

test.beforeEach(async ({ page }) => {
  await trackCamera(page)
})

test('작품 목록에 모든 작품이 나온다', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('button.card')).toHaveCount(artworks.length)
})

for (const [index, artwork] of artworks.entries()) {
  test(`실시간 합성: ${artwork.id}`, async ({ page }) => {
    await openArtwork(page, index)
    await waitForFace(page)
    await expect(page.locator('p.hint')).toHaveText('표정을 지어 보세요. 마음에 들면 촬영!')
  })
}

test('합성 부위를 바꾸면 화면이 바뀐다', async ({ page }) => {
  await openArtwork(page)
  await waitForFace(page)
  const modes = page.locator('.mode-picker button')
  const frames = new Set<string>()
  for (const label of ['눈', '입', '눈+입']) {
    const button = modes.filter({ hasText: new RegExp(`^${label.replace('+', '\\+')}$`) })
    await button.click()
    await expect(button).toHaveAttribute('aria-checked', 'true')
    await page.waitForTimeout(400)
    frames.add(await canvasData(page))
  }
  expect(frames.size).toBe(3)
})

test('좌우 반전 → 촬영 → 저장 → 다시 촬영', async ({ page }) => {
  await openArtwork(page)
  await waitForFace(page)

  const flip = page.locator('button.flip')
  const before = await canvasData(page)
  await flip.click()
  await expect(flip).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => canvasData(page)).not.toBe(before)

  await shutter(page).click()
  await expect(page.locator('section.result img.composite')).toBeVisible()
  expect(await liveTracks(page)).toBe(0)

  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: '사진 저장' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(new RegExp(`^myeonghwa-${artworks[0].id}-\\d{8}-\\d{6}\\.jpg$`))
  const bytes = readFileSync((await download.path())!)
  expect([bytes[0], bytes[1]]).toEqual([0xff, 0xd8]) // JPEG
  // The file decodes as an image at the artwork's size (what an image viewer would open).
  const size = await page.evaluate(async (base64) => {
    const blob = await (await fetch(`data:image/jpeg;base64,${base64}`)).blob()
    const bitmap = await createImageBitmap(blob)
    return [bitmap.width, bitmap.height]
  }, bytes.toString('base64'))
  expect(size).toEqual([artworks[0].width, artworks[0].height])

  await page.getByRole('button', { name: '다시 촬영' }).click()
  await waitForFace(page)
  await expect(flip).toHaveAttribute('aria-pressed', 'true')
})

test('촬영 후 사진을 만드는 동안 진행 중임을 보여 준다', async ({ page }) => {
  // JPEG encoding is slow on phones. Make it slow here too so the waiting state is observable.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback, ...rest) {
      original.call(this, (blob) => setTimeout(() => callback(blob), 1_500), ...rest)
    }
  })
  await openArtwork(page)
  await waitForFace(page)
  await shutter(page).click()

  const status = page.getByRole('status')
  await expect(status).toHaveText('사진을 만드는 중…')
  await expect(shutter(page)).toBeDisabled()
  await expect(page.locator('section.result img.composite')).toBeVisible()
})

test('사진을 만들지 못하면 알려 주고 다시 촬영할 수 있다', async ({ page }) => {
  // toBlob reports failure with null (e.g. out of memory on a phone). Fail once, then work.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    let failed = false
    HTMLCanvasElement.prototype.toBlob = function (callback, ...rest) {
      if (failed) return original.call(this, callback, ...rest)
      failed = true
      setTimeout(() => callback(null), 300)
    }
  })
  await openArtwork(page)
  await waitForFace(page)
  await shutter(page).click()

  await expect(page.getByRole('alert')).toHaveText('사진을 만들지 못했습니다. 다시 촬영해 주세요.')
  await expect(page.getByRole('status')).toHaveCount(0)
  await expect(shutter(page)).toBeEnabled()

  await shutter(page).click()
  await expect(page.locator('section.result img.composite')).toBeVisible()
})

test('작품 선택으로 돌아가면 카메라를 끈다', async ({ page }) => {
  await openArtwork(page)
  await waitForFace(page)
  expect(await liveTracks(page)).toBe(1)
  await page.getByRole('button', { name: '← 작품 선택' }).click()
  await expect(page.locator('button.card').first()).toBeVisible()
  expect(await liveTracks(page)).toBe(0)
})

test('언어 전환이 바로 반영되고 새로고침 후에도 유지된다', async ({ page }) => {
  await openArtwork(page)
  await page.getByRole('radio', { name: '日本語' }).click()
  await expect(shutter(page)).toHaveText('撮影')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
  await expect(page.locator('h1')).toHaveText('名画表情カメラ')
})

test.describe('카메라 권한 없음', () => {
  test.use({ permissions: [] })

  test('안내를 보여 주고, 허용 후 다시 시도하면 동작한다', async ({ page, context, baseURL }) => {
    await openArtwork(page)
    await expect(page.getByRole('alert')).toContainText('카메라 권한이 거부되었습니다')
    await context.grantPermissions(['camera'], { origin: new URL(baseURL!).origin })
    await page.getByRole('button', { name: '다시 시도' }).click()
    await waitForFace(page)
  })
})

test('사이트 설정에서 카메라를 차단했다가 허용하면 다시 시도로 복구된다', async ({ page, context, baseURL }) => {
  // Same as switching the camera to Block / Allow in Chrome's site settings.
  const cdp = await context.newCDPSession(page)
  // Without browserContextId the setting goes to the default context, not this test's context.
  const { targetInfo } = await cdp.send('Target.getTargetInfo')
  const setCamera = (setting: 'denied' | 'granted') =>
    cdp.send('Browser.setPermission', {
      browserContextId: targetInfo.browserContextId,
      origin: new URL(baseURL!).origin,
      permission: { name: 'camera' },
      setting,
    })
  await setCamera('denied')
  await openArtwork(page)
  await expect(page.getByRole('alert')).toContainText('카메라 권한이 거부되었습니다')
  await setCamera('granted')
  await page.getByRole('button', { name: '다시 시도' }).click()
  await waitForFace(page)
})

test('얼굴 인식 모델을 못 받으면 안내하고, 다시 시도하면 동작한다', async ({ page }) => {
  await page.route('**/face_landmarker.task', (route) => route.abort())
  await openArtwork(page)
  await expect(page.getByRole('alert')).toContainText('얼굴 인식 모델이나 카메라를 준비하지 못했습니다')
  expect(await liveTracks(page)).toBe(0)
  await page.unroute('**/face_landmarker.task')
  await page.getByRole('button', { name: '다시 시도' }).click()
  await waitForFace(page)
})

test('앱 출처 밖으로 요청하지 않는다', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const external: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.origin !== origin) external.push(request.url())
  })
  await openArtwork(page)
  await waitForFace(page)
  await shutter(page).click()
  await expect(page.locator('section.result img.composite')).toBeVisible()
  expect(external).toEqual([])
})

test('MediaPipe 사용 로그는 CSP로 한 번만 막히고 반복되지 않는다', async ({ page, context }) => {
  // The logger POSTs every 60 s after the task is created and stops after the first failure (index.html).
  test.setTimeout(240_000)
  await context.addInitScript(() => {
    const w = window as Window & { __violations?: string[] }
    w.__violations = []
    document.addEventListener('securitypolicyviolation', (e) => w.__violations!.push(`${e.effectiveDirective} ${e.blockedURI}`))
  })
  const violations = () => page.evaluate(() => (window as Window & { __violations?: string[] }).__violations ?? [])

  await openArtwork(page)
  await waitForFace(page)
  await expect.poll(async () => (await violations()).length, { timeout: 100_000, intervals: [5_000] }).toBeGreaterThan(0)
  await page.waitForTimeout(2_000)
  // One blocked request reports once per policy: 1 with the <meta> CSP only (vite preview),
  // 2 when the deployed site also sends the CSP header (public/_headers).
  const first = await violations()
  expect(first.length).toBeLessThanOrEqual(2)
  for (const v of first) expect(v).toBe('connect-src https://odml.pa.googleapis.com/v1/log')
  // Another full logger interval: no new attempt.
  await page.waitForTimeout(70_000)
  expect(await violations()).toHaveLength(first.length)
})
