import { SURVEY_X } from '../data/params';
// 東大寺南大門のパラメトリック生成。座標：x＝桁行（東が正）、y＝上、z＝梁行（南が正＝正面）。単位 mm。
import { PARAMS, V, type Grade } from '../data/params';
import { TYPES, type TypeKey, type LevelKey } from '../data/catalog';
import type { L } from '../data/sources';
import {
  add, sub, mul, dot, cross, norm, len, quatFromBasis, obbFrom, IDQ,
  type V3, type Q4, type OBB,
} from './math';
import type { Part, Group, Model, Connection, JointKey } from './types';

const UP: V3 = [0, 1, 0];

interface Opt {
  removeDir: V3;
  outward?: V3;
  tag: L;
  throughHoles?: string[];
  grade?: Grade;
  sources?: string[];
}

class Builder {
  parts: Part[] = [];
  groups: Group[] = [];
  private cur: Group | null = null;
  /** 同じ種別でも下重・上重で階層を分けるための上書き */
  lv: LevelKey | null = null;

  group(key: string, label: L) {
    this.cur = { index: this.groups.length, key, label, parts: [] };
    this.groups.push(this.cur);
  }

  private push(p: Omit<Part, 'level' | 'system' | 'material' | 'grade' | 'existence' | 'sources' | 'group' | 'removeDist'>, o: Opt) {
    const t = TYPES[p.type];
    const part: Part = {
      ...p,
      level: this.lv ?? t.level,
      system: t.system,
      material: t.material,
      grade: o.grade ?? t.dims,
      existence: t.existence,
      sources: o.sources ?? t.sources,
      group: this.cur!.index,
      removeDist: 0,
    };
    this.parts.push(part);
    this.cur!.parts.push(part.id);
    return part;
  }

  box(id: string, type: TypeKey, center: V3, size: V3, o: Opt, quat: Q4 = IDQ) {
    return this.push(
      { id, type, shape: 'box', size, pos: center, quat, removeDir: o.removeDir, tag: o.tag, throughHoles: o.throughHoles, outward: o.outward ?? horiz(center), obb: obbFrom(center, quat, size) },
      o,
    );
  }

  /** 上端が p1→p2 の線を通る角材 */
  beamTop(id: string, type: TypeKey, p1: V3, p2: V3, width: number, depth: number, o: Opt) {
    const x = norm(sub(p2, p1));
    let y = sub(UP, mul(x, dot(UP, x)));
    if (len(y) < 1e-6) y = [1, 0, 0];
    y = norm(y);
    const z = cross(x, y);
    const mid = mul(add(p1, p2), 0.5);
    const c = sub(mid, mul(y, depth / 2));
    const q = quatFromBasis(x, y, z);
    return this.box(id, type, c, [len(sub(p2, p1)), depth, width], o, q);
  }

  cyl(id: string, type: TypeKey, center: V3, dBottom: number, h: number, dTop: number, o: Opt) {
    const d = Math.max(dBottom, dTop);
    return this.push(
      { id, type, shape: 'cyl', size: [dBottom, h, dTop], pos: center, quat: IDQ, removeDir: o.removeDir, tag: o.tag, outward: o.outward ?? horiz(center), obb: obbFrom(center, IDQ, [d, h, d]) },
      o,
    );
  }

  /** 凸多角形の上面 outline を extrude 方向へ押し出した板 */
  prism(id: string, type: TypeKey, outline: V3[], extrude: V3, o: Opt) {
    const pts = [...outline, ...outline.map((p) => add(p, extrude))];
    const c0 = mul(pts.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / pts.length);
    let ei = 0, best = -1;
    for (let i = 0; i < outline.length; i++) {
      const l = len(sub(outline[(i + 1) % outline.length], outline[i]));
      if (l > best) { best = l; ei = i; }
    }
    const u = norm(sub(outline[(ei + 1) % outline.length], outline[ei]));
    let n = norm(cross(sub(outline[1], outline[0]), sub(outline[2], outline[0])));
    if (dot(n, norm(extrude)) > 0) n = mul(n, -1);
    const v = cross(n, u);
    const ax: [V3, V3, V3] = [u, v, n];
    const lo: V3 = [Infinity, Infinity, Infinity];
    const hi: V3 = [-Infinity, -Infinity, -Infinity];
    for (const p of pts) {
      const d = sub(p, c0);
      for (let i = 0; i < 3; i++) {
        const s = dot(d, ax[i]);
        lo[i] = Math.min(lo[i], s);
        hi[i] = Math.max(hi[i], s);
      }
    }
    let c = c0;
    for (let i = 0; i < 3; i++) c = add(c, mul(ax[i], (lo[i] + hi[i]) / 2));
    const obb: OBB = { c, ax, h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2] };
    return this.push(
      { id, type, shape: 'prism', size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], pos: c0, quat: IDQ, outline, extrude, removeDir: o.removeDir, tag: o.tag, outward: o.outward ?? horiz(c0), obb },
      o,
    );
  }
}

