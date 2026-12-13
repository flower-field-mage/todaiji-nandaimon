import { facadeDetails, lanternLift } from './facade';
import { finishSurfaces } from './surfaces';
import * as T from 'three';
import type { useStore } from '../store';

export const PHOTO_ORDER = [
  '00_基壇', '01_礎石', '02_柱', '04_貫', '03_鉄帯', '05_挿肘木_下重', '06_斗_下重', '07_通肘木・桁_下重',
  '09_垂木_下重', '05_挿肘木_上重', '06_斗_上重', '07_通肘木・桁_上重', '08_虹梁・束', '09_垂木_上重',
  '10_野地・軒付', '11_瓦_下重', '11_瓦_上重', '12_棟・鬼瓦', '13_壁・連子・板壁', '14_扁額',
];
export const LIFT = [0, 0.15, 0.8, 2, 2.25, 3, 3.7, 4.3, 5.2, 7.8, 8.5, 9.1, 9.7, 10.4, 11.3, 6.6, 12.8, 13.8, 2.6, 6.1];
export type PhotoInfo = {
  key: string; name: string; jp: string; category: string; grade: string; src: string;
  joint: string; jointKeys: string[]; jointKind: string; evidence: string; pathStatus: string;
  center?: number[]; size?: number[]; count?: number; tileGroup?: string; face?: number; lane?: number; course?: number;
};
type Store = ReturnType<typeof useStore.getState>;
type Batch = T.BatchedMesh | T.InstancedMesh;
type Slot = {batch: Batch; index: number; base: T.Matrix4};
type Member = { info: PhotoInfo; box: T.Box3; off: T.Vector3; path: T.Vector3; spread: T.Vector3;
  order: number; stage: number; slots: Slot[]; visible: boolean };
export type TileGroup = {name: string; proto: string; count: number; offset: number; collection: string; jp: string; src: string};
type Tiles = {group: TileGroup; mesh: T.InstancedMesh; bases: Float32Array; info: PhotoInfo; stage: number; localSig: string; lift: T.Vector3; nearGeometry:T.BufferGeometry; addresses?:Int16Array};
export type Assembly = ReturnType<typeof buildAssembly>;

function infoFor(mesh: T.Object3D): {info: PhotoInfo; data: Record<string, any>} {
  let n: T.Object3D | null = mesh;
  while (n.parent && !n.userData.jp && !n.userData.component_id) n = n.parent;
  const u = n.userData;
  const jointKeys = [...new Set([u.joint_id, u.mate_joint_id, u.mate_joint_id_end, ...(Array.isArray(u.joint_ids) ? u.joint_ids : [])].filter(Boolean).map(String))];
  return { info: {
    key: String(u.component_id || n.name), name: u.original_name || n.name, jp: u.jp || n.name,
    category: u.category || '', grade: u.grade || 'D', src: u.src || '', joint: jointKeys[0] || '',
    jointKeys, jointKind: String(u.joint_kind || ''), evidence: String(u.joint_evidence || ''),
    pathStatus: u.path_status || 'illustrative',
  }, data: u };
}

function guessedPath(info: PhotoInfo, box: T.Box3, center: T.Vector3) {
  const size = box.getSize(new T.Vector3());
  if (info.category.startsWith('04_')) return size.x >= size.z ? new T.Vector3(Math.sign(center.x || 1) * (size.x + .2), 0, 0) : new T.Vector3(0, 0, Math.sign(center.z || 1) * (size.z + .2));
  if (info.category.startsWith('05_')) return new T.Vector3(center.x / 15, 0, center.z / 5.4).normalize().multiplyScalar(Math.max(size.x, size.z));
  return new T.Vector3(0, info.category.startsWith('02_') ? 4 : 2.4, 0);
}

const B2G = new T.Matrix4().makeRotationX(-Math.PI / 2);
const G2B = B2G.clone().invert();
const IDENTITY = new T.Vector3(1, 1, 1);
const ZERO = new T.Matrix4().makeScale(0, 0, 0);

