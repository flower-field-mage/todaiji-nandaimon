// 検証スクリプト：node scripts/validate.mjs で実行（esbuild で束ねてから走らせる）
import fs from 'node:fs';
import path from 'node:path';
import { buildModel, jointFor } from '../src/engine/generate';
import { analyze } from '../src/engine/collision';
import { tracePath } from '../src/engine/loadpath';
import { toCSV, toJSON, toHierarchy, toSources } from '../src/engine/exportData';
import { obbFrom, IDQ } from '../src/engine/math';
import { formatLen } from '../src/units';
import { PARAMS } from '../src/data/params';
import { TYPES } from '../src/data/catalog';

// GLTFExporter（バイナリ）が使う FileReader を Node 用に補う
(globalThis as any).FileReader = class {
  result: ArrayBuffer | string | null = null;
  onload: ((e: unknown) => void) | null = null;
  onloadend: ((e: unknown) => void) | null = null;
  readAsArrayBuffer(b: Blob) { b.arrayBuffer().then((r) => { this.result = r; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
  readAsDataURL(b: Blob) { b.arrayBuffer().then((r) => { this.result = `data:${b.type || 'application/octet-stream'};base64,${Buffer.from(r).toString('base64')}`; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
};

const out = process.argv[2] ?? 'docs';
const samples = path.join(out, 'samples');
fs.mkdirSync(samples, { recursive: true });
const R: Record<string, unknown> = {};
const checks: Array<{ name: string; pass: boolean; detail: string }> = [];
const check = (name: string, pass: boolean, detail: string) => { checks.push({ name, pass, detail }); console.log(pass ? 'PASS' : 'FAIL', name, '—', detail); };

// 1. 生成と解析
const m = buildModel();
const a = analyze(m);
const byType: Record<string, number> = {};
for (const p of m.parts) byType[p.type] = (byType[p.type] ?? 0) + 1;
const joints: Record<string, number> = {};
for (const c of m.connections) joints[c.joint] = (joints[c.joint] ?? 0) + 1;
R.counts = { parts: m.parts.length, groups: m.groups.length, connections: m.connections.length, byType, joints, ms: Math.round(a.ms), sweepSteps: a.sweepSteps, broadphasePairs: a.staticPairs };
check('柱18本・桁行五間・梁行二間', byType.hashira === 18 && PARAMS.baysX.value === 5 && PARAMS.baysZ.value === 2, `柱 ${byType.hashira} 本`);
const H = m.dims.H;
const top = Math.max(...m.parts.map((p) => p.obb.c[1] + Math.abs(p.obb.ax[0][1]) * p.obb.h[0] + Math.abs(p.obb.ax[1][1]) * p.obb.h[1] + Math.abs(p.obb.ax[2][1]) * p.obb.h[2]));
check('総高 25.46 m（基壇上面から大棟頂部）', Math.abs(top - 25460) < 1, `最高点 ${top.toFixed(1)} mm`);
const col = m.parts.find((p) => p.type === 'hashira')!;
check('柱長 19.058 m', Math.abs(col.size[1] - 19058) < 0.5, `${col.size[1]} mm`);
check('上重・下重の挿肘木は各6段', m.groups.filter((g) => g.key.startsWith('sas-U')).length === 6 && m.groups.filter((g) => g.key.startsWith('sas-L')).length === 6, '');
check('静的な重なり：仕口規則外 0 件', a.issues.filter((i) => i.kind === 'static').length === 0, `${a.issues.filter((i) => i.kind === 'static').length} 件`);
check('分解経路の干渉 0 件', a.issues.filter((i) => i.kind === 'sweep').length === 0, `${a.issues.filter((i) => i.kind === 'sweep').length} 件`);
const lonely = m.parts.filter((p) => !m.conn.get(p.id)?.size);
check('接合のない浮いた部材 0 件', lonely.length === 0, `${lonely.length} 件`);
// 組立時に支持があるか：基壇以外は、先に（または同じ工程で）組まれた部材と接していること
const unsupported = m.parts.filter((p) => p.type !== 'kidan' && ![...(m.conn.get(p.id)?.keys() ?? [])].some((q) => m.byId.get(q)!.group <= p.group));
check('組立順で支持を失う部材 0 件', unsupported.length === 0, `${unsupported.length} 件 ${unsupported.slice(0, 5).map((p) => p.id).join(' ')}`);
const noGround = m.parts.filter((p) => { const t = tracePath(m, p.id); return m.byId.get(t[t.length - 1])!.type !== 'kidan'; });
check('全部材から基壇まで荷重経路がたどれる', noGround.length === 0, `たどれない部材 ${noGround.length} 件 ${noGround.slice(0, 5).map((p) => p.id).join(' ')}`);
const graded = m.parts.every((p) => 'ABCD'.includes(p.grade) && 'ABCD'.includes(p.existence));
check('全部材に確度 A〜D', graded, '');
const named = Object.values(TYPES).every((t) => t.name.ja && t.name.en && t.func.ja && t.func.en && t.desc.ja && t.desc.en);
check('全種別に日本語・英語の名称と解説', named, '');
const removal = m.parts.every((p) => p.removeDist >= 1000 && Math.abs(Math.hypot(...p.removeDir) - 1) < 1e-6);
check('全部材に取り外し方向（単位ベクトル）と距離', removal, '');

// 2. 検査が実際に干渉を見つけるか（わざと壊した模型で確かめる）
{
  const w = buildModel();
  const maxG = w.groups.length;
  for (const p of w.parts) if (p.type === 'hashira') p.group = maxG; // 柱を最後に組む＝最初に抜く
  const r = analyze(w);
  const n = r.issues.filter((i) => w.byId.get(i.a)!.type === 'hashira').length;
  check('負例1：柱を先に抜くと貫・肘木・虹梁に当たる', n > 0, `${n} 件検出`);
}
{
  const w = buildModel();
  const p = w.byId.get('NUK-X1-S')!;
  p.removeDir = [0, 1, 0];
  const r = analyze(w);
  const n = r.issues.filter((i) => i.a === 'NUK-X1-S').length;
  check('負例2：貫を真上に抜くと柱に当たる', n > 0, `${n} 件検出`);
}
{
  const w = buildModel();
  const nuki = w.byId.get('NUK-X1-S')!;
  const fake = { ...w.byId.get('MOY-S')!, id: 'TEST-MOYA', pos: nuki.pos, obb: obbFrom(nuki.pos, IDQ, [2000, 300, 300]) };
  w.parts.push(fake); w.byId.set(fake.id, fake);
  const r = analyze(w);
  const n = r.issues.filter((i) => i.kind === 'static' && (i.a === 'TEST-MOYA' || i.b === 'TEST-MOYA')).length;
  check('負例3：規則にない重なり（母屋×貫）を検出', n > 0 && jointFor('moya', 'nuki') === null, `${n} 件検出`);
}

// 3. 単位換算
check('尺換算（1尺＝303.03 mm）', formatLen(303.03 * 18, 'shaku') === '18 尺' && formatLen(25460, 'm') === '25.460 m', `${formatLen(5455, 'shaku')} / ${formatLen(25460, 'm')}`);

// 4. 書き出し見本
fs.writeFileSync(path.join(samples, 'nandaimon_members.csv'), toCSV(m));
fs.writeFileSync(path.join(samples, 'nandaimon_model.json'), JSON.stringify(toJSON(m, { issues: a.issues.length, ms: a.ms }), null, 1));
fs.writeFileSync(path.join(samples, 'nandaimon_hierarchy.json'), JSON.stringify(toHierarchy(m), null, 1));
fs.writeFileSync(path.join(samples, 'nandaimon_sources.json'), JSON.stringify(toSources(), null, 1));
const csv = fs.readFileSync(path.join(samples, 'nandaimon_members.csv'), 'utf8');
check('CSV：BOM 付き UTF-8、行数＝部材数＋見出し', csv.charCodeAt(0) === 0xfeff && csv.trim().split('\r\n').length === m.parts.length + 1, `${csv.trim().split('\r\n').length} 行`);

const { buildGLB, buildPartsZip } = await import('../src/export');
const glb = new Uint8Array(await buildGLB());
fs.writeFileSync(path.join(samples, 'nandaimon.glb'), glb);
const magic = String.fromCharCode(...glb.slice(0, 4));
const jsonLen = new DataView(glb.buffer).getUint32(12, true);
const gj = JSON.parse(new TextDecoder().decode(glb.slice(20, 20 + jsonLen)));
check('GLB：glTF 2.0、部材ごとに 1 ノード', magic === 'glTF' && gj.nodes.filter((n: any) => n.mesh !== undefined).length === m.parts.length, `${(glb.length / 1e6).toFixed(2)} MB、メッシュノード ${gj.nodes.filter((n: any) => n.mesh !== undefined).length}`);
const zip = await buildPartsZip();
fs.writeFileSync(path.join(samples, 'nandaimon_parts.zip'), zip);
check('部材別 GLB の ZIP', zip[0] === 0x50 && zip[1] === 0x4b, `${(zip.length / 1e6).toFixed(2)} MB`);

R.checks = checks;
R.dims = m.dims;
fs.writeFileSync(path.join(out, 'validation.json'), JSON.stringify(R, null, 1));
const fails = checks.filter((c) => !c.pass).length;
console.log(`\n${checks.length - fails}/${checks.length} passed`);
process.exit(fails ? 1 : 0);
