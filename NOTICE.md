# 第三方素材与许可说明 / Third-party notices

本仓库按内容分层授权。下表未单独列出的内容，按下面的默认规则处理。

| 内容 | 许可 |
|---|---|
| 代码：`src/`、`scripts/`、`index.html`、构建与配置文件 | MIT，见 [LICENSE](LICENSE) |
| 模型、贴图、构件数据、文档、截图与对照合成图：`public/photo/`、`public/validation/` 中的合成图、`docs/` | CC BY-SA 4.0，见 [LICENSE-ASSETS.md](LICENSE-ASSETS.md) |
| 第三方照片原图及其署名 | 各自原许可，见下文 |
| `public/basis/` 中的 Basis Universal 解码器 | Apache-2.0 与 MIT，见该目录内许可文件 |
| 通过 npm 安装的依赖（three.js、React 等） | 各自许可，见 `package-lock.json` 所列包 |

Code is MIT. Models, textures, data, documents and comparison composites are CC BY-SA 4.0 because some textures are adapted from CC BY-SA 4.0 photographs. Third-party photographs keep their original licences as listed below.

## 材质贴图来源 / Texture sources

Nandaimon reconstruction. Local ornament, wear and surface maps include reconstructed details. The listed credits apply to the corresponding images and their compressed derivatives.

| 来源 | 作者 | 许可 | 页面 |
|---|---|---|---|
| Rough Wood | Rob Tuytel (All) | CC0-1.0 | https://polyhaven.com/a/rough_wood |
| Weathered Planks | Dario Barresi (Processing), Dimitrios Savva (Photography) | CC0-1.0 | https://polyhaven.com/a/weathered_planks |
| Wood Peeling Paint Weathered | Rob Tuytel (Processing), Dimitrios Savva (Photography) | CC0-1.0 | https://polyhaven.com/a/wood_peeling_paint_weathered |
| White Plaster 02 | Rob Tuytel (All) | CC0-1.0 | https://polyhaven.com/a/white_plaster_02 |
| Gravel | Dimitrios Savva (All) | CC0-1.0 | https://polyhaven.com/a/gravel |
| Rusty Metal 04 | Amal Kumar (All) | CC0-1.0 | https://polyhaven.com/a/rusty_metal_04 |
| Granite Tile 04 | Amal Kumar (All) | CC0-1.0 | https://polyhaven.com/a/granite_tile_04 |
| Ceramic Roof 01 | Rob Tuytel (All) | CC0-1.0 | https://polyhaven.com/a/ceramic_roof_01 |
| Overcast Soil | Sergej Majboroda (Photography) | CC0-1.0 | https://polyhaven.com/a/overcast_soil |
| Pine trunk cross-section, #788930 | PxHere (photographer uncredited) | CC0-1.0 | https://pxhere.com/en/photo/788930 |
| Todai-ji Nandai-mon National Treasure 国宝東大寺南大門12.JPG | Nekosuki (Photography) | CC-BY-SA-4.0 | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8012.JPG |

| 项目贴图 | 许可 | 采用的来源 | 处理 |
|---|---|---|---|
| `wood_grey` | CC0-1.0 | rough_wood, weathered_planks | Rotated full scans so U follows the grain, sampled across registered PBR channels, fitted linear mean colour and added finer splits and pore occlusion. |
| `wood_col` | CC0-1.0 | rough_wood, weathered_planks, wood_peeling_paint_weathered | Photographed timber grain with per-shaft vertex tints. Intensity differences between the six south-facing shoulders are fitted from C10. A single protected interior shoulder is reconstructed from C12 with provisional bay and orientation; surface wear locations are approximate. |
| `wood_red` | CC-BY-SA-4.0 | rough_wood, weathered_planks, wood_peeling_paint_weathered, nandaimon_pigment | Three exposed tie faces in Nekosuki’s photograph were rectified. Red-to-green chroma was converted to a residual pigment mask and combined with photographed wood and flaking-coating analogues. Selective chroma refinement preserves linear luminance and was checked against C09/C10/C12 photographs in a fixed-light Cycles comparison. Pigment placement outside the sampled faces is approximate. Maps and transcoded versions carry CC BY-SA 4.0. |
| `board` | CC0-1.0 | rough_wood, weathered_planks | Grain orientation and UV phase varied by panel. Photographed wood reflectance was rebalanced for darker aged boards. |
| `wood_end` | CC0-1.0 | pine_crosscut | Cropped the central sawn face, removed background, partly levelled lighting and retinted. Height, occlusion, roughness and normal are image-derived. |
| `tile` | CC0-1.0 | ceramic_roof_01 | Cropped a single fired ceramic face, removed masonry seams, softened surface relief and rebalanced colour to the smoked gray roof. |
| `stone` | CC0-1.0 | granite_tile_04 | Cropped the interior of a granite tile, removed joints and adjusted shade, roughness and scale for the model. |
| `iron` | CC0-1.0 | rusty_metal_04 | Darkened the metal substrate, reduced heavy rust and retained localized corrosion and metalness from the capture. |
| `plaster` | CC0-1.0 | white_plaster_02 | Retained photographed plaster structure, adjusted tint against three visible C16 wall patches and limited roughness. |
| `ground` | CC0-1.0 | gravel | Rebalanced photographic gravel reflectance, roughness, height and normal maps. The diffuse mean was raised after the sunny C09/C10 clear-approach samples showed the pilot ground too dark relative to the stairs; interior/architectural materials and geometry were held fixed. |
| `environment` | CC0-1.0 | overcast_soil | Unmodified 1K EXR capture of an overcast landscape. The site and sky are lighting analogues. |

