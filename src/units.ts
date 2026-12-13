import { SHAKU_MM } from './data/params';
import type { Unit } from './store';

export function formatLen(mm: number, u: Unit): string {
  if (u === 'mm') return `${Math.round(mm).toLocaleString('ja-JP')} mm`;
  if (u === 'cm') return `${(mm / 10).toLocaleString('ja-JP', { maximumFractionDigits: 1 })} cm`;
  if (u === 'm') return `${(mm / 1000).toLocaleString('ja-JP', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} m`;
  return `${(mm / SHAKU_MM).toLocaleString('ja-JP', { maximumFractionDigits: 2 })} 尺`;
}
