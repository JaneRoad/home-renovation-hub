/**
 * 零外部依赖 HTML5 Canvas 3D 建筑轴测/透视户型示意引擎（意式极简暖白细线风）。
 *
 * 严格按套内+阳台实测尺寸比例与原朝向建模（上北下南左西右东，绝不翻转）：
 *   X: 西 (0) -> 东 (11.56m)
 *   Y: 地面 (0) -> 剖切墙顶 (1.46m)
 *   Z: 北 (0) -> 南 (13.22m)
 *
 * 关键空间实测落位：
 *   - 独立玄关：中左侧西墙（卧室 A 下方、卧室 D 上方，宽约 1.49m，进门正对实体墙、右转 90° 入客餐厅）；
 *   - 正北侧：左上角卧室 A（10.4㎡ 力量健身房）+ 厨房（6.8㎡）+ 公卫 B（4.7㎡ 干湿二分离）紧邻排布，右接东北双面采光卧室 B（10.7㎡ 方案 A1 对角错位+西南内开门）；
 *   - 63.0㎡ 南向贯通大横厅（客厅 39.2㎡ + 卧室 D 12.2㎡ + 6.68m 宽封南阳台 11.6㎡）：
 *     东墙嵌入式哑光黑框大电视 + 悬浮低地台；中轴暖灰大沙发朝东；紧贴沙发靠背平行放置 2.4m 深胡桃木双屏电竞桌；
 *     卧室 D 西墙做整面 3.68m 暖白 + 深胡桃木暖光通顶收纳展示柜；
 *     封后南阳台三段式：最西端一体式封闭暖白防晒家政区（叠放洗烘+洗衣台盆+底部嵌入式扫地机基站）、中偏西正面看电视跑步机（视距约 3.4m–3.8m）、最东端意式极简深胡桃木+极窄黑框玻璃猫房；
 *   - 东南侧：主卫（7.0㎡ 双台盆+独立马桶+淋浴）+ 主卧套房方案 B（19.2㎡，北段 1.90–1.95m L 型单排更衣与通顶每日衣柜+东墙面朝东悬空梳妆台及上方到顶吊柜+无遮挡内开主卫门 + 交界处顶轨轻量柔性隔断 + 南段纯睡眠区彻底零衣柜、西墙 5–7cm 真隔音与无厚床头高脚架空床、床尾至东墙留白约 1.60m + 保留干净东南 L 型飘窗，主卧不让猫进）。
 */

export const FLOORPLAN_3D_VIEWS = [
  { id: 'overview', label: '全景鸟瞰', yaw: -0.22, pitch: 0.78, dist: 17.8, tx: 5.75, tz: 6.50 },
  { id: 'great-hall', label: '63㎡ 大横厅 + 阳台三段/猫房', yaw: -0.24, pitch: 0.56, dist: 11.2, tx: 3.50, tz: 10.35 },
  { id: 'esports', label: '沙发背电竞区 + 西墙柜', yaw: 0.36, pitch: 0.56, dist: 8.8, tx: 1.95, tz: 9.85 },
  { id: 'study', label: '卧室 B 方案 A1（次卧+办公）', yaw: -0.45, pitch: 0.66, dist: 8.2, tx: 9.95, tz: 3.45 },
  { id: 'gym', label: '卧室 A 力量健身房', yaw: 0.48, pitch: 0.62, dist: 8.6, tx: 2.65, tz: 1.85 },
  { id: 'master', label: '主卧方案 B + 双台盆主卫', yaw: -0.30, pitch: 0.74, dist: 8.5, tx: 8.62, tz: 8.55 },
];

