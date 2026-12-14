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

2026-12-14에 설정까지 완료(기록: `implementation-notes.md`의 ‘Cloudflare 배포 설정’). 남은 것은 대시보드 작업과 배포 후 확인.

- [x] 공식 문서를 확인하고 참조일·버전을 `implementation-notes.md`에 기록한다.
- [x] Wrangler 4.173.1을 개발 의존성으로 설치(정확한 버전 고정).
- [x] `wrangler.jsonc` 작성(`assets.directory: ./dist`, `compatibility_date: 2026-12-14`).
- [x] WASM 용량 확인: 파일당 제한 25 MiB, 실제로 로드되는 `vision_wasm_internal.*`만 복사(14.07 MiB).
- [x] Content-Type 확인: `.task`만 `public/_headers`에서 지정.
- [x] CSP를 `public/_headers`의 HTTP 헤더로도 보냄. meta CSP는 개발 서버용으로 유지.
- [ ] 이 변경을 `main`에 병합한다(Workers Builds는 `main`의 설정 파일을 사용).
- [ ] Cloudflare 대시보드 → Workers & Pages → Create application → GitHub에서 이 저장소를 연결한다. 기존 Worker라면 Settings → Builds → Connect.
- [ ] Worker 이름을 `face-injection-masterpiece`로 정확히 맞춘다(`wrangler.jsonc`의 `name`과 다르면 빌드 실패).
- [ ] 프로덕션 브랜치 `main`, 빌드 명령 `npm run build`(`prebuild`가 WASM 복사), 배포 명령은 기본값 `npx wrangler deploy`, 루트 디렉터리는 비움.
- [ ] 다른 브랜치의 미리보기 배포를 쓸지 정한다(기본 `npx wrangler preview`).
- [ ] 배포 후 응답 헤더에 CSP가 있는지 확인한다.
- [ ] 배포된 HTTPS URL을 Chrome에서 열어 1번 항목을 다시 확인한다.
- [ ] 프로덕션 브랜치 변경이 공개 버전에 반영되는지 확인한다.

## 4. 작품 추가

2026-12-14에 후보 8점을 모두 추가(권리 확인·이미지·사각형·`src/artworks.ts` 등록). 상세는 `implementation-notes.md`의 ‘작품 8점 추가’. 현재 9점.

- [ ] 실제 합성으로 사각형을 확인·조정한다. 특히 측면 얼굴(샤라쿠·우타마로), 작은 얼굴(앵그르), 기운 얼굴(프라고나르).
- [ ] 셋사이 「여인 초상」은 Met 이미지가 흑백이라 컬러 영상과 어울리는지 보고 유지 여부를 정한다.
- [ ] 관료 초상 2점은 전신상에서 상반신만 잘라 썼다. 이 방식으로 괜찮은지 정한다.
- [ ] 작품을 더 늘릴지 정한다.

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
