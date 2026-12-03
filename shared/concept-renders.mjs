/**
 * 三张经审图脱敏且构图已核验的意式极简空间意向效果图（静态资源位于 public/renders/）：
 *   1 张顶部全宽主图（63㎡ 封阳台大横厅 + 沙发背超长深胡桃木电竞桌 + 靠窗跑步机）
 * + 2 张下方并排独立功能房图（右上角卧室 B 次卧+办公桌 / 左上角卧室 A 独立力量健身房）。
 */
export const CONCEPT_RENDERS_FOOTNOTE =
  '意式极简暖白细线风意向参考图（AI 生成，非最终施工图）；主卧待更衣室/梳妆台布局与 7.0㎡ 主卫方案明确后单独补充。';

export const CONCEPT_RENDERS = [
  {
    id: 'render-wide-hall',
    file: '01-wide-hall-behind-sofa.webp',
    url: '/renders/01-wide-hall-behind-sofa.webp',
    featured: true,
    tag: '63.0㎡ 南向大横厅 · 主视觉',
    title: '63㎡ 封阳台大横厅 + 沙发背超长深胡桃木电竞桌 + 靠窗跑步机',
    caption:
      '东墙暖白/深胡桃木背景墙配嵌入式哑光黑框大电视与悬浮黑色低地台；中轴暖灰大沙发朝东，紧贴沙发靠背平行摆 2.4m 深胡桃木双屏电竞桌与两把黑色人体工学椅；最左西墙做暖白 + 深胡桃木暖光通顶收纳展示柜；正南高透落地封窗配轻盈白纱帘与靠窗哑光黑跑步机朝向电视，墙顶一色 3500K 回字形灯带，无敞口洗衣机。',
  },
  {
    id: 'render-study-bedroom',
    file: '03-study-guest-bedroom.webp',
    url: '/renders/03-study-guest-bedroom.webp',
    featured: false,
    tag: '东北双面采光 · 10.7㎡',
    title: '右上角卧室 B · 双面采光次卧 + 办公桌（10.7㎡）',
    caption: '双面自然采光，1.5m 简洁床 + 靠窗办公桌 + 通顶无拉手衣柜，静区紧邻公卫，独立静音办公兼顾留宿。',
  },
  {
    id: 'render-power-gym',
    file: '04-power-gym-room.webp',
    url: '/renders/04-power-gym-room.webp',
    featured: false,
    tag: '西北无梁平顶 · 10.4㎡',
    title: '左上角卧室 A · 独立力量健身房（10.4㎡）',
    caption: '无梁平顶 + 全屋深灰减振地垫，紧凑型龙门架/深蹲架、卧推凳、哑铃架配胡桃木洞洞板与灯带整墙镜（有氧放客厅）。',
  },
];
