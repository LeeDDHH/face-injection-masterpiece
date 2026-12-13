---
title: "명화 표정 카메라 — MVP 계획"
date: 2026-12-13
tags:
  - 앱기획
  - 얼굴합성
  - MVP
---

# 명화 표정 카메라 — MVP 계획

## 목표와 완료 기준

명화·동양화 속 인물의 눈과 입에 사용자 카메라 영상의 해당 부분을 네모나게 합성한다. 사용자가 원하는 표정을 짓고 촬영 버튼을 누르면 그 순간의 합성 사진을 확인하고 기기에 저장할 수 있다.

그림은 눈 주변·입 주변이 네모로 비워진 상태로 준비한다. 고정된 빈칸에 카메라에서 인식한 눈·입 영상을 실시간으로 표시한다. 사용자는 촬영 전부터 표정을 바꾸며 가지고 놀 수 있다.

완료 기준: 준비된 작품 선택 → 카메라 허용 → 눈·입 합성 확인 → 촬영 → 결과 확인 → 사진 저장 또는 다시 촬영.

## 확정한 MVP 범위

- 운영자가 준비한 작품 선택.
- 얼굴은 하나만 탐지·처리하고 눈·입 영상을 그림의 고정 사각형 빈칸에 실시간으로 표시.
- 촬영 버튼을 누르면 현재 표시된 완성 합성 프레임을 사진으로 고정. 촬영 후 얼굴을 다시 분석하는 방식은 필수로 두지 않음.
- 결과 화면에서 같은 고정 이미지를 확인하고 저장.
- 결과 화면에 ‘다시 촬영’과 ‘사진 저장’ 버튼을 명확하게 표시.
- 얼굴 영상과 합성 결과는 사용자 브라우저에서 처리하며 서버로 업로드하지 않도록 구현.

웃음·놀람 등 감정 분류는 요구하지 않는다. 실제 눈·입 영상으로 사용자의 표정을 표현한다.

여러 사람이 있는지 별도로 탐지해 촬영을 차단하는 요구는 제외한다. 재미 때문에 다시 촬영했는지 위치 오류 때문에 다시 촬영했는지 이유를 분류·기록하는 검증도 MVP에서 제외한다. 별도 설문·행동 분석 기능을 추가하지 않는다.

## 지원 환경

- 지원 브라우저는 **Google Chrome만** 대상으로 한다.
- Safari·Firefox·Edge와 메신저 등의 앱 내 브라우저 호환 대응은 MVP 범위에서 제외한다.
- 확인할 Chrome은 정식 버전을 기본안으로 두고, 실제 검증 시 기기·OS·Chrome 버전을 기록한다.
- Chrome에서 카메라 권한, 모델·WASM 로딩, 실시간 합성, 현재 화면 촬영, 저장 파일 열기, 재촬영을 확인한다.
- 브라우저 선택이 OS·기기 선택까지 확정한 것은 아니다. 첫 검증 기기와 OS는 구현 시 정한다.

## 작품 이미지 확보·배포 방침

**개발자가 공식 제공처에서 개별 이미지의 사용 조건을 확인하고 파일을 미리 다운로드한 뒤, 웹앱의 정적 파일로 함께 배포한다.**

- 후보는 공식 제공처가 이미지에 OA·CC0·Public Domain 표시와 재사용 조건을 제공하는 작품에서 선정한다.
- 앱 실행 중 사용자 브라우저가 미술관 이미지 서버에 직접 요청하는 방식을 기본 구조로 삼지 않는다.
- 앱과 작품 이미지는 같은 출처에서 제공한다. 외부 이미지의 CORS 설정 때문에 Canvas 결과 저장이 차단되는 문제를 피하기 위한 설계다.
- 작품 추가·교체 시에도 공식 조건 확인과 기록 절차를 적용한다.
- 얼굴 합성에 사용할 사각형 위치는 작품별로 운영자가 미리 지정한다.

| 작품별 관리 정보 | 목적 |
|---|---|
| 로컬 이미지 파일 경로 | 정적 파일 배포 |
| 작품명·작가·소장처 | 작품 정보와 출처 표시 |
| 원본 작품 URL·공식 다운로드 URL | 이미지 출처 추적 |
| 권리 표시·정책 URL·확인 날짜·확인 기록 | 선정 근거 보관 |
| 눈·입의 사각형 위치 | 작품별 합성 설정 |

정적 파일을 제공하는 호스팅은 필요하다. 현재 범위에서는 별도 백엔드 API나 데이터베이스를 요구하지 않는다.

## 배포 계획 — Cloudflare

