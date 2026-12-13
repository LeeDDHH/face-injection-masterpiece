# 명화 표정 카메라

명화 속 인물의 눈·입 자리에 내 카메라 영상의 눈·입을 실시간으로 넣고, 촬영해서 저장하는 웹앱 (Google Chrome 대상). 화면 언어: 한국어·일본어.

- 계획: [docs/mvp-plan.md](docs/mvp-plan.md)
- 코드 구조: [docs/architecture.md](docs/architecture.md)
- 구현 기록·검증 결과: [docs/implementation-notes.md](docs/implementation-notes.md)
- 남은 작업: [docs/todo.md](docs/todo.md)

## 실행

```bash
npm install
npm run dev      # http://localhost:5173 (카메라는 localhost 또는 HTTPS에서만 동작)
npm test
npm run build    # dist/
```

## 작품 추가

1. 공식 제공처에서 권리 표시(OA·CC0·Public Domain)를 확인하고 이미지를 내려받아 `public/artworks/`에 둔다.
2. `src/artworks.ts`에 작품명·소장처(한국어·일본어), 이미지 크기, 눈·입 사각형(px), 권리 기록(URL·확인 날짜)을 추가한다.