function horiz(c: V3): V3 {
  const h: V3 = [c[0], 0, c[2]];
  return len(h) < 1 ? [0, 0, 1] : norm(h);
}

const T = (ja: string, en: string): L => ({ ja, en });

export function buildModel(): Model {
  const b = new Builder();

  // ===== 基本寸法 =====
  const nx = V('baysX'), nz = V('baysZ');
  const bayX = V('bayX'), bayZ = V('bayZ');
  const X = (bayX * nx) / 2, Z = (bayZ * nz) / 2;
  const Xs = SURVEY_X;
  const Zs = Array.from({ length: nz + 1 }, (_, i) => Z - i * bayZ); // 南→北
  const rows = ['S', 'M', 'N'];
  const rowName = { S: T('南列', 'south row'), M: T('中列', 'middle row'), N: T('北列', 'north row') } as Record<string, L>;
  const mD = V('memberDepth'), mW = V('memberWidth');
  const colDb = V('columnDiaBottom'), colDt = V('columnDiaTop');
  const r = colDb / 2;
  const colBot = V('baseStoneExposed');
  const colTop = colBot + V('columnLength');
  const H = V('totalHeight');
  const shell = V('roofShell');
  const rW = V('rafterWidth'), rD = V('rafterDepth'), rSp = V('rafterSpacing');
  const mk = V('makitoSize');

  // 上重屋根面
  const ku = V('roofPitchUpper');
  const Eu = V('eaveProjUpper');
  const yr = H - V('ridgeCap');
  const Xe = X + Eu, Ze = Z + Eu;
  const ye = yr - Ze * ku;
  const g = V('gableRatio') * Ze;
  const Xg = Xe - g, Zg = Ze - g, yg = ye + g * ku;
  // 入母屋：|x|≤Xg は平の面、外側は錣（寄棟部）の面
  const surfU = (x: number, z: number) =>
    Math.abs(x) < Xg - 1 ? ye + ku * (Ze - Math.abs(z)) : ye + ku * Math.min(Ze - Math.abs(z), Xe - Math.abs(x));
  const tvU = rD * Math.sqrt(1 + ku * ku);
  const nU = V('bracketTiers'), stepU = V('bracketStepUpper'), pitchU = V('tierPitchUpper');
  const pU = nU * stepU;
  const purlinTopU = ye + ku * (Eu - pU) - shell - tvU;
  const baseU = purlinTopU - mD - nU * pitchU;

  // 下重（腰屋根）
  const kl = V('roofPitchLower');
  const El = V('eaveProjLower');
  const dw = 500; // 屋根の柱筋側の取付位置（柱真から）
  const wallH = V('lowerRoofWallHeight');
  const surfL = (d: number) => wallH - kl * (d - dw);
  const dOf = (x: number, z: number) => Math.max(Math.abs(x) - X, Math.abs(z) - Z);
  const tvL = rD * Math.sqrt(1 + kl * kl);
  const nL = V('bracketTiersLower'), stepL = V('bracketStepLower'), pitchL = V('tierPitchLower');
  const pL = nL * stepL;
  const purlinTopL = surfL(pL) - shell - tvL;
  const baseL = purlinTopL - mD - nL * pitchL;
  const eL = surfL(El);

  const tieYs = [2700, 4900, 6900];
  const colId = (row: string, i: number) => `HAS-${row}${i + 1}`;
  const colsInRow = (row: string) => Xs.map((_, i) => colId(row, i));
  const colsInLine = (i: number) => rows.map((row) => colId(row, i));
  const sideName = (sx: number, sz: number) =>
    T(`${sz > 0 ? '南' : '北'}${sx > 0 ? '東' : '西'}隅`, `${sz > 0 ? 'south' : 'north'}-${sx > 0 ? 'east' : 'west'} corner`);

  // ===== 1 基壇 =====
  b.group('kidan', T('基壇', 'Platform'));
  const pm = V('platformMargin'), ph = V('platformHeight');
  b.box('KID-1', 'kidan', [0, -ph / 2, 0], [2 * (X + pm), ph, 2 * (Z + pm)], { removeDir: [0, -1, 0], tag: T('基壇', 'platform') });

  // ===== 2 礎石 =====
  b.group('soseki', T('礎石', 'Base stones'));
  const ss = V('baseStoneSize'), sd = V('baseStoneDepth');
  rows.forEach((row, ri) =>
    Xs.forEach((x, i) =>
      b.box(`SOS-${row}${i + 1}`, 'soseki', [x, colBot - sd / 2, Zs[ri]], [ss, sd, ss], {
        removeDir: UP,
        tag: T(`${rowName[row].ja}・西から${i + 1}番目`, `${rowName[row].en}, ${i + 1} from west`),
      }),
    ),
  );

  // ===== 3 柱 =====
  b.group('hashira', T('柱（18本）', 'Pillars (18)'));
  rows.forEach((row, ri) =>
    Xs.forEach((x, i) =>
      b.cyl(colId(row, i), 'hashira', [x, (colBot + colTop) / 2, Zs[ri]], colDb, colTop - colBot, colDt, {
        removeDir: UP,
        tag: T(`${rowName[row].ja}・西から${i + 1}番目`, `${rowName[row].en}, ${i + 1} from west`),
      }),
    ),
  );

  // ===== 4 貫 =====
  tieYs.forEach((ty, k) => {
    b.group(`nuki-x-${k + 1}`, T(`貫 第${k + 1}段（桁行）`, `Tie beams tier ${k + 1} (along front)`));
    rows.forEach((row, ri) =>
      b.box(`NUK-X${k + 1}-${row}`, 'nuki', [0, ty + mD / 2, Zs[ri]], [2 * (X + 600), mD, mW], {
        removeDir: [1, 0, 0],
        outward: [0, 0, Zs[ri] === 0 ? 0 : Math.sign(Zs[ri])],
        throughHoles: colsInRow(row),
        tag: T(`${rowName[row].ja}・第${k + 1}段`, `${rowName[row].en}, tier ${k + 1}`),
      }),
    );
    b.group(`nuki-z-${k + 1}`, T(`貫 第${k + 1}段（梁行）`, `Tie beams tier ${k + 1} (front to back)`));
    Xs.forEach((x, i) =>
      b.box(`NUK-Z${k + 1}-${i + 1}`, 'nuki', [x, ty - 400 + mD / 2, 0], [mW, mD, 2 * (Z + 600)], {
        removeDir: [0, 0, 1],
        outward: [Math.sign(x), 0, 0],
        throughHoles: colsInLine(i),
        tag: T(`西から${i + 1}通り・第${k + 1}段`, `line ${i + 1} from west, tier ${k + 1}`),
      }),
    );
  });

  // ===== 組物（下重・上重共通） =====
  type Arm = { col: string; x: number; z: number; n: V3; label: L };
  const arms: Arm[] = [];
  Xs.forEach((x, i) => {
    arms.push({ col: colId('S', i), x, z: Z, n: [0, 0, 1], label: T(`南面・西から${i + 1}番目の柱`, `south face, pillar ${i + 1}`) });
    arms.push({ col: colId('N', i), x, z: -Z, n: [0, 0, -1], label: T(`北面・西から${i + 1}番目の柱`, `north face, pillar ${i + 1}`) });
  });
  rows.forEach((row, ri) => {
    arms.push({ col: colId(row, nx), x: X, z: Zs[ri], n: [1, 0, 0], label: T(`東面・${rowName[row].ja}の柱`, `east face, ${rowName[row].en} pillar`) });
    arms.push({ col: colId(row, 0), x: -X, z: Zs[ri], n: [-1, 0, 0], label: T(`西面・${rowName[row].ja}の柱`, `west face, ${rowName[row].en} pillar`) });
  });

  /** 各段の先端位置：1 段目は柱面＋巻斗半分、最上段が軒桁の位置、その間は等間隔 */
  const tipD = (i: number, n: number, step: number) => {
    const d0 = r + mk / 2, dn = n * step;
    return n === 1 ? dn : d0 + ((dn - d0) * i) / (n - 1);
  };
  const bracketSet = (lv: 'L' | 'U', base: number, n: number, step: number, pitch: number) => {
    const lvName = lv === 'L' ? T('下重', 'lower') : T('上重', 'upper');
    for (let i = 0; i < n; i++) {
      const y0 = base + i * pitch;
      const yc = y0 + mD / 2;
      b.group(`toh-${lv}-${i + 1}`, T(`${lvName.ja} 通肘木 ${i + 1}段`, `${lvName.en} through-arms tier ${i + 1}`));
      for (const sz of [1, -1]) {
        b.box(`TOH-${lv}${i + 1}-${sz > 0 ? 'S' : 'N'}`, 'toorihijiki', [0, yc, sz * Z], [2 * (X + mW / 2), mD, mW], {
          removeDir: [1, 0, 0],
          outward: [0, 0, sz],
          throughHoles: colsInRow(sz > 0 ? 'S' : 'N'),
          tag: T(`${lvName.ja}・${sz > 0 ? '南' : '北'}面・${i + 1}段`, `${lvName.en}, ${sz > 0 ? 'south' : 'north'} face, tier ${i + 1}`),
        });
      }
      for (const sx of [1, -1]) {
        b.box(`TOH-${lv}${i + 1}-${sx > 0 ? 'E' : 'W'}`, 'toorihijiki', [sx * X, yc, 0], [mW, mD, 2 * (Z + mW / 2)], {
          removeDir: [0, 0, 1],
          outward: [sx, 0, 0],
          throughHoles: rows.map((row) => colId(row, sx > 0 ? nx : 0)),
          tag: T(`${lvName.ja}・${sx > 0 ? '東' : '西'}面・${i + 1}段`, `${lvName.en}, ${sx > 0 ? 'east' : 'west'} face, tier ${i + 1}`),
        });
      }
      b.group(`sas-${lv}-${i + 1}`, T(`${lvName.ja} 挿肘木 ${i + 1}段`, `${lvName.en} inserted arms tier ${i + 1}`));
      const d1 = mW / 2, d2 = tipD(i, n, step) + mk / 2;
      const dm = (d1 + d2) / 2, L = d2 - d1;
      arms.forEach((a, k) => {
        const c: V3 = [a.x + a.n[0] * dm, yc, a.z + a.n[2] * dm];
        const size: V3 = a.n[0] !== 0 ? [L, mD, mW] : [mW, mD, L];
        b.box(`SAS-${lv}${i + 1}-${String(k + 1).padStart(2, '0')}`, 'sashihijiki', c, size, {
          removeDir: a.n,
          outward: a.n,
          tag: T(`${lvName.ja}・${a.label.ja}・${i + 1}段`, `${lvName.en}, ${a.label.en}, tier ${i + 1}`),
        });
      });
      b.group(`mak-${lv}-${i + 1}`, T(`${lvName.ja} 巻斗 ${i + 1}段`, `${lvName.en} bearing blocks tier ${i + 1}`));
      const hB = pitch - mD;
      arms.forEach((a, k) => {
        const d = tipD(i, n, step);
        b.box(`MAK-${lv}${i + 1}-${String(k + 1).padStart(2, '0')}`, 'makito', [a.x + a.n[0] * d, y0 + mD + hB / 2, a.z + a.n[2] * d], [mk, hB, mk], {
          removeDir: UP,
          outward: a.n,
          tag: T(`${lvName.ja}・${a.label.ja}・${i + 1}段先端`, `${lvName.en}, ${a.label.en}, tip of tier ${i + 1}`),
        });
      });
    }
  };

  const purlinRing = (lv: 'L' | 'U', d: number, top: number, type: TypeKey, prefix: string, label: L, ext: number, outward = false) => {
    b.group(`${prefix}-${lv}-x`, T(`${label.ja}（桁行）`, `${label.en} (along front)`));
    for (const sz of [1, -1])
      b.box(`${prefix}-${lv}-${sz > 0 ? 'S' : 'N'}`, type, [0, top - mD / 2, sz * (Z + d)], [2 * (X + d + ext), mD, mW], {
        removeDir: outward ? [0, 0, sz] : UP,
        outward: [0, 0, sz],
        tag: T(`${sz > 0 ? '南' : '北'}面`, `${sz > 0 ? 'south' : 'north'} side`),
      });
    b.group(`${prefix}-${lv}-z`, T(`${label.ja}（梁行）`, `${label.en} (front to back)`));
    for (const sx of [1, -1])
      b.box(`${prefix}-${lv}-${sx > 0 ? 'E' : 'W'}`, type, [sx * (X + d), top - mD / 2, 0], [mW, mD, 2 * (Z + d + ext)], {
        removeDir: outward ? [sx, 0, 0] : UP,
        outward: [sx, 0, 0],
        tag: T(`${sx > 0 ? '東' : '西'}面`, `${sx > 0 ? 'east' : 'west'} side`),
      });
  };

  /** 垂木・扇垂木・隅木・鼻隠板（surf はその点の屋根上面高さ、dIn/dOut は柱真からの範囲） */
  const eaves = (
    lv: 'L' | 'U',
    surf: (x: number, z: number) => number,
    E: number,
    long: { from: (x: number, sz: number) => V3; to: (x: number, sz: number) => V3 } ,
    short: { from: (z: number, sx: number) => V3; to: (z: number, sx: number) => V3 },
    hip: (sx: number, sz: number) => [V3, V3],
  ) => {
    const lvName = lv === 'L' ? T('下重', 'lower') : T('上重', 'upper');
    const top = (x: number, z: number): V3 => [x, surf(x, z) - shell, z];
    b.group(`smg-${lv}`, T(`${lvName.ja} 隅木`, `${lvName.en} hip rafters`));
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const [p1, p2] = hip(sx, sz);
      b.beamTop(`SMG-${lv}-${sz > 0 ? 'S' : 'N'}${sx > 0 ? 'E' : 'W'}`, 'sumigi', top(p1[0], p1[2]), top(p2[0], p2[2]), 300, 450, {
        removeDir: UP,
        outward: norm([sx, 0, sz]),
        tag: T(`${lvName.ja}・${sideName(sx, sz).ja}`, `${lvName.en}, ${sideName(sx, sz).en}`),
      });
    }
    b.group(`tar-${lv}`, T(`${lvName.ja} 垂木・扇垂木`, `${lvName.en} rafters and fan rafters`));
    const xLim = Math.floor((X - 300) / rSp);
    for (const sz of [1, -1]) for (let k = -xLim; k <= xLim; k++) {
      const x = k * rSp;
      const a = long.from(x, sz), c = long.to(x, sz);
      b.beamTop(`TAR-${lv}-${sz > 0 ? 'S' : 'N'}${String(k + xLim + 1).padStart(2, '0')}`, 'taruki', top(a[0], a[2]), top(c[0], c[2]), rW, rD, {
        removeDir: UP,
        outward: [0, 0, sz],
        tag: T(`${lvName.ja}・${sz > 0 ? '南' : '北'}面・x=${(x / 1000).toFixed(1)} m`, `${lvName.en}, ${sz > 0 ? 'south' : 'north'} slope, x=${(x / 1000).toFixed(1)} m`),
      });
    }
    const zLim = Math.floor((Z - 300) / rSp);
    for (const sx of [1, -1]) for (let k = -zLim; k <= zLim; k++) {
      const z = k * rSp;
      const a = short.from(z, sx), c = short.to(z, sx);
      b.beamTop(`TAR-${lv}-${sx > 0 ? 'E' : 'W'}${String(k + zLim + 1).padStart(2, '0')}`, 'taruki', top(a[0], a[2]), top(c[0], c[2]), rW, rD, {
        removeDir: UP,
        outward: [sx, 0, 0],
        tag: T(`${lvName.ja}・${sx > 0 ? '東' : '西'}面・z=${(z / 1000).toFixed(1)} m`, `${lvName.en}, ${sx > 0 ? 'east' : 'west'} slope, z=${(z / 1000).toFixed(1)} m`),
      });
    }
    const nf = V('fanRafters');
    const angles = Array.from({ length: nf + 1 }, (_, k) => ((k + 1) * Math.PI) / 2 / (nf + 2)).filter((t) => Math.abs(t - Math.PI / 4) > 1e-3);
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      angles.slice(0, nf).forEach((t, k) => {
        const dir: V3 = [sx * Math.cos(t), 0, sz * Math.sin(t)];
        const t0 = 1800, tE = E / Math.max(Math.cos(t), Math.sin(t));
        const p0: V3 = [sx * X + dir[0] * t0, 0, sz * Z + dir[2] * t0];
        const p1: V3 = [sx * X + dir[0] * tE, 0, sz * Z + dir[2] * tE];
        b.beamTop(`OGD-${lv}-${sz > 0 ? 'S' : 'N'}${sx > 0 ? 'E' : 'W'}${k + 1}`, 'ogidaruki', top(p0[0], p0[2]), top(p1[0], p1[2]), rW, rD, {
          removeDir: UP,
          outward: norm(dir),
          tag: T(`${lvName.ja}・${sideName(sx, sz).ja}・${k + 1}本目`, `${lvName.en}, ${sideName(sx, sz).en}, no. ${k + 1}`),
        });
      });
    }
    b.group(`hnk-${lv}`, T(`${lvName.ja} 鼻隠板`, `${lvName.en} fascia boards`));
    const off = E + 20; // 垂木木口に 10 mm 掛かる
    const yF = surf(X + E, 0) - shell - 230;
    for (const sz of [1, -1])
      b.box(`HNK-${lv}-${sz > 0 ? 'S' : 'N'}`, 'hanakakushi', [0, yF, sz * (Z + off)], [2 * (X + off + 40), 460, 60], {
        removeDir: [0, 0, sz],
        outward: [0, 0, sz],
        tag: T(`${lvName.ja}・${sz > 0 ? '南' : '北'}面`, `${lvName.en}, ${sz > 0 ? 'south' : 'north'} side`),
      });
    for (const sx of [1, -1])
      b.box(`HNK-${lv}-${sx > 0 ? 'E' : 'W'}`, 'hanakakushi', [sx * (X + off), yF, 0], [60, 460, 2 * (Z + off + 40)], {
        removeDir: [sx, 0, 0],
        outward: [sx, 0, 0],
        tag: T(`${lvName.ja}・${sx > 0 ? '東' : '西'}面`, `${lvName.en}, ${sx > 0 ? 'east' : 'west'} side`),
      });
  };

  // ===== 下重 =====
  b.lv = 'kaju';
  bracketSet('L', baseL, nL, stepL, pitchL);
  purlinRing('L', pL, purlinTopL, 'gangyo', 'GAN', T('下重 軒桁', 'Lower eave purlin'), 300);
  purlinRing('L', 590, surfL(590) - shell - tvL, 'ukegeta', 'UKE', T('腰屋根受桁', 'Lower-roof head runner'), mW / 2, true);
  const sL = (x: number, z: number) => surfL(dOf(x, z));
  eaves(
    'L', sL, El,
    { from: (x, sz) => [x, 0, sz * (Z + 650)], to: (x, sz) => [x, 0, sz * (Z + El)] },
    { from: (z, sx) => [sx * (X + 650), 0, z], to: (z, sx) => [sx * (X + El), 0, z] },
    (sx, sz) => [[sx * (X + 650), 0, sz * (Z + 650)], [sx * (X + El), 0, sz * (Z + El)]],
  );
  b.group('yane-L', T('下重 屋根面', 'Lower roof surfaces'));
  const ext: V3 = [0, -shell, 0];
  const lowerShell = (id: string, pts: V3[], o: V3, tag: L) => b.prism(id, 'yane', pts, ext, { removeDir: UP, outward: o, tag });
  const di = 620; // 屋根板の内端（柱面から 120 mm 離す）
  const wI = surfL(di);
  lowerShell('YAN-L-S', [[-(X + di), wI, Z + di], [-(X + El), eL, Z + El], [X + El, eL, Z + El], [X + di, wI, Z + di]], [0, 0, 1], T('下重・南面', 'lower, south'));
  lowerShell('YAN-L-N', [[X + di, wI, -(Z + di)], [X + El, eL, -(Z + El)], [-(X + El), eL, -(Z + El)], [-(X + di), wI, -(Z + di)]], [0, 0, -1], T('下重・北面', 'lower, north'));
  lowerShell('YAN-L-E', [[X + di, wI, Z + di], [X + El, eL, Z + El], [X + El, eL, -(Z + El)], [X + di, wI, -(Z + di)]], [1, 0, 0], T('下重・東面', 'lower, east'));
  lowerShell('YAN-L-W', [[-(X + di), wI, -(Z + di)], [-(X + El), eL, -(Z + El)], [-(X + El), eL, Z + El], [-(X + di), wI, Z + di]], [-1, 0, 0], T('下重・西面', 'lower, west'));
  b.group('kdm-L', T('下重 隅棟', 'Lower hip ridges'));
  for (const sx of [1, -1]) for (const sz of [1, -1])
    b.beamTop(`KDM-L-${sz > 0 ? 'S' : 'N'}${sx > 0 ? 'E' : 'W'}`, 'kudarimune', [sx * (X + di), wI + 280, sz * (Z + di)], [sx * (X + El), eL + 280, sz * (Z + El)], 320, 320, {
      removeDir: UP,
      outward: norm([sx, 0, sz]),
      tag: T(`下重・${sideName(sx, sz).ja}`, `lower, ${sideName(sx, sz).en}`),
    });

  // ===== 上重組物 =====
  b.lv = 'joju';
  bracketSet('U', baseU, nU, stepU, pitchU);
  purlinRing('U', pU, purlinTopU, 'gangyo', 'GAN', T('上重 軒桁', 'Upper eave purlin'), 300);

  // ===== 小屋組 =====
  b.lv = null;
  const seatU = (x: number, z: number) => surfU(x, z) - shell - tvU;
  const kH = 650, kW = 500;
  const kTop = colTop + kH;
  b.group('dkr', T('大虹梁', 'Great rainbow beams'));
  Xs.forEach((x, i) =>
    b.box(`DKR-${i + 1}`, 'daikoryo', [x, colTop + kH / 2, 0], [kW, kH, 2 * (Z + r)], {
      removeDir: UP,
      outward: [Math.sign(x) || 0, 0, 0],
      tag: T(`西から${i + 1}通り`, `line ${i + 1} from west`),
    }),
  );
  const gwTop = seatU(0, Z);
  b.group('hrz', T('側桁束', 'Side-purlin struts'));
  Xs.forEach((x, i) => {
    for (const sz of [1, -1]) {
      const h = gwTop - mD - kTop;
      b.box(`HRZ-${i + 1}${sz > 0 ? 'S' : 'N'}`, 'hirazuka', [x, kTop + h / 2, sz * Z], [300, h, 300], {
        removeDir: UP,
        tag: T(`西から${i + 1}通り・${sz > 0 ? '南' : '北'}`, `line ${i + 1}, ${sz > 0 ? 'south' : 'north'}`),
      });
    }
  });
  b.group('gwg-x', T('側桁（桁行）', 'Side purlins (along front)'));
  for (const sz of [1, -1])
    b.box(`GWG-${sz > 0 ? 'S' : 'N'}`, 'gawageta', [0, gwTop - mD / 2, sz * Z], [2 * (X + mW / 2), mD, mW], {
      removeDir: UP, outward: [0, 0, sz], tag: T(`${sz > 0 ? '南' : '北'}側`, `${sz > 0 ? 'south' : 'north'} side`),
    });
  b.group('gwg-z', T('側桁（梁行）', 'Side purlins (front to back)'));
  for (const sx of [1, -1])
    b.box(`GWG-${sx > 0 ? 'E' : 'W'}`, 'gawageta', [sx * X, gwTop - mD / 2, 0], [mW, mD, 2 * (Z + mW / 2)], {
      removeDir: UP, outward: [sx, 0, 0], tag: T(`${sx > 0 ? '東' : '西'}側`, `${sx > 0 ? 'east' : 'west'} side`),
    });
  const zm = Z / 2;
  const moyaTop = seatU(0, zm);
  const mnH = 450, mnW = 300;
  const munaTop = yr - shell - tvU;
  b.group('tsuka', T('大瓶束・棟束', 'Bottle struts and ridge struts'));
  Xs.forEach((x, i) => {
    const end = i === 0 || i === nx;
    const foot = kTop;
    const xs = end ? Math.sign(x) * (Xg - 150 - 160) : x; // 妻側は妻壁の内側に寄せる
    for (const sz of [1, -1]) {
      const h = moyaTop - mD - foot;
      b.box(`HSZ-${i + 1}${sz > 0 ? 'S' : 'N'}`, 'heishizuka', [xs, foot + h / 2, sz * zm], [320, h, 320], {
        removeDir: UP,
        tag: T(`西から${i + 1}通り・${sz > 0 ? '南' : '北'}`, `line ${i + 1}, ${sz > 0 ? 'south' : 'north'}`),
      });
    }
    const h = munaTop - mnH - foot;
    b.box(`MNZ-${i + 1}`, 'munazuka', [xs, foot + h / 2, 0], [320, h, 320], {
      removeDir: UP,
      tag: T(`西から${i + 1}通り`, `line ${i + 1} from west`),
    });
  });
  const purlinEnd = Xg - 150;
  b.group('moya', T('母屋桁', 'Intermediate purlins'));
  for (const sz of [1, -1])
    b.box(`MOY-${sz > 0 ? 'S' : 'N'}`, 'moya', [0, moyaTop - mD / 2, sz * zm], [2 * purlinEnd, mD, mW], {
      removeDir: UP, outward: [0, 0, sz], tag: T(`${sz > 0 ? '南' : '北'}側`, `${sz > 0 ? 'south' : 'north'} side`),
    });
  b.group('munagi', T('棟木', 'Ridge beam'));
  b.box('MNG-1', 'munagi', [0, munaTop - mnH / 2, 0], [2 * purlinEnd, mnH, mnW], { removeDir: UP, outward: [0, 0, 0], tag: T('棟', 'ridge') });

  // ===== 上重の軒・屋根 =====
  b.lv = 'yane';
  eaves(
    'U', surfU, Eu,
    { from: (x, sz) => [x, 0, sz * 150], to: (x, sz) => [x, 0, sz * Ze] },
    { from: (z, sx) => [sx * Xg, 0, z], to: (z, sx) => [sx * Xe, 0, z] },
    (sx, sz) => [[sx * Xg, 0, sz * Zg], [sx * Xe, 0, sz * Ze]],
  );
  b.group('tsuma', T('妻', 'Gables'));
  for (const sx of [1, -1])
    b.prism(`TSM-${sx > 0 ? 'E' : 'W'}`, 'tsuma',
      sx > 0 ? [[Xg, yg, Zg], [Xg, yg, -Zg], [Xg, yr, 0]] : [[-Xg, yg, -Zg], [-Xg, yg, Zg], [-Xg, yr, 0]],
      [-sx * 150, 0, 0],
      { removeDir: UP, outward: [sx, 0, 0], tag: T(`${sx > 0 ? '東' : '西'}妻`, `${sx > 0 ? 'east' : 'west'} gable`) },
    );
  b.group('yane-U', T('上重 屋根面', 'Upper roof surfaces'));
  b.prism('YAN-U-S', 'yane', [[-Xe, ye, Ze], [Xe, ye, Ze], [Xg, yg, Zg], [Xg, yr, 0], [-Xg, yr, 0], [-Xg, yg, Zg]], ext, {
    removeDir: UP, outward: [0, 0, 1], tag: T('上重・南面（平）', 'upper, south slope'),
  });
  b.prism('YAN-U-N', 'yane', [[Xe, ye, -Ze], [-Xe, ye, -Ze], [-Xg, yg, -Zg], [-Xg, yr, 0], [Xg, yr, 0], [Xg, yg, -Zg]], ext, {
    removeDir: UP, outward: [0, 0, -1], tag: T('上重・北面（平）', 'upper, north slope'),
  });
  b.prism('YAN-U-E', 'yane', [[Xe, ye, Ze], [Xe, ye, -Ze], [Xg, yg, -Zg], [Xg, yg, Zg]], ext, {
    removeDir: [1, 0, 0], outward: [1, 0, 0], tag: T('上重・東面（錣）', 'upper, east hip'),
  });
  b.prism('YAN-U-W', 'yane', [[-Xe, ye, -Ze], [-Xe, ye, Ze], [-Xg, yg, Zg], [-Xg, yg, -Zg]], ext, {
    removeDir: [-1, 0, 0], outward: [-1, 0, 0], tag: T('上重・西面（錣）', 'upper, west hip'),
  });
  b.group('mune-U', T('大棟・隅棟', 'Main and hip ridges'));
  b.box('OMN-1', 'omune', [0, (yr - 150 + H) / 2, 0], [2 * Xg + 300, H - (yr - 150), 800], { removeDir: UP, outward: [0, 0, 0], tag: T('大棟', 'main ridge') });
  for (const sx of [1, -1]) for (const sz of [1, -1])
    b.beamTop(`KDM-U-${sz > 0 ? 'S' : 'N'}${sx > 0 ? 'E' : 'W'}`, 'kudarimune', [sx * (Xg + 400), yg - 400 * ku + 380, sz * (Zg + 400)], [sx * Xe, ye + 380, sz * Ze], 420, 420, {
      removeDir: UP,
      outward: norm([sx, 0, sz]),
      tag: T(`上重・${sideName(sx, sz).ja}`, `upper, ${sideName(sx, sz).en}`),
    });

  const model: Model = {
    parts: b.parts,
    byId: new Map(b.parts.map((p) => [p.id, p])),
    groups: b.groups,
    connections: [],
    conn: new Map(),
    dims: {
      X, Z, bayX, bayZ, nx, nz, colBot, colTop, H, yr, ye, Xe, Ze, Xg, Zg, yg, ku, kl, El, Eu, eL, wallH,
      baseU, baseL, purlinTopU, purlinTopL, pU, pL, colDb, colDt, platformMargin: pm, platformHeight: ph,
    },
  };
  return model;
}

