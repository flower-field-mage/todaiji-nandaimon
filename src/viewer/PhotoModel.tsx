// @refresh reset
import { moods, Atmosphere } from './Atmosphere';
import { SEL_COLOR } from './common';
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { assetBytes } from './assetFiles';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useStore, type Quality } from '../store';
import { G } from '../model';
import { clipPlanes } from './Parts';
import { buildAssembly, currentBox, pick, updateAssembly, type Assembly, type TileGroup } from './photoAssembly';

export { PHOTO_ORDER } from './photoAssembly';
const TIER: Record<Quality,string> = {ultra:'high', balanced:'std', performance:'light'};
const BASE = import.meta.env.BASE_URL + 'photo/';
const AUDIT = typeof location!=='undefined' && new URLSearchParams(location.search).has('audit');
const LEGACY_JSON = import.meta.env.VITE_PHOTO_JSON === '1';
type State = ReturnType<typeof useStore.getState>;

async function request(name: string, signal: AbortSignal) {
  const r = await fetch(BASE + name, {signal});
  if (!r.ok) throw new Error(name + ' (' + r.status + ')');
  return r;
}
function needsUpdate(a: State | undefined,b: State) {
  return !a || a.details!==b.details || a.measuring!==b.measuring || a.mode!==b.mode || a.T!==b.T || a.explode!==b.explode || a.sec!==b.sec || a.isolate!==b.isolate ||
    a.hidden!==b.hidden || a.hiddenLevels!==b.hiddenLevels || a.xray!==b.xray || a.hideSpec!==b.hideSpec || a.showPending!==b.showPending;
}

