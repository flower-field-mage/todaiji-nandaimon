import type { PhotoInfo } from './viewer/photoAssembly';
import { create } from 'zustand';
import type { V3 } from './engine/math';

export type Mode = 'assembly' | 'explode' | 'drawing' | 'load';
export type ColorBy = 'grade' | 'existence' | 'system' | 'material';
export type Quality = 'ultra' | 'balanced' | 'performance';
export type Unit = 'mm' | 'cm' | 'm' | 'shaku';
export type View = 'front' | 'side' | 'top';
export interface Sec { on: boolean; v: number; flip: boolean }

export type Mood = 'mist' | 'cloud' | 'dusk';
export type Shot = 'walk' | 'front' | 'brackets' | 'lantern' | 'court' | 'roof' | 'under' | 'north';
interface S {
  mood: Mood;
  details: boolean;
  split: boolean;
  sidebar: boolean;
  resetView: number;
  shot: {view:Shot};
  match: boolean;
  region: number;
  blend: number;
  difference: boolean;
  lang: 'ja' | 'en';
  mode: Mode;
  T: number; // 組立工程の位置（0〜工程数）
  playing: 0 | 1 | -1;
  speed: number;
  explode: number;
  selected: string | null;
  hover: string | null;
  isolate: Set<string> | null;
  hidden: Set<string>;
  hiddenLevels: Set<string>;
  hiddenSystems: Set<string>;
  hideSpec: boolean;
  showPending: boolean;
  colorBy: ColorBy;
  xray: boolean;
  sec: { x: Sec; y: Sec; z: Sec };
  quality: Quality;
  measuring: boolean;
  points: V3[];
  unit: Unit;
  view: View;
  dimsOn: boolean;
  overlay: { url: string | null; opacity: number; scale: number; ox: number; oy: number };
  panel: null | 'about' | 'analysis' | 'credits';
  focusReq: number;
  /** 表示するモデル：写真照合モデル（Blender GLB）／解析用パラメトリックモデル */
  source: 'photo' | 'param';
  photoSel: PhotoInfo | null;
  photoIndex: PhotoInfo[];
  photoError: string | null;
  photoBox: [number[], number[]] | null;
  photoLoading: boolean;
  set: (p: Partial<S>) => void;
  toggle: (k: 'hiddenLevels' | 'hiddenSystems' | 'hidden', v: string) => void;
}

export const useStore = create<S>((set) => ({
  mood:'mist', details:true, split:false, sidebar: typeof window==='undefined'||window.innerWidth>760, resetView:0, shot:{view:'walk'}, match:false, region:0, blend:.5, difference:false,
  lang: 'ja',
  mode: 'assembly',
  T: 0,
  playing: 0,
  speed: 2,
  explode: 0.6,
  selected: null,
  hover: null,
  isolate: null,
  hidden: new Set(),
  hiddenLevels: new Set(),
  hiddenSystems: new Set(),
  hideSpec: false,
  showPending: false,
  colorBy: 'grade',
  xray: false,
  sec: { x: { on: false, v: 0, flip: false }, y: { on: false, v: 15000, flip: false }, z: { on: false, v: 0, flip: false } },
  quality: (typeof location!=='undefined' && ['ultra','balanced','performance'].includes(new URLSearchParams(location.search).get('quality') || '')) ? new URLSearchParams(location.search).get('quality') as Quality : 'balanced',
  measuring: false,
  points: [],
  unit: 'mm',
  view: 'front',
  dimsOn: true,
  overlay: { url: null, opacity: 0.5, scale: 1, ox: 0, oy: 0 },
  panel: null,
  focusReq: 0,
  source: 'photo',
  photoSel: null,
  photoIndex: [],
  photoError: null,
  photoBox: null,
  photoLoading: false,
  set: (p) => set(s=>{
    const changedModel=(p.source && p.source!==s.source) ||
      (p.mode && ((p.mode==='load')!==(s.mode==='load')));
    const changedMode=p.mode && p.mode!==s.mode;
    const leaveMatch=p.mode || p.source || p.focusReq || p.playing || p.measuring ||
      p.T!==undefined || p.sec || p.isolate || p.xray || p.hideSpec || p.hidden || p.shot;
    return {
      ...(leaveMatch ? {match:false} : {}),
      ...(changedModel ? {hidden:new Set<string>(),hiddenLevels:new Set<string>(),hiddenSystems:new Set<string>(),
        isolate:null,hideSpec:false,hover:null,xray:false,playing:0 as const} : {}),
      ...(changedModel||changedMode ? {photoSel:null,photoBox:null,selected:null,measuring:false,points:[]} : {}),
      ...(p.measuring ? {playing:0 as const,photoSel:null,photoBox:null,selected:null} : {}),
      ...(p.playing || p.T!==undefined && p.T!==s.T ? {measuring:false,points:[]} : {}),
      ...p,
    };
  }),
  toggle: (k, v) =>
    set((s) => {
      const n = new Set(s[k]);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return { [k]: n, match:false, photoSel:null, photoBox:null,selected:null } as Partial<S>;
    }),
}));
