import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

// E2E tests with Chrome's fake camera. See e2e/README.md.
// Default target: a local production build (`vite preview`).
// Set E2E_BASE_URL to test a deployed URL instead, e.g. the workers.dev URL.
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:4173/'
const fakeCamera = fileURLToPath(new URL('./e2e/fixtures/face.mjpeg', import.meta.url))

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 60_000,
  // Each test loads the face model (~3.8 MB) and WASM (~14 MB); keep the load modest.
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    // The app targets Google Chrome; using the installed Chrome also avoids a browser download.
    channel: 'chrome',
    headless: true,
    locale: 'ko-KR',
    viewport: { width: 420, height: 900 },
    acceptDownloads: true,
    permissions: ['camera'],
    launchOptions: {
      args: ['--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${fakeCamera}`],
    },
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npm run build && npx vite preview --port 4173 --strictPort',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
})
