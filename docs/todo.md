# 남은 작업

2026-12-13 기준. `main`의 `b8d5669`(MVP 첫 흐름 + 일본어 지원) 이후 남은 일.
완료한 것과 검증 결과는 [implementation-notes.md](./implementation-notes.md), 원래 계획은 [mvp-plan.md](./mvp-plan.md).

권장 순서: 1 → 2 → 3 → 4. 작품 추가(4)는 1과 병행해도 된다.

## 1. 실제 기기 검증 (Chrome)

자동 검증은 헤드리스 Chrome과 가짜 카메라(퍼블릭 도메인 인물 사진)로만 했다. 실제 얼굴·기기로 확인한다.

- [ ] 첫 검증 기기·OS를 정하고 기기·OS·Chrome 버전을 기록한다.
- [ ] `npm run dev`로 실행해 카메라 허용 → 실시간 합성 → 촬영 → 결과 → 저장 → 다시 촬영.
- [ ] 눈·입이 그림의 빈칸에 자연스럽게 들어가는지 확인한다. 어색하면 `src/artworks.ts`의 사각형 위치와 `src/CameraScreen.tsx`의 `PADDING`·`SMOOTHING`을 조정한다.
- [ ] 표정 변화(눈 감기, 입 크게 벌리기)를 따라가는지, 떨림이 거슬리지 않는지 확인한다.
- [ ] 합성 부위 전환(눈 / 입 / 눈+입)과 언어 전환(한국어 / 日本語)을 확인한다.
- [ ] ‘좌우 반전’ 토글로 눈·입 영상 방향이 바뀌는지, 촬영 결과에도 반영되는지 확인한다.
- [ ] 저장한 사진 파일이 기기에서 열리는지 확인한다.
- [ ] 카메라 권한 거부 → 안내 → 권한 허용 후 ‘다시 시도’.
- [ ] 모델 로딩 실패 화면을 확인한다(예: DevTools에서 `face_landmarker.task` 요청 차단). 자동 검증 미실시.
- [ ] 작품 선택으로 돌아가거나 결과 화면으로 넘어가면 카메라 표시등이 꺼지는지 확인한다.
- [ ] DevTools 네트워크 탭에서 앱 출처 외 요청이 없는지 확인한다(CSP 오류 2줄은 의도된 것, `index.html` 주석 참고).

## 2. 원격 저장소

- [x] Git 원격 저장소를 연결한다. `origin` = GitHub `LeeDDHH/face-injection-masterpiece`, `main` push 완료.
- [ ] 프로덕션 브랜치를 정한다(기본안: `main`).
- [ ] `public/models/face_landmarker.task`(약 3.8 MB)와 작품 이미지를 저장소에 그대로 둘지 확인한다. WASM은 git 제외, 빌드 때 복사.

## 3. Cloudflare 배포

계획서 원칙: Wrangler 설정과 배포 설정은 **작업 시점의 Cloudflare 공식 문서를 다시 확인한 뒤** 작성한다. 아래 메모는 참고일 뿐 확정 설정이 아니다.

- [ ] 공식 문서(Wrangler Configuration, Install/Update, Compatibility dates, Workers Static Assets, Workers Builds Configuration)를 확인하고 참조일·버전을 `implementation-notes.md`에 기록한다.
- [ ] Wrangler를 개발 의존성으로 설치하고 버전을 잠금 파일에 남긴다.
- [ ] 설정 파일(작성 시점 권고 형식, 2026-12-13 기준 `wrangler.jsonc`)을 만들고 정적 자산 경로를 Vite 빌드 결과 `dist`와 맞춘다. `compatibility_date`는 시작 시점 권고로 정한다.
- [ ] **WASM 용량 확인:** `vision_wasm_internal.wasm`, `vision_wasm_module_internal.wasm`이 각각 약 14 MB다. Workers Static Assets의 파일당 용량 제한을 확인한다. 둘 중 실제로 로드되는 파일만 배포할 수 있는지도 확인한다.
- [ ] `.wasm`·`.task` 파일의 응답 형식(Content-Type)을 확인한다.
- [ ] CSP를 `index.html`의 meta 대신 HTTP 헤더로 옮길지 검토한다(옮겨도 `connect-src 'self'` 유지).
- [ ] Workers Builds에 저장소를 연결하고 빌드 명령(`npm run build`, `prebuild`가 WASM 복사)을 설정한다. Wrangler 파일만으로 Git 자동 배포가 연결됐다고 보지 않는다.
- [ ] 배포된 HTTPS URL을 Chrome에서 열어 1번 항목을 다시 확인한다.
- [ ] 프로덕션 브랜치 변경이 공개 버전에 반영되는지 확인한다.

## 4. 작품 추가 (후보 8점)

공개할 작품 수는 아직 정하지 않았다. 후보 목록은 [mvp-plan.md](./mvp-plan.md)의 ‘작품 후보’.

| 후보 | 제공처 |
|---|---|
| [Portrait of a Woman — 쓰키오카 셋사이 추정](https://www.metmuseum.org/art/collection/search/48907) | The Met |
| [관료 초상 — 채용신](https://www.clevelandart.org/art/2020.259) | Cleveland |
| [Self-Portrait — Rembrandt, 1660](https://www.metmuseum.org/art/collection/search/437397) | The Met |
| [Princesse de Broglie — Ingres](https://www.metmuseum.org/art/collection/search/459106) | The Met |
| [Marie Emilie Coignet de Courson with a Dog — Fragonard](https://www.metmuseum.org/art/collection/search/436323) | The Met |
| [Kabuki Actor Ōtani Oniji III — Sharaku](https://www.metmuseum.org/art/collection/search/37358) | The Met |
| [Woman Relaxing after Her Bath — Utamaro](https://www.metmuseum.org/art/collection/search/36623) | The Met |
| [관료초상 — 조선, 작가 미기재](https://www.clevelandart.org/art/1999.45) | Cleveland |

작품마다:

- [ ] 공식 페이지에서 권리 표시를 다시 확인한다. The Met은 Collection API `objects/<id>`의 `isPublicDomain`·`primaryImage`, Cleveland는 Open Access(CC0) 표시를 확인한다.
- [ ] 원본을 내려받아 높이 1600px 정도로 줄여 `public/artworks/`에 둔다.
- [ ] 눈·입 사각형(px)을 정한다. 잘라낸 이미지로 눈 위치를 확인한다.
- [ ] `src/artworks.ts`에 작품명·소장처(한국어·일본어), 크기, 사각형, 권리 기록(URL·다운로드 URL·확인 날짜)을 추가한다.
- [ ] 실제 합성으로 확인한다. 얼굴이 옆을 보거나 작은 작품(우키요에·가부키 판화 등)은 사각형 비율이 맞는지 특히 본다.

## 알려진 한계 (지금은 그대로 둠)

- 머리 기울기(회전)를 보정하지 않는다. 고개를 기울이면 눈·입 영상도 기울어 보인다.
- 린트 경고 1건: `ResultScreen.tsx`의 effect 안 `setState`(Blob URL 생성·해제). 의도한 동작.
- MediaPipe 사용 로그를 CSP로 막아서 Chrome 콘솔에 오류 2줄이 남는다. 의도한 동작.

## 후속 후보 (MVP 이후)

계획서의 후속 후보 중 ‘눈만·입만 모드’는 이미 구현했다(눈 / 입 / 눈+입).

- 사각형 크기 조절
- 영상 녹화
- 여러 사람 참여
- 머리 기울기 보정

로그인, 사용자 이미지 업로드, 결과의 서버 보관은 계획상 범위 밖이다.
