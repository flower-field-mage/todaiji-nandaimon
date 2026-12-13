import { useMemo, useState } from 'react';
import { useStore, type ColorBy, type Quality } from '../store';
import { useT, useL } from '../i18n';
import { model } from '../model';
import { LEVELS, SYSTEMS, TYPES, type LevelKey } from '../data/catalog';
import { PhotoTools } from './PhotoStudy';
import { PHOTO_ORDER } from '../viewer/PhotoModel';

export function LeftPanel() {
  const t = useT();
  const l = useL();
  const state=useStore();
  const s=state.mode==='load'?{...state,source:'param' as const}:state;
  const jp=s.lang==='ja';
  const [q, setQ] = useState('');
  const [openLv, setOpenLv] = useState<Set<string>>(new Set(['jikubu']));
  const tree = useMemo(() => {
    const out: Record<string, Record<string, Record<string, string[]>>> = {};
    for (const p of model.parts) ((out[p.level] ??= {})[p.system] ??= {})[p.type] ??= [];
    for (const p of model.parts) out[p.level][p.system][p.type].push(p.id);
    return out;
  }, []);
  const hits = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    return model.parts.filter((p) => p.id.toLowerCase().includes(k) || TYPES[p.type].name.ja.includes(q) || TYPES[p.type].name.en.toLowerCase().includes(k) || p.tag.ja.includes(q) || TYPES[p.type].reading.includes(q)).slice(0, 40);
  }, [q]);
  const photoHits = useMemo(() => {
    const term=q.trim().toLowerCase();
    if (!term || s.source!=='photo') return [];
    return s.photoIndex.filter(p=>[p.key,p.jp,p.name,...p.jointKeys].some(value=>value.toLowerCase().includes(term)))
      .sort((a,b)=>Number(b.joint===q)-Number(a.joint===q)).slice(0,40);
  },[q,s.source,s.photoIndex]);
  const levels = (Object.keys(LEVELS) as LevelKey[]).sort((a, b) => LEVELS[a].order - LEVELS[b].order);
  const secRow = (k: 'x' | 'y' | 'z', min: number, max: number) => {
    const v = s.sec[k];
    const upd = (p: Partial<typeof v>) => s.set({ sec: { ...s.sec, [k]: { ...v, ...p } } });
    return (
      <div className="row sec" key={k}>
        <label><input type="checkbox" checked={v.on} onChange={(e) => upd({ on: e.target.checked })} />{t(`sec_${k}` as const)}</label>
        <input type="range" min={min} max={max} step={50} value={v.v} disabled={!v.on} onChange={(e) => upd({ v: +e.target.value })} />
        <span className="num">{(v.v / 1000).toFixed(2)} m</span>
        <label className="small"><input type="checkbox" checked={v.flip} disabled={!v.on} onChange={(e) => upd({ flip: e.target.checked })} />{t('flip')}</label>
      </div>
    );
  };
  return (
    <aside className="left" id="study-tools">
      <section className="model-select">
        <h3>{jp?'モデル':'Model'}
          <button className="fold" title={jp?'パネルを閉じる':'Close tools'} onClick={()=>s.set({sidebar:false})}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M7 3v14m7-10-3 3 3 3"/></svg>
          </button>
        </h3>
        {s.mode==='load'?<p className="help">{jp?'荷重伝達は解析用モデルで表示します。':'Load paths use the analytical model.'}</p>:
          <div className="seg" aria-label={t('source')}>
            {(['photo','param'] as const).map(k=><button key={k} aria-pressed={s.source===k} title={t('src_note')} className={s.source===k?'on':''} onClick={()=>{setQ('');s.set({source:k,playing:0})}}>
              {k==='photo'?(jp?'写真照合':'Photo'):(jp?'構造解析':'Analytical')}
            </button>)}
          </div>}
      </section>
      <PhotoTools />
      <section>
        <input className="search" type="search" aria-label={t('search')} placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
        {s.source==='photo' && photoHits.length>0 && <ul className="hits">{photoHits.map(p=><li key={p.key} onClick={()=>{
          const lo=p.center!.map((v,i)=>v-p.size![i]/2), hi=p.center!.map((v,i)=>v+p.size![i]/2);
          s.set({photoSel:p,photoBox:[lo,hi],selected:null,focusReq:s.focusReq+1,sidebar:window.innerWidth>760});
          setQ('');
        }}><b>{p.jp}</b><br/><small>{p.name} {p.joint}</small></li>)}</ul>}
        {s.source==='param' && hits.length > 0 && (
          <ul className="hits">
            {hits.map((p) => (
              <li key={p.id} className={s.selected === p.id ? 'on' : ''} onClick={() => s.set({ selected: p.id, focusReq: s.focusReq + 1 })}>
                <b>{l(TYPES[p.type].name)}</b> <span className="mono">{p.id}</span><br /><small>{l(p.tag)}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
      {s.source === 'photo' && (
        <details className="layers">
          <summary>{t('ph_cats')}<span>{PHOTO_ORDER.filter(c=>!s.hiddenLevels.has(c)).length} / {PHOTO_ORDER.length}</span></summary>
          <ul className="tree">
            {PHOTO_ORDER.map((c) => (
              <li key={c}><div className="node"><label><input type="checkbox" checked={!s.hiddenLevels.has(c)} onChange={() => s.toggle('hiddenLevels', c)} />{c.replace(/^\d+_/, '')}</label></div></li>
            ))}
          </ul>
          {(s.isolate||s.hidden.size>0||s.hiddenLevels.size>0)&&<button className="wide" onClick={()=>s.set({isolate:null,hidden:new Set(),hiddenLevels:new Set()})}>{t('showAll')}</button>}
        </details>
      )}
      {s.source === 'param' && (<>
      <section>
        <h3>{t('tree')}</h3>
        <ul className="tree">
          {levels.filter((lv) => tree[lv]).map((lv) => (
            <li key={lv}>
              <div className="node">
                <input type="checkbox" checked={!s.hiddenLevels.has(lv)} onChange={() => s.toggle('hiddenLevels', lv)} />
                <span className="caret" onClick={() => { const n = new Set(openLv); n.has(lv) ? n.delete(lv) : n.add(lv); setOpenLv(n); }}>{openLv.has(lv) ? '▾' : '▸'}</span>
                <span onClick={() => { const n = new Set(openLv); n.has(lv) ? n.delete(lv) : n.add(lv); setOpenLv(n); }}>{l(LEVELS[lv].name)}</span>
              </div>
              {openLv.has(lv) && (
                <ul>
                  {Object.entries(tree[lv]).map(([sys, types]) => (
                    <li key={sys}>
                      <div className="node sys"><i style={{ background: SYSTEMS[sys as keyof typeof SYSTEMS].color }} />{l(SYSTEMS[sys as keyof typeof SYSTEMS].name)}</div>
                      <ul>
                        {Object.entries(types).map(([ty, ids]) => (
                          <li key={ty} className="leaf" title={l(TYPES[ty as keyof typeof TYPES].func)}
                            onClick={() => s.set({ isolate: s.isolate && ids.every((i) => s.isolate!.has(i)) && s.isolate.size === ids.length ? null : new Set(ids) })}>
                            {l(TYPES[ty as keyof typeof TYPES].name)} <span className="cnt">{ids.length}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        {s.isolate && <button className="wide" onClick={() => s.set({ isolate: null })}>{t('showAll')}</button>}
        {s.hidden.size > 0 && <button className="wide" onClick={() => s.set({ hidden: new Set() })}>{t('showAll')}（{s.hidden.size}）</button>}
      </section>
      </>)}
      <section>
        <h3>{t('filters')}</h3>
        {s.source === 'param' && <div className="row">
          <span>{t('colorBy')}</span>
          <select value={s.colorBy} onChange={(e) => s.set({ colorBy: e.target.value as ColorBy })}>
            {(['grade', 'existence', 'system', 'material'] as const).map((c) => <option key={c} value={c}>{t(`c_${c}` as const)}</option>)}
          </select>
        </div>}
        <label className="row"><input type="checkbox" checked={s.hideSpec} onChange={(e) => s.set({ hideSpec: e.target.checked })} />{s.source === 'photo' ? t('hideD') : t('hideSpec')}</label>
        <label className="row"><input type="checkbox" checked={s.xray} onChange={(e) => s.set({ xray: e.target.checked })} />{t('xray')}</label>
        {s.source === 'param' && s.mode === 'assembly' && <label className="row"><input type="checkbox" checked={s.showPending} onChange={(e) => s.set({ showPending: e.target.checked })} />{t('showPending')}</label>}
      </section>
      <details className="cut">
        <summary>{t('section')}<span>{Object.values(s.sec).filter(v=>v.on).length||''}</span></summary>
        {secRow('x', -22000, 22000)}
        {secRow('y', -1000, 27000)}
        {secRow('z', -13000, 13000)}
      </details>
      <section>
        <h3>{t('quality')}</h3>
        <div className="seg">
          {(['ultra', 'balanced', 'performance'] as Quality[]).map((k) => (
            <button key={k} className={s.quality === k ? 'on' : ''} onClick={() => s.set({ quality: k })}>{t(`q_${k}` as const)}</button>
          ))}
        </div>
      </section>
      <p className="help">{t('help')}</p>
    </aside>
  );
}
