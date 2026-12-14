# E2E 테스트

Playwright로 Chrome의 가짜 카메라를 써서 앱 전체 흐름, 표정 추적, 떨림을 확인한다. 자동으로 확인할 수 없는 항목은 [docs/manual-checks.md](../docs/manual-checks.md).

## 실행

```bash
npm run test:e2e                         # 로컬 빌드(vite preview, :4173)를 대상으로
E2E_BASE_URL=https://face-injection-masterpiece.niche3600.workers.dev/ npm run test:e2e   # 배포 URL을 대상으로
```

- 설치된 Google Chrome을 쓴다(`channel: 'chrome'`). Playwright 브라우저를 따로 받지 않는다.
- 로컬 대상일 때는 `npm run build` 후 `vite preview`를 띄운다. 이미 4173 포트에 서버가 있으면 그것을 쓴다.
- `vite preview`는 `public/_headers`를 적용하지 않는다(CSP는 `index.html`의 meta로 적용). 응답 헤더는 배포 URL에서 `curl -I`로 확인한다.

## 가짜 카메라

Chrome의 `--use-file-for-fake-video-capture`로 넣는다. 영상마다 Playwright project가 하나씩 있다(`playwright.config.ts`).

| 파일 | project | 내용 | 출처 |
|---|---|---|---|
| `fixtures/face.mjpeg` (18 KB) | `still` → `app.e2e.ts` | 정지한 얼굴 1장, 640×480 | 렘브란트 「자화상」(1660), The Met, 퍼블릭 도메인 (`public/artworks/rembrandt-1660.jpg`) |
| `fixtures/face-noisy.mjpeg` (0.9 MB) | `noisy` → `jitter.e2e.ts` | 같은 얼굴에 프레임마다 다른 노이즈, 400×300, 10 fps, 3초 | 위와 같음 |
| `fixtures/talking.mjpeg` (1.4 MB) | `talking` → `motion.e2e.ts` | 웹캠 앞에서 말하는 사람(입 개폐, 눈 깜빡임, 머리 움직임), 480×360, 10 fps, 8초 | [Ask Astronaut Greg Chamitoff: 'The Smell of Space'](https://commons.wikimedia.org/wiki/File:Ask_Astronaut_Greg_Chamitoff-_%27The_Smell_of_Space%27.webm), NASA Johnson, 퍼블릭 도메인(미국 연방정부 저작물). 2026-12-14 확인 |

다시 만들 때:

```bash
# face.mjpeg
ffmpeg -i public/artworks/rembrandt-1660.jpg \
  -vf "scale=1280:-2,crop=960:720:(iw-960)/2:ih*0.08,scale=640:480" \
  -frames:v 1 -q:v 4 -f mjpeg e2e/fixtures/face.mjpeg
# face-noisy.mjpeg
ffmpeg -loop 1 -i public/artworks/rembrandt-1660.jpg \
  -vf "scale=1280:-2,crop=960:720:(iw-960)/2:ih*0.08,scale=400:300,noise=alls=25:allf=t,fps=10" \
  -t 3 -q:v 7 -f mjpeg e2e/fixtures/face-noisy.mjpeg
# talking.mjpeg (원본 webm은 위 Commons 페이지에서 받는다)
ffmpeg -ss 22 -t 8 -i "Ask_Astronaut_Greg_Chamitoff-_'The_Smell_of_Space'.webm" \
  -vf "crop=540:405:90:0,scale=480:360,fps=10" -q:v 6 -f mjpeg e2e/fixtures/talking.mjpeg
```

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
| (`talking`) 표정 추적 | 말하는 얼굴 6초 동안 얼굴을 90% 이상 인식하고, 눈·입 칸의 내용이 계속 바뀐다(샘플 간 중앙값 > 10/255, 측정 약 32). 칸 밖 그림은 그대로 |
| (`noisy`) 떨림 | 움직이지 않는 얼굴에서 눈·입 칸 속 그림이 프레임 사이에 움직인 거리 ≤ 10 px(측정: 눈 ≤ 3.6, 입 ≤ 6.4). 거리는 흐리게 한 두 프레임을 가장 잘 맞추는 이동량으로 추정(`estimateShift`, 노이즈만으로는 ≤ 1 px 오차) |
| MediaPipe 사용 로그(약 2분) | 첫 전송(작업 생성 60초 후)이 CSP `connect-src`로 막히고, 다음 60초 주기에 다시 시도하지 않는다. 막힘 보고는 CSP 정책 수만큼(로컬 meta 1, 배포 header+meta 2) |

카메라 해제는 `getUserMedia`가 돌려준 트랙의 `readyState`로 판단한다. Chrome의 카메라 표시등은 live 트랙이 있을 때만 켜지므로 같은 확인이다.

## 떨림 측정에서 알게 된 것 (2026-12-14)

`SMOOTHING`을 끄면(1) 입 칸의 최대 이동이 6.4 → 7.2 px로 거의 같다. 현재 값 0.45는 렌더 프레임마다 섞기 때문에 약 2프레임 안에 새 위치로 따라가고, 카메라 프레임마다 생기는 랜드마크 흔들림은 거의 줄이지 못한다. 떨림이 실제로 거슬리면 `SMOOTHING`을 낮추거나 카메라 프레임 단위로 섞는 방식을 검토하고, 이 테스트의 측정값으로 비교한다.
