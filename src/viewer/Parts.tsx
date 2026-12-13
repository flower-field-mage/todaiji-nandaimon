import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { model, partOffset } from '../model';
import { useStore } from '../store';
import type { Part } from '../engine/types';
import { partColor, partMatrix, prismGeometry, cylGeometry, SEL_COLOR, HOVER_COLOR, MM } from './common';

type St = ReturnType<typeof useStore.getState>;

export function visibility(p: Part, s: St): 'show' | 'ghost' | 'hide' {
  if (s.hidden.has(p.id)) return 'hide';
  if (s.isolate && !s.isolate.has(p.id)) return 'hide';
  if (s.hideSpec && p.existence === 'D') return 'hide';
  if (s.hiddenLevels.has(p.level) || s.hiddenSystems.has(p.system)) return 'hide';
  if (s.mode === 'assembly' && s.T - p.group <= 0) return s.showPending ? 'ghost' : 'hide';
  return 'show';
}

/** 断面の切断面（m 単位） */
export function clipPlanes(s: St): THREE.Plane[] {
  const out: THREE.Plane[] = [];
  const add = (n: THREE.Vector3, v: number, flip: boolean) =>
    out.push(flip ? new THREE.Plane(n.clone(), -v * MM) : new THREE.Plane(n.clone().negate(), v * MM));
  if (s.sec.x.on) add(new THREE.Vector3(1, 0, 0), s.sec.x.v, s.sec.x.flip);
  if (s.sec.y.on) add(new THREE.Vector3(0, 1, 0), s.sec.y.v, s.sec.y.flip);
  if (s.sec.z.on) add(new THREE.Vector3(0, 0, 1), s.sec.z.v, s.sec.z.flip);
  return out;
}

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

