import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, OrthographicCamera, PerspectiveCamera, Html } from '@react-three/drei';
import { useStore, type Quality } from '../store';
import { model, G, partOffset } from '../model';
import { Parts, visibility, clipPlanes } from './Parts';
import { MM, partMatrix } from './common';
import { tracePath } from '../engine/loadpath';
import type { V3 } from '../engine/math';
import { formatLen } from '../units';
import { useT } from '../i18n';
import { SURVEY_X } from '../data/params';
import { frame, regions } from './c10';
import { PhotoModel, SunLight } from './PhotoModel';

const Q: Record<Quality, { dpr: number | [number, number]; shadows: boolean; seg: number; aa: boolean; map: number }> = {
  ultra: { dpr: [1, 2], shadows: true, seg: 40, aa: true, map: 4096 },
  balanced: { dpr: [1, 1.5], shadows: true, seg: 24, aa: true, map: 2048 },
  performance: { dpr: 1, shadows: false, seg: 12, aa: false, map: 1024 },
};
const D = model.dims;

export function Viewer() {
  const quality = useStore((s) => s.quality);
  const mode = useStore((s) => s.mode);
  const source = useStore((s) => s.source);
  const q = Q[quality];
  const photo = source === 'photo' && mode !== 'load';
  return (
    <Canvas frameloop="demand" dpr={q.dpr} shadows={q.shadows} gl={{ antialias: q.aa, preserveDrawingBuffer: true, localClippingEnabled: true } as never}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; gl.shadowMap.autoUpdate=false; gl.shadowMap.needsUpdate=true; }}
      onPointerMissed={() => { const s = useStore.getState(); if (!s.measuring) s.set({ selected: null, photoSel: null, photoBox: null }); }}>
      {!photo && <color attach="background" args={[mode === 'drawing' ? '#e9e4d9' : '#bec4c1']} />}
      <Cameras />
      {photo ? <SunLight /> : <Lights q={q} drawing={mode === 'drawing'} />}
      {mode !== 'drawing' && !photo && <Ground />}
      {photo ? <PhotoModel /> : (
        <group visible={mode !== 'drawing'}>
          <Parts seg={q.seg} shadows={q.shadows} />
        </group>
      )}
      {mode === 'drawing' && !photo && <DrawingLines />}
      {mode === 'drawing' && <Dimensions />}
      {mode === 'drawing' && <Overlay />}
      {mode === 'load' && <LoadPath />}
      <SelectionBox />
      <Measure />
      <SectionPlanes />
      <Driver />
    </Canvas>
  );
}

function MatchedCamera() {
  const {width,height}=useThree(s=>s.size);
  const region=useStore(s=>s.region);
  const cam=useMemo(()=>{
    const r=regions[region];
    const scale=Math.min(width/r.w,height/r.h);
    const c=new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2*Math.atan(frame.h/(2*frame.f))),frame.w/frame.h,.075,2000);
    c.position.set(frame.x,frame.y,frame.z);
    c.rotation.set(frame.pitch,-frame.yaw,0,'YXZ');
    c.setViewOffset(frame.w,frame.h,r.x-width/(2*scale),r.y-height/(2*scale),width/scale,height/scale);
    c.updateMatrixWorld();
    return c;
  },[width,height,region]);
  const get=useThree(s=>s.get), set=useThree(s=>s.set);
  useEffect(()=>{
    const last=get().camera;
    Object.assign(cam,{manual:true});
    set({camera:cam});
    return ()=>set({camera:last});
  },[cam,get,set]);
  return null;
}

function Cameras() {
  const match=useStore(s=>s.match);
  return match ? <MatchedCamera/> : <FreeCamera/>;
}

