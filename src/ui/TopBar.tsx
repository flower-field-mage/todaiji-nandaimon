import { useEffect, useRef, useState } from 'react';
import { useStore, type Mode } from '../store';
import { useT } from '../i18n';
import { downloadAsset } from '../viewer/assetFiles';
import { exportCSV, exportGLB, exportJSON, exportParts, exportPNG, exportSources, exportTree } from '../export';

export function TopBar() {
  const t = useT();
  const mode = useStore((s) => s.mode);
  const lang = useStore((s) => s.lang);
  const set = useStore((s) => s.set);
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [library,showLibrary]=useState(false);
  const tools=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const close=()=>{setOpen(false);showLibrary(false)};
    const pointer=(e:PointerEvent)=>{if(!tools.current?.contains(e.target as Node))close()};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close()};
    document.addEventListener('pointerdown',pointer);
    document.addEventListener('keydown',key);
    return ()=>{document.removeEventListener('pointerdown',pointer);document.removeEventListener('keydown',key)};
  },[]);
  const source=useStore(s=>s.source);
  const isAsset=source==='photo' && mode!=='load';
  const asset=(name:string) => run(()=>downloadAsset(name));
  const modes: Mode[] = ['assembly', 'explode', 'drawing', 'load'];
  const run = async (f: () => unknown | Promise<unknown>) => {
    setBusy(t('exporting'));
    try { await f(); } finally { setBusy(null); setOpen(false); }
  };
  return (
    <header className="topbar">
      <div className="brand" title={t('appTitle')}>
        <svg viewBox="0 0 46 46" width="38" height="38" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round">
          <path d="M3 11q20 6 40 0l-6 6H9zM3 22q20 5 40 0l-5 5H8zM10 17v6m26-6v6M15 17v6m16-6v6M20 17v6m6-6v6M10 27v10m26-10v10M17 27v10m12-10v10M7 37h32M5 40h36M13 10l3-3h14l3 3"/>
        </svg>
        <div><div className="title">{lang==='ja'?'東大寺 南大門':'Tōdai-ji Nandaimon'}</div>
        <div className="sub">{lang==='ja'?'TŌDAI-JI   /   NANDAIMON':'NARA   /   JAPAN'}</div></div>
      </div>
      <nav className="modes" aria-label={t('mode')}>
        {modes.map((m) => (
          <button key={m} aria-pressed={m===mode} className={mode === m ? 'on' : ''} onClick={() => set({ mode: m, playing: 0 })}>
            {t(`m_${m}` as const)}
          </button>
        ))}
      </nav>
      <div className="right" ref={tools}>
        <div className="menu">
          <button aria-expanded={library} onClick={()=>{setOpen(false);showLibrary(!library)}}>{lang==='ja'?'資料':'Reference'} <small>⌄</small></button>
          {library&&<div className="dropdown">
            {(['about','analysis','credits'] as const).map(panel=><button key={panel} onClick={()=>{showLibrary(false);set({panel})}}>{t(panel)}</button>)}
          </div>}
        </div>
        {import.meta.env.MODE !== 'artifact' && <div className="menu">
          <button aria-expanded={open} onClick={() => {showLibrary(false);setOpen(!open)}}>{busy ?? (lang==='ja'?'書き出し':'Export')} <small>⌄</small></button>
          {open && (
            <div className="dropdown">
              <button onClick={() => isAsset ? asset('nandaimon_complete.glb') : run(exportGLB)}>{t('ex_glb')}{isAsset ? (lang==='ja'?'（原本）':' (original)') : ''}</button>
              {!isAsset && <button onClick={() => run(() => exportParts((k, n) => setBusy(`${t('exporting')} ${k}/${n}`)))}>{t('ex_parts')}</button>}
              <button onClick={() => isAsset ? asset('members.csv') : run(exportCSV)}>{t('ex_csv')}</button>
              <button onClick={() => isAsset ? asset('members.json') : run(exportJSON)}>{t('ex_json')}</button>
              <button onClick={() => isAsset ? asset('hierarchy.json') : run(exportTree)}>{t('ex_tree')}</button>
              <button onClick={() => isAsset ? asset('sources.json') : run(exportSources)}>{t('ex_src')}</button>
              <button onClick={() => run(exportPNG)}>{t('ex_png')}</button>
            </div>
          )}
        </div>}
        <button className="lang" title={t('lang')} aria-label={t('lang')} onClick={() => {setOpen(false);showLibrary(false);set({lang:lang==='ja'?'en':'ja'})}}>{lang==='ja'?'EN':'日本語'}</button>
      </div>
    </header>
  );
}
