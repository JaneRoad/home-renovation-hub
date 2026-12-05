export interface TocItem {
  id: string;
  label: string;
  children?: { id: string; num: string; label: string }[];
}

export const TOC_CHAPTERS: TocItem[] = [
  {
    id: 'sec-house',
    label: '一、房屋介绍',
    children: [
      { id: 'sec-plans', num: '1', label: '户型平面图与尺寸' },
      { id: 'sec-site', num: '2', label: '毛坯实拍与验房要点' },
    ],
  },
  {
    id: 'sec-basics',
    label: '二、装修基本情况',
    children: [
      { id: 'sec-property', num: '3', label: '房屋属性与用途' },
      { id: 'sec-schedule', num: '4', label: '时间节点与当前阶段' },
      { id: 'sec-budget', num: '5', label: '总预算与机电硬口径' },
      { id: 'sec-rules', num: '6', label: '改造底线与预算优先级' },
    ],
  },
  {
    id: 'sec-people',
    label: '三、居住人口与生活画像',
    children: [
      { id: 'sec-members', num: '7', label: '常驻成员' },
      { id: 'sec-occupancy', num: '8', label: '未来用房动态考虑' },
    ],
  },
  {
    id: 'sec-layout',
    label: '四、全屋功能布局',
    children: [
      { id: 'sec-model-3d', num: '9', label: '交互式 3D 户型示意模型' },
      { id: 'sec-habits', num: '10', label: '高频生活诉求' },
      { id: 'sec-zones', num: '11', label: '各空间功能定位' },
      { id: 'sec-rooms', num: '12', label: '各空间功能与避坑对照表' },
    ],
  },
  {
    id: 'sec-style',
    label: '五、风格、材质与软装诉求',
    children: [
      { id: 'sec-preferences', num: '13', label: '偏好勾选卡' },
      { id: 'sec-renders', num: '14', label: '空间意向效果图' },
      { id: 'sec-references', num: '15', label: '落地实景参考' },
    ],
  },
  {
    id: 'sec-timeline',
    label: '六、装修时间计划表',
    children: [
      { id: 'sec-timeline-overview', num: '16', label: '进度总览与前置卡点' },
      { id: 'sec-timeline-phases', num: '17', label: '八阶段执行时间轴' },
    ],
  },
  {
    id: 'sec-appendix',
    label: '七、附录：进展与资料',
    children: [
      { id: 'sec-todos', num: '18', label: '验房与筹备待办清单' },
      { id: 'sec-files', num: '19', label: '图纸与资料柜' },
    ],
  },
];

export const ALL_TOC_IDS: string[] = TOC_CHAPTERS.flatMap((c) => [c.id, ...(c.children?.map((x) => x.id) ?? [])]);
