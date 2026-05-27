# なぎさちゃんと ふわふわ どうぶつガーデン

4歳前後の子ども向けに作った、文字が読めなくても遊べるやさしいWebゲームのMVPです。

## できること

- `start` / `playing` / `complete` の3画面
- なぎさちゃんをタップすると反応
- うさぎをタップするとジャンプ
- じょうろやおひさまでお花が元気になる
- 3つのお花が元気になるとごほうび画面へ
- 効果音のオン / オフ
- スマホ向けの大きめUIとやさしいアニメーション

## 開き方

このMVPはビルドなしの軽量構成です。

1. [index.html](/d:/YugoPrj/なぎさちゃんと%20ふわふわ%20どうぶつガーデン/index.html) をブラウザで開く
2. そのままゲームを遊ぶ

注意:
React と Babel は CDN から読み込んでいるため、初回表示にはネット接続が必要です。

## Netlify で公開する

このプロジェクトは Vite でビルドして、Netlify に静的サイトとして公開できます。

### ローカル確認

1. `npm install`
2. `npm run build`
3. ビルド結果が `dist/` に出力されることを確認する

### Netlify 設定

- Build command: `npm run build`
- Publish directory: `dist`

`netlify.toml` を入れてあるので、通常は追加設定なしで公開できます。
SPA として直接 URL を開いたときに 404 になりにくいよう、`/* -> /index.html` のリダイレクトも設定済みです。

## ファイル構成

- [index.html](/d:/YugoPrj/なぎさちゃんと%20ふわふわ%20どうぶつガーデン/index.html)
- [app.js](/d:/YugoPrj/なぎさちゃんと%20ふわふわ%20どうぶつガーデン/app.js)
- [styles.css](/d:/YugoPrj/なぎさちゃんと%20ふわふわ%20どうぶつガーデン/styles.css)