export function PhotoModel() {
  const quality = useStore(s => s.quality);
  const [assembly, setAssembly] = useState<Assembly | null>(null);
  const gl = useThree(s => s.gl);
  const prev = useRef<State>();
  type TileDetail = 'near' | 'far' | 'distant';
  const lod=useRef<{levels:Partial<Record<TileDetail, Map<string,THREE.BufferGeometry>>>; pending:Set<TileDetail>; current?:TileDetail}>({levels:{},pending:new Set()});
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>()=>{ for(const map of Object.values(lod.current.levels)) for(const geo of map.values()) geo.dispose(); },[]);
  const active = useRef<Assembly | null>(null);
  const selection = useMemo(() => {
    const h = new THREE.Box3Helper(new THREE.Box3(),new THREE.Color(SEL_COLOR));
    h.visible=false; h.raycast = () => {}; return h;
  }, []);
  useEffect(() => () => selection.dispose(),[selection]);
  useEffect(() => {
    const ac=new AbortController(), {signal}=ac;
    const ktx=new KTX2Loader().setTranscoderPath(import.meta.env.BASE_URL+'basis/').setWorkerLimit(2).detectSupport(gl);
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx);
    const set=useStore.getState().set;
    set({photoLoading:true,photoError:null});
    const load = async () => {
      const fname='nandaimon_'+TIER[quality]+(LEGACY_JSON ? '.gltf.json' : '.glb');
      const [g, table, bin, occupancy] = await Promise.all([
        assetBytes(fname,signal).then(bytes=>loader.parseAsync(bytes,BASE)),
        request('tiles.json',signal).then(r=>r.json()) as Promise<{groups:TileGroup[];addresses?:{file:string}}>,
        LEGACY_JSON ? request('tiles.bin.json',signal).then(r=>r.json()).then(j=>Uint8Array.from(atob(j.base64),c=>c.charCodeAt(0)).buffer)
          : request('tiles.bin',signal).then(r=>r.arrayBuffer()),
        quality==='performance' || gl.getContext().getParameter(WebGL2RenderingContext.MAX_3D_TEXTURE_SIZE)<480 ? undefined :
          assetBytes('joinery.bin',signal).catch(()=>undefined),
      ]);
      if (signal.aborted) return;
      const t=performance.now();
      const address=table.addresses ? new Int16Array(await (await request(table.addresses.file,signal)).arrayBuffer()) : undefined;
      if(signal.aborted)return;
      const a=buildAssembly(g.scene,table,bin,quality!=='performance',address,occupancy);
      lod.current.current=undefined;
      const canvas=gl.domElement;
      a.batches[0].onAfterRender=()=>{ canvas.dataset.drawnTier=TIER[quality]; };
      const state=useStore.getState();
      updateAssembly(a,state,G,clipPlanes(state)); active.current=a; prev.current=state;
      gl.shadowMap.needsUpdate=true; setAssembly(a); set({photoLoading:false,photoError:null,photoIndex:[...a.members.values()].map(m=>m.info)});
      const s=gl.domElement.dataset;
      s.tier=TIER[quality]; s.members=String(a.members.size); s.tiles=String(table.groups.reduce((v,g)=>v+g.count,0));
      s.prepareMs=String(Math.round(performance.now()-t));
    };
    load().catch(e => { if (!signal.aborted) set({photoLoading:false,photoError:String(e.message || e)}); }).finally(()=>ktx.dispose());
    return () => { ac.abort(); };
  }, [quality,gl]);
  useLayoutEffect(()=>{
    if (!assembly) return;
    gl.shadowMap.needsUpdate=true;
    invalidate();
  },[assembly,gl,invalidate]);
  useEffect(() => () => { assembly?.cleanup(); if(active.current===assembly) active.current=null; }, [assembly]);

  useFrame(({camera,size}) => {
    if (!assembly) return;
    const ui=useStore.getState();
    assembly.finish.horizon.set(moods[ui.mood].horizon);
    const view=camera as THREE.PerspectiveCamera;
    const depth=Math.hypot(camera.position.x,camera.position.y-16,camera.position.z);
    const apparentWidth = view.isPerspectiveCamera ? .39*size.height/(2*Math.tan(THREE.MathUtils.degToRad(view.fov/2))*Math.max(depth,1)) : .39*(camera as THREE.OrthographicCamera).zoom;
    const cutoff=quality==='ultra'?2.2:quality==='balanced'?3.2:8;
    const last=lod.current.current;
    const state=useStore.getState(), h=assembly.tileHalfSize;
    const direction=camera.getWorldDirection(new THREE.Vector3());
    const nearestDepth=direction.dot(assembly.tileCenter.clone().sub(camera.position)) -
      Math.abs(direction.x)*h.x-Math.abs(direction.y)*h.y-Math.abs(direction.z)*h.z-assembly.largestTileDiagonal;
    const halfFov=view.isPerspectiveCamera?Math.tan(THREE.MathUtils.degToRad(view.fov/2)):0;
    const perMetre=view.isPerspectiveCamera ? size.height/(2*halfFov*Math.max(.01,nearestDepth))*
      Math.hypot(1,halfFov*Math.max(1,size.width/size.height)) : (camera as THREE.OrthographicCamera).zoom;
    const tilePixels=assembly.largestTileDiagonal*perMetre*gl.getPixelRatio();
    const distant=quality==='performance' && state.mode==='assembly' && state.T>=G && tilePixels<(last==='distant'?4.0:3.5);
    const far=apparentWidth<cutoff*(last==='near'?.90:1.12);
    const detail: TileDetail=state.mode==='drawing' || (state.match && state.region!==0)?'near':distant?'distant':far?'far':'near';
    if(detail!=='near' && !lod.current.levels[detail] && !lod.current.pending.has(detail)) {
      lod.current.pending.add(detail);
      const filename=detail==='distant'?'tile_distant.glb':'tile_lod.glb';
      new GLTFLoader().loadAsync(BASE+filename).then(g=>{
        const map=new Map<string,THREE.BufferGeometry>();
        g.scene.traverse(n=>{if((n as THREE.Mesh).isMesh)map.set(n.name,(n as THREE.Mesh).geometry);});
        lod.current.levels[detail]=map; lod.current.current=undefined; invalidate();
      }).catch(()=>{lod.current.levels[detail]=new Map();});
    }
    if(lod.current.current!==detail) {
      const count=(a:THREE.BufferGeometry)=>a.index?.count || a.attributes.position.count;
      for(const t of assembly.tileGroups) {
        const g=lod.current.levels[detail]?.get(t.group.proto) || (detail==='distant'?lod.current.levels.far?.get(t.group.proto):undefined);
        t.mesh.geometry=g && count(g)<count(t.nearGeometry) ? g : t.nearGeometry;
      }
      lod.current.current=detail; gl.shadowMap.needsUpdate=true;
      gl.domElement.dataset.tileDetail=detail;
    }
    const s=useStore.getState();
    if (needsUpdate(prev.current,s)) {
      updateAssembly(assembly,s,G,clipPlanes(s)); gl.shadowMap.needsUpdate=true;
      if(AUDIT){
        const d=gl.domElement.dataset;
        d.visibleMembers=String([...assembly.members.values()].filter(m=>m.visible).length);
        d.visibleTileGroups=String(assembly.tileGroups.filter(t=>t.mesh.visible).length);
        d.sectionPlanes=String(clipPlanes(s).length); d.xray=String(s.xray); d.mode=s.mode;
        d.sampleJoint=s.isolate ? [...s.isolate].join(',') : '';
      }
    }
    if (s!==prev.current || s.photoSel) {
      const key=s.photoSel?.key;
      const box=key ? currentBox(assembly,key) : null;
      selection.visible=!!box;
      if (box) selection.box.copy(box);
    }
    if (AUDIT && (camera as THREE.OrthographicCamera).isOrthographicCamera && s.view==='top' && s.mode==='drawing') {
      const cap=assembly.tileGroups.find(t=>t.mesh.visible && t.group.collection.endsWith('上重') && t.group.proto.includes('丸瓦') && !t.group.proto.includes('軒'));
      if(cap?.addresses) {
        const a=cap.addresses;
        for(let i=0;i<cap.group.count;i++){
          const at=(cap.group.offset+i)*3;
          if(a[at]===0 && a[at+2]===5 && Math.abs(a[at+1])<=8) {
            const hit=pick(assembly,cap.mesh,i,undefined);
            if(hit){
              const v=hit.box.getCenter(new THREE.Vector3()).project(camera);
              gl.domElement.dataset.tileProbe=JSON.stringify([(v.x+1)/2,(1-v.y)/2]);
            }
            break;
          }
        }
      }
    }
    prev.current=s;
  });
  const onClick=(e: ThreeEvent<MouseEvent>) => {
    if (!assembly || e.delta>5) return;
    const s=useStore.getState(), planes=clipPlanes(s);
    // WebGL clips fragments after Three's raycaster; select the first retained surface.
    for (const hit of e.intersections) {
      if (planes.some(p=>p.distanceToPoint(hit.point)<0)) continue;
      const item=pick(assembly,hit.object,hit.instanceId,(hit as THREE.Intersection & {batchId?:number}).batchId);
      if (!item) continue;
      e.stopPropagation();
      if (s.measuring) {
        const point=hit.point.clone().multiplyScalar(1000).toArray() as [number,number,number];
        s.set({points:s.points.length>=2?[point]:[...s.points,point]});
      } else {
        s.set({selected:null,photoSel:item.info,photoBox:[item.box.min.toArray(),item.box.max.toArray()],
          ...(e.nativeEvent.detail===2 && !s.match ? {focusReq:s.focusReq+1} : {})});
      }
      break;
    }
  };
  return assembly ? <><primitive object={assembly.root} onClick={onClick} dispose={null}/><primitive object={selection}/></> : null;
}