function FreeCamera() {
  const shot=useStore(s=>s.shot);
  const photo=useStore(s=>s.source==='photo' && s.mode==='assembly');
  const mode = useStore((s) => s.mode);
  const view = useStore((s) => s.view);
  const size = useThree((s) => s.size);
  const ctl = useRef<any>(null);
  const resetView=useStore(s=>s.resetView);
  const focusReq = useStore((s) => s.focusReq);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (!focusReq || !ctl.current) return;
    const s = useStore.getState();
    const p = s.selected ? model.byId.get(s.selected) : null;
    if (s.source === 'photo' && s.photoBox && s.photoSel) {
      const box=new THREE.Box3(new THREE.Vector3(...s.photoBox[0]),new THREE.Vector3(...s.photoBox[1]));
      const center=box.getCenter(new THREE.Vector3()), span=box.getSize(new THREE.Vector3()).length();
      const direction=camera.position.clone().sub(ctl.current.target).normalize();
      ctl.current.target.copy(center);
      camera.position.copy(center).addScaledVector(direction,Math.max(.8,span*1.35));
      ctl.current.update(); return;
    }
    if (!p) return;
    const { off } = partOffset(p, s.mode, s.T, s.explode);
    const c = new THREE.Vector3((p.pos[0] + off[0]) * MM, (p.pos[1] + off[1]) * MM, (p.pos[2] + off[2]) * MM);
    const dir = new THREE.Vector3().subVectors(camera.position, ctl.current.target).normalize();
    const r = Math.max(6, Math.max(...p.size) * MM * 2.5);
    ctl.current.target.copy(c);
    if (mode !== 'drawing') camera.position.copy(c.clone().add(dir.multiplyScalar(r)));
    ctl.current.update();
  }, [focusReq]);
  useEffect(()=>{
    if (!ctl.current || !(camera instanceof THREE.PerspectiveCamera)) return;
    if(mode==='explode'){
      ctl.current.target.set(0,18,0);
      camera.position.set(9,11,58);
      ctl.current.update();
      return;
    }
    if(!photo) {
      ctl.current.target.set(0,11.5,0);
      camera.position.set(16,8,49); ctl.current.update();
      return;
    }
    const views:Record<string,[V3,V3]>={
      walk:[[14.7,4.9,47.5],[2.4,10.74,0]],
      roof:[[27,25.6,19],[11.8,19.38,7.5]],
      under:[[.74,2.5,9.9],[-1.3,11.9,.52]],
      north:[[-9.4,3.9,-45.8],[-1.8,10.8,0]],
      front:[[.169,1.313,41.788],[0,11.45,0]],
      court:[[34,8.25,37.5],[2.7,11.5,.4]],
      brackets:[[5.95,8.35,11.7],[3,9.92,8.4]],
      lantern:[[9.2,2.8,12.55],[11.92,4.64,5.7]]
    };
    const [at,to]=views[shot.view];
    ctl.current.target.set(...to);
    camera.position.set(...at);
    ctl.current.update();
  },[shot,camera,photo,mode,resetView]);
  if (mode === 'drawing') {
    const pos: V3 = view === 'front' ? [0, 12, 120] : view === 'side' ? [120, 12, 0] : [0, 120, 0];
    const up: V3 = view === 'top' ? [0, 0, -1] : [0, 1, 0];
    const tgt: V3 = view === 'top' ? [0, 0, 0] : [0, 12, 0];
    const zoom = Math.min(size.width / 63, size.height / 44);
    return (
      <>
        <OrthographicCamera key={view} makeDefault position={pos} up={up} zoom={zoom} near={0.1} far={1000} />
        <OrbitControls key={'o'+view+resetView} ref={ctl} makeDefault enableRotate={false} target={tgt} screenSpacePanning />
      </>
    );
  }
  const detail=photo && ['brackets','lantern','under','roof'].includes(shot.view);
  const aspect=Math.max(.32,size.width/size.height);
  const horizontal=mode==='explode'?.665:!photo?.75:detail?.405:shot.view==='front'?.736:shot.view==='court'?.684:.69;
  const fov=Math.max(mode==='explode'?46:detail?50:(!photo||shot.view==='front')?47:41,
    THREE.MathUtils.radToDeg(2*Math.atan(horizontal/aspect)));
  return (
    <>
      <PerspectiveCamera makeDefault position={[.169, 1.313, 41.788]} fov={fov} near={0.075} far={2000} />
      <OrbitControls ref={ctl} makeDefault minDistance={.22} maxDistance={140} maxPolarAngle={Math.PI*.86}
        onChange={e=>{
          const controls=e?.target;
          if(controls && photo && controls.object.position.y<-.64){
            controls.object.position.y=-.64;
            if(ctl.current)controls.object.lookAt(ctl.current.target);
          }
        }}/>
    </>
  );
}

function Lights({ q, drawing }: { q: (typeof Q)[Quality]; drawing: boolean }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#b8ae9c', drawing ? 1.4 : 0.85]} />
      <directionalLight position={[40, 70, 50]} intensity={drawing ? 0.6 : 1.6} castShadow={q.shadows}
        shadow-mapSize={[q.map, q.map]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45}
        shadow-camera-bottom={-45} shadow-camera-near={1} shadow-camera-far={220} shadow-bias={-0.0004} />
      <directionalLight position={[-50, 30, -40]} intensity={0.35} />
    </>
  );
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -D.platformHeight * MM - 0.01, 0]} receiveShadow raycast={() => null}>
      <planeGeometry args={[400, 400]} />
      <meshStandardMaterial color="#b8afa1" roughness={1} />
    </mesh>
  );
}