export function buildAssembly(source: T.Group, table: {groups: TileGroup[]}, data: ArrayBuffer, shadows: boolean, addresses?: Int16Array, occupancy?:ArrayBuffer) {
  source.updateMatrixWorld(true);
  const root = new T.Group();
  const prototypes = new Map<string, T.Mesh>();
  const members = new Map<string, Member>();
  const common = new Map<string, T.Mesh[]>();
  const resources = new Set<T.Material>();
  const geometries = new Set<T.BufferGeometry>();
  const batches: Batch[] = [];
  const tileGroups: Tiles[] = [];
  const tileBounds=new T.Box3();
  let largestTileDiagonal=0;
  const byObject = new Map<T.Object3D, Member[]>();
  const tileByObject = new Map<T.Object3D, Tiles>();
  const tileByName = new Map<string, Tiles>();

  function makeMember(mesh: T.Mesh, batch: Batch, index: number) {
    const {info, data} = infoFor(mesh);
    const geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const box = geo.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
    let m = members.get(info.key);
    if (!m) {
      const c = box.getCenter(new T.Vector3());
      const a = data.withdraw_axis;
      const path = Array.isArray(a) && a.length === 3
        ? new T.Vector3(a[0], a[2], -a[1]).normalize().multiplyScalar(Number(data.withdraw_distance_m) || 1)
        : guessedPath(info, box, c);
      const stage = PHOTO_ORDER.indexOf(info.category);
      const spread = new T.Vector3(c.x * .07, 0, c.z * .10);
      if (/^0[5-7]_/.test(info.category)) spread.y += Math.max(0, c.y - (info.category.endsWith('下重') ? 8.5 : 13.8)) * .9;
      if (info.name === '地盤') spread.set(0, 0, 0);
      if (info.category.startsWith('10_') || info.category.startsWith('12_')) {
        spread.y += c.y < 16 ? -8 : 0;
      }
      m = {info, box, off: new T.Vector3(), path, spread, stage, order: Number(data.withdraw_order) || 0, slots: [], visible: true};
      members.set(info.key, m);
    } else m.box.union(box);
    m.slots.push({batch, index, base: mesh.matrixWorld.clone()});
    byObject.get(batch)![index] = m;
  }

  function attach(batch: Batch, material: T.Material) {
    root.add(batch); batches.push(batch); resources.add(material); byObject.set(batch, []);
    batch.castShadow = shadows; batch.receiveShadow = true; batch.frustumCulled = false;
  }

  const windowGeos=new Map<T.BufferGeometry,T.BufferGeometry>();
  source.traverse((obj) => {
    if (!(obj as T.Mesh).isMesh) return;
    const mesh = obj as T.Mesh;
    geometries.add(mesh.geometry);
    let n: T.Object3D | null = mesh;
    while (n && !(n.name.startsWith('原型_') || n.userData.prototype)) n = n.parent;
    if (n) { prototypes.set(n.userData.original_name || n.name, mesh); return; }
    const mat = mesh.material as T.Material;
    // Limit the shading to window bars, without darkening other uses of the
    // same wood. Clone only their shared geometry once, before batching.
    if (infoFor(mesh).info.name.startsWith('連子_南面')) {
      let shaded = windowGeos.get(mesh.geometry);
      if (!shaded) {
        shaded = mesh.geometry.clone();
        const c = shaded.getAttribute('color');
        if (c) for(let i=0;i<c.count;i++) c.setXYZ(i,c.getX(i)*.34,c.getY(i)*.31,c.getZ(i)*.29);
        windowGeos.set(mesh.geometry,shaded);
        geometries.add(shaded);
      }
      mesh.geometry=shaded;
    }
    const key = mat.uuid + '|' + mesh.geometry.uuid;
    const list = common.get(key);
    if (list) list.push(mesh); else common.set(key, [mesh]);
  });

  const unique = new Map<string, T.Mesh[]>();
  for (const meshes of common.values()) {
    const {material, geometry} = meshes[0];
    const mat = material as T.Material;
    if (meshes.length >= 5) {
      const batch = new T.InstancedMesh(geometry, mat, meshes.length);
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage); attach(batch, mat);
      meshes.forEach((mesh, i) => { batch.setMatrixAt(i, mesh.matrixWorld); makeMember(mesh, batch, i); });
    } else {
      const schema = Object.entries(geometry.attributes).map(([n,a]) => [n,a.itemSize,a.normalized,a.array.constructor.name].join('/')).sort().join('|');
      const k = [mat.uuid, geometry.index ? 1 : 0, schema].join('|');
      const list = unique.get(k);
      if (list) list.push(...meshes); else unique.set(k, [...meshes]);
    }
  }

  for (const meshes of unique.values()) {
    const mat = meshes[0].material as T.Material;
    const geos = new Set(meshes.map(m => m.geometry));
    let vertices = 0, indices = 0;
    for (const geo of geos) { vertices += geo.attributes.position.count; indices += geo.index?.count || 0; }
    const batch = new T.BatchedMesh(meshes.length, vertices, indices, mat);
    batch.perObjectFrustumCulled = true; batch.sortObjects = false;
    attach(batch, mat);
    const ids = new Map([...geos].map(geo => [geo, batch.addGeometry(geo)]));
    for (const mesh of meshes) {
      const i = batch.addInstance(ids.get(mesh.geometry)!);
      batch.setMatrixAt(i, mesh.matrixWorld); makeMember(mesh, batch, i);
    }
  }
  for (const m of members.values()) {
    m.info.size = m.box.getSize(new T.Vector3()).toArray();
    m.info.center = m.box.getCenter(new T.Vector3()).toArray();
  }

  const floats = new Float32Array(data), e = new T.Euler(), q = new T.Quaternion(), pos = new T.Vector3(), matrix = new T.Matrix4();
  for (const group of table.groups) {
    const p = prototypes.get(group.proto);
    if (!p || floats.length < (group.offset + group.count) * 6) throw new Error('Roof placement table: ' + group.name);
    if(!p.geometry.boundingBox) p.geometry.computeBoundingBox();
    largestTileDiagonal=Math.max(largestTileDiagonal,p.geometry.boundingBox!.getSize(new T.Vector3()).length());
    const mesh = new T.InstancedMesh(p.geometry, p.material, group.count);
    mesh.castShadow = shadows; mesh.receiveShadow = true; mesh.frustumCulled = false;
    resources.add(p.material as T.Material); root.add(mesh); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (let i = 0; i < group.count; i++) {
      const at = (group.offset + i) * 6;
      pos.fromArray(floats, at); q.setFromEuler(e.set(floats[at+3], floats[at+4], floats[at+5], 'ZYX'));
      matrix.compose(pos, q, IDENTITY).premultiply(B2G).multiply(G2B);
      mesh.setMatrixAt(i, matrix);
      tileBounds.expandByPoint(pos.setFromMatrixPosition(matrix));
    }
    const info: PhotoInfo = {key: group.name, jp: group.jp, name: group.name, grade: 'D', src: group.src, joint: '', jointKeys: [], jointKind: '', pathStatus:'illustrative', evidence:'', category:group.collection, tileGroup: group.name, count:group.count};
    const t = {group, mesh, info, bases: mesh.instanceMatrix.array.slice() as Float32Array, stage:PHOTO_ORDER.indexOf(group.collection), localSig:'', lift:new T.Vector3(), nearGeometry:p.geometry, addresses};
    tileGroups.push(t); tileByObject.set(mesh, t); tileByName.set(group.name, t);
  }
  let disposed=false;
  const finish=finishSurfaces(resources,occupancy);
  const extras=facadeDetails(shadows,finish.noise);
  root.add(extras.root);
  const materialSettings = new Map([...resources].map(m => [m, {opacity:m.opacity, transparent:m.transparent, depthWrite:m.depthWrite}]));
  const tileCenter=tileBounds.getCenter(new T.Vector3()), tileHalfSize=tileBounds.getSize(new T.Vector3()).multiplyScalar(.5);
  return {root, members, extras, finish, byObject, tileCenter, tileHalfSize, largestTileDiagonal, tileGroups, tileByObject, tileByName, batches, materialSettings, geometries,
    cleanup() {
      if (disposed) return;
      disposed=true;
      extras.dispose(); finish.noise.dispose(); finish.grid?.dispose();
      const textures = new Set<T.Texture>();
      for (const mat of resources) { for (const v of Object.values(mat)) if (v?.isTexture) textures.add(v); mat.dispose(); }
      for (const tex of textures) { tex.dispose(); tex.source?.data?.close?.(); }
      for (const batch of batches) batch.dispose();
      for (const g of tileGroups) g.mesh.dispose();
      for (const geo of geometries) geo.dispose();
    }
  };
}

