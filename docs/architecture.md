# 구조

명화 표정 카메라의 코드 구조와 데이터 흐름. 서버 API는 없고, 모든 처리는 사용자 브라우저(Chrome)에서 한다.

## 화면 흐름

```
작품 선택 (App.tsx)
  → 카메라 화면 (CameraScreen.tsx): 실시간 합성, 합성 부위 선택(눈 / 입 / 눈+입), 촬영
  → 결과 화면 (ResultScreen.tsx): 촬영한 사진 확인, 사진 저장 / 다시 촬영
```

모든 화면 오른쪽 위에 언어 전환(한국어 / 日本語)이 있다.

합성 부위 선택은 `App.tsx`가 들고 있어서 다시 촬영하거나 작품을 바꿔도 유지된다. 기본값은 눈+입.

## 파일

| 파일 | 역할 |
|---|---|
| `src/App.tsx` | 화면 전환(작품 선택 → 카메라 → 결과)과 합성 부위 선택 상태 보관. |
| `src/CameraScreen.tsx` | 카메라·얼굴 인식 모델·작품 이미지 준비, 매 프레임 탐지 → 크롭 계산 → 합성, 촬영. 화면을 벗어나면 카메라를 끈다. 권한 거부·모델 실패 안내와 다시 시도. |
| `src/ResultScreen.tsx` | 촬영한 Blob을 그대로 보여 주고 같은 Blob을 JPEG로 저장. |
| `src/i18n/messages.ts` | 화면 문구(한국어 `ko`, 일본어 `ja`)와 언어 결정 규칙. `ja`는 `satisfies Messages`라서 키가 빠지거나 남으면 컴파일 오류. |
| `src/i18n/I18nProvider.tsx` | 현재 언어 보관, `localStorage`(`locale`)에 저장, `<html lang>`과 문서 제목 갱신. |
| `src/i18n/context.ts` | `useI18n()` → `{ locale, setLocale, t }`. 컴포넌트는 `t.키`로 문구를 쓴다. |
| `src/i18n/LanguageSwitch.tsx` | 오른쪽 위 고정 언어 전환 버튼. |
| `src/compositeMode.ts` | 합성 부위(눈 / 입 / 눈+입) 정의와 모드별로 그릴 칸 목록. |
| `src/compositor.ts` | 그림을 그린 뒤 선택된 칸에 카메라 크롭을 그림. 기본은 좌우 반전(거울), ‘좌우 반전’ 토글을 켜면 카메라 방향 그대로. 얼굴이 없으면 그 칸을 어두운 빈칸으로 둔다. 선택되지 않은 칸은 원래 그림 그대로. |
| `src/geometry.ts` | 얼굴 좌표 → 잘라낼 사각형 계산: 여백 추가, 목적지 칸 비율에 맞춤, 프레임 간 떨림 줄이기. 순수 함수라 단위 테스트 대상. |
| `src/faceLandmarker.ts` | MediaPipe Face Landmarker 생성(`numFaces: 1`, VIDEO 모드, GPU 실패 시 CPU). 눈(눈썹 포함)·입 랜드마크 번호 목록. |
| `src/artworks.ts` | 작품 목록: 작품명·소장처(언어별), 이미지 경로·크기, 눈·입 칸 위치(px), 권리 기록(출처 URL·확인 날짜). |
| `scripts/copy-mediapipe-wasm.mjs` | `npm run dev`/`build` 전에 MediaPipe WASM을 `node_modules`에서 `public/mediapipe/wasm`으로 복사(실제로 로드되는 `vision_wasm_internal.{js,wasm}`만). 복사본은 git 제외. |
| `index.html` | CSP `connect-src 'self'`로 외부 연결 차단(아래 참고). |

## 정적 파일 (모두 앱과 같은 출처에서 제공)

| 경로 | 내용 |
|---|---|
| `public/artworks/` | 작품 이미지. 같은 출처라 Canvas 결과를 저장할 수 있다(외부 이미지면 CORS로 저장이 막힘). |
| `public/models/face_landmarker.task` | 얼굴 인식 모델(약 3.8 MB). |
| `public/mediapipe/wasm/` | MediaPipe 실행용 WASM(빌드 때 복사, `.wasm` 약 14 MB). |

## 다국어 (한국어·일본어)

- 언어 결정 순서: 저장된 선택 → 브라우저 언어 목록 중 처음 나오는 `ko`/`ja` → 한국어.
- 문구 추가: `messages.ts`의 `ko`에 키를 넣으면 `ja`에도 넣으라고 컴파일러가 알려 준다.
- 작품 추가: `artworks.ts`의 `title`·`museum`에 `ko`·`ja`를 모두 적는다(테스트가 확인). 작가명·연도·권리 표시는 원문 그대로.
- 오류 안내는 문구가 아니라 키(`errorPermissionDenied` 등)로 보관해서, 오류가 난 뒤 언어를 바꿔도 새 언어로 보인다.
- 문서(`docs/`)는 한국어로만 관리한다.
- 다른 언어를 추가하려면 `Locale` 타입, `LOCALES`, `MESSAGES`, `detectLocale`, 작품 데이터를 함께 바꾼다.

## 한 프레임의 처리

1. `detectForVideo`로 카메라 프레임에서 얼굴 하나의 랜드마크를 얻는다.
2. 눈(양쪽 눈 윤곽 + 눈썹)과 입(입술) 랜드마크의 경계 상자를 구한다.
3. 여백을 더하고 그림 속 칸의 가로세로 비율에 맞춘 뒤 이전 프레임과 섞어 떨림을 줄인다.
4. 그림을 그리고, 현재 모드의 칸에만 카메라 크롭을 그린다.
5. 촬영 시 이 캔버스를 그대로 `toBlob`(JPEG)으로 고정한다. 결과 화면과 저장 파일이 같은 Blob이다.

얼굴을 찾지 못하면 촬영 버튼을 끄고 위치 안내 문구를 보여 준다.

## 외부 전송 차단

`@mediapipe/tasks-vision` 1.4.0은 사용 통계를 `https://odml.pa.googleapis.com/v1/log`로 보낸다. 끄는 옵션이 없어 `index.html`의 CSP로 막는다. 그 결과 Chrome 콘솔에 CSP 위반 오류 2줄이 나오는데 의도된 것이다. 자세한 내용은 [implementation-notes.md](./implementation-notes.md)의 ‘외부 전송 차단’.
