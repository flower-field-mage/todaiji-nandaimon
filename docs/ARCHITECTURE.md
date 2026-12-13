# 構成

## 技術

React 18 + TypeScript + Vite、Three.js（WebGL2）と @react-three/fiber / drei、状態管理は Zustand。モデル生成と解析は DOM に依存しない純粋な TypeScript で書かれており、ブラウザと Node（検証スクリプト）の両方で同じコードが動きます。

## ディレクトリ

```
src/
  data/       sources.ts（出典）params.ts（寸法パラメータと確度）catalog.ts（階層・系統・材種・部材種別の日英解説）
  engine/     math.ts（ベクトル・四元数・OBB・凸包の分離軸判定）
              generate.ts（パラメータから 954 部材・69 組立段階・接合を生成）
              collision.ts（静的干渉・分解経路干渉・依存関係）
              loadpath.ts（荷重経路の探索）exportData.ts（CSV / JSON）
  viewer/     Scene.tsx（カメラ・光源・図面・寸法線・断面・計測・荷重経路）Parts.tsx（インスタンス描画とピッキング）
  ui/         TopBar / LeftPanel / InfoPanel / BottomBar / Modals / Legend
  i18n.ts     日英の文言辞書（既定は日本語）
  store.ts    画面状態  model.ts  モデルと解析結果の保持
  export.ts   GLB・部材別 GLB の ZIP・PNG などの書き出し
scripts/      validate.ts（自動検証）single.mjs（単一 HTML 化）
```

## 座標系と単位

すべて mm。x＝東（桁行）、y＝上（基壇上面＝0）、z＝南（正面側）。原点は建物中心の基壇上面です。

## 部材の表現

各部材は `box`（直方体）、`cyl`（円柱、柱は上下で径が変わる）、`prism`（屋根面・妻のような多角形の押し出し）のいずれかの形状と、中心・回転（四元数）・寸法を持ちます。加えて種別、階層、系統、材種、確度（存在・寸法）、組立段階、取り外し方向（単位ベクトル）と距離、出典を持ちます。

## 組立順序と分解

組立段階（69 段階）は下から上へ、基壇→礎石→柱→貫→下重組物→下重軒→下重屋根→上重組物→小屋組→上重軒→妻→上重屋根→棟の順です。タイムライン値 T に対し、各部材の進み k = clamp(T − 段階, 0, 1) を求め、取り外し方向へ `距離×(1 − ease(k))` だけずらして描画します。

分解図は放射状の爆発ではなく、(1) 階層ごとの持ち上げ（基礎 −4000、軸部 0、下重 5000、上重組物 11000、小屋組 18000、屋根 26000 mm）、(2) 系統ごとの外向き・上向きのずれ、(3) 各部材の取り外し方向へ 800 mm、の和に係数を掛けたものです。

## 干渉検査

1. **広域判定**：軸平行境界箱の掃引（sweep and prune）。
2. **詳細判定**：直方体・円柱は有向境界箱の分離軸判定、屋根面などの多角柱が絡む組は凸包の厳密な分離軸判定。
3. **静的検査**：3 mm を超える重なりは、接合規則（貫は柱を貫通、挿肘木は柱に挿す、など）に該当すれば仕口、該当しなければ不具合。5 mm 以内の接触は接合として記録。
4. **分解経路検査**：各部材を取り外し方向へ 100 mm 刻みで動かし、自分より前の段階の部材と当たらないかを調べる。貫を長手方向に抜く場合の貫通穴、相欠き、抜き始め 1000 mm 以内で連続する仕口の重なりのみ除外。

## 荷重経路

部材種別ごとに荷重の順位（屋根面 0 → 基壇 8）を持たせ、接合で結ばれた部材のうち「順位が大きい」か「同じ順位で 100 mm 以上低い」ものへ幅優先探索で下ろしていきます。構造解析ではなく、荷重の流れを示す模式図です。

## 書き出し

GLB は Three.js の GLTFExporter で、部材ごとに 1 ノード、ノード名＝部材 ID、extras に属性を格納します。部材別 GLB は無圧縮 ZIP（CRC32 付き）にまとめます。CSV は Excel で文字化けしないよう BOM 付き UTF-8 です。

## (EN) Summary

Pure-TypeScript model generator and analyser (browser and Node), rendered with Three.js/R3F. Units are mm, x east, y up from the platform top, z south. Assembly is 69 stages bottom-up; exploded view is level lift + system offset + removal direction, not radial. Collision uses SAP broadphase, OBB SAT and exact convex-hull SAT, with static and swept checks. Load path is a schematic BFS, not FEA.
