// 部材種別カタログ（日本語・英語）。
// existence＝その部材がこの形で存在する確からしさ、dims＝寸法・位置の確からしさ。
import type { Grade } from './params';
import type { L } from './sources';

export type TypeKey =
  | 'kidan' | 'soseki' | 'hashira' | 'nuki' | 'toorihijiki' | 'sashihijiki' | 'makito'
  | 'gangyo' | 'ukegeta' | 'daikoryo' | 'hirazuka' | 'heishizuka' | 'munazuka' | 'gawageta'
  | 'moya' | 'munagi' | 'sumigi' | 'taruki' | 'ogidaruki' | 'hanakakushi'
  | 'yane' | 'omune' | 'kudarimune' | 'tsuma';

export type LevelKey = 'kiso' | 'jikubu' | 'kaju' | 'joju' | 'koya' | 'yane';
export type SystemKey = 'foundation' | 'frame' | 'bracket' | 'roofframe' | 'eaves' | 'roofing';
export type MaterialKey = 'stone' | 'hinoki' | 'keyaki' | 'tile' | 'plaster';

export const LEVELS: Record<LevelKey, { name: L; order: number; desc: L }> = {
  kiso: { order: 0, name: { ja: '基礎', en: 'Foundation' }, desc: { ja: '基壇と礎石。上部の全荷重を地盤へ伝える。', en: 'Platform and base stones; carry every load down to the ground.' } },
  jikubu: { order: 1, name: { ja: '軸部', en: 'Pillar frame' }, desc: { ja: '18本の通し柱と、柱を貫いて縦横に固める貫。', en: 'The eighteen full-height pillars and the tie beams that pass through them.' } },
  kaju: { order: 2, name: { ja: '下重（腰屋根）', en: 'Lower roof tier' }, desc: { ja: '下重の挿肘木組物と腰屋根。', en: 'Lower inserted brackets and the lower (skirt) roof.' } },
  joju: { order: 3, name: { ja: '上重組物', en: 'Upper bracketing' }, desc: { ja: '柱上部に六段に挿し込まれた挿肘木と通肘木、巻斗、丸桁。', en: 'Six tiers of inserted arms, through-arms, bearing blocks and the eave purlin near the pillar tops.' } },
  koya: { order: 4, name: { ja: '小屋組', en: 'Roof framing' }, desc: { ja: '天井を張らない化粧屋根裏の架構。虹梁・束・桁・棟木。', en: 'The exposed roof framing (no ceiling): rainbow beams, struts, purlins and ridge beam.' } },
  yane: { order: 5, name: { ja: '上重屋根', en: 'Upper roof' }, desc: { ja: '垂木・鼻隠板・本瓦葺の入母屋屋根。', en: 'Rafters, fascia and the tiled hip-and-gable roof.' } },
};

export const SYSTEMS: Record<SystemKey, { name: L; color: string }> = {
  foundation: { name: { ja: '基礎', en: 'Foundation' }, color: '#8d8a83' },
  frame: { name: { ja: '軸組（柱・貫）', en: 'Frame (pillars, ties)' }, color: '#b5651d' },
  bracket: { name: { ja: '組物（挿肘木）', en: 'Bracketing' }, color: '#c9902f' },
  roofframe: { name: { ja: '小屋組', en: 'Roof framing' }, color: '#7a8f4a' },
  eaves: { name: { ja: '軒（垂木・隅木）', en: 'Eaves (rafters)' }, color: '#4f7f9e' },
  roofing: { name: { ja: '屋根葺き', en: 'Roof covering' }, color: '#5b5f66' },
};

export const MATERIALS: Record<MaterialKey, { name: L; color: string; roughness: number; density: number }> = {
  stone: { name: { ja: '花崗岩・凝灰岩（推定）', en: 'Granite / tuff (assumed)' }, color: '#a39e94', roughness: 0.95, density: 2600 },
  hinoki: { name: { ja: '檜（ヒノキ）', en: 'Hinoki cypress' }, color: '#b98a58', roughness: 0.78, density: 410 },
  keyaki: { name: { ja: '欅（推定）', en: 'Zelkova (assumed)' }, color: '#a06d3f', roughness: 0.72, density: 690 },
  tile: { name: { ja: '本瓦葺（野地・葺土を含む）', en: 'Hongawara tiles (with sheathing and clay)' }, color: '#4a4d52', roughness: 0.9, density: 1600 },
  plaster: { name: { ja: '板・漆喰（推定）', en: 'Boards / plaster (assumed)' }, color: '#d9d2c3', roughness: 0.9, density: 500 },
};