배포 플랫폼은 사용자 결정에 따라 **Cloudflare**로 정한다. 신규 정적 웹앱의 기본안은 **Cloudflare Workers Static Assets**로 두며, 프런트엔드 빌드 결과와 작품 이미지를 함께 제공한다. Cloudflare 공식 문서는 신규 정적 사이트에 Workers를 권장하며, 정적 파일만 제공할 경우 Worker 스크립트 없이 구성할 수 있다고 안내한다.

| 항목 | 계획 |
|---|---|
| 배포 플랫폼 | Cloudflare — 확정 |
| 호스팅 기본안 | Workers Static Assets |
| 지원 브라우저 | Google Chrome만 |
| 배포 파일 | 웹앱 빌드 결과, 작품 이미지·설정, 배포 조건을 확인한 얼굴 인식 모델·WASM |
| 브라우저 처리 | 얼굴 하나 탐지, 실시간 합성, 현재 화면 촬영, 결과 사진 저장 |
| 서버 측 처리 | 현재 MVP에서는 별도 API·얼굴 추론·사진 보관을 추가하지 않음 |
| 자동 배포 권고 | Git 저장소를 Workers Builds에 연결해 선택한 프로덕션 브랜치 변경 시 빌드·배포 |
| 프런트엔드 후보 | React + Vite + TypeScript. 아직 확정하지 않음 |

Git 저장소·프로덕션 브랜치·도메인·빌드 명령은 실제 프로젝트를 구성할 때 정한다. Vite를 채택하면 기본 빌드 결과인 `dist`를 정적 자산 대상으로 구성하는 안을 사용한다. Git 연동과 배포를 실제로 수행한 상태는 아니다.

### Wrangler·배포 설정의 최신 자료 적용 원칙

**Wrangler 관련 파일 작성·수정과 실제 배포 설정은 작업 시점의 Cloudflare 공식 문서를 온라인으로 다시 확인한 뒤 수행한다. 이 기획서에 적힌 명령·경로·권고는 참고이며, 구현 시점의 유효성을 확인 없이 확정 설정으로 복사하지 않는다.**

- 신규 프로젝트의 설정 형식은 작업 시점 공식 권고에 따른다. 2026-12-13 확인 시 공식 문서는 `wrangler.jsonc`를 권장했다. 실제 파일 생성 때 다시 확인한다.
- `$schema`는 프로젝트에 설치한 Wrangler가 제공하는 스키마를 참조하고, 사용한 필드가 해당 버전에서 유효한지 확인한다.
- Wrangler는 프로젝트 개발 의존성으로 설치한다. 시작 시 최신 안정 버전과 요구 환경을 확인하고, 채택한 버전은 의존성·잠금 파일에 기록해 로컬과 CI에서 재현한다. 배포마다 미설치 CLI의 자동 최신 버전에 의존하는 구성을 피한다.
- `compatibility_date`는 프로젝트 시작 시점의 공식 권고로 정한다. 이후 변경은 호환성 변경 내용을 확인하고 검증한 뒤 반영하며, 배포할 때마다 자동으로 날짜를 변경하지 않는다.
- Wrangler 설정은 Worker의 정적 자산·런타임·배포 대상을 관리한다. Git 연결·프로덕션 브랜치·CI 빌드/배포 명령은 Workers Builds의 별도 설정이므로 함께 확인한다. Wrangler 파일만으로 Git 자동 배포 연결이 완료됐다고 간주하지 않는다.
- 프레임워크 또는 Cloudflare Vite 플러그인을 채택하면 해당 공식 가이드를 확인한다. 수동 정적 자산 설정과 프레임워크가 생성하는 설정을 확인 없이 섞지 않는다. 실제 빌드 결과 경로를 확인한다.
- 구현 문서에 참조 URL·확인 날짜·채택한 Wrangler 및 Node.js 버전·설정 근거를 짧게 기록한다. 공식 문서를 확인할 수 없는 항목은 미확인으로 표시한다.

설정 작성 때 확인할 공식 레퍼런스:

