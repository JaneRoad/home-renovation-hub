/**
 * 意式极简空间意向效果图（静态资源位于 public/renders/）。
 * 仅保留已核验构图准确的高清图；按最新真实户型纠偏（沙发背后深胡桃木长电竞桌 + 暖白深胡桃木大横厅）
 * 需重绘的两张大横厅与电竞区意向图先预留规范占位卡，严禁拿错误构图旧图充数。
 */
export const CONCEPT_RENDERS_FOOTNOTE =
  '意式极简暖白细线风意向参考图（AI 生成，非施工图）；大横厅与沙发背后长电竞桌按最新口径重绘补图中，主卧待更衣室/梳妆台布局与主卫方案明确后单独补充。';

export const CONCEPT_RENDERS = [
  {
    id: 'render-wide-hall',
    file: null,
    url: null,
    pending: true,
    pendingLabel: '按最新口径（沙发背后深胡桃木长电竞桌 + 暖白深胡桃木大横厅）补图中',
    tag: '63.0㎡ 南向大横厅 · 补图中',
    title: '63㎡ 封阳台大横厅（东墙大电视 + 沙发背长电竞桌 + 靠窗跑步机）',
    caption:
      '东墙嵌入式哑光黑框大电视配悬浮深灰/黑色低地台，宽大低矮沙发面朝东墙，紧贴沙发背后平行摆 2.2m–2.6m 深胡桃木长电竞桌；南阳台用高透大玻璃配轻盈白纱帘，中右侧摆跑步机正对电视，不敞口放洗衣机。',
  },
  {
    id: 'render-esports',
    file: null,
    url: null,
    pending: true,
    pendingLabel: '按最新口径（沙发背后深胡桃木长电竞桌 + 暖白深胡桃木大横厅）补图中',
    tag: '沙发背后 · 12.2㎡ · 补图中',
    title: '左下角卧室 D · 沙发背后超长胡桃木电竞桌（12.2㎡）',
    caption:
      '完全敞开融入 63.0㎡ 大横厅，2.2m–2.6m 深胡桃木长电竞桌紧贴沙发靠背平行放置（面朝东越过沙发望客厅与南向视野），配双显示器与简洁人体工学椅；最左西墙做整面暖白 + 深胡桃木通顶收纳展示柜。',
  },
  {
    id: 'render-study-bedroom',
    file: '03-study-guest-bedroom.webp',
    url: '/renders/03-study-guest-bedroom.webp',
    pending: false,
    pendingLabel: null,
    tag: '东北双面采光 · 10.7㎡',
    title: '右上角卧室 B · 双面采光次卧 + 办公桌（10.7㎡）',
    caption: '双面自然采光，1.5m 简洁床 + 靠窗办公桌 + 通顶无拉手衣柜，静区紧邻公卫，独立静音办公兼顾留宿。',
  },
  {
    id: 'render-power-gym',
    file: '04-power-gym-room.webp',
    url: '/renders/04-power-gym-room.webp',
    pending: false,
    pendingLabel: null,
    tag: '西北无梁平顶 · 10.4㎡',
    title: '左上角卧室 A · 独立力量健身房（10.4㎡）',
    caption: '无梁平顶 + 全屋深灰减振地垫，紧凑型龙门架/深蹲架、卧推凳、哑铃架配胡桃木洞洞板与灯带整墙镜（有氧放客厅）。',
  },
];