export interface TypeInfo {
  name: L;
  reading: string;
  level: LevelKey;
  system: SystemKey;
  material: MaterialKey;
  existence: Grade;
  dims: Grade;
  sources: string[];
  func: L;
  desc: L;
  /** 荷重伝達の順位（0＝屋根面、数が大きいほど地盤に近い） */
  loadRank: number;
}

export const TYPES: Record<TypeKey, TypeInfo> = {
  kidan: {
    name: { ja: '基壇', en: 'Stone platform' }, reading: 'きだん', level: 'kiso', system: 'foundation', material: 'stone',
    existence: 'A', dims: 'D', sources: ['S1'], loadRank: 8,
    func: { ja: '建物全体を地面から持ち上げ、荷重を地盤に分散する。', en: 'Raises the whole gate and spreads its load into the ground.' },
    desc: {
      ja: '南大門は石の基壇の上に建つ（公式に「石壇上から高さ25.46 m」と記される）。本モデルでは基壇上面を高さの基準面（±0）とした。平面規模と高さは資料未確認のため推定値で、下重軒の雨落ちを覆う大きさとしている。',
      en: 'The gate stands on a stone platform (the official height of 25.46 m is measured from it). The platform top is this model\'s datum (±0). Its plan size and height are not in any source read, so they are estimated to cover the lower-eave drip line.',
    },
  },
  soseki: {
    name: { ja: '礎石', en: 'Base stone' }, reading: 'そせき', level: 'kiso', system: 'foundation', material: 'stone',
    existence: 'B', dims: 'D', sources: [], loadRank: 7,
    func: { ja: '柱の足元を受け、柱の荷重を基壇へ伝える。', en: 'Seats each pillar foot and passes its load into the platform.' },
    desc: {
      ja: '各柱の下に据えられる自然石または加工石。古代・中世の大型木造では柱は礎石の上に置かれるだけで、地中に埋め込まれない。本モデルの礎石寸法は推定。',
      en: 'A stone set under each pillar. In large early timber buildings the pillar simply stands on the stone and is not buried. Stone sizes here are estimates.',
    },
  },
  hashira: {
    name: { ja: '柱（通し柱）', en: 'Pillar (full-height)' }, reading: 'はしら', level: 'jikubu', system: 'frame', material: 'hinoki',
    existence: 'A', dims: 'C', sources: ['S1', 'S2'], loadRank: 6,
    func: { ja: '礎石から小屋組まで一本で立ち上がり、上下二重の組物と屋根を支える主構造。', en: 'Rises in one piece from base stone to roof framing and carries both bracket tiers and the roof.' },
    desc: {
      ja: '前・中・後の三列に各6本、計18本。公式資料では柱長19.058 m。下重と上重で柱を分けず、一本の柱が屋根裏まで達するのが大仏様の特徴である。柱径は二次資料で足元約1 m・上部約85 cmとされ、本モデルでは直線的に細らせた。',
      en: 'Eighteen pillars, six in each of three rows; the official length is 19.058 m. Unlike most double-roofed gates, each pillar runs unbroken into the roof space, a hallmark of Daibutsu-yō. A secondary source gives about 1 m at the foot and 85 cm at the top; the model tapers linearly.',
    },
  },
  nuki: {
    name: { ja: '貫', en: 'Penetrating tie beam (nuki)' }, reading: 'ぬき', level: 'jikubu', system: 'frame', material: 'hinoki',
    existence: 'A', dims: 'D', sources: ['S3', 'S6', 'S7'], loadRank: 5,
    func: { ja: '柱を貫通して縦横に連結し、軸部の水平剛性を確保する。', en: 'Passes through the pillars in both directions to lock the frame against sideways forces.' },
    desc: {
      ja: '大仏様では柱に穴をあけて貫を何段も通し、楔で締めて架構を固める。断面は規格材の成1.25尺×幅0.7尺（大岡実の実測を引く論文）。本モデルの段数（3段）と高さは推定で、端は柱から突き出す「貫の鼻」として表現した。分解では貫は長手方向に抜き取る。',
      en: 'Daibutsu-yō frames are tied by many tiers of beams threaded through holes in the pillars and wedged tight. Section 1.25 × 0.7 shaku (Ōoka\'s survey via a 2012 paper). The three tiers and their heights are estimates; the ends project as beam noses. In disassembly a tie slides out along its length.',
    },
  },
  toorihijiki: {
    name: { ja: '通肘木', en: 'Through bracket-arm (toorihijiki)' }, reading: 'とおりひじき', level: 'joju', system: 'bracket', material: 'hinoki',
    existence: 'A', dims: 'D', sources: ['S3'], loadRank: 4,
    func: { ja: '各段の挿肘木の高さで柱列を水平につなぎ、組物を一体化する。', en: 'Links the pillar line horizontally at each bracket tier, tying the brackets together.' },
    desc: {
      ja: '柱筋に沿って柱を貫く肘木で、貫と同じ規格断面。本モデルでは挿肘木の各段ごとに外周の柱筋へ一本ずつ配し、隅柱で直交方向と相欠きで交差するとした（交差の仕口形式は推定）。',
      en: 'An arm running along the pillar line through the pillars, with the same standard section as the ties. Here one runs along each outer pillar line at every tier, crossing its partner at the corner pillars with a halved joint (joint form estimated).',
    },
  },
  sashihijiki: {
    name: { ja: '挿肘木', en: 'Inserted bracket arm (sashihijiki)' }, reading: 'さしひじき', level: 'joju', system: 'bracket', material: 'hinoki',
    existence: 'A', dims: 'D', sources: ['S4', 'S3', 'S6'], loadRank: 3,
    func: { ja: '柱に直接挿し込まれ、段ごとに外へ迫り出して軒桁を支える片持ち材。', en: 'Cantilever arms inserted straight into the pillar, stepping outward tier by tier to carry the eave purlin.' },
    desc: {
      ja: '大仏様最大の特徴。和様のように柱頭に組物を載せるのではなく、肘木を柱の側面に挿し込み、これを六段（六手先）に重ねて軒を深く出す。各段の先端に巻斗を置き、上の段の肘木を受ける。段数は資料で確認（六重）、一手ごとの出と段間隔は推定。分解では柱から外向きに抜き取る。',
      en: 'The defining feature of Daibutsu-yō. Instead of bracket sets sitting on the pillar top, arms are inserted into the side of the pillar and stacked six tiers high to throw the eaves far out. A bearing block on each tip carries the arm above. Six tiers is documented; the step length and tier spacing are estimates. In disassembly each arm pulls straight out of its mortise.',
    },
  },
  makito: {
    name: { ja: '巻斗', en: 'Bearing block (makito)' }, reading: 'まきと', level: 'joju', system: 'bracket', material: 'keyaki',
    existence: 'B', dims: 'D', sources: ['S4'], loadRank: 3,
    func: { ja: '肘木の先端に置かれ、上段の肘木や桁の荷重を下段に伝える。', en: 'Sits on each arm tip and passes the load of the arm or purlin above down to the arm below.' },
    desc: {
      ja: '挿肘木の先端に一つずつ置く小さな斗。荷重が集中するため堅木が用いられることが多いが、南大門の樹種は未確認（本モデルでは欅と仮定）。寸法は推定。分解では上方へ持ち上げて外す。',
      en: 'A small block on each arm tip. Hardwood is common because the load concentrates here, but the Nandaimon species is unconfirmed (zelkova assumed). Size estimated. Lifted off upward in disassembly.',
    },
  },
  gangyo: {
    name: { ja: '軒桁（丸桁）', en: 'Eave purlin' }, reading: 'のきげた', level: 'joju', system: 'bracket', material: 'hinoki',
    existence: 'B', dims: 'D', sources: ['S3'], loadRank: 2,
    func: { ja: '最上段の挿肘木の先で軒全周を受け、垂木を支える。', en: 'Runs round the eaves on the top arm tips and carries the rafters.' },
    desc: {
      ja: '六手先目の巻斗の上に載る軒桁。論文では角桁も規格断面に含まれるとされ、本モデルも同断面とした。隅で直交する桁は相欠きで組むと仮定。',
      en: 'The purlin on the sixth-step bearing blocks. The 2012 paper includes square purlins in the standard section, so the same section is used. Corner crossings are assumed to be halved joints.',
    },
  },
  ukegeta: {
    name: { ja: '腰屋根受桁', en: 'Lower-roof head runner' }, reading: 'こしやねうけげた', level: 'kaju', system: 'eaves', material: 'hinoki',
    existence: 'D', dims: 'D', sources: [], loadRank: 2,
    func: { ja: '下重屋根の垂木の上端を柱筋の外側で受ける。', en: 'Carries the upper ends of the lower-roof rafters just outside the pillar line.' },
    desc: {
      ja: '下重（腰屋根）の垂木の上端を受けるため、本モデルで推定により設けた桁。腰屋根は柱の中ほどの高さから外へ葺き下ろすため、垂木の上端をどこかで柱筋に留める必要がある。実際には柱や貫に取り付く別の納まりである可能性もあり、修理工事報告書の第69・71図での確認が必要（存在 D）。分解では柱から外向きに外す。',
      en: 'A runner added by assumption to hold the upper ends of the lower (skirt) roof rafters. The skirt roof starts partway up the pillars, so its rafters must be fixed to the pillar line somewhere; the real detail may instead attach to the pillars or ties and needs checking against plates 69 and 71 of the repair report (existence D). It comes away outward from the pillars in disassembly.',
    },
  },
  daikoryo: {
    name: { ja: '大虹梁', en: 'Great rainbow beam' }, reading: 'だいこうりょう', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'B', dims: 'D', sources: ['S3'], loadRank: 4,
    func: { ja: '前後の柱を梁行方向につなぎ、小屋束を受ける。', en: 'Spans front to back across the pillar tops and carries the roof struts.' },
    desc: {
      ja: '天井のない南大門では小屋組がそのまま見える。論文によれば虹梁は部材体積の約6%を占める。本モデルでは各柱筋の柱頭上に一本ずつ載せたが、実際の段数・位置は第72図で確認が必要。',
      en: 'With no ceiling, the Nandaimon roof framing is fully visible; rainbow beams make up about 6% of its timber volume. The model puts one on the pillar tops at each line; the real number and positions need plate 72.',
    },
  },
  hirazuka: {
    name: { ja: '側桁束', en: 'Side-purlin strut' }, reading: 'がわげたづか', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 4,
    func: { ja: '虹梁の端から側桁を受ける短い束。', en: 'A short strut from the beam end up to the side purlin.' },
    desc: {
      ja: '大虹梁の両端付近に立ち、柱筋の真上を走る側桁を受ける短い束。梁の端は柱の真上にあるため、側桁の荷重は束から虹梁を経てほぼ直接柱へ流れる。南大門の小屋組の実際の束配置は修理工事報告書の断面図（第72図）で確認する必要があり、本モデルの位置・高さ・断面はいずれも推定（存在 C）。',
      en: 'A short strut near each end of a great rainbow beam, carrying the side purlin that runs over the pillar line. Because the beam end sits on the pillar, the purlin load passes through the strut and beam almost straight into the pillar. The real strut layout must be checked against the section in the repair report (plate 72); position, height and section here are all estimates (existence C).',
    },
  },
  heishizuka: {
    name: { ja: '大瓶束', en: 'Bottle-shaped strut' }, reading: 'たいへいづか', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 4,
    func: { ja: '虹梁上に立ち、母屋桁を受ける。', en: 'Stands on the rainbow beam and carries a purlin.' },
    desc: {
      ja: '瓶子形に膨らむ大仏様特有の束。本モデルでは角材で略し、配置（梁間の中央）も推定。',
      en: 'The bottle-shaped strut typical of Daibutsu-yō, simplified here to a square post; its position at mid-span is estimated.',
    },
  },
  munazuka: {
    name: { ja: '棟束', en: 'Ridge strut' }, reading: 'むなづか', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 4,
    func: { ja: '中央の虹梁上に立ち、棟木を受ける。', en: 'Stands on the beam at the centre line and carries the ridge beam.' },
    desc: {
      ja: '中央の柱筋の大虹梁上に立ち、屋根の頂部で棟木を受ける束。大仏様の小屋組では虹梁を二重・三重に重ね、その上に短い束を立てる構成が多く、南大門も同様である可能性が高い。本モデルでは一本の長い束で代表させており、段数・高さ・断面は推定。棟木からの荷重は束を通って虹梁に入り、虹梁の両端から柱へ下りる。',
      en: 'A strut standing on the great rainbow beam of the centre line and carrying the ridge beam at the top of the roof. Daibutsu-yō roof frames usually stack rainbow beams in two or three tiers with short struts between them, and the Nandaimon very likely does too. Here one long strut stands for that stack; tiers, height and section are estimates. Ridge load runs down the strut into the beam and from its ends into the pillars.',
    },
  },
  gawageta: {
    name: { ja: '側桁', en: 'Side purlin' }, reading: 'がわげた', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 2,
    func: { ja: '柱筋の真上で垂木を受ける桁。', en: 'Purlin directly over the pillar line carrying the rafters.' },
    desc: {
      ja: '前後の柱筋の真上を桁行方向に通る桁で、上重屋根の垂木を軒桁と母屋桁の間で受ける。柱の真上に置くことで、屋根の重さを曲げの少ない経路で柱へ下ろせる。南大門の小屋組図は未確認のため、位置・断面とも推定（存在 C）。',
      en: 'A purlin running the length of the gate directly above the front and back pillar lines, carrying the upper-roof rafters between the eave purlin and the intermediate purlin. Sitting over the pillars lets roof weight reach them with little bending. The Nandaimon roof-frame drawing was not available, so position and section are estimates (existence C).',
    },
  },
  moya: {
    name: { ja: '母屋桁', en: 'Intermediate purlin' }, reading: 'もやげた', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 2,
    func: { ja: '棟木と側桁の中間で垂木を受ける。', en: 'Carries the rafters between the ridge and the side purlin.' },
    desc: {
      ja: '棟木と側桁の中間を桁行方向に通り、長い垂木が途中でたわまないよう支える桁。大瓶束で虹梁の上に持ち上げられ、垂木の荷重を束から虹梁へ渡す。本数（片側一本）・位置・断面は推定（存在 C）。',
      en: 'A purlin running the length of the gate midway between the ridge and the side purlin, so the long rafters do not sag between supports. Bottle-shaped struts lift it above the rainbow beams and pass the rafter load down to them. Count (one per side), position and section are estimates (existence C).',
    },
  },
  munagi: {
    name: { ja: '棟木', en: 'Ridge beam' }, reading: 'むなぎ', level: 'koya', system: 'roofframe', material: 'hinoki',
    existence: 'B', dims: 'D', sources: ['S3'], loadRank: 2,
    func: { ja: '屋根の頂部で両側の垂木を受ける。', en: 'Receives the rafters from both slopes at the top.' },
    desc: {
      ja: '論文によれば棟木は三丁を継いで一本とする。本モデルは一本で表現し、継手位置は表現していない。',
      en: 'The ridge beam is made of three pieces joined end to end (2012 paper). The model shows it as one piece without the joints.',
    },
  },
  sumigi: {
    name: { ja: '隅木', en: 'Hip rafter' }, reading: 'すみぎ', level: 'yane', system: 'eaves', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 1,
    func: { ja: '屋根の隅を斜めに走り、隅の軒と扇垂木を支える。', en: 'Runs diagonally at each corner and supports the corner eave and fan rafters.' },
    desc: {
      ja: '屋根の四隅で、二方向の屋根面が出会う稜線の下を45度方向に走る太い材。隅の軒は二方向から最も深く出るため荷重が大きく、隅木が軒桁・側桁を支点としてこれを受け、隅の扇垂木の受けにもなる。南大門の隅木の断面・勾配・尻の納まりは未確認で、本モデルでは屋根面の勾配に合わせた推定値（存在 C）。',
      en: 'A heavy member running at 45° beneath each hip line, where two roof slopes meet. The corner eave projects furthest in two directions and carries the most load; the hip rafter takes it on the eave and side purlins and also receives the corner fan rafters. Its section, slope and inner end at the Nandaimon are unconfirmed; the model follows the roof pitch (existence C).',
    },
  },
  taruki: {
    name: { ja: '垂木', en: 'Rafter' }, reading: 'たるき', level: 'yane', system: 'eaves', material: 'hinoki',
    existence: 'B', dims: 'D', sources: [], loadRank: 1,
    func: { ja: '桁の上に並び、野地と瓦の荷重を桁へ伝える。', en: 'Laid over the purlins, carrying the sheathing and tiles down to them.' },
    desc: {
      ja: '大仏様は一軒（ひとのき）で、平の部分は平行垂木とする。南大門は天井を張らず、垂木の裏がそのまま見える。断面と間隔は推定。',
      en: 'Daibutsu-yō uses a single layer of rafters, parallel along the straight runs. With no ceiling, their undersides are visible. Section and spacing estimated.',
    },
  },
  ogidaruki: {
    name: { ja: '扇垂木', en: 'Fan rafter' }, reading: 'おうぎだるき', level: 'yane', system: 'eaves', material: 'hinoki',
    existence: 'B', dims: 'D', sources: ['S4'], loadRank: 1,
    func: { ja: '隅部で放射状に配され、隅の軒を支える。', en: 'Radiate at the corners to carry the corner eaves.' },
    desc: {
      ja: '隅だけを扇状に開く「隅扇垂木」は大仏様の特徴。本モデルは隅柱筋の交点を中心に各隅8本を放射状に配した（本数は推定）。',
      en: 'Fan rafters only at the corners are characteristic of Daibutsu-yō. The model radiates eight per corner from the corner pillar point (count estimated).',
    },
  },
  hanakakushi: {
    name: { ja: '鼻隠板', en: 'Fascia board' }, reading: 'はなかくしいた', level: 'yane', system: 'eaves', material: 'hinoki',
    existence: 'C', dims: 'D', sources: [], loadRank: 0,
    func: { ja: '垂木の木口を覆って軒先を一直線に見せる。', en: 'Covers the rafter ends and gives the eave a straight edge.' },
    desc: {
      ja: '垂木の先端（木口）に打ち付けて軒先を一直線に通す板。大仏様の建物では垂木の木口を鼻隠板で隠す納まりが特徴の一つとされ、和様の軒先とは見え方が異なる。雨や日射から垂木の木口を守る働きもある。南大門での有無の確認は二次資料による（存在 C）、寸法は推定。',
      en: 'A board nailed across the rafter ends so the eave reads as one straight line. Covering rafter ends with a fascia is cited as a Daibutsu-yō trait that makes its eaves look different from the native Wayō style, and it also shields the end grain from rain and sun. Its presence here rests on secondary descriptions (existence C); size is estimated.',
    },
  },
  yane: {
    name: { ja: '屋根面（本瓦葺）', en: 'Roof surface (tiled)' }, reading: 'やねめん', level: 'yane', system: 'roofing', material: 'tile',
    existence: 'A', dims: 'D', sources: ['S1'], loadRank: 0,
    func: { ja: '雨を流し、自重（瓦）を垂木へ伝える。', en: 'Sheds rain and passes the tile weight onto the rafters.' },
    desc: {
      ja: '上重は入母屋造、下重は腰屋根。本モデルでは野地板・葺土・本瓦をまとめた一枚の厚板で表し、瓦一枚ずつは表現していない。勾配は総高25.46 mと整合するよう推定。',
      en: 'Hip-and-gable above, a skirt roof below. Sheathing, clay bed and tiles are modelled as one slab, not tile by tile. The pitch is chosen so the total height of 25.46 m closes.',
    },
  },
  omune: {
    name: { ja: '大棟', en: 'Main ridge' }, reading: 'おおむね', level: 'yane', system: 'roofing', material: 'tile',
    existence: 'B', dims: 'D', sources: ['S1'], loadRank: 0,
    func: { ja: '屋根の頂部を覆い、両面の瓦の継ぎ目をふさぐ。', en: 'Caps the top of the roof, sealing the joint between the two slopes.' },
    desc: {
      ja: '上重入母屋屋根の頂部を桁行方向に覆う棟。両側の屋根面の瓦の合わせ目をふさぎ、雨の浸入を防ぐ。実物は熨斗瓦を積み重ね、両端に鬼瓦を据えるが、本モデルでは一本の角材状に簡略化した。棟の頂部の高さは、公式に記される総高25.46 m（石壇上から）に合わせてある。',
      en: 'The ridge running along the top of the upper hip-and-gable roof, sealing the joint between the two slopes against rain. The real ridge is built up of stacked ridge tiles with ogre tiles at the ends; here it is a simple bar. Its top is set to the official total height of 25.46 m above the platform.',
    },
  },
  kudarimune: {
    name: { ja: '隅棟', en: 'Hip ridge' }, reading: 'すみむね', level: 'yane', system: 'roofing', material: 'tile',
    existence: 'C', dims: 'D', sources: [], loadRank: 0,
    func: { ja: '屋根の隅の稜線を覆う。', en: 'Caps the hip lines.' },
    desc: {
      ja: '入母屋屋根の下半分（寄棟部分）と腰屋根の四隅で、屋根面が出会う稜線を覆う棟。隅木の真上にあたり、ここでも瓦の合わせ目から雨が入らないよう熨斗瓦を積む。本モデルでは隅木に沿う角材状に簡略化しており、本数・位置は屋根形状から決めた推定（存在 C）。',
      en: 'The ridges capping the hip lines, at the four corners of the hipped lower part of the upper roof and of the skirt roof. Each lies over a hip rafter and, like the main ridge, is built of stacked tiles to keep rain out of the joint. Here each is a simple bar along the hip; count and positions follow from the roof shape (existence C).',
    },
  },
  tsuma: {
    name: { ja: '妻（妻壁）', en: 'Gable' }, reading: 'つま', level: 'yane', system: 'roofing', material: 'plaster',
    existence: 'B', dims: 'D', sources: ['S1'], loadRank: 1,
    func: { ja: '入母屋の三角形の妻面をふさぐ。', en: 'Closes the triangular gable of the hip-and-gable roof.' },
    desc: {
      ja: '入母屋造の妻。南大門の妻飾には改造の経緯が論じられている（建築史学の論文）が未閲覧のため、平板で表現した。',
      en: 'The gable of the hip-and-gable roof. A paper discusses later changes to the Nandaimon gable decoration, but it was not readable here, so the gable is a flat panel.',
    },
  },
};

