import * as THREE from 'three';
import type { Part } from '../engine/types';
import { TYPES, SYSTEMS, MATERIALS } from '../data/catalog';
import type { ColorBy, Mode } from '../store';

export const GRADE_COLOR: Record<string, string> = { A: '#2e9e5b', B: '#2f6fd0', C: '#e08a1e', D: '#d0423b' };
export const SEL_COLOR = '#ffd21f';
export const HOVER_COLOR = '#fff2a8';
export const MM = 0.001;

const loadRamp = ['#9ec9e8', '#7fb3d9', '#6aa0c6', '#8f9fb0', '#c2a26a', '#d28b3f', '#c9622f', '#a83f2a', '#6e2a1e'];

export function partColor(p: Part, by: ColorBy, mode: Mode): string {
  if (mode === 'load') return loadRamp[Math.min(8, TYPES[p.type].loadRank)];
  if (by === 'grade') return GRADE_COLOR[p.grade];
  if (by === 'existence') return GRADE_COLOR[p.existence];
  if (by === 'system') return SYSTEMS[p.system].color;
  return MATERIALS[p.material].color;
}
export const LOAD_RAMP = loadRamp;

/** 凸多角形の上面と押出しベクトルから、pos を原点とする局所形状を作る */
export function prismGeometry(p: Part): THREE.BufferGeometry {
  const top = p.outline!;
  const e = p.extrude!;
  const o = p.pos;
  const T = top.map((v) => new THREE.Vector3(v[0] - o[0], v[1] - o[1], v[2] - o[2]).multiplyScalar(MM));
  const B = T.map((v) => v.clone().add(new THREE.Vector3(e[0], e[1], e[2]).multiplyScalar(MM)));
  const pos: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const n = T.length;
  // 上面の向き（押出しと逆向きが外側）
  const nrm = new THREE.Vector3().subVectors(T[1], T[0]).cross(new THREE.Vector3().subVectors(T[2], T[0]));
  const flip = nrm.dot(new THREE.Vector3(e[0], e[1], e[2])) > 0;
  for (let i = 1; i < n - 1; i++) {
    if (!flip) { tri(T[0], T[i], T[i + 1]); tri(B[0], B[i + 1], B[i]); }
    else { tri(T[0], T[i + 1], T[i]); tri(B[0], B[i], B[i + 1]); }
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (!flip) { tri(T[i], B[i], B[j]); tri(T[i], B[j], T[j]); }
    else { tri(T[i], B[j], B[i]); tri(T[i], T[j], B[j]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export function cylGeometry(p: Part, seg: number) {
  return new THREE.CylinderGeometry((p.size[2] / p.size[0]) * 0.5, 0.5, 1, seg, 1);
}

/** 部材の世界行列（m 単位）。off は mm の変位 */
export function partMatrix(p: Part, off: [number, number, number], out = new THREE.Matrix4()) {
  const q = new THREE.Quaternion(p.quat[0], p.quat[1], p.quat[2], p.quat[3]);
  const t = new THREE.Vector3((p.pos[0] + off[0]) * MM, (p.pos[1] + off[1]) * MM, (p.pos[2] + off[2]) * MM);
  const s =
    p.shape === 'box' ? new THREE.Vector3(p.size[0] * MM, p.size[1] * MM, p.size[2] * MM)
      : p.shape === 'cyl' ? new THREE.Vector3(p.size[0] * MM, p.size[1] * MM, p.size[0] * MM)
        : new THREE.Vector3(1, 1, 1);
  return out.compose(t, q, s);
}
