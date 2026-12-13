import { useStore } from '../store';
import { useT, useL, type DictKey } from '../i18n';
import { model } from '../model';
import { TYPES, LEVELS, SYSTEMS, MATERIALS } from '../data/catalog';
import { sourceById } from '../data/sources';
import { dependencies, dependents } from '../engine/collision';
import { formatLen } from '../units';
import { cross, sub, dot, len, norm, type V3 } from '../engine/math';
import type { Part, JointKey } from '../engine/types';
import { GRADE_COLOR } from '../viewer/common';

function volume(p: Part): number {
  if (p.shape === 'box') return (p.size[0] * p.size[1] * p.size[2]) / 1e9;
  if (p.shape === 'cyl') {
    const R = p.size[0] / 2, r = p.size[2] / 2, h = p.size[1];
    return (Math.PI * h * (R * R + R * r + r * r)) / 3 / 1e9;
  }
  const o = p.outline!;
  let a: V3 = [0, 0, 0];
  for (let i = 1; i < o.length - 1; i++) {
    const c = cross(sub(o[i], o[0]), sub(o[i + 1], o[0]));
    a = [a[0] + c[0], a[1] + c[1], a[2] + c[2]];
  }
  const area = len(a) / 2;
  return (area * Math.abs(dot(p.extrude!, norm(a)))) / 1e9;
}

export function dirKey(d: V3): DictKey {
  if (d[1] > 0.9) return 'dir_up';
  if (d[1] < -0.9) return 'dir_down';
  if (d[0] > 0.9) return 'dir_e';
  if (d[0] < -0.9) return 'dir_w';
  if (d[2] > 0.9) return 'dir_s';
  if (d[2] < -0.9) return 'dir_n';
  return 'dir_out';
}

export function Grade({ g }: { g: string }) {
  return <span className="badge" style={{ background: GRADE_COLOR[g] }}>{g}</span>;
}