export function SunLight() {
  const quality=useStore(s=>s.quality);
  const {gl,scene,invalidate}=useThree();
  const mood=useStore(s=>s.mood);
  const drawing=useStore(s=>s.mode==='drawing');
  const settings=moods[mood];
  const look=useMemo(()=>{const o=new THREE.Object3D();o.position.set(0,11,0);return o},[]);
  const current=useRef(settings);
  current.current=settings;
  const shadows=quality!=='performance';
  useEffect(() => {
    let closed=false, target:THREE.WebGLRenderTarget|null=null;
    const gen=new THREE.PMREMGenerator(gl);
    const oldTM=gl.toneMapping, oldExp=gl.toneMappingExposure, oldEnv=scene.environment, oldIntensity=scene.environmentIntensity;
    gl.toneMapping=THREE.AgXToneMapping; gl.toneMappingExposure=current.current.exposure;
    new EXRLoader().load(BASE+'daylight.exr',texture=>{
      if(closed){texture.dispose();return;}
      texture.mapping=THREE.EquirectangularReflectionMapping;
      target=gen.fromEquirectangular(texture); scene.environment=target.texture;
      scene.environmentIntensity=current.current.env; texture.dispose(); invalidate();
    },undefined,()=>{ if(!closed) console.warn('Environment map could not be loaded.'); });
    return () => { closed=true; scene.environment=oldEnv; scene.environmentIntensity=oldIntensity; target?.dispose();gen.dispose();gl.toneMapping=oldTM; gl.toneMappingExposure=oldExp; };
  },[gl,scene,invalidate]);
  useEffect(()=>{
    gl.toneMappingExposure=settings.exposure;
    scene.environmentIntensity=settings.env;
    gl.shadowMap.needsUpdate=true;
    invalidate();
  },[settings,gl,scene,quality,invalidate,drawing]);
  const [x,y,z]=settings.pos;
  return <>
    {drawing ? <color attach="background" args={['#e4dfd4']}/> : <Atmosphere mood={mood}/>}
    <primitive object={look}/>
    <directionalLight key={quality} position={[x,y+11,z]} target={look} intensity={settings.power} color={settings.sun} castShadow={shadows}
      shadow-mapSize={quality==='ultra'?[4096,4096]:[2048,2048]} shadow-camera-left={-29} shadow-camera-right={29}
      shadow-camera-top={29} shadow-camera-bottom={-29} shadow-camera-near={35} shadow-camera-far={120}
      shadow-bias={-.00012} shadow-normalBias={.012} shadow-radius={2}/>
    <hemisphereLight args={[settings.sky,settings.bounce,settings.fill+(shadows?0:.17)]}/>
  </>;
}
