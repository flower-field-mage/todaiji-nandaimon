import { useStore, type Mood, type Shot } from '../store';
import { frame, regions } from '../viewer/c10';
import { assembled } from '../viewer/photoAssembly';
import { G } from '../model';

const shots: [Shot,string,string][] = [
  ['walk','南参道','Approach'],['front','南正面','Front'],['court','南東','Southeast'],['north','北正面','North'],
  ['brackets','挿肘木','Brackets'],['lantern','仁王間','Niō bay'],['under','門下','Passage'],['roof','屋根','Roof']
];
const lighting:[Mood,string,string][]=[['mist','薄霞','Haze'],['cloud','曇天','Cloud'],['dusk','夕景','Dusk']];
export function PhotoTools() {
  const s = useStore();
  const jp=s.lang==='ja', full=assembled(s,G)&&!s.measuring;
  if(s.source!=='photo' || s.mode==='drawing' || s.mode==='load') return null;
  return <section className="photo-tools">
    {s.mode==='assembly' && <>
      {!s.match && <>
        <h3>{jp?'視点':'Viewpoints'}</h3>
        <div className="shots">{shots.map(([view,j,e],i)=>
          <button key={view} aria-pressed={view===s.shot.view} onClick={()=>s.set({shot:{view},match:false,photoSel:null,photoBox:null,sidebar:window.innerWidth>760})}>
            <span aria-hidden="true">0{i+1}</span>{jp?j:e}
          </button>)}</div>
      </>}
      <button className={'wide match-button '+(s.match?'on':'')} aria-pressed={s.match}
        onClick={()=>s.match?s.set({match:false}):s.set({match:true,playing:0,T:G,photoSel:null,photoBox:null,region:0,blend:.5,difference:false,split:false,measuring:false,points:[],isolate:null,hidden:new Set(),hiddenLevels:new Set(),xray:false,hideSpec:false,
          sec:{x:{...s.sec.x,on:false},y:{...s.sec.y,on:false},z:{...s.sec.z,on:false}}})}>
        <svg viewBox="0 0 20 16" width="17" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="1" y="3" width="18" height="12" rx="2"/><circle cx="10" cy="9" r="3.5"/><path d="M6 3 L7 1 H13 L14 3"/>
        </svg>
        {s.match?(jp?'写真照合を終了':'Exit matching'):(jp?'写真照合 · 南正面':'Compare south photo')}
      </button>
      {s.match && <div className="match-settings">
        <div className="areas">{regions.map((r,i)=><button key={i} aria-pressed={i===s.region}
          onClick={()=>s.set({region:i})}>{r[s.lang]}</button>)}</div>
        <div className="ends">
          <button aria-pressed={!s.split&&!s.difference} onClick={()=>s.set({split:false,blend:.5,difference:false})}>{jp?'重ねる':'Blend'}</button>
          <button aria-pressed={s.split} onClick={()=>s.set({split:true,blend:.5,difference:false})}>{jp?'左右':'Split'}</button>
          <button aria-pressed={s.difference} onClick={()=>s.set({split:false,difference:true,blend:1})}>{jp?'差分':'Diff'}</button>
        </div>
        <label className="blend">{s.split?(jp?'境界線':'Divider'):(jp?'写真の濃度':'Photo opacity')} <b>{Math.round(100*s.blend)}%</b>
          <input type="range" min="0" max="1" step=".01" value={s.blend} onChange={e=>s.set({blend:+e.target.value})}/>
        </label>
        <div className="extremes">
          <button onClick={()=>s.set({blend:0,difference:false})}>3D</button>
          <button onClick={()=>s.set({blend:1,difference:false})}>{jp?'写真':'Photo'}</button>
        </div>
      </div>}
      <label className="refine">
        <input type="checkbox" checked={s.details&&full} disabled={!full} onChange={e=>s.set({details:e.target.checked})}/>
        {jp?'写真からの補足（推定）':'Inferred details'}
      </label>
      {!full && <p className="help">{jp?'全体組立時のみ。計測時は原形を表示。':'Available on the complete assembly outside measurement mode.'}</p>}
      {s.match && <div className="match-settings notes">
        <p>{jp?'全域で同じカメラを使用。24点の推定誤差は RMS 7.24 px（幅797 px換算）。':'One camera for all crops. 24 landmarks, RMS 7.24 px at 797 px width.'}</p>
        <p>{jp?'補足は提灯の取付高と細部、連子の奥と基壇。照合用の推定で、仁王像は未復元。':'The fittings, lantern height, window recesses and base trim are inferred. The Niō statues are not modelled.'}</p>
        <a href="https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg" rel="noreferrer" target="_blank">C10 · 663highland</a> · <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noreferrer">CC BY 2.5</a>
        <br/><a href={import.meta.env.BASE_URL+'validation/comparisons/index.html'} target="_blank" rel="noreferrer">{jp?'既存の比較写真一覧':'Archived comparisons'}</a>
      </div>}
    </>}
    <h3>{jp?'光と背景':'Light and sky'}</h3>
    <div className="moods">{lighting.map(([k,j,e])=><button key={k} aria-pressed={s.mood===k} onClick={()=>s.set({mood:k})}>
      <i className={k}/>{jp?j:e}
    </button>)}</div>
  </section>;
}

export function PhotoLayer() {
  const match=useStore(s=>s.match);
  const region=useStore(s=>s.region);
  const blend=useStore(s=>s.blend);
  const difference=useStore(s=>s.difference);
  const split=useStore(s=>s.split);
  const lang=useStore(s=>s.lang);
  const set=useStore(s=>s.set);
  if(!match) return null;
  const {x,y,w,h}=regions[region];
  return <>
    <svg className="c10" aria-label={lang==='ja'?'南正面の実景':'South facade photograph'} viewBox={[x-w/2,y-h/2,w,h].join(' ')}
      style={{opacity:split?1:blend,clipPath:split?'inset(0 '+(100-100*blend)+'% 0 0)':undefined,mixBlendMode:difference?'difference':'normal'}}>
      <image width={frame.w} height={frame.h} href={import.meta.env.BASE_URL+'validation/Todaiji16st3200.jpg'} preserveAspectRatio="none"/>
    </svg>
    <div className="compare-mask" aria-hidden="true"/>
    {split && <>
      <div className="divider" style={{left:100*blend+'%'}}><span>‹ ›</span></div>
      <input className="wipe" aria-label={lang==='ja'?'境界線を移動':'Move divider'} type="range" min="0" max="1" step=".001" value={blend} onChange={e=>set({blend:+e.target.value})}/>
    </>}
    <button className="exit-match" onClick={()=>set({match:false})}>{lang==='ja'?'照合を終了':'Exit matching'}　×</button>
  </>;
}