export const BUILDING = {
  name: { ja: '東大寺南大門', en: 'Tōdai-ji Nandaimon (Great South Gate)' },
  desc: {
    ja: '奈良・東大寺の正門。治承4年（1180）の兵火の後、俊乗房重源の大仏殿再建事業の一環として、正治元年（1199）に上棟、建仁3年（1203）に竣工した（東大寺公式）。桁行五間・梁行二間の二重門で、上重は入母屋造・本瓦葺。宋の建築技術を取り入れた「大仏様（だいぶつよう）」の代表例で、柱を屋根裏まで通し、柱に挿し込んだ肘木（挿肘木）を六段に重ねて深い軒を支え、柱を貫く貫で全体を固める。天井を張らず、架構がそのまま見える。国宝。',
    en: 'The main gate of Tōdai-ji, Nara. Rebuilt under the monk Chōgen after the temple burned in 1180: ridgepole raised in 1199, completed in 1203 (Tōdai-ji). A two-storey gate five bays wide and two deep, with a tiled hip-and-gable upper roof. It is the leading example of Daibutsu-yō, a style drawing on Song Chinese building: pillars run unbroken into the roof, arms inserted into the pillars are stacked six tiers high to carry the deep eaves, and tie beams pass through the pillars to stiffen the frame. There is no ceiling, so the structure is visible. National Treasure.',
  },
};