function Driver() {
  const invalidate=useThree(s=>s.invalidate);
  const get=useThree(s=>s.get);
  useEffect(()=>useStore.subscribe(()=>invalidate()),[invalidate]);
  useEffect(()=>{
    if(!new URLSearchParams(location.search).has('benchmark')) return;
    const pixel=new Uint8Array(4);
    const sample=(event:Event)=>{
      const {gl,scene,camera,controls}=get();
      const target=(controls as unknown as {target:THREE.Vector3}|null)?.target;
      if(!target || !gl.domElement.dataset.drawnTier) return;
      const ctx=gl.getContext();
      const fence=()=>{ctx.finish();ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,pixel);};
      fence();
      const start=performance.now();
      camera.position.sub(target).applyAxisAngle(new THREE.Vector3(0,1,0),.004).add(target);
      camera.lookAt(target);camera.updateMatrixWorld();
      gl.render(scene,camera);fence();
      Object.assign((event as CustomEvent).detail,{ms:performance.now()-start,calls:gl.info.render.calls,triangles:gl.info.render.triangles});
    };
    window.addEventListener('ndm:sample-frame',sample);
    return ()=>window.removeEventListener('ndm:sample-frame',sample);
  },[get]);
  useFrame(({gl}, dt) => {
    const data=gl.domElement.dataset;
    const calls=String(gl.info.render.calls), triangles=String(gl.info.render.triangles);
    if(data.drawCalls!==calls)data.drawCalls=calls;
    if(data.triangles!==triangles)data.triangles=triangles;
    const s = useStore.getState();
    if (!s.playing) return;
    let T = s.T + Math.min(dt,.10) * s.speed * s.playing;
    let playing: 0 | 1 | -1 = s.playing;
    if (T >= G) { T = G; playing = 0; }
    if (T <= 0) { T = 0; playing = 0; }
    s.set({ T, playing });
  });
  return null;
}

/** 図面モード：見えている部材の稜線 */
function DrawingLines() {
  const view = useStore((s) => s.view);
  const sig = useStore((s) => [[...s.hidden].join(), [...s.isolate||[]].join(), s.hideSpec, [...s.hiddenLevels].join(), [...s.hiddenSystems].join(), JSON.stringify(s.sec)].join('|'));
  const geo = useMemo(() => {
    const s = useStore.getState();
    const pts: number[] = [];
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    const seg = (a: THREE.Vector3, b: THREE.Vector3) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const cube = [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => new THREE.Vector3(x, y, z))));
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (const p of model.parts) {
      if (visibility(p, { ...s, mode: 'drawing' } as never) === 'hide') continue;
      partMatrix(p, [0, 0, 0], m);
      if (p.shape === 'box') {
        const c = cube.map((q) => q.clone().applyMatrix4(m));
        for (const [a, b] of E) seg(c[a], c[b]);
      } else if (p.shape === 'cyl') {
        const n = 32, rb = 0.5, rt = (p.size[2] / p.size[0]) * 0.5;
        for (const [y, r] of [[-0.5, rb], [0.5, rt]] as const)
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
            seg(v.set(Math.cos(a) * r, y, Math.sin(a) * r).applyMatrix4(m).clone(), v.set(Math.cos(b) * r, y, Math.sin(b) * r).applyMatrix4(m).clone());
          }
        for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5])
          seg(v.set(Math.cos(a) * rb, -0.5, Math.sin(a) * rb).applyMatrix4(m).clone(), v.set(Math.cos(a) * rt, 0.5, Math.sin(a) * rt).applyMatrix4(m).clone());
      } else {
        const o = p.outline!, e = p.extrude!;
        const T = o.map((q) => new THREE.Vector3(q[0] * MM, q[1] * MM, q[2] * MM));
        const B = o.map((q) => new THREE.Vector3((q[0] + e[0]) * MM, (q[1] + e[1]) * MM, (q[2] + e[2]) * MM));
        for (let i = 0; i < o.length; i++) {
          const j = (i + 1) % o.length;
          seg(T[i], T[j]); seg(B[i], B[j]); seg(T[i], B[i]);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [sig, view]);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: '#222222' }), []);
  useFrame(() => {
    const planes=clipPlanes(useStore.getState());
    if((mat.clippingPlanes?.length||0)!==planes.length)mat.needsUpdate=true;
    mat.clippingPlanes=planes;
  });
  return <lineSegments geometry={geo} material={mat} />;
}

