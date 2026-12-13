import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { useT, useL, type DictKey } from '../i18n';
import { model, getAnalysis, rerun } from '../model';
import { BUILDING, LEVELS, TYPES } from '../data/catalog';
import { PARAMS, SHAKU_MM } from '../data/params';
import { SOURCES } from '../data/sources';
import { Grade } from './InfoPanel';

export function Modals() {
  const panel = useStore((s) => s.panel);
  const set = useStore((s) => s.set);
  const t = useT();
  if (!panel) return null;
  return (
    <div className="modal-bg" onClick={() => set({ panel: null })}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t(panel)} onClick={(e) => e.stopPropagation()}>
        <button autoFocus className="x" onClick={() => set({ panel: null })}>{t('close')}</button>
        {panel === 'about' && <About />}
        {panel === 'analysis' && <Analysis />}
        {panel === 'credits' && <Credits />}
      </div>
    </div>
  );
}

function About() {
  const t = useT();
  const l = useL();
  const lang = useStore((s) => s.lang);
  return (
    <div>
      <h2>{l(BUILDING.name)}</h2>
      <p className="lead">{l(BUILDING.desc)}</p>
      <h3>{lang === 'ja' ? '構成' : 'Structure'}</h3>
      <dl className="levels">
        {Object.values(LEVELS).sort((a, b) => a.order - b.order).map((lv) => (
          <div key={lv.order}><dt>{l(lv.name)}</dt><dd>{l(lv.desc)}</dd></div>
        ))}
      </dl>
      <h3>{t('params')} · {lang==='ja'?'解析モデル':'Analytical model'}</h3>
      <table className="params">
        <thead><tr><th>{lang === 'ja' ? '項目' : 'Item'}</th><th>{lang === 'ja' ? '値' : 'Value'}</th><th>{lang === 'ja' ? '確度' : 'Grade'}</th><th>{t('sources')}</th><th>{lang === 'ja' ? '根拠・備考' : 'Basis / notes'}</th></tr></thead>
        <tbody>
          {Object.entries(PARAMS).map(([k, p]) => (
            <tr key={k}>
              <td>{l(p.label)}</td>
              <td className="num">{p.unit === 'mm' ? `${p.value.toLocaleString()} mm（${(p.value / SHAKU_MM).toFixed(2)} 尺）` : p.unit === 'ratio' ? p.value : `${p.value}`}</td>
              <td><Grade g={p.grade} /></td>
              <td className="mono">{p.sources.join(' ') || '—'}</td>
              <td>{l(p.note)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>{lang === 'ja' ? '解析モデルの部材種別' : 'Analytical model members'}</h3>
      <table className="params">
        <thead><tr><th>{lang === 'ja' ? '名称' : 'Name'}</th><th>{t('reading')}</th><th>{t('func')}</th><th>{lang === 'ja' ? '存在' : 'Exist.'}</th><th>{lang === 'ja' ? '寸法' : 'Dims'}</th><th>{lang === 'ja' ? '数' : 'Qty'}</th></tr></thead>
        <tbody>
          {Object.entries(TYPES).map(([k, ty]) => (
            <tr key={k}>
              <td>{l(ty.name)}</td><td>{ty.reading}</td><td>{l(ty.func)}</td>
              <td><Grade g={ty.existence} /></td><td><Grade g={ty.dims} /></td>
              <td className="num">{model.parts.filter((p) => p.type === k).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Analysis() {
  const t = useT();
  const l = useL();
  const lang = useStore((s) => s.lang);
  const set = useStore((s) => s.set);
  const [a, setA] = useState(getAnalysis);
  const joints = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of model.connections) m.set(c.joint, (m.get(c.joint) ?? 0) + 1);
    return [...m.entries()];
  }, [a]);
  const deps = useMemo(() => model.groups.map((g) => {
    const pre = new Set<number>();
    for (const id of g.parts) for (const q of model.conn.get(id)?.keys() ?? []) {
      const k = model.byId.get(q)!.group;
      if (k < g.index) pre.add(k);
    }
    return { g, pre: [...pre].sort((x, y) => x - y) };
  }), [a]);
  const st = a.issues.filter((i) => i.kind === 'static').length;
  const sw = a.issues.filter((i) => i.kind === 'sweep').length;
  return (
    <div>
      <h2>{t('analysis')} · {lang==='ja'?'解析モデル':'Analytical model'}</h2>
      <div className="stats">
        <div><b>{model.parts.length}</b><span>{t('parts')}</span></div>
        <div><b>{model.groups.length}</b><span>{t('groups')}</span></div>
        <div><b>{model.connections.length}</b><span>{t('conns')}</span></div>
        <div className={st ? 'bad' : 'good'}><b>{st}</b><span>{t('staticHit')}</span></div>
        <div className={sw ? 'bad' : 'good'}><b>{sw}</b><span>{t('sweep')}</span></div>
      </div>
      <p className="muted">
        {lang === 'ja'
          ? `全部材を有向境界箱（OBB）で表し、分離軸判定で重なりを調べた。重なりは部材種別ごとの仕口規則に当てはまるものだけを接合として認め、それ以外を干渉とする。分解は組立の逆順に行い、各部材を取り外し方向へ 100 mm 刻みで動かして、その時点で残っている部材との干渉を調べた（貫穴を通る材と、接合相手は除く）。所要 ${a.ms.toFixed(0)} ms、${a.sweepSteps.toLocaleString()} 刻み。`
          : `Every member is an oriented bounding box tested with the separating-axis theorem. Overlaps are accepted as joints only where a type-pair joint rule applies; all others are collisions. Disassembly runs in reverse assembly order, moving each member along its removal direction in 100 mm steps and testing it against the members still in place (excluding pillars it passes through and its joint partners). ${a.ms.toFixed(0)} ms, ${a.sweepSteps.toLocaleString()} steps.`}
      </p>
      <button onClick={() => setA(rerun())}>{t('runCheck')}</button>
      <h3>{t('joints')}</h3>
      <ul className="inline">{joints.map(([j, n]) => <li key={j}>{t(`joint_${j}` as DictKey)} <b>{n}</b></li>)}</ul>
      {a.issues.length > 0 && (
        <>
          <h3>{t('issues')}</h3>
          <ul className="issues">
            {a.issues.slice(0, 200).map((i, k) => (
              <li key={k}>
                <button className="chip" onClick={() => set({ selected: i.a, panel: null })}>{i.a}</button> × <button className="chip" onClick={() => set({ selected: i.b, panel: null })}>{i.b}</button>
                {i.kind === 'sweep' ? `（${i.at} mm）` : ''}
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>{t('groupGraph')}</h3>
      <table className="params deps">
        <tbody>
          {deps.map(({ g, pre }) => (
            <tr key={g.index}>
              <td className="num">{g.index + 1}</td>
              <td>{l(g.label)}</td>
              <td className="num">{g.parts.length}</td>
              <td className="mono">{pre.length ? `${t('dependsOn')} ${pre.map((x) => x + 1).join(', ')}` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Credits() {
  const l = useL();
  const lang = useStore((s) => s.lang);
  return (
    <div>
      <h2>{lang === 'ja' ? '典拠と利用条件' : 'Sources and terms'}</h2>
      <p className="small"><a href={import.meta.env.BASE_URL+'photo/sources.json'} target="_blank" rel="noreferrer">{lang==='ja'?'復元模型の図面・写真・素材の出典':'Survey drawings, photographs and texture credits'}</a></p>
      <p>C10 · <a href="https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg" target="_blank" rel="noreferrer">Todaiji16st3200.jpg</a> · 663highland · <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noreferrer">CC BY 2.5</a> · 3200 × 2130</p>
      <ul className="credits">
        {SOURCES.map((s) => (
          <li key={s.id}>
            <div><span className="mono">{s.id}</span> <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>{s.author ? `　${s.author}` : ''}{s.year ? `（${s.year}）` : ''}</div>
            <div className="small">{lang === 'ja' ? '参照範囲' : 'Read'}：{l(s.accessed)}　／　{lang === 'ja' ? '扱い' : 'Use'}：{l(s.license)}</div>
            <div className="small">{lang === 'ja' ? '用いた内容' : 'Used for'}：{l(s.usedFor)}</div>
          </li>
        ))}
      </ul>
      <h3>{lang === 'ja' ? 'ソフトウェア' : 'Software'}</h3>
      <p className="small">React, three.js, @react-three/fiber, @react-three/drei, zustand, Vite — MIT License.</p>
    </div>
  );
}
