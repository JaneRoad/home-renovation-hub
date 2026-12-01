import type { CategoryId, HouseProfile, HousePrivate, Visibility } from './types';

export interface CategoryDef {
  id: CategoryId;
  label: string;
  defaultVisibility: Visibility;
  hint: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: '01-合同与费用', label: '合同与费用', defaultVisibility: 'private', hint: '购房合同、车位协议、付款与税费凭证' },
  { id: '02-户型与复尺', label: '户型与复尺', defaultVisibility: 'public', hint: '户型图、竣工图、激光复尺记录（概览页会自动展示这里的图片）' },
  { id: '03-现场与验房实拍', label: '现场与验房实拍', defaultVisibility: 'public', hint: '毛坯视频、验房照片、车位照片、要整改的点（概览页会自动展示）' },
  { id: '04-灵感参考图', label: '灵感参考图', defaultVisibility: 'public', hint: '喜欢的空间、材质、灯光和家具' },
  { id: '05-预算与报价', label: '预算与报价', defaultVisibility: 'private', hint: '报价单、预算表、比价' },
  { id: '06-设计方案与纪要', label: '设计方案与纪要', defaultVisibility: 'public', hint: '平面方案、效果图、沟通纪要' },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export const HOUSE_FIELDS: { key: keyof HouseProfile; label: string }[] = [
  { key: 'community', label: '小区' },
  { key: 'unit', label: '楼栋房号' },
  { key: 'floor', label: '楼层' },
  { key: 'area', label: '户型面积' },
  { key: 'layout', label: '格局' },
  { key: 'handover', label: '交付' },
  { key: 'parking', label: '车位' },
  { key: 'household', label: '住的人' },
];

export const HOUSE_PRIVATE_FIELDS: { key: keyof HousePrivate; label: string; multiline?: boolean }[] = [
  { key: 'price', label: '成交价' },
  { key: 'propertyFee', label: '物业费' },
  { key: 'contract', label: '合同与付款', multiline: true },
  { key: 'notes', label: '其他', multiline: true },
];

export const RECORD_KINDS = ['验房', '沟通', '复尺', '报价', '其他'] as const;

export const CONTEXT_FILENAME = '00-Agent同步上下文.md';
export const STATE_FILENAME = 'hub-state.json';
