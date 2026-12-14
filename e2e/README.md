# E2E 테스트

Playwright로 Chrome의 가짜 카메라를 써서 앱 전체 흐름을 확인한다. 자동으로 확인할 수 없는 항목은 [docs/manual-checks.md](../docs/manual-checks.md).

## 실행

```bash
npm run test:e2e                         # 로컬 빌드(vite preview, :4173)를 대상으로
E2E_BASE_URL=https://face-injection-masterpiece.niche3600.workers.dev/ npm run test:e2e   # 배포 URL을 대상으로
```

- 설치된 Google Chrome을 쓴다(`channel: 'chrome'`). Playwright 브라우저를 따로 받지 않는다.
- 로컬 대상일 때는 `npm run build` 후 `vite preview`를 띄운다. 이미 4173 포트에 서버가 있으면 그것을 쓴다.
- `vite preview`는 `public/_headers`를 적용하지 않는다(CSP는 `index.html`의 meta로 적용). 응답 헤더는 배포 URL에서 `curl -I`로 확인한다.

## 가짜 카메라

`fixtures/face.mjpeg`: 렘브란트 「자화상」(1660, The Met, 퍼블릭 도메인)의 얼굴 부분을 640×480 JPEG 한 장으로 만든 것. Chrome의 `--use-file-for-fake-video-capture`로 넣는다.

다시 만들 때:

```bash
ffmpeg -i public/artworks/rembrandt-1660.jpg \
  -vf "scale=1280:-2,crop=960:720:(iw-960)/2:ih*0.08,scale=640:480" \
  -frames:v 1 -q:v 4 -f mjpeg e2e/fixtures/face.mjpeg
```

정지 화상이라 표정 변화·떨림은 확인할 수 없다.

## 확인하는 것

| 테스트 | 내용 |
|---|---|
| 작품 목록 | `src/artworks.ts`의 작품 수만큼 카드가 나온다 |
| 실시간 합성(작품별) | 작품마다 얼굴을 인식해 촬영 버튼이 켜지고 안내 문구가 바뀐다 |
| 합성 부위 | 눈 / 입 / 눈+입이 선택되고 각각 화면이 다르다 |
| 좌우 반전 → 촬영 → 저장 → 다시 촬영 | 반전 시 화면이 바뀐다. 결과 화면에서 카메라가 꺼진다. 파일 이름 `myeonghwa-<id>-<YYYYMMDD-HHMMSS>.jpg`, JPEG로 디코딩되고 크기가 작품 크기와 같다. 다시 촬영 후 반전 유지 |
| 작품 선택으로 돌아가기 | 카메라 트랙이 해제된다 |
| 언어 전환 | 日本語로 바로 바뀌고 새로고침 후에도 유지된다 |
| 카메라 권한 없음 | 안내 → 권한 허용 → ‘다시 시도’로 복구 |
| 사이트 설정 차단·허용 | CDP `Browser.setPermission`으로 카메라를 차단 → 안내 → 허용 → ‘다시 시도’로 복구 |
| 모델 로드 실패 | `face_landmarker.task`를 막으면 안내가 나오고 카메라가 꺼진다. 막기를 풀고 ‘다시 시도’로 복구 |
| 외부 요청 | 촬영까지 앱 출처 밖으로 요청하지 않는다 |
| MediaPipe 사용 로그(약 2분) | 첫 전송(작업 생성 60초 후)이 CSP `connect-src`로 막히고, 다음 60초 주기에 다시 시도하지 않는다. 막힘 보고는 CSP 정책 수만큼(로컬 meta 1, 배포 header+meta 2) |

카메라 해제는 `getUserMedia`가 돌려준 트랙의 `readyState`로 판단한다. Chrome의 카메라 표시등은 live 트랙이 있을 때만 켜지므로 같은 확인이다.
