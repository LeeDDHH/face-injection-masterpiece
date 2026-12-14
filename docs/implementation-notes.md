# 구현 기록 — 첫 흐름 (2026-12-13)

계획: [mvp-plan.md](./mvp-plan.md)

## 채택 버전

| 항목 | 버전 |
|---|---|
| Node.js / npm | 24.21.0 / 11.19.0 (로컬) |
| Vite / React / TypeScript | 8.4 / 19.3 / 7.0 (`create-vite` 9.4.0 `react-ts` 템플릿) |
| @mediapipe/tasks-vision | 1.4.0 (고정, Apache-2.0) |
| Face Landmarker 모델 | `face_landmarker/float16/1/face_landmarker.task` (Google 모델 저장소에서 다운로드, `public/models/`) |
| Vitest | 5.1 |
| Wrangler | 4.173.1 (개발 의존성, 정확한 버전 고정) — 2026-12-14 추가, 아래 ‘Cloudflare 배포 설정’ 참고 |

## 구조

[architecture.md](./architecture.md) 참고.

## 동작 결정

- 합성 부위는 카메라 화면에서 눈 / 입 / 눈+입 중 선택(기본 눈+입). 선택하지 않은 칸은 원래 그림 그대로. 모드 변경 시 카메라를 다시 켜지 않음.
- 눈 영역 1개(양쪽 눈 + 눈썹), 입 영역 1개. 눈썹은 표정을 크게 좌우하므로 2026-12-14부터 포함(카메라 쪽은 MediaPipe 눈썹 랜드마크 추가, 눈 여백 `PADDING.eyes` 0.35 → 0.25, 그림 쪽 눈 사각형은 그림의 눈썹까지 덮도록 위로 확장). 카메라 크롭은 목적지 사각형 비율에 맞추고 기본은 좌우 반전(거울)으로 그림.
- 카메라 화면의 ‘좌우 반전’ 토글(2026-12-14 추가)을 켜면 거울 반전을 하지 않고 카메라 영상 방향 그대로 그림. 카메라 위치를 바꾸기 어려울 때용. 선택은 다시 촬영·작품 변경 후에도 유지(새로고침 시 초기화). 토글 시 카메라를 다시 켜지 않음.
- 눈·입 칸에 테두리를 그리지 않음(2026-12-14 변경). 검은 테두리가 그림과의 일체감을 떨어뜨리기 때문. 얼굴 미탐지 시의 어두운 빈칸은 유지.
- 촬영은 화면 캔버스를 그대로 `toBlob(JPEG 0.92)` → 결과 화면 표시와 저장에 같은 Blob 사용. 저장 파일 크기 = 작품 이미지 크기.
- 얼굴 미탐지 시 촬영 버튼 비활성화 + 위치 안내 문구.
- 결과 화면에서는 카메라를 끔. ‘다시 촬영’ 시 다시 켬.
- 머리 기울기(회전) 보정은 하지 않음.

## 외부 전송 차단 — MediaPipe 사용 로그

`@mediapipe/tasks-vision` 1.4.0은 태스크 생성 시 사용 통계 로거를 만들어 `https://odml.pa.googleapis.com/v1/log`로 60초마다 POST한다(번들 코드 확인: 태스크 종류·실행 모드·지연 시간 등 성능 지표. 영상·좌표 필드는 보이지 않으나 외부 전송임). 끄는 공개 옵션이 없어 `index.html`에 CSP `connect-src 'self' blob: data:`를 넣어 차단했다. Chrome 콘솔에 CSP 위반 오류 2줄(`Connecting to 'https://odml.pa.googleapis.com/v1/log' violates ... connect-src`, `Fetch API cannot load ...`)이 남는 것은 의도된 결과다. 로거는 첫 실패 후 타이머를 멈추므로 반복되지 않는다. `connect-src`를 넓혀서 오류를 없애지 말 것. 같은 설명을 `index.html` 주석에도 적었다. 배포 시 CSP를 HTTP 헤더로 옮길지 검토한다.

