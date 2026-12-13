# 東大寺南大門 · 本地复原查看器

在 Mac 上双击 `Open.command`，或在此目录执行 `python3 launch.py`。启动器只将 `dist/` 提供给本机浏览器。默认使用 127.0.0.1 的 8776 端口，如果已被占用会另选可用端口。保留终端窗口，按 Control + C 停止。

## 看哪些地方

- 左侧「光と背景」可选薄霞、曇天或夕景。「挿肘木」直达下层斗栱。「仁王間」可查看连子、板墙和灯笼。双击构件对焦，右上角展开视图，Esc 退出。
- 「写真照合 · 南正面」将 C10 照片叠在实时三维模型上。可切换全景、小壁、西端、东端和提灯，在照片、模型、差分之间切换或调节透明度。差分也受曝光和背景影响。
- 原始 GLB、CSV 和构件尺寸均保持原样。木材、旧丹土、灯笼、地面和窗后遮光是网页渲染层的调整。GLB 下载保留原版材质。PNG 导出取三维画布，不包含照片叠层和界面。

## 照片与判断依据

南正面使用项目已有的 [663highland 摄影作品](https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg)，[CC BY 2.5](https://creativecommons.org/licenses/by/2.5/)。裁取 c10_pair.jpg 左幅 797 × 531 像素照片并按视图缩放。原始对照资料位于 public/validation/comparisons，右侧归档渲染不代表本版 WebGL 输出。

以柱列、匾额、台基、石阶和檐角的 24 个手选点拟合针孔相机，固定主点在照片中心，假设无侧滚、无镜头畸变。原幅控制点重投影 RMS 为 7.24 像素。两盏灯未参与拟合，模型投影相对左、右灯心约为 (+1.5, +6.4) 和 (−1.8, +6.6) 像素，向下为正。照片无法据此确定实物高度误差，也不足以验证小壁退进量。保留原位置和 D 级标注。灯笼的侧向纹样参考 C07、C18，颜色、朝向和残漆分布是展示推定。仁王围间的窗后加了仅用于展示的遮光面，没有补造仁王像。

## 开发与复核

使用 Node 22 或 24 和 npm，执行 `npm ci`，再执行 `npm run dev -- --host 127.0.0.1`。执行 `npm run build` 更新 dist。项目已包含四档压缩模型、屋瓦实例表、EXR 和 Basis 解码器。没有上游 Blender 工程，旧的 restore-assets.py、stage-review.py 为上游归档脚本，本地运行不需要。

- `node scripts/check-end-grain.mjs` 对每个 GLB 的同一网格内主材和木口图元分别解码索引和位置，按 0.01 mm 精度比较不计绕序的三点坐标。四个文件各检查 40,992 个木口三角形，无完全重复。该检测不排除不同剖分的部分共面。
- `python3 scripts/fit-c10.py` 需要 NumPy，可复算机位、误差和保留点投影。
- `node scripts/validate.mjs /tmp/nandaimon-check` 执行原版参数化模型与导出验证。docs 下旧版参数模型的测试记录与照片模型分开解读。

## 在线演示与从 GitHub 运行

- 在线演示：https://73839472949.github.io/todaiji-nandaimon/
- 从仓库运行：`npm ci`，然后 `npm run dev -- --host 127.0.0.1`；或 `npm run build` 后执行 `python3 launch.py`。

## 许可

- **代码**（`src/`、`scripts/`、`index.html` 与配置文件）：[MIT](LICENSE)。
- **模型、贴图、构件数据、文档与对照图**：[CC BY-SA 4.0](LICENSE-ASSETS.md)。部分木纹贴图改编自 CC BY-SA 4.0 照片，因此须沿用相同许可。
- **第三方照片与素材**：保留各自原许可，逐项署名见 [NOTICE.md](NOTICE.md)。

欢迎提交 issue 和 pull request，尤其是带依据的构件尺寸、位置和材质修正。

## 非官方声明

本项目为独立的非官方研究与教育作品，与东大寺、文化厅、奈良县及奈良文化财研究所没有关联，也未获其认可。相当一部分构件为推定，依据等级见界面与 `docs/`。

This is an independent, unofficial interactive reconstruction of the Great South Gate (Nandaimon) of Tōdai-ji, Nara. Code is MIT; models and data are CC BY-SA 4.0. Not affiliated with or endorsed by Tōdai-ji or any Japanese cultural-heritage authority.
