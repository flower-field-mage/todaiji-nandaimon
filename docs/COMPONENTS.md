# 部材種別の解説

954 部材は 24 種別に分かれます。アプリでは部材を選ぶと右側にこの解説と寸法・接合・依存関係が表示されます。

## 一覧

| 種別 | 名称（読み） | English | 階層 | 存在確度 | 寸法確度 | 出典 |
|---|---|---|---|---|---|---|
| kidan | 基壇（きだん） | Stone platform | 基礎 | A | D | S1 |
| soseki | 礎石（そせき） | Base stone | 基礎 | B | D | — |
| hashira | 柱（通し柱）（はしら） | Pillar (full-height) | 軸部 | A | C | S1, S2 |
| nuki | 貫（ぬき） | Penetrating tie beam (nuki) | 軸部 | A | D | S3, S6, S7 |
| toorihijiki | 通肘木（とおりひじき） | Through bracket-arm (toorihijiki) | 上重組物 | A | D | S3 |
| sashihijiki | 挿肘木（さしひじき） | Inserted bracket arm (sashihijiki) | 上重組物 | A | D | S4, S3, S6 |
| makito | 巻斗（まきと） | Bearing block (makito) | 上重組物 | B | D | S4 |
| gangyo | 軒桁（丸桁）（のきげた） | Eave purlin | 上重組物 | B | D | S3 |
| ukegeta | 腰屋根受桁（こしやねうけげた） | Lower-roof head runner | 下重（腰屋根） | D | D | — |
| daikoryo | 大虹梁（だいこうりょう） | Great rainbow beam | 小屋組 | B | D | S3 |
| hirazuka | 側桁束（がわげたづか） | Side-purlin strut | 小屋組 | C | D | — |
| heishizuka | 大瓶束（たいへいづか） | Bottle-shaped strut | 小屋組 | C | D | — |
| munazuka | 棟束（むなづか） | Ridge strut | 小屋組 | C | D | — |
| gawageta | 側桁（がわげた） | Side purlin | 小屋組 | C | D | — |
| moya | 母屋桁（もやげた） | Intermediate purlin | 小屋組 | C | D | — |
| munagi | 棟木（むなぎ） | Ridge beam | 小屋組 | B | D | S3 |
| sumigi | 隅木（すみぎ） | Hip rafter | 上重屋根 | C | D | — |
| taruki | 垂木（たるき） | Rafter | 上重屋根 | B | D | — |
| ogidaruki | 扇垂木（おうぎだるき） | Fan rafter | 上重屋根 | B | D | S4 |
| hanakakushi | 鼻隠板（はなかくしいた） | Fascia board | 上重屋根 | C | D | — |
| yane | 屋根面（本瓦葺）（やねめん） | Roof surface (tiled) | 上重屋根 | A | D | S1 |
| omune | 大棟（おおむね） | Main ridge | 上重屋根 | B | D | S1 |
| kudarimune | 隅棟（すみむね） | Hip ridge | 上重屋根 | C | D | — |
| tsuma | 妻（妻壁）（つま） | Gable | 上重屋根 | B | D | S1 |

## 種別ごとの解説

### 基壇（きだん） / Stone platform

- 種別キー：`kidan`　階層：基礎　存在 A・寸法 D　出典：S1
- 役割：建物全体を地面から持ち上げ、荷重を地盤に分散する。
- 解説：南大門は石の基壇の上に建つ（公式に「石壇上から高さ25.46 m」と記される）。本モデルでは基壇上面を高さの基準面（±0）とした。平面規模と高さは資料未確認のため推定値で、下重軒の雨落ちを覆う大きさとしている。
- Role: Raises the whole gate and spreads its load into the ground.
- Notes: The gate stands on a stone platform (the official height of 25.46 m is measured from it). The platform top is this model's datum (±0). Its plan size and height are not in any source read, so they are estimated to cover the lower-eave drip line.

### 礎石（そせき） / Base stone

- 種別キー：`soseki`　階層：基礎　存在 B・寸法 D　出典：なし（推定）
- 役割：柱の足元を受け、柱の荷重を基壇へ伝える。
- 解説：各柱の下に据えられる自然石または加工石。古代・中世の大型木造では柱は礎石の上に置かれるだけで、地中に埋め込まれない。本モデルの礎石寸法は推定。
- Role: Seats each pillar foot and passes its load into the platform.
- Notes: A stone set under each pillar. In large early timber buildings the pillar simply stands on the stone and is not buried. Stone sizes here are estimates.

### 柱（通し柱）（はしら） / Pillar (full-height)