## 작품 1점 — 반 고흐 「밀짚모자를 쓴 자화상」

- Met Collection API `objects/436532`: `isPublicDomain: true`, `primaryImage` = `https://images.metmuseum.org/CRDImages/ep/original/DT1502_cropped2.jpg` (2026-12-13 확인).
- 원본 2829×3520 → 높이 1600px JPEG(q85, 1286×1600, 약 1.3 MB).
- 사각형(px): 눈 `350,540 420×160`(2026-12-14 눈썹 포함으로 변경), 입 `462,865 200×100`. 크롭 이미지로 눈으로 확인해 정함.

## 작품 8점 추가 (2026-12-14)

권리 표시는 2026-12-14에 API로 확인. The Met은 Collection API `objects/<id>`의 `isPublicDomain: true`와 `primaryImage`, Cleveland는 Open Access API `artworks/<accession>`의 `share_license_status: CC0`. 다운로드 URL·원본 크기·가공 내용은 `src/artworks.ts`의 `rights`에 기록.

| id | 원본 → 로컬 | 눈 사각형(눈썹 포함) | 입 사각형 | 메모 |
|---|---|---|---|---|
| `rembrandt-1660` | 3298×4000 → 1319×1600 | `520,520 240×95` | `590,705 120×55` | |
| `ingres-broglie` | 3019×4000 → 1207×1600 | `550,330 170×65` | `605,430 80×38` | 얼굴이 작음 |
| `fragonard-coignet` | 3201×4000 → 1280×1600 | `520,380 240×85` | `575,525 110×55` | 고개가 기울어 있음(회전 보정 없음) |
| `sessai-woman` | 2000×2582 → 1239×1600 | `505,412 250×85` | `625,580 85×42` | Met 제공 이미지가 흑백 사진. 컬러 카메라 영상과 색감 차이가 큼 |
| `sharaku-oniji` | 2538×3799 → 1069×1600 | `712,468 205×145` | `720,765 170×60` | 판화, 얼굴이 옆을 향함 |
| `utamaro-bath` | 1290×1977 → 1044×1600 | `340,528 200×137` | `315,808 75×48` | 판화, 3/4 측면. 한쪽 눈은 선 하나뿐 |
| `chae-official` | 1920×3400 → 상단 1920×1700 잘라 1807×1600 | `720,468 280×102` | `810,640 120×60` | 전신상이라 상반신만 사용 |
| `joseon-official` | 1771×3400 → 상단 1771×1700 잘라 1667×1600 | `600,445 240×105` | `680,680 110×55` | 전신상이라 상반신만 사용 |

사각형은 격자를 겹친 확대 이미지로 눈으로 확인해 정했다. 실제 얼굴로 합성해 보지 않았으므로 실기기 확인 후 조정이 필요할 수 있다.

## Cloudflare 배포 설정 (2026-12-14)

공식 문서 확인(2026-12-14):