type Dim = { a: V3; b: V3; n: V3; off: number; label: string };

function Dimensions() {
  const view = useStore((s) => s.view);
  const unit = useStore((s) => s.unit);
  const on = useStore((s) => s.dimsOn);
  const measured = useStore(s=>s.source==='photo');
  const compact=useThree(s=>s.size.width<1240||s.size.height<810);
  const t = useT();
  const dims = useMemo<Dim[]>(() => {
    const out: Dim[] = [];
    const xs = SURVEY_X;
    const zs = Array.from({ length: D.nz + 1 }, (_, i) => D.Z - i * D.bayZ);
    const f = (mm: number, g: string) => {
      const value=formatLen(mm,unit);
      return compact && mm<=6500 ? value.split(' ')[0] : `${value}（${g}）`;
    };
    const heights = (h: (y: number) => V3, h2: (y: number) => V3) => {
      out.push({ a: h(D.colBot), b: h(D.colTop), n: [1, 0, 0], off: 0, label: f(D.colTop - D.colBot, 'A') });
      out.push({ a: h(0), b: h(D.H), n: [1, 0, 0], off: 3000, label: f(D.H, 'A') });
      if (!measured) out.push({ a: h2(0), b: h2(D.eL), n: [-1, 0, 0], off: 0, label: f(D.eL, 'D') });
      if (!measured) out.push({ a: h2(0), b: h2(D.ye), n: [-1, 0, 0], off: 3000, label: f(D.ye, 'D') });
    };
    if (view === 'front') {
      const z = D.Ze + 1000;
      xs.slice(0, -1).forEach((x, i) => out.push({ a: [x, -D.platformHeight, z], b: [xs[i + 1], -D.platformHeight, z], n: [0, -1, 0], off: 1800, label: f(xs[i+1]-x, 'B') }));
      out.push({ a: [-D.X, -D.platformHeight, z], b: [D.X, -D.platformHeight, z], n: [0, -1, 0], off: 4200, label: f(2 * D.X, 'B') });
      if (!measured) out.push({ a: [-D.Xe, D.H, z], b: [D.Xe, D.H, z], n: [0, 1, 0], off: 1800, label: f(2 * D.Xe, 'D') });
      heights((y) => [D.Xe + 1500, y, z], (y) => [-D.Xe - 1500, y, z]);
    } else if (view === 'side') {
      // 東から見る：画面右が北（-z）
      const x = D.Xe + 1000;
      zs.slice(0, -1).forEach((z, i) => out.push({ a: [x, -D.platformHeight, z], b: [x, -D.platformHeight, zs[i + 1]], n: [0, -1, 0], off: 1800, label: f(D.bayZ, 'B') }));
      out.push({ a: [x, -D.platformHeight, D.Z], b: [x, -D.platformHeight, -D.Z], n: [0, -1, 0], off: 4200, label: f(2 * D.Z, 'B') });
      if (!measured) out.push({ a: [x, D.H, D.Ze], b: [x, D.H, -D.Ze], n: [0, 1, 0], off: 1800, label: f(2 * D.Ze, 'D') });
      out.push({ a: [x, D.colBot, -D.Ze - 1500], b: [x, D.colTop, -D.Ze - 1500], n: [0, 0, -1], off: 0, label: f(D.colTop-D.colBot, 'A') });
      out.push({ a: [x, 0, -D.Ze - 1500], b: [x, D.H, -D.Ze - 1500], n: [0, 0, -1], off: 3000, label: f(D.H, 'A') });
      if (!measured) out.push({ a: [x, 0, D.Ze + 1500], b: [x, D.eL, D.Ze + 1500], n: [0, 0, 1], off: 0, label: f(D.eL, 'D') });
      if (!measured) out.push({ a: [x, 0, D.Ze + 1500], b: [x, D.ye, D.Ze + 1500], n: [0, 0, 1], off: 3000, label: f(D.ye, 'D') });
    } else {
      const y = D.H + 1000;
      xs.slice(0, -1).forEach((x, i) => out.push({ a: [x, y, D.Ze], b: [xs[i + 1], y, D.Ze], n: [0, 0, 1], off: 1800, label: f(xs[i+1]-x, 'B') }));
      out.push({ a: [-D.X, y, D.Ze], b: [D.X, y, D.Ze], n: [0, 0, 1], off: 4200, label: f(2 * D.X, 'B') });
      if (!measured) out.push({ a: [-D.Xe, y, -D.Ze], b: [D.Xe, y, -D.Ze], n: [0, 0, -1], off: 1800, label: f(2 * D.Xe, 'D') });
      zs.slice(0, -1).forEach((z, i) => out.push({ a: [D.Xe, y, z], b: [D.Xe, y, zs[i + 1]], n: [1, 0, 0], off: 1800, label: f(D.bayZ, 'B') }));
      if (!measured) out.push({ a: [-D.Xe, y, D.Ze], b: [-D.Xe, y, -D.Ze], n: [-1, 0, 0], off: 1800, label: f(2 * D.Ze, 'D') });
    }
    return out;
  }, [view, unit, measured, compact]);
  if (!on) return null;
  return (
    <group>
      {dims.map((d, i) => <DimLine key={i} d={d} />)}
      <Html position={view === 'top' ? [-D.Xe * MM, (D.H + 1000) * MM, (D.Ze + 7500) * MM] : view === 'front' ? [-D.Xe * MM, -8, (D.Ze + 1000) * MM] : [(D.Xe + 1000) * MM, -8, D.Ze * MM]}
        style={{ whiteSpace: 'nowrap', font: '12px sans-serif', color: '#444', pointerEvents: 'none' }}>
        {t(view === 'front' ? 'v_front' : view === 'side' ? 'v_side' : 'v_top')}・{t('unit')} {unit === 'shaku' ? '尺' : unit}・{t('gradeNote')}
      </Html>
    </group>
  );
}

