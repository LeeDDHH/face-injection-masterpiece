# 명화 표정 카메라

[한국어](README.md) | [日本語](README.ja.md)

명화 속 인물의 눈·입 자리에 내 카메라 영상의 눈·입을 실시간으로 넣고, 촬영해서 저장하는 웹앱 (Google Chrome 대상). 화면 언어: 한국어·일본어.

- 계획: [docs/mvp-plan.md](docs/mvp-plan.md)
- 코드 구조: [docs/architecture.md](docs/architecture.md)
- 구현 기록·검증 결과: [docs/implementation-notes.md](docs/implementation-notes.md)
- 남은 작업: [docs/todo.md](docs/todo.md)
- 테스트: [e2e/README.md](e2e/README.md), 수동 확인 항목: [docs/manual-checks.md](docs/manual-checks.md)

## 사용 기술

| 구분 | 기술 |
|---|---|
| 화면 | React 19, TypeScript 7 |
| 빌드·개발 서버 | Vite 8 |
| 얼굴 인식 | MediaPipe Tasks Vision 1.4.0 (Face Landmarker, WASM) |
| 합성·촬영 | Canvas 2D API, `getUserMedia`, `canvas.toBlob` |
| 테스트·린트 | Vitest, Playwright(E2E, Chrome 가짜 카메라), oxlint |
| 배포 | Cloudflare Workers 정적 자산 (Wrangler) |

- 서버 API는 없다. 얼굴 인식과 합성은 모두 브라우저 안에서 한다.
- 카메라 영상과 사진은 외부로 보내지 않는다. 얼굴 인식 모델·WASM·작품 이미지도 앱과 같은 출처에서 받는다.
- MediaPipe의 사용 통계 전송은 CSP(`connect-src 'self'`)로 막는다. 그래서 Chrome 콘솔에 CSP 위반 오류 2줄이 나오는데 의도된 것이다.
- 작품 이미지는 퍼블릭 도메인·CC0만 쓴다 (The Met, Cleveland Museum of Art 등). 권리 기록은 `src/artworks.ts`에 있다.

## 동작

1. **작품 선택**: 작품 9점 중 하나를 고른다.
2. **카메라 화면**: 카메라를 켜고 얼굴을 인식해서, 그림의 눈·입 칸에 내 눈·입을 실시간으로 그린다.
   - 합성 부위를 고른다: 눈 / 입 / 눈+입 (기본값 눈+입).
   - 눈 칸에는 눈썹까지 넣어서 표정이 잘 드러난다.
   - 기본은 거울처럼 좌우 반전해서 그린다. ‘좌우 반전’ 버튼을 켜면 카메라 방향 그대로 그린다.
   - 프레임마다 잘라낼 위치를 이전 프레임과 섞어서 떨림을 줄인다.
   - 얼굴을 찾지 못하면 칸을 어두운 빈칸으로 두고, 촬영 버튼을 끄고, 위치 안내를 보여 준다.
3. **촬영**: 화면의 합성 결과를 그대로 JPEG로 고정한다.
4. **결과 화면**: 사진을 확인하고 저장하거나 다시 찍는다. 파일 이름은 `myeonghwa-<작품 id>-<시각>.jpg`.

- 언어는 오른쪽 위 버튼으로 바꾼다. 선택은 브라우저에 저장된다. 저장된 선택이 없으면 브라우저 언어를 따르고, 기본값은 한국어.
- 카메라 권한 거부·모델 로드 실패 때는 안내와 다시 시도 버튼을 보여 준다.
- 카메라 화면을 벗어나면 카메라를 끈다.
- 얼굴 인식은 GPU로 먼저 시도하고, 실패하면 CPU로 한다.

## 실행

```bash
npm install
npm run dev      # http://localhost:5173 (카메라는 localhost 또는 HTTPS에서만 동작)
npm test
npm run test:e2e # E2E (설치된 Google Chrome 사용)
npm run build    # dist/
```

## 작품 추가

1. 공식 제공처에서 권리 표시(OA·CC0·Public Domain)를 확인하고 이미지를 내려받아 `public/artworks/`에 둔다.
2. `src/artworks.ts`에 작품명·소장처(한국어·일본어), 이미지 크기, 눈·입 사각형(px), 권리 기록(URL·확인 날짜)을 추가한다.

## 라이선스

코드는 [MIT](LICENSE). 작품 이미지·MediaPipe 모델 등 포함된 다른 저작물은 각자의 라이선스를 따른다.
