import type { Model, Part } from './types';
import { TYPES } from '../data/catalog';

/** 部材から基壇までの荷重伝達経路（模式）。接合相手のうち、地盤に近い順位（loadRank）の部材、
 *  または同じ順位で低い位置にある部材へ進む辺だけを使い、最短の経路を幅優先で探す。構造計算ではない。 */
export function tracePath(m: Model, id: string): string[] {
  const down = (a: Part, b: Part) => {
    const ra = TYPES[a.type].loadRank, rb = TYPES[b.type].loadRank;
    return rb > ra || (rb === ra && b.obb.c[1] < a.obb.c[1] - 100);
  };
  const prev = new Map<string, string | null>([[id, null]]);
  const q = [id];
  let end: string | null = null;
  while (q.length) {
    const c = q.shift()!;
    const P = m.byId.get(c)!;
    if (P.type === 'kidan') { end = c; break; }
    // 地盤に近い相手を先に調べる
    const nb = [...(m.conn.get(c)?.keys() ?? [])].map((k) => m.byId.get(k)!).filter((n) => !prev.has(n.id) && down(P, n));
    nb.sort((a, b) => TYPES[b.type].loadRank - TYPES[a.type].loadRank || a.obb.c[1] - b.obb.c[1]);
    for (const n of nb) { prev.set(n.id, c); q.push(n.id); }
  }
  if (!end) return [id];
  const path: string[] = [];
  for (let k: string | null = end; k; k = prev.get(k)!) path.unshift(k);
  return path;
}