export function Parts({ seg, shadows }: { seg: number; shadows: boolean }) {
  const boxes = useMemo(() => model.parts.filter((p) => p.shape === 'box'), []);
  const cyls = useMemo(() => model.parts.filter((p) => p.shape === 'cyl'), []);
  const prisms = useMemo(() => model.parts.filter((p) => p.shape === 'prism'), []);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cylGeo = useMemo(() => cylGeometry(cyls[0], seg), [cyls, seg]);
  const prismGeos = useMemo(() => prisms.map(prismGeometry), [prisms]);

  const solid = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, metalness: 0, side: THREE.DoubleSide }), []);
  const ghost = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9c4ba', transparent: true, opacity: 0.12, depthWrite: false }), []);
  const prismMats = useMemo(() => prisms.map(() => new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide })), [prisms]);

  const boxRef = useRef<THREE.InstancedMesh>(null!);
  const boxGhost = useRef<THREE.InstancedMesh>(null!);
  const cylRef = useRef<THREE.InstancedMesh>(null!);
  const cylGhost = useRef<THREE.InstancedMesh>(null!);
  const prismRefs = useRef<(THREE.Mesh | null)[]>([]);
  const last = useRef('');

  useEffect(() => () => { boxGeo.dispose(); cylGeo.dispose(); prismGeos.forEach((g) => g.dispose()); }, [boxGeo, cylGeo, prismGeos]);

  useFrame(({gl}) => {
    const s = useStore.getState();
    const sig = [s.T.toFixed(4), s.mode, s.explode, s.selected, s.hover, s.isolate?.size, [...(s.isolate ?? [])].slice(0, 3).join(), [...s.hidden].join(), s.hideSpec, s.showPending,
      [...s.hiddenLevels].join(), [...s.hiddenSystems].join(), s.colorBy, s.xray, JSON.stringify(s.sec), s.measuring].join('|');
    if (sig === last.current) return;
    last.current = sig;
    gl.shadowMap.needsUpdate=true;
    const planes = clipPlanes(s);
    const mats = [solid, ghost, ...prismMats];
    for (const m of mats) {
      if((m.clippingPlanes?.length||0)!==planes.length)m.needsUpdate=true;
      m.clippingPlanes = planes; m.clipShadows = true; }
    if(solid.transparent!==s.xray)solid.needsUpdate=true;
    solid.transparent = s.xray; solid.opacity = s.xray ? 0.22 : 1; solid.depthWrite = !s.xray;
    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();
    const fill = (list: Part[], mesh: THREE.InstancedMesh, gmesh: THREE.InstancedMesh) => {
      list.forEach((p, i) => {
        const v = visibility(p, s);
        if (v === 'hide') { mesh.setMatrixAt(i, ZERO); gmesh.setMatrixAt(i, ZERO); }
        else if (v === 'ghost') { mesh.setMatrixAt(i, ZERO); gmesh.setMatrixAt(i, partMatrix(p, [0, 0, 0], m4)); }
        else {
          const { off } = partOffset(p, s.mode, s.T, s.explode);
          mesh.setMatrixAt(i, partMatrix(p, off, m4));
          gmesh.setMatrixAt(i, ZERO);
        }
        const c = p.id === s.selected ? SEL_COLOR : p.id === s.hover ? HOVER_COLOR : partColor(p, s.colorBy, s.mode);
        mesh.setColorAt(i, col.set(c));
      });
      mesh.instanceMatrix.needsUpdate = true;
      gmesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.computeBoundingBox();
    };
    fill(boxes, boxRef.current, boxGhost.current);
    fill(cyls, cylRef.current, cylGhost.current);
    prisms.forEach((p, i) => {
      const mesh = prismRefs.current[i];
      if (!mesh) return;
      const v = visibility(p, s);
      mesh.visible = v !== 'hide';
      const { off } = v === 'ghost' ? { off: [0, 0, 0] as [number, number, number] } : partOffset(p, s.mode, s.T, s.explode);
      mesh.position.set((p.pos[0] + off[0]) * MM, (p.pos[1] + off[1]) * MM, (p.pos[2] + off[2]) * MM);
      const mat = prismMats[i];
      mat.color.set(p.id === s.selected ? SEL_COLOR : p.id === s.hover ? HOVER_COLOR : partColor(p, s.colorBy, s.mode));
      const tr = s.xray || v === 'ghost';
      mat.transparent = tr; mat.opacity = v === 'ghost' ? 0.12 : s.xray ? 0.18 : 1; mat.depthWrite = !tr;
      mat.needsUpdate = true;
    });
  });

  const retained=(point:THREE.Vector3)=>!clipPlanes(useStore.getState()).some(p=>p.distanceToPoint(point)<0);
  const pick = (list: Part[]) => (e: ThreeEvent<MouseEvent>) => {
    if(e.delta>4)return;
    // Raycaster returns the hidden half of clipped solids too.
    const hit=e.intersections.find(h=>h.object===e.object && h.instanceId!==undefined && retained(h.point));
    if(!hit || e.intersections.some(h=>h.distance<hit.distance && retained(h.point)))return;
    e.stopPropagation();
    handlePick(list[hit.instanceId!],hit.point);
  };
  const hover = (list: Part[]) => (e: ThreeEvent<PointerEvent>) => {
    if (e.instanceId===undefined||!retained(e.point))return;
    e.stopPropagation();
    const id = list[e.instanceId].id;
    if (useStore.getState().hover !== id) useStore.getState().set({ hover: id });
  };
  const out = () => useStore.getState().set({ hover: null });

  return (
    <group>
      <instancedMesh ref={boxRef} args={[boxGeo, solid, boxes.length]} castShadow={shadows} receiveShadow={shadows}
        onClick={pick(boxes)} onPointerMove={hover(boxes)} onPointerOut={out} />
      <instancedMesh ref={boxGhost} args={[boxGeo, ghost, boxes.length]} raycast={() => null} />
      <instancedMesh ref={cylRef} args={[cylGeo, solid, cyls.length]} castShadow={shadows} receiveShadow={shadows}
        onClick={pick(cyls)} onPointerMove={hover(cyls)} onPointerOut={out} />
      <instancedMesh ref={cylGhost} args={[cylGeo, ghost, cyls.length]} raycast={() => null} />
      {prisms.map((p, i) => (
        <mesh key={p.id} ref={(m) => (prismRefs.current[i] = m)} geometry={prismGeos[i]} material={prismMats[i]}
          castShadow={shadows} receiveShadow={shadows}
          onClick={(e) => { if(e.delta>4||!retained(e.point)||visibility(p,useStore.getState())!=='show')return; e.stopPropagation();handlePick(p,e.point); }}
          onPointerMove={(e) => { e.stopPropagation(); if (useStore.getState().hover !== p.id) useStore.getState().set({ hover: p.id }); }}
          onPointerOut={out} />
      ))}
    </group>
  );
}

function handlePick(p: Part, pt: THREE.Vector3) {
  const s = useStore.getState();
  if (s.measuring) {
    const P: [number, number, number] = [pt.x / MM, pt.y / MM, pt.z / MM];
    s.set({ points: s.points.length >= 2 ? [P] : [...s.points, P] });
    return;
  }
  s.set({ selected: s.selected === p.id ? null : p.id });
}
