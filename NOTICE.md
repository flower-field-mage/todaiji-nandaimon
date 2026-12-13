# Third-party notices

This repository is licensed in layers. Anything not listed separately below follows these defaults.

| Content | Licence |
|---|---|
| Code: `src/`, `scripts/`, `index.html`, build and configuration files | MIT, see [LICENSE](LICENSE) |
| Models, textures, member data, documents, renders and comparison composites: `public/photo/`, composites in `public/validation/`, `docs/` | CC BY-SA 4.0, see [LICENSE-ASSETS.md](LICENSE-ASSETS.md) |
| Third-party original photographs | Their own licences, listed below |
| Basis Universal decoder in `public/basis/` | Apache-2.0 and MIT, see the licence files in that folder |
| npm dependencies (three.js, React, etc.) | Their own licences, see the packages in `package-lock.json` |

Code is MIT. Models, textures, data, documents and comparison composites are CC BY-SA 4.0 because some textures are adapted from CC BY-SA 4.0 photographs. Third-party photographs keep their original licences as listed below.

## Texture sources

Nandaimon reconstruction. Local ornament, wear and surface maps include reconstructed details. The listed credits apply to the corresponding images and their compressed derivatives.

| Source | Authors | Licence | Page |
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

| Project texture | Licence | Sources used | Changes |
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

## Plaque and lantern crest

### South plaque

The four characters 「大華嚴寺」, the green border, red lines and gold trim of the south plaque are taken from Zairon's photograph *Nara Todai-ji Nandai-mon South Side 6.jpg*, used under CC BY 4.0. The image was cropped, rectified and corrected for large-scale lighting gradients across the plaque. The back of the plaque and the upper edge hidden by the beam use a simplified section; carving depth and paint reflectance were not measured.

Source: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_6.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Lantern crest

The chrysanthemum crest on the front of the two south lanterns comes from the same author's *Nara Todai-ji Nandai-mon South Side 5.jpg* (CC BY 4.0). The dark pattern was extracted and projected back onto the curved surface. The paper back, rib spacing and shade depth are estimates; the crest is placed only on the side visible in the photograph. [Original photograph](https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_5.jpg)

## Photographs

These photographs from Wikimedia Commons and other public sources were used for texture extraction or photo matching. Copyright stays with each photographer; they are used under the licences listed. Comparison composites made from them in `public/validation/` carry the same credits. "yes" means `public/validation/comparisons/<ID>_*.jpg` is included.

| ID | Title | Author | Licence | Source | Comparison images in this repo |
|---|---|---|---|---|---|
| c01 | Nandaimon front 2022.png | Photos of Japan | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | https://commons.wikimedia.org/wiki/File:Nandaimon_front_2022.png | yes |
| c02 | Nandaimon back 2022.png | Photos of Japan | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | https://commons.wikimedia.org/wiki/File:Nandaimon_back_2022.png | yes |
| c04 | Nara Todai-ji Nandai-mon South Side 3.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_3.jpg | yes |
| c05 | Nara Todai-ji Nandai-mon South Side 5.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_5.jpg | yes |
| c06 | Nandaimon Gate @ Todai-ji Temple @ Nara (13324414845).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_Gate_@_Todai-ji_Temple_@_Nara_(13324414845).jpg | yes |
| c07 | Nandaimon Gate @ Todai-ji Temple @ Nara (13324415835).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_Gate_@_Todai-ji_Temple_@_Nara_(13324415835).jpg | yes |
| c08 | Todai-ji Temple @ Nara (13324766024).jpg | Guilhem Vellut from Annecy, France | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Temple_@_Nara_(13324766024).jpg | yes |
| c09 | Todaiji17s4592.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji17s4592.jpg | yes |
| c10 | Todaiji16st3200.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg | yes |
| c11 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門19.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8019.JPG | yes |
| c12 | Nandaimon - panoramio.jpg | MAKIKO OMOKAWA | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | https://commons.wikimedia.org/wiki/File:Nandaimon_-_panoramio.jpg | yes |
| c13 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門03.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8003.JPG | yes |
| c16 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門12.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8012.JPG | yes |
| c17 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門14.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8014.JPG | yes |
| c18 | 東大寺 南大門 - panoramio.jpg | z tanuki | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA_%E5%8D%97%E5%A4%A7%E9%96%80_-_panoramio.jpg | yes |
| c19 | Todai-ji Nandai-mon National Treasure 国宝東大寺南大門42.JPG | Nekosuki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:Todai-ji_Nandai-mon_National_Treasure_%E5%9B%BD%E5%AE%9D%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%8042.JPG | yes |
| c21 | Nara Todai-ji Nandai-mon North Side 2.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_North_Side_2.jpg | yes |
| c20 | 東大寺南大門史・写真第四〇，竣成後の斜面全景（西南より東北を望む） | 東大寺南大門修理工事事務所 編，1930年4月 | [Public domain](https://commons.wikimedia.org/wiki/File:CNTS-00047690090_%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%80%E5%8F%B2_-_%E5%B9%B7(%E5%8F%8A)%E6%98%AD%E5%92%8C%E4%BF%AE%E7%90%86%E8%A6%81%E9%8C%84.pdf#Licensing) | https://commons.wikimedia.org/wiki/File:CNTS-00047690090_%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%8D%97%E5%A4%A7%E9%96%80%E5%8F%B2_-_%E5%B9%B7(%E5%8F%8A)%E6%98%AD%E5%92%8C%E4%BF%AE%E7%90%86%E8%A6%81%E9%8C%84.pdf?page=96 | yes |
| r079 | Nara Todai-ji Nandai-mon South Side 6.jpg | Zairon | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Nara_Todai-ji_Nandai-mon_South_Side_6.jpg | no |
| r092 | Todaiji06s3200.jpg | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | https://commons.wikimedia.org/wiki/File:Todaiji06s3200.jpg | no |
| r102 | 東大寺 - panoramio.jpg | くろふね | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA_-_panoramio.jpg | no |
| r103 | 東大寺山門 The Gate of Todai-ji Temple - panoramio.jpg | lienyuan lee | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%A4%A7%E5%AF%BA%E5%B1%B1%E9%96%80_The_Gate_of_Todai-ji_Temple_-_panoramio.jpg | no |
| r077 | ReStitch(28931050) Todaiji Temple , 東大寺 - panoramio.jpg | z tanuki | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:ReStitch(28931050)_Todaiji_Temple_,_%E6%9D%B1%E5%A4%A7%E5%AF%BA_-_panoramio.jpg | no |

`public/validation/Todaiji16st3200.jpg` is the unmodified original by 663highland (CC BY 2.5).

## Surveys and literature

Only figures and terms are cited from these sources; their drawings and photographs are not redistributed. Copyright stays with the original authors and institutions.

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

## Interaction references

These repositories were used only as interaction-design references; no code or data was copied.

- https://github.com/kustcl/threejs-procedural-teardown：MIT; procedural teardown with independent parts.
- https://github.com/luisxavierxd/exploded-view：MIT; radial exploded view.
- https://github.com/Shawloong-M/twinlab-3d：README specifies MIT for code, CC BY-SA 2.1 JP for anatomy data; unrelated anatomy excluded.

## Disclaimer


This is an independent, unofficial work. It is not affiliated with or endorsed by Tōdai-ji, the Agency for Cultural Affairs, Nara Prefecture or the Nara National Research Institute for Cultural Properties. Many members are reconstructions; see the evidence grades.
