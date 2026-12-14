/** UI text for every supported language, plus locale detection. Add a key to `ko`, then the compiler asks for it in `ja`. */
export type Locale = 'ko' | 'ja'

export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'ko', label: '한국어' },
  { value: 'ja', label: '日本語' },
]

const ko = {
  appTitle: '명화 표정 카메라',
  intro: '작품을 고르면 그림 속 인물의 눈과 입에 내 표정이 들어갑니다.',
  privacy: '카메라 영상과 사진은 이 브라우저 안에서만 처리되며 서버로 전송되지 않습니다.',
  languageLabel: '언어',
  backToSelect: '← 작품 선택',
  liveCanvasLabel: '실시간 합성 화면',
  loading: '카메라와 얼굴 인식을 준비하는 중…',
  capturing: '사진을 만드는 중…',
  captureFailed: '사진을 만들지 못했습니다. 다시 촬영해 주세요.',
  retry: '다시 시도',
  hintFaceFound: '표정을 지어 보세요. 마음에 들면 촬영!',
  hintNoFace: '얼굴을 찾지 못했습니다. 얼굴 전체가 카메라 가운데 오도록 해 주세요.',
  modeGroupLabel: '합성할 부위',
  modeEyes: '눈',
  modeMouth: '입',
  modeBoth: '눈+입',
  flip: '좌우 반전',
  shutter: '촬영',
  resultTitle: '촬영 결과',
  resultAlt: (title: string) => `${title} 합성 사진`,
  retake: '다시 촬영',
  save: '사진 저장',
  errorPermissionDenied:
    '카메라 권한이 거부되었습니다. 주소창 왼쪽의 사이트 설정에서 카메라를 허용한 뒤 다시 시도해 주세요.',
  errorNoCamera: '사용할 수 있는 카메라를 찾지 못했습니다.',
  errorCameraBusy: '다른 앱이 카메라를 사용 중입니다. 해당 앱을 닫고 다시 시도해 주세요.',
  errorInsecure: '카메라는 HTTPS 또는 localhost에서만 사용할 수 있습니다.',
  errorGeneric: '얼굴 인식 모델이나 카메라를 준비하지 못했습니다. 다시 시도해 주세요.',
}

export type Messages = typeof ko

// `satisfies` makes the compiler reject a missing or extra key in a translation.
const ja = {
  appTitle: '名画表情カメラ',
  intro: '作品を選ぶと、絵の中の人物の目と口にあなたの表情が入ります。',
  privacy: 'カメラ映像と写真はこのブラウザの中だけで処理され、サーバーには送信されません。',
  languageLabel: '言語',
  backToSelect: '← 作品選択',
  liveCanvasLabel: 'リアルタイム合成画面',
  loading: 'カメラと顔認識を準備しています…',
  capturing: '写真を作成しています…',
  captureFailed: '写真を作成できませんでした。もう一度撮影してください。',
  retry: 'もう一度試す',
  hintFaceFound: '表情を作ってみましょう。気に入ったら撮影!',
  hintNoFace: '顔が見つかりません。顔全体がカメラの中央に来るようにしてください。',
  modeGroupLabel: '合成する部位',
  modeEyes: '目',
  modeMouth: '口',
  modeBoth: '目+口',
  flip: '左右反転',
  shutter: '撮影',
  resultTitle: '撮影結果',
  resultAlt: (title: string) => `${title}の合成写真`,
  retake: '撮り直す',
  save: '写真を保存',
  errorPermissionDenied:
    'カメラの使用が許可されていません。アドレスバー左のサイト設定でカメラを許可してから、もう一度お試しください。',
  errorNoCamera: '使用できるカメラが見つかりません。',
  errorCameraBusy: '他のアプリがカメラを使用中です。そのアプリを閉じてから、もう一度お試しください。',
  errorInsecure: 'カメラは HTTPS または localhost でのみ使用できます。',
  errorGeneric: '顔認識モデルまたはカメラを準備できませんでした。もう一度お試しください。',
} satisfies Messages

export const MESSAGES: Record<Locale, Messages> = { ko, ja }

/** Translations keyed by locale, for data such as artwork titles. */
export type Localized = Record<Locale, string>

/** Saved choice wins; otherwise the first browser language we support; otherwise Korean. */
export function detectLocale(saved: string | null, browserLanguages: readonly string[]): Locale {
  if (saved === 'ko' || saved === 'ja') return saved
  for (const lang of browserLanguages) {
    const base = lang.toLowerCase().split('-')[0]
    if (base === 'ko' || base === 'ja') return base
  }
  return 'ko'
}