## 匾额与提灯纹样 / Plaque and lantern crest

### 南面匾额

南大门南面的「大華嚴寺」四字、绿边、红线和金色边饰取自 Zairon 的实地照片 *Nara Todai-ji Nandai-mon South Side 6.jpg*，按 CC BY 4.0 使用。图像经过裁切、四边校正，以及对匾面大尺度照度梯度的补偿。匾背和被横木遮挡的上缘采用简化截面。雕刻深度和原漆的反射率未做实测。

照片文件与授权：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_6.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。

两盏南面提灯的正面菊纹取自同一作者的 *Nara Todai-ji Nandai-mon South Side 5.jpg*（CC BY 4.0）。提取深色纹样后反投影至曲面。纸张背面、骨条间距及灯罩进深为估计值。菊纹在纹理中只置于照片可辨的一面。[原始照片](https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_5.jpg)。

## 照片 / Photographs

以下照片来自 Wikimedia Commons 等公开来源，用于贴图提取或摄影校核。原图版权归各摄影者，按所列许可使用；`public/validation/` 中由这些照片制作的对照合成图同时注明原照片署名。“本仓库含对照图”一栏标为“是”的，对应 `public/validation/comparisons/<编号>_*.jpg`。

| 编号 | 标题 | 作者 | 许可 | 原始来源 | 本仓库含对照图 |
|---|---|---|---|---|---|
| c01 | Nandaimon front 2022.png | Photos of Japan | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | https://commons.wikimedia.org/wiki/File:Nandaimon_front_2022.png | 是 |
| c02 | Nandaimon back 2022.png | Photos of Japan | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | https://commons.wikimedia.org/wiki/File:Nandaimon_back_2022.png | 是 |
| c04 | Nara Todai-ji Nandai-mon South Side 3.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_3.jpg | 是 |
| c05 | Nara Todai-ji Nandai-mon South Side 5.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_5.jpg | 是 |
| c06 | Nandaimon Gate @ Todai-ji Temple @ Nara (13324414845).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_Gate_@_Todai-ji_Temple_@_Nara_(13324414845).jpg | 是 |
| c07 | Nandaimon Gate @ Todai-ji Temple @ Nara (13324415835).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_Gate_@_Todai-ji_Temple_@_Nara_(13324415835).jpg | 是 |
| c08 | Todai-ji Temple @ Nara (13324766024).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Temple_@_Nara_(13324766024).jpg | 是 |
| c09 | Todaiji17s4592.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji17s4592.jpg | 是 |
| c10 | Todaiji16st3200.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg | 是 |
| c11 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門19.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8019.JPG | 是 |
| c12 | Nandaimon - panoramio.jpg | MAKIKO OMOKAWA | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_-_panoramio.jpg | 是 |
| c13 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門03.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8003.JPG | 是 |
| c16 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門12.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8012.JPG | 是 |
| c17 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門14.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8014.JPG | 是 |
| c18 | 東大寺 南大門 - panoramio.jpg | z tanuki | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA_%E5%8D%97%E5%A4%A7%E9%96%80_-_panoramio.jpg | 是 |
| c19 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門42.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8042.JPG | 是 |
| c21 | Nara Todai-ji Nandai-mon North Side 2.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_North_Side_2.jpg | 是 |
| c20 | 東大寺南大門史・写真第四〇，竣成後の斜面全景（西南より東北を望む） | 東大寺南大門修理工事事務所 編，1930年4月 | [Public domain](https://commons.wikimedia.org/wiki/File:CNTS-00047690090_%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%80%E5%8F%B2_-_%E5%B9%B7(%E5%8F%8A)%E6%98%AD%E5%92%8C%E4%BF%AE%E7%90%86%E8%A6%81%E9%8C%84.pdf#Licensing) | https://commons.wikimedia.org/wiki/File:CNTS-00047690090_%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%80%E5%8F%B2_-_%E5%B9%B7(%E5%8F%8A)%E6%98%AD%E5%92%8C%E4%BF%AE%E7%90%86%E8%A6%81%E9%8C%84.pdf?page=96 | 是 |
| r079 | Nara Todai-ji Nandai-mon South Side 6.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_6.jpg | 否 |
| r092 | Todaiji06s3200.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji06s3200.jpg | 否 |
| r102 | 東大寺 - panoramio.jpg | くろふね | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA_-_panoramio.jpg | 否 |
| r103 | 東大寺山門 The Gate of Todai-ji Temple - panoramio.jpg | lienyuan lee | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%B1%B1%E9%96%80_The_Gate_of_Todai-ji_Temple_-_panoramio.jpg | 否 |
| r077 | ReStitch(28931050) Todaiji Temple , 東大寺 - panoramio.jpg | z tanuki | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:ReStitch(28931050)_Todaiji_Temple_,_%E6%9D%B1%E5%A4%A7%E5%AF%BA_-_panoramio.jpg | 否 |

`public/validation/Todaiji16st3200.jpg` 为 663highland 的原图（CC BY 2.5），未经修改。

## 文献与图纸 / Surveys and literature

下列资料只引用了数值或用语，图纸与照片本身没有再分发。著作权归原作者或机构。

- 東大寺：https://www.todaiji.or.jp/information/nandaimon/
- 文化庁：https://kunishitei.bunka.go.jp/heritage/detail/102/2435
- 東京大学 00422：https://www.history.arch.t.u-tokyo.ac.jp/db/japanresearch/item.php?id=00422
- 東京大学 Digital Archive：https://da.dl.itc.u-tokyo.ac.jp/portal/assets/1fd839b8-6e09-1460-4a0e-55211f99698f
- 林・清水 2021：https://doi.org/10.3130/aija.86.595
- 池・鈴木・片岡 1993：https://doi.org/10.3130/aijax.453.0_127
- 東大寺南大門史及昭和修理要録, 1930：https://commons.wikimedia.org/wiki/File:CNTS-00047690090_%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%80%E5%8F%B2_-_%E5%B9%B7(%E5%8F%8A)%E6%98%AD%E5%92%8C%E4%BF%AE%E7%90%86%E8%A6%81%E9%8C%84.pdf
- Kaneko Lab, 2023：https://knekoken.github.io/blog/en/posts/2023-06-09-4ec540.html
- Wikimedia Commons：https://commons.wikimedia.org/wiki/Category:Nandaimon,_Todaiji
- Wikimedia Commons details：https://commons.wikimedia.org/wiki/Category:Details_of_the_Nandaimon,_Todaiji

## 交互参考 / Interaction references

以下仓库只作为交互设计参考，没有复制其代码或数据。

- https://github.com/kustcl/threejs-procedural-teardown：MIT; procedural teardown with independent parts.
- https://github.com/luisxavierxd/exploded-view：MIT; radial exploded view.
- https://github.com/Shawloong-M/twinlab-3d：README specifies MIT for code, CC BY-SA 2.1 JP for anatomy data; unrelated anatomy excluded.

## 非官方声明 / Disclaimer

本项目为独立的非官方研究与教育作品，与东大寺、文化厅、奈良县及奈良文化财研究所没有关联，也未获其认可。模型中相当一部分构件为推定，依据等级见界面与 `docs/`。

This is an independent, unofficial work. It is not affiliated with or endorsed by Tōdai-ji, the Agency for Cultural Affairs, Nara Prefecture or the Nara National Research Institute for Cultural Properties. Many members are reconstructions; see the evidence grades.
