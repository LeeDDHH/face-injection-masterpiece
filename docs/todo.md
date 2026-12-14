# 남은 작업

2026-12-14 기준. 완료한 것과 검증 결과는 [implementation-notes.md](./implementation-notes.md), 원래 계획은 [mvp-plan.md](./mvp-plan.md).

## 완료 (2026-12-14)

- **배포**: Cloudflare Workers Builds 연결. 프로덕션 `main` → https://face-injection-masterpiece.niche3600.workers.dev/ , 다른 브랜치는 미리보기 배포(`wrangler.jsonc`의 `previews`). Workers Logs 켬(`observability`). 응답 헤더(CSP·Permissions-Policy)와 정적 파일 확인 (#4)
- **E2E 테스트**: Playwright + Chrome 가짜 카메라. 앱 흐름, 작품 9점 합성, 표정 추적, 떨림, 권한·모델 실패 복구, 외부 요청 없음, CSP 차단. 로컬과 배포 URL 모두 통과. [e2e/README.md](../e2e/README.md)
- **실기기 확인**: 휴대폰 Chrome으로 사용. 촬영 후 기다리는 동안 표시가 없던 문제를 고침(진행 표시, 실패 시 안내) (#3)
- **작품 사각형**: 현재 9점 그대로 유지하기로 결정 (#6)

남은 수동 확인은 [manual-checks.md](./manual-checks.md)(칸 위치의 미적 판단, 휴대폰 실기기).

## 1. 정할 것 (#5)

- [ ] 프로덕션 브랜치: 현재 `main`으로 운영 중. 확정할지.
- [ ] 모델(`public/models/face_landmarker.task`, 약 3.8 MB)과 작품 이미지(9점, 약 5.3 MB)를 저장소에 둘지. 작품을 크게 늘리지 않는 한 지금 방식으로 충분하다. 늘릴 때(아래 4) 다시 정한다.

## 2. 퍼블릭 전환 준비

저장소를 공개해도 막는 문제는 없음(비밀정보·로컬 경로 없음, 작품은 퍼블릭 도메인·CC0). 공개 전에:

- [ ] LICENSE 추가(코드 라이선스 선택).
- [ ] MediaPipe 모델(Apache 2.0)과 E2E 영상(NASA, 퍼블릭 도메인) 출처를 README 또는 NOTICE에 표기.
- [ ] 커밋 작성자 이메일이 공개되는 것을 감수할지 정한다.

## 3. 떨림 보정 (`SMOOTHING`)

E2E 측정에서 `SMOOTHING`을 꺼도 떨림이 거의 같았다(입 칸 6.4 → 7.2 px). 현재 0.45는 렌더 프레임마다 섞어서 카메라 프레임 단위 흔들림을 거의 줄이지 못한다. 실제로 거슬리면 값이나 섞는 방식을 바꾸고 `e2e/jitter.e2e.ts`의 측정값으로 비교한다. 상세는 [e2e/README.md](../e2e/README.md).

## 4. 작품 늘리기 (선택)

100점까지는 현실적이지만 수작업으로는 무리. 먼저 도구를 만든다.

- [ ] 권리 확인(The Met·Cleveland API) → 다운로드 → 리사이즈 → 썸네일 → 작품 이미지에 얼굴 인식을 돌려 사각형 초안을 만드는 스크립트.
- [ ] 선택 화면용 썸네일(지금은 원본 이미지를 그대로 씀, `src/App.tsx`).
- [ ] 작품이 많아지면 선택 화면에 필터(지역·시대).
- [ ] 이미지 용량이 커지면 보관 방식(#5) 재검토.

## 알려진 한계 (지금은 그대로 둠)

- 머리 기울기(회전)를 보정하지 않는다. 고개를 기울이면 눈·입 영상도 기울어 보인다. (#7)
- 린트 경고 1건: `ResultScreen.tsx`의 effect 안 `setState`(Blob URL 생성·해제). 의도한 동작.
- MediaPipe 사용 로그를 CSP로 막아서 Chrome 콘솔에 오류가 남는다(로컬 1건, 배포는 CSP가 header·meta 두 곳이라 2건씩). 의도한 동작. E2E가 반복되지 않음을 확인.

## 후속 후보 (MVP 이후, #8)

- 사각형 크기 조절
- 영상 녹화
- 여러 사람 참여
- 머리 기울기 보정 (#7)

로그인, 사용자 이미지 업로드, 결과의 서버 보관은 계획상 범위 밖이다.
