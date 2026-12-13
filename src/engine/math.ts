// 依存のない小さなベクトル演算（Node 検証スクリプトとブラウザ双方で使う）
export type V3 = [number, number, number];
export type Q4 = [number, number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** 正規直交基底（列ベクトル x,y,z）から四元数 */
export function quatFromBasis(x: V3, y: V3, z: V3): Q4 {
  const m00 = x[0], m01 = y[0], m02 = z[0];
  const m10 = x[1], m11 = y[1], m12 = z[1];
  const m20 = x[2], m21 = y[2], m22 = z[2];
  const tr = m00 + m11 + m22;
  let qx, qy, qz, qw;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1.0) * 2;
    qw = 0.25 * s; qx = (m21 - m12) / s; qy = (m02 - m20) / s; qz = (m10 - m01) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1.0 + m00 - m11 - m22) * 2;
    qw = (m21 - m12) / s; qx = 0.25 * s; qy = (m01 + m10) / s; qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = Math.sqrt(1.0 + m11 - m00 - m22) * 2;
    qw = (m02 - m20) / s; qx = (m01 + m10) / s; qy = 0.25 * s; qz = (m12 + m21) / s;
  } else {
    const s = Math.sqrt(1.0 + m22 - m00 - m11) * 2;
    qw = (m10 - m01) / s; qx = (m02 + m20) / s; qy = (m12 + m21) / s; qz = 0.25 * s;
  }
  return [qx, qy, qz, qw];
}

export function rotate(q: Q4, v: V3): V3 {
  const [x, y, z, w] = q;
  const ix = w * v[0] + y * v[2] - z * v[1];
  const iy = w * v[1] + z * v[0] - x * v[2];
  const iz = w * v[2] + x * v[1] - y * v[0];
  const iw = -x * v[0] - y * v[1] - z * v[2];
  return [
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x,
  ];
}

export const IDQ: Q4 = [0, 0, 0, 1];

/** 有向境界箱 */
export interface OBB {
  c: V3;
  ax: [V3, V3, V3];
  h: V3; // 半長
}

export function obbFrom(center: V3, q: Q4, size: V3): OBB {
  return {
    c: center,
    ax: [rotate(q, [1, 0, 0]), rotate(q, [0, 1, 0]), rotate(q, [0, 0, 1])],
    h: [size[0] / 2, size[1] / 2, size[2] / 2],
  };
}

export function obbAabb(o: OBB): { min: V3; max: V3 } {
  const e: V3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    e[i] = Math.abs(o.ax[0][i]) * o.h[0] + Math.abs(o.ax[1][i]) * o.h[1] + Math.abs(o.ax[2][i]) * o.h[2];
  }
  return { min: sub(o.c, e), max: add(o.c, e) };
}

/** 分離軸定理による OBB 同士の交差判定（eps だけ縮めて接触は交差としない） */
export function obbIntersect(a: OBB, b: OBB, eps = 3): boolean {
  const t = sub(b.c, a.c);
  const axes: V3[] = [...a.ax, ...b.ax];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const c = cross(a.ax[i], b.ax[j]);
    if (len(c) > 1e-6) axes.push(norm(c));
  }
  for (const L of axes) {
    const ra = a.h[0] * Math.abs(dot(a.ax[0], L)) + a.h[1] * Math.abs(dot(a.ax[1], L)) + a.h[2] * Math.abs(dot(a.ax[2], L));
    const rb = b.h[0] * Math.abs(dot(b.ax[0], L)) + b.h[1] * Math.abs(dot(b.ax[1], L)) + b.h[2] * Math.abs(dot(b.ax[2], L));
    if (Math.abs(dot(t, L)) >= ra + rb - eps) return false;
  }
  return true;
}

export const shiftObb = (o: OBB, d: V3): OBB => ({ c: add(o.c, d), ax: o.ax, h: o.h });

/** 凸多面体（分離軸判定用） */
export interface Hull { v: V3[]; n: V3[]; e: V3[] }

export function hullFromObb(o: OBB): Hull {
  const v: V3[] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1])
    v.push(add(add(add(o.c, mul(o.ax[0], a * o.h[0])), mul(o.ax[1], b * o.h[1])), mul(o.ax[2], c * o.h[2])));
  return { v, n: o.ax, e: o.ax };
}

export function hullFromPrism(outline: V3[], extrude: V3): Hull {
  const v = [...outline, ...outline.map((p) => add(p, extrude))];
  const nTop = norm(cross(sub(outline[1], outline[0]), sub(outline[2], outline[0])));
  const n: V3[] = [nTop];
  const e: V3[] = [norm(extrude)];
  for (let i = 0; i < outline.length; i++) {
    const ed = norm(sub(outline[(i + 1) % outline.length], outline[i]));
    e.push(ed);
    const sn = cross(ed, norm(extrude));
    if (len(sn) > 1e-6) n.push(norm(sn));
  }
  return { v, n, e };
}

/** 凸多面体同士の分離軸判定。a を off だけ動かして判定。eps だけ縮めて接触は交差としない */
export function hullIntersect(a: Hull, b: Hull, off: V3 = [0, 0, 0], eps = 3): boolean {
  const axes: V3[] = [...a.n, ...b.n];
  for (const x of a.e) for (const y of b.e) {
    const c = cross(x, y);
    if (len(c) > 1e-6) axes.push(norm(c));
  }
  const o = dot;
  for (const L of axes) {
    let amin = Infinity, amax = -Infinity, bmin = Infinity, bmax = -Infinity;
    const so = o(off, L);
    for (const p of a.v) { const s = o(p, L) + so; if (s < amin) amin = s; if (s > amax) amax = s; }
    for (const p of b.v) { const s = o(p, L); if (s < bmin) bmin = s; if (s > bmax) bmax = s; }
    if (amax - eps <= bmin || bmax - eps <= amin) return false;
  }
  return true;
}
