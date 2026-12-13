// 書き出し用データ（ブラウザ・Node 共通、three 非依存）
import type { Model, Part } from './types';
import { TYPES, LEVELS, SYSTEMS, MATERIALS } from '../data/catalog';
import { PARAMS } from '../data/params';
import { SOURCES } from '../data/sources';
import { BUILDING } from '../data/catalog';

const r1 = (v: number) => Math.round(v * 10) / 10;

export function partRecord(m: Model, p: Part) {
  const t = TYPES[p.type];
  const g = m.groups[p.group];
  return {
    id: p.id,
    type: p.type,
    name_ja: t.name.ja,
    name_en: t.name.en,
    reading: t.reading,
    location_ja: p.tag.ja,
    location_en: p.tag.en,
    level: p.level,
    level_ja: LEVELS[p.level].name.ja,
    system: p.system,
    system_ja: SYSTEMS[p.system].name.ja,
    material: p.material,
    material_ja: MATERIALS[p.material].name.ja,
    shape: p.shape,
    size_mm: p.size.map(r1),
    center_mm: p.pos.map(r1),
    quaternion: p.quat.map((v) => Math.round(v * 1e6) / 1e6),
    grade: p.grade,
    existence: p.existence,
    sources: p.sources,
    assembly_step: p.group + 1,
    assembly_step_ja: g.label.ja,
    remove_dir: p.removeDir.map((v) => Math.round(v * 1000) / 1000),
    remove_dist_mm: p.removeDist,
    through_holes: p.throughHoles ?? [],
    function_ja: t.func.ja,
    function_en: t.func.en,
    connections: [...(m.conn.get(p.id)?.entries() ?? [])].map(([id, joint]) => ({ id, joint })),
  };
}

export function toCSV(m: Model): string {
  const head = ['部材番号', '種別', '名称', '読み', '位置', '階層', '構造系統', '材料', '形状', '寸法1(mm)', '寸法2(mm)', '寸法3(mm)',
    '中心X(mm)', '中心Y(mm)', '中心Z(mm)', '寸法確度', '存在確度', '典拠', '組立工程', '取外し方向', '取外し距離(mm)', '接合数', 'name_en', 'location_en'];
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = m.parts.map((p) => {
    const r = partRecord(m, p);
    return [r.id, r.type, r.name_ja, r.reading, r.location_ja, r.level_ja, r.system_ja, r.material_ja, r.shape, ...r.size_mm,
      ...r.center_mm, r.grade, r.existence, r.sources.join(' '), `${r.assembly_step} ${r.assembly_step_ja}`, r.remove_dir.join(' '), r.remove_dist_mm,
      r.connections.length, r.name_en, r.location_en].map(esc).join(',');
  });
  return '﻿' + [head.join(','), ...rows].join('\r\n') + '\r\n';
}

export function toJSON(m: Model, analysis?: unknown) {
  return {
    building: BUILDING,
    units: 'mm',
    axes: { x: '桁行（東が正）', y: '鉛直（上が正、基壇上面 0）', z: '梁行（南＝正面が正）' },
    grades: { A: '公的資料で確認', B: '文献・論文に記載', C: '写真・類例から推定', D: '構法上の仮定' },
    params: PARAMS,
    groups: m.groups.map((g) => ({ step: g.index + 1, key: g.key, label: g.label, parts: g.parts })),
    parts: m.parts.map((p) => partRecord(m, p)),
    connections: m.connections,
    analysis,
    sources: SOURCES,
  };
}

export function toHierarchy(m: Model) {
  const out: Record<string, any> = {};
  for (const p of m.parts) {
    const L = (out[p.level] ??= { name: LEVELS[p.level].name, systems: {} });
    const S = (L.systems[p.system] ??= { name: SYSTEMS[p.system].name, types: {} });
    const T = (S.types[p.type] ??= { name: TYPES[p.type].name, parts: [] as string[] });
    T.parts.push(p.id);
  }
  return { building: BUILDING.name, levels: out };
}

export const toSources = () => ({ sources: SOURCES });
