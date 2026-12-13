// 出典一覧。実際に読めた範囲（accessed）を明記し、読めていない内容を根拠にしない。
export type L = { ja: string; en: string };
export type SourceKind = 'official' | 'report' | 'drawing' | 'paper' | 'database' | 'secondary';

export interface Source {
  id: string;
  kind: SourceKind;
  title: string; // 原題
  author?: string;
  year?: string;
  url: string;
  accessed: L;
  license: L;
  usedFor: L;
}

export const SOURCES: Source[] = [
  {
    id: 'S1',
    kind: 'official',
    title: '東大寺 公式サイト「南大門」',
    author: '東大寺',
    url: 'https://www.todaiji.or.jp/en/information/nandaimon/',
    accessed: { ja: '全文（英語ページ）', en: 'Full text (English page)' },
    license: { ja: '著作権は東大寺。数値のみ引用', en: '© Tōdai-ji; figures cited only' },
    usedFor: {
      ja: '桁行五間・梁行二間、柱18本、柱長19.058 m、石壇上から25.46 m、正治元年（1199）上棟、建仁3年（1203）竣工',
      en: '5 × 2 bays, 18 pillars, pillar length 19.058 m, 25.46 m above the stone plinth, ridgepole 1199, completed 1203',
    },
  },
  {
    id: 'S2',
    kind: 'secondary',
    title: '『丸柱・円柱巡礼』第1号『東大寺・南大門』',
    author: '木原木材（kihara-wood.jp）',
    url: 'https://www.kihara-wood.jp/blog/post-1916.php',
    accessed: { ja: '全文', en: 'Full text' },
    license: { ja: '著作権は原著者。数値のみ引用', en: '© the author; figures cited only' },
    usedFor: {
      ja: '門の幅約29 m、柱の足元径約1 m・上部約85 cm、柱18本（前列6本×3列）、肘木六重',
      en: 'Gate width about 29 m; pillar about 1 m at the foot and about 85 cm at the top; 18 pillars (6 × 3 rows); bracket arms in six tiers',
    },
  },
  {
    id: 'S3',
    kind: 'paper',
    title: '大仏様の部材寸法の規格化について',
    author: '菱屋実菜子',
    year: '2012',
    url: 'https://www.cst.nihon-u.ac.jp/research/gakujutu/56/pdf/I-1.pdf',
    accessed: { ja: '全文（PDFテキスト）', en: 'Full text (PDF text)' },
    license: { ja: '著作権は著者・日本大学。数値のみ引用', en: '© the author / Nihon University; figures cited only' },
    usedFor: {
      ja: '挿肘木・通肘木・貫・尾垂木などの断面が成1.25尺×幅0.7尺に統一（大岡実の引用）、棟木は三丁継ぎ、六手先目上の軒桁',
      en: 'Inserted bracket arms, through-arms, penetrating tie beams, tail rafters etc. share one section of 1.25 × 0.7 shaku (citing Ōoka); ridge beam in three pieces; eave purlin above the sixth step',
    },
  },
  {
    id: 'S4',
    kind: 'database',
    title: 'JAANUS: daibutsuyō kumimono 大仏様組物',
    author: 'Columbia University / JAANUS',
    url: 'https://projects.mcah.columbia.edu/jaanus/node/4834',
    accessed: { ja: '全文', en: 'Full text' },
    license: { ja: '著作権はJAANUS。用語と段数のみ引用', en: '© JAANUS; terms and tier count cited only' },
    usedFor: {
      ja: '南大門では挿肘木が最大六段に重なる、大仏様組物の構成',
      en: 'Inserted bracket arms repeated up to six times at the Nandaimon; composition of Daibutsu-yō bracketing',
    },
  },
  {
    id: 'S5',
    kind: 'drawing',
    title: '奈良文化財研究所学報104『東大寺東塔の復元研究』図版・資料編 第68–72図（東大寺南大門 平面図・見上図／南立面図・桁行断面図／西立面図・梁行断面図／組物断面詳細図／小屋組断面詳細図）',
    author: '奈良文化財研究所（図：文化庁所蔵・東大寺提供）',
    year: '2024',
    url: 'https://sitereports.nabunken.go.jp/139162',
    accessed: {
      ja: '図版目録と図題のみ（縮尺1:300・1:80、スケールバーのみで寸法記入なし）。図そのものはサイト混雑のため未閲覧',
      en: 'Plate list and captions only (1:300 and 1:80, scale bars only, no printed dimensions). The plates themselves could not be opened (site overloaded)',
    },
    license: { ja: '著作権保護。リンクのみ、本アプリでは再配布しない', en: 'All rights reserved. Linked only, not redistributed' },
    usedFor: {
      ja: '寸法照合の第一候補。「参照図の重ね合わせ」で利用者が自分で読み込んで照合できる',
      en: 'First choice for checking dimensions; users can load it themselves in the drawing overlay',
    },
  },
  {
    id: 'S6',
    kind: 'paper',
    title: '東大寺南大門の構成部材：軸部の肘木と貫',
    author: '池浩三・鈴木樹・片岡靖夫',
    year: '1993',
    url: 'https://www.jstage.jst.go.jp/article/aijax/453/0/453_KJ00004077442/_article/-char/ja',
    accessed: { ja: '本文および図版を実見', en: 'Full text and figures inspected' },
    license: { ja: '著作権は日本建築学会', en: '© Architectural Institute of Japan' },
    usedFor: {
      ja: '挿肘木と貫が柱を貫通・柱に挿し込まれる構成。分解方向の根拠',
      en: 'Bracket arms inserted into and tie beams passing through the pillars; basis for disassembly directions',
    },
  },
  {
    id: 'S7',
    kind: 'paper',
    title: 'Components and assembling process of Todai-ji Great South Gate from an observation of crosspiece holes and their wedges',
    author: 'Lin Lin・清水重敦',
    year: '2021',
    url: 'https://www.jstage.jst.go.jp/article/aija/86/780/86_595/_article/-char/en',
    accessed: { ja: '本文および図版を実見', en: 'Full text and figures inspected' },
    license: { ja: '著作権は日本建築学会', en: '© Architectural Institute of Japan' },
    usedFor: {
      ja: '貫穴と楔の観察から組立過程を論じる。本アプリの組立順序の参照',
      en: 'Discusses the assembly process from tie holes and wedges; reference for the assembly order',
    },
  },
  {
    id: 'S8',
    kind: 'report',
    title: '東大寺南大門史及昭和修理要録（1930）',
    author: '東大寺南大門修理工事々務所',
    year: '1930',
    url: 'https://sitereports.nabunken.go.jp/137050',
    accessed: { ja: '全133頁の原本と竣工図・写真を実見', en: 'Complete 133-page repair monograph, construction plates and photographs inspected' },
    license: { ja: '—', en: '—' },
    usedFor: {
      ja: '竣工立面・断面・部材詳細、下重の位置と屋根の照合',
      en: 'Completed elevations, structural sections, joints, lower framing and roof geometry',
    },
  },
  {
    id: 'S9',
    kind: 'paper',
    title: '鎌倉時代再建の東大寺東塔－東大寺東塔の復元研究２－（奈良文化財研究所紀要2020）',
    author: '石坪直紀ほか',
    year: '2020',
    url: 'https://sitereports.nabunken.go.jp/ja/article/63425',
    accessed: { ja: '本文（OCRテキスト表示）', en: 'Text (OCR view)' },
    license: { ja: '著作権保護。数値のみ引用', en: 'All rights reserved; figure cited only' },
    usedFor: {
      ja: '「軒の出は、東大寺南大門の下層に倣い18.0尺とする」（注で『東大寺南大門史及昭和修理要録』を引く）。南大門下重の軒の出18.0尺の根拠',
      en: '"The eave projection follows the lower tier of the Tōdai-ji Nandaimon at 18.0 shaku" (footnote cites the 1930 repair record): basis for the lower eave projection',
    },
  },
];

export const sourceById = (id: string) => SOURCES.find((s) => s.id === id);