export const FLOORPLAN_3D_ROOMS = [
  {
    id: 'living',
    label: '客厅 + 封后南阳台',
    area: '39.2 + 11.6㎡',
    sub: '含卧室 D 共 63.0㎡ 大横厅 · 阳台三段式',
    cx: 4.75,
    cz: 9.45,
    x0: 2.85,
    z0: 3.44,
    x1: 6.68,
    z1: 13.22,
    note: '63.0㎡ 南向贯通大横厅 + 封后南阳台（6.68m×1.65m）三段式：最西端（1.30m×1.65m）做一体式封闭暖白防晒家政区（叠放洗烘 65–70cm + 洗衣台盆 55–60cm + 台盆下悬空 18–20cm 嵌入式扫地机上下水基站，开工核实西端立管为污水管）；中偏西（x≈1.75–3.65m）哑光黑跑步机正面朝东微偏东北 15° 直对东墙 85 寸大电视（视距 3.4m–3.8m 零遮挡）；最东端（1.20m×1.65m）紧贴电视墙南端做深胡桃木+极窄黑框玻璃猫房（预埋玻璃槽、顶面独立静音换气扇+暖光灯带、墙面≥3 个五孔插座+独立换气开关、内置自动猫砂盆/饮水机/上墙猫跳台）。',
  },
  {
    id: 'bedroom-d',
    label: '卧室 D · 沙发背电竞区',
    area: '12.2㎡',
    sub: '完全敞开 · 西墙 3.68m 通顶收纳柜',
    cx: 1.65,
    cz: 9.55,
    x0: 0,
    z0: 7.58,
    x1: 2.95,
    z1: 11.57,
    note: '完全敞开融入 63.0㎡ 大横厅：2.2m–2.6m 超长深胡桃木电竞桌紧贴沙发靠背平行放置（面朝东越过沙发望客厅与南阳台）；西墙做整面 3.68m 暖白无拉手 + 中段深胡桃木 3500K 暖光开放格通顶收纳展示柜，与南阳台西端一体家政区清晰分区、收口统一。',
  },
  {
    id: 'bedroom-b',
    label: '卧室 B · 次卧+办公',
    area: '10.7㎡',
    sub: '双面采光 · 方案 A1 对角错位',
    cx: 10.05,
    cz: 3.38,
    x0: 8.43,
    z0: 1.72,
    x1: 11.56,
    z1: 5.13,
    note: '3.13m × 3.41m 东北双面采光，采用方案 A1（零撞门/零堵窗/零椅卡死）：西南角设约 0.85m 内开房门；东南角南北向放 1.5m×2.0m 齐边窄框床（床头稳靠南墙、东侧距东窗留 18cm 窗帘位）；西北角贴西墙北半段摆 1.45m×0.65m 深胡桃木办公桌（面朝西实墙享双面柔和侧光，东侧留足 0.90m+ 座椅后撤空间）；西南门后配约 0.95m 轻衣柜。动工前须复检整改北窗下方内墙水渍渗漏。',
  },
  {
    id: 'bedroom-a',
    label: '卧室 A · 力量健身房',
    area: '10.4㎡',
    sub: '无梁平顶',
    cx: 2.63,
    cz: 1.72,
    x0: 1.13,
    z0: 0,
    x1: 4.13,
    z1: 3.44,
    note: '3.00m × 3.44m 北向单面窗、顶面无跨中大梁；铺深灰橡胶减振地垫，专注紧凑型龙门架/深蹲架、杠铃片、哑铃架与洞洞板（无跑步机，有氧放南阳台正对电视），不做不可逆木作。',
  },
  {
    id: 'master',
    label: '主卧套房 + 双台盆主卫',
    area: '19.2 + 7.0㎡',
    sub: '方案 B · 北段更衣梳妆闭环 + 睡眠区零衣柜 · 不让猫进',
    cx: 8.35,
    cz: 10.45,
    x0: 6.68,
    z0: 5.13,
    x1: 10.43,
    z1: 12.10,
    note: '按主卧「适我化」方案 B 建模（3.75m×5.12m，保留东南 L 型飘窗，平地进深约 4.57m）：北段 1.90–1.95m×3.75m 采用 L 型单排布局（不做南北双排 0.60m 柜）——北墙中偏左设无遮挡内开主卫门（复尺核验周边是否为非承重轻体墙，若可西移 20–30cm 东北每日衣柜可拉长至约 2.0m），东北实墙约 1.75m×0.60m 全封闭哑光暖白每日衣柜通顶做到天花板（最上层 55cm 顶柜放冬被/压缩袋，内嵌 50–60cm 次净衣挂区与下置抽拉脏衣篮，柜前留 1.30–1.35m 净通道），东墙北段设 1.05m×0.48m 面朝东悬空深胡桃木梳妆台（CRI≥95 补光镜不向床反光，椅后净宽 >1.60m，上方 60cm 以上配 40–45cm 深到顶吊柜扩充收纳）与侧装全身镜，早起洗漱换衣梳妆全程不折返睡眠区；南北交界预埋顶轨设轻量柔性隔断（厚遮光帘+极窄黑框长虹/茶玻移门）并分睡眠/更衣/梳妆/起夜四路照明；南段纯睡眠区彻底零衣柜（床尾至东墙留白约 1.60m、100% 可逆），西墙做 5–7cm 真隔音构造+深胡桃木半墙，东西向摆 1.8m×2.0m 无厚床头高脚架空床（扫地机无死角通行、暂不配床尾凳），换季大件通过北段顶柜/梳妆台吊柜挖潜及玄关/次卧 B/卧室 D 西墙大柜全屋分流，东南 L 型飘窗保持干净留白（极简薄坐垫）；7.0㎡ 主卫保留 1.6m–1.8m 双台盆+独立马桶+淋浴；主卧不让猫进。',
  },
  {
    id: 'kitchen',
    label: '厨房',
    area: '6.8㎡',
    sub: '正北墙带窗',
    cx: 5.4,
    cz: 2.08,
    x0: 4.13,
    z0: 0.72,
    x1: 6.68,
    z1: 3.44,
    note: '6.8㎡ 正北墙带窗厨房，紧邻公卫 B 与餐厅，全屋嵌入式家电规划（嵌入式洗碗机、嵌入式冰箱与净水机位）。',
  },
  {
    id: 'bath',
    label: '公卫湿区',
    area: '4.7㎡',
    sub: '干湿二分离 · 外置洗手台',
    cx: 7.55,
    cz: 1.55,
    x0: 6.68,
    z0: 0.72,
    x1: 8.43,
    z1: 3.44,
    note: '4.7㎡（1.75m × 2.68m）参考 139 户型做干湿二分离：南端外置独立悬空洗手台 + 防雾镜柜（进深约 0.85m–0.90m 面向过道）；中间磨砂/长虹玻璃隔断门；北端独立湿区配智能马桶 + 淋浴 + 北向明窗，复尺核验立管与排水坡度。',
  },
  {
    id: 'entry',
    label: '独立玄关',
    area: '西侧入户',
    sub: '宽约 1.49m',
    cx: 1.95,
    cz: 6.3,
    x0: 1.13,
    z0: 5.55,
    x1: 2.85,
    z1: 7.04,
    note: '西侧独立入户玄关（中左西墙，卧室 A 下方、卧室 D 上方，宽约 1.49m，进门正对实体墙、右转 90° 入客餐厅）：实体墙可做装饰画/洞洞板或隐形盖板遮挡强弱电箱（留检修口），配人来即亮感应筒灯/灯带与窄边框全身镜提亮扩容；通顶鞋柜明确做在入户门内侧（不做门外公共消防走廊），底留空 15–18cm 放常穿鞋并便于扫地机清扫、下柜百叶/格栅或透气孔防闷味、柜内预留 1–2 个五孔插座供除臭烘干、中部 35–45cm 镂空台面配带开关插座，采购大件前先核对入户门净宽与 90° 转角回转空间。',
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
      rotY: o.rotY || 0,
      pivX: o.pivX !== undefined ? o.pivX : (x0 + x1) * 0.5,
      pivZ: o.pivZ !== undefined ? o.pivZ : (z0 + z1) * 0.5,
    });
  }

  function buildScene() {
    var WALL_H = 1.46;
    var EXT_T = 0.16;
    var WALL_C = '#F5F1EB';
    var GLASS_C = '#C6DCE6';
    var SHEER_C = '#FFFDF9';
    var FRAME_C = '#242220';
    var WALNUT = '#5D4433';
    var WALNUT_L = '#7A5D49';
    var CREAM = '#FAF8F4';
    var STONE = '#D8D1C7';

    // 1. 房间地面区块（严格还原真实轮廓：中左西墙独立玄关，厨房与公卫 B 紧邻正北墙，6.68m 宽南阳台贯通卧室 D + 客厅）
    var floors = [
      // 卧室 A（左上角，10.4㎡）
      { roomId: 'bedroom-a', x0: 1.13, z0: 0, x1: 4.13, z1: 3.44, color: '#4B4845', grid: 0.6, gridColor: 'rgba(255,255,255,0.07)' },
      // 厨房（正北墙，6.8㎡）
      { roomId: 'kitchen', x0: 4.13, z0: 0.72, x1: 6.68, z1: 3.44, color: '#E8E4DC', grid: 0.75, gridColor: 'rgba(62,59,55,0.08)' },
      // 公卫 B 湿区（北段，智能马桶 + 淋浴）+ 外置干区（南段，洗手台面向过道）
      { roomId: 'bath', x0: 6.68, z0: 0.72, x1: 8.43, z1: 2.52, color: '#E1DED7', grid: 0.6, gridColor: 'rgba(62,59,55,0.09)' },
      { roomId: 'bath', x0: 6.68, z0: 2.52, x1: 8.43, z1: 3.44, color: '#EDE9E1', grid: 0.6, gridColor: 'rgba(110,83,62,0.08)' },
      // 卧室 B（右上角东北边套，10.7㎡）
      { roomId: 'bedroom-b', x0: 8.43, z0: 1.72, x1: 11.56, z1: 5.13, color: '#DFCCB6', grid: 0.55, gridColor: 'rgba(110,83,62,0.12)', plank: true },
      // 独立玄关（中左西墙，卧室 A 下方、卧室 D 上方，宽约 1.49m）
      { roomId: 'entry', x0: 1.13, z0: 5.55, x1: 2.85, z1: 7.04, color: '#EBE6DD', grid: 0.75, gridColor: 'rgba(110,83,62,0.09)' },
      // 客餐厅主区（浅暖灰柔光大砖通铺）
      { roomId: 'living', x0: 2.85, z0: 3.44, x1: 6.68, z1: 11.57, color: '#EFECE6', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      // 东侧北过道（衔接公卫 B 外置干区与卧室 B）
      { roomId: 'living', x0: 6.68, z0: 3.44, x1: 8.43, z1: 5.13, color: '#EFECE6', grid: 1.0, gridColor: 'rgba(110,83,62,0.07)' },
      // 左下角卧室 D · 沙发背电竞区（12.2㎡，与客厅无缝通铺）
      { roomId: 'bedroom-d', x0: 0, z0: 7.58, x1: 2.95, z1: 11.57, color: '#EFECE6', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      // 封后南阳台（11.6㎡，6.68m × 1.65m，完整贯通卧室 D + 客厅）
      { roomId: 'living', x0: 0, z0: 11.57, x1: 6.68, z1: 13.22, color: '#EDEAE3', grid: 1.2, gridColor: 'rgba(110,83,62,0.07)' },
      // 主卫 A（7.0㎡ 大明卫：1.6m-1.8m 双台盆 + 独立马桶 + 淋浴隔断）
      { roomId: 'master', x0: 6.68, z0: 5.13, x1: 10.43, z1: 6.98, color: '#E8E4DC', grid: 0.65, gridColor: 'rgba(110,83,62,0.09)' },
      // 主卧套房 C（19.2㎡：北段步入式更衣室与悬空梳妆台 + 南段纯粹睡眠区与 L 型飘窗）
      { roomId: 'master', x0: 6.68, z0: 6.98, x1: 10.43, z1: 12.10, color: '#E2D0BB', grid: 0.55, gridColor: 'rgba(110,83,62,0.11)', plank: true },
    ];

    var boxes = [];

    // 紧贴真实轮廓的建筑薄底座（分块贴合凹凸外廓，避免把电梯厅画进室内）
    pushBox(boxes, 0.96, -0.22, -0.18, 4.28, 0, 3.60, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, 4.05, -0.22, 0.54, 8.60, 0, 5.25, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, 8.35, -0.22, 1.54, 11.74, 0, 5.30, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, 2.70, -0.22, 3.30, 6.84, 0, 7.75, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, 0.96, -0.22, 5.38, 3.00, 0, 7.22, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, -0.18, -0.22, 7.42, 6.84, 0, 13.40, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    pushBox(boxes, 6.54, -0.22, 4.98, 10.60, 0, 12.28, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });

    // ---------- 外墙与门窗（严格对齐链家实测尺寸图） ----------
    // 1) 卧室 A 北外墙（z = 0）& 西外墙（x = 1.13）
    pushSegmentedWall(boxes, 1.13, 0, 1.90, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 1.90, 0, 0, 3.38, 0.42, EXT_T, WALL_C);
    pushBox(boxes, 1.90, 0.42, 0.04, 3.38, WALL_H - 0.06, 0.12, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 2.62, 0.42, 0.03, 2.66, WALL_H - 0.04, 0.13, FRAME_C);
    pushSegmentedWall(boxes, 3.38, 0, 4.13, EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 0, 1.13 + EXT_T, 3.44, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 4.00, 0, 4.16, 0.84, 0, WALL_H, WALL_C);

    // 2) 厨房与公卫 B 正北外墙（z = 0.72，两者直接紧邻，无入户门）
    pushSegmentedWall(boxes, 4.13, 0.72, 4.60, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 4.60, 0, 0.72, 6.18, 0.55, 0.72 + EXT_T, WALL_C);
    pushBox(boxes, 4.60, 0.55, 0.76, 6.18, WALL_H - 0.06, 0.84, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 6.18, 0.72, 7.08, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 7.08, 0, 0.72, 7.98, 0.60, 0.72 + EXT_T, WALL_C);
    pushBox(boxes, 7.08, 0.60, 0.76, 7.98, WALL_H - 0.06, 0.84, GLASS_C, { alpha: 0.44, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 7.98, 0.72, 8.43, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 8.27, 0.72, 8.43, 1.84, 0, WALL_H, WALL_C);

    // 3) 卧室 B 北窗 + 东侧山墙窗（双面采光）
    pushSegmentedWall(boxes, 8.43, 1.72, 9.20, 1.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 9.20, 0, 1.72, 10.76, 0.42, 1.72 + EXT_T, WALL_C);
    pushBox(boxes, 9.20, 0.42, 1.76, 10.76, WALL_H - 0.06, 1.84, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 9.96, 0.42, 1.75, 10.00, WALL_H - 0.04, 1.85, FRAME_C);
    pushSegmentedWall(boxes, 10.76, 1.72, 11.56, 1.72 + EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 11.40, 1.72, 11.56, 2.52, 0, WALL_H, WALL_C);
    pushBox(boxes, 11.40, 0, 2.52, 11.56, 0.42, 4.18, WALL_C);
    pushBox(boxes, 11.44, 0.42, 2.52, 11.52, WALL_H - 0.06, 4.18, GLASS_C, { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 11.40, 4.18, 11.56, 5.13, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.43, 4.97, 11.56, 5.13, 0, WALL_H, WALL_C);

    // 4) 主卫 A + 主卧 C 东外墙与南向 L 型转角大飘窗（x = 10.43, z = 12.10）
    pushSegmentedWall(boxes, 10.27, 5.13, 10.43, 5.62, 0, WALL_H, WALL_C);
    pushBox(boxes, 10.27, 0, 5.62, 10.43, 0.56, 6.56, WALL_C);
    pushBox(boxes, 10.31, 0.56, 5.62, 10.39, WALL_H - 0.06, 6.56, GLASS_C, { alpha: 0.44, glass: true, stroke: FRAME_C });
    pushSegmentedWall(boxes, 10.27, 6.56, 10.43, 10.25, 0, WALL_H, WALL_C);
    // 主卧南向 L 型转角大飘窗（东段 + 南段 + 飘窗台）
    pushBox(boxes, 9.90, 0, 10.25, 10.43, 0.46, 12.10, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 7.50, 0, 11.55, 10.43, 0.46, 12.10, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 10.33, 0.46, 10.25, 10.41, WALL_H - 0.05, 12.06, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.50, 0.46, 12.00, 10.41, WALL_H - 0.05, 12.08, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 10.31, 0.46, 11.98, 10.42, WALL_H - 0.04, 12.09, FRAME_C);
    pushSegmentedWall(boxes, 6.68, 11.94, 7.50, 12.10, 0, WALL_H, WALL_C);

    // 5) 中左侧西墙：餐厅凹口西墙 + 独立玄关入户门（宽约 1.49m）+ 卧室 D 西实墙
    pushSegmentedWall(boxes, 1.13, 3.28, 2.95, 3.44, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 2.80, 3.44, 2.96, 5.65, 0, WALL_H, WALL_C);
    // 独立玄关北墙、西侧入户防盗门（深胡桃木色）、南墙
    pushSegmentedWall(boxes, 1.13, 5.45, 2.96, 5.61, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 5.55, 1.29, 5.76, 0, WALL_H, WALL_C);
    pushBox(boxes, 1.15, 0, 5.76, 1.27, WALL_H - 0.08, 6.82, WALNUT, { topColor: WALNUT_L }); // 西侧入户门
    pushSegmentedWall(boxes, 1.13, 6.82, 1.29, 7.08, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 6.96, 2.85, 7.10, 0, WALL_H, WALL_C);
    // 卧室 D 西北转角与整面西实墙（x = 0，z: 7.58 -> 13.22）
    pushSegmentedWall(boxes, 0, 7.46, 1.29, 7.62, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 7.04, 1.29, 7.62, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 0, 7.58, EXT_T, 13.22, 0, WALL_H, WALL_C);

    // 6) 封后南阳台（6.68m × 1.65m，x: 0..6.68, z = 13.22）：高透全景大玻璃 + 轻盈白纱帘（避开西端家政台盆与东端猫房）
    pushBox(boxes, 0.16, 0, 13.06, 6.68, 0.34, 13.22, '#EFECE6');
    var winSpan = [0.16, 1.55, 3.40, 5.20, 6.68];
    for (var wi = 0; wi < winSpan.length - 1; wi++) {
      pushBox(boxes, winSpan[wi] + 0.03, 0.34, 13.10, winSpan[wi + 1] - 0.03, WALL_H - 0.05, 13.18, GLASS_C, { alpha: 0.25, glass: true, stroke: FRAME_C });
      pushBox(boxes, winSpan[wi], 0.34, 13.08, winSpan[wi] + 0.045, WALL_H - 0.04, 13.20, FRAME_C);
    }
    pushBox(boxes, 6.635, 0.34, 13.08, 6.68, WALL_H - 0.04, 13.20, FRAME_C);
    pushBox(boxes, 0.16, WALL_H - 0.065, 13.08, 6.68, WALL_H - 0.02, 13.20, FRAME_C);
    pushSegmentedWall(boxes, 6.56, 11.57, 6.72, 13.22, 0, WALL_H, WALL_C);
    // 轻盈白纱帘（中段两侧 + 猫房南窗防晒白纱）
    pushBox(boxes, 0.94, 0.04, 12.95, 1.48, WALL_H - 0.08, 13.04, SHEER_C, { alpha: 0.58, stroke: 'rgba(180,173,164,0.35)' });
    pushBox(boxes, 4.86, 0.04, 12.95, 5.32, WALL_H - 0.08, 13.04, SHEER_C, { alpha: 0.58, stroke: 'rgba(180,173,164,0.35)' });
    pushBox(boxes, 5.42, 0.34, 12.98, 6.46, WALL_H - 0.08, 13.04, SHEER_C, { alpha: 0.32, stroke: 'rgba(180,173,164,0.28)' });

    // ---------- 内隔墙与房门 ----------
    var doorArcs = [];
    // 卧室 A 与厨房隔墙
    pushSegmentedWall(boxes, 4.07, 0.16, 4.19, 3.44, 0, WALL_H, WALL_C);
    // 厨房与公卫 B 隔墙（紧邻正北墙）
    pushSegmentedWall(boxes, 6.62, 0.84, 6.74, 3.44, 0, WALL_H, WALL_C);
    // 厨房南侧短墙（留大口朝餐厅）
    pushSegmentedWall(boxes, 5.95, 3.36, 6.68, 3.48, 0, WALL_H, WALL_C);
    // 公卫 B 东墙 + 卧室 B 西墙与西南角约 0.85m 内开房门（z: 3.60..4.45，门后留 0.62m 门后轻衣柜位，零撞床零撞柜）
    pushSegmentedWall(boxes, 8.37, 0.84, 8.49, 3.60, 0, WALL_H, WALL_C);
    pushBox(boxes, 8.36, 0, 3.58, 8.50, WALL_H - 0.06, 3.63, WALNUT, { topColor: WALNUT_L }); // 卧室 B 门北框
    pushBox(boxes, 8.36, 0, 4.43, 8.50, WALL_H - 0.06, 4.48, WALNUT, { topColor: WALNUT_L }); // 卧室 B 门南框
    pushBox(boxes, 8.36, WALL_H - 0.14, 3.58, 8.50, WALL_H, 4.48, WALL_C); // 门楣过梁
    pushBox(boxes, 8.48, 0.02, 4.42, 9.30, WALL_H - 0.14, 4.48, '#A99079', { topColor: '#C2AA93', rotY: -0.78, pivX: 8.49, pivZ: 4.45 }); // 西南内开门扇
    pushBox(boxes, 9.14, 0.62, 4.40, 9.22, 0.68, 4.50, FRAME_C, { rotY: -0.78, pivX: 8.49, pivZ: 4.45 }); // 门把手
    pushSegmentedWall(boxes, 8.37, 4.46, 8.49, 5.13, 0, WALL_H, WALL_C);
    doorArcs.push({ hx: 8.49, hz: 4.45, r: 0.84, a0: -Math.PI * 0.5, a1: 0 }); // 卧室 B 西南门开启弧线

    // 公卫干湿二分离：磨砂/长虹玻璃隔断与门（z = 2.48..2.54）
    pushBox(boxes, 6.74, 0.02, 2.48, 7.56, WALL_H - 0.08, 2.54, GLASS_C, { alpha: 0.42, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.56, 0.02, 2.49, 8.36, WALL_H - 0.10, 2.53, '#DAE5EA', { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.54, 0.02, 2.47, 7.59, WALL_H - 0.06, 2.55, FRAME_C);

    // 主卫 A 北墙（兼卧室 B 南墙）
    pushSegmentedWall(boxes, 6.68, 5.07, 10.43, 5.19, 0, WALL_H, WALL_C);
    // 主卫/主卧隔墙：北墙中偏左留无遮挡内开主卫门洞+门框+半开木门扇（x=7.36..8.16），东侧 x=8.18..10.27 紧贴东北每日衣柜
    pushSegmentedWall(boxes, 6.74, 6.92, 7.36, 7.04, 0, WALL_H, WALL_C);
    pushBox(boxes, 7.34, 0, 6.91, 7.40, WALL_H - 0.06, 7.05, WALNUT, { topColor: WALNUT_L }); // 主卫门左框
    pushBox(boxes, 8.14, 0, 6.91, 8.20, WALL_H - 0.06, 7.05, WALNUT, { topColor: WALNUT_L }); // 主卫门右框
    pushBox(boxes, 7.34, WALL_H - 0.14, 6.91, 8.20, WALL_H, 7.05, WALL_C); // 主卫门过梁
    pushBox(boxes, 7.39, 0.02, 6.93, 8.15, WALL_H - 0.14, 6.99, '#A99079', { topColor: '#C2AA93', rotY: -0.96, pivX: 7.39, pivZ: 6.96 }); // 主卫内开木门扇
    pushBox(boxes, 7.98, 0.62, 6.91, 8.06, 0.68, 7.01, FRAME_C, { rotY: -0.96, pivX: 7.39, pivZ: 6.96 }); // 主卫门把手
    pushSegmentedWall(boxes, 8.18, 6.92, 10.27, 7.04, 0, WALL_H, WALL_C);
    doorArcs.push({ hx: 7.39, hz: 6.96, r: 0.76, a0: -Math.PI * 0.5, a1: 0 }); // 主卫门内开弧线

    // 主卫/主卧西总隔墙（也是客厅东侧电视墙背墙，留主卧闭合实心门洞，南段背面加做隔音层）
    pushSegmentedWall(boxes, 6.62, 5.13, 6.74, 7.12, 0, WALL_H, WALL_C);
    pushBox(boxes, 6.63, 0, 7.10, 6.73, WALL_H - 0.06, 7.14, WALNUT);
    pushBox(boxes, 6.63, 0, 7.88, 6.73, WALL_H - 0.06, 7.92, WALNUT);
    pushBox(boxes, 6.64, 0, 7.14, 6.72, WALL_H - 0.12, 7.88, '#9A826E', { topColor: '#B39C88' }); // 主卧实心门（不让猫进）
    pushSegmentedWall(boxes, 6.62, 7.90, 6.74, 11.96, 0, WALL_H, WALL_C);

    // ---------- 可选预留：极窄黑框隐藏轨道移门（默认完全敞开不挡大横厅） ----------
    var p = state.doorProgress;
    if (p > 0.02) {
      pushBox(boxes, 2.94, WALL_H - 0.07, 7.58, 3.01, WALL_H - 0.02, 11.55, FRAME_C);
      var openZ0 = 7.62;
      var openZ1 = 11.52;
      var span = openZ1 - openZ0;
      var panelW = span / 3 + 0.03;
      for (var pi = 0; pi < 3; pi++) {
        var closedStart = openZ0 + pi * (span / 3);
        var openStart = openZ0 + pi * 0.03;
        var pz0 = openStart + (closedStart - openStart) * p;
        var pz1 = pz0 + (0.28 + (panelW - 0.28) * Math.min(1, p * 1.15));
        var px = 2.91 + pi * 0.032;
        pushBox(boxes, px, 0.04, pz0, px + 0.026, WALL_H - 0.08, pz1, GLASS_C, { alpha: 0.32 * p + 0.08, glass: true, stroke: FRAME_C });
        pushBox(boxes, px - 0.005, 0.02, pz0, px + 0.032, WALL_H - 0.07, pz0 + 0.032, FRAME_C);
        pushBox(boxes, px - 0.005, 0.02, pz1 - 0.032, px + 0.032, WALL_H - 0.07, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, WALL_H - 0.1, pz0, px + 0.032, WALL_H - 0.07, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, 0.01, pz0, px + 0.032, 0.04, pz1, FRAME_C);
      }
    }

    // ---------- 63.0㎡ 南向大横厅家具（东墙大电视 + 沙发 + 紧贴沙发背后平行长电竞桌 + 西墙通顶收纳柜） ----------
    // 1) 东墙（x = 6.62 靠主卧侧）：暖白/深胡桃木背景墙 + 嵌入式哑光黑框大电视 + 悬浮深灰/黑色低地台（配 3500K 底灯带）
    pushBox(boxes, 6.50, 0.02, 8.05, 6.62, WALL_H - 0.04, 11.15, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 6.47, 0.02, 8.10, 6.54, WALL_H - 0.06, 8.85, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 6.47, 0.02, 10.45, 6.54, WALL_H - 0.06, 11.10, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 6.10, 0.14, 8.15, 6.50, 0.36, 11.05, '#2E2D2B', { topColor: '#3E3C39' });
    pushBox(boxes, 6.14, 0.11, 8.20, 6.48, 0.14, 11.00, '#F0D9B1', { stroke: 'rgba(240,217,177,0.4)' });
    pushBox(boxes, 6.44, 0.56, 8.72, 6.51, 1.38, 10.52, '#1B1A18', { topColor: '#2C2A27', stroke: '#141311' });

    // 2) 客厅中轴：低矮宽大意式极简模块大沙发（面向东墙电视）+ 低矮石材茶几 + 地毯
    pushBox(boxes, 3.25, 0.01, 8.00, 5.85, 0.03, 11.05, '#E4DED5', { stroke: 'rgba(110,83,62,0.12)' });
    pushBox(boxes, 3.04, 0.04, 8.18, 4.06, 0.42, 10.82, '#C7BEB2', { topColor: '#D5CDC2' });
    pushBox(boxes, 3.02, 0.04, 8.18, 3.32, 0.80, 10.82, '#B9AFA2', { topColor: '#C7BEB2' });
    pushBox(boxes, 3.04, 0.42, 8.18, 4.02, 0.62, 8.42, '#BCB2A5');
    pushBox(boxes, 3.04, 0.42, 10.58, 4.02, 0.62, 10.82, '#BCB2A5');
    pushBox(boxes, 4.66, 0.04, 8.90, 5.48, 0.32, 10.10, '#66625D', { topColor: '#7B7670' });

    // 3) 紧贴沙发靠背平行放置的 2.5m 超长深胡桃木电竞桌 + 双显示器 + 两把黑色人体工学椅（面朝东）
    pushBox(boxes, 2.16, 0.68, 8.24, 3.00, 0.76, 10.76, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 2.22, 0.02, 8.30, 2.94, 0.68, 8.40, '#3C2D22');
    pushBox(boxes, 2.22, 0.02, 10.60, 2.94, 0.68, 10.70, '#3C2D22');
    pushBox(boxes, 2.82, 0.44, 8.40, 2.96, 0.68, 10.60, '#4A3628');
    pushBox(boxes, 2.76, 0.86, 8.58, 2.82, 1.24, 9.22, '#1D1C1A');
    pushBox(boxes, 2.76, 0.86, 9.72, 2.82, 1.24, 10.36, '#1D1C1A');
    pushBox(boxes, 2.74, 0.76, 8.86, 2.84, 0.86, 8.94, FRAME_C);
    pushBox(boxes, 2.74, 0.76, 10.00, 2.84, 0.86, 10.08, FRAME_C);
    pushBox(boxes, 1.46, 0.04, 8.66, 1.98, 0.46, 9.16, '#32302E');
    pushBox(boxes, 1.42, 0.46, 8.68, 1.56, 1.04, 9.14, '#262422');
    pushBox(boxes, 1.46, 0.04, 9.78, 1.98, 0.46, 10.28, '#32302E');
    pushBox(boxes, 1.42, 0.46, 9.80, 1.56, 1.04, 10.26, '#262422');

    // 4) 卧室 D 最左侧西墙（x = 0.18..0.70, z = 7.68..11.36，整面 3.68m 通顶收纳展示柜，拉通统一顶底收口）
    pushBox(boxes, 0.18, 0.02, 7.68, 0.70, 0.08, 11.36, WALNUT, { topColor: WALNUT_L }); // 贯通胡桃木踢脚收口
    pushBox(boxes, 0.18, 0.08, 7.68, 0.70, WALL_H - 0.08, 8.86, CREAM, { topColor: '#FFFFFF' }); // 北段暖白高柜
    pushBox(boxes, 0.18, 0.08, 8.86, 0.70, 0.62, 10.20, WALNUT, { topColor: WALNUT_L }); // 中段下柜
    pushBox(boxes, 0.18, 0.62, 8.86, 0.34, WALL_H - 0.16, 10.20, '#E8CFA6', { stroke: 'rgba(110,83,62,0.35)' }); // 3500K 暖光背板
    pushBox(boxes, 0.18, 0.96, 8.86, 0.66, 1.01, 10.20, WALNUT, { topColor: WALNUT_L }); // 开放格层板
    pushBox(boxes, 0.18, WALL_H - 0.18, 8.86, 0.70, WALL_H - 0.08, 10.20, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 0.18, 0.08, 10.20, 0.70, WALL_H - 0.08, 11.36, CREAM, { topColor: '#FFFFFF' }); // 南段暖白高柜
    pushBox(boxes, 0.18, WALL_H - 0.08, 7.68, 0.70, WALL_H - 0.04, 11.36, WALNUT, { topColor: WALNUT_L }); // 统一贯通胡桃木顶收口

    // 5) 餐厅 6 人位岩板胡桃木餐桌 + 餐椅（紧邻北侧厨房与西侧入户玄关）
    pushBox(boxes, 3.85, 0.7, 4.55, 5.85, 0.78, 5.55, '#F6F3EE', { topColor: '#FFFFFF' });
    pushBox(boxes, 4.05, 0.02, 4.72, 4.25, 0.7, 5.38, WALNUT);
    pushBox(boxes, 5.45, 0.02, 4.72, 5.65, 0.7, 5.38, WALNUT);
    for (var ci = 0; ci < 3; ci++) {
      var cxChair = 4.02 + ci * 0.64;
      pushBox(boxes, cxChair, 0.02, 4.15, cxChair + 0.40, 0.46, 4.49, STONE);
      pushBox(boxes, cxChair, 0.02, 5.61, cxChair + 0.40, 0.46, 5.95, STONE);
    }

    // 6) 封后南阳台三段式重构（6.68m × 1.65m）
    // 6a) 最西端（约 1.30m × 1.65m）：一体式封闭暖白防晒家政区（叠放洗烘 + 洗衣台盆 + 台盆下悬空嵌入式扫地机基站）
    // 叠放洗烘暖白防晒壳体（宽 68cm，x: 0.18..0.86, z: 11.60..12.28）
    pushBox(boxes, 0.18, 0.02, 11.60, 0.84, WALL_H - 0.06, 12.28, CREAM, { topColor: '#FFFFFF', stroke: 'rgba(110,83,62,0.32)' });
    pushBox(boxes, 0.24, 0.06, 11.65, 0.86, 0.70, 12.23, '#E8E3DC', { topColor: '#F3EFE9' }); // 下层洗衣机机身
    pushBox(boxes, 0.84, 0.20, 11.77, 0.89, 0.54, 12.11, '#2C2B29', { stroke: '#1A1918' }); // 洗衣机滚筒门框
    pushBox(boxes, 0.88, 0.26, 11.83, 0.90, 0.48, 12.05, '#7E94A0', { alpha: 0.78, glass: true, stroke: '#1F1E1C' }); // 洗衣机视窗
    pushBox(boxes, 0.24, 0.72, 11.65, 0.86, 1.34, 12.23, '#E8E3DC', { topColor: '#F3EFE9' }); // 上层烘干机机身
    pushBox(boxes, 0.84, 0.86, 11.77, 0.89, 1.18, 12.11, '#2C2B29', { stroke: '#1A1918' }); // 烘干机滚筒门框
    pushBox(boxes, 0.88, 0.92, 11.83, 0.90, 1.12, 12.05, '#7E94A0', { alpha: 0.78, glass: true, stroke: '#1F1E1C' }); // 烘干机视窗
    pushBox(boxes, 0.18, 1.34, 11.60, 0.88, WALL_H - 0.06, 12.28, CREAM, { topColor: '#FFFFFF' }); // 顶部防晒吊柜盖板
    // 紧邻洗衣台盆（宽 62cm，x: 0.18..0.82, z: 12.28..12.92，底悬空 22cm 嵌扫地机基站）
    pushBox(boxes, 0.18, 0.24, 12.28, 0.82, 0.80, 12.92, CREAM, { topColor: '#F5F2EC' }); // 悬空台盆柜体
    pushBox(boxes, 0.18, 0.80, 12.28, 0.84, 0.86, 12.92, '#F5F2EC', { topColor: '#FFFFFF' }); // 洗衣台面
    pushBox(boxes, 0.28, 0.85, 12.38, 0.74, 0.89, 12.82, '#DCD9D3', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.36)' }); // 洗衣台盆
    pushBox(boxes, 0.22, 0.86, 12.58, 0.30, 1.08, 12.63, FRAME_C); // 哑光黑洗衣龙头
    pushBox(boxes, 0.18, 1.16, 12.28, 0.62, WALL_H - 0.06, 12.92, CREAM, { topColor: '#FFFFFF' }); // 台盆上方吊柜
    // 扫地机器人上下水基站（内嵌于洗衣台盆下方悬空 18–20cm 处）
    pushBox(boxes, 0.28, 0.02, 12.42, 0.76, 0.22, 12.80, '#363431', { topColor: '#4A4743' }); // 上下水基站主体
    pushBox(boxes, 0.62, 0.02, 12.46, 0.94, 0.11, 12.76, '#232220', { topColor: '#3E3C38' }); // 扫地机器人机身

    // 6b) 中偏西开阔段（x ≈ 1.75m ~ 3.65m）：哑光黑跑步机正面朝东（微偏东北约 15°）直对东墙 85 寸大电视（视距 3.4m–3.8m）
    var tmPivotX = 2.70, tmPivotZ = 12.36, tmRot = -0.26;
    pushBox(boxes, 1.76, 0.01, 11.88, 3.64, 0.04, 12.84, '#3D3B38', { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ }); // 减振静音垫
    pushBox(boxes, 1.90, 0.04, 12.02, 3.50, 0.22, 12.70, '#242321', { topColor: '#353431', rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ }); // 跑台
    pushBox(boxes, 3.24, 0.22, 12.06, 3.36, 1.15, 12.16, FRAME_C, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ }); // 左立柱
    pushBox(boxes, 3.24, 0.22, 12.56, 3.36, 1.15, 12.66, FRAME_C, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ }); // 右立柱
    pushBox(boxes, 3.16, 1.04, 12.04, 3.48, 1.24, 12.68, '#1C1B19', { topColor: '#383633', rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ }); // 东向表头控制台

    // 6c) 最东端（约 1.20m × 1.65m，x: 5.36..6.56, z: 11.55..13.06）：意式极简深胡桃木 + 极窄黑框玻璃猫房（不挡跑步机视线）
    pushBox(boxes, 6.46, 0.02, 11.56, 6.56, WALL_H - 0.04, 13.04, WALNUT, { topColor: WALNUT_L }); // 东侧深胡桃木饰面背板（与电视墙同色呼应）
    pushBox(boxes, 6.38, WALL_H - 0.10, 11.60, 6.46, WALL_H - 0.06, 13.00, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' }); // 顶面暖光灯带
    // 内置自动猫砂盆 + 自动饮水机 + 上墙实木猫跳台/太空舱/猫窝
    pushBox(boxes, 5.92, 0.02, 11.66, 6.42, 0.56, 12.14, '#FAF8F4', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.28)' }); // 内置自动猫砂盆
    pushBox(boxes, 5.89, 0.16, 11.76, 5.94, 0.44, 12.02, '#3A3835'); // 猫砂盆圆口
    pushBox(boxes, 6.10, 0.02, 12.24, 6.40, 0.18, 12.50, '#EFECE6', { topColor: '#C6DCE6' }); // 自动饮水机
    pushBox(boxes, 6.12, 0.42, 12.56, 6.46, 0.47, 12.92, WALNUT_L, { topColor: '#8B6B54' }); // 低位实木猫跳台
    pushBox(boxes, 6.12, 0.74, 12.12, 6.46, 0.79, 12.54, WALNUT_L, { topColor: '#8B6B54' }); // 中位悬空跳台/吊床
    pushBox(boxes, 6.10, 1.02, 11.68, 6.46, 1.32, 12.08, WALNUT, { topColor: WALNUT_L }); // 高位实木猫窝盒
    // 预埋式极窄哑光黑框高透玻璃隔断（西面 x=5.36 + 北面 z=11.55，带底部猫洞黑框与全高平开门）
    pushBox(boxes, 5.36, 0.02, 11.55, 6.56, 0.05, 11.60, FRAME_C); // 北面预埋底槽
    pushBox(boxes, 5.36, WALL_H - 0.08, 11.55, 6.56, WALL_H - 0.04, 11.60, FRAME_C); // 北面预埋顶槽
    pushBox(boxes, 5.36, 0.05, 11.56, 6.56, WALL_H - 0.08, 11.59, GLASS_C, { alpha: 0.28, glass: true, stroke: FRAME_C }); // 北面高透玻璃
    pushBox(boxes, 5.94, 0.02, 11.55, 5.98, WALL_H - 0.04, 11.60, FRAME_C); // 北面极窄竖框
    pushBox(boxes, 5.36, 0.02, 11.55, 5.41, 0.05, 13.05, FRAME_C); // 西面预埋底槽
    pushBox(boxes, 5.36, WALL_H - 0.08, 11.55, 5.41, WALL_H - 0.04, 13.05, FRAME_C); // 西面预埋顶槽
    pushBox(boxes, 5.36, 0.02, 11.55, 5.41, WALL_H - 0.04, 11.60, FRAME_C); // 转角黑框立柱
    pushBox(boxes, 5.36, 0.02, 12.22, 5.41, WALL_H - 0.04, 12.26, FRAME_C); // 平开门竖框
    pushBox(boxes, 5.37, 0.05, 11.60, 5.40, WALL_H - 0.08, 13.04, GLASS_C, { alpha: 0.28, glass: true, stroke: FRAME_C }); // 西面高透玻璃门
    pushBox(boxes, 5.34, 0.10, 12.40, 5.42, 0.34, 12.64, FRAME_C); // 底部进出猫洞黑框

    // ---------- 独立玄关家具（中左西墙） ----------
    pushBox(boxes, 1.48, 0.02, 5.62, 2.74, WALL_H - 0.10, 6.04, CREAM, { topColor: '#FFFFFF' }); // 玄关通顶鞋柜
    pushBox(boxes, 1.56, 0.02, 6.62, 2.52, 0.45, 6.94, WALNUT, { topColor: WALNUT_L }); // 换鞋凳

    // ---------- 右上角卧室 B（10.7㎡，3.13m × 3.41m）方案 A1 对角错位：东南床 + 西北桌 + 西南门后轻衣柜 ----------
    // 1) 东南角南北向 1.5m×2.0m 齐边窄框床（床头稳靠南墙偏东，东侧距东窗留 18cm 窗帘位）
    pushBox(boxes, 9.72, 0.04, 3.05, 11.22, 0.42, 5.04, '#D4CBC0', { topColor: '#F5F1EB' }); // 1.5m × 2.0m 窄框床
    pushBox(boxes, 9.72, 0.42, 4.90, 11.22, 0.96, 5.05, '#B8AEA2', { topColor: '#CBC2B7' }); // 靠南实墙软包床头
    pushBox(boxes, 9.84, 0.42, 4.50, 10.42, 0.54, 4.88, '#FFFFFF'); // 左侧枕头
    pushBox(boxes, 10.52, 0.42, 4.50, 11.10, 0.54, 4.88, '#FFFFFF'); // 右侧枕头
    pushBox(boxes, 9.74, 0.42, 3.07, 11.20, 0.46, 3.68, '#C9BFB2'); // 床尾搭毯
    // 2) 西北角紧贴西墙北半段 1.45m×0.65m 深胡桃木办公桌（人面朝西实墙，东侧留足 0.90m+ 椅撤空间）
    pushBox(boxes, 8.50, 0.68, 1.92, 9.15, 0.75, 3.37, WALNUT, { topColor: WALNUT_L }); // 1.45m×0.65m 深胡桃木办公桌
    pushBox(boxes, 8.54, 0.02, 1.96, 9.10, 0.68, 2.02, '#3C2D22');
    pushBox(boxes, 8.54, 0.02, 3.27, 9.10, 0.68, 3.33, '#3C2D22');
    pushBox(boxes, 8.56, 0.75, 2.38, 8.62, 1.14, 2.94, '#1D1C1A'); // 显示器（人朝西面向实墙）
    pushBox(boxes, 9.26, 0.04, 2.44, 9.68, 0.46, 2.86, '#32302E'); // 办公椅座垫
    pushBox(boxes, 9.56, 0.46, 2.46, 9.70, 1.00, 2.84, '#262422'); // 办公椅靠背
    // 3) 南墙床左 / 西南门后约 0.95m 宽窄衣柜（避开西南房门开启半径）
    pushBox(boxes, 8.51, 0.02, 4.50, 9.46, WALL_H - 0.08, 5.05, CREAM, { topColor: '#FFFFFF' }); // 0.95m 轻衣柜

    // ---------- 左上角卧室 A · 独立力量健身房（无跑步机） ----------
    var rx0 = 1.42, rx1 = 2.52, rz0 = 0.42, rz1 = 1.46;
    pushBox(boxes, rx0, 0.02, rz0, rx0 + 0.09, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz0, rx1, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, 0.02, rz1 - 0.09, rx0 + 0.09, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz1 - 0.09, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz0, rx1, 1.38, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz1 - 0.09, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0, 1.3, rz0, rx0 + 0.09, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 1.3, rz0, rx1, 1.38, rz1, FRAME_C);
    pushBox(boxes, rx0 - 0.16, 0.88, rz1 - 0.07, rx1 + 0.16, 0.93, rz1 - 0.02, '#4A4845');
    pushBox(boxes, 2.75, 0.04, 1.25, 3.65, 0.42, 1.68, '#2B2927', { topColor: '#3C3A37' });
    pushBox(boxes, 1.34, 0.04, 2.02, 1.78, 0.68, 3.12, '#2F2D2B', { topColor: '#45423F' });
    pushBox(boxes, 3.98, 0.08, 0.65, 4.05, 1.36, 2.65, '#C8D6DF', { alpha: 0.72, glass: true, stroke: '#EED6AA' });

    // ---------- 右下角主卧套房 19.2㎡（3.75m × 5.12m）：方案 B（北段 L 型更衣+东墙悬空梳妆及上方吊柜闭环 + 轻量柔性隔断 + 南段纯睡眠区彻底零衣柜、西墙真隔音无厚床头高脚床 + 保留干净飘窗） ----------
    // 1) 北段 1.90–1.95m 更衣+梳妆区（L 型单排布局，不做南北双排柜，柜前留足 1.30–1.35m 净通道）
    // 1a) 东北实墙通顶每日衣柜（主卫门以东约 1.75m × 深 0.60m）：全封闭哑光暖白柜门做到天花板（顶柜放冬被/压缩袋）+ 内嵌 50–60cm 深胡桃木次净衣挂区与下置抽拉脏衣篮
    pushBox(boxes, 8.22, 0.02, 7.05, 10.25, 0.07, 7.62, WALNUT, { topColor: WALNUT_L }); // 贯通踢脚收口
    pushBox(boxes, 8.22, 0.07, 7.05, 8.82, WALL_H - 0.06, 7.63, CREAM, { topColor: '#FFFFFF' }); // 封闭暖白每日衣柜（左扇）
    pushBox(boxes, 8.82, 0.07, 7.05, 9.42, WALL_H - 0.06, 7.63, CREAM, { topColor: '#FFFFFF' }); // 封闭暖白每日衣柜（中扇）
    // 独立 50–60cm 深胡桃木次净衣挂区 + 下置抽拉脏衣篮（x: 9.42..10.00）
    pushBox(boxes, 9.42, 0.07, 7.05, 10.00, WALL_H - 0.06, 7.12, '#4A3628', { topColor: WALNUT_L }); // 深胡桃木背板
    pushBox(boxes, 9.42, 0.07, 7.05, 9.46, WALL_H - 0.06, 7.63, WALNUT, { topColor: WALNUT_L }); // 左侧板
    pushBox(boxes, 9.96, 0.07, 7.05, 10.00, WALL_H - 0.06, 7.63, WALNUT, { topColor: WALNUT_L }); // 右侧板
    pushBox(boxes, 9.42, 1.24, 7.05, 10.00, WALL_H - 0.06, 7.63, WALNUT, { topColor: WALNUT_L }); // 顶层隔板
    pushBox(boxes, 9.46, 1.20, 7.12, 9.96, 1.24, 7.56, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' }); // 3500K 挂衣灯带
    pushBox(boxes, 9.46, 1.12, 7.34, 9.96, 1.15, 7.38, FRAME_C); // 哑光黑挂衣杆
    pushBox(boxes, 9.54, 0.60, 7.20, 9.71, 1.11, 7.46, '#EFECE6', { topColor: '#FFFFFF' }); // 次净衣挂件 1
    pushBox(boxes, 9.75, 0.56, 7.22, 9.91, 1.11, 7.46, '#BDB6AC', { topColor: '#D0C9BF' }); // 次净衣挂件 2
    pushBox(boxes, 9.47, 0.08, 7.16, 9.95, 0.44, 7.67, '#6E533E', { topColor: '#8B6D56' }); // 下置抽拉脏衣篮抽屉（微探出示意）
    pushBox(boxes, 9.64, 0.34, 7.66, 9.78, 0.38, 7.70, FRAME_C); // 脏衣篮拉手
    pushBox(boxes, 10.00, 0.07, 7.05, 10.25, WALL_H - 0.06, 7.63, CREAM, { topColor: '#FFFFFF' }); // 东北转角封板高柜

    // 1b) 东墙北段悬空深胡桃木梳妆台（1.05m × 0.48m，高 72–75cm，面朝东绝不向床反光，椅后净宽 > 1.60m）+ 上方轻薄通顶吊柜 + 侧装全身镜
    pushBox(boxes, 9.79, 0.67, 7.72, 10.26, 0.75, 8.76, WALNUT, { topColor: WALNUT_L }); // 1.05m×0.48m 悬空深胡桃木梳妆台
    pushBox(boxes, 9.79, 0.62, 7.76, 10.24, 0.67, 8.72, '#4A3628'); // 悬空薄抽屉（下方完全净空）
    pushBox(boxes, 10.20, 0.79, 7.90, 10.26, 1.18, 8.58, '#DCE4E8', { alpha: 0.88, glass: true, stroke: '#F0D5A3' }); // CRI≥95 高显色补光镜（面朝西不向床反光）
    // 梳妆台上方 60cm 处轻薄通顶暖白吊柜（深约 40cm，不占地面通道，扩充包包与叠衣收纳）
    pushBox(boxes, 9.90, 1.20, 7.76, 10.24, 1.23, 8.72, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' }); // 吊柜底 3500K 暖光灯带
    pushBox(boxes, 9.86, 1.23, 7.72, 10.26, WALL_H - 0.06, 8.24, CREAM, { topColor: '#FFFFFF' }); // 梳妆台上方通顶吊柜（北扇）
    pushBox(boxes, 9.86, 1.23, 8.24, 10.26, WALL_H - 0.06, 8.76, CREAM, { topColor: '#FFFFFF' }); // 梳妆台上方通顶吊柜（南扇）
    pushBox(boxes, 9.28, 0.04, 8.04, 9.66, 0.44, 8.42, '#B8AEA2', { topColor: '#CFC6BA' }); // 梳妆椅座垫（人面朝东）
    pushBox(boxes, 9.26, 0.44, 8.06, 9.34, 0.78, 8.40, WALNUT, { topColor: WALNUT_L }); // 梳妆椅低靠背
    pushBox(boxes, 9.78, 0.08, 8.91, 10.24, 1.34, 8.95, '#DCE4E8', { alpha: 0.86, glass: true, stroke: FRAME_C }); // 侧装单扇全身镜（朝北面更衣区，不照床）

    // 2) 南北交界处：预埋顶轨轻量柔性隔断（西侧厚遮光帘 + 中偏西极窄黑框长虹/茶玻移门 + 东侧开敞通行口）
    pushBox(boxes, 6.74, WALL_H - 0.07, 8.87, 10.27, WALL_H - 0.03, 8.92, FRAME_C); // 预埋顶轨
    // 西侧收拢态厚遮光帘（x: 6.76..7.24）
    pushBox(boxes, 6.76, 0.03, 8.84, 6.89, WALL_H - 0.07, 8.95, '#A79F95', { topColor: '#BBB4AA' });
    pushBox(boxes, 6.89, 0.03, 8.84, 7.01, WALL_H - 0.07, 8.95, '#9A9288', { topColor: '#AEA79D' });
    pushBox(boxes, 7.01, 0.03, 8.84, 7.13, WALL_H - 0.07, 8.95, '#A79F95', { topColor: '#BBB4AA' });
    pushBox(boxes, 7.13, 0.03, 8.84, 7.25, WALL_H - 0.07, 8.95, '#9A9288', { topColor: '#AEA79D' });
    // 中偏西极窄哑黑长虹/茶玻移门扇（x: 7.26..8.34，右侧 x: 8.34..9.74 保持宽敞通行口）
    pushBox(boxes, 7.26, 0.03, 8.87, 7.30, WALL_H - 0.07, 8.92, FRAME_C); // 移门左竖框
    pushBox(boxes, 8.30, 0.03, 8.87, 8.34, WALL_H - 0.07, 8.92, FRAME_C); // 移门右竖框
    pushBox(boxes, 7.26, 0.03, 8.87, 8.34, 0.06, 8.92, FRAME_C); // 移门下框
    pushBox(boxes, 7.26, WALL_H - 0.10, 8.87, 8.34, WALL_H - 0.07, 8.92, FRAME_C); // 移门上框
    pushBox(boxes, 7.30, 0.06, 8.88, 8.30, WALL_H - 0.10, 8.91, '#B8AEA2', { alpha: 0.34, glass: true, stroke: FRAME_C }); // 长虹/茶玻半透面
    pushBox(boxes, 7.62, 0.06, 8.885, 7.64, WALL_H - 0.10, 8.905, '#7E766D', { alpha: 0.45 }); // 长虹竖纹 1
    pushBox(boxes, 7.96, 0.06, 8.885, 7.98, WALL_H - 0.10, 8.905, '#7E766D', { alpha: 0.45 }); // 长虹竖纹 2
    pushBox(boxes, 8.24, 0.56, 8.86, 8.29, 0.78, 8.93, FRAME_C); // 极窄哑黑拉手

    // 3) 南侧纯睡眠区：西墙 5–7cm 真隔音构造 + 深胡桃木半墙护墙板 + 无厚床头极简高脚架空床（无床尾凳，扫地机友好）
    pushBox(boxes, 6.74, 0.02, 8.96, 6.80, WALL_H - 0.06, 11.88, '#DDD7CE', { topColor: '#ECE7DF' }); // 西墙 5–7cm 真隔音构造（隔音棉+减震龙骨+隔音板）
    pushBox(boxes, 6.80, 0.02, 8.96, 6.86, 1.04, 11.86, WALNUT, { topColor: WALNUT_L }); // 外饰深胡桃木半墙护墙板
    pushBox(boxes, 6.81, 1.04, 9.00, 6.86, 1.08, 11.82, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' }); // 3500K 隐藏灯带
    // 1.8m×2.0m 简化无厚床头高脚架空床（x: 6.86..8.80, z: 9.42..11.22，4 支高脚下留清晰 18cm 扫地机净空，不配床尾凳）
    pushBox(boxes, 6.90, 0.02, 9.46, 6.97, 0.18, 9.53, FRAME_C); // 床架西北高脚
    pushBox(boxes, 8.70, 0.02, 9.46, 8.77, 0.18, 9.53, FRAME_C); // 床架东北高脚
    pushBox(boxes, 6.90, 0.02, 11.11, 6.97, 0.18, 11.18, FRAME_C); // 床架西南高脚
    pushBox(boxes, 8.70, 0.02, 11.11, 8.77, 0.18, 11.18, FRAME_C); // 床架东南高脚
    pushBox(boxes, 6.86, 0.18, 9.42, 8.80, 0.27, 11.22, '#3C2F26', { topColor: '#524034' }); // 极简薄床架（无厚床头）
    pushBox(boxes, 6.89, 0.27, 9.45, 8.77, 0.45, 11.19, '#D8D0C6', { topColor: '#F7F4EE' }); // 床垫与床品
    pushBox(boxes, 6.96, 0.45, 9.56, 7.36, 0.58, 10.24, '#FFFFFF'); // 北侧枕头
    pushBox(boxes, 6.96, 0.45, 10.40, 7.36, 0.58, 11.08, '#FFFFFF'); // 南侧枕头
    pushBox(boxes, 8.16, 0.45, 9.47, 8.75, 0.49, 11.17, '#C5BCB0'); // 床尾搭毯
    // 两侧悬浮深胡桃木床头柜（底部完全架空便于扫地机通行）
    pushBox(boxes, 6.86, 0.30, 9.00, 7.26, 0.44, 9.38, WALNUT, { topColor: WALNUT_L }); // 北侧悬浮床头柜
    pushBox(boxes, 6.86, 0.30, 11.26, 7.26, 0.44, 11.66, WALNUT, { topColor: WALNUT_L }); // 南侧悬浮床头柜

    // 4) 南侧纯睡眠区东墙：彻底零衣柜，保持干净暖白实墙留白（床尾至东墙净宽约 1.60m、100% 可逆，换季大件全屋分流）

    // 5) 东南 L 型保留飘窗（干净留白不再放梳妆台）：极简薄坐垫 + L 型电动双轨纱帘与遮光帘
    pushBox(boxes, 7.54, 0.46, 11.58, 10.30, 0.51, 11.98, '#DDD5CA', { topColor: '#EAE3D9', stroke: 'rgba(110,83,62,0.22)' }); // 南飘窗极简薄坐垫
    pushBox(boxes, 9.93, 0.46, 10.28, 10.30, 0.51, 11.58, '#DDD5CA', { topColor: '#EAE3D9', stroke: 'rgba(110,83,62,0.22)' }); // 东飘窗极简薄坐垫
    pushBox(boxes, 9.96, 0.51, 11.62, 10.24, 0.74, 11.90, '#C8BEB2'); // 飘窗转角抱枕
    pushBox(boxes, 10.22, 0.46, 10.30, 10.31, WALL_H - 0.08, 10.52, '#A79F95', { alpha: 0.85 }); // 东飘窗收拢遮光帘
    pushBox(boxes, 7.54, 0.46, 11.88, 7.78, WALL_H - 0.08, 11.98, '#A79F95', { alpha: 0.85 }); // 南飘窗收拢遮光帘

    // ---------- 主卫 A 7.0㎡（3.75m × 1.85m）：1.75m 双台盆 + 独立马桶 + 独立玻璃淋浴区 ----------
    // 1) 1.75m 悬空双台盆长台面（清晰两个台盆 + 双哑光黑龙头 + 通长除雾灯光镜柜）
    pushBox(boxes, 6.84, 0.42, 5.20, 8.62, 0.80, 5.74, WALNUT, { topColor: '#F5F2EC' }); // 双台盆柜体+浅石材台面
    pushBox(boxes, 7.00, 0.79, 5.30, 7.58, 0.84, 5.66, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' }); // 左台盆
    pushBox(boxes, 7.08, 0.80, 5.36, 7.50, 0.845, 5.60, '#C5C2BC', { stroke: 'rgba(62,59,55,0.28)' }); // 左盆内凹
    pushBox(boxes, 7.88, 0.79, 5.30, 8.46, 0.84, 5.66, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' }); // 右台盆
    pushBox(boxes, 7.96, 0.80, 5.36, 8.38, 0.845, 5.60, '#C5C2BC', { stroke: 'rgba(62,59,55,0.28)' }); // 右盆内凹
    pushBox(boxes, 7.26, 0.84, 5.24, 7.32, 0.98, 5.31, FRAME_C); // 左黑龙头
    pushBox(boxes, 8.14, 0.84, 5.24, 8.20, 0.98, 5.31, FRAME_C); // 右黑龙头
    pushBox(boxes, 6.84, 0.96, 5.19, 8.62, 1.38, 5.30, '#DCE4E8', { alpha: 0.84, glass: true, stroke: '#EED6AA' }); // 通长背光镜柜
    // 2) 独立智能马桶区（南中段）
    pushBox(boxes, 8.76, 0.02, 6.46, 9.22, 0.44, 6.88, '#F6F4F0', { topColor: '#FFFFFF' });
    pushBox(boxes, 8.76, 0.44, 6.72, 9.22, 0.76, 6.88, '#EFECE6', { topColor: '#FFFFFF' });
    // 3) 独立淋浴区（东侧明窗段）
    pushBox(boxes, 9.42, 0.01, 5.20, 10.26, 0.05, 6.88, '#D5D0C8', { topColor: '#DFDAD2' });
    pushBox(boxes, 9.38, 0.04, 5.20, 9.43, WALL_H - 0.12, 6.32, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C }); // 极窄黑框淋浴屏
    pushBox(boxes, 10.14, 0.85, 5.95, 10.22, 1.36, 6.03, FRAME_C); // 恒温花洒立杆

    // ---------- 厨房 6.8㎡ + 公卫 B 4.7㎡（干湿二分离：南端外置洗手台干区 + 北端独立湿区） ----------
    // 厨房 U/L 型橱柜 + 嵌入式冰箱位
    pushBox(boxes, 4.24, 0.02, 0.92, 6.54, 0.84, 1.52, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 4.24, 0.02, 1.52, 4.86, 0.84, 3.28, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 5.92, 0.02, 2.38, 6.56, WALL_H - 0.10, 3.16, '#D7D2CA', { topColor: '#EAE6DF' });
    // 公卫 B 南端外置干区（z: 2.54..3.44）：悬空洗手台 + 防雾镜柜（面向过道，与湿区完全隔离）
    pushBox(boxes, 6.76, 0.42, 2.60, 7.36, 0.80, 3.36, WALNUT, { topColor: '#F5F2EC' }); // 外置悬空洗手台
    pushBox(boxes, 6.84, 0.79, 2.74, 7.26, 0.84, 3.22, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' }); // 干区台盆
    pushBox(boxes, 6.75, 0.94, 2.62, 6.85, 1.38, 3.34, '#DCE4E8', { alpha: 0.84, glass: true, stroke: '#EED6AA' }); // 干区灯光镜柜
    // 公卫 B 北端湿区（z: 0.72..2.48）：智能马桶 + 独立淋浴区
    pushBox(boxes, 6.78, 0.02, 1.72, 7.28, 0.44, 2.16, '#F6F4F0', { topColor: '#FFFFFF' }); // 智能马桶
    pushBox(boxes, 6.78, 0.44, 1.72, 6.94, 0.74, 2.16, '#EFECE6', { topColor: '#FFFFFF' });
    pushBox(boxes, 7.46, 0.01, 0.90, 8.34, 0.05, 1.88, '#D5D0C8', { topColor: '#DFDAD2' }); // 淋浴底盘
    pushBox(boxes, 7.44, 0.04, 0.90, 7.49, WALL_H - 0.14, 1.88, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C }); // 淋浴屏风

    return { floors: floors, boxes: boxes, doorArcs: doorArcs };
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
      var cosR = 1, sinR = 0;
      if (b.rotY) {
        cosR = Math.cos(b.rotY);
        sinR = Math.sin(b.rotY);
        for (var rci0 = 0; rci0 < 8; rci0++) {
          var rx0 = corners[rci0][0] - b.pivX;
          var rz0 = corners[rci0][2] - b.pivZ;
          corners[rci0][0] = b.pivX + rx0 * cosR - rz0 * sinR;
          corners[rci0][2] = b.pivZ + rx0 * sinR + rz0 * cosR;
        }
      }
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
        var nx = b.rotY ? fd.n[0] * cosR - fd.n[2] * sinR : fd.n[0];
        var ny = fd.n[1];
        var nz = b.rotY ? fd.n[0] * sinR + fd.n[2] * cosR : fd.n[2];
        var facing = (cam.cx - mx) * nx + (cam.cy - my) * ny + (cam.cz - mz) * nz;
        if (!b.glass && facing <= 0) continue;

        var diff = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
        var shade = 0.80 + 0.20 * diff;
        var baseColor = ny === 1 && b.topColor ? b.topColor : b.color;
        var fill = ny === 1 && b.topColor ? shadeHex(baseColor, 0.99, b.alpha) : shadeHex(baseColor, shade, b.alpha);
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

    // 地面门扇开启弧线（主卫门 + 卧室 B 西南门）
    if (scene.doorArcs && scene.doorArcs.length) {
      ctx.save();
      ctx.strokeStyle = 'rgba(110,83,62,0.58)';
      ctx.lineWidth = 1.15;
      ctx.setLineDash([4, 3]);
      for (var dai = 0; dai < scene.doorArcs.length; dai++) {
        var da = scene.doorArcs[dai];
        ctx.beginPath();
        var started = false;
        for (var st = 0; st <= 16; st++) {
          var a = da.a0 + (da.a1 - da.a0) * (st / 16);
          var ap = project(cam, da.hx + Math.cos(a) * da.r, 0.016, da.hz + Math.sin(a) * da.r);
          if (!ap) continue;
          if (!started) { ctx.moveTo(ap.x, ap.y); started = true; }
          else ctx.lineTo(ap.x, ap.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    solidFaces.sort(function (a, b) { return b.depth - a.depth; });
    for (var sfi = 0; sfi < solidFaces.length; sfi++) drawFace(solidFaces[sfi]);

    // 跑步机 -> 东墙大电视正面视线提示（柔和虚线 + 箭头，视距约 3.4m–3.8m，零遮挡且不碰东端玻璃猫房）
    var sightFrom = project(cam, 3.22, 1.18, 12.16);
    var sightTo = project(cam, 6.42, 0.98, 9.65);
    if (sightFrom && sightTo) {
      ctx.save();
      ctx.strokeStyle = 'rgba(110,83,62,0.72)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(sightFrom.x, sightFrom.y);
      ctx.lineTo(sightTo.x, sightTo.y);
      ctx.stroke();
      ctx.setLineDash([]);
      var ang = Math.atan2(sightTo.y - sightFrom.y, sightTo.x - sightFrom.x);
      var aLen = 7.5;
      ctx.fillStyle = 'rgba(110,83,62,0.85)';
      ctx.beginPath();
      ctx.moveTo(sightTo.x, sightTo.y);
      ctx.lineTo(sightTo.x - aLen * Math.cos(ang - 0.42), sightTo.y - aLen * Math.sin(ang - 0.42));
      ctx.lineTo(sightTo.x - aLen * Math.cos(ang + 0.42), sightTo.y - aLen * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sightFrom.x, sightFrom.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Step D: 带防重叠避让的中文空间标注与关键细节微标
    labelHitBoxes = [];
    ctx.textBaseline = 'middle';
    var placed = [];
    function resolveCollision(box) {
      var bw = box.x1 - box.x0;
      var bh = box.y1 - box.y0;
      var minX = 10, maxX = Math.max(10, w - 68 - bw);
      var minY = 46, maxY = Math.max(46, h - 14 - bh);

      function clampBox(x0, y0) {
        var cx0 = Math.max(minX, Math.min(maxX, x0));
        var cy0 = Math.max(minY, Math.min(maxY, y0));
        return { x0: cx0, y0: cy0, x1: cx0 + bw, y1: cy0 + bh };
      }

      function overlapsAny(cand) {
        for (var pi = 0; pi < placed.length; pi++) {
          var o = placed[pi];
          var ox = Math.min(cand.x1, o.x1) - Math.max(cand.x0, o.x0);
          var oy = Math.min(cand.y1, o.y1) - Math.max(cand.y0, o.y0);
          if (ox > -6 && oy > -5) return true;
        }
        return false;
      }

      var base = clampBox(box.x0, box.y0);
      if (!overlapsAny(base)) {
        placed.push(base);
        return base;
      }

      var best = null;
      var bestScore = Infinity;
      var dySteps = [0, -24, 24, -48, 48, -72, 72, -96, 96];
      var dxSteps = [0, -34, 34, -68, 68, -104, 104, -140, 140];
      for (var di = 0; di < dySteps.length; di++) {
        for (var xi = 0; xi < dxSteps.length; xi++) {
          var cand = clampBox(base.x0 + dxSteps[xi], base.y0 + dySteps[di]);
          if (!overlapsAny(cand)) {
            var distSq = (cand.x0 - base.x0) * (cand.x0 - base.x0) + (cand.y0 - base.y0) * (cand.y0 - base.y0) * 1.15;
            if (distSq < bestScore) {
              bestScore = distSq;
              best = cand;
            }
          }
        }
      }

      var chosen = best || base;
      placed.push(chosen);
      return chosen;
    }

    var isMasterView = state.activeView === 'master';
    var roomCards = [];
    for (var ri = 0; ri < rooms.length; ri++) {
      var rm = rooms[ri];
      if (isMasterView && rm.id !== 'master') continue;
      var cardX = isMasterView && rm.id === 'master' ? 7.30 : rm.cx;
      var cardZ = isMasterView && rm.id === 'master' ? 11.65 : rm.cz;
      var rp = project(cam, cardX, 1.52, cardZ);
      if (!rp) continue;
      if (state.dist < 13.5 && (rp.x < -30 || rp.x > w + 30 || rp.y < 10 || rp.y > h + 30)) continue;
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

    var microTags = isMasterView
      ? [
          { text: '主卫 7.0㎡ · 双台盆', x: 7.75, y: 1.15, z: 5.45, accent: true },
          { text: '主卫门（内开）', x: 7.55, y: 1.38, z: 6.96, accent: true },
          { text: '每日衣柜 + 次净衣/脏衣位', x: 9.45, y: 1.44, z: 7.28, accent: true },
          { text: '悬空梳妆台 + 到顶吊柜', x: 10.06, y: 1.24, z: 8.22, accent: true },
          { text: '轻量柔性隔断（帘+长虹移门）', x: 7.75, y: 1.42, z: 8.88, accent: true },
          { text: '西墙真隔音 + 无厚床头高脚床', x: 7.35, y: 0.72, z: 10.22, accent: false },
          { text: '睡眠区零衣柜 · 东墙留白约 1.60m', x: 9.58, y: 0.30, z: 9.75, accent: false },
          { text: '保留干净东南 L 型飘窗', x: 9.45, y: 0.65, z: 11.78, accent: false },
        ]
      : [
          { text: '沙发背长电竞桌', x: 2.58, y: 1.04, z: 8.15, accent: true },
          { text: '卧室D西墙通顶收纳柜', x: 0.44, y: 1.48, z: 9.55, accent: false },
          { text: '西端一体家政区（洗烘+台盆+扫地机）', x: 0.54, y: 1.32, z: 12.28, accent: true },
          { text: '正面看电视 · 视距 3.4–3.8m', x: 4.32, y: 1.08, z: 11.40, accent: true },
          { text: '阳台极简玻璃猫房', x: 5.96, y: 1.46, z: 12.32, accent: true },
          { text: '东墙嵌入大电视', x: 6.45, y: 1.42, z: 8.35, accent: false },
          { text: '公卫干区（外置洗手台）', x: 7.08, y: 1.05, z: 3.08, accent: true },
          { text: '主卫 7.0㎡ · 双台盆', x: 7.95, y: 1.15, z: 5.55, accent: true },
          { text: '主卫门', x: 7.70, y: 1.38, z: 6.96, accent: true },
          { text: '北段更衣 + 东墙梳妆', x: 9.55, y: 1.34, z: 7.70, accent: false },
          { text: '轻量柔性隔断', x: 8.05, y: 1.30, z: 8.92, accent: true },
          { text: '保留干净飘窗', x: 9.35, y: 0.72, z: 11.78, accent: false },
        ];
    var microCards = [];
    for (var mi = 0; mi < microTags.length; mi++) {
      var mt = microTags[mi];
      var mp = project(cam, mt.x, mt.y, mt.z);
      if (!mp) continue;
      if (mp.x < -12 || mp.x > w + 12 || mp.y < 24 || mp.y > h + 12) continue;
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
      ctx.beginPath();
      rrect(ctx, mb.x0, mb.y0, mb.x1 - mb.x0, mb.y1 - mb.y0, 4);
      ctx.fill();
      ctx.stroke();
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
