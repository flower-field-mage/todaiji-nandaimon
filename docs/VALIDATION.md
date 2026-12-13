# 検証

`npm run validate` で、ブラウザと同じモデル生成・解析コードを Node 上で実行し、結果を `docs/validation.json` に、書き出し例を `docs/samples/` に保存します。

## 結果：19/19 合格

| 判定 | 項目 | 結果 |
|---|---|---|
| 合格 | 柱18本・桁行五間・梁行二間 | 柱 18 本 |
| 合格 | 総高 25.46 m（基壇上面から大棟頂部） | 最高点 25460.0 mm |
| 合格 | 柱長 19.058 m | 19058 mm |
| 合格 | 上重・下重の挿肘木は各6段 | — |
| 合格 | 静的な重なり：仕口規則外 0 件 | 0 件 |
| 合格 | 分解経路の干渉 0 件 | 0 件 |
| 合格 | 接合のない浮いた部材 0 件 | 0 件 |
| 合格 | 組立順で支持を失う部材 0 件 | 0 件 |
| 合格 | 全部材から基壇まで荷重経路がたどれる | たどれない部材 0 件 |
| 合格 | 全部材に確度 A〜D | — |
| 合格 | 全種別に日本語・英語の名称と解説 | — |
| 合格 | 全部材に取り外し方向（単位ベクトル）と距離 | — |
| 合格 | 負例1：柱を先に抜くと貫・肘木・虹梁に当たる | 702 件検出 |
| 合格 | 負例2：貫を真上に抜くと柱に当たる | 6 件検出 |
| 合格 | 負例3：規則にない重なり（母屋×貫）を検出 | 1 件検出 |
| 合格 | 尺換算（1尺＝303.03 mm） | 18 尺 / 25.460 m |
| 合格 | CSV：BOM 付き UTF-8、行数＝部材数＋見出し | 955 行 |
| 合格 | GLB：glTF 2.0、部材ごとに 1 ノード | 1.11 MB、メッシュノード 954 |
| 合格 | 部材別 GLB の ZIP | 3.46 MB |

負例 1〜3 は、わざと誤った組立順・取り外し方向・重なりを入れたときに、検査が正しく不具合を見つけることの確認です。

## 規模

- 部材 954、組立段階 69、接合 3115
- 接合の内訳：embedded 18, seated 552, bearing 1513, halved 72, mortise 234, butt 402, through 324
- 解析時間 331 ms（広域判定の候補 4279 組、経路検査 30108 ステップ）

## ビルドと動作確認

- `npm install`、`npm run build`（型検査＋本番ビルド）は成功。
- `npm run dev` の起動を確認。
- **ブラウザでの目視確認はこの作業環境では実施できませんでした。** 作業環境のブラウザはローカルの開発サーバ（localhost）を開けず、ヘッドレスブラウザのダウンロード・インストールも許可されていなかったためです。代わりに、上の自動検証と、オンライン版プレビュー（claude.ai の Artifact）を公開して確認できる形にしています。描画・操作の確認は、手元のブラウザで `npm run dev` を開くか、プレビューを開いて行ってください。

## (EN)

`npm run validate` runs the same generator and analyser in Node. All 19 of 19 checks pass, including three negative tests that confirm deliberately wrong orders, directions and overlaps are caught. Build succeeds. A visual browser test could not be run in this environment (its browser cannot open localhost and installing a headless browser was not permitted); please check rendering in your own browser.
