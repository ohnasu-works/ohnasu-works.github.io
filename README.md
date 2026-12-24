# Oh!nasu Works サイト

そのまま GitHub Pages などに置ける静的サイトです（HTML + CSS のみ）。

## 構成
- index.html・en/index.html … スタジオのトップ（日本語・英語）。見た目は assets/home.css、動きは assets/home.js
- assets/more.js … 各アプリのページの下に出る「ほかのアプリ」の列（アプリの一覧もこの中）
- assets/img/home/ … トップ用に軽くした画像とアイコン（icons/アプリ名.webp）
- daystitch/index.html … Daystitch の紹介ページ
- daystitch/privacy.html … プライバシーポリシー（App Store に登録する URL）
- daystitch/support.html … サポート（App Store に登録する URL）
- nyangul/index.html・privacy.html・support.html … にゃんグルの紹介・プライバシー・サポート
- nyanglish/index.html・privacy.html・support.html … にゃんグリッシュの紹介（ブラウザのタイピング体験つき）・プライバシー・サポート
- assets/img/ohnasu-mark.png・favicon.png・ohnasu-icon.png … Oh!nasu Works のナスのアイコン
- assets/site.css … 全ページ共通のデザイン
- assets/img/ … 写真・アイコン

## 差し替えが必要な場所（「★」で検索）
- App Store の URL と公式バッジ（公開後。index.html・daystitch/index.html）

## 新しいアプリを追加する時
1. daystitch フォルダをコピーして、アプリ名のフォルダにする（例: nextapp/）
2. 中の文章・画像・色（body の class）を書き換える
3. index.html と en/index.html の `<article class="app">` を1つコピーして書き換え、メニュー（#menu）・下の一覧（.index）・お知らせ（#news）にも足す
4. assets/more.js の一覧に1行、assets/img/home/icons/ にアイコン（192px の webp）を足す
