/**
 * 零外部依赖 HTML5 Canvas 3D 建筑轴测/透视户型示意引擎（意式极简暖白细线风）。
 *
 * 严格遵循原朝向（上北下南左西右东，绝不翻转）：
 *   X: 西 (0) -> 东 (13.6m)
 *   Y: 地面 (0) -> 剖切墙顶 (1.46m)
 *   Z: 北 (0) -> 南 (10.05m)
 *
 * 63.0㎡ 南向大横厅真实落位（客厅 39.2㎡ + 卧室 D 12.2㎡ + 封南阳台 11.6㎡）：
 *   - 东墙（靠主卧侧）：暖白/深胡桃木背景墙 + 嵌入式哑光黑框大电视 + 悬浮深灰/黑色低地台；
 *   - 客厅中轴：宽大低矮意式极简大沙发面向东墙大电视；
 *   - 沙发正背后（完全敞开融入卧室 D）：2.2m–2.6m 超长深胡桃木电竞桌紧贴沙发靠背平行放置，
 *     两把人体工学椅面朝东越过沙发望大横厅与南向视野；
 *   - 最左侧西墙：整面暖白 + 深胡桃木通顶收纳展示柜（带暖光开放展示格）；
 *   - 封后南阳台（6.68m × 1.65m）：高透全景大玻璃 + 轻盈白纱帘 + 中右侧哑光黑跑步机朝向东墙电视，
 *     不敞口放洗衣机。
 */

export const FLOORPLAN_3D_VIEWS = [
  { id: 'overview', label: '全景鸟瞰', yaw: -0.20, pitch: 0.78, dist: 15.2, tx: 6.75, tz: 5.05 },
  { id: 'great-hall', label: '63㎡ 大横厅 + 沙发背电竞桌', yaw: -0.26, pitch: 0.56, dist: 11.6, tx: 4.85, tz: 6.75 },
  { id: 'esports', label: '沙发背电竞区', yaw: 0.42, pitch: 0.54, dist: 8.6, tx: 2.55, tz: 6.45 },
  { id: 'study', label: '卧室 B 次卧+办公', yaw: -0.52, pitch: 0.62, dist: 8.6, tx: 11.45, tz: 1.65 },
  { id: 'gym', label: '卧室 A 力量健身房', yaw: 0.50, pitch: 0.62, dist: 8.6, tx: 1.55, tz: 1.75 },
  { id: 'master', label: '主卧套房轮廓', yaw: -0.40, pitch: 0.60, dist: 10.2, tx: 11.65, tz: 6.65 },
];

export const FLOORPLAN_3D_ROOMS = [
  {
    id: 'living',
    label: '客厅 + 封后南阳台',
    area: '39.2 + 11.6㎡',
    sub: '含卧室 D 共 63.0㎡ 大横厅',
    cx: 6.65,
    cz: 6.45,
    x0: 3.06,
    z0: 2.4,
    x1: 9.74,
    z1: 10.05,
    note: '东墙嵌入式哑光黑框大电视 + 悬浮低地台；大沙发面朝东墙电视；封南阳台（6.68m × 1.65m）选高透全景玻璃配白纱帘，中右侧摆哑光黑跑步机朝向电视，不敞口放洗衣机。',
  },
  {
    id: 'bedroom-d',
    label: '卧室 D · 沙发背电竞区',
    area: '12.2㎡',
    sub: '完全敞开融入大横厅',
    cx: 1.95,
    cz: 6.45,
    x0: 0,
    z0: 4.41,
    x1: 3.06,
    z1: 8.4,
    note: '完全敞开融入 63.0㎡ 大横厅：2.2m–2.6m 超长深胡桃木电竞桌紧贴沙发靠背平行放置（面朝东越过沙发望客厅与南阳台），最左西墙做整面暖白+深胡桃木通顶收纳展示柜（带暖光开放格）。',
  },
  {
    id: 'bedroom-b',
    label: '卧室 B · 次卧+办公',
    area: '10.7㎡',
    sub: '双面采光',
    cx: 11.45,
    cz: 1.56,
    x0: 9.74,
    z0: 0,
    x1: 13.16,
    z1: 3.13,
    note: '3.13m × 3.41m 东北边套双面采光，紧邻公卫 B；放 1.5m 床 + 靠窗办公桌 + 通顶衣柜，关门独立静音办公兼顾留宿。',
  },
  {
    id: 'bedroom-a',
    label: '卧室 A · 力量健身房',
    area: '10.4㎡',
    sub: '无梁平顶',
    cx: 1.5,
    cz: 1.72,
    x0: 0,
    z0: 0,
    x1: 3.0,
    z1: 3.44,
    note: '3.00m × 3.44m 北向单面窗、顶面无跨中大梁；铺深灰橡胶减振地垫，专注紧凑型龙门架/深蹲架、杠铃片、哑铃架与洞洞板（无跑步机，有氧放客厅），不做不可逆木作。',
  },
  {
    id: 'master',
    label: '主卧套房 + 主卫',
    area: '19.2 + 7.0㎡',
    sub: '不让猫进 · 待复尺深化',
    cx: 11.68,
    cz: 7.45,
    x0: 9.74,
    z0: 3.13,
    x1: 13.6,
    z1: 10.05,
    note: '主卧不让猫进；更衣室/梳妆台已确定，南向 L 型转角大飘窗 + 7.0㎡ 大明卫轮廓示意，具体柜型尺寸与主卫细节待现场复尺与设计师深化。',
  },
  {
    id: 'kitchen',
    label: '厨房',
    area: '6.8㎡',
    sub: '北向带窗',
    cx: 4.1,
    cz: 1.55,
    x0: 3.0,
    z0: 0,
    x1: 5.2,
    z1: 3.1,
    note: '6.8㎡ 北向带窗厨房，全屋嵌入式家电规划（嵌入式洗碗机、嵌入式冰箱与净水机位）。',
  },
  {
    id: 'bath',
    label: '公卫 B',
    area: '4.7㎡',
    sub: '干湿分区',
    cx: 8.67,
    cz: 1.1,
    x0: 7.6,
    z0: 0,
    x1: 9.74,
    z1: 2.2,
    note: '4.7㎡ 北向明卫，紧邻卧室 B，做干湿分区与立管隔音包管；复尺时同步核查干区/过道家政柜洗烘上下水可行性。',
  },
  {
    id: 'entry',
    label: '独立玄关',
    area: '入户区',
    sub: '换鞋收纳',
    cx: 6.4,
    cz: 1.18,
    x0: 5.2,
    z0: 0,
    x1: 7.6,
    z1: 2.35,
    note: '独立入户玄关，配换鞋凳、通顶鞋柜与强弱电箱隐形检修门。',
  },
];

/**
 * 挂接交互式 3D 户型 Canvas 控制器（纯函数实现，可直接 .toString() 内联进加密静态页）。
 */
