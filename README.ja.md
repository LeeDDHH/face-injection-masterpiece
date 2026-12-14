# 名画表情カメラ

[한국어](README.md) | [日本語](README.ja.md)

名画の人物の目・口の位置に、自分のカメラ映像の目・口をリアルタイムではめ込み、撮影して保存できる Web アプリです（Google Chrome 向け）。画面の言語は韓国語と日本語です。

- 計画: [docs/mvp-plan.md](docs/mvp-plan.md)
- コード構成: [docs/architecture.md](docs/architecture.md)
- 実装記録・検証結果: [docs/implementation-notes.md](docs/implementation-notes.md)
- 残りの作業: [docs/todo.md](docs/todo.md)
- テスト: [e2e/README.md](e2e/README.md)、手動確認項目: [docs/manual-checks.md](docs/manual-checks.md)

`docs/` の文書は韓国語のみで管理しています。

## 使用技術

| 区分 | 技術 |
|---|---|
| 画面 | React 19、TypeScript 7 |
| ビルド・開発サーバー | Vite 8 |
| 顔認識 | MediaPipe Tasks Vision 1.4.0（Face Landmarker、WASM） |
| 合成・撮影 | Canvas 2D API、`getUserMedia`、`canvas.toBlob` |
| テスト・Lint | Vitest、Playwright(E2E、Chrome の偽カメラ)、oxlint |
| デプロイ | Cloudflare Workers の静的アセット（Wrangler） |

- サーバー API はありません。顔認識と合成はすべてブラウザ内で行います。
- カメラ映像と写真は外部に送りません。顔認識モデル、WASM、作品画像もアプリと同じオリジンから読み込みます。
- MediaPipe の利用統計の送信は CSP（`connect-src 'self'`）で止めています。このため Chrome のコンソールに CSP 違反のエラーが 2 行出ますが、意図したものです。
- 作品画像はパブリックドメインと CC0 のものだけを使います（The Met、Cleveland Museum of Art など）。権利の記録は `src/artworks.ts` にあります。

## 動作

1. **作品選択**: 9 点の作品から 1 つ選びます。
2. **カメラ画面**: カメラを起動して顔を認識し、絵の目・口の枠に自分の目・口をリアルタイムで描きます。
   - 合成する部位を選べます: 目 / 口 / 目+口（初期値は目+口）。
   - 目の枠には眉まで含めるので、表情が伝わりやすくなります。
   - 初期状態では鏡のように左右反転して描きます。「左右反転」ボタンをオンにすると、カメラの向きのまま描きます。
   - 切り出す位置を前のフレームと混ぜて、ぶれを抑えます。
   - 顔が見つからないときは、枠を暗い空欄にし、撮影ボタンを無効にして、位置の案内を表示します。
3. **撮影**: 画面に出ている合成結果をそのまま JPEG として確定します。
4. **結果画面**: 写真を確認して、保存するか撮り直します。ファイル名は `myeonghwa-<作品 id>-<日時>.jpg` です。

- 言語は右上のボタンで切り替えます。選んだ言語はブラウザに保存されます。保存がなければブラウザの言語設定に従い、どちらでもなければ韓国語になります。
- カメラの許可が拒否されたときや、モデルの読み込みに失敗したときは、案内と再試行ボタンを表示します。
- カメラ画面から離れると、カメラを止めます。
- 顔認識はまず GPU で試し、失敗したら CPU で動かします。

## 実行方法

```bash
npm install
npm run dev      # http://localhost:5173 （カメラは localhost か HTTPS でのみ動作）
npm test
npm run test:e2e # E2E(インストール済みの Google Chrome を使用)
npm run build    # dist/
```

## 作品の追加

1. 公式の提供元で権利表示（OA・CC0・Public Domain）を確認し、画像をダウンロードして `public/artworks/` に置きます。
2. `src/artworks.ts` に、作品名と所蔵館（韓国語・日本語）、画像サイズ、目・口の矩形（px）、権利の記録（URL・確認日）を追加します。

## ライセンス

コードは [MIT](LICENSE)。作品画像・MediaPipe モデルなど同梱の第三者著作物は、それぞれのライセンスに従う。