- 種別キー：`hashira`　階層：軸部　存在 A・寸法 C　出典：S1, S2
- 役割：礎石から小屋組まで一本で立ち上がり、上下二重の組物と屋根を支える主構造。
- 解説：前・中・後の三列に各6本、計18本。公式資料では柱長19.058 m。下重と上重で柱を分けず、一本の柱が屋根裏まで達するのが大仏様の特徴である。柱径は二次資料で足元約1 m・上部約85 cmとされ、本モデルでは直線的に細らせた。
- Role: Rises in one piece from base stone to roof framing and carries both bracket tiers and the roof.
- Notes: Eighteen pillars, six in each of three rows; the official length is 19.058 m. Unlike most double-roofed gates, each pillar runs unbroken into the roof space, a hallmark of Daibutsu-yō. A secondary source gives about 1 m at the foot and 85 cm at the top; the model tapers linearly.

### 貫（ぬき） / Penetrating tie beam (nuki)

- 種別キー：`nuki`　階層：軸部　存在 A・寸法 D　出典：S3, S6, S7
- 役割：柱を貫通して縦横に連結し、軸部の水平剛性を確保する。
- 解説：大仏様では柱に穴をあけて貫を何段も通し、楔で締めて架構を固める。断面は規格材の成1.25尺×幅0.7尺（大岡実の実測を引く論文）。本モデルの段数（3段）と高さは推定で、端は柱から突き出す「貫の鼻」として表現した。分解では貫は長手方向に抜き取る。
- Role: Passes through the pillars in both directions to lock the frame against sideways forces.
- Notes: Daibutsu-yō frames are tied by many tiers of beams threaded through holes in the pillars and wedged tight. Section 1.25 × 0.7 shaku (Ōoka's survey via a 2012 paper). The three tiers and their heights are estimates; the ends project as beam noses. In disassembly a tie slides out along its length.

### 通肘木（とおりひじき） / Through bracket-arm (toorihijiki)

- 種別キー：`toorihijiki`　階層：上重組物　存在 A・寸法 D　出典：S3
- 役割：各段の挿肘木の高さで柱列を水平につなぎ、組物を一体化する。
- 解説：柱筋に沿って柱を貫く肘木で、貫と同じ規格断面。本モデルでは挿肘木の各段ごとに外周の柱筋へ一本ずつ配し、隅柱で直交方向と相欠きで交差するとした（交差の仕口形式は推定）。
- Role: Links the pillar line horizontally at each bracket tier, tying the brackets together.
- Notes: An arm running along the pillar line through the pillars, with the same standard section as the ties. Here one runs along each outer pillar line at every tier, crossing its partner at the corner pillars with a halved joint (joint form estimated).

### 挿肘木（さしひじき） / Inserted bracket arm (sashihijiki)

- 種別キー：`sashihijiki`　階層：上重組物　存在 A・寸法 D　出典：S4, S3, S6
- 役割：柱に直接挿し込まれ、段ごとに外へ迫り出して軒桁を支える片持ち材。
- 解説：大仏様最大の特徴。和様のように柱頭に組物を載せるのではなく、肘木を柱の側面に挿し込み、これを六段（六手先）に重ねて軒を深く出す。各段の先端に巻斗を置き、上の段の肘木を受ける。段数は資料で確認（六重）、一手ごとの出と段間隔は推定。分解では柱から外向きに抜き取る。
- Role: Cantilever arms inserted straight into the pillar, stepping outward tier by tier to carry the eave purlin.
- Notes: The defining feature of Daibutsu-yō. Instead of bracket sets sitting on the pillar top, arms are inserted into the side of the pillar and stacked six tiers high to throw the eaves far out. A bearing block on each tip carries the arm above. Six tiers is documented; the step length and tier spacing are estimates. In disassembly each arm pulls straight out of its mortise.

### 巻斗（まきと） / Bearing block (makito)

- 種別キー：`makito`　階層：上重組物　存在 B・寸法 D　出典：S4
- 役割：肘木の先端に置かれ、上段の肘木や桁の荷重を下段に伝える。
- 解説：挿肘木の先端に一つずつ置く小さな斗。荷重が集中するため堅木が用いられることが多いが、南大門の樹種は未確認（本モデルでは欅と仮定）。寸法は推定。分解では上方へ持ち上げて外す。
- Role: Sits on each arm tip and passes the load of the arm or purlin above down to the arm below.
- Notes: A small block on each arm tip. Hardwood is common because the load concentrates here, but the Nandaimon species is unconfirmed (zelkova assumed). Size estimated. Lifted off upward in disassembly.

### 軒桁（丸桁）（のきげた） / Eave purlin

- 種別キー：`gangyo`　階層：上重組物　存在 B・寸法 D　出典：S3
- 役割：最上段の挿肘木の先で軒全周を受け、垂木を支える。
- 解説：六手先目の巻斗の上に載る軒桁。論文では角桁も規格断面に含まれるとされ、本モデルも同断面とした。隅で直交する桁は相欠きで組むと仮定。
- Role: Runs round the eaves on the top arm tips and carries the rafters.
- Notes: The purlin on the sixth-step bearing blocks. The 2012 paper includes square purlins in the standard section, so the same section is used. Corner crossings are assumed to be halved joints.

### 腰屋根受桁（こしやねうけげた） / Lower-roof head runner

- 種別キー：`ukegeta`　階層：下重（腰屋根）　存在 D・寸法 D　出典：なし（推定）
- 役割：下重屋根の垂木の上端を柱筋の外側で受ける。
- 解説：下重（腰屋根）の垂木の上端を受けるため、本モデルで推定により設けた桁。腰屋根は柱の中ほどの高さから外へ葺き下ろすため、垂木の上端をどこかで柱筋に留める必要がある。実際には柱や貫に取り付く別の納まりである可能性もあり、修理工事報告書の第69・71図での確認が必要（存在 D）。分解では柱から外向きに外す。
- Role: Carries the upper ends of the lower-roof rafters just outside the pillar line.
- Notes: A runner added by assumption to hold the upper ends of the lower (skirt) roof rafters. The skirt roof starts partway up the pillars, so its rafters must be fixed to the pillar line somewhere; the real detail may instead attach to the pillars or ties and needs checking against plates 69 and 71 of the repair report (existence D). It comes away outward from the pillars in disassembly.

### 大虹梁（だいこうりょう） / Great rainbow beam

- 種別キー：`daikoryo`　階層：小屋組　存在 B・寸法 D　出典：S3
- 役割：前後の柱を梁行方向につなぎ、小屋束を受ける。
- 解説：天井のない南大門では小屋組がそのまま見える。論文によれば虹梁は部材体積の約6%を占める。本モデルでは各柱筋の柱頭上に一本ずつ載せたが、実際の段数・位置は第72図で確認が必要。
- Role: Spans front to back across the pillar tops and carries the roof struts.
- Notes: With no ceiling, the Nandaimon roof framing is fully visible; rainbow beams make up about 6% of its timber volume. The model puts one on the pillar tops at each line; the real number and positions need plate 72.

### 側桁束（がわげたづか） / Side-purlin strut

- 種別キー：`hirazuka`　階層：小屋組　存在 C・寸法 D　出典：なし（推定）
- 役割：虹梁の端から側桁を受ける短い束。
- 解説：大虹梁の両端付近に立ち、柱筋の真上を走る側桁を受ける短い束。梁の端は柱の真上にあるため、側桁の荷重は束から虹梁を経てほぼ直接柱へ流れる。南大門の小屋組の実際の束配置は修理工事報告書の断面図（第72図）で確認する必要があり、本モデルの位置・高さ・断面はいずれも推定（存在 C）。
- Role: A short strut from the beam end up to the side purlin.
- Notes: A short strut near each end of a great rainbow beam, carrying the side purlin that runs over the pillar line. Because the beam end sits on the pillar, the purlin load passes through the strut and beam almost straight into the pillar. The real strut layout must be checked against the section in the repair report (plate 72); position, height and section here are all estimates (existence C).

### 大瓶束（たいへいづか） / Bottle-shaped strut

- 種別キー：`heishizuka`　階層：小屋組　存在 C・寸法 D　出典：なし（推定）
- 役割：虹梁上に立ち、母屋桁を受ける。
- 解説：瓶子形に膨らむ大仏様特有の束。本モデルでは角材で略し、配置（梁間の中央）も推定。
- Role: Stands on the rainbow beam and carries a purlin.
- Notes: The bottle-shaped strut typical of Daibutsu-yō, simplified here to a square post; its position at mid-span is estimated.

### 棟束（むなづか） / Ridge strut

- 種別キー：`munazuka`　階層：小屋組　存在 C・寸法 D　出典：なし（推定）
- 役割：中央の虹梁上に立ち、棟木を受ける。
- 解説：中央の柱筋の大虹梁上に立ち、屋根の頂部で棟木を受ける束。大仏様の小屋組では虹梁を二重・三重に重ね、その上に短い束を立てる構成が多く、南大門も同様である可能性が高い。本モデルでは一本の長い束で代表させており、段数・高さ・断面は推定。棟木からの荷重は束を通って虹梁に入り、虹梁の両端から柱へ下りる。
- Role: Stands on the beam at the centre line and carries the ridge beam.
- Notes: A strut standing on the great rainbow beam of the centre line and carrying the ridge beam at the top of the roof. Daibutsu-yō roof frames usually stack rainbow beams in two or three tiers with short struts between them, and the Nandaimon very likely does too. Here one long strut stands for that stack; tiers, height and section are estimates. Ridge load runs down the strut into the beam and from its ends into the pillars.

### 側桁（がわげた） / Side purlin

- 種別キー：`gawageta`　階層：小屋組　存在 C・寸法 D　出典：なし（推定）
- 役割：柱筋の真上で垂木を受ける桁。
- 解説：前後の柱筋の真上を桁行方向に通る桁で、上重屋根の垂木を軒桁と母屋桁の間で受ける。柱の真上に置くことで、屋根の重さを曲げの少ない経路で柱へ下ろせる。南大門の小屋組図は未確認のため、位置・断面とも推定（存在 C）。
- Role: Purlin directly over the pillar line carrying the rafters.
- Notes: A purlin running the length of the gate directly above the front and back pillar lines, carrying the upper-roof rafters between the eave purlin and the intermediate purlin. Sitting over the pillars lets roof weight reach them with little bending. The Nandaimon roof-frame drawing was not available, so position and section are estimates (existence C).

### 母屋桁（もやげた） / Intermediate purlin

- 種別キー：`moya`　階層：小屋組　存在 C・寸法 D　出典：なし（推定）
- 役割：棟木と側桁の中間で垂木を受ける。
- 解説：棟木と側桁の中間を桁行方向に通り、長い垂木が途中でたわまないよう支える桁。大瓶束で虹梁の上に持ち上げられ、垂木の荷重を束から虹梁へ渡す。本数（片側一本）・位置・断面は推定（存在 C）。
- Role: Carries the rafters between the ridge and the side purlin.
- Notes: A purlin running the length of the gate midway between the ridge and the side purlin, so the long rafters do not sag between supports. Bottle-shaped struts lift it above the rainbow beams and pass the rafter load down to them. Count (one per side), position and section are estimates (existence C).

### 棟木（むなぎ） / Ridge beam

- 種別キー：`munagi`　階層：小屋組　存在 B・寸法 D　出典：S3
- 役割：屋根の頂部で両側の垂木を受ける。
- 解説：論文によれば棟木は三丁を継いで一本とする。本モデルは一本で表現し、継手位置は表現していない。
- Role: Receives the rafters from both slopes at the top.
- Notes: The ridge beam is made of three pieces joined end to end (2012 paper). The model shows it as one piece without the joints.

### 隅木（すみぎ） / Hip rafter

- 種別キー：`sumigi`　階層：上重屋根　存在 C・寸法 D　出典：なし（推定）
- 役割：屋根の隅を斜めに走り、隅の軒と扇垂木を支える。
- 解説：屋根の四隅で、二方向の屋根面が出会う稜線の下を45度方向に走る太い材。隅の軒は二方向から最も深く出るため荷重が大きく、隅木が軒桁・側桁を支点としてこれを受け、隅の扇垂木の受けにもなる。南大門の隅木の断面・勾配・尻の納まりは未確認で、本モデルでは屋根面の勾配に合わせた推定値（存在 C）。
- Role: Runs diagonally at each corner and supports the corner eave and fan rafters.
- Notes: A heavy member running at 45° beneath each hip line, where two roof slopes meet. The corner eave projects furthest in two directions and carries the most load; the hip rafter takes it on the eave and side purlins and also receives the corner fan rafters. Its section, slope and inner end at the Nandaimon are unconfirmed; the model follows the roof pitch (existence C).

### 垂木（たるき） / Rafter

- 種別キー：`taruki`　階層：上重屋根　存在 B・寸法 D　出典：なし（推定）
- 役割：桁の上に並び、野地と瓦の荷重を桁へ伝える。
- 解説：大仏様は一軒（ひとのき）で、平の部分は平行垂木とする。南大門は天井を張らず、垂木の裏がそのまま見える。断面と間隔は推定。
- Role: Laid over the purlins, carrying the sheathing and tiles down to them.
- Notes: Daibutsu-yō uses a single layer of rafters, parallel along the straight runs. With no ceiling, their undersides are visible. Section and spacing estimated.

### 扇垂木（おうぎだるき） / Fan rafter

- 種別キー：`ogidaruki`　階層：上重屋根　存在 B・寸法 D　出典：S4
- 役割：隅部で放射状に配され、隅の軒を支える。
- 解説：隅だけを扇状に開く「隅扇垂木」は大仏様の特徴。本モデルは隅柱筋の交点を中心に各隅8本を放射状に配した（本数は推定）。
- Role: Radiate at the corners to carry the corner eaves.
- Notes: Fan rafters only at the corners are characteristic of Daibutsu-yō. The model radiates eight per corner from the corner pillar point (count estimated).

### 鼻隠板（はなかくしいた） / Fascia board

- 種別キー：`hanakakushi`　階層：上重屋根　存在 C・寸法 D　出典：なし（推定）
- 役割：垂木の木口を覆って軒先を一直線に見せる。
- 解説：垂木の先端（木口）に打ち付けて軒先を一直線に通す板。大仏様の建物では垂木の木口を鼻隠板で隠す納まりが特徴の一つとされ、和様の軒先とは見え方が異なる。雨や日射から垂木の木口を守る働きもある。南大門での有無の確認は二次資料による（存在 C）、寸法は推定。
- Role: Covers the rafter ends and gives the eave a straight edge.
- Notes: A board nailed across the rafter ends so the eave reads as one straight line. Covering rafter ends with a fascia is cited as a Daibutsu-yō trait that makes its eaves look different from the native Wayō style, and it also shields the end grain from rain and sun. Its presence here rests on secondary descriptions (existence C); size is estimated.

### 屋根面（本瓦葺）（やねめん） / Roof surface (tiled)

- 種別キー：`yane`　階層：上重屋根　存在 A・寸法 D　出典：S1
- 役割：雨を流し、自重（瓦）を垂木へ伝える。
- 解説：上重は入母屋造、下重は腰屋根。本モデルでは野地板・葺土・本瓦をまとめた一枚の厚板で表し、瓦一枚ずつは表現していない。勾配は総高25.46 mと整合するよう推定。
- Role: Sheds rain and passes the tile weight onto the rafters.
- Notes: Hip-and-gable above, a skirt roof below. Sheathing, clay bed and tiles are modelled as one slab, not tile by tile. The pitch is chosen so the total height of 25.46 m closes.

### 大棟（おおむね） / Main ridge

- 種別キー：`omune`　階層：上重屋根　存在 B・寸法 D　出典：S1
- 役割：屋根の頂部を覆い、両面の瓦の継ぎ目をふさぐ。
- 解説：上重入母屋屋根の頂部を桁行方向に覆う棟。両側の屋根面の瓦の合わせ目をふさぎ、雨の浸入を防ぐ。実物は熨斗瓦を積み重ね、両端に鬼瓦を据えるが、本モデルでは一本の角材状に簡略化した。棟の頂部の高さは、公式に記される総高25.46 m（石壇上から）に合わせてある。
- Role: Caps the top of the roof, sealing the joint between the two slopes.
- Notes: The ridge running along the top of the upper hip-and-gable roof, sealing the joint between the two slopes against rain. The real ridge is built up of stacked ridge tiles with ogre tiles at the ends; here it is a simple bar. Its top is set to the official total height of 25.46 m above the platform.

### 隅棟（すみむね） / Hip ridge

- 種別キー：`kudarimune`　階層：上重屋根　存在 C・寸法 D　出典：なし（推定）
- 役割：屋根の隅の稜線を覆う。
- 解説：入母屋屋根の下半分（寄棟部分）と腰屋根の四隅で、屋根面が出会う稜線を覆う棟。隅木の真上にあたり、ここでも瓦の合わせ目から雨が入らないよう熨斗瓦を積む。本モデルでは隅木に沿う角材状に簡略化しており、本数・位置は屋根形状から決めた推定（存在 C）。
- Role: Caps the hip lines.
- Notes: The ridges capping the hip lines, at the four corners of the hipped lower part of the upper roof and of the skirt roof. Each lies over a hip rafter and, like the main ridge, is built of stacked tiles to keep rain out of the joint. Here each is a simple bar along the hip; count and positions follow from the roof shape (existence C).

### 妻（妻壁）（つま） / Gable

- 種別キー：`tsuma`　階層：上重屋根　存在 B・寸法 D　出典：S1
- 役割：入母屋の三角形の妻面をふさぐ。
- 解説：入母屋造の妻。南大門の妻飾には改造の経緯が論じられている（建築史学の論文）が未閲覧のため、平板で表現した。
- Role: Closes the triangular gable of the hip-and-gable roof.
- Notes: The gable of the hip-and-gable roof. A paper discusses later changes to the Nandaimon gable decoration, but it was not readable here, so the gable is a flat panel.
