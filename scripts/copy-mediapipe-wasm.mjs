// Copy MediaPipe's WASM runtime from node_modules into public/ so it is served
// from the app's own origin (no CDN request at runtime).
//
// Only the classic-script build is copied. FilesetResolver.forVisionTasks(basePath)
// with the default useModule=false resolves to vision_wasm_internal.{js,wasm}
// (see src/faceLandmarker.ts). The vision_wasm_module_internal.* pair (~14 MB) is
// only used with useModule=true, so shipping it would be dead weight.
// If you ever pass useModule=true, add the module pair here.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FILES = ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const from = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm')
const to = resolve(root, 'public/mediapipe/wasm')

// Start clean so files from an earlier full copy do not end up in dist/.
rmSync(to, { recursive: true, force: true })
mkdirSync(to, { recursive: true })
for (const file of FILES) {
  copyFileSync(resolve(from, file), resolve(to, file))
}
// Apache-2.0 section 4: redistributing the runtime requires its LICENSE and NOTICE.
// Served next to it at /mediapipe/wasm/LICENSE and /mediapipe/wasm/NOTICE.
const pkg = resolve(root, 'node_modules/@mediapipe/tasks-vision')
for (const file of ['LICENSE', 'NOTICE']) {
  copyFileSync(resolve(pkg, file), resolve(to, file))
}
console.log(`copied MediaPipe wasm (${FILES.join(', ')}) + LICENSE, NOTICE -> ${to}`)
