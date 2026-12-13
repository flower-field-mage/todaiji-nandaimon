import { useEffect, useState } from 'react';
import { PhotoLayer } from './ui/PhotoStudy';
import { TopBar } from './ui/TopBar';
import { LeftPanel } from './ui/LeftPanel';
import { InfoPanel } from './ui/InfoPanel';
import { BottomBar } from './ui/BottomBar';
import { Modals } from './ui/Modals';
import { Legend } from './ui/Legend';
import { RenderBoundary } from './viewer/RenderBoundary';
import { Viewer } from './viewer/Scene';
import { useStore } from './store';
import { G } from './model';

export default function App() {
  const [expanded,expand]=useState(false);
  const sidebar=useStore(s=>s.sidebar);
  const jp=useStore(s=>s.lang==='ja');
  useEffect(()=>useStore.getState().set({T:G}),[]);
  const lang = useStore((s) => s.lang);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'ja' ? '東大寺南大門 部材単位デジタルツイン' : 'Tōdai-ji Nandaimon — Digital Twin';
  }, [lang]);
  useEffect(() => {

    const k = (e: KeyboardEvent) => {
      const s=useStore.getState();
      if(e.key==='Escape'){
        if(s.panel)s.set({panel:null});
        else if(expanded)expand(false);
        else if(s.match)s.set({match:false});
        else s.set({selected:null,photoSel:null,photoBox:null,measuring:false,points:[]});
        return;
      }
      if(s.match||s.panel||['INPUT','BUTTON','SELECT','SUMMARY'].includes((e.target as HTMLElement).tagName))return;
      if (e.key === ' ' && s.mode === 'assembly') { e.preventDefault(); s.set({ playing: s.playing ? 0 : 1, T: s.T >= G ? 0 : s.T }); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [expanded]);
  return (
    <div className={'app'+(expanded?' expanded':'')+(sidebar?'':' folded')}>
      <TopBar />
      <div className="main">
        <LeftPanel />
        <div className="stage">
          <RenderBoundary lang={lang}><Viewer /></RenderBoundary>
          <PhotoLayer />
          <Legend />
          <SceneTools />
          <button className="expand" aria-pressed={expanded} onClick={()=>expand(!expanded)}
            title={lang==='ja'?(expanded?'操作パネルを表示':'全画面表示'):(expanded?'Show controls':'Expand view')}>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d={expanded?'M2 7h5V2 M13 2v5h5 M2 13h5v5 M13 18v-5h5':'M2 7V2h5 M13 2h5v5 M2 13v5h5 M13 18h5v-5'}/>
            </svg>
          </button>
        </div>
        <InfoPanel />
      </div>
      <BottomBar />
      <Modals />
    </div>
  );
}

function SceneTools(){
  const jp=useStore(s=>s.lang==='ja');
  const sidebar=useStore(s=>s.sidebar);
  const match=useStore(s=>s.match);
  const loading=useStore(s=>s.source==='photo'&&s.mode!=='load'&&s.photoLoading);
  const error=useStore(s=>s.source==='photo'&&s.mode!=='load'&&s.photoError);
  const edit=useStore(s=>s.set);
  const filtered=useStore(s=>s.isolate||s.hidden.size||s.hiddenLevels.size||s.hideSpec||s.xray||Object.values(s.sec).some(v=>v.on));
  function reset(){
    const s=useStore.getState();
    edit({resetView:s.resetView+1,T:G,playing:0,isolate:null,hidden:new Set(),hiddenLevels:new Set(),hiddenSystems:new Set(),hideSpec:false,xray:false,points:[],measuring:false,selected:null,photoSel:null,photoBox:null,
      sec:{x:{on:false,v:0,flip:false},y:{on:false,v:15000,flip:false},z:{on:false,v:0,flip:false}}});
  }
  return <>
    {!sidebar&&<button className="reopen" aria-controls="study-tools" onClick={()=>edit({sidebar:true})}>
      <svg viewBox="0 0 20 20" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="1.5"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M7 3v14m4-10 3 3-3 3"/></svg>
      {jp?'操作':'Tools'}
    </button>}
    {!match&&<button className="reset" onClick={reset} title={jp?'全体を表示し、視点をリセット':'Restore all and reset camera'}>
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M3 3v5h5M3.3 8a7 7 0 1 1 1 6"/>
      </svg>{filtered?(jp?'全体表示':'Show all'):null}
    </button>}
    {loading&&<div className="load-note" role="status">{jp?'部材を読み込み中…':'Loading members…'}</div>}
    {error&&<div className="load-note" role="alert">{error} <button onClick={()=>edit({source:'param'})}>{jp?'解析モデルへ':'Use analytical model'}</button></div>}
  </>
}