export function InfoPanel() {
  const t = useT();
  const l = useL();
  const sel = useStore((s) => s.selected);
  const unit = useStore((s) => s.unit);
  const set = useStore((s) => s.set);
  const st = useStore();
  const p = sel ? model.byId.get(sel) : null;
  const ps = useStore((s) => s.photoSel);
  const source = useStore((s) => s.source);
  const close=<button className="dismiss" title={t('close')} onClick={()=>set({selected:null,photoSel:null,photoBox:null})}>×</button>;
  if (st.mode!=='load' && source === 'photo' && ps && !p) return (
    <aside className="info">{close}
      <h2>{ps.jp}</h2>
      <p className="mono small">{ps.name}</p>
      <div className="actions">
        <button onClick={()=>set({isolate:new Set([ps.key])})}>{t('isolate')}</button>
        <button onClick={()=>set({isolate:new Set([ps.joint ? 'joint:'+ps.joint : ps.course!==undefined ? 'course:'+ps.category+':'+ps.face+':'+ps.course : 'category:'+ps.category])})}>{ps.joint ? t('jointGroup') : ps.course!==undefined ? t('isolateCourse'):t('isolateType')}</button>
        <button onClick={()=>set({focusReq:st.focusReq+1})}>{t('focus')}</button>
        <button onClick={()=>set({hidden:new Set([...st.hidden,ps.key]),photoSel:null,photoBox:null})}>{t('hide')}</button>
        {(st.isolate || st.hidden.size>0) && <button onClick={()=>set({isolate:null,hidden:new Set()})}>{t('showAll')}</button>}
      </div>
      <table className="kv"><tbody>
        {ps.size && <tr><th>{t('worldBounds')}</th><td>{ps.size.map(v=>formatLen(v*1000,unit)).join(' × ')}</td></tr>}
        {ps.jointKind && <tr><th>{t('joints')}</th><td>{ps.jointKind}</td></tr>}
        {ps.evidence && <tr><th>{t('desc')}</th><td>{ps.evidence}</td></tr>}
        <tr><th>{t('pathBasis')}</th><td>{ps.pathStatus==='literature_hypothesis'?t('studyPath'):t('displayPath')}</td></tr>
        <tr><th>{t('ph_category')}</th><td>{ps.category.replace(/^\d+_/, '')}</td></tr>
        <tr><th>{t('ph_grade')}</th><td><Grade g={ps.grade} /></td></tr>
        {ps.course!==undefined && <tr><th>{t('tileAddress')}</th><td>{(st.lang==='ja'?['南','北','東','西']:['South','North','East','West'])[ps.face!]} · {ps.lane} · {ps.course}</td></tr>}
        {ps.count ? <tr><th>{t('ph_count')}</th><td>{ps.count}</td></tr> : null}
        <tr><th>{t('ph_src')}</th><td>{ps.src || (st.lang==='ja'?'典拠未登録':'Source not recorded')}{ps.name.startsWith('壁_') && <p>{st.lang==='ja'?'南面の外観参照は C10。壁の厚さ・納まりは推定。':'C10 shows the south facade. Wall depth and details are estimates.'}</p>}{ps.name.includes('南面提灯') && <p>{st.lang==='ja'?'原本の寸法を表示。写真補足では取付位置を約36 cm高く推定。計測時は原形。':'Original dimensions. The optional photo study raises the mounting about 36 cm. Measure restores the original.'}</p>}</td></tr>
      </tbody></table>
    </aside>
  );
  if (!p) return <aside className="info empty"><p>{t('noSel')}</p></aside>;
  const ty = TYPES[p.type];
  const f = (mm: number) => formatLen(mm, unit);
  const conns = [...(model.conn.get(p.id)?.entries() ?? [])];
  const byJoint = new Map<JointKey, string[]>();
  for (const [id, j] of conns) byJoint.set(j, [...(byJoint.get(j) ?? []), id]);
  const pre = dependencies(model, p.id);
  const post = dependents(model, p.id);
  const g = model.groups[p.group];
  const mass = volume(p) * MATERIALS[p.material].density;
  const link = (id: string) => (
    <button key={id} className="chip" onClick={() => set({ selected: id })} title={l(TYPES[model.byId.get(id)!.type].name)}>
      {l(TYPES[model.byId.get(id)!.type].name)} <span className="mono">{id}</span>
    </button>
  );
  const gradeText = (k: string) => t(`g${k}` as DictKey);
  return (
    <aside className="info">{close}
      <div className="head">
        <div className="name">{l(ty.name)}</div>
        <div className="reading">{ty.reading}</div>
        <div className="mono id">{p.id}</div>
        <div className="loc">{l(p.tag)}</div>
      </div>
      <div className="actions">
        <button onClick={() => set({ isolate: new Set([p.id]) })}>{t('isolate')}</button>
        <button onClick={() => set({ isolate: new Set(model.parts.filter((q) => q.type === p.type).map((q) => q.id)) })}>{t('isolateType')}</button>
        <button onClick={() => { const h = new Set(st.hidden); h.add(p.id); set({ hidden: h, selected: null }); }}>{t('hide')}</button>
        <button onClick={() => set({ focusReq: st.focusReq + 1 })}>{t('focus')}</button>
        {(st.isolate || st.hidden.size > 0) && <button onClick={() => set({ isolate: null, hidden: new Set() })}>{t('showAll')}</button>}
      </div>
      <dl>
        <dt>{t('grade')}</dt><dd><Grade g={p.grade} /> {gradeText(p.grade)}</dd>
        <dt>{t('existence')}</dt><dd><Grade g={p.existence} /> {gradeText(p.existence)}</dd>
        <dt>{t('level')}</dt><dd>{l(LEVELS[p.level].name)}</dd>
        <dt>{t('system')}</dt><dd>{l(SYSTEMS[p.system].name)}</dd>
        <dt>{t('material')}</dt><dd>{l(MATERIALS[p.material].name)}</dd>
        <dt>{t('dims')}</dt>
        <dd>
          {p.shape === 'box' && <>{st.lang === 'ja' ? '長さ' : 'L'} {f(p.size[0])} × {st.lang === 'ja' ? '成' : 'D'} {f(p.size[1])} × {st.lang === 'ja' ? '幅' : 'W'} {f(p.size[2])}</>}
          {p.shape === 'cyl' && <>{st.lang === 'ja' ? '足元径' : 'Foot Ø'} {f(p.size[0])} / {st.lang === 'ja' ? '上部径' : 'Top Ø'} {f(p.size[2])} / {st.lang === 'ja' ? '長さ' : 'Length'} {f(p.size[1])}</>}
          {p.shape === 'prism' && <>{st.lang === 'ja' ? '外形' : 'Envelope'} {f(p.size[0])} × {f(p.size[1])} × {f(p.size[2])}</>}
        </dd>
        <dt>{t('center')}</dt><dd className="mono">x {f(p.pos[0])}<br />y {f(p.pos[1])}<br />z {f(p.pos[2])}</dd>
        <dt>{t('weight')}</dt><dd>{mass >= 1000 ? `${(mass / 1000).toFixed(1)} t` : `${Math.round(mass)} kg`}</dd>
        <dt>{t('assembly')}</dt><dd>{p.group + 1} / {model.groups.length}　{l(g.label)}</dd>
        <dt>{t('removal')}</dt><dd>{t(dirKey(p.removeDir))}　{f(p.removeDist)}{p.throughHoles?.length ? `（${t('joint_through')} ${p.throughHoles.length}）` : ''}</dd>
      </dl>
      <h4>{t('func')}</h4>
      <p>{l(ty.func)}</p>
      <h4>{t('desc')}</h4>
      <p>{l(ty.desc)}</p>
      <h4>{t('sources')}</h4>
      {p.sources.length ? (
        <ul className="srcs">
          {p.sources.map((id) => {
            const s = sourceById(id);
            if (!s) return null;
            return (
              <li key={id}>
                <span className="mono">{id}</span> <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                {s.author ? `（${s.author}${s.year ? `、${s.year}` : ''}）` : ''}<br /><small>{l(s.usedFor)}</small>
              </li>
            );
          })}
        </ul>
      ) : <p className="muted">{t('noSource')}</p>}
      <h4>{t('joints')}（{conns.length}）</h4>
      {[...byJoint.entries()].map(([j, ids]) => (
        <div key={j} className="joint">
          <div className="jname">{t(`joint_${j}` as DictKey)}</div>
          <div className="chips">{ids.slice(0, 24).map(link)}{ids.length > 24 && <span className="muted">…+{ids.length - 24}</span>}</div>
        </div>
      ))}
      <h4>{t('prereq')}（{pre.length}）</h4>
      <div className="chips">{pre.slice(0, 24).map(link)}</div>
      <h4>{t('after')}（{post.length}）</h4>
      <div className="chips">{post.slice(0, 24).map(link)}{post.length > 24 && <span className="muted">…+{post.length - 24}</span>}</div>
    </aside>
  );
}