- [Wrangler Configuration](https://developers.cloudflare.com/workers/wrangler/configuration/): 새 프로젝트는 `wrangler.jsonc` 권장. 정적 자산만 있는 Worker는 `main` 생략 가능. `not_found_handling` 기본값 `none`.
- [Compatibility dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/): 시작 시점의 날짜를 쓴다 → `2026-12-14`.
- [Install/Update](https://developers.cloudflare.com/workers/wrangler/install-and-update/): 전역이 아닌 개발 의존성으로 설치.
- [Limits](https://developers.cloudflare.com/workers/platform/limits/): 정적 자산 파일당 25 MiB, 버전당 파일 20,000개(Free).
- [Static Assets headers](https://developers.cloudflare.com/workers/static-assets/headers/): 자산 디렉터리의 `_headers`로 응답 헤더 지정.
- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/): 배포 명령 기본값 `npx wrangler deploy`. 대시보드의 Worker 이름이 `wrangler.jsonc`의 `name`과 같아야 빌드 성공.

결정:

- `wrangler.jsonc`: `name: face-injection-masterpiece`, `assets.directory: ./dist`, `not_found_handling: none`(클라이언트 라우트가 없으므로 SPA 대체 불필요).
- WASM: tasks-vision 1.4.0은 `forVisionTasks(basePath)`(기본 `useModule=false`)에서 `vision_wasm_internal.{js,wasm}`만 읽는다. `scripts/copy-mediapipe-wasm.mjs`가 이 두 파일만 복사하도록 변경해 약 14 MB 절약. 가장 큰 파일은 14.07 MiB로 25 MiB 제한 이내.
- Content-Type: `.wasm` → `application/wasm`, `.js` → `text/javascript` 확인. `.task`는 Content-Type이 붙지 않아 `_headers`에서 `application/octet-stream` 지정.
- CSP: `public/_headers`에서 HTTP 헤더로 보냄(`connect-src 'self' blob: data:` 유지 + `frame-ancestors 'none'` 등). `vite dev`/`vite preview`는 `_headers`를 적용하지 않으므로 `index.html`의 meta CSP도 유지. 둘을 같게 유지한다.
- 확인: `wrangler deploy --dry-run`(로그인 없이), 로컬 `wrangler dev` + `curl -I`로 헤더 확인. 실제 배포는 아직 안 함.

## 검증 (2026-12-13, 로컬)

| 항목 | 결과 | 방법 |
|---|---|---|
| 단위 테스트 | 17/17 통과 | `npm test` |
| 빌드·린트 | 통과 (린트 경고 1: ResultScreen의 effect 내 setState, 의도) | `npm run build`, `npm run lint` |
| 전체 흐름 | 통과: 얼굴 탐지 → 실시간 합성 → 촬영 → 결과 → 저장(1286×1600 JPEG 다운로드) → 다시 촬영 | 헤드리스 Chrome + 가짜 카메라(퍼블릭 도메인 인물 사진 영상) |
| 얼굴 미탐지 안내 | 통과: 버튼 비활성 + 안내 문구 | 같은 방법(반 고흐 그림 자체를 카메라 입력으로 넣으면 얼굴로 인식하지 못함) |
| 카메라 권한 거부 | 통과: 안내 + ‘다시 시도’ | 권한 미허용 헤드리스 Chrome |
| 외부 요청 | CSP 적용 후 localhost 외 요청 없음. CSP 오류는 75초 대기 후에도 2줄 그대로(반복 없음) | Playwright 요청·콘솔 로그 |
| 일본어 대응 | 통과: 브라우저 언어 ja-JP → 일본어 화면(`<html lang="ja">`, 제목·안내·부위·버튼·출처), 결과 화면에서 한국어로 전환 즉시 반영, 새로고침 후 유지, en-US → 한국어 | 헤드리스 Chrome, 2026-12-13 |
| 합성 부위 선택 | 통과: 눈만 / 입만 / 눈+입 표시 전환, 다시 촬영 후에도 선택 유지 | 같은 방법 |
| 실제 기기·실제 얼굴 | 2026-12-14 휴대폰 Chrome에서 사용. 촬영 후 대기 표시 없음 → 수정(#13) | 사용자 확인 |
| 모델 로딩 실패 화면 | 2026-12-14 통과: 안내 + 다시 시도로 복구, 실패 중 카메라 해제 | E2E(`face_landmarker.task` 요청 차단) |
| HTTPS 배포 환경 | 2026-12-14 통과: 배포 URL 대상 E2E 전체 통과, 응답 헤더 확인 | `E2E_BASE_URL=… npm run test:e2e`, `curl -I` |

정적 자산 크기: WASM 파일 2개 각 약 14 MB(`vision_wasm_internal.wasm`, `vision_wasm_module_internal.wasm`), 모델 약 3.8 MB. 2026-12-14부터 `vision_wasm_internal.*`만 배포(위 ‘Cloudflare 배포 설정’).

2026-12-14 추가분(좌우 반전, 작품 8점, Cloudflare 설정)은 같은 날 E2E(`e2e/`)로 브라우저 실행·작품 9점 합성까지 확인.
