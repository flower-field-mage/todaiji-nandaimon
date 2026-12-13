import { useStore, type Unit, type View } from '../store';
import { useT, useL } from '../i18n';
import { model, G } from '../model';
import { formatLen } from '../units';
import { PHOTO_ORDER } from '../viewer/photoAssembly';
import { sourceById } from '../data/sources';

function Playback({icon}:{icon:'pause'|'prev'|'next'|'play'|'rewind'}){
  return <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d={({pause:'M3 2h3v12H3z M10 2h3v12h-3z',prev:'M2 2h2v12H2z M5 8l9-6v12z',next:'M12 2h2v12h-2z M11 8L2 2v12z',play:'M3 1l11 7-11 7z',rewind:'M13 1L2 8l11 7z'})[icon]}/>
  </svg>;
}

export function BottomBar() {
  const t = useT();
  const l = useL();
  const s = useStore();
  const cur = Math.min(G - 1, Math.floor(s.T));
  const staged = s.source === 'photo' ? PHOTO_ORDER : model.groups;
  const steps = staged.length;
  const jump=(n:number)=> s.set({T: Math.max(0,Math.min(steps,n))*G/steps,playing:0});
  const stepLabel = s.T <= 0 ? t('notStarted') : s.T >= G ? t('complete') : s.source === 'photo' ? (s.isolate && [...s.isolate].some(k=>k.startsWith('joint:')) ? t('studyPath') : PHOTO_ORDER[Math.min(steps-1,Math.floor(s.T/G*steps))].slice(3)) : `${cur + 1} / ${G}　${l(model.groups[cur].label)}`;
  const s5 = sourceById('S5');
  const loadOverlay = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (s.overlay.url) URL.revokeObjectURL(s.overlay.url);
    s.set({ overlay: { ...s.overlay, url: URL.createObjectURL(f) } });
  };
  const ov = (p: Partial<typeof s.overlay>) => s.set({ overlay: { ...s.overlay, ...p } });
  return (
    <footer className={'bottom '+s.mode+(s.match?' matching':'')+(s.measuring?' measuring':'')}>
      <div className="tools">
        <button className={s.measuring ? 'on' : ''} onClick={() => s.set({ measuring: !s.measuring, points: [] })}>{t('measure')}</button>
        {s.measuring && <span className="hint">{t('measureOn')}</span>}
        {s.points.length > 0 && <button onClick={() => s.set({ points: [] })}>{t('clear')}</button>}
        {s.points.length === 2 && (
          <b className="measure-out">{formatLen(Math.hypot(s.points[0][0] - s.points[1][0], s.points[0][1] - s.points[1][1], s.points[0][2] - s.points[1][2]), s.unit)}</b>
        )}
        <span className="sep" />
        <span>{t('unit')}</span>
        <select aria-label={t('unit')} value={s.unit} onChange={(e) => s.set({ unit: e.target.value as Unit })}>
          <option value="mm">mm</option><option value="cm">cm</option><option value="m">m</option><option value="shaku">{s.lang === 'ja' ? '尺' : 'shaku (尺)'}</option>
        </select>
      </div>
      {s.match&&<div className="match-foot">C10　/　663highland · CC BY 2.5　<span>{s.lang==='ja'?'実景と復元モデル':'South elevation comparison'}</span></div>}
      {s.mode === 'assembly' && !s.match && (
        <div className="timeline">
          <div className="playback">
            <button onClick={()=>jump(Math.ceil(s.T/G*steps-1e-8)-1)} disabled={s.T<=0} title={t('stepPrev')}><Playback icon="prev"/></button>
            <button onClick={()=>s.set({playing:s.playing===-1?0:-1,T:s.T<=0?G:s.T})} title={t('reverse')}><Playback icon={s.playing===-1?'pause':'rewind'}/></button>
            <button className="play" onClick={()=>s.set({playing:s.playing===1?0:1,T:s.T>=G?0:s.T})} title={t('play')}><Playback icon={s.playing===1?'pause':'play'}/></button>
            <button onClick={()=>jump(Math.floor(s.T/G*steps+1e-8)+1)} disabled={s.T>=G} title={t('stepNext')}><Playback icon="next"/></button>
          </div>
          <input type="range" aria-label={t('m_assembly')} min={0} max={G} step={0.001} value={s.T} onChange={e=>s.set({T:+e.target.value,playing:0})}/>
          <span className="step" title={stepLabel}>{stepLabel}</span>
          <select aria-label={t('speed')} value={s.speed} onChange={(e) => s.set({ speed: +e.target.value })}>
            {[0.5, 1, 2, 4, 8].map((v) => <option key={v} value={v}>×{v}</option>)}
          </select>
        </div>
      )}
      {s.mode === 'explode' && (
        <div className="timeline">
          <span>{t('explodeAmt')}</span>
          <input type="range" min={0} max={1} step={0.01} value={s.explode} onChange={(e) => s.set({ explode: +e.target.value })} />
          <span className="num">{Math.round(s.explode * 100)}%</span>
        </div>
      )}
      {s.mode === 'drawing' && (
        <div className="timeline wrap">
          <span>{t('view')}</span>
          <div className="seg">
            {(['front', 'side', 'top'] as View[]).map((v) => <button key={v} className={s.view === v ? 'on' : ''} onClick={() => s.set({ view: v })}>{t(`v_${v}` as const)}</button>)}
          </div>
          <label><input type="checkbox" checked={s.dimsOn} onChange={(e) => s.set({ dimsOn: e.target.checked })} />{t('dimsShow')}</label>
          <span className="sep" />
          <span title={t('overlayNote')}>{t('overlay')}</span>
          <label className="file">{t('overlayLoad')}<input type="file" accept="image/*" onChange={loadOverlay} /></label>
          {s.overlay.url && (
            <>
              <span>{t('opacity')}</span><input type="range" min={0} max={1} step={0.05} value={s.overlay.opacity} onChange={(e) => ov({ opacity: +e.target.value })} />
              <span>{t('scale')}</span><input type="range" min={0.3} max={3} step={0.01} value={s.overlay.scale} onChange={(e) => ov({ scale: +e.target.value })} />
              <span>{t('offsetX')}</span><input type="range" min={-30} max={30} step={0.1} value={s.overlay.ox} onChange={(e) => ov({ ox: +e.target.value })} />
              <span>{t('offsetY')}</span><input type="range" min={-30} max={30} step={0.1} value={s.overlay.oy} onChange={(e) => ov({ oy: +e.target.value })} />
              <button onClick={() => { URL.revokeObjectURL(s.overlay.url!); ov({ url: null }); }}>{t('clear')}</button>
            </>
          )}
          {s5 && <a href={s5.url} target="_blank" rel="noreferrer">{t('drawingLink')}</a>}
        </div>
      )}
      {s.mode === 'load' && <div className="timeline"><span>{t('loadHint')}</span></div>}
    </footer>
  );
}