function DimLine({ d }: { d: Dim }) {
  const g = useMemo(() => {
    const o = (p: V3, k: number): THREE.Vector3 => new THREE.Vector3((p[0] + d.n[0] * k) * MM, (p[1] + d.n[1] * k) * MM, (p[2] + d.n[2] * k) * MM);
    const A = o(d.a, d.off), B = o(d.b, d.off);
    const tick = 250;
    const dir = new THREE.Vector3().subVectors(B, A).normalize();
    const nrm = new THREE.Vector3(d.n[0], d.n[1], d.n[2]);
    const tk = dir.clone().add(nrm).normalize().multiplyScalar(tick * MM);
    const pts = [o(d.a, 0), o(d.a, d.off + 400), o(d.b, 0), o(d.b, d.off + 400), A, B, A.clone().sub(tk), A.clone().add(tk), B.clone().sub(tk), B.clone().add(tk)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return { geo, mid: A.clone().add(B).multiplyScalar(0.5).add(nrm.clone().multiplyScalar(0.45)) };
  }, [d]);
  return (
    <group>
      <lineSegments geometry={g.geo}><lineBasicMaterial color="#1c5fa8" /></lineSegments>
      <Html position={g.mid} center style={{ whiteSpace: 'nowrap', font: '12px sans-serif', color: '#1c5fa8', background: 'rgba(242,238,230,0.90)', padding: '0 3px', pointerEvents: 'none' }}>
        {d.label}
      </Html>
    </group>
  );
}

function Overlay() {
  const ov = useStore((s) => s.overlay);
  const view = useStore((s) => s.view);
  const tex = useMemo(() => {
    if (!ov.url) return null;
    const t = new THREE.TextureLoader().load(ov.url, (tt) => { (tt as any).userData.ready = true; });
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [ov.url]);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current || !tex || !tex.image) return;
    const img = tex.image as HTMLImageElement;
    const w = 45 * ov.scale, h = (w * img.height) / Math.max(1, img.width);
    ref.current.scale.set(w, h, 1);
  });
  if (!tex) return null;
  const pos: V3 = view === 'front' ? [ov.ox, 12 + ov.oy, (D.Ze + 3000) * MM] : view === 'side' ? [(D.Xe + 3000) * MM, 12 + ov.oy, -ov.ox] : [ov.ox, (D.H + 3000) * MM, -ov.oy];
  const rot: V3 = view === 'front' ? [0, 0, 0] : view === 'side' ? [0, Math.PI / 2, 0] : [-Math.PI / 2, 0, 0];
  return (
    <mesh ref={ref} position={pos} rotation={rot} renderOrder={10} raycast={() => null}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={ov.opacity} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function LoadPath() {
  const sel = useStore((s) => s.selected);
  const start = sel ?? 'TAR-U-S24';
  const path = useMemo(() => (model.byId.has(start) ? tracePath(model, start) : []), [start]);
  const pts = path.map((id) => {
    const c = model.byId.get(id)!.obb.c;
    return new THREE.Vector3(c[0] * MM, c[1] * MM, c[2] * MM);
  });
  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1];
        const dir = new THREE.Vector3().subVectors(b, a);
        const L = dir.length();
        if (L < 1e-3) return null;
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        const mid = a.clone().add(b).multiplyScalar(0.5);
        return (
          <group key={i}>
            <mesh position={mid} quaternion={q} renderOrder={20}>
              <cylinderGeometry args={[0.09, 0.09, Math.max(0.01, L - 0.6), 8]} />
              <meshBasicMaterial color="#d81b60" depthTest={false} transparent opacity={0.95} />
            </mesh>
            <mesh position={b.clone().sub(dir.clone().normalize().multiplyScalar(0.3))} quaternion={q} renderOrder={20}>
              <coneGeometry args={[0.28, 0.6, 12]} />
              <meshBasicMaterial color="#d81b60" depthTest={false} transparent opacity={0.95} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function SelectionBox() {
  const sel = useStore((s) => s.selected);
  const ref = useRef<THREE.LineSegments>(null);
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), []);
  useFrame(() => {
    const s = useStore.getState();
    const p = s.selected ? model.byId.get(s.selected) : null;
    if (!ref.current) return;
    ref.current.visible = !!p && s.mode !== 'drawing' && visibility(p,s)==='show';
    if (!p) return;
    const { off } = partOffset(p, s.mode, s.T, s.explode);
    const o = p.obb;
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...o.ax[0]), new THREE.Vector3(...o.ax[1]), new THREE.Vector3(...o.ax[2]));
    m.scale(new THREE.Vector3(o.h[0] * 2 * MM + 0.04, o.h[1] * 2 * MM + 0.04, o.h[2] * 2 * MM + 0.04));
    m.setPosition((o.c[0] + off[0]) * MM, (o.c[1] + off[1]) * MM, (o.c[2] + off[2]) * MM);
    ref.current.matrix.copy(m);
  });
  if (!sel) return null;
  return (
    <lineSegments ref={ref} geometry={geo} matrixAutoUpdate={false} renderOrder={30}>
      <lineBasicMaterial color="#111" depthTest={false} transparent />
    </lineSegments>
  );
}

