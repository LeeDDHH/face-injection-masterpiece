# Third-party notices

이 저장소와 배포된 앱에 들어 있는 다른 저작물과 그 라이선스. / このリポジトリと公開中のアプリに含まれる第三者の著作物とライセンス。

## 앱에 포함되어 배포되는 것 / アプリと一緒に配布されるもの

| 대상 | 위치 | 라이선스 | 출처 |
|---|---|---|---|
| MediaPipe Tasks Vision 1.4.0 (JS, WASM 런타임) | 번들된 JS, `public/mediapipe/wasm/`(빌드 때 `node_modules`에서 복사) | Apache License 2.0. 라이선스와 NOTICE(포함된 서드파티 라이선스, MediaPipe 개인정보 고지)를 런타임 옆에 함께 배포: `/mediapipe/wasm/LICENSE`, `/mediapipe/wasm/NOTICE` | Google, [npm `@mediapipe/tasks-vision`](https://www.npmjs.com/package/@mediapipe/tasks-vision) |
| Face Landmarker 모델 (`face_landmarker.task`, float16 v1) | `public/models/face_landmarker.task` | Apache License 2.0 | Google MediaPipe. 모델 카드: [litert-community/MediaPipe-FaceLandmarker](https://huggingface.co/litert-community/MediaPipe-FaceLandmarker) (SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`, 원본 `storage.googleapis.com/mediapipe-models`와 동일 파일, 2026-12-14 확인) |
| 작품 이미지 9점 | `public/artworks/` | 퍼블릭 도메인 / CC0 | The Met Open Access, Cleveland Museum of Art Open Access. 작품별 출처·확인 날짜는 `src/artworks.ts`의 `rights` |
| React, React DOM | 번들된 JS | MIT | Meta |

MediaPipe는 성능·사용 통계를 Google로 보내지만, 이 앱은 CSP(`connect-src 'self'`)로 그 전송을 막는다(`index.html` 주석).

## 테스트에만 쓰는 것 (배포되지 않음) / テスト専用(配布されない)

| 대상 | 위치 | 라이선스 | 출처 |
|---|---|---|---|
| 말하는 얼굴 영상 | `e2e/fixtures/talking.mjpeg` (8초 발췌·축소) | 퍼블릭 도메인 (미국 연방정부 저작물) | NASA Johnson, [Ask Astronaut Greg Chamitoff: 'The Smell of Space'](https://commons.wikimedia.org/wiki/File:Ask_Astronaut_Greg_Chamitoff-_%27The_Smell_of_Space%27.webm) (Wikimedia Commons, 2026-12-14 확인) |
| 정지 얼굴 이미지 | `e2e/fixtures/face.mjpeg`, `face-noisy.mjpeg` | 퍼블릭 도메인 | 렘브란트 「자화상」(1660), The Met (`public/artworks/rembrandt-1660.jpg`에서 만듦) |

NASA 영상은 저작권은 없지만, NASA의 이름·로고를 써서 보증을 암시해서는 안 된다. 이 저장소는 테스트 입력으로만 쓴다.

개발용 도구(Vite, TypeScript, Vitest, Playwright, oxlint, Wrangler 등)는 배포물에 포함되지 않으며, 각 패키지의 라이선스를 따른다.