// ===== 仕口（接合）規則：重なりを許す部材種別の組 =====
const RULES: Array<[TypeKey[], TypeKey[], JointKey]> = [
  [['hashira'], ['soseki'], 'seated'],
  [['soseki'], ['kidan'], 'embedded'],
  [['nuki', 'toorihijiki'], ['hashira'], 'through'],
  [['nuki'], ['nuki'], 'halved'],
  [['toorihijiki'], ['toorihijiki'], 'halved'],
  [['sashihijiki'], ['hashira'], 'mortise'],
  [['makito'], ['sashihijiki', 'gangyo'], 'seated'],
  [['gangyo'], ['gangyo'], 'halved'],
  [['ukegeta'], ['ukegeta'], 'halved'],
  [['gawageta'], ['gawageta'], 'halved'],
  [['daikoryo'], ['hashira'], 'seated'],
  [['ukegeta'], ['hashira'], 'mortise'],
  [['hirazuka', 'heishizuka', 'munazuka'], ['daikoryo', 'gawageta', 'moya', 'munagi'], 'seated'],
  [['tsuma'], ['heishizuka', 'munazuka'], 'butt'],
  [['moya', 'munagi'], ['tsuma'], 'bearing'],
  [['taruki', 'ogidaruki', 'sumigi'], ['gangyo', 'ukegeta', 'gawageta', 'moya', 'munagi', 'hanakakushi', 'sumigi'], 'bearing'],
  [['hanakakushi'], ['hanakakushi'], 'halved'],
  [['yane'], ['taruki', 'ogidaruki', 'sumigi', 'hanakakushi', 'yane', 'tsuma', 'munagi'], 'bearing'],
  [['omune', 'kudarimune'], ['yane', 'omune', 'kudarimune', 'tsuma'], 'seated'],
  [['tsuma'], ['munagi', 'moya', 'gawageta', 'sumigi', 'taruki'], 'bearing'],
];

export function jointFor(a: TypeKey, b: TypeKey): JointKey | null {
  for (const [A, B, j] of RULES) {
    if ((A.includes(a) && B.includes(b)) || (A.includes(b) && B.includes(a))) return j;
  }
  return null;
}

export function addConnection(m: Model, c: Connection) {
  m.connections.push(c);
  for (const [x, y] of [[c.a, c.b], [c.b, c.a]]) {
    if (!m.conn.has(x)) m.conn.set(x, new Map());
    m.conn.get(x)!.set(y, c.joint);
  }
}

export const PARAM_TABLE = PARAMS;
