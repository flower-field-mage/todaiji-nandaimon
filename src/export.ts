import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { model, getAnalysis } from './model';
import { toCSV, toJSON, toHierarchy, toSources, partRecord } from './engine/exportData';
import { MATERIALS } from './data/catalog';
import { partMatrix, prismGeometry, cylGeometry, MM } from './viewer/common';
import type { Part } from './engine/types';

export function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const json = (o: unknown) => JSON.stringify(o, null, 2);

export const exportCSV = () => download('nandaimon_members.csv', toCSV(model), 'text/csv;charset=utf-8');
export const exportJSON = () => download('nandaimon_model.json', json(toJSON(model, getAnalysis())), 'application/json');
export const exportTree = () => download('nandaimon_hierarchy.json', json(toHierarchy(model)), 'application/json');
export const exportSources = () => download('nandaimon_sources.json', json(toSources()), 'application/json');
export function exportPNG() {
  const c = document.querySelector('canvas');
  if (!c) return;
  c.toBlob((b) => b && download('nandaimon_view.png', b, 'image/png'));
}

const mats = new Map<string, THREE.MeshStandardMaterial>();
const matFor = (p: Part) => {
  let m = mats.get(p.material);
  if (!m) {
    const M = MATERIALS[p.material];
    m = new THREE.MeshStandardMaterial({ name: p.material, color: M.color, roughness: M.roughness });
    mats.set(p.material, m);
  }
  return m;
};
const box = new THREE.BoxGeometry(1, 1, 1);
let cyl: THREE.BufferGeometry | null = null;

function partMesh(p: Part, atOrigin = false) {
  const geo = p.shape === 'box' ? box : p.shape === 'cyl' ? (cyl ??= cylGeometry(p, 32)) : prismGeometry(p);
  const mesh = new THREE.Mesh(geo, matFor(p));
  mesh.name = p.id;
  if (p.shape === 'prism') mesh.position.set(p.pos[0] * MM, p.pos[1] * MM, p.pos[2] * MM);
  else partMatrix(p, [0, 0, 0]).decompose(mesh.position, mesh.quaternion, mesh.scale);
  if (atOrigin) mesh.position.set(0, 0, 0);
  const r = partRecord(model, p);
  mesh.userData = { ...r, connections: r.connections.map((c) => `${c.id}:${c.joint}`).join(' ') };
  return mesh;
}

async function glb(obj: THREE.Object3D): Promise<ArrayBuffer> {
  return (await new GLTFExporter().parseAsync(obj, { binary: true })) as ArrayBuffer;
}

export async function buildGLB(): Promise<ArrayBuffer> {
  const root = new THREE.Group();
  root.name = 'Todaiji_Nandaimon';
  const levels = new Map<string, THREE.Group>();
  for (const p of model.parts) {
    let g = levels.get(p.level);
    if (!g) { g = new THREE.Group(); g.name = p.level; levels.set(p.level, g); root.add(g); }
    g.add(partMesh(p));
  }
  root.userData = { units: 'm (source data in mm)', axes: 'x=east, y=up, z=south(front)' };
  return glb(root);
}
export async function exportGLB() {
  download('nandaimon.glb', await buildGLB(), 'model/gltf-binary');
}

export async function buildPartsZip(onProgress?: (k: number, n: number) => void): Promise<Uint8Array> {
  const files: Array<{ name: string; data: Uint8Array }> = [];
  const n = model.parts.length;
  for (let i = 0; i < n; i++) {
    const p = model.parts[i];
    files.push({ name: `parts/${p.id}.glb`, data: new Uint8Array(await glb(partMesh(p, true))) });
    if (i % 20 === 0) { onProgress?.(i, n); await new Promise((r) => setTimeout(r, 0)); }
  }
  files.push({ name: 'parts/index.csv', data: new TextEncoder().encode(toCSV(model)) });
  return zipStore(files);
}
export async function exportParts(onProgress?: (k: number, n: number) => void) {
  download('nandaimon_parts.zip', await buildPartsZip(onProgress), 'application/zip');
}

// ===== 無圧縮 ZIP =====
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();
function crc32(d: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
export function zipStore(files: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, name.length, true);
    chunks.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, name.length, true);
    c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + f.data.length;
  }
  const cs = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true); e.setUint32(16, off, true);
  const all = [...chunks, ...central, new Uint8Array(e.buffer)];
  const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
  let k = 0;
  for (const a of all) { out.set(a, k); k += a.length; }
  return out;
}
