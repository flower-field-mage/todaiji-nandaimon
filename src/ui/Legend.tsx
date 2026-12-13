import { useStore } from '../store';
import { useT, useL } from '../i18n';
import { GRADE_COLOR, LOAD_RAMP } from '../viewer/common';
import { SYSTEMS, MATERIALS } from '../data/catalog';

export function Legend() {
  const t = useT();
  const l = useL();
  const by = useStore((s) => s.colorBy);
  const mode = useStore((s) => s.mode);
  const source = useStore(s=>s.source);
  if ((source === 'photo' && mode !== 'load') || mode === 'drawing') return null;
  let items: Array<[string, string]>;
  let title: string = t('legend');
  if (mode === 'load') {
    title = t('loadLegend');
    return (
      <div className="legend">
        <div className="lt">{title}</div>
        <div className="ramp" style={{ background: `linear-gradient(90deg, ${LOAD_RAMP.join(',')})` }} />
        <div className="ramp-l"><span>{t('loadTop')}</span><span>{t('loadBottom')}</span></div>
      </div>
    );
  }
  if (by === 'grade' || by === 'existence') items = (['A', 'B', 'C', 'D'] as const).map((g) => [GRADE_COLOR[g], t(`g${g}`)]);
  else if (by === 'system') items = Object.values(SYSTEMS).map((s) => [s.color, l(s.name)]);
  else items = Object.values(MATERIALS).map((m) => [m.color, l(m.name)]);
  return (
    <div className="legend">
      <div className="lt">{title}・{t(`c_${by}`)}</div>
      {items.map(([c, n]) => <div key={n} className="li"><i style={{ background: c }} />{n}</div>)}
    </div>
  );
}
