import type { CategoryId, HouseProfile, Visibility } from './types';

export interface CategoryDef {
  id: CategoryId;
  label: string;
  defaultVisibility: Visibility;
  hint: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: '01-合同与费用', label: '合同与费用', defaultVisibility: 'private', hint: '装修合同、付款凭证、发票与保修卡' },
  { id: '02-户型与复尺', label: '户型与复尺', defaultVisibility: 'public', hint: '户型图、竣工图、激光复尺记录（概览页会自动展示这里的图片）' },
  { id: '03-现场与验房实拍', label: '现场与验房实拍', defaultVisibility: 'public', hint: '毛坯视频、验房照片、要整改的点（概览页会自动展示）' },
  { id: '04-灵感参考图', label: '灵感参考图', defaultVisibility: 'public', hint: '喜欢的空间、材质、灯光和家具' },
  { id: '05-预算与报价', label: '预算与报价', defaultVisibility: 'private', hint: '报价单、预算表、比价' },
  { id: '06-设计方案与纪要', label: '设计方案与纪要', defaultVisibility: 'public', hint: '平面方案、效果图、沟通纪要' },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as CategoryId[];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export type HouseFieldKey = Exclude<keyof HouseProfile, 'name' | 'deliveryHighlights'>;

/** 装修真正用得到的物理参数：概览、需求包、编辑表单和导出都只围绕这几项 */
export const HOUSE_FIELDS: { key: HouseFieldKey; label: string }[] = [
  { key: 'area', label: '面积' },
  { key: 'layout', label: '格局' },
  { key: 'floor', label: '楼层' },
  { key: 'handover', label: '交付现状' },
  { key: 'household', label: '常住成员' },
];

/**
 * 旧版数据里可能填过的定位信息。字段保留以兼容旧 hub-state.json，
 * 但不再提供输入框，也只在有内容时才显示。
 */
export const HOUSE_OPTIONAL_FIELDS: { key: HouseFieldKey; label: string }[] = [
  { key: 'community', label: '小区' },
  { key: 'unit', label: '楼栋房号' },
  { key: 'parking', label: '车位' },
];

const filled = (v: string | undefined) => typeof v === 'string' && v.trim().length > 0;

/** 要显示的房屋参数：核心参数全部显示，旧版定位信息为空就不显示 */
export function visibleHouseFields(house: HouseProfile): { key: HouseFieldKey; label: string }[] {
  return [...HOUSE_FIELDS, ...HOUSE_OPTIONAL_FIELDS.filter((f) => filled(house[f.key]))];
}

/** 旧版定位信息里还有内容的几项（编辑模式里折叠展示，方便清空） */
export function filledOptionalHouseFields(house: HouseProfile): { key: HouseFieldKey; label: string }[] {
  return HOUSE_OPTIONAL_FIELDS.filter((f) => filled(house[f.key]));
}

export const RECORD_KINDS = ['验房', '沟通', '复尺', '报价', '其他'] as const;

export const CONTEXT_FILENAME = '00-Agent同步上下文.md';
export const STATE_FILENAME = 'hub-state.json';
