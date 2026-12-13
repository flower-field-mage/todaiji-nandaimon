// 干渉・接合・取り外し量の計算
import { add, mul, dot, obbAabb, obbIntersect, shiftObb, hullFromObb, hullFromPrism, hullIntersect, type V3, type Hull } from './math';
import type { Model, Part, JointKey } from './types';
import { addConnection, jointFor } from './generate';

export interface Issue {
  kind: 'static' | 'sweep';
  a: string;
  b: string;
  /** sweep の場合、干渉が始まった移動量 (mm) */
  at?: number;
}

export interface Analysis {
  issues: Issue[];
  staticPairs: number;
  sweepSteps: number;
  ms: number;
}

type Box = { min: V3; max: V3 };
const boxes = new Map<string, Box>();
const aabb = (p: Part) => {
  let b = boxes.get(p.id);
  if (!b) { b = obbAabb(p.obb); boxes.set(p.id, b); }
  return b;
};
const aabbHit = (a: Box, b: Box, pad = 0) =>
  a.min[0] - pad < b.max[0] && b.min[0] - pad < a.max[0] &&
  a.min[1] - pad < b.max[1] && b.min[1] - pad < a.max[1] &&
  a.min[2] - pad < b.max[2] && b.min[2] - pad < a.max[2];

const hulls = new Map<string, Hull>();
const hullOf = (p: Part) => {
  let h = hulls.get(p.id);
  if (!h) { h = p.shape === 'prism' ? hullFromPrism(p.outline!, p.extrude!) : hullFromObb(p.obb); hulls.set(p.id, h); }
  return h;
};
/** 部材同士の交差（板は実形状、その他は OBB）。a を off だけ動かす */
export function partsIntersect(a: Part, b: Part, off: V3 = [0, 0, 0], eps = 3) {
  if (a.shape !== 'prism' && b.shape !== 'prism') return obbIntersect(off[0] || off[1] || off[2] ? shiftObb(a.obb, off) : a.obb, b.obb, eps);
  return hullIntersect(hullOf(a), hullOf(b), off, eps);
}

/** x 方向に並べたスイープ＆プルーン */
function pairs(parts: Part[], pad: number): Array<[Part, Part]> {
  const arr = parts.map((p) => ({ p, b: aabb(p) })).sort((u, v) => u.b.min[0] - v.b.min[0]);
  const out: Array<[Part, Part]> = [];
  for (let i = 0; i < arr.length; i++) {
    const A = arr[i];
    for (let j = i + 1; j < arr.length; j++) {
      const B = arr[j];
      if (B.b.min[0] - pad > A.b.max[0]) break;
      if (aabbHit(A.b, B.b, pad)) out.push([A.p, B.p]);
    }
  }
  return out;
}

/** 取り外し中の重なりを許すか：
 *  ・貫穴を持つ材：自分の材軸方向に抜くときだけ
 *  ・相欠き：交差部は切欠きとして扱う
 *  ・その他の接合相手：接触した状態から離れていく途中（重なりが s=0 から途切れず、SEP 以内）だけ */
const SEP = 1000;
function maxAxisAlong(p: Part, d: V3) {
  let k = 0;
  for (let i = 1; i < 3; i++) if (p.obb.h[i] > p.obb.h[k]) k = i;
  return Math.abs(dot(p.obb.ax[k], d)) > 0.99;
}

export function analyze(m: Model): Analysis {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  boxes.clear();
  hulls.clear();
  const issues: Issue[] = [];
  m.connections.length = 0;
  m.conn.clear();

  // 1) 静的：重なり＝仕口（規則にあるもの）、接触＝突付け
  const cand = pairs(m.parts, 6);
  for (const [a, b] of cand) {
    const over = partsIntersect(a, b, [0, 0, 0], 3);
    if (over) {
      const j = jointFor(a.type, b.type);
      if (j) addConnection(m, { a: a.id, b: b.id, joint: j });
      else issues.push({ kind: 'static', a: a.id, b: b.id });
    } else if (partsIntersect(a, b, [0, 0, 0], -5)) {
      addConnection(m, { a: a.id, b: b.id, joint: (jointFor(a.type, b.type) ?? 'butt') as JointKey });
    }
  }

  // 2) 取り外し：グループ番号の大きい順に外す。外す時点で残っている部材＝グループ番号が小さいもの
  let steps = 0;
  for (const p of m.parts) {
    const d = p.removeDir;
    const pb = aabb(p);
    const ext = (b: Box, dir: V3) => {
      let lo = 0, hi = 0;
      for (let i = 0; i < 3; i++) {
        const a = b.min[i] * dir[i], c = b.max[i] * dir[i];
        lo += Math.min(a, c); hi += Math.max(a, c);
      }
      return [lo, hi];
    };
    const [pLo] = ext(pb, d);
    // 移動経路の AABB に入る残存部材
    const reach = 80000;
    const swept: Box = {
      min: [0, 1, 2].map((i) => Math.min(pb.min[i], pb.min[i] + d[i] * reach)) as V3,
      max: [0, 1, 2].map((i) => Math.max(pb.max[i], pb.max[i] + d[i] * reach)) as V3,
    };
    const others = m.parts.filter((q) => q.group < p.group && aabbHit(swept, aabb(q)));
    let sMax = 0;
    for (const q of others) {
      const [, qHi] = ext(aabb(q), d);
      sMax = Math.max(sMax, qHi - pLo);
    }
    const partners = m.conn.get(p.id);
    const holes = new Set(p.throughHoles ?? []);
    let last = 0;
    const hit = new Set<string>();
    const alongAxis = maxAxisAlong(p, d);
    // 接合相手との「離れていく途中」の連続区間
    const run = new Map<string, boolean>();
    if (partners) for (const q of partners.keys()) run.set(q, true);
    const STEP = 100;
    for (let s = STEP; s <= sMax + STEP; s += STEP) {
      steps++;
      const sv = mul(d, s);
      const ob = { min: add(pb.min, mul(d, s)), max: add(pb.max, mul(d, s)) };
      for (const q of others) {
        const over = aabbHit(ob, aabb(q)) && partsIntersect(p, q, sv, 3);
        if (!over) { if (run.get(q.id)) run.set(q.id, false); continue; }
        last = s;
        if (holes.has(q.id) && alongAxis) continue;
        const j = partners?.get(q.id);
        if (j === 'halved') continue;
        if (j && j !== 'through' && run.get(q.id) && s <= SEP) continue;
        if (!hit.has(q.id)) {
          hit.add(q.id);
          issues.push({ kind: 'sweep', a: p.id, b: q.id, at: s });
        }
      }
    }
    // 最後に重なった位置＋余裕 300 mm（最低 1000 mm）
    p.removeDist = Math.max(1000, Math.ceil((last + 300) / 100) * 100);
  }
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { issues, staticPairs: cand.length, sweepSteps: steps, ms: t1 - t0 };
}

/** 組立グラフ：部材 → 先に組まれていなければならない部材（接合相手のうち組立順が前のもの） */
export function dependencies(m: Model, id: string): string[] {
  const p = m.byId.get(id)!;
  const c = m.conn.get(id);
  if (!c) return [];
  return [...c.keys()].filter((q) => m.byId.get(q)!.group < p.group);
}
export function dependents(m: Model, id: string): string[] {
  const p = m.byId.get(id)!;
  const c = m.conn.get(id);
  if (!c) return [];
  return [...c.keys()].filter((q) => m.byId.get(q)!.group > p.group);
}

export { dot };