export function mountFloorPlan3D(canvas, options) {
  var views = options.views;
  var rooms = options.rooms;
  var onSelectRoom = options.onSelectRoom || function () {};
  var onViewChange = options.onViewChange || function () {};

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setView: function () {},
      setGlassDoor: function () {},
      zoomBy: function () {},
      reset: function () {},
      selectRoom: function () {},
      destroy: function () {},
    };
  }

  var initial = views[0];
  var state = {
    yaw: initial.yaw,
    pitch: initial.pitch,
    dist: initial.dist,
    tx: initial.tx,
    tz: initial.tz,
    targetYaw: initial.yaw,
    targetPitch: initial.pitch,
    targetDist: initial.dist,
    targetTx: initial.tx,
    targetTz: initial.tz,
    glassDoor: !!options.initialGlassDoor,
    doorProgress: options.initialGlassDoor ? 1 : 0,
    hoveredRoom: null,
    selectedRoom: null,
    activeView: initial.id,
  };

  var dragging = false;
  var pointerMoved = false;
  var lastX = 0;
  var lastY = 0;
  var pinchDist = 0;
  var rafId = 0;
  var destroyed = false;
  var labelHitBoxes = [];
  var floorHitPolys = [];

  function parseHex(hex) {
    var h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function shadeHex(hex, factor, alpha) {
    var rgb = parseHex(hex);
    var r = Math.max(0, Math.min(255, Math.round(rgb[0] * factor)));
    var g = Math.max(0, Math.min(255, Math.round(rgb[1] * factor)));
    var b = Math.max(0, Math.min(255, Math.round(rgb[2] * factor)));
    return alpha === undefined || alpha >= 1 ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function rrect(c, x, y, w, h, r) {
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, w, h, r);
      return;
    }
    var rr = Math.min(r, w * 0.5, h * 0.5);
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  var sunLen = Math.hypot(-0.42, 0.82, 0.39);
  var SUN = [-0.42 / sunLen, 0.82 / sunLen, 0.39 / sunLen];

  function buildCamera(w, h) {
    var cosP = Math.cos(state.pitch);
    var sinP = Math.sin(state.pitch);
    var sinY = Math.sin(state.yaw);
    var cosY = Math.cos(state.yaw);
    var cx = state.tx + state.dist * cosP * sinY;
    var cy = 0.4 + state.dist * sinP;
    var cz = state.tz + state.dist * cosP * cosY;

    var fx = state.tx - cx;
    var fy = 0.35 - cy;
    var fz = state.tz - cz;
    var fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;

    var rx = -fz;
    var ry = 0;
    var rz = fx;
    var rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;

    var ux = ry * fz - rz * fy;
    var uy = rz * fx - rx * fz;
    var uz = rx * fy - ry * fx;

    var focal = Math.min(w, h) * 1.18;
    return {
      cx: cx, cy: cy, cz: cz,
      fx: fx, fy: fy, fz: fz,
      rx: rx, ry: ry, rz: rz,
      ux: ux, uy: uy, uz: uz,
      focal: focal,
      hw: w * 0.5,
      hh: h * 0.52,
    };
  }

  function project(cam, x, y, z) {
    var dx = x - cam.cx;
    var dy = y - cam.cy;
    var dz = z - cam.cz;
    var vz = dx * cam.fx + dy * cam.fy + dz * cam.fz;
    if (vz < 0.35) return null;
    var vx = dx * cam.rx + dy * cam.ry + dz * cam.rz;
    var vy = dx * cam.ux + dy * cam.uy + dz * cam.uz;
    var s = cam.focal / vz;
    return { x: cam.hw + vx * s, y: cam.hh - vy * s, depth: vz };
  }

  function pushSegmentedWall(boxes, x0, z0, x1, z1, y0, y1, color, stroke) {
    var dx = x1 - x0;
    var dz = z1 - z0;
    var len = Math.max(Math.abs(dx), Math.abs(dz));
    var steps = Math.max(1, Math.ceil(len / 2.2));
    for (var i = 0; i < steps; i++) {
      var t0 = i / steps;
      var t1 = (i + 1) / steps;
      var bx0 = Math.abs(dx) >= Math.abs(dz) ? x0 + dx * t0 : x0;
      var bx1 = Math.abs(dx) >= Math.abs(dz) ? x0 + dx * t1 : x1;
      var bz0 = Math.abs(dz) > Math.abs(dx) ? z0 + dz * t0 : z0;
      var bz1 = Math.abs(dz) > Math.abs(dx) ? z0 + dz * t1 : z1;
      boxes.push({
        x0: Math.min(bx0, bx1),
        y0: y0,
        z0: Math.min(bz0, bz1),
        x1: Math.max(bx0, bx1),
        y1: y1,
        z1: Math.max(bz0, bz1),
        color: color,
        topColor: '#FFFFFF',
        stroke: stroke || 'rgba(62,59,55,0.22)',
        alpha: 1,
      });
    }
  }

  function pushBox(boxes, x0, y0, z0, x1, y1, z1, color, opts) {
    var o = opts || {};
    boxes.push({
      x0: x0, y0: y0, z0: z0,
      x1: x1, y1: y1, z1: z1,
      color: color,
      topColor: o.topColor || null,
      stroke: o.stroke !== undefined ? o.stroke : 'rgba(46,43,39,0.24)',
      alpha: o.alpha !== undefined ? o.alpha : 1,
      glass: !!o.glass,
      dashed: !!o.dashed,
      bias: o.bias || 0,
    });
  }

  function buildScene() {
    var WALL_H = 1.46;
    var EXT_T = 0.16;
    var WALL_C = '#F5F1EB'; // 墙顶一色暖调奶油白/柔米白
    var GLASS_C = '#C6DCE6'; // 高透轻盈大玻璃（不做沉重黑灰/镜面膜）
    var SHEER_C = '#FFFDF9'; // 轻盈白纱帘
    var FRAME_C = '#242220'; // 哑光黑极窄收口
    var WALNUT = '#5D4433'; // 深胡桃木/深咖木饰面
    var WALNUT_L = '#7A5D49';
    var CREAM = '#FAF8F4';
    var STONE = '#D8D1C7';

    // 1. 房间地面区块（浅暖灰柔光大砖通铺 63.0㎡ 大横厅；卧室木地板；力量房深灰减振地垫）
    var floors = [
      { roomId: 'living', x0: 3.06, z0: 2.35, x1: 9.74, z1: 8.4, color: '#EFECE6', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      { roomId: 'living', x0: 3.06, z0: 8.4, x1: 9.74, z1: 10.05, color: '#EDEAE3', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      { roomId: 'bedroom-d', x0: 0, z0: 4.41, x1: 3.06, z1: 8.4, color: '#EFECE6', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      { roomId: 'living', x0: 0, z0: 3.44, x1: 3.06, z1: 4.41, color: '#EFECE6', grid: 1.2, gridColor: 'rgba(110,83,62,0.06)' },
      { roomId: 'bedroom-a', x0: 0, z0: 0, x1: 3.0, z1: 3.44, color: '#4B4845', grid: 0.6, gridColor: 'rgba(255,255,255,0.07)' },
      { roomId: 'kitchen', x0: 3.0, z0: 0, x1: 5.2, z1: 3.1, color: '#E8E4DC', grid: 0.75, gridColor: 'rgba(62,59,55,0.08)' },
      { roomId: 'entry', x0: 5.2, z0: 0, x1: 7.6, z1: 2.35, color: '#EBE7DF', grid: 0.8, gridColor: 'rgba(62,59,55,0.08)' },
      { roomId: 'bath', x0: 7.6, z0: 0, x1: 9.74, z1: 2.2, color: '#E5E2DC', grid: 0.6, gridColor: 'rgba(62,59,55,0.09)' },
      { roomId: 'bedroom-b', x0: 9.74, z0: 0, x1: 13.16, z1: 3.13, color: '#DFCCB6', grid: 0.55, gridColor: 'rgba(110,83,62,0.12)', plank: true },
      { roomId: 'master', x0: 9.74, z0: 3.13, x1: 13.16, z1: 5.18, color: '#EAE6DF', grid: 0.7, gridColor: 'rgba(110,83,62,0.09)', dashedBorder: true },
      { roomId: 'master', x0: 9.74, z0: 5.18, x1: 13.6, z1: 10.05, color: '#E2D0BB', grid: 0.55, gridColor: 'rgba(110,83,62,0.11)', plank: true },
    ];

    var boxes = [];

    // 建筑模型底座
    pushBox(boxes, -0.22, -0.22, -0.22, 13.82, 0, 10.27, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.18)', bias: -200 });

    // ---------- 外墙与门窗（严格上北下南左西右东） ----------
    // 北外墙（z = 0）
    pushSegmentedWall(boxes, 0, 0, 0.55, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 0.55, 0, 0, 2.45, 0.42, EXT_T, WALL_C);
    pushBox(boxes, 0.55, 0.42, 0.04, 2.45, WALL_H - 0.06, 0.12, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 1.48, 0.42, 0.03, 1.52, WALL_H - 0.04, 0.13, FRAME_C);
    pushSegmentedWall(boxes, 2.45, 0, 3.35, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 3.35, 0, 0, 4.85, 0.55, EXT_T, WALL_C);
    pushBox(boxes, 3.35, 0.55, 0.04, 4.85, WALL_H - 0.06, 0.12, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 4.85, 0, 5.95, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 5.95, 0, 0.02, 7.0, WALL_H - 0.08, 0.14, WALNUT, { topColor: WALNUT_L });
    pushSegmentedWall(boxes, 7.0, 0, 8.15, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 8.15, 0, 0, 9.2, 0.62, EXT_T, WALL_C);
    pushBox(boxes, 8.15, 0.62, 0.04, 9.2, WALL_H - 0.06, 0.12, GLASS_C, { alpha: 0.44, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 9.2, 0, 10.35, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 10.35, 0, 0, 12.45, 0.42, EXT_T, WALL_C);
    pushBox(boxes, 10.35, 0.42, 0.04, 12.45, WALL_H - 0.06, 0.12, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 11.38, 0.42, 0.03, 11.42, WALL_H - 0.04, 0.13, FRAME_C);
    pushSegmentedWall(boxes, 12.45, 0, 13.16, EXT_T, 0, WALL_H, WALL_C);

    // 西外墙（x = 0，全实墙：卧室 A 西墙 + 过道 + 卧室 D 最左西墙通顶收纳展示柜靠墙）
    pushSegmentedWall(boxes, 0, 0, EXT_T, 8.4, 0, WALL_H, WALL_C);

    // 东外墙
    pushSegmentedWall(boxes, 13.0, 0, 13.16, 0.65, 0, WALL_H, WALL_C);
    pushBox(boxes, 13.0, 0, 0.65, 13.16, 0.42, 2.35, WALL_C);
    pushBox(boxes, 13.04, 0.42, 0.65, 13.12, WALL_H - 0.06, 2.35, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 13.0, 2.35, 13.16, 3.65, 0, WALL_H, WALL_C);
    pushBox(boxes, 13.0, 0, 3.65, 13.16, 0.56, 4.75, WALL_C);
    pushBox(boxes, 13.04, 0.56, 3.65, 13.12, WALL_H - 0.06, 4.75, GLASS_C, { alpha: 0.42, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 13.0, 4.75, 13.16, 5.25, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 13.16, 5.12, 13.6, 5.28, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 13.44, 5.18, 13.6, 6.45, 0, WALL_H, WALL_C);

    // 主卧南向 L 型转角大飘窗
    pushBox(boxes, 13.05, 0, 6.45, 13.6, 0.46, 10.05, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 10.7, 0, 9.48, 13.6, 0.46, 10.05, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 13.5, 0.46, 6.45, 13.58, WALL_H - 0.05, 10.0, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 10.7, 0.46, 9.95, 13.58, WALL_H - 0.05, 10.03, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 13.48, 0.46, 9.93, 13.59, WALL_H - 0.04, 10.04, FRAME_C);
    pushSegmentedWall(boxes, 9.74, 9.89, 10.7, 10.05, 0, WALL_H, WALL_C);

    // 南外墙：卧室 D 南窗（配轻盈白纱帘侧幅）
    pushSegmentedWall(boxes, 0, 8.24, 0.72, 8.4, 0, WALL_H, WALL_C);
    pushBox(boxes, 0.72, 0, 8.24, 2.65, 0.42, 8.4, WALL_C);
    pushBox(boxes, 0.72, 0.42, 8.28, 2.65, WALL_H - 0.06, 8.36, GLASS_C, { alpha: 0.32, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 2.65, 8.24, 3.12, 8.4, 0, WALL_H, WALL_C);

    // 封后南阳台（6.68m × 1.65m）：高透全景大玻璃 + 轻盈白纱帘（避开强反光镜面膜或黑灰沉重膜）
    pushSegmentedWall(boxes, 3.0, 8.4, 3.16, 10.05, 0, WALL_H, WALL_C);
    pushBox(boxes, 3.16, 0, 9.9, 9.74, 0.34, 10.05, '#EFECE6');
    var winSpan = [3.16, 4.55, 6.45, 8.35, 9.74];
    for (var wi = 0; wi < winSpan.length - 1; wi++) {
      pushBox(boxes, winSpan[wi] + 0.03, 0.34, 9.94, winSpan[wi + 1] - 0.03, WALL_H - 0.05, 10.02, GLASS_C, { alpha: 0.25, glass: true, stroke: FRAME_C });
      pushBox(boxes, winSpan[wi], 0.34, 9.92, winSpan[wi] + 0.045, WALL_H - 0.04, 10.04, FRAME_C);
    }
    pushBox(boxes, 9.695, 0.34, 9.92, 9.74, WALL_H - 0.04, 10.04, FRAME_C);
    pushBox(boxes, 3.16, WALL_H - 0.065, 9.92, 9.74, WALL_H - 0.02, 10.04, FRAME_C);
    // 轻盈白纱帘（沿南阳台内侧左右垂挂，柔和柔光感）
    pushBox(boxes, 3.22, 0.04, 9.74, 3.92, WALL_H - 0.08, 9.86, SHEER_C, { alpha: 0.62, stroke: 'rgba(180,173,164,0.35)' });
    pushBox(boxes, 9.02, 0.04, 9.74, 9.66, WALL_H - 0.08, 9.86, SHEER_C, { alpha: 0.62, stroke: 'rgba(180,173,164,0.35)' });

    // ---------- 内隔墙 ----------
    pushSegmentedWall(boxes, 2.94, 0.16, 3.06, 3.44, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 0.16, 3.38, 1.95, 3.5, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 0.16, 4.35, 3.06, 4.47, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 5.14, 0.16, 5.26, 2.4, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 3.06, 3.04, 3.95, 3.16, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 7.54, 0.16, 7.66, 2.2, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 7.66, 2.14, 8.75, 2.26, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 9.68, 0.16, 9.8, 3.13, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.75, 3.07, 13.0, 3.19, 0, WALL_H, WALL_C);
    // 主卧/主卫西侧总隔墙（东侧电视背景墙背墙，留主卧闭合实心门洞）
    pushSegmentedWall(boxes, 9.68, 3.13, 9.8, 4.45, 0, WALL_H, WALL_C);
    pushBox(boxes, 9.7, 0, 4.45, 9.78, WALL_H - 0.12, 5.22, '#9A826E', { topColor: '#B39C88' });
    pushSegmentedWall(boxes, 9.68, 5.22, 9.8, 9.9, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.8, 5.12, 13.16, 5.24, 0, WALL_H, WALL_C);

    // ---------- 可选预留：极窄黑框隐藏轨道移门（默认完全敞开不挡大横厅） ----------
    var p = state.doorProgress;
    if (p > 0.02) {
      pushBox(boxes, 3.01, WALL_H - 0.07, 4.48, 3.08, WALL_H - 0.02, 8.26, FRAME_C);
      var openZ0 = 4.52;
      var openZ1 = 8.24;
      var span = openZ1 - openZ0;
      var panelW = span / 3 + 0.03;
      for (var pi = 0; pi < 3; pi++) {
        var closedStart = openZ0 + pi * (span / 3);
        var openStart = openZ0 + pi * 0.03;
        var pz0 = openStart + (closedStart - openStart) * p;
        var pz1 = pz0 + (0.28 + (panelW - 0.28) * Math.min(1, p * 1.15));
        var px = 2.98 + pi * 0.032;
        pushBox(boxes, px, 0.04, pz0, px + 0.026, WALL_H - 0.08, pz1, GLASS_C, { alpha: 0.32 * p + 0.08, glass: true, stroke: FRAME_C });
        pushBox(boxes, px - 0.005, 0.02, pz0, px + 0.032, WALL_H - 0.07, pz0 + 0.032, FRAME_C);
        pushBox(boxes, px - 0.005, 0.02, pz1 - 0.032, px + 0.032, WALL_H - 0.07, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, WALL_H - 0.1, pz0, px + 0.032, WALL_H - 0.07, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, 0.01, pz0, px + 0.032, 0.04, pz1, FRAME_C);
      }
    }

    // ---------- 63.0㎡ 南向大横厅真实落位（东墙大电视 + 沙发 + 紧贴沙发背后平行长电竞桌 + 西墙通顶收纳柜） ----------
    // 1) 东墙（右侧靠主卧侧）：暖白 + 深胡桃木背景墙 + 嵌入式哑光黑框大电视 + 悬浮深灰/黑色低地台（配底暖光）
    pushBox(boxes, 9.56, 0.02, 5.1, 9.68, WALL_H - 0.04, 8.25, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 9.53, 0.02, 5.15, 9.6, WALL_H - 0.06, 6.05, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 9.53, 0.02, 7.65, 9.6, WALL_H - 0.06, 8.2, WALNUT, { topColor: WALNUT_L });
    // 悬浮深灰/黑色低地台 + 3500K 底部暖光灯带
    pushBox(boxes, 9.12, 0.14, 5.2, 9.56, 0.36, 8.15, '#2E2D2B', { topColor: '#3E3C39' });
    pushBox(boxes, 9.16, 0.11, 5.25, 9.54, 0.14, 8.1, '#F0D9B1', { stroke: 'rgba(240,217,177,0.4)' });
    // 嵌入式哑光黑框大电视
    pushBox(boxes, 9.5, 0.56, 5.82, 9.57, 1.38, 7.68, '#1B1A18', { topColor: '#2C2A27', stroke: '#141311' });

    // 2) 客厅中轴：低矮宽大意式极简模块大沙发（面向右侧东墙大电视）+ 低矮石材茶几 + 地毯
    pushBox(boxes, 4.95, 0.01, 5.0, 8.45, 0.03, 8.15, '#E4DED5', { stroke: 'rgba(110,83,62,0.12)' });
    // 沙发主体（靠背位于西侧 x = 4.45..4.74，坐面向东至 x = 5.52）
    pushBox(boxes, 4.45, 0.04, 5.18, 5.52, 0.42, 7.82, '#C7BEB2', { topColor: '#D5CDC2' });
    pushBox(boxes, 4.42, 0.04, 5.18, 4.74, 0.80, 7.82, '#B9AFA2', { topColor: '#C7BEB2' });
    // 沙发扶手与靠垫
    pushBox(boxes, 4.45, 0.42, 5.18, 5.48, 0.62, 5.42, '#BCB2A5');
    pushBox(boxes, 4.45, 0.42, 7.58, 5.48, 0.62, 7.82, '#BCB2A5');
    // 低矮深石材茶几
    pushBox(boxes, 6.22, 0.04, 5.95, 7.12, 0.32, 7.15, '#66625D', { topColor: '#7B7670' });

    // 3) 沙发正背后：2.5m 超长深胡桃木电竞桌紧贴沙发靠背平行放置（面向东越过沙发望大横厅）
    // 桌面：x = 3.55..4.40, z = 5.24..7.76（紧贴沙发背 x = 4.42，长 2.52m，深 0.85m）
    pushBox(boxes, 3.55, 0.68, 5.24, 4.40, 0.76, 7.76, WALNUT, { topColor: WALNUT_L });
    // 桌腿/隐形理线侧板
    pushBox(boxes, 3.62, 0.02, 5.30, 4.34, 0.68, 5.40, '#3C2D22');
    pushBox(boxes, 3.62, 0.02, 7.60, 4.34, 0.68, 7.70, '#3C2D22');
    pushBox(boxes, 4.22, 0.44, 5.40, 4.36, 0.68, 7.60, '#4A3628'); // 隐藏理线挡板
    // 双显示器（放在桌面靠东侧、面向西侧就坐的两人）
    pushBox(boxes, 4.16, 0.86, 5.58, 4.22, 1.24, 6.22, '#1D1C1A');
    pushBox(boxes, 4.16, 0.86, 6.72, 4.22, 1.24, 7.36, '#1D1C1A');
    pushBox(boxes, 4.14, 0.76, 5.86, 4.24, 0.86, 5.94, FRAME_C);
    pushBox(boxes, 4.14, 0.76, 7.00, 4.24, 0.86, 7.08, FRAME_C);
    // 两把简洁黑色人体工学椅（位于电竞桌西侧，面朝东看大客厅与南向全景）
    pushBox(boxes, 2.86, 0.04, 5.66, 3.38, 0.46, 6.16, '#32302E');
    pushBox(boxes, 2.82, 0.46, 5.68, 2.96, 1.04, 6.14, '#262422');
    pushBox(boxes, 2.86, 0.04, 6.78, 3.38, 0.46, 7.28, '#32302E');
    pushBox(boxes, 2.82, 0.46, 6.80, 2.96, 1.04, 7.26, '#262422');

    // 4) 最左侧西墙（x = 0.16..0.72）：整面暖白 + 深胡桃木通顶收纳展示柜（带暖光开放格）
    pushBox(boxes, 0.18, 0.02, 4.52, 0.72, WALL_H - 0.06, 5.75, CREAM, { topColor: '#FFFFFF' });
    // 中段深胡桃木开放展示格 + 3500K 暖光背板
    pushBox(boxes, 0.18, 0.02, 5.75, 0.72, 0.62, 7.10, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 0.18, 0.62, 5.75, 0.34, WALL_H - 0.16, 7.10, '#E8CFA6', { stroke: 'rgba(110,83,62,0.35)' });
    pushBox(boxes, 0.18, 0.96, 5.75, 0.68, 1.01, 7.10, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 0.18, WALL_H - 0.18, 5.75, 0.72, WALL_H - 0.06, 7.10, WALNUT, { topColor: WALNUT_L });
    // 南段暖白通顶无拉手收纳柜
    pushBox(boxes, 0.18, 0.02, 7.10, 0.72, WALL_H - 0.06, 8.20, CREAM, { topColor: '#FFFFFF' });

    // 5) 餐厅 6 人位岩板胡桃木餐桌 + 餐椅
    pushBox(boxes, 5.55, 0.7, 3.18, 7.65, 0.78, 4.18, '#F6F3EE', { topColor: '#FFFFFF' });
    pushBox(boxes, 5.75, 0.02, 3.35, 5.95, 0.7, 4.0, WALNUT);
    pushBox(boxes, 7.25, 0.02, 3.35, 7.45, 0.7, 4.0, WALNUT);
    for (var ci = 0; ci < 3; ci++) {
      var cxChair = 5.75 + ci * 0.68;
      pushBox(boxes, cxChair, 0.02, 2.78, cxChair + 0.42, 0.46, 3.12, STONE);
      pushBox(boxes, cxChair, 0.02, 4.24, cxChair + 0.42, 0.46, 4.58, STONE);
    }

    // 6) 封后南阳台：中右侧摆哑光黑跑步机朝向右侧大电视（移除敞口洗衣机；左端仅保留封闭暖白防晒家政柜轮廓备选）
    pushBox(boxes, 3.18, 0.02, 8.54, 3.88, WALL_H - 0.08, 9.68, CREAM, { topColor: '#FFFFFF', stroke: 'rgba(110,83,62,0.28)' });
    pushBox(boxes, 6.68, 0.01, 8.66, 8.70, 0.04, 9.72, '#3D3B38'); // 减振垫
    pushBox(boxes, 6.85, 0.04, 8.83, 8.50, 0.22, 9.54, '#242321', { topColor: '#353431' });
    pushBox(boxes, 8.26, 0.22, 8.86, 8.38, 1.15, 8.96, FRAME_C);
    pushBox(boxes, 8.26, 0.22, 9.42, 8.38, 1.15, 9.52, FRAME_C);
    pushBox(boxes, 8.18, 1.05, 8.84, 8.50, 1.24, 9.54, '#1C1B19', { topColor: '#383633' });

    // ---------- 右上角卧室 B · 次卧 + 办公桌 ----------
    pushBox(boxes, 9.84, 0.04, 1.38, 11.78, 0.44, 2.9, '#D4CBC0', { topColor: '#F5F1EB' });
    pushBox(boxes, 9.84, 0.44, 1.38, 10.02, 0.98, 2.9, '#B8AEA2');
    pushBox(boxes, 10.06, 0.44, 1.5, 10.48, 0.56, 2.08, '#FFFFFF');
    pushBox(boxes, 10.06, 0.44, 2.2, 10.48, 0.56, 2.78, '#FFFFFF');
    pushBox(boxes, 11.82, 0.68, 0.24, 12.92, 0.75, 1.15, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 12.12, 0.75, 0.34, 12.66, 1.14, 0.4, '#1F1E1C');
    pushBox(boxes, 12.16, 0.04, 1.24, 12.62, 0.78, 1.68, '#8E867E');
    pushBox(boxes, 11.95, 0.02, 2.48, 12.98, WALL_H - 0.08, 3.04, CREAM, { topColor: '#FFFFFF' });

    // ---------- 左上角卧室 A · 独立力量健身房（无跑步机） ----------
    var rx0 = 0.36, rx1 = 1.48, rz0 = 0.42, rz1 = 1.46;
    pushBox(boxes, rx0, 0.02, rz0, rx0 + 0.09, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz0, rx1, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, 0.02, rz1 - 0.09, rx0 + 0.09, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz1 - 0.09, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz0, rx1, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz1 - 0.09, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz0, rx0 + 0.09, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 1.3, rz0, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0 - 0.16, 0.88, rz1 - 0.07, rx1 + 0.16, 0.93, rz1 - 0.02, '#4A4845');
    pushBox(boxes, 1.68, 0.04, 1.18, 2.58, 0.42, 1.62, '#2B2927', { topColor: '#3C3A37' });
    pushBox(boxes, 0.22, 0.04, 2.02, 0.68, 0.68, 3.12, '#2F2D2B', { topColor: '#45423F' });
    pushBox(boxes, 2.86, 0.08, 0.65, 2.93, 1.36, 2.65, '#C8D6DF', { alpha: 0.72, glass: true, stroke: '#EED6AA' });

    // ---------- 右下角主卧套房 19.2㎡ + 主卫 7.0㎡（严守红线，仅轮廓示意） ----------
    pushBox(boxes, 11.15, 0.04, 6.85, 12.92, 0.46, 8.95, '#D7CFC5', { topColor: '#F7F4EE' });
    pushBox(boxes, 12.74, 0.46, 6.85, 12.94, 1.02, 8.95, '#B8AEA2');
    pushBox(boxes, 12.26, 0.46, 7.05, 12.68, 0.58, 7.75, '#FFFFFF');
    pushBox(boxes, 12.26, 0.46, 8.05, 12.68, 0.58, 8.75, '#FFFFFF');
    pushBox(boxes, 9.88, 0.02, 5.34, 11.18, 1.08, 6.62, '#EFE8DF', {
      topColor: '#FAF8F5',
      alpha: 0.74,
      stroke: WALNUT,
      dashed: true,
    });

    // ---------- 厨房 6.8㎡、公卫 4.7㎡、独立玄关 ----------
    pushBox(boxes, 3.1, 0.02, 0.2, 5.1, 0.84, 0.82, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 3.1, 0.02, 0.82, 3.72, 0.84, 2.95, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 4.46, 0.02, 1.65, 5.1, WALL_H - 0.1, 2.38, '#D7D2CA', { topColor: '#EAE6DF' });
    pushBox(boxes, 5.3, 0.02, 0.2, 5.88, WALL_H - 0.1, 2.15, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 7.05, 0.02, 0.22, 7.5, 0.45, 1.35, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 7.7, 0.02, 0.22, 8.75, 0.82, 0.75, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 8.88, 0.02, 0.22, 8.94, WALL_H - 0.14, 1.55, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });

    return { floors: floors, boxes: boxes };
  }

  function pointInPoly(px, py, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].x, yi = pts[i].y;
      var xj = pts[j].x, yj = pts[j].y;
      var intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function draw() {
    var rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = Math.round(rect.width * dpr);
    var ph = Math.round(rect.height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = rect.width;
    var h = rect.height;

    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#FBF9F6');
    bg.addColorStop(1, '#F3EEE7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    var cam = buildCamera(w, h);
    var scene = buildScene();

    var shPts = [
      project(cam, -0.3, -0.24, -0.3),
      project(cam, 14.05, -0.24, -0.3),
      project(cam, 14.05, -0.24, 10.45),
      project(cam, -0.3, -0.24, 10.45),
    ];
    if (shPts.every(Boolean)) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(shPts[0].x, shPts[0].y + 8);
      for (var si = 1; si < 4; si++) ctx.lineTo(shPts[si].x, shPts[si].y + 8);
      ctx.closePath();
      ctx.fillStyle = 'rgba(62, 53, 44, 0.08)';
      ctx.fill();
      ctx.restore();
    }

    var baseFaces = [];
    var solidFaces = [];
    var FACE_DEFS = [
      { idx: [0, 1, 2, 3], n: [0, 0, -1] },
      { idx: [4, 5, 6, 7], n: [0, 0, 1] },
      { idx: [0, 4, 7, 3], n: [-1, 0, 0] },
      { idx: [1, 2, 6, 5], n: [1, 0, 0] },
      { idx: [3, 2, 6, 7], n: [0, 1, 0] },
    ];

    for (var bi = 0; bi < scene.boxes.length; bi++) {
      var b = scene.boxes[bi];
      var corners = [
        [b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x1, b.y1, b.z0], [b.x0, b.y1, b.z0],
        [b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1],
      ];
      var proj = [];
      var ok = true;
      for (var ci = 0; ci < 8; ci++) {
        var pr = project(cam, corners[ci][0], corners[ci][1], corners[ci][2]);
        if (!pr) { ok = false; break; }
        proj.push(pr);
      }
      if (!ok) continue;

      for (var fi = 0; fi < FACE_DEFS.length; fi++) {
        var fd = FACE_DEFS[fi];
        var fpts = [proj[fd.idx[0]], proj[fd.idx[1]], proj[fd.idx[2]], proj[fd.idx[3]]];
        var mx = 0, my = 0, mz = 0;
        for (var k = 0; k < 4; k++) {
          mx += corners[fd.idx[k]][0];
          my += corners[fd.idx[k]][1];
          mz += corners[fd.idx[k]][2];
        }
        mx *= 0.25; my *= 0.25; mz *= 0.25;
        var facing = (cam.cx - mx) * fd.n[0] + (cam.cy - my) * fd.n[1] + (cam.cz - mz) * fd.n[2];
        if (!b.glass && facing <= 0) continue;

        var diff = Math.max(0, fd.n[0] * SUN[0] + fd.n[1] * SUN[1] + fd.n[2] * SUN[2]);
        var shade = 0.80 + 0.20 * diff;
        var baseColor = fd.n[1] === 1 && b.topColor ? b.topColor : b.color;
        var fill = fd.n[1] === 1 && b.topColor ? shadeHex(baseColor, 0.99, b.alpha) : shadeHex(baseColor, shade, b.alpha);
        var depth = (fpts[0].depth + fpts[1].depth + fpts[2].depth + fpts[3].depth) * 0.25;

        var faceObj = { pts: fpts, depth: depth, fill: fill, stroke: b.stroke, glass: b.glass, dashed: b.dashed };
        if (b.bias < 0) baseFaces.push(faceObj);
        else solidFaces.push(faceObj);
      }
    }

    function drawFace(f) {
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      ctx.lineTo(f.pts[1].x, f.pts[1].y);
      ctx.lineTo(f.pts[2].x, f.pts[2].y);
      ctx.lineTo(f.pts[3].x, f.pts[3].y);
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
      if (f.glass) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(f.pts[0].x * 0.7 + f.pts[1].x * 0.3, f.pts[0].y * 0.7 + f.pts[1].y * 0.3);
        ctx.lineTo(f.pts[3].x * 0.3 + f.pts[2].x * 0.7, f.pts[3].y * 0.3 + f.pts[2].y * 0.7);
        ctx.stroke();
        ctx.restore();
      }
      if (f.stroke) {
        ctx.save();
        if (f.dashed) ctx.setLineDash([4, 3]);
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = f.glass ? 1.1 : 0.75;
        ctx.stroke();
        ctx.restore();
      }
    }

    baseFaces.sort(function (a, b) { return b.depth - a.depth; });
    for (var i = 0; i < baseFaces.length; i++) drawFace(baseFaces[i]);

    floorHitPolys = [];
    for (var fli = 0; fli < scene.floors.length; fli++) {
      var fl = scene.floors[fli];
      var p0 = project(cam, fl.x0, 0.005, fl.z0);
      var p1 = project(cam, fl.x1, 0.005, fl.z0);
      var p2 = project(cam, fl.x1, 0.005, fl.z1);
      var p3 = project(cam, fl.x0, 0.005, fl.z1);
      if (!p0 || !p1 || !p2 || !p3) continue;
      var poly = [p0, p1, p2, p3];
      floorHitPolys.push({ roomId: fl.roomId, pts: poly });

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = fl.color;
      ctx.fill();

      var isActive = state.selectedRoom === fl.roomId || state.hoveredRoom === fl.roomId;
      if (isActive) {
        ctx.fillStyle = state.selectedRoom === fl.roomId ? 'rgba(110,83,62,0.14)' : 'rgba(110,83,62,0.08)';
        ctx.fill();
      }

      if (fl.grid) {
        ctx.save();
        ctx.strokeStyle = fl.gridColor;
        ctx.lineWidth = 0.65;
        for (var gx = fl.x0 + fl.grid; gx < fl.x1 - 0.05; gx += fl.grid) {
          var ga = project(cam, gx, 0.008, fl.z0);
          var gb = project(cam, gx, 0.008, fl.z1);
          if (ga && gb) { ctx.beginPath(); ctx.moveTo(ga.x, ga.y); ctx.lineTo(gb.x, gb.y); ctx.stroke(); }
        }
        if (!fl.plank) {
          for (var gz = fl.z0 + fl.grid; gz < fl.z1 - 0.05; gz += fl.grid) {
            var gc = project(cam, fl.x0, 0.008, gz);
            var gd = project(cam, fl.x1, 0.008, gz);
            if (gc && gd) { ctx.beginPath(); ctx.moveTo(gc.x, gc.y); ctx.lineTo(gd.x, gd.y); ctx.stroke(); }
          }
        }
        ctx.restore();
      }

      if (fl.dashedBorder) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = 'rgba(110,83,62,0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    solidFaces.sort(function (a, b) { return b.depth - a.depth; });
    for (var sfi = 0; sfi < solidFaces.length; sfi++) drawFace(solidFaces[sfi]);

    // Step D: 带防重叠避让的中文空间标注与关键构图细节微标
    labelHitBoxes = [];
    ctx.textBaseline = 'middle';
    var placed = [];
    function resolveCollision(box) {
      for (var iter = 0; iter < 14; iter++) {
        var hit = false;
        for (var pi = 0; pi < placed.length; pi++) {
          var o = placed[pi];
          var ox = Math.min(box.x1, o.x1) - Math.max(box.x0, o.x0);
          var oy = Math.min(box.y1, o.y1) - Math.max(box.y0, o.y0);
          if (ox > -4 && oy > -3) {
            hit = true;
            var shiftY = (box.y0 + box.y1) <= (o.y0 + o.y1) ? -(oy + 4) : (oy + 4);
            box.y0 += shiftY;
            box.y1 += shiftY;
          }
        }
        if (!hit) break;
      }
      var bh = box.y1 - box.y0;
      var bw = box.x1 - box.x0;
      if (box.y0 < 44) { box.y0 = 44; box.y1 = 44 + bh; }
      if (box.y1 > h - 10) { box.y1 = h - 10; box.y0 = box.y1 - bh; }
      if (box.x0 < 10) { box.x0 = 10; box.x1 = 10 + bw; }
      if (box.x1 > w - 64) { box.x1 = w - 64; box.x0 = box.x1 - bw; }
      placed.push(box);
      return box;
    }

    var roomCards = [];
    for (var ri = 0; ri < rooms.length; ri++) {
      var rm = rooms[ri];
      var rp = project(cam, rm.cx, 1.52, rm.cz);
      if (!rp) continue;
      ctx.font = '600 11px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      var titleW = ctx.measureText(rm.label).width;
      ctx.font = '500 9.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      var areaW = ctx.measureText(rm.area).width;
      var padX = 7;
      var pillW = titleW + areaW + padX * 2 + 6;
      var pillH = 21;
      var box = resolveCollision({
        x0: rp.x - pillW * 0.5,
        y0: rp.y - pillH * 0.5,
        x1: rp.x + pillW * 0.5,
        y1: rp.y + pillH * 0.5,
      });
      roomCards.push({ rm: rm, anchor: rp, box: box, titleW: titleW, padX: padX });
    }

    var microTags = [
      { text: '沙发背长电竞桌', x: 3.95, y: 1.02, z: 5.05, accent: true },
      { text: '西墙通顶收纳柜', x: 0.45, y: 1.48, z: 6.45, accent: false },
      { text: '东墙嵌入大电视', x: 9.48, y: 1.42, z: 6.75, accent: false },
      { text: '靠窗跑步机', x: 7.70, y: 1.28, z: 9.2, accent: false },
      { text: '更衣室+梳妆台', x: 10.52, y: 1.12, z: 5.98, accent: true },
      { text: '主卫 7.0㎡（待复尺）', x: 11.45, y: 0.32, z: 4.15, accent: true },
    ];
    var microCards = [];
    for (var mi = 0; mi < microTags.length; mi++) {
      var mt = microTags[mi];
      var mp = project(cam, mt.x, mt.y, mt.z);
      if (!mp) continue;
      ctx.font = '500 10px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      var tw = ctx.measureText(mt.text).width + 10;
      var th = 17;
      var mbox = resolveCollision({
        x0: mp.x - tw * 0.5,
        y0: mp.y - th * 0.5,
        x1: mp.x + tw * 0.5,
        y1: mp.y + th * 0.5,
      });
      microCards.push({ mt: mt, anchor: mp, box: mbox });
    }

    for (var mci = 0; mci < microCards.length; mci++) {
      var mc = microCards[mci];
      var mb = mc.box;
      var mcx = (mb.x0 + mb.x1) * 0.5;
      var mcy = (mb.y0 + mb.y1) * 0.5;
      if (Math.hypot(mcx - mc.anchor.x, mcy - mc.anchor.y) > 12) {
        ctx.save();
        ctx.strokeStyle = 'rgba(110,83,62,0.35)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(mc.anchor.x, mc.anchor.y);
        ctx.lineTo(mcx, mcy);
        ctx.stroke();
        ctx.fillStyle = '#6E533E';
        ctx.beginPath();
        ctx.arc(mc.anchor.x, mc.anchor.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = mc.mt.accent ? 'rgba(242,236,228,0.95)' : 'rgba(255,255,255,0.92)';
      ctx.strokeStyle = mc.mt.accent ? 'rgba(110,83,62,0.58)' : 'rgba(165,158,149,0.58)';
      ctx.lineWidth = 0.8;
      if (mc.mt.accent && mc.mt.text.indexOf('电竞') === -1) ctx.setLineDash([3, 2]);
      ctx.beginPath();
      rrect(ctx, mb.x0, mb.y0, mb.x1 - mb.x0, mb.y1 - mb.y0, 4);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '500 10px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      ctx.fillStyle = mc.mt.accent ? '#4F3A2A' : '#3E3B37';
      ctx.textAlign = 'center';
      ctx.fillText(mc.mt.text, mcx, mcy + 0.5);
      ctx.restore();
    }

    for (var rci = 0; rci < roomCards.length; rci++) {
      var rc = roomCards[rci];
      var rb = rc.box;
      var rcx = (rb.x0 + rb.x1) * 0.5;
      var rcy = (rb.y0 + rb.y1) * 0.5;
      var active = state.selectedRoom === rc.rm.id || state.hoveredRoom === rc.rm.id;
      labelHitBoxes.push({ roomId: rc.rm.id, x0: rb.x0, y0: rb.y0, x1: rb.x1, y1: rb.y1 });

      if (Math.hypot(rcx - rc.anchor.x, rcy - rc.anchor.y) > 16) {
        ctx.save();
        ctx.strokeStyle = 'rgba(110,83,62,0.32)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(rc.anchor.x, rc.anchor.y);
        ctx.lineTo(rcx, rcy);
        ctx.stroke();
        ctx.fillStyle = '#6E533E';
        ctx.beginPath();
        ctx.arc(rc.anchor.x, rc.anchor.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = active ? '#1F1E1C' : 'rgba(250,248,245,0.96)';
      ctx.strokeStyle = active ? '#1F1E1C' : rc.rm.id === 'master' ? 'rgba(110,83,62,0.58)' : 'rgba(206,198,187,0.95)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      rrect(ctx, rb.x0, rb.y0, rb.x1 - rb.x0, rb.y1 - rb.y0, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '600 11px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      ctx.fillStyle = active ? '#FAF8F5' : '#1F1E1C';
      ctx.fillText(rc.rm.label, rb.x0 + rc.padX, rcy + 0.5);

      ctx.font = '500 9.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
      ctx.fillStyle = active ? '#EED6AA' : '#6E533E';
      ctx.fillText(rc.rm.area, rb.x0 + rc.padX + rc.titleW + 5, rcy + 0.5);
      ctx.restore();
    }

    // 指北针（上北下南左西右东）
    var compX = w - 34;
    var compY = 34;
    ctx.save();
    ctx.translate(compX, compY);
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.strokeStyle = '#E7E2DA';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    ctx.rotate(-state.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(4, 2); ctx.lineTo(0, -1); ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fillStyle = '#6E533E';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 11); ctx.lineTo(3.5, 2); ctx.lineTo(-3.5, 2);
    ctx.closePath();
    ctx.fillStyle = '#D6CFC6';
    ctx.fill();
    ctx.rotate(state.yaw);
    ctx.font = '600 9.5px system-ui,sans-serif';
    ctx.fillStyle = '#4F3A2A';
    ctx.textAlign = 'center';
    ctx.fillText('北 N', 0, 27);
    ctx.restore();

    // 左上角当前格局状态轻提示
    var modeBadge = state.glassDoor
      ? '可选预留预览：极窄黑框隐藏轨道移门（闭合态）'
      : '默认完全敞开：63.0㎡ 南向大横厅 · 沙发背后平行长电竞桌';
    ctx.save();
    ctx.font = '500 11px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
    var mbW = ctx.measureText(modeBadge).width + 18;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.strokeStyle = '#E7E2DA';
    ctx.lineWidth = 1;
    ctx.beginPath();
    rrect(ctx, 14, 14, mbW, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = state.glassDoor ? '#1F1E1C' : '#6E533E';
    ctx.textAlign = 'left';
    ctx.fillText(modeBadge, 23, 26.5);
    ctx.restore();
  }

  function step() {
    if (destroyed) return;
    rafId = 0;
    var k = 0.16;
    var targetDoor = state.glassDoor ? 1 : 0;
    var diff =
      Math.abs(state.yaw - state.targetYaw) +
      Math.abs(state.pitch - state.targetPitch) +
      Math.abs(state.dist - state.targetDist) +
      Math.abs(state.tx - state.targetTx) +
      Math.abs(state.tz - state.targetTz) +
      Math.abs(state.doorProgress - targetDoor);

    if (diff > 0.002) {
      state.yaw += (state.targetYaw - state.yaw) * k;
      state.pitch += (state.targetPitch - state.pitch) * k;
      state.dist += (state.targetDist - state.dist) * k;
      state.tx += (state.targetTx - state.tx) * k;
      state.tz += (state.targetTz - state.tz) * k;
      state.doorProgress += (targetDoor - state.doorProgress) * 0.18;
      draw();
      rafId = requestAnimationFrame(step);
    } else {
      state.yaw = state.targetYaw;
      state.pitch = state.targetPitch;
      state.dist = state.targetDist;
      state.tx = state.targetTx;
      state.tz = state.targetTz;
      state.doorProgress = targetDoor;
      draw();
    }
  }

  function schedule() {
    if (!destroyed && !rafId) rafId = requestAnimationFrame(step);
  }

  function hitTest(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var x = clientX - r.left;
    var y = clientY - r.top;
    for (var i = labelHitBoxes.length - 1; i >= 0; i--) {
      var b = labelHitBoxes[i];
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return b.roomId;
    }
    for (var j = floorHitPolys.length - 1; j >= 0; j--) {
      if (pointInPoly(x, y, floorHitPolys[j].pts)) return floorHitPolys[j].roomId;
    }
    return null;
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    pointerMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
    if (canvas.setPointerCapture && e.pointerId !== undefined) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function onPointerMove(e) {
    if (dragging) {
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) pointerMoved = true;
      lastX = e.clientX;
      lastY = e.clientY;
      state.targetYaw -= dx * 0.008;
      state.targetPitch = Math.max(0.28, Math.min(1.36, state.targetPitch + dy * 0.0065));
      state.yaw = state.targetYaw;
      state.pitch = state.targetPitch;
      if (state.activeView !== null) {
        state.activeView = null;
        onViewChange(null);
      }
      draw();
      return;
    }
    var hit = hitTest(e.clientX, e.clientY);
    if (hit !== state.hoveredRoom) {
      state.hoveredRoom = hit;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      draw();
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = state.hoveredRoom ? 'pointer' : 'grab';
    if (!pointerMoved) {
      var hit = hitTest(e.clientX, e.clientY);
      state.selectedRoom = hit === state.selectedRoom ? null : hit;
      onSelectRoom(state.selectedRoom);
      draw();
    }
  }

  function onWheel(e) {
    e.preventDefault();
    var factor = e.deltaY > 0 ? 1.08 : 0.92;
    state.targetDist = Math.max(7.2, Math.min(28, state.targetDist * factor));
    schedule();
  }

  function onTouchStart(e) {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
    }
  }
  function onTouchMove(e) {
    if (e.touches.length === 2 && pinchDist > 0) {
      e.preventDefault();
      var next = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      if (next > 0) {
        state.targetDist = Math.max(7.2, Math.min(28, state.targetDist * (pinchDist / next)));
        pinchDist = next;
        schedule();
      }
    }
  }
  function onTouchEnd() { pinchDist = 0; }
  function onResize() { draw(); }

  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);
  window.addEventListener('resize', onResize);

  draw();

  return {
    setView: function (viewId) {
      var v = views.find(function (x) { return x.id === viewId; }) || views[0];
      state.targetYaw = v.yaw;
      state.targetPitch = v.pitch;
      state.targetDist = v.dist;
      state.targetTx = v.tx;
      state.targetTz = v.tz;
      state.activeView = v.id;
      onViewChange(v.id);
      if (v.id === 'master') {
        state.selectedRoom = 'master';
        onSelectRoom('master');
      } else if (v.id === 'esports') {
        state.selectedRoom = 'bedroom-d';
        onSelectRoom('bedroom-d');
      } else if (v.id === 'study') {
        state.selectedRoom = 'bedroom-b';
        onSelectRoom('bedroom-b');
      } else if (v.id === 'gym') {
        state.selectedRoom = 'bedroom-a';
        onSelectRoom('bedroom-a');
      } else if (v.id === 'great-hall') {
        state.selectedRoom = 'bedroom-d';
        onSelectRoom('bedroom-d');
      } else if (v.id === 'overview') {
        state.selectedRoom = null;
        onSelectRoom(null);
      }
      schedule();
    },
    setGlassDoor: function (closed, instant) {
      state.glassDoor = !!closed;
      if (instant) {
        state.doorProgress = state.glassDoor ? 1 : 0;
        draw();
      } else {
        schedule();
      }
    },
    zoomBy: function (factor) {
      state.targetDist = Math.max(7.2, Math.min(28, state.targetDist * factor));
      schedule();
    },
    reset: function () {
      this.setView(views[0].id);
    },
    selectRoom: function (roomId) {
      state.selectedRoom = roomId;
      onSelectRoom(roomId);
      draw();
    },
    destroy: function () {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
    },
  };
}