function Measure() {
  const pts = useStore((s) => s.points);
  const unit = useStore((s) => s.unit);
  if (!pts.length) return null;
  const P = pts.map((p) => new THREE.Vector3(p[0] * MM, p[1] * MM, p[2] * MM));
  const dist = pts.length === 2 ? Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1], pts[0][2] - pts[1][2]) : 0;
  return (
    <group>
      {P.map((p, i) => (
        <mesh key={i} position={p} renderOrder={40}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#e91e63" depthTest={false} />
        </mesh>
      ))}
      {P.length === 2 && (
        <>
          <lineSegments geometry={new THREE.BufferGeometry().setFromPoints(P)} renderOrder={40}>
            <lineBasicMaterial color="#e91e63" depthTest={false} />
          </lineSegments>
          <Html position={P[0].clone().add(P[1]).multiplyScalar(0.5)} center style={{ pointerEvents: 'none' }}>
            <div className="measure-label">{formatLen(dist, unit)}</div>
          </Html>
        </>
      )}
    </group>
  );
}

function SectionPlanes() {
  const sec = useStore((s) => s.sec);
  const mode = useStore((s) => s.mode);
  if (mode === 'drawing') return null;
  const S = 70;
  const items: Array<{ p: V3; r: V3; c: string }> = [];
  if (sec.x.on) items.push({ p: [sec.x.v * MM, 12, 0], r: [0, Math.PI / 2, 0], c: '#e53935' });
  if (sec.y.on) items.push({ p: [0, sec.y.v * MM, 0], r: [-Math.PI / 2, 0, 0], c: '#43a047' });
  if (sec.z.on) items.push({ p: [0, 12, sec.z.v * MM], r: [0, 0, 0], c: '#1e88e5' });
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} position={it.p} rotation={it.r} raycast={() => null} renderOrder={5}>
          <planeGeometry args={[S, S]} />
          <meshBasicMaterial color={it.c} transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}
