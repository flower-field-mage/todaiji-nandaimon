import { buildModel } from './engine/generate';
import { analyze, type Analysis } from './engine/collision';
import { V3, add, mul } from './engine/math';
import type { Part } from './engine/types';
import { LEVELS } from './data/catalog';

export const model = buildModel();
let cachedAnalysis: Analysis | undefined;
export const getAnalysis = () => cachedAnalysis ??= analyze(model);
export const rerun = () => cachedAnalysis = analyze(model);
export const G = model.groups.length;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** 組立工程 T における部材の変位 (mm) と進捗 (0〜1) */
export function assemblyState(p: Part, T: number): { off: V3; k: number } {
  const k = Math.min(1, Math.max(0, T - p.group));
  return { off: mul(p.removeDir, p.removeDist * (1 - ease(k))), k };
}

const LEVEL_LIFT: Record<string, number> = { kiso: -4000, jikubu: 0, kaju: 5000, joju: 11000, koya: 18000, yane: 26000 };
const SYS_OUT: Record<string, number> = { foundation: 0, frame: 0, bracket: 2500, roofframe: 0, eaves: 3500, roofing: 0 };
const SYS_UP: Record<string, number> = { foundation: 0, frame: 0, bracket: 0, roofframe: 1500, eaves: 0, roofing: 4000 };

/** 階層分解図の変位：階層の段ずらし＋系統ごとの方向＋部材の取り外し方向（放射状ではない） */
export function explodeOffset(p: Part, f: number): V3 {
  let o: V3 = [0, LEVEL_LIFT[p.level] + SYS_UP[p.system], 0];
  o = add(o, mul(p.outward, SYS_OUT[p.system]));
  o = add(o, mul(p.removeDir, 800));
  return mul(o, f);
}
export const levelOrder = (k: string) => LEVELS[k as keyof typeof LEVELS].order;

export function partOffset(p: Part, mode: string, T: number, explode: number): { off: V3; k: number } {
  if (mode === 'assembly') return assemblyState(p, T);
  if (mode === 'explode') return { off: explodeOffset(p, explode), k: 1 };
  return { off: [0, 0, 0], k: 1 };
}