| 확인 대상 | 공식 문서 |
|---|---|
| Wrangler 파일 형식·필드·스키마 | [Wrangler Configuration](https://developers.cloudflare.com/workers/wrangler/configuration/) |
| 설치·업데이트·요구 환경 | [Install/Update Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/) |
| 호환 날짜와 변경 확인 | [Compatibility dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/) |
| 정적 자산 제공·출력 경로 | [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) |
| Git·빌드·배포 명령 설정 | [Workers Builds Configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) |

배포 확인 항목:

- [ ] Wrangler·정적 배포·Workers Builds의 공식 문서를 작업 시점에 확인하고 참조일과 사용 버전을 기록한다.
- [ ] 선택한 설정 파일의 스키마·정적 자산 경로와 실제 빌드 결과가 일치하는지 확인한다.
- [ ] 앱과 작품 이미지가 같은 출처에서 정상 로드되는지 확인한다.
- [ ] 모델·WASM의 경로, 응답 형식과 정적 파일 용량 제한을 확인한다.
- [ ] 배포된 HTTPS URL을 Chrome에서 열어 카메라 허용·실시간 합성·촬영·저장·재촬영을 확인한다.
- [ ] Workers Builds를 채택하면 프로덕션 브랜치의 변경이 실제 공개 버전에 반영되는지 확인한다.

## 처리 위치

| 위치 | 역할 |
|---|---|
| Cloudflare 정적 호스팅 | 웹앱, 선정한 작품 이미지, 얼굴 인식에 필요한 배포 파일 제공 |
| 사용자 브라우저 | 카메라 접근, 얼굴 좌표 탐지, Canvas 합성, 촬영 결과 생성 |
| 사용자 기기 | 사용자가 저장한 결과 이미지 보관 |

## 구현 후보와 검증 항목

얼굴 좌표 탐지는 MediaPipe Face Landmarker, 합성은 Canvas를 후보로 둔다. MediaPipe를 사용할 경우 `numFaces: 1`로 얼굴 하나만 처리한다. 배포 플랫폼은 Cloudflare이며 Workers Static Assets를 기본안으로 둔다. 프레임워크는 미정이다.

- [ ] 공식 이미지와 사용 조건 기록을 확보한다.
- [ ] 작품 하나에 눈·입의 목적지 사각형을 지정한다.
- [ ] 카메라에서 눈·입 위치를 탐지하고 사각형으로 잘라 합성한다.
- [ ] 촬영 전에 그림의 빈칸에 눈·입 영상이 실시간으로 표시되는지 확인한다.
- [ ] 촬영 시 보이는 완성 합성 프레임이 결과 화면과 저장 파일에 동일하게 사용되는지 확인한다.
- [ ] 대상 기기의 Chrome에서 합성 사진을 다운로드하고 저장 파일이 열리는지 확인한다.
- [ ] 얼굴을 찾지 못하면 촬영을 막고 위치 안내를 제공한다.
- [ ] 결과 화면의 ‘다시 촬영’과 ‘사진 저장’ 버튼이 명확하고 실제 동작하는지 확인한다.
- [ ] 눈·입이 빈칸에 올바르게 배치되는지는 기능 점검으로 확인한다. 사용자 재촬영 이유를 추정해 판정하지 않는다.
- [ ] 카메라 권한 거절·모델 로딩 실패·재촬영 동작을 확인한다.
- [ ] HTTPS 환경에서 카메라 실행을 확인한다.
- [ ] 얼굴 영상·좌표·결과 사진을 네트워크로 전송하지 않는지 확인한다.
- [ ] 화면을 종료할 때 카메라를 중지한다.

## 작품 후보 — 아직 다운로드·최종 선정하지 않음

후보는 기존 3점에 6점을 추가해 총 9점으로 넓힌다. 후보 목록의 크기와 첫 작품으로 기술 흐름을 구현하는 순서는 별도로 관리한다. 공개할 작품 수는 아직 확정하지 않았다.

아래는 2026-12-13에 대화 중 공식 페이지에서 확인한 작품 정보와 권리 표시다. 새 후보의 파일 다운로드, 네모 영역 지정, 실제 합성 시험은 아직 수행하지 않았다. ‘Public Domain’ 표시는 The Met의 OA·CC0 정책과 함께 확인한다.

| 상태 | 구분 | 작품·작가와 공식 페이지 | 제공처의 표시·다운로드 안내 |
|---|---|---|---|
| 기존 | 서양화 | [밀짚모자를 쓴 자화상 — Vincent van Gogh](https://www.metmuseum.org/art/collection/search/436532) | The Met / Public Domain / Download Image |
| 기존 | 일본 회화 | [Portrait of a Woman — 쓰키오카 셋사이 추정](https://www.metmuseum.org/art/collection/search/48907) | The Met / Public Domain / Download Image |
| 기존 | 한국 초상화 | [관료 초상 — 채용신](https://www.clevelandart.org/art/2020.259) | Cleveland / 복사·변형·배포 허용 / Print 다운로드 |
| 추가 | 서양화 | [Self-Portrait — Rembrandt, 1660](https://www.metmuseum.org/art/collection/search/437397) | The Met / Public Domain / Download Image |
| 추가 | 서양화 | [Princesse de Broglie — Jean Auguste Dominique Ingres](https://www.metmuseum.org/art/collection/search/459106) | The Met / Public Domain / Download Image |
| 추가 | 서양화 | [Marie Emilie Coignet de Courson with a Dog — Jean Honoré Fragonard](https://www.metmuseum.org/art/collection/search/436323) | The Met / Public Domain / Download Image |
| 추가 | 일본 판화 | [Kabuki Actor Ōtani Oniji III as Yakko Edobei — Tōshūsai Sharaku](https://www.metmuseum.org/art/collection/search/37358) | The Met / Public Domain / Download Image |
| 추가 | 일본 판화 | [Woman Relaxing after Her Bath — Kitagawa Utamaro](https://www.metmuseum.org/art/collection/search/36623) | The Met / Public Domain / Download Image |
| 추가 | 한국 초상화 | [관료초상 — 조선, 작가 미기재, 1800년대 초](https://www.clevelandart.org/art/1999.45) | Cleveland / 복사·변형·배포 허용 / Print 다운로드 |

추가 후보의 기획상 비교 방향은 자화상·복식 초상화·가부키 인물·우키요에 인물·한국 초상화처럼 표현의 폭을 넓히는 것이다. 어떤 작품이 더 재미있는지는 실제 합성 전에는 판단하지 않는다. 각 작품에서 눈·입이 차지하는 크기와 얼굴 방향에 맞춰 고정 사각형을 설정한다.

실제 배포 파일을 확보할 때 권리 표시를 다시 확인한다. 공식 조건을 근거로 선정하며, 모든 국가·사용 상황에 대한 법적 무위험을 보장한다는 의미는 아니다.

## 후속 검토

눈만·입만 모드, 사각형 크기 조절, 영상 녹화, 여러 사람 참여는 후속 후보로 둔다. 로그인·사용자 이미지 업로드·결과의 서버 보관은 현재 MVP 범위에 포함하지 않는다.

## 검토 후 사용자 확정사항 — 2026-12-13

- 촬영 전 실시간 합성을 제공하며 촬영 시 현재 보이는 합성 화면을 그대로 고정한다.
- 얼굴 하나만 인식하는 것으로 충분하다. 여러 얼굴 감지·거부는 제외한다.
- 재미·위치 오류에 따른 재촬영 이유를 분류하는 요구는 제외한다.
- 결과 화면에 저장 버튼을 명확히 제공하고 동작을 확인한다. 이로써 모든 사용성 문제가 해소됐다고 주장하지 않는다.
- 공식 조건을 확인한 작품 파일을 사전 다운로드해 앱과 같은 출처에서 배포하는 방침은 유지한다.
- 배포 플랫폼은 Cloudflare로 한다. Workers Static Assets와 Git 연동 빌드를 기본안으로 검토한다.
- 지원 브라우저는 Google Chrome으로 한정한다. 다른 브라우저의 호환 대응은 MVP 범위에 포함하지 않는다.
- Wrangler 관련 파일과 Cloudflare 배포 설정은 실제 작성·수정·배포 시점의 최신 공식 자료를 확인해 적용한다.

위 내용은 독립 검토의 일부 권고보다 우선하는 사용자 결정이다.

## 근거 문서

- [The Met 이미지 사용 FAQ](https://www.metmuseum.org/policies/frequently-asked-questions-image-and-data-resources): OA 이미지의 사용·다운로드와 CC0 범위.
- [클리블랜드 미술관 Open Access](https://www.clevelandart.org/open-access): CC0 이미지의 다운로드·변형·재사용과 검색 필터 안내.
- [MDN: Canvas에서 외부 이미지 사용](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image): CORS 미허용 이미지의 Canvas 내보내기 제한.
- [MediaPipe Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker?tab=Web): 웹에서 얼굴 랜드마크 탐지.
- [MediaPipe FaceLandmarkerOptions](https://developers.google.com/edge/api/mediapipe/js/tasks-vision.facelandmarkeroptions): `numFaces` 최대 탐지 수 설정.
- [MDN: getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia): 카메라 권한과 보안 컨텍스트 요구.
- [Cloudflare Workers Best Practices](https://developers.cloudflare.com/workers/best-practices/): 신규 프로젝트의 Workers Static Assets 권고와 정적 사이트 구성.
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/): 빌드 결과와 정적 파일 배포.
- [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/): Git 연동 자동 빌드·배포.
- [Wrangler Configuration](https://developers.cloudflare.com/workers/wrangler/configuration/): 설정 파일의 형식·필드·스키마.
- [Install/Update Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/): 프로젝트별 설치·버전 확인·요구 환경.
- [Compatibility dates](https://developers.cloudflare.com/workers/configuration/compatibility-dates/): 호환 날짜 선택과 갱신 시 검증.
- [Workers Builds Configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/): CI 설정과 Wrangler 설정의 관리 범위.

사용 조건과 기술 설명은 대화 중 2026-12-13에 확인한 공식 문서를 바탕으로 정리했다. 제품 범위와 구현 구조는 이 대화의 합의 및 설계 제안이다.
