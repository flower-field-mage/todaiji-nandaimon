import type { V3, Q4, OBB } from './math';
import type { Grade } from '../data/params';
import type { TypeKey, LevelKey, SystemKey, MaterialKey } from '../data/catalog';
import type { L } from '../data/sources';

export type Shape = 'box' | 'cyl' | 'prism';

export interface Part {
  id: string;
  type: TypeKey;
  level: LevelKey;
  system: SystemKey;
  material: MaterialKey;
  shape: Shape;
  /** box: [長さ(local x), 成(local y), 幅(local z)]; cyl: [足元径, 高さ, 上部径] (mm) */
  size: V3;
  pos: V3; // 中心 (mm)
  quat: Q4;
  /** prism: 上面の多角形（世界座標 mm）と押出しベクトル */
  outline?: V3[];
  extrude?: V3;
  grade: Grade; // 寸法・位置
  existence: Grade; // 存在
  sources: string[];
  group: number; // 組立グループ番号
  removeDir: V3; // 取り外し方向（単位ベクトル）
  removeDist: number; // 取り外し移動量 (mm)
  /** この材が貫通できる穴を持つ柱 */
  throughHoles?: string[];
  /** 表示用の補足 */
  tag: L;
  /** 分解図（階層）で使う外向き方向 */
  outward: V3;
  obb: OBB;
}

export type JointKey = 'mortise' | 'through' | 'halved' | 'bearing' | 'seated' | 'embedded' | 'butt';

export interface Connection {
  a: string;
  b: string;
  joint: JointKey;
}

export interface Group {
  index: number;
  key: string;
  label: L;
  parts: string[];
}

export interface Model {
  parts: Part[];
  byId: Map<string, Part>;
  groups: Group[];
  connections: Connection[];
  conn: Map<string, Map<string, JointKey>>;
  dims: Record<string, number>;
}