function permits(info: PhotoInfo, s: Store) {
  if (s.hiddenLevels.has(info.category) || s.hidden.has(info.key)) return false;
  if (s.hideSpec && info.grade === 'D') return false;
  if (!s.isolate) return true;
  if (s.isolate.has(info.key) || s.isolate.has('category:' + info.category)) return true;
  return info.jointKeys.some(j => s.isolate!.has('joint:' + j));
}
function tileKey(group: string, index: number) { return '瓦:' + group + ':' + (index + 1); }

const trans = new T.Matrix4(), tileMatrix = new T.Matrix4(), transform = new T.Matrix4();
const clamp = T.MathUtils.clamp;
export function assembled(s: Store, total: number) {
  return s.source==='photo' && s.mode==='assembly' && s.T>=total && !s.isolate && !s.xray &&
    !s.hideSpec && !s.hidden.size && !s.hiddenLevels.size && !Object.values(s.sec).some(v=>v.on);
}

export function updateAssembly(a: Assembly, s: Store, total: number, planes: T.Plane[]) {
  const complete=assembled(s,total);
  a.finish.occlude.value=complete ? 1 : 0;
  a.extras.root.visible=complete && s.details && !s.measuring;
  let joint: string | undefined;
  if (s.isolate) for (const key of s.isolate) if (key.startsWith('joint:')) joint = key.slice(6);
  const jointOrders = joint ? [...new Set([...a.members.values()].filter(m => m.info.category !== '02_柱' && m.info.jointKeys.includes(joint!)).map(m => m.order))].sort((x,y) => x-y) : [];
  for (const m of a.members.values()) {
    let visible = permits(m.info, s);
    const k = m.stage;
    m.off.set(0,0,0);
    if (joint && m.info.category === '02_柱') {
      // The pierced shaft stays seated while its wedges and ties move.
    } else if (s.mode === 'assembly' && k >= 0) {
      let u = clamp(s.T / total * PHOTO_ORDER.length - k, 0, 1);
      if (joint) {
        const step = jointOrders.indexOf(m.order);
        u = clamp(s.T / total * jointOrders.length - (jointOrders.length - 1 - step), 0, 1);
      }
      if (u <= 0) visible = false;
      m.off.copy(m.path).multiplyScalar((1-u) ** 2);
    } else if (s.mode === 'explode') {
      if (joint) m.off.copy(m.path).multiplyScalar(s.explode);
      else { m.off.copy(m.spread); m.off.y += (LIFT[k] || 0) * 1.45; m.off.multiplyScalar(s.explode); }
    }
    m.visible = visible;
    const lamp=a.extras.root.visible && m.info.name.startsWith('南面提灯_');
    const post=lamp && m.info.name.endsWith('_柱');
    if(lamp && !post)m.off.y=lanternLift;
    trans.makeTranslation(m.off.x, m.off.y, m.off.z);
    if(post)trans.elements[5]=1+lanternLift/m.box.max.y;
    for (const {batch, base, index} of m.slots) {
      transform.multiplyMatrices(trans, base);
      if ((batch as T.BatchedMesh).isBatchedMesh) { (batch as T.BatchedMesh).setVisibleAt(index, visible); if (visible) batch.setMatrixAt(index, transform); }
      else batch.setMatrixAt(index, visible ? transform : ZERO);
    }
  }
  for (const batch of a.batches) if ((batch as T.InstancedMesh).isInstancedMesh) (batch as T.InstancedMesh).instanceMatrix.needsUpdate = true;
  for (const t of a.tileGroups) {
    const {mesh, info, group, stage} = t;
    const tilePrefix = '瓦:' + group.name + ':';
    const selected = [...s.isolate || []].filter(k => k.startsWith(tilePrefix));
    const hidden = [...s.hidden].filter(k => k.startsWith(tilePrefix));
    const courses=[...s.isolate || []].filter(k=>k.startsWith('course:'+info.category+':'));
    const layer = s.mode === 'assembly' ? clamp(s.T / total * PHOTO_ORDER.length - stage,0,1) : 1;
    mesh.visible = !s.hiddenLevels.has(info.category) && !s.hideSpec && layer > 0 && (!s.isolate || permits(info,s) || selected.length > 0 || courses.length>0);
    t.lift.set(0, s.mode === 'explode' ? (LIFT[stage] || 0)*1.45*s.explode : 3*(1-layer)**2, 0);
    mesh.position.copy(t.lift);
    const amt = s.mode === 'explode' ? s.explode : 0;
    const sig = [amt, selected.join('|'), hidden.join('|'),courses.join('|')].join('/');
    if (t.localSig === sig) continue;
    t.localSig = sig;
    const subset = new Set(selected), omit = new Set(hidden);
    for (let i=0; i<group.count; i++) {
      const id = (subset.size || omit.size) ? tileKey(group.name,i) : '';
      const ai=(group.offset+i)*3;
      const keepCourse=courses.length && t.addresses && courses.includes('course:'+info.category+':'+t.addresses[ai]+':'+t.addresses[ai+2]);
      if (((subset.size || courses.length) && !subset.has(id) && !keepCourse) || omit.has(id)) mesh.setMatrixAt(i,ZERO);
      else {
        tileMatrix.fromArray(t.bases, i*16);
        if (amt) {
          const v=tileMatrix.elements;
          v[12] += v[12]*.13*amt; v[14] += v[14]*.2*amt;
          v[13] += ((v[13] - (info.category.endsWith('上重') ? 18 : 12))*.16 + (group.proto.includes('丸') ? .36 : 0)) * amt;
        }
        mesh.setMatrixAt(i,tileMatrix);
      }
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  for (const [mat, orig] of a.materialSettings) {
    const transparent = s.xray || orig.transparent;
    if (mat.transparent !== transparent || (mat.clippingPlanes?.length || 0) !== planes.length) mat.needsUpdate=true;
    mat.transparent=transparent; mat.opacity=s.xray ? orig.opacity*.22 : orig.opacity;
    mat.depthWrite=s.xray ? false : orig.depthWrite; mat.clippingPlanes=planes; mat.clipShadows=true;
  }
}

export function pick(a: Assembly, object: T.Object3D, instance: number | undefined, batchId: number | undefined) {
  const tile = a.tileByObject.get(object);
  if (tile && instance !== undefined) {
    tile.mesh.getMatrixAt(instance,tileMatrix);
    const geo = tile.mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const box = geo.boundingBox!.clone().applyMatrix4(tileMatrix).translate(tile.lift);
    const info = {...tile.info,jp:tile.info.jp.replace(/・[\d,]+\s*枚(?=）)/u,''),key:tileKey(tile.group.name,instance), name:tileKey(tile.group.name,instance), count:1, size:box.getSize(new T.Vector3()).toArray()};
    if(tile.addresses) {
      const i=(tile.group.offset+instance)*3;
      Object.assign(info,{face:tile.addresses[i],lane:tile.addresses[i+1],course:tile.addresses[i+2]});
    }
    return {info,box};
  }
  const m = a.byObject.get(object)?.[batchId ?? instance ?? 0];
  if (!m?.visible) return null;
  return {info:m.info,box:memberBox(a,m)};
}
function memberBox(a:Assembly,m:Member){
  const box=m.box.clone().translate(m.off);
  if(a.extras.root.visible && /^南面提灯_.*_柱$/.test(m.info.name)){
    box.min.y*=1+lanternLift/box.max.y; box.max.y+=lanternLift;
  }
  return box;
}
export function currentBox(a: Assembly, key: string): T.Box3 | null {
  const m=a.members.get(key);
  if (m) return m.visible ? memberBox(a,m) : null;
  const cut = key.lastIndexOf(':');
  if (!key.startsWith('瓦:') || cut<2) return null;
  const t=a.tileByName.get(key.slice(2,cut));
  if (!t?.mesh.visible) return null;
  return pick(a,t.mesh,Number(key.slice(cut+1))-1,undefined)?.box || null;
}
