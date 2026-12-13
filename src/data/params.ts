// パラメータ表（長さはすべて mm）。
// 信頼度：
//  A 資料に直接記された数値（公式・報告書・図面の記入値）
//  B 一次資料からの導出（縮尺からの読取り、単位換算、実測値を引く論文）
//  C 二次資料、または同系統の大仏様建築からの類推
//  D 模型を閉じるための工学的推定。図面で照合して置き換えるべき値
import type { L } from './sources';
export type Grade = 'A' | 'B' | 'C' | 'D';

export interface Param {
  value: number;
  unit: 'mm' | 'ratio' | 'count';
  grade: Grade;
  sources: string[];
  label: L;
  note: L;
}

/** 1尺（曲尺）≈ 303.03 mm。大岡実の部材寸法は曲尺と仮定して換算。 */
export const SHAKU_MM = 303.03;
export const SURVEY_X = [-47.5,-29.7,-9.9,9.9,29.7,47.5].map(x=>x*SHAKU_MM);

const p = (value: number, unit: Param['unit'], grade: Grade, sources: string[], label: L, note: L): Param => ({
  value,
  unit,
  grade,
  sources,
  label,
  note,
});

export const PARAMS = {
  baysX: p(5, 'count', 'A', ['S1'], { ja: '桁行の間数', en: 'Bays across the front' }, { ja: '桁行五間', en: 'Five bays' }),
  baysZ: p(2, 'count', 'A', ['S1'], { ja: '梁行の間数', en: 'Bays in depth' }, { ja: '梁行二間', en: 'Two bays' }),
  columnCount: p(18, 'count', 'A', ['S1', 'S2'], { ja: '柱の本数', en: 'Number of pillars' }, {
    ja: '前・中・後の三列に各6本',
    en: 'Six pillars in each of three rows',
  }),
  spanX: p(95*SHAKU_MM, 'mm', 'B', ['S7'], {ja:'桁行柱真々',en:'Width between outer pillar centres'},{ja:'2021年 Fig.6、95尺',en:'Fig. 6 survey grid, 95 shaku'}),
  bayX: p(19*SHAKU_MM, 'mm', 'B', ['S7'], {ja:'平均柱間',en:'Mean front bay'},{ja:'端間17.8尺、中央三間19.8尺',en:'End bays 17.8 shaku, inner three 19.8'}),
  bayZ: p(17.8*SHAKU_MM, 'mm', 'B', ['S7'], {ja:'梁行柱間',en:'Depth bay'},{ja:'二間とも17.8尺',en:'Two bays of 17.8 shaku'}),
  columnLength: p(19058, 'mm', 'A', ['S1'], { ja: '柱長', en: 'Pillar length' }, { ja: '19.058 m（公式）', en: '19.058 m (official)' }),
  columnDiaBottom: p(1000, 'mm', 'C', ['S2'], { ja: '柱径（足元）', en: 'Pillar diameter at foot' }, { ja: '約1 m', en: 'About 1 m' }),
  columnDiaTop: p(850, 'mm', 'C', ['S2'], { ja: '柱径（上部）', en: 'Pillar diameter at top' }, { ja: '約85 cm', en: 'About 85 cm' }),
  baseStoneSize: p(1600, 'mm', 'D', [], { ja: '礎石の一辺', en: 'Base stone width' }, { ja: '推定', en: 'Estimate' }),
  baseStoneExposed: p(100, 'mm', 'D', [], { ja: '礎石の露出高', en: 'Base stone exposure' }, { ja: '推定', en: 'Estimate' }),
  baseStoneDepth: p(700, 'mm', 'D', [], { ja: '礎石の厚さ', en: 'Base stone depth' }, { ja: '推定', en: 'Estimate' }),
  platformHeight: p(600, 'mm', 'D', [], { ja: '基壇高', en: 'Platform height' }, { ja: '推定', en: 'Estimate' }),
  platformMargin: p(6000, 'mm', 'D', [], { ja: '基壇の出（柱真から）', en: 'Platform margin from pillar line' }, {
    ja: '下重軒の雨落ちを覆う程度と推定',
    en: 'Estimated to cover the lower-eave drip line',
  }),
  totalHeight: p(25460, 'mm', 'A', ['S1'], { ja: '総高（石壇上から棟頂）', en: 'Height (plinth to ridge top)' }, {
    ja: '25.46 m（公式）。石壇上端を基壇上面として扱う',
    en: '25.46 m (official). The plinth top is taken as the platform top',
  }),
  memberDepth: p(Math.round(1.25 * SHAKU_MM), 'mm', 'B', ['S3'], { ja: '規格材の成', en: 'Standard member depth' }, {
    ja: '挿肘木・通肘木・貫・尾垂木など 成1.25尺（曲尺換算）',
    en: 'Bracket arms, through-arms, tie beams, tail rafters: 1.25 shaku deep (kanejaku)',
  }),
  memberWidth: p(Math.round(0.7 * SHAKU_MM), 'mm', 'B', ['S3'], { ja: '規格材の幅', en: 'Standard member width' }, {
    ja: '同上 幅0.7尺（曲尺換算）',
    en: 'Same members: 0.7 shaku wide (kanejaku)',
  }),
  bracketTiers: p(6, 'count', 'B', ['S2', 'S4', 'S3'], { ja: '上重の挿肘木段数', en: 'Upper bracket tiers' }, {
    ja: '六手先',
    en: 'Six steps',
  }),
  bracketTiersLower: p(6, 'count', 'C', ['S2'], { ja: '下重の挿肘木段数', en: 'Lower bracket tiers' }, {
    ja: '写真では下重も多段。段数は第69図で要照合',
    en: 'Photos show multiple tiers below too; count to be checked on plate 69',
  }),
  eaveProjLower: p(Math.round(18.0 * SHAKU_MM), 'mm', 'B', ['S9', 'S8'], { ja: '下重の軒の出（柱真から）', en: 'Lower eave projection (from pillar line)' }, {
    ja: '18.0尺（奈文研紀要2020が昭和修理要録を引いて記す南大門下層の値）。曲尺換算',
    en: '18.0 shaku (Nabunken 2020, citing the 1930 repair record, for the Nandaimon lower tier); converted at kanejaku',
  }),
  eaveProjUpper: p(Math.round(18.0 * SHAKU_MM), 'mm', 'D', [], { ja: '上重の軒の出（柱真から）', en: 'Upper eave projection (from pillar line)' }, {
    ja: '資料未確認。下重と同じと仮定',
    en: 'Not found; assumed equal to the lower tier',
  }),
  bracketStepUpper: p(610, 'mm', 'D', [], { ja: '上重の一手の出', en: 'Upper step projection' }, { ja: '推定', en: 'Estimate' }),
  bracketStepLower: p(610, 'mm', 'D', [], { ja: '下重の一手の出', en: 'Lower step projection' }, {
    ja: '推定（六手で軒の出18尺に収まるよう配分）',
    en: 'Estimate, so that six steps fit within the 18-shaku eave',
  }),
  tierPitchUpper: p(600, 'mm', 'D', [], { ja: '上重の段間隔', en: 'Upper tier pitch' }, {
    ja: '肘木成＋巻斗高の推定',
    en: 'Arm depth plus bearing block, estimated',
  }),
  tierPitchLower: p(520, 'mm', 'D', [], { ja: '下重の段間隔', en: 'Lower tier pitch' }, { ja: '推定', en: 'Estimate' }),
  makitoSize: p(450, 'mm', 'D', [], { ja: '巻斗の平面寸法', en: 'Bearing block size' }, { ja: '推定', en: 'Estimate' }),
  roofPitchUpper: p(0.62, 'ratio', 'D', [], { ja: '上重屋根勾配', en: 'Upper roof pitch' }, {
    ja: '6寸2分。総高と整合するよう推定',
    en: '6.2 in 10, chosen so the total height closes',
  }),
  roofPitchLower: p(0.5, 'ratio', 'D', [], { ja: '下重屋根勾配', en: 'Lower roof pitch' }, { ja: '5寸、推定', en: '5 in 10, estimate' }),
  lowerRoofWallHeight: p(13200, 'mm', 'D', [], { ja: '下重屋根の取付高', en: 'Lower roof height at pillar line' }, {
    ja: '推定',
    en: 'Estimate',
  }),
  roofShell: p(250, 'mm', 'D', [], { ja: '屋根葺き厚（野地・葺土・本瓦）', en: 'Roof build-up (sheathing, clay, tiles)' }, {
    ja: '推定',
    en: 'Estimate',
  }),
  rafterWidth: p(180, 'mm', 'D', [], { ja: '垂木幅', en: 'Rafter width' }, { ja: '推定', en: 'Estimate' }),
  rafterDepth: p(240, 'mm', 'D', [], { ja: '垂木成', en: 'Rafter depth' }, { ja: '推定', en: 'Estimate' }),
  rafterSpacing: p(600, 'mm', 'D', [], { ja: '垂木間隔', en: 'Rafter spacing' }, { ja: '推定', en: 'Estimate' }),
  ridgeCap: p(900, 'mm', 'D', [], { ja: '大棟の高さ', en: 'Ridge height' }, {
    ja: '総高と整合するよう推定',
    en: 'Chosen so the total height closes',
  }),
  gableRatio: p(0.5, 'ratio', 'D', [], { ja: '入母屋の妻位置', en: 'Hip-and-gable break' }, {
    ja: '屋根高さの半分で妻に切り替わると推定',
    en: 'Gable assumed to start at half the roof height',
  }),
  fanRafters: p(8, 'count', 'C', ['S4'], { ja: '隅の扇垂木本数', en: 'Fan rafters per corner' }, {
    ja: '大仏様は隅を扇垂木とする。本数は推定',
    en: 'Daibutsu-yō uses fan rafters at the corners; count estimated',
  }),
};

export type ParamKey = keyof typeof PARAMS;
export const V = (k: ParamKey) => PARAMS[k].value;
