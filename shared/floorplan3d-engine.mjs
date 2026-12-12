/**
 * Three.js WebGL PBR 建筑级交互式 3D 户型 / 室内全景 / 第一人称漫游 / 天文日照引擎。
 *
 * 严格按套内+阳台实测尺寸比例与原朝向建模（上北下南左西右东，绝不翻转）：
 *   X: 西 (0) -> 东 (11.56m)
 *   Y: 地面 (0) -> 剖切墙顶 (2.28m) / 室内全高吊顶 (2.75m)
 *   Z: 北 (0) -> 南 (13.22m)
 */
import * as THREE from 'three';
import { createPbrTextureLibrary } from './pbr-textures.mjs';
import {
  FLOOR_ZONES,
  WALK_WAYPOINTS,
  computeLightingProfile,
  resolveWalkMovement,
} from './floorplan-geometry.mjs';

export const FLOORPLAN_3D_VIEWS = [
  { id: 'overview', label: '全景鸟瞰', yaw: -0.22, pitch: 0.78, dist: 19.6, tx: 5.75, tz: 6.72 },
  { id: 'sunlight-context', label: '☀️ 周边日照鸟瞰', yaw: -0.46, pitch: 0.54, dist: 132.0, tx: 16.0, tz: 14.0 },
  { id: 'dining-kitchen', label: '餐厨咖啡水吧 + 岛台', yaw: 0.34, pitch: 0.62, dist: 8.6, tx: 4.85, tz: 4.15 },
  { id: 'great-hall', label: '63㎡ 大横厅 + 阳台三段/猫房', yaw: -0.24, pitch: 0.56, dist: 11.2, tx: 3.50, tz: 10.35 },
  { id: 'esports', label: '沙发背电竞区 + 西墙柜', yaw: 0.36, pitch: 0.56, dist: 8.8, tx: 1.95, tz: 9.85 },
  { id: 'study', label: '卧室 B 书房+折叠床', yaw: -0.42, pitch: 0.72, dist: 7.4, tx: 9.95, tz: 3.45 },
  { id: 'gym', label: '卧室 A 力量健身房', yaw: 0.48, pitch: 0.62, dist: 8.6, tx: 2.65, tz: 1.85 },
  { id: 'master', label: '主卧方案 B + 双台盆主卫', yaw: -0.30, pitch: 0.74, dist: 8.5, tx: 8.62, tz: 8.55 },
];

export const INTERIOR_CAMERA_VIEWS = [
  {
    id: 'cam-01',
    code: '01',
    label: '机位 01 · 63㎡ 大横厅与沙发背电竞桌',
    shortLabel: '大横厅电竞桌',
    roomId: 'living',
    renderId: 'render-wide-hall',
    renderFile: '01-wide-hall-behind-sofa.webp',
    renderUrl: '/renders/01-wide-hall-behind-sofa.webp',
    cameraPos: [0.96, 1.54, 11.62],
    targetPos: [4.55, 1.04, 10.12],
    pinPos: [1.05, 0.14, 11.62],
    fov: 58,
    note: '站在卧室 D 西南侧朝东北看，完整囊括沙发背 2.4m 深胡桃木电竞桌、客厅大沙发、东墙嵌入大电视、西墙通顶柜与南阳台跑步机。',
  },
  {
    id: 'cam-02',
    code: '02',
    label: '机位 02 · 餐厨方案 A 咖啡水吧与餐岛一体',
    shortLabel: '餐厨水吧岛台',
    roomId: 'kitchen',
    renderId: 'render-dining-kitchen',
    renderFile: '02-dining-coffee-bar-kitchen.webp',
    renderUrl: '/renders/02-dining-coffee-bar-kitchen.webp',
    cameraPos: [6.22, 1.52, 7.68],
    targetPos: [4.52, 1.10, 3.65],
    pinPos: [6.18, 0.14, 7.38],
    fov: 56,
    note: '站在餐厅东南侧朝西北看：前景居中 0.85m 岛台+1.45m 深胡桃木餐桌一体，左侧西墙 2.11m 咖啡水吧柜，正前方极窄黑框三联动玻璃移门透见中厨高低台面。',
  },
  {
    id: 'cam-03',
    code: '03',
    label: '机位 03 · 卧室 B 书房与折叠沙发床',
    shortLabel: '卧室 B 书房客卧',
    roomId: 'bedroom-b',
    renderId: 'render-study-bedroom',
    renderFile: '03-study-guest-bedroom.webp',
    renderUrl: '/renders/03-study-guest-bedroom.webp',
    cameraPos: [9.36, 1.48, 4.38],
    targetPos: [10.08, 1.00, 2.56],
    pinPos: [9.22, 0.14, 4.24],
    fov: 60,
    note: '站在卧室 B 西南入户门附近偏南朝东北/正北看：完整囊括西北角 L 型双电动升降桌与西墙双层展示隔板、大北窗远景与柔光白纱帘、东北角窄高书架柜，以及右侧东窗与东南角 1.5m 折叠沙发床（身后南墙西段为通顶换季衣柜）。',
  },
  {
    id: 'cam-04',
    code: '04',
    label: '机位 04 · 卧室 A 无梁平顶力量健身房',
    shortLabel: '卧室 A 健身房',
    roomId: 'bedroom-a',
    renderId: 'render-power-gym',
    renderFile: '04-power-gym-room.webp',
    renderUrl: '/renders/04-power-gym-room.webp',
    cameraPos: [3.90, 1.48, 3.22],
    targetPos: [2.18, 1.10, 1.30],
    pinPos: [3.74, 0.14, 3.04],
    fov: 58,
    note: '站在卧室 A 东南入口朝西北看，囊括紧凑深蹲架/龙门架、卧推凳、哑铃架、西墙胡桃木洞洞板与北向明窗。',
  },
  {
    id: 'cam-05',
    code: '05',
    label: '机位 05 · 主卧方案 B 零衣柜与北侧更衣梳妆',
    shortLabel: '主卧方案 B',
    roomId: 'master',
    renderId: 'render-master-suite',
    renderFile: '05-master-suite-dressing-vanity.webp',
    renderUrl: '/renders/05-master-suite-dressing-vanity.webp',
    cameraPos: [9.78, 1.48, 11.38],
    targetPos: [8.42, 1.06, 8.20],
    pinPos: [9.68, 0.14, 11.30],
    fov: 58,
    note: '站在主卧东南保留飘窗旁朝西北看：左侧西墙深胡桃木隔音半墙与高脚床、右侧留白东墙、中景长虹移门+遮光帘柔性隔断、北段每日衣柜/次净衣位、东墙悬空梳妆台+到顶吊柜与主卫门。',
  },
  {
    id: 'cam-06',
    code: '06',
    label: '机位 06 · 封后南阳台东端极简玻璃猫房',
    shortLabel: '阳台玻璃猫房',
    roomId: 'living',
    renderId: 'render-balcony-catroom',
    renderFile: '06-balcony-glass-cat-room.webp',
    renderUrl: '/renders/06-balcony-glass-cat-room.webp',
    cameraPos: [3.48, 1.44, 11.68],
    targetPos: [6.05, 1.12, 12.22],
    pinPos: [3.80, 0.14, 12.18],
    fov: 56,
    note: '站在南阳台偏西中段朝东看：左侧衔接电视墙深胡桃木收口，正前方为东端深胡桃木+极窄黑框玻璃猫房，右侧为南向高透全景窗与白纱帘。',
  },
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
    note: '63.0㎡ 南向贯通大横厅 + 封后南阳台（6.68m×1.65m）三段式，北侧顺接餐厨方案 A（西墙 2.11m 咖啡水吧与居中 2.30m 餐岛一体，四周过道 0.95–1.10m+）：阳台最西端（1.30m×1.65m）做一体式封闭暖白防晒家政区（叠放洗烘 65–70cm + 洗衣台盆 55–60cm + 台盆下悬空 18–20cm 嵌入式扫地机上下水基站，开工核实西端立管为污水管）；中偏西（x≈1.75–3.65m）哑光黑跑步机正面朝东微偏东北 15° 直对东墙 85 寸大电视（视距 3.4m–3.8m 零遮挡）；最东端（1.20m×1.65m）紧贴电视墙南端做深胡桃木+极窄黑框玻璃猫房（预埋玻璃槽、顶面独立静音换气扇+暖光灯带、墙面≥3 个五孔插座+独立换气开关、内置自动猫砂盆/饮水机/上墙猫跳台）。',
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
    label: '卧室 B · 书房+客卧',
    area: '10.7㎡',
    sub: '双面采光 · 主方案 B2（L 型双升降桌 + 折叠沙发床）',
    cx: 10.05,
    cz: 3.38,
    x0: 8.43,
    z0: 1.72,
    x1: 11.56,
    z1: 5.13,
    note: '3.13m × 3.41m 东北双面采光，采用主方案 B2（静音 L 型双升降桌书房 + 1.5m 折叠沙发床客卧 + 南墙通顶换季衣柜，100% 灵活可逆）：西北角摆 L 型双电动升降桌——北窗主桌 1.65–1.75m×0.70–0.75m 正对大北窗配柔光白纱帘防反光、西墙副桌 1.40–1.45m×0.65m 贴西实墙北段并留 25–30cm 避门缓冲（上方配双层胡桃木展示隔板），东北角立 0.65m×0.35m 窄高书架展示柜；南墙西段保留 1.10–1.25m×0.58m 极简无拉手暖白通顶换季衣柜承接主卧换季大衣冬被；东南角/东窗南段摆 1.5m 折叠沙发床（浅暖米白布艺+深胡桃木框，收起深约 0.90m 释放 1.7m+ 中央活动区，留宿 30 秒展平变 1.5m×2.0m 客床零碰撞）。动工前须优先复检整改北窗下方内墙水渍渗漏；成品独立件远期可 100% 无损切换回传统 1.5m 固定床（原方案 A1）。',
  },
  {
    id: 'bedroom-a',
    label: '卧室 A · 力量健身房',
    area: '10.4㎡',
    sub: '无梁平顶 · 天猫精灵闺蜜机',
    cx: 2.63,
    cz: 1.72,
    x0: 1.13,
    z0: 0,
    x1: 4.13,
    z1: 3.44,
    note: '3.00m × 3.44m 北向单面窗、顶面无跨中大梁；铺深灰橡胶减振地垫，专注紧凑型龙门架/深蹲架、杠铃片、哑铃架、西墙胡桃木洞洞板与东墙灯带整墙镜（无跑步机，有氧放南阳台正对电视）；增配天猫精灵闺蜜机（移动立式触控屏），在东南角/东墙力量区外侧安全停靠位预留距地 30cm 带开关五孔插座与独立网口/AP，门槛与地垫平顺衔接防卡轮，不做不可逆木作。',
  },
  {
    id: 'master',
    label: '主卧套房 + 双台盆主卫',
    area: '19.2 + 7.0㎡',
    sub: '方案 B · 零衣柜东墙直投投影 + 北段更衣梳妆 · 不让猫进',
    cx: 8.35,
    cz: 10.45,
    x0: 6.68,
    z0: 5.13,
    x1: 10.43,
    z1: 12.10,
    note: '按主卧「适我化」方案 B 建模（3.75m×5.12m，保留东南 L 型飘窗，平地进深约 4.57m）：北段 1.90–1.95m×3.75m 采用 L 型单排布局（不做南北双排 0.60m 柜）——北墙中偏左设无遮挡内开主卫门（复尺核验周边是否为非承重轻体墙，若可西移 20–30cm 东北每日衣柜可拉长至约 2.0m），东北实墙约 1.75m×0.60m 全封闭哑光暖白每日衣柜通顶做到天花板（最上层 55cm 顶柜放冬被/压缩袋，内嵌 50–60cm 次净衣挂区与下置抽拉脏衣篮，柜前留 1.30–1.35m 净通道），东墙北段设 1.05m×0.48m 面朝东悬空深胡桃木梳妆台（CRI≥95 补光镜不向床反光，椅后净宽 >1.60m，上方 60cm 以上配 40–45cm 深到顶吊柜扩充收纳）与侧装全身镜，早起洗漱换衣梳妆全程不折返睡眠区；南北交界预埋顶轨设轻量柔性隔断（厚遮光帘+极窄黑框长虹/茶玻移门）并分睡眠/更衣/梳妆/起夜四路照明；南段纯睡眠区彻底零衣柜（床尾至东墙留白约 1.60m、100% 可逆），西墙做 5–7cm 真隔音构造+深胡桃木半墙，东西向摆 1.8m×2.0m 无厚床头高脚架空床（扫地机无死角通行、暂不配床尾凳）；新增主卧投影仪——床头西墙上方居中约 2.1–2.2m（避开 3500K 灯带与减震龙骨，预埋五孔插座+六类网口/50 穿线管）设极简深胡桃木壁挂隔板或吊装正投，投距约 3.4–3.5m 直投东侧高平整度细腻哑光暖白留白实墙（轻松投 100–120 寸、不装幕布槽不压层高、东墙下方留空仅靠地留备用电源/网口）；换季大件通过北段顶柜/梳妆台吊柜挖潜及玄关/次卧 B/卧室 D 西墙大柜全屋分流，东南 L 型飘窗保持干净留白（极简薄坐垫）；7.0㎡ 主卫保留 1.6m–1.8m 双台盆+独立马桶+淋浴；主卧不让猫进。',
  },
  {
    id: 'kitchen',
    label: '中厨 + 餐厨方案 A',
    area: '6.8㎡ + 餐岛水吧',
    sub: '高低台面 93–95/84–85cm · 咖啡水吧 + 居中餐岛一体',
    cx: 5.4,
    cz: 2.08,
    x0: 4.13,
    z0: 0.72,
    x1: 6.68,
    z1: 3.44,
    note: '中厨 6.8㎡（2.55m×2.65m，按 179cm 做饭主力）：洗菜水槽+切菜高区 93–95cm（大单槽+后置下水+免拆顶盖嵌入 13–16 套全嵌洗碗机），灶台炒菜低区 84–85cm（落差 9–10cm）；吊柜底抬高至 162–165cm（深 32–35cm）配超薄近吸/顶侧双吸/7 字型油烟机，地柜踢脚线内收 8–10cm；南口配极窄黑框三联动玻璃移门（全推开通透、爆炒拉合零油烟且通燃气无障碍）。餐厅方案 A（照顾 159cm 高频冲咖啡）：西墙 2.11m 实墙做深胡桃木+暖白咖啡水吧餐边柜（高 85–86cm、中空 55–60cm、独立 4㎡ 专线电力轨道插座 + 3500K 灯带 + 暗埋 2 分/3 分 PE 净水直饮管）；餐厅正中配 0.85m×0.85m 岛台（高 86–88cm，嵌轨道插座与蒸烤箱收纳）顺接 1.45m×0.85m 深胡桃木餐桌（高 75cm，总长约 2.30m，四周洄游过道 0.95–1.10m+）。',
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

function noopController() {
  return {
    setMode: function () {},
    setView: function () {},
    setInteriorCamera: function () {},
    exitInteriorCamera: function () {},
    setShowPins: function () {},
    setShowLabels: function () {},
    setShowFurniture: function () {},
    setTimeOfDay: function () {},
    setWalkInput: function () {},
    teleportWalk: function () {},
    setCleanExportMode: function () {},
    setGlassDoor: function () {},
    setSunlight: function () {},
    zoomBy: function () {},
    getZoomPercent: function () { return 100; },
    reset: function () {},
    selectRoom: function () {},
    resize: function () {},
    destroy: function () {},
  };
}

/**
 * 挂接 Three.js PBR 交互式 3D 户型控制器（支持 3D 剖面、室内全景、Walk 自由漫游与天文日照模拟）。
 *
 * 全屋实测落位校验要点（与实测尺寸及已拍板方案 100% 同步）：
 * - 高低台厨房（93–95 / 84–85cm） + 极窄黑框三联动玻璃移门 + 西墙咖啡水吧柜 + 居中餐岛一体
 * - 北窗主升降桌（1.65–1.75m） + 西墙副升降桌 + 双层隔板 + 东北窄高书架柜 + 东南 1.5m 折叠沙发床 + 南墙通顶换季衣柜
 * - 梳妆台上方通顶吊柜 + 睡眠区零衣柜 · 东墙留白约 1.60m + 极简深胡桃木壁挂隔板 + 西墙上方正投投影仪
 * - 卧室 A 力量健身房 + 天猫精灵闺蜜机
 */
export function mountFloorPlan3D(canvas, options) {
  var views = options.views || FLOORPLAN_3D_VIEWS;
  var rooms = options.rooms || FLOORPLAN_3D_ROOMS;
  var cameras = Array.isArray(options.cameras) ? options.cameras : INTERIOR_CAMERA_VIEWS;
  var sunlightSim = options.sunlightSim || (typeof window !== 'undefined' && window.__sunlightSim ? window.__sunlightSim : null);
  var onSelectRoom = options.onSelectRoom || function () {};
  var onViewChange = options.onViewChange || function () {};
  var onSelectCamera = options.onSelectCamera || function () {};
  var onZoomChange = options.onZoomChange || function () {};
  var onWalkExit = options.onWalkExit || function () {};

  if (!canvas || typeof window === 'undefined') {
    return noopController();
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    return noopController();
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Transparent 2D overlay canvas for optional crisp labels, camera pins, compass & sunlight labels
  var overlayCanvas = null;
  var overlayCtx = null;
  if (canvas.parentElement && typeof document !== 'undefined') {
    overlayCanvas = document.createElement('canvas');
    overlayCanvas.setAttribute('aria-hidden', 'true');
    overlayCanvas.style.position = 'absolute';
    overlayCanvas.style.inset = '0';
    overlayCanvas.style.width = '100%';
    overlayCanvas.style.height = '100%';
    overlayCanvas.style.pointerEvents = 'none';
    overlayCanvas.style.zIndex = '5';
    canvas.parentElement.appendChild(overlayCanvas);
    overlayCtx = overlayCanvas.getContext('2d');
  }

  var pbrLib = createPbrTextureLibrary({
    maxAnisotropy: renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 4,
    size: 512,
  });

  var scene = new THREE.Scene();
  scene.background = new THREE.Color('#FAF9F7');

  var camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 600);

  // =========================================================================
  // Procedural Sky Dome (Dawn / Crisp Day / 19:00 Sunset-Twilight / Night)
  // =========================================================================
  var skyUniforms = {
    uZenith: { value: new THREE.Color('#7CA6D8') },
    uHorizon: { value: new THREE.Color('#E8DFD2') },
    uGlow: { value: new THREE.Color('#FFF4E0') },
    uSunDir: { value: new THREE.Vector3(-0.6, 0.25, 0.7).normalize() },
    uGlowStrength: { value: 0.45 },
  };
  var skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: [
      'varying vec3 vWorldPos;',
      'void main() {',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vWorldPos = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uZenith;',
      'uniform vec3 uHorizon;',
      'uniform vec3 uGlow;',
      'uniform vec3 uSunDir;',
      'uniform float uGlowStrength;',
      'varying vec3 vWorldPos;',
      'void main() {',
      '  vec3 dir = normalize(vWorldPos);',
      '  float h = clamp(dir.y * 1.45, 0.0, 1.0);',
      '  vec3 col = mix(uHorizon, uZenith, pow(h, 0.58));',
      '  float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);',
      '  col += uGlow * pow(sunAmt, 6.0) * uGlowStrength;',
      '  if (dir.y < 0.0) {',
      '    col = mix(uHorizon * 0.78, uZenith * 0.42, clamp(-dir.y * 2.2, 0.0, 1.0));',
      '  }',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  var skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 20), skyMat);
  skyDome.position.set(5.8, 0, 6.6);
  skyDome.visible = false;
  scene.add(skyDome);

  // =========================================================================
  // Lighting Rig (Directional Sun + Hemisphere + Bounce Fill + 7x 3500K Indoor)
  // =========================================================================
  var hemiLight = new THREE.HemisphereLight('#F6F7FA', '#C7BEB0', 0.92);
  hemiLight.position.set(5.8, 25, 6.6);
  scene.add(hemiLight);

  var sunLight = new THREE.DirectionalLight('#FFF6E8', 2.05);
  sunLight.position.set(16, 26, 20);
  sunLight.target.position.set(5.8, 0.5, 6.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 160;
  sunLight.shadow.camera.left = -14;
  sunLight.shadow.camera.right = 14;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);
  scene.add(sunLight.target);

  var fillLight = new THREE.DirectionalLight('#DCE6F5', 0.48);
  fillLight.position.set(-14, 16, -12);
  scene.add(fillLight);

  // 7 strategic 3500K indoor warm PointLights (smoothly fade in during dusk/night!)
  var warmPointLights = [];
  var warmLightSpecs = [
    { pos: [4.55, 2.38, 9.45], dist: 9.5, base: 1.65 }, // Great Hall sofa/cove
    { pos: [5.10, 1.72, 5.25], dist: 8.0, base: 1.95 }, // Dining island pendants
    { pos: [3.55, 1.30, 4.45], dist: 5.2, base: 1.25 }, // Coffee bar under-cabinet
    { pos: [5.35, 2.46, 2.15], dist: 6.2, base: 1.45 }, // Chinese kitchen
    { pos: [8.10, 2.25, 10.20], dist: 6.8, base: 1.45 }, // Master sleep zone
    { pos: [9.15, 2.35, 7.95], dist: 5.6, base: 1.25 }, // Master dressing & vanity
    { pos: [9.85, 2.35, 3.35], dist: 6.2, base: 1.30 }, // Bedroom B study
  ];
  for (var wli = 0; wli < warmLightSpecs.length; wli++) {
    var wls = warmLightSpecs[wli];
    var pl = new THREE.PointLight('#FFD399', 0, wls.dist, 1.55);
    pl.position.set(wls.pos[0], wls.pos[1], wls.pos[2]);
    pl.userData.base = wls.base;
    scene.add(pl);
    warmPointLights.push(pl);
  }

  // =========================================================================
  // Shared PBR Materials Library
  // =========================================================================
  var emissiveMaterials = [];
  function makeEmissiveMat(hexColor, emissiveHex, roughness) {
    var m = new THREE.MeshStandardMaterial({
      color: hexColor,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 0.65,
      roughness: roughness !== undefined ? roughness : 0.35,
      metalness: 0.0,
    });
    emissiveMaterials.push(m);
    return m;
  }

  var mats = {
    wall: new THREE.MeshStandardMaterial({
      color: '#F5F1EB',
      map: pbrLib.textures.plasterWall.map,
      bumpMap: pbrLib.textures.plasterWall.bumpMap,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.0,
    }),
    wallTop: new THREE.MeshStandardMaterial({ color: '#EAE5DD', roughness: 0.85 }),
    ceiling: new THREE.MeshStandardMaterial({
      color: '#F8F5F0',
      map: pbrLib.textures.plasterWall.map,
      roughness: 0.92,
      metalness: 0.0,
    }),
    podium: new THREE.MeshStandardMaterial({ color: '#E2DCD2', roughness: 0.88 }),
    walnut: new THREE.MeshStandardMaterial({
      color: '#B89070',
      map: pbrLib.textures.walnutPlank.map,
      bumpMap: pbrLib.textures.walnutPlank.bumpMap,
      bumpScale: 0.014,
      roughness: 0.54,
      metalness: 0.04,
    }),
    walnutDark: new THREE.MeshStandardMaterial({ color: '#5A412F', roughness: 0.60, metalness: 0.05 }),
    walnutFluted: new THREE.MeshStandardMaterial({
      color: '#C69A76',
      map: pbrLib.textures.walnutFluted.map,
      bumpMap: pbrLib.textures.walnutFluted.bumpMap,
      bumpScale: 0.045,
      roughness: 0.55,
      metalness: 0.04,
    }),
    creamCab: new THREE.MeshStandardMaterial({ color: '#F7F4EE', roughness: 0.42, metalness: 0.02 }),
    marbleTop: new THREE.MeshStandardMaterial({
      color: '#FAF8F4',
      map: pbrLib.textures.tileBath.map,
      bumpMap: pbrLib.textures.tileBath.bumpMap,
      bumpScale: 0.005,
      roughness: 0.28,
      metalness: 0.03,
    }),
    frameBlack: new THREE.MeshStandardMaterial({ color: '#21201E', roughness: 0.36, metalness: 0.45 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: '#2D2B29', roughness: 0.42, metalness: 0.55 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#B5B2AC', roughness: 0.22, metalness: 0.82 }),
    brass: new THREE.MeshStandardMaterial({ color: '#8F6A44', roughness: 0.34, metalness: 0.65 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#D4E4EE',
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: '#DCE4E8',
      transparent: true,
      opacity: 0.44,
      roughness: 0.45,
      metalness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    mirror: new THREE.MeshStandardMaterial({ color: '#D4DFE6', roughness: 0.08, metalness: 0.82 }),
    sheer: new THREE.MeshStandardMaterial({
      color: '#FFFDF8',
      transparent: true,
      opacity: 0.46,
      roughness: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    curtainDark: new THREE.MeshStandardMaterial({ color: '#9E968C', roughness: 0.90 }),
    sofaMain: new THREE.MeshStandardMaterial({
      color: '#DCD5CB',
      map: pbrLib.textures.linenFabric.map,
      bumpMap: pbrLib.textures.linenFabric.bumpMap,
      bumpScale: 0.012,
      roughness: 0.92,
    }),
    sofaBack: new THREE.MeshStandardMaterial({
      color: '#CEC6BA',
      map: pbrLib.textures.linenFabric.map,
      roughness: 0.92,
    }),
    rug: new THREE.MeshStandardMaterial({
      color: '#DDD6CA',
      map: pbrLib.textures.linenFabric.map,
      bumpMap: pbrLib.textures.linenFabric.bumpMap,
      bumpScale: 0.02,
      roughness: 0.96,
    }),
    pillowTerra: new THREE.MeshStandardMaterial({ color: '#A85F43', roughness: 0.88 }),
    pillowSage: new THREE.MeshStandardMaterial({ color: '#6E7F6B', roughness: 0.88 }),
    pillowCream: new THREE.MeshStandardMaterial({ color: '#F5F1EA', roughness: 0.90 }),
    duvet: new THREE.MeshStandardMaterial({
      color: '#F3EFE8',
      map: pbrLib.textures.linenFabric.map,
      roughness: 0.90,
    }),
    throwBlanket: new THREE.MeshStandardMaterial({ color: '#8F7B68', roughness: 0.92 }),
    stoneTable: new THREE.MeshStandardMaterial({ color: '#E8E3DB', roughness: 0.38, metalness: 0.04 }),
    ceramic: new THREE.MeshStandardMaterial({ color: '#FAF8F4', roughness: 0.25, metalness: 0.05 }),
    screenDark: new THREE.MeshStandardMaterial({
      color: '#191C22',
      emissive: new THREE.Color('#1B2638'),
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.15,
    }),
    leafDark: new THREE.MeshStandardMaterial({ color: '#3E5B3E', roughness: 0.65, side: THREE.DoubleSide }),
    leafLight: new THREE.MeshStandardMaterial({ color: '#567852', roughness: 0.62, side: THREE.DoubleSide }),
    planter: new THREE.MeshStandardMaterial({ color: '#ECE8E0', roughness: 0.72 }),
    soil: new THREE.MeshStandardMaterial({ color: '#473A30', roughness: 0.95 }),
    ledWarm: makeEmissiveMat('#FFF3DA', '#FFCA7A', 0.2),
    bulbWarm: makeEmissiveMat('#FFF9EC', '#FFD691', 0.12),
    lampShade: makeEmissiveMat('#FAF4E8', '#FFCE85', 0.8),
  };

  // Floor materials per zone material type
  function makeFloorMat(type, w, d) {
    if (type === 'walnutPlank') {
      var p = pbrLib.cloneRepeat(pbrLib.textures.walnutPlank, Math.max(1, w / 2.2), Math.max(1, d / 2.2));
      return new THREE.MeshStandardMaterial({
        color: '#E5CCB4',
        map: p.map,
        bumpMap: p.bumpMap,
        bumpScale: 0.015,
        roughness: 0.54,
        metalness: 0.04,
      });
    }
    if (type === 'gymRubber') {
      var g = pbrLib.cloneRepeat(pbrLib.textures.gymRubber, Math.max(1, w / 1.4), Math.max(1, d / 1.4));
      return new THREE.MeshStandardMaterial({
        color: '#52504D',
        map: g.map,
        bumpMap: g.bumpMap,
        bumpScale: 0.018,
        roughness: 0.88,
        metalness: 0.02,
      });
    }
    if (type === 'tileBath') {
      var b = pbrLib.cloneRepeat(pbrLib.textures.tileBath, Math.max(1, w / 1.6), Math.max(1, d / 1.6));
      return new THREE.MeshStandardMaterial({
        color: '#ECE9E3',
        map: b.map,
        bumpMap: b.bumpMap,
        bumpScale: 0.008,
        roughness: 0.42,
        metalness: 0.03,
      });
    }
    var t = pbrLib.cloneRepeat(pbrLib.textures.tileLight, Math.max(1, w / 2.4), Math.max(1, d / 2.4));
    return new THREE.MeshStandardMaterial({
      color: '#F2EFEA',
      map: t.map,
      bumpMap: t.bumpMap,
      bumpScale: 0.008,
      roughness: 0.46,
      metalness: 0.03,
    });
  }

  // =========================================================================
  // Scene Hierarchy Groups
  // =========================================================================
  var baseSlabGroup = new THREE.Group();
  var floorGroup = new THREE.Group();
  var wallsGroup = new THREE.Group();
  var ceilingGroup = new THREE.Group();
  var furnitureGroup = new THREE.Group();
  var glassDoorGroup = new THREE.Group();
  var sunlightContextGroup = new THREE.Group();

  scene.add(baseSlabGroup);
  scene.add(floorGroup);
  scene.add(wallsGroup);
  scene.add(ceilingGroup);
  scene.add(furnitureGroup);
  scene.add(glassDoorGroup);
  scene.add(sunlightContextGroup);

  var WALL_FULL_H = 2.75;
  var WALL_CUT_H = 2.26;
  var WIN_TOP = 2.38;
  var BAL_WIN_TOP = 2.50;
  var DOOR_H = 2.14;
  var EXT_T = 0.16;

  // Dynamic cutaway registry
  var cutawayItems = [];
  var upperOnlyMeshes = [];
  var floorMeshes = [];

  function addBox(parent, x0, y0, z0, x1, y1, z1, mat, opts) {
    var o = opts || {};
    var w = Math.max(0.004, Math.abs(x1 - x0));
    var h = Math.max(0.004, Math.abs(y1 - y0));
    var d = Math.max(0.004, Math.abs(z1 - z0));
    var geo = new THREE.BoxGeometry(w, h, d);
    var mesh = new THREE.Mesh(geo, mat);
    var cx = (x0 + x1) * 0.5;
    var cy = (y0 + y1) * 0.5;
    var cz = (z0 + z1) * 0.5;
    if (o.rotY) {
      var pivX = o.pivX !== undefined ? o.pivX : cx;
      var pivZ = o.pivZ !== undefined ? o.pivZ : cz;
      var g = new THREE.Group();
      g.position.set(pivX, 0, pivZ);
      g.rotation.y = -o.rotY;
      mesh.position.set(cx - pivX, cy, cz - pivZ);
      g.add(mesh);
      parent.add(g);
    } else {
      mesh.position.set(cx, cy, cz);
      parent.add(mesh);
    }
    mesh.castShadow = o.castShadow !== undefined ? o.castShadow : !mat.transparent;
    mesh.receiveShadow = o.receiveShadow !== undefined ? o.receiveShadow : true;
    return mesh;
  }

  function addCyl(parent, x, y, z, rTop, rBot, h, mat, segs, cast) {
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 18), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast !== undefined ? cast : true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Helper: add a smart-cutaway wall segment (scales smoothly from y=0 upwards)
  function addWall(x0, z0, x1, z1, side, y0, y1, mat) {
    var bottom = y0 !== undefined ? y0 : 0;
    var top = y1 !== undefined ? y1 : WALL_FULL_H;
    var h = Math.max(0.01, top - bottom);
    var w = Math.max(0.01, Math.abs(x1 - x0));
    var d = Math.max(0.01, Math.abs(z1 - z0));
    var geo = new THREE.BoxGeometry(w, h, d);
    // Anchor pivot at bottom so scale.y lowers wall cleanly to floor
    geo.translate(0, h * 0.5, 0);
    var mesh = new THREE.Mesh(geo, mat || mats.wall);
    mesh.position.set((x0 + x1) * 0.5, bottom, (z0 + z1) * 0.5);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    wallsGroup.add(mesh);
    if (bottom > 1.8) {
      upperOnlyMeshes.push(mesh);
    } else {
      cutawayItems.push({ mesh: mesh, side: side, baseY: bottom, fullH: h, isGlass: false });
    }
    return mesh;
  }

  function addWindowPane(x0, y0, z0, x1, y1, z1, side, isFrame) {
    var h = Math.max(0.01, y1 - y0);
    var w = Math.max(0.01, Math.abs(x1 - x0));
    var d = Math.max(0.01, Math.abs(z1 - z0));
    var geo = new THREE.BoxGeometry(w, h, d);
    geo.translate(0, h * 0.5, 0);
    var mesh = new THREE.Mesh(geo, isFrame ? mats.frameBlack : mats.glass);
    mesh.position.set((x0 + x1) * 0.5, y0, (z0 + z1) * 0.5);
    mesh.castShadow = !!isFrame;
    mesh.receiveShadow = false;
    wallsGroup.add(mesh);
    cutawayItems.push({ mesh: mesh, side: side, baseY: y0, fullH: h, isGlass: true });
    return mesh;
  }

  // Sculptural multi-leaf indoor potted plant (fiddle-leaf fig / monstera)
  function addPottedPlant(parent, x, z, scale) {
    var s = scale || 1.0;
    var g = new THREE.Group();
    g.position.set(x, 0.01, z);
    // Ceramic pot + soil
    addCyl(g, 0, 0.16 * s, 0, 0.17 * s, 0.13 * s, 0.32 * s, mats.planter, 18, true);
    addCyl(g, 0, 0.31 * s, 0, 0.155 * s, 0.155 * s, 0.02 * s, mats.soil, 14, false);
    // Main woody stems
    addCyl(g, 0, 0.54 * s, 0, 0.015 * s, 0.022 * s, 0.52 * s, mats.walnutDark, 8, true);
    var leafGeo = new THREE.SphereGeometry(0.16 * s, 10, 8);
    leafGeo.scale(1.15, 0.14, 0.72);
    var layers = [
      { y: 0.48, r: 0.16, n: 5, tilt: 0.55 },
      { y: 0.68, r: 0.18, n: 6, tilt: 0.42 },
      { y: 0.88, r: 0.13, n: 5, tilt: 0.28 },
      { y: 1.02, r: 0.07, n: 3, tilt: 0.16 },
    ];
    for (var li = 0; li < layers.length; li++) {
      var ly = layers[li];
      for (var k = 0; k < ly.n; k++) {
        var ang = (k / ly.n) * Math.PI * 2 + li * 0.75;
        var leaf = new THREE.Mesh(leafGeo, (k + li) % 2 === 0 ? mats.leafDark : mats.leafLight);
        leaf.position.set(Math.cos(ang) * ly.r * s, ly.y * s, Math.sin(ang) * ly.r * s);
        leaf.rotation.set(Math.sin(ang) * ly.tilt, -ang, -Math.cos(ang) * ly.tilt);
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        g.add(leaf);
      }
    }
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 1) Architectural Base Podium Slab + 12 Textured PBR Floor Zones
  // =========================================================================
  var slabSpecs = [
    [0.96, -0.22, -0.18, 4.28, 0, 3.60],
    [4.05, -0.22, 0.54, 8.60, 0, 5.25],
    [8.35, -0.22, 1.54, 11.74, 0, 5.30],
    [2.70, -0.22, 3.30, 6.84, 0, 7.75],
    [0.96, -0.22, 5.38, 3.00, 0, 7.22],
    [-0.18, -0.22, 7.42, 6.84, 0, 13.40],
    [6.54, -0.22, 4.98, 10.60, 0, 12.28],
  ];
  for (var sbi = 0; sbi < slabSpecs.length; sbi++) {
    var sp = slabSpecs[sbi];
    addBox(baseSlabGroup, sp[0], sp[1], sp[2], sp[3], sp[4], sp[5], mats.podium, { castShadow: false, receiveShadow: true });
  }

  for (var fi = 0; fi < FLOOR_ZONES.length; fi++) {
    var fz = FLOOR_ZONES[fi];
    var fw = fz.x1 - fz.x0;
    var fd = fz.z1 - fz.z0;
    var fMat = makeFloorMat(fz.material, fw, fd);
    var fMesh = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), fMat);
    fMesh.rotation.x = -Math.PI * 0.5;
    fMesh.position.set((fz.x0 + fz.x1) * 0.5, 0.005, (fz.z0 + fz.z1) * 0.5);
    fMesh.receiveShadow = true;
    fMesh.userData.roomId = fz.roomId || fz.id;
    floorGroup.add(fMesh);
    floorMeshes.push(fMesh);
  }

  // =========================================================================
  // 2) Architectural Walls, Windows & Doors (with Smart Cutaway Side Tags)
  // =========================================================================
  // 2.1 Bedroom A north & west exterior walls
  addWall(1.13, 0, 1.90, EXT_T, 'north');
  addWall(1.90, 0, 3.38, EXT_T, 'north', 0, 0.42);
  addWindowPane(1.90, 0.42, 0.05, 3.38, WIN_TOP, 0.11, 'north', false);
  addWindowPane(2.62, 0.42, 0.04, 2.66, WIN_TOP, 0.12, 'north', true);
  addWindowPane(1.90, 0.42, 0.04, 3.38, 0.46, 0.12, 'north', true);
  addWall(1.90, 0, 3.38, EXT_T, 'north', WIN_TOP, WALL_FULL_H);
  addWall(3.38, 0, 4.13, EXT_T, 'north');
  addWall(1.13, 0, 1.13 + EXT_T, 3.44, 'west');
  addWall(4.00, 0, 4.16, 0.84, 'north');

  // 2.2 Kitchen & Public Bath north exterior wall
  addWall(4.13, 0.72, 4.62, 0.72 + EXT_T, 'north');
  addWall(4.62, 0.72, 6.16, 0.72 + EXT_T, 'north', 0, 0.94);
  addWindowPane(4.62, 0.94, 0.77, 6.16, WIN_TOP, 0.83, 'north', false);
  addWindowPane(5.37, 0.94, 0.76, 5.41, WIN_TOP, 0.84, 'north', true);
  addWall(4.62, 0.72, 6.16, 0.72 + EXT_T, 'north', WIN_TOP, WALL_FULL_H);
  addWall(6.16, 0.72, 7.08, 0.72 + EXT_T, 'north');
  addWall(7.08, 0.72, 7.98, 0.72 + EXT_T, 'north', 0, 0.60);
  addWindowPane(7.08, 0.60, 0.77, 7.98, WIN_TOP, 0.83, 'north', false);
  addWall(7.08, 0.72, 7.98, 0.72 + EXT_T, 'north', WIN_TOP, WALL_FULL_H);
  addWall(7.98, 0.72, 8.43, 0.72 + EXT_T, 'north');
  addWall(8.27, 0.72, 8.43, 1.84, 'north');

  // 2.3 Bedroom B north + east exterior walls (dual-aspect daylight)
  addWall(8.43, 1.72, 9.20, 1.72 + EXT_T, 'north');
  addWall(9.20, 1.72, 10.76, 1.72 + EXT_T, 'north', 0, 0.42);
  addWindowPane(9.20, 0.42, 1.77, 10.76, WIN_TOP, 1.83, 'north', false);
  addWindowPane(9.96, 0.42, 1.76, 10.00, WIN_TOP, 1.84, 'north', true);
  addWall(9.20, 1.72, 10.76, 1.72 + EXT_T, 'north', WIN_TOP, WALL_FULL_H);
  addWall(10.76, 1.72, 11.56, 1.72 + EXT_T, 'north');
  addWall(11.40, 1.72, 11.56, 2.52, 'east');
  addWall(11.40, 2.52, 11.56, 4.18, 'east', 0, 0.42);
  addWindowPane(11.45, 0.42, 2.52, 11.51, WIN_TOP, 4.18, 'east', false);
  addWindowPane(11.44, 0.42, 3.33, 11.52, WIN_TOP, 3.37, 'east', true);
  addWall(11.40, 2.52, 11.56, 4.18, 'east', WIN_TOP, WALL_FULL_H);
  addWall(11.40, 4.18, 11.56, 5.13, 'east');
  addWall(10.43, 4.97, 11.56, 5.13, 'east');

  // 2.4 Master Bath + Master Suite east wall & SE L-shaped bay window
  addWall(10.27, 5.13, 10.43, 5.62, 'east');
  addWall(10.27, 5.62, 10.43, 6.56, 'east', 0, 0.56);
  addWindowPane(10.32, 0.56, 5.62, 10.38, WIN_TOP, 6.56, 'east', false);
  addWall(10.27, 5.62, 10.43, 6.56, 'east', WIN_TOP, WALL_FULL_H);
  addWall(10.27, 6.56, 10.43, 10.25, 'east');
  // SE L-bay window seat + glass
  addBox(wallsGroup, 9.90, 0, 10.25, 10.43, 0.46, 12.10, mats.marbleTop);
  addBox(wallsGroup, 7.50, 0, 11.55, 10.43, 0.46, 12.10, mats.marbleTop);
  addWindowPane(10.34, 0.46, 10.25, 10.40, WIN_TOP, 12.06, 'east', false);
  addWindowPane(7.50, 0.46, 12.00, 10.40, WIN_TOP, 12.06, 'south', false);
  addWindowPane(10.31, 0.46, 11.98, 10.42, WIN_TOP, 12.09, 'south', true);
  addWall(10.27, 10.25, 10.43, 12.10, 'east', WIN_TOP, WALL_FULL_H);
  addWall(7.50, 11.94, 10.43, 12.10, 'south', WIN_TOP, WALL_FULL_H);
  addWall(6.68, 11.94, 7.50, 12.10, 'south');

  // 2.5 West exterior wall (Dining 2.11m coffee bar wall + Entry + Bedroom D 3.68m wall)
  addWall(1.13, 3.28, 2.95, 3.44, 'west');
  addWall(2.80, 3.44, 2.96, 5.65, 'west');
  addWall(1.13, 5.45, 2.96, 5.61, 'west');
  addWall(1.13, 5.55, 1.29, 5.76, 'west');
  addWall(1.15, 5.76, 1.27, 6.82, 'west', 0, DOOR_H, mats.walnut); // Entry main door
  addWall(1.13, 5.76, 1.29, 6.82, 'west', DOOR_H, WALL_FULL_H);
  addWall(1.13, 6.82, 1.29, 7.08, 'west');
  addWall(1.13, 6.96, 2.85, 7.10, 'west');
  addWall(0, 7.46, 1.29, 7.62, 'west');
  addWall(1.13, 7.04, 1.29, 7.62, 'west');
  addWall(0, 7.58, EXT_T, 13.22, 'west');

  // 2.6 6.68m South Balcony panoramic glass wall + sheer curtains
  addWall(0.16, 13.06, 6.68, 13.22, 'south', 0, 0.34);
  var winSpan = [0.16, 1.55, 3.40, 5.20, 6.68];
  for (var wi = 0; wi < winSpan.length - 1; wi++) {
    addWindowPane(winSpan[wi] + 0.03, 0.34, 13.11, winSpan[wi + 1] - 0.03, BAL_WIN_TOP, 13.17, 'south', false);
    addWindowPane(winSpan[wi], 0.34, 13.08, winSpan[wi] + 0.045, BAL_WIN_TOP + 0.01, 13.20, 'south', true);
  }
  addWindowPane(6.635, 0.34, 13.08, 6.68, BAL_WIN_TOP + 0.01, 13.20, 'south', true);
  addWindowPane(0.16, BAL_WIN_TOP - 0.02, 13.08, 6.68, BAL_WIN_TOP + 0.03, 13.20, 'south', true);
  addWall(0.16, 13.06, 6.68, 13.22, 'south', BAL_WIN_TOP + 0.03, WALL_FULL_H);
  addWall(6.56, 11.57, 6.72, 13.22, 'south');
  // Balcony sheer curtains
  addWindowPane(0.94, 0.04, 12.96, 1.48, BAL_WIN_TOP - 0.04, 13.03, 'south', false).material = mats.sheer;
  addWindowPane(4.86, 0.04, 12.96, 5.30, BAL_WIN_TOP - 0.04, 13.03, 'south', false).material = mats.sheer;

  // 2.7 Interior Partitions (with open doorways so Walk mode glides straight into every room!)
  addWall(2.95, 3.32, 3.14, 3.44, 'interior');
  addWall(3.96, 3.32, 4.07, 3.44, 'interior');
  addWall(3.12, 3.32, 3.98, 3.44, 'interior', DOOR_H, WALL_FULL_H);
  addBox(wallsGroup, 3.12, 0, 3.31, 3.17, DOOR_H, 3.45, mats.walnut);
  addBox(wallsGroup, 3.93, 0, 3.31, 3.98, DOOR_H, 3.45, mats.walnut);
  addWall(4.07, 0.16, 4.19, 3.44, 'interior'); // Bedroom A / Kitchen
  addWall(6.62, 0.84, 6.74, 3.44, 'interior'); // Kitchen / Public Bath
  addWall(5.98, 3.36, 6.68, 3.48, 'interior'); // Kitchen south stub
  // Kitchen 极窄黑框三联动玻璃移门 (open-stacked east panels)
  var kDoorTop = 2.38;
  addWall(4.19, 3.36, 5.98, 3.48, 'interior', kDoorTop, WALL_FULL_H);
  addBox(wallsGroup, 4.19, kDoorTop - 0.04, 3.36, 5.98, kDoorTop, 3.48, mats.frameBlack);
  addBox(wallsGroup, 4.19, 0.01, 3.37, 4.23, kDoorTop, 3.47, mats.frameBlack);
  addBox(wallsGroup, 5.94, 0.01, 3.37, 5.98, kDoorTop, 3.47, mats.frameBlack);
  var kPanels = [
    { x0: 5.38, x1: 5.95, z: 3.38 },
    { x0: 5.20, x1: 5.77, z: 3.415 },
    { x0: 5.00, x1: 5.57, z: 3.45 },
  ];
  for (var ksi = 0; ksi < kPanels.length; ksi++) {
    var kp = kPanels[ksi];
    addBox(wallsGroup, kp.x0, 0.03, kp.z, kp.x1, kDoorTop - 0.04, kp.z + 0.018, mats.glass, { castShadow: false });
    addBox(wallsGroup, kp.x0, 0.02, kp.z - 0.004, kp.x0 + 0.024, kDoorTop - 0.04, kp.z + 0.022, mats.frameBlack);
    addBox(wallsGroup, kp.x1 - 0.024, 0.02, kp.z - 0.004, kp.x1, kDoorTop - 0.04, kp.z + 0.022, mats.frameBlack);
  }

  // Public Bath / Bedroom B partition + SW doorway (z=3.60..4.44 open!)
  addWall(8.37, 0.84, 8.49, 3.60, 'interior');
  addWall(8.37, 4.46, 8.49, 5.13, 'interior');
  addWall(8.36, 3.58, 8.50, 4.48, 'interior', DOOR_H, WALL_FULL_H);
  addBox(wallsGroup, 8.36, 0, 3.58, 8.50, DOOR_H, 3.63, mats.walnut);
  addBox(wallsGroup, 8.36, 0, 4.43, 8.50, DOOR_H, 4.48, mats.walnut);
  // Public bath dry-wet frosted glass screen
  addBox(wallsGroup, 6.74, 0.02, 2.48, 7.56, 2.36, 2.54, mats.frostedGlass, { castShadow: false });
  addBox(wallsGroup, 7.54, 0.02, 2.47, 7.59, 2.36, 2.55, mats.frameBlack);

  // Master Bath north wall + Master Bath / Master Suite wall with open door (x=7.36..8.16)
  addWall(6.68, 5.07, 10.43, 5.19, 'interior');
  addWall(6.74, 6.92, 7.36, 7.04, 'interior');
  addWall(8.18, 6.92, 10.27, 7.04, 'interior');
  addWall(7.34, 6.91, 8.20, 7.05, 'interior', DOOR_H, WALL_FULL_H);
  addBox(wallsGroup, 7.34, 0, 6.91, 7.40, DOOR_H, 7.05, mats.walnut);
  addBox(wallsGroup, 8.14, 0, 6.91, 8.20, DOOR_H, 7.05, mats.walnut);

  // Master Suite west wall (living TV backing wall) with open doorway (z=7.12..7.88) for Walk traversal
  addWall(6.62, 5.13, 6.74, 7.12, 'interior');
  addWall(6.62, 7.90, 6.74, 11.96, 'interior');
  addWall(6.62, 7.12, 6.74, 7.90, 'interior', DOOR_H, WALL_FULL_H);
  addBox(wallsGroup, 6.63, 0, 7.10, 6.73, DOOR_H, 7.14, mats.walnut);
  addBox(wallsGroup, 6.63, 0, 7.88, 6.73, DOOR_H, 7.92, mats.walnut);

  // =========================================================================
  // 3) Complete Ceiling + 3500K Cove Loop + Sculptural Island Pendants (Interior & Walk)
  // =========================================================================
  for (var cfi = 0; cfi < FLOOR_ZONES.length; cfi++) {
    var cf = FLOOR_ZONES[cfi];
    var cw = cf.x1 - cf.x0;
    var cd = cf.z1 - cf.z0;
    var cMesh = new THREE.Mesh(new THREE.PlaneGeometry(cw + 0.12, cd + 0.12), mats.ceiling);
    cMesh.rotation.x = Math.PI * 0.5;
    cMesh.position.set((cf.x0 + cf.x1) * 0.5, WALL_FULL_H, (cf.z0 + cf.z1) * 0.5);
    cMesh.receiveShadow = true;
    ceilingGroup.add(cMesh);
  }

  // Minimalist double-eyebrow tray ceiling drop + 3500K 回字形隐藏灯带 around 63㎡ Great Hall
  addBox(ceilingGroup, 0.20, WALL_FULL_H - 0.14, 7.62, 6.58, WALL_FULL_H, 7.86, mats.ceiling, { castShadow: false });
  addBox(ceilingGroup, 0.20, WALL_FULL_H - 0.14, 11.36, 6.58, WALL_FULL_H, 11.60, mats.ceiling, { castShadow: false });
  addBox(ceilingGroup, 6.32, WALL_FULL_H - 0.14, 7.86, 6.58, WALL_FULL_H, 11.36, mats.ceiling, { castShadow: false });
  addBox(ceilingGroup, 0.20, WALL_FULL_H - 0.14, 7.86, 0.46, WALL_FULL_H, 11.36, mats.ceiling, { castShadow: false });
  // Glowing 3500K recessed cove strips
  addBox(ceilingGroup, 0.46, WALL_FULL_H - 0.11, 7.85, 6.32, WALL_FULL_H - 0.08, 7.91, mats.ledWarm, { castShadow: false });
  addBox(ceilingGroup, 0.46, WALL_FULL_H - 0.11, 11.31, 6.32, WALL_FULL_H - 0.08, 11.37, mats.ledWarm, { castShadow: false });
  addBox(ceilingGroup, 6.27, WALL_FULL_H - 0.11, 7.88, 6.33, WALL_FULL_H - 0.08, 11.34, mats.ledWarm, { castShadow: false });
  addBox(ceilingGroup, 0.45, WALL_FULL_H - 0.11, 7.88, 0.51, WALL_FULL_H - 0.08, 11.34, mats.ledWarm, { castShadow: false });
  // Slim linear black AC vent along east tray edge
  addBox(ceilingGroup, 6.38, WALL_FULL_H - 0.145, 8.60, 6.46, WALL_FULL_H - 0.135, 10.60, mats.frameBlack, { castShadow: false });

  // Two sculptural matte-black & warm-brass conical pendant lamps over the Dining Island (aligned with Garden House frame-3!)
  function addIslandPendant(px, pz) {
    var g = new THREE.Group();
    g.position.set(px, 0, pz);
    // Ceiling canopy + slim suspension rod
    addCyl(g, 0, WALL_FULL_H - 0.015, 0, 0.055, 0.055, 0.03, mats.frameBlack, 14, false);
    addCyl(g, 0, 2.34, 0, 0.008, 0.008, 0.80, mats.frameBlack, 8, false);
    // Brass collar + outer conical shade
    addCyl(g, 0, 1.95, 0, 0.035, 0.048, 0.06, mats.brass, 16, false);
    addCyl(g, 0, 1.85, 0, 0.045, 0.175, 0.16, mats.brass, 22, false);
    // Warm glowing inner diffuser disc & bulb
    addCyl(g, 0, 1.775, 0, 0.155, 0.155, 0.012, mats.bulbWarm, 20, false);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), mats.bulbWarm);
    bulb.position.set(0, 1.80, 0);
    g.add(bulb);
    ceilingGroup.add(g);
  }
  addIslandPendant(5.10, 4.95);
  addIslandPendant(5.10, 5.95);

  // Anti-glare recessed ceiling downlights (minimal matte-black bezel + warm glowing core)
  var downlightCoords = [
    [4.95, 1.85], [5.85, 1.85], [5.35, 2.85], // Kitchen
    [3.95, 4.50], [6.05, 5.20], // Dining perimeter
    [2.05, 6.28], // Entry
    [7.55, 2.95], [7.55, 4.25], // Public bath dry + NE hall
    [9.40, 2.85], [10.45, 3.85], // Bedroom B
    [2.65, 1.65], [2.65, 2.75], // Bedroom A
    [8.20, 6.05], // Master bath
    [8.60, 7.95], [9.65, 8.20], // Master dressing/vanity
    [8.30, 10.30], // Master sleep
  ];
  for (var dli = 0; dli < downlightCoords.length; dli++) {
    var dl = downlightCoords[dli];
    addCyl(ceilingGroup, dl[0], WALL_FULL_H - 0.008, dl[1], 0.058, 0.058, 0.016, mats.frameBlack, 14, false);
    addCyl(ceilingGroup, dl[0], WALL_FULL_H - 0.012, dl[1], 0.040, 0.040, 0.012, mats.bulbWarm, 14, false);
  }

  // =========================================================================
  // 4) Optional Hidden-Track Glass Sliding Door (Bedroom D <-> Living Room)
  // =========================================================================
  var slideDoorPanels = [];
  addBox(glassDoorGroup, 2.94, 2.62, 7.58, 3.01, 2.67, 11.55, mats.frameBlack);
  for (var sdi = 0; sdi < 3; sdi++) {
    var pGroup = new THREE.Group();
    var pW = 1.32;
    addBox(pGroup, 0, 0.03, 0, 0.024, 2.60, pW, mats.glass, { castShadow: false });
    addBox(pGroup, -0.004, 0.02, 0, 0.028, 2.61, 0.032, mats.frameBlack);
    addBox(pGroup, -0.004, 0.02, pW - 0.032, 0.028, 2.61, pW, mats.frameBlack);
    addBox(pGroup, -0.004, 2.58, 0, 0.028, 2.61, pW, mats.frameBlack);
    addBox(pGroup, -0.004, 0.01, 0, 0.028, 0.04, pW, mats.frameBlack);
    pGroup.position.set(2.91 + sdi * 0.032, 0, 7.62 + sdi * 1.29);
    glassDoorGroup.add(pGroup);
    slideDoorPanels.push({ group: pGroup, openZ: 7.62 + sdi * 0.03, closedZ: 7.62 + sdi * 1.29 });
  }
  glassDoorGroup.visible = false;

  // =========================================================================
  // 5) High-Craft Furniture & Decor Across All 10 Finalized Spaces
  // =========================================================================

  // --- 5.1 63㎡ 南向大横厅（东墙大电视 + 意式低背模块沙发 + 沙发背 2.5m 深胡桃木电竞桌 + 西墙 3.68m 通顶柜） ---
  // East TV wall feature (matte cream + vertical fluted walnut + floating matte-black console + 3500K under-glow + 85" TV)
  addBox(furnitureGroup, 6.55, 0.02, 8.05, 6.62, 2.66, 11.15, mats.creamCab);
  addBox(furnitureGroup, 6.48, 0.02, 8.08, 6.56, 2.66, 8.85, mats.walnutFluted);
  addBox(furnitureGroup, 6.48, 0.02, 10.45, 6.56, 2.66, 11.12, mats.walnutFluted);
  addBox(furnitureGroup, 6.10, 0.16, 8.15, 6.53, 0.38, 11.05, mats.darkMetal);
  addBox(furnitureGroup, 6.16, 0.13, 8.20, 6.50, 0.16, 11.00, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 6.43, 0.64, 8.68, 6.52, 1.66, 10.56, mats.frameBlack);
  addBox(furnitureGroup, 6.422, 0.67, 8.71, 6.435, 1.63, 10.53, mats.screenDark, { castShadow: false });

  // Woven living area rug
  addBox(furnitureGroup, 3.25, 0.008, 8.00, 5.85, 0.026, 11.05, mats.rug, { castShadow: false });

  // Italian minimalist modular sofa (facing east, 3 seat cushions, angled bolsters, throw pillows)
  addBox(furnitureGroup, 3.04, 0.04, 8.18, 4.06, 0.24, 10.82, mats.walnutDark); // recessed plinth
  addBox(furnitureGroup, 3.04, 0.24, 8.20, 4.06, 0.43, 9.04, mats.sofaMain);
  addBox(furnitureGroup, 3.04, 0.24, 9.06, 4.06, 0.43, 9.94, mats.sofaMain);
  addBox(furnitureGroup, 3.04, 0.24, 9.96, 4.06, 0.43, 10.80, mats.sofaMain);
  addBox(furnitureGroup, 3.02, 0.24, 8.18, 3.30, 0.78, 10.82, mats.sofaBack); // low backrest
  addBox(furnitureGroup, 3.04, 0.42, 8.18, 4.02, 0.62, 8.40, mats.sofaBack); // north arm
  addBox(furnitureGroup, 3.04, 0.42, 10.60, 4.02, 0.62, 10.82, mats.sofaBack); // south arm
  // Back cushions + terracotta & sage accent throw pillows
  addBox(furnitureGroup, 3.28, 0.43, 8.44, 3.48, 0.74, 9.10, mats.pillowCream);
  addBox(furnitureGroup, 3.28, 0.43, 9.16, 3.48, 0.74, 9.84, mats.pillowCream);
  addBox(furnitureGroup, 3.28, 0.43, 9.90, 3.48, 0.74, 10.56, mats.pillowCream);
  addBox(furnitureGroup, 3.44, 0.43, 8.48, 3.64, 0.70, 8.86, mats.pillowTerra, { rotY: 0.28, pivX: 3.54, pivZ: 8.67 });
  addBox(furnitureGroup, 3.44, 0.43, 10.14, 3.64, 0.70, 10.52, mats.pillowSage, { rotY: -0.25, pivX: 3.54, pivZ: 10.33 });

  // Dual-tier sculptural round stone & walnut coffee tables + ceramic vase & art books
  addCyl(furnitureGroup, 5.06, 0.17, 9.42, 0.44, 0.44, 0.05, mats.stoneTable, 28, true);
  addCyl(furnitureGroup, 5.06, 0.09, 9.42, 0.22, 0.25, 0.16, mats.walnutDark, 22, true);
  addCyl(furnitureGroup, 4.80, 0.23, 9.96, 0.26, 0.26, 0.04, mats.walnut, 24, true);
  addCyl(furnitureGroup, 4.80, 0.11, 9.96, 0.10, 0.12, 0.22, mats.frameBlack, 16, true);
  // Vase + art book on coffee table
  addCyl(furnitureGroup, 5.14, 0.29, 9.34, 0.042, 0.068, 0.18, mats.ceramic, 16, true);
  addBox(furnitureGroup, 4.84, 0.195, 9.38, 5.06, 0.225, 9.56, mats.pillowTerra);
  addBox(furnitureGroup, 4.86, 0.225, 9.40, 5.04, 0.245, 9.54, mats.creamCab);

  // Behind-sofa 2.5m Walnut Dual-Monitor Gaming Desk + 2 Ergonomic Chairs
  addBox(furnitureGroup, 2.16, 0.69, 8.24, 3.00, 0.75, 10.76, mats.walnut);
  addBox(furnitureGroup, 2.22, 0.02, 8.30, 2.94, 0.69, 8.38, mats.walnutDark);
  addBox(furnitureGroup, 2.22, 0.02, 10.62, 2.94, 0.69, 10.70, mats.walnutDark);
  addBox(furnitureGroup, 2.84, 0.44, 8.38, 2.96, 0.69, 10.62, mats.walnutDark); // cable modesty panel
  // Dual monitors + slim stands + keyboards + desk lamp
  addBox(furnitureGroup, 2.78, 0.87, 8.58, 2.83, 1.25, 9.24, mats.frameBlack);
  addBox(furnitureGroup, 2.774, 0.89, 8.61, 2.784, 1.23, 9.21, mats.screenDark, { castShadow: false });
  addBox(furnitureGroup, 2.78, 0.87, 9.72, 2.83, 1.25, 10.38, mats.frameBlack);
  addBox(furnitureGroup, 2.774, 0.89, 9.75, 2.784, 1.23, 10.35, mats.screenDark, { castShadow: false });
  addBox(furnitureGroup, 2.76, 0.75, 8.88, 2.84, 0.92, 8.94, mats.frameBlack);
  addBox(furnitureGroup, 2.76, 0.75, 10.02, 2.84, 0.92, 10.08, mats.frameBlack);
  addBox(furnitureGroup, 2.40, 0.75, 8.70, 2.54, 0.77, 9.10, mats.darkMetal);
  addBox(furnitureGroup, 2.40, 0.75, 9.84, 2.54, 0.77, 10.24, mats.darkMetal);
  // Warm minimalist desk lamp between monitors
  addCyl(furnitureGroup, 2.66, 0.77, 9.48, 0.065, 0.075, 0.03, mats.frameBlack, 14, false);
  addCyl(furnitureGroup, 2.66, 0.96, 9.48, 0.012, 0.012, 0.36, mats.brass, 10, false);
  addCyl(furnitureGroup, 2.66, 1.14, 9.48, 0.11, 0.13, 0.10, mats.lampShade, 16, false);
  // 2 Ergonomic chairs
  function addErgoChair(cx, cz, facingAngle) {
    var cg = new THREE.Group();
    cg.position.set(cx, 0.01, cz);
    cg.rotation.y = facingAngle;
    addCyl(cg, 0, 0.05, 0, 0.24, 0.24, 0.03, mats.darkMetal, 10, false);
    addCyl(cg, 0, 0.24, 0, 0.026, 0.03, 0.36, mats.chrome, 10, false);
    addBox(cg, -0.22, 0.42, -0.21, 0.22, 0.48, 0.21, mats.darkMetal);
    addBox(cg, -0.20, 0.48, -0.24, 0.20, 0.98, -0.17, mats.frameBlack);
    furnitureGroup.add(cg);
  }
  addErgoChair(1.74, 8.91, Math.PI * 0.5);
  addErgoChair(1.74, 10.03, Math.PI * 0.5);

  // West wall 3.68m full-height storage + warm-lit walnut display niche
  addBox(furnitureGroup, 0.18, 0.02, 7.68, 0.70, 0.08, 11.36, mats.walnutDark);
  addBox(furnitureGroup, 0.18, 0.08, 7.68, 0.70, 2.64, 8.86, mats.creamCab);
  addBox(furnitureGroup, 0.18, 0.08, 8.86, 0.70, 0.74, 10.20, mats.walnut);
  addBox(furnitureGroup, 0.18, 0.74, 8.86, 0.26, 2.02, 10.20, mats.walnutFluted);
  addBox(furnitureGroup, 0.26, 1.14, 8.86, 0.68, 1.18, 10.20, mats.walnut);
  addBox(furnitureGroup, 0.26, 1.56, 8.86, 0.68, 1.60, 10.20, mats.walnut);
  addBox(furnitureGroup, 0.26, 1.98, 8.90, 0.66, 2.01, 10.16, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 0.26, 1.11, 8.90, 0.66, 1.14, 10.16, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 0.18, 2.02, 8.86, 0.70, 2.64, 10.20, mats.creamCab);
  addBox(furnitureGroup, 0.18, 0.08, 10.20, 0.70, 2.64, 11.36, mats.creamCab);
  addBox(furnitureGroup, 0.18, 2.64, 7.68, 0.70, 2.68, 11.36, mats.walnut);

  // Lush architectural potted plants (Living NE corner, Balcony west edge, Dining corner)
  addPottedPlant(furnitureGroup, 5.96, 7.68, 1.25);
  addPottedPlant(furnitureGroup, 1.16, 11.18, 1.05);
  addPottedPlant(furnitureGroup, 3.85, 7.72, 0.82);

  // --- 5.2 餐厨方案 A（西墙咖啡水吧柜 + 居中餐岛一体：深胡桃木竖向格栅 + 岩板瀑布台面 + 托盘咖啡杯 + 水果碗） ---
  // West wall 2.11m Coffee Water Bar
  addBox(furnitureGroup, 2.97, 0.02, 3.48, 3.44, 0.09, 5.52, mats.walnutDark);
  addBox(furnitureGroup, 2.97, 0.09, 3.48, 3.50, 0.82, 5.52, mats.walnutFluted);
  addBox(furnitureGroup, 2.97, 0.82, 3.48, 3.52, 0.86, 5.52, mats.marbleTop);
  addBox(furnitureGroup, 2.97, 0.86, 3.48, 3.04, 1.48, 5.52, mats.walnutFluted);
  addBox(furnitureGroup, 3.04, 0.98, 3.62, 3.08, 1.04, 4.92, mats.frameBlack); // 4㎡ track socket
  addBox(furnitureGroup, 3.04, 1.44, 3.52, 3.46, 1.47, 5.48, mats.ledWarm, { castShadow: false }); // 3500K bar strip
  // Espresso machine + grinder + 28cm mini cup sink + gooseneck faucet
  addBox(furnitureGroup, 3.08, 0.86, 3.70, 3.44, 1.24, 4.10, mats.frameBlack);
  addBox(furnitureGroup, 3.42, 0.94, 3.80, 3.49, 1.12, 4.00, mats.chrome);
  addBox(furnitureGroup, 3.12, 0.86, 4.24, 3.36, 1.18, 4.46, mats.darkMetal);
  addBox(furnitureGroup, 3.10, 0.85, 4.74, 3.42, 0.885, 5.08, mats.chrome);
  addCyl(furnitureGroup, 3.07, 1.00, 4.91, 0.012, 0.014, 0.24, mats.frameBlack, 10, true);
  // Upper cabinets (full height, hidden in low cutaway if needed via upperOnlyMeshes? No, wall-mounted at y=1.48 looks great!)
  var barUpper = addBox(furnitureGroup, 2.97, 1.48, 3.48, 3.48, 2.66, 5.52, mats.creamCab);
  upperOnlyMeshes.push(barUpper);

  // Center Island (0.85m x 0.85m, fluted dark walnut front/sides + veined marble waterfall top) + 1.45m Walnut Dining Table
  addBox(furnitureGroup, 4.72, 0.02, 4.56, 5.49, 0.08, 5.35, mats.walnutDark);
  addBox(furnitureGroup, 4.68, 0.08, 4.52, 5.53, 0.82, 5.37, mats.walnutFluted);
  // Waterfall marble top & side edge
  addBox(furnitureGroup, 4.65, 0.82, 4.49, 5.56, 0.875, 5.40, mats.marbleTop);
  addBox(furnitureGroup, 4.65, 0.04, 4.49, 4.70, 0.82, 5.40, mats.marbleTop);
  addBox(furnitureGroup, 4.84, 0.24, 4.495, 5.37, 0.72, 4.54, mats.frameBlack); // built-in oven door
  // Wooden serving tray + 2 ceramic coffee mugs + fruit bowl on island (directly inspired by Garden House frame-3!)
  addBox(furnitureGroup, 4.82, 0.875, 4.96, 5.26, 0.90, 5.28, mats.walnut);
  addCyl(furnitureGroup, 4.96, 0.94, 5.12, 0.036, 0.032, 0.08, mats.ceramic, 14, true);
  addCyl(furnitureGroup, 5.12, 0.94, 5.10, 0.036, 0.032, 0.08, mats.ceramic, 14, true);
  // Fruit bowl with apples/oranges
  addCyl(furnitureGroup, 5.08, 0.91, 4.72, 0.14, 0.08, 0.07, mats.walnutDark, 18, true);
  var fruitColors = ['#D98B32', '#C94B38', '#98AD46', '#E5B83E', '#D06238'];
  var fruitOffsets = [[0, 0], [0.055, 0.03], [-0.055, 0.02], [0.02, -0.055], [-0.03, -0.04]];
  for (var fri = 0; fri < fruitColors.length; fri++) {
    var fSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 10),
      new THREE.MeshStandardMaterial({ color: fruitColors[fri], roughness: 0.45 }),
    );
    fSphere.position.set(5.08 + fruitOffsets[fri][0], 0.955, 4.72 + fruitOffsets[fri][1]);
    fSphere.castShadow = true;
    furnitureGroup.add(fSphere);
  }

  // 1.45m Solid Walnut Dining Table + 4 Sculpted Dining Chairs + placemats
  addBox(furnitureGroup, 4.68, 0.70, 5.37, 5.53, 0.755, 6.82, mats.walnut);
  addBox(furnitureGroup, 4.82, 0.02, 6.56, 5.39, 0.70, 6.70, mats.walnutDark);
  var dChairsZ = [5.56, 6.22];
  for (var dci = 0; dci < dChairsZ.length; dci++) {
    var czC = dChairsZ[dci];
    // West chair
    addBox(furnitureGroup, 4.24, 0.42, czC, 4.64, 0.47, czC + 0.42, mats.sofaMain);
    addBox(furnitureGroup, 4.22, 0.47, czC + 0.02, 4.29, 0.82, czC + 0.40, mats.walnut);
    addBox(furnitureGroup, 4.26, 0.02, czC + 0.03, 4.30, 0.42, czC + 0.07, mats.walnutDark);
    addBox(furnitureGroup, 4.26, 0.02, czC + 0.35, 4.30, 0.42, czC + 0.39, mats.walnutDark);
    addBox(furnitureGroup, 4.58, 0.02, czC + 0.03, 4.62, 0.42, czC + 0.07, mats.walnutDark);
    addBox(furnitureGroup, 4.58, 0.02, czC + 0.35, 4.62, 0.42, czC + 0.39, mats.walnutDark);
    // East chair
    addBox(furnitureGroup, 5.57, 0.42, czC, 5.97, 0.47, czC + 0.42, mats.sofaMain);
    addBox(furnitureGroup, 5.92, 0.47, czC + 0.02, 5.99, 0.82, czC + 0.40, mats.walnut);
    addBox(furnitureGroup, 5.59, 0.02, czC + 0.03, 5.63, 0.42, czC + 0.07, mats.walnutDark);
    addBox(furnitureGroup, 5.59, 0.02, czC + 0.35, 5.63, 0.42, czC + 0.39, mats.walnutDark);
    addBox(furnitureGroup, 5.91, 0.02, czC + 0.03, 5.95, 0.42, czC + 0.07, mats.walnutDark);
    addBox(furnitureGroup, 5.91, 0.02, czC + 0.35, 5.95, 0.42, czC + 0.39, mats.walnutDark);
    // Ceramic plates on dining table
    addCyl(furnitureGroup, 4.90, 0.765, czC + 0.21, 0.11, 0.09, 0.015, mats.ceramic, 16, false);
    addCyl(furnitureGroup, 5.31, 0.765, czC + 0.21, 0.11, 0.09, 0.015, mats.ceramic, 16, false);
  }

  // --- 5.3 中厨 6.8㎡：高低台厨房（93–95 / 84–85cm）+ 大单槽抽拉龙头 + 双灶 + 7 字型烟机 + 冰箱 ---
  addBox(furnitureGroup, 4.21, 0.02, 0.90, 6.56, 0.10, 1.43, mats.walnutDark);
  addBox(furnitureGroup, 4.21, 0.10, 0.90, 6.58, 0.90, 1.52, mats.creamCab);
  addBox(furnitureGroup, 4.21, 0.90, 0.90, 6.59, 0.945, 1.53, mats.marbleTop); // 94cm high prep/wash
  addBox(furnitureGroup, 4.96, 0.935, 0.98, 5.70, 0.955, 1.44, mats.chrome); // large single sink
  addCyl(furnitureGroup, 5.33, 1.10, 0.95, 0.014, 0.016, 0.30, mats.frameBlack, 10, true);
  addBox(furnitureGroup, 5.31, 1.23, 0.95, 5.35, 1.26, 1.14, mats.frameBlack);
  // West low wok zone (84.5cm)
  addBox(furnitureGroup, 4.21, 0.02, 1.53, 4.75, 0.10, 3.16, mats.walnutDark);
  addBox(furnitureGroup, 4.21, 0.10, 1.53, 4.84, 0.805, 3.18, mats.creamCab);
  addBox(furnitureGroup, 4.21, 0.805, 1.53, 4.85, 0.845, 3.19, mats.marbleTop);
  addBox(furnitureGroup, 4.30, 0.845, 2.00, 4.74, 0.87, 2.74, mats.frameBlack); // dual hob
  addCyl(furnitureGroup, 4.52, 0.88, 2.21, 0.095, 0.095, 0.02, mats.darkMetal, 16, false);
  addCyl(furnitureGroup, 4.52, 0.88, 2.55, 0.095, 0.095, 0.02, mats.darkMetal, 16, false);
  // Upper cabinets + 7-shaped hood + under-cabinet LED strip
  var kUpper1 = addBox(furnitureGroup, 4.21, 1.63, 1.52, 4.55, 2.68, 1.94, mats.creamCab);
  var kUpper2 = addBox(furnitureGroup, 4.21, 1.63, 2.80, 4.55, 2.68, 3.18, mats.creamCab);
  var kLed = addBox(furnitureGroup, 4.21, 1.61, 1.54, 4.52, 1.63, 1.92, mats.ledWarm, { castShadow: false });
  var kHood1 = addBox(furnitureGroup, 4.21, 1.56, 1.96, 4.42, 2.24, 2.78, mats.frameBlack);
  var kHood2 = addBox(furnitureGroup, 4.21, 2.18, 1.96, 4.64, 2.30, 2.78, mats.frameBlack);
  var kHood3 = addBox(furnitureGroup, 4.21, 2.30, 2.22, 4.48, 2.68, 2.54, mats.darkMetal);
  upperOnlyMeshes.push(kUpper1, kUpper2, kLed, kHood1, kHood2, kHood3);
  // Built-in fridge
  addBox(furnitureGroup, 5.96, 0.02, 2.32, 6.58, 2.15, 3.22, mats.stoneTable);

  // --- 5.4 封后南阳台三段式（西端家政区 + 中偏西跑步机 + 东端极简玻璃猫房） ---
  // West utility (stacked washer/dryer + sink + floating base with robot vacuum dock)
  addBox(furnitureGroup, 0.18, 0.02, 11.60, 0.84, 2.22, 12.28, mats.creamCab);
  addCyl(furnitureGroup, 0.85, 0.38, 11.94, 0.18, 0.18, 0.03, mats.frameBlack, 20, false).rotation.z = Math.PI * 0.5;
  addCyl(furnitureGroup, 0.85, 1.02, 11.94, 0.18, 0.18, 0.03, mats.frameBlack, 20, false).rotation.z = Math.PI * 0.5;
  addBox(furnitureGroup, 0.18, 0.24, 12.28, 0.82, 0.80, 12.92, mats.creamCab);
  addBox(furnitureGroup, 0.18, 0.80, 12.28, 0.84, 0.86, 12.92, mats.marbleTop);
  addBox(furnitureGroup, 0.28, 0.85, 12.38, 0.74, 0.885, 12.82, mats.chrome);
  addBox(furnitureGroup, 0.28, 0.02, 12.42, 0.76, 0.21, 12.80, mats.darkMetal); // robot dock
  addCyl(furnitureGroup, 0.78, 0.06, 12.61, 0.16, 0.16, 0.09, mats.frameBlack, 18, true); // robot vacuum

  // Middle-west matte-black treadmill angled 15° toward TV
  var tmPivotX = 2.70, tmPivotZ = 12.36, tmRot = -0.26;
  addBox(furnitureGroup, 1.80, 0.01, 11.90, 3.60, 0.035, 12.82, mats.darkMetal, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
  addBox(furnitureGroup, 1.92, 0.035, 12.02, 3.48, 0.21, 12.70, mats.frameBlack, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
  addBox(furnitureGroup, 3.24, 0.21, 12.06, 3.34, 1.15, 12.15, mats.frameBlack, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
  addBox(furnitureGroup, 3.24, 0.21, 12.57, 3.34, 1.15, 12.66, mats.frameBlack, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
  addBox(furnitureGroup, 3.16, 1.04, 12.04, 3.48, 1.24, 12.68, mats.darkMetal, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });

  // East glass cat room (1.20m x 1.65m)
  var catH = 2.30;
  addBox(furnitureGroup, 6.46, 0.02, 11.56, 6.56, catH, 13.04, mats.walnutFluted);
  addBox(furnitureGroup, 6.36, catH - 0.07, 11.60, 6.46, catH - 0.03, 13.00, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 5.92, 0.02, 11.66, 6.42, 0.56, 12.14, mats.ceramic);
  addBox(furnitureGroup, 6.12, 0.46, 12.56, 6.46, 0.51, 12.92, mats.walnut);
  addBox(furnitureGroup, 6.12, 0.92, 12.12, 6.46, 0.97, 12.54, mats.walnut);
  addBox(furnitureGroup, 6.10, 1.44, 11.68, 6.46, 1.82, 12.08, mats.walnut);
  addBox(furnitureGroup, 5.36, 0.02, 11.55, 6.56, 0.05, 11.60, mats.frameBlack);
  addBox(furnitureGroup, 5.36, catH - 0.04, 11.55, 6.56, catH, 11.60, mats.frameBlack);
  addBox(furnitureGroup, 5.36, 0.05, 11.56, 6.56, catH - 0.04, 11.59, mats.glass, { castShadow: false });
  addBox(furnitureGroup, 5.36, 0.02, 11.55, 5.41, catH, 11.60, mats.frameBlack);
  addBox(furnitureGroup, 5.36, 0.02, 12.22, 5.41, catH, 12.26, mats.frameBlack);
  addBox(furnitureGroup, 5.37, 0.05, 11.60, 5.40, catH - 0.04, 13.04, mats.glass, { castShadow: false });

  // --- 5.5 独立玄关家具 ---
  addBox(furnitureGroup, 1.48, 0.16, 5.62, 2.74, 2.58, 6.04, mats.creamCab);
  addBox(furnitureGroup, 1.52, 0.13, 5.66, 2.70, 0.16, 6.00, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 1.56, 0.02, 6.62, 2.52, 0.45, 6.94, mats.walnut);

  // --- 5.6 卧室 B 主方案 B2（北窗主升降桌 1.65–1.75m + 西墙副升降桌 + 双层隔板 + 东北窄高书架柜 + 南墙通顶换季衣柜 + 东南 1.5m 折叠沙发床） ---
  addBox(furnitureGroup, 9.25, 0.02, 2.22, 9.32, 0.72, 2.30, mats.darkMetal);
  addBox(furnitureGroup, 10.58, 0.02, 2.22, 10.65, 0.72, 2.30, mats.darkMetal);
  addBox(furnitureGroup, 9.15, 0.72, 1.91, 10.75, 0.76, 2.62, mats.creamCab); // 北窗主升降桌（1.65–1.75m）
  addBox(furnitureGroup, 9.52, 0.76, 2.24, 10.36, 0.775, 2.54, mats.walnut);
  addBox(furnitureGroup, 9.50, 0.87, 2.02, 10.38, 1.24, 2.07, mats.frameBlack);
  addBox(furnitureGroup, 9.53, 0.89, 2.07, 10.35, 1.22, 2.08, mats.screenDark, { castShadow: false });
  addBox(furnitureGroup, 9.24, 0.76, 1.98, 9.38, 0.98, 2.12, mats.walnutDark);
  addBox(furnitureGroup, 10.50, 0.76, 1.98, 10.64, 0.98, 2.12, mats.walnutDark);
  addErgoChair(10.17, 2.86, Math.PI);

  // 西墙副升降桌 + 双层隔板
  addBox(furnitureGroup, 8.79, 0.02, 2.04, 8.87, 0.72, 2.11, mats.darkMetal);
  addBox(furnitureGroup, 8.79, 0.02, 3.14, 8.87, 0.72, 3.21, mats.darkMetal);
  addBox(furnitureGroup, 8.51, 0.72, 1.91, 9.15, 0.76, 3.32, mats.creamCab);
  addBox(furnitureGroup, 8.56, 0.76, 1.97, 8.78, 1.15, 2.34, mats.frameBlack);
  addBox(furnitureGroup, 8.56, 0.87, 2.58, 8.61, 1.22, 3.12, mats.frameBlack);
  addBox(furnitureGroup, 8.61, 0.89, 2.61, 8.62, 1.20, 3.09, mats.screenDark, { castShadow: false });
  addErgoChair(9.30, 2.96, -Math.PI * 0.5);
  addBox(furnitureGroup, 8.50, 1.48, 2.02, 8.74, 1.52, 3.24, mats.walnut);
  addBox(furnitureGroup, 8.50, 1.88, 2.02, 8.74, 1.92, 3.24, mats.creamCab);

  // 东北窄高书架柜
  addBox(furnitureGroup, 10.77, 0.02, 1.90, 11.38, 0.66, 2.25, mats.creamCab);
  addBox(furnitureGroup, 10.77, 0.66, 1.90, 11.38, 1.96, 1.95, mats.walnut);
  addBox(furnitureGroup, 10.77, 0.66, 1.90, 10.81, 1.96, 2.25, mats.creamCab);
  addBox(furnitureGroup, 11.34, 0.66, 1.90, 11.38, 1.96, 2.25, mats.creamCab);
  addBox(furnitureGroup, 10.77, 1.92, 1.90, 11.38, 1.96, 2.25, mats.creamCab);
  addBox(furnitureGroup, 10.81, 1.02, 1.95, 11.34, 1.05, 2.24, mats.creamCab);
  addBox(furnitureGroup, 10.81, 1.38, 1.95, 11.34, 1.41, 2.24, mats.creamCab);
  addBox(furnitureGroup, 10.81, 1.72, 1.95, 11.34, 1.75, 2.24, mats.creamCab);
  addBox(furnitureGroup, 10.83, 1.69, 1.97, 11.32, 1.72, 2.02, mats.ledWarm, { castShadow: false });

  // 南墙通顶换季衣柜
  addBox(furnitureGroup, 8.51, 0.02, 4.49, 9.69, 0.07, 5.06, mats.walnutDark);
  addBox(furnitureGroup, 8.51, 0.07, 4.49, 9.69, 2.58, 5.06, mats.creamCab);

  // 东南 1.5m 折叠沙发床 + 落地灯
  addBox(furnitureGroup, 10.45, 0.12, 2.92, 11.34, 0.21, 4.46, mats.walnut);
  addBox(furnitureGroup, 10.46, 0.21, 2.92, 11.34, 0.60, 3.00, mats.walnut);
  addBox(furnitureGroup, 10.46, 0.21, 4.38, 11.34, 0.60, 4.46, mats.walnut);
  addBox(furnitureGroup, 10.44, 0.21, 3.00, 11.12, 0.44, 4.38, mats.sofaMain);
  addBox(furnitureGroup, 11.12, 0.21, 3.00, 11.34, 0.84, 4.38, mats.sofaBack);
  addBox(furnitureGroup, 10.94, 0.44, 3.06, 11.10, 0.72, 3.40, mats.pillowSage);
  addBox(furnitureGroup, 10.94, 0.44, 3.96, 11.10, 0.72, 4.30, mats.pillowTerra);
  addCyl(furnitureGroup, 11.06, 0.04, 4.74, 0.13, 0.14, 0.04, mats.darkMetal, 16, true);
  addCyl(furnitureGroup, 11.06, 0.76, 4.74, 0.015, 0.015, 1.40, mats.brass, 10, true);
  addCyl(furnitureGroup, 11.06, 1.52, 4.74, 0.14, 0.18, 0.26, mats.lampShade, 18, false);

  // --- 5.7 卧室 A 力量健身房（深蹲架 + 杠铃片 + 卧推凳 + 哑铃架 + 胡桃木洞洞板 + 整墙镜 + 天猫精灵闺蜜机） ---
  var rx0 = 1.42, rx1 = 2.52, rz0 = 0.42, rz1 = 1.46, rackH = 2.15;
  addBox(furnitureGroup, rx0, 0.02, rz0, rx0 + 0.08, rackH, rz0 + 0.08, mats.frameBlack);
  addBox(furnitureGroup, rx1 - 0.08, 0.02, rz0, rx1, rackH, rz0 + 0.08, mats.frameBlack);
  addBox(furnitureGroup, rx0, 0.02, rz1 - 0.08, rx0 + 0.08, rackH, rz1, mats.frameBlack);
  addBox(furnitureGroup, rx1 - 0.08, 0.02, rz1 - 0.08, rx1, rackH, rz1, mats.frameBlack);
  addBox(furnitureGroup, rx0, rackH - 0.08, rz0, rx1, rackH, rz0 + 0.08, mats.frameBlack);
  addBox(furnitureGroup, rx0, rackH - 0.08, rz1 - 0.08, rx1, rackH, rz1, mats.frameBlack);
  addBox(furnitureGroup, rx0, rackH - 0.08, rz0, rx0 + 0.08, rackH, rz1, mats.frameBlack);
  addBox(furnitureGroup, rx1 - 0.08, rackH - 0.08, rz0, rx1, rackH, rz1, mats.frameBlack);
  // Barbell + weight plates
  var barbell = addCyl(furnitureGroup, (rx0 + rx1) * 0.5, 0.94, rz1 - 0.05, 0.018, 0.018, 1.68, mats.chrome, 12, true);
  barbell.rotation.z = Math.PI * 0.5;
  for (var pSide = -1; pSide <= 1; pSide += 2) {
    var plMesh = addCyl(furnitureGroup, (rx0 + rx1) * 0.5 + pSide * 0.70, 0.94, rz1 - 0.05, 0.19, 0.19, 0.04, mats.frameBlack, 20, true);
    plMesh.rotation.z = Math.PI * 0.5;
  }
  addBox(furnitureGroup, 2.75, 0.04, 1.25, 3.65, 0.44, 1.68, mats.darkMetal); // weight bench
  addBox(furnitureGroup, 1.34, 0.04, 2.02, 1.78, 0.72, 3.12, mats.darkMetal); // dumbbell rack
  addBox(furnitureGroup, 1.30, 0.98, 2.00, 1.35, 1.98, 3.10, mats.walnut); // walnut pegboard
  addBox(furnitureGroup, 4.00, 0.08, 0.65, 4.05, 2.28, 2.65, mats.mirror); // east full-wall mirror
  addBox(furnitureGroup, 4.01, 2.28, 0.65, 4.05, 2.31, 2.65, mats.ledWarm, { castShadow: false });
  // 天猫精灵闺蜜机 (SE corner rolling touch screen)
  var gmX = 3.80, gmZ = 2.94, gmRot = -0.58;
  addCyl(furnitureGroup, gmX, 0.045, gmZ, 0.17, 0.18, 0.05, mats.ceramic, 20, true);
  addCyl(furnitureGroup, gmX, 0.50, gmZ, 0.018, 0.022, 0.88, mats.chrome, 12, true);
  addBox(furnitureGroup, 3.63, 0.90, 2.91, 3.97, 1.44, 2.96, mats.frameBlack, { rotY: gmRot, pivX: gmX, pivZ: gmZ });
  addBox(furnitureGroup, 3.65, 0.93, 2.896, 3.95, 1.41, 2.916, mats.screenDark, { rotY: gmRot, pivX: gmX, pivZ: gmZ, castShadow: false });

  // --- 5.8 主卧方案 B（北段更衣梳妆 + 梳妆台上方通顶吊柜 + 柔性隔断 + 睡眠区零衣柜 · 东墙留白约 1.60m + 极简深胡桃木壁挂隔板 + 西墙上方正投投影仪） ---
  addBox(furnitureGroup, 8.22, 0.02, 7.05, 10.25, 0.07, 7.62, mats.walnutDark);
  addBox(furnitureGroup, 8.22, 0.07, 7.05, 9.42, 2.64, 7.63, mats.creamCab);
  addBox(furnitureGroup, 9.42, 0.07, 7.05, 10.00, 2.12, 7.12, mats.walnutDark); // open secondary-clothes niche
  addBox(furnitureGroup, 9.46, 1.98, 7.12, 9.96, 2.02, 7.56, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 9.54, 0.60, 7.20, 9.71, 1.86, 7.46, mats.creamCab);
  addBox(furnitureGroup, 9.75, 0.56, 7.22, 9.91, 1.86, 7.46, mats.sofaBack);
  addBox(furnitureGroup, 9.47, 0.08, 7.16, 9.95, 0.44, 7.65, mats.walnut); // hamper
  addBox(furnitureGroup, 9.42, 2.12, 7.05, 10.00, 2.64, 7.63, mats.creamCab);
  addBox(furnitureGroup, 10.00, 0.07, 7.05, 10.25, 2.64, 7.63, mats.creamCab);
  // Side full-length mirror
  addBox(furnitureGroup, 8.19, 0.10, 7.08, 8.22, 2.12, 7.60, mats.mirror);
  // East floating walnut vanity + CRI≥95 backlit mirror + 梳妆台上方通顶吊柜
  addBox(furnitureGroup, 9.79, 0.66, 7.72, 10.26, 0.75, 8.76, mats.walnut);
  addBox(furnitureGroup, 10.20, 0.82, 7.90, 10.25, 1.44, 8.58, mats.mirror);
  addBox(furnitureGroup, 10.22, 1.44, 7.92, 10.25, 1.47, 8.56, mats.ledWarm, { castShadow: false });
  var vanUpper = addBox(furnitureGroup, 9.86, 1.54, 7.72, 10.26, 2.64, 8.76, mats.creamCab);
  upperOnlyMeshes.push(vanUpper);
  addCyl(furnitureGroup, 9.46, 0.24, 8.23, 0.18, 0.16, 0.44, mats.sofaMain, 18, true);

  // Flexible partition (curtain + slim black reeded glass sliding door)
  addBox(furnitureGroup, 6.74, 2.62, 8.87, 10.27, 2.66, 8.92, mats.frameBlack);
  addBox(furnitureGroup, 6.76, 0.03, 8.84, 7.24, 2.62, 8.95, mats.curtainDark);
  addBox(furnitureGroup, 7.26, 0.03, 8.87, 7.30, 2.62, 8.92, mats.frameBlack);
  addBox(furnitureGroup, 8.30, 0.03, 8.87, 8.34, 2.62, 8.92, mats.frameBlack);
  addBox(furnitureGroup, 7.30, 0.06, 8.88, 8.30, 2.58, 8.91, mats.frostedGlass, { castShadow: false });

  // South zero-wardrobe sleep zone: fluted walnut headboard half-wall + 3500K strip + projector shelf + elevated bed
  addBox(furnitureGroup, 6.74, 0.02, 8.96, 6.86, 1.12, 11.86, mats.walnutFluted);
  addBox(furnitureGroup, 6.76, 1.12, 9.00, 6.86, 1.16, 11.82, mats.ledWarm, { castShadow: false });
  // 极简深胡桃木壁挂隔板 + 西墙上方正投投影仪
  addBox(furnitureGroup, 6.84, 2.04, 10.06, 7.12, 2.075, 10.58, mats.walnut);
  addBox(furnitureGroup, 6.86, 2.075, 10.17, 7.07, 2.185, 10.47, mats.ceramic);
  addBox(furnitureGroup, 7.06, 2.095, 10.25, 7.10, 2.165, 10.39, mats.frameBlack);
  // Minimalist elevated bed (1.8m x 2.0m) + layered duvet + folded throw + dual pillows + floating nightstands
  addBox(furnitureGroup, 6.90, 0.02, 9.46, 6.97, 0.18, 9.53, mats.frameBlack);
  addBox(furnitureGroup, 8.70, 0.02, 9.46, 8.77, 0.18, 9.53, mats.frameBlack);
  addBox(furnitureGroup, 6.90, 0.02, 11.11, 6.97, 0.18, 11.18, mats.frameBlack);
  addBox(furnitureGroup, 8.70, 0.02, 11.11, 8.77, 0.18, 11.18, mats.frameBlack);
  addBox(furnitureGroup, 6.86, 0.18, 9.42, 8.80, 0.27, 11.22, mats.walnutDark);
  addBox(furnitureGroup, 6.89, 0.27, 9.45, 8.77, 0.46, 11.19, mats.duvet);
  addBox(furnitureGroup, 8.12, 0.45, 9.44, 8.78, 0.50, 11.20, mats.throwBlanket);
  addBox(furnitureGroup, 6.96, 0.46, 9.56, 7.38, 0.60, 10.24, mats.pillowCream);
  addBox(furnitureGroup, 6.96, 0.46, 10.40, 7.38, 0.60, 11.08, mats.pillowCream);
  addBox(furnitureGroup, 6.86, 0.30, 9.00, 7.26, 0.44, 9.38, mats.walnut);
  addBox(furnitureGroup, 6.86, 0.30, 11.26, 7.26, 0.44, 11.66, mats.walnut);
  // Subtle bay window cushion
  addBox(furnitureGroup, 7.54, 0.46, 11.58, 10.30, 0.51, 11.98, mats.sofaMain);
  addBox(furnitureGroup, 9.93, 0.46, 10.28, 10.30, 0.51, 11.58, mats.sofaMain);

  // --- 5.9 主卫 7.0㎡（双台盆 + 镜柜 + 马桶 + 独立淋浴） & 公卫 4.7㎡（干湿二分离） ---
  addBox(furnitureGroup, 6.84, 0.42, 5.20, 8.62, 0.80, 5.74, mats.walnut);
  addBox(furnitureGroup, 6.84, 0.78, 5.20, 8.62, 0.82, 5.74, mats.marbleTop);
  addBox(furnitureGroup, 7.00, 0.81, 5.30, 7.58, 0.85, 5.66, mats.ceramic);
  addBox(furnitureGroup, 7.88, 0.81, 5.30, 8.46, 0.85, 5.66, mats.ceramic);
  addBox(furnitureGroup, 6.84, 0.98, 5.19, 8.62, 1.82, 5.28, mats.mirror);
  addBox(furnitureGroup, 6.86, 1.82, 5.21, 8.60, 1.85, 5.27, mats.ledWarm, { castShadow: false });
  addBox(furnitureGroup, 8.76, 0.02, 6.46, 9.22, 0.44, 6.88, mats.ceramic);
  addBox(furnitureGroup, 8.76, 0.44, 6.72, 9.22, 0.76, 6.88, mats.ceramic);
  addBox(furnitureGroup, 9.38, 0.04, 5.20, 9.43, 2.15, 6.32, mats.glass, { castShadow: false });

  // Public Bath B
  addBox(furnitureGroup, 6.76, 0.42, 2.60, 7.36, 0.80, 3.36, mats.walnut);
  addBox(furnitureGroup, 6.76, 0.78, 2.60, 7.36, 0.82, 3.36, mats.marbleTop);
  addBox(furnitureGroup, 6.86, 0.81, 2.74, 7.26, 0.85, 3.22, mats.ceramic);
  addBox(furnitureGroup, 6.75, 0.96, 2.62, 6.83, 1.80, 3.34, mats.mirror);
  addBox(furnitureGroup, 6.78, 0.02, 1.72, 7.28, 0.44, 2.16, mats.ceramic);
  addBox(furnitureGroup, 7.44, 0.04, 0.90, 7.49, 2.15, 1.88, mats.glass, { castShadow: false });

  // =========================================================================
  // 6) Surrounding Buildings & Solar Trajectory (Sunlight Mode)
  // =========================================================================
  var sunOrbMesh = null;
  var sunArcLine = null;
  var sunRayLine = null;
  var builtSunTerm = null;

  function buildSurroundingContext() {
    if (!sunlightSim) return;
    var gY = sunlightSim.GROUND_Y;
    // Site ground plane
    var siteGround = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 220),
      new THREE.MeshStandardMaterial({ color: '#E6E1D8', roughness: 0.94 }),
    );
    siteGround.rotation.x = -Math.PI * 0.5;
    siteGround.position.set(-10, gY, 8);
    siteGround.receiveShadow = true;
    sunlightContextGroup.add(siteGround);

    // West open road belt
    var road = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 160),
      new THREE.MeshStandardMaterial({ color: '#D6D8DC', roughness: 0.90 }),
    );
    road.rotation.x = -Math.PI * 0.5;
    road.position.set(-45, gY + 0.06, 8);
    road.receiveShadow = true;
    sunlightContextGroup.add(road);

    // Desensitized surrounding buildings (real cast shadows!)
    var blds = sunlightSim.SURROUNDING_BUILDINGS;
    for (var i = 0; i < blds.length; i++) {
      var b = blds[i];
      var bMat = new THREE.MeshStandardMaterial({
        color: b.color,
        roughness: 0.85,
        transparent: b.kind === 'far-highrise',
        opacity: b.kind === 'far-highrise' ? 0.65 : 1.0,
      });
      var mesh = addBox(sunlightContextGroup, b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, bMat, {
        castShadow: true,
        receiveShadow: true,
      });
      // Crisp wireframe outline for architectural massing clarity
      var edges = new THREE.EdgesGeometry(mesh.geometry);
      var edgeLines = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: b.kind === 'self-base' ? '#8E7B68' : '#7B8492', transparent: true, opacity: 0.35 }),
      );
      mesh.add(edgeLines);
    }

    // Glowing 3D sun sphere
    sunOrbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 16),
      new THREE.MeshBasicMaterial({ color: '#FFE082' }),
    );
    sunlightContextGroup.add(sunOrbMesh);

    // Sun ray line
    var rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    sunRayLine = new THREE.Line(
      rayGeo,
      new THREE.LineDashedMaterial({ color: '#E29724', dashSize: 2.0, gapSize: 1.5, transparent: true, opacity: 0.65 }),
    );
    sunlightContextGroup.add(sunRayLine);
  }
  buildSurroundingContext();
  sunlightContextGroup.visible = false;

  function rebuildSunArc(termId) {
    if (!sunlightSim || builtSunTerm === termId) return;
    builtSunTerm = termId;
    if (sunArcLine) {
      sunlightContextGroup.remove(sunArcLine);
      sunArcLine.geometry.dispose();
    }
    var pathPts = sunlightSim.computeSunPath(termId);
    var arcR = 54;
    var pts = [];
    for (var i = 0; i < pathPts.length; i++) {
      var sp = pathPts[i];
      pts.push(new THREE.Vector3(5.78 + sp.dirX * arcR, 6.0 + sp.dirY * arcR, 6.61 + sp.dirZ * arcR));
    }
    if (pts.length >= 2) {
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      sunArcLine = new THREE.Line(
        geo,
        new THREE.LineDashedMaterial({ color: '#DA922A', dashSize: 2.2, gapSize: 1.4 }),
      );
      sunArcLine.computeLineDistances();
      sunlightContextGroup.add(sunArcLine);
    }
  }

  // =========================================================================
  // Engine State
  // =========================================================================
  var initView = views[0];
  var state = {
    mode: options.initialMode || '3d', // '3d' | 'interior' | 'walk' | 'sunlight'
    yaw: initView.yaw,
    pitch: initView.pitch,
    dist: initView.dist,
    tx: initView.tx,
    tz: initView.tz,
    targetYaw: initView.yaw,
    targetPitch: initView.pitch,
    targetDist: initView.dist,
    targetTx: initView.tx,
    targetTz: initView.tz,
    activeView: initView.id,
    activeCamera: null,
    selectedRoom: null,
    hoveredRoom: null,
    hoveredPin: null,
    // Interior / Walk camera
    fpPos: new THREE.Vector3(4.35, 1.52, 10.95),
    fpYaw: -2.62,
    fpPitch: -0.04,
    fpFov: 58,
    targetFpFov: 58,
    // Smooth walk velocity + inputs
    walkVelX: 0,
    walkVelZ: 0,
    joyX: 0,
    joyZ: 0,
    keys: { w: false, a: false, s: false, d: false, up: false, down: false, left: false, right: false },
    // Toggles
    glassDoor: !!options.initialGlassDoor,
    doorProgress: options.initialGlassDoor ? 1 : 0,
    showPins: options.initialShowPins === true,
    showLabels: options.initialShowLabels === true,
    showFurniture: options.initialShowFurniture !== false,
    cleanExport: !!options.cleanExport,
    // Time & Sunlight
    timeHour: typeof options.initialTimeOfDay === 'number'
      ? options.initialTimeOfDay
      : (options.initialSunlight && typeof options.initialSunlight.hour === 'number' ? options.initialSunlight.hour : 10.5),
    sunlightEnabled: !!(options.initialSunlight && options.initialSunlight.enabled),
    sunTermId: (options.initialSunlight && options.initialSunlight.termId) || 'winter-solstice',
    showSurroundings: options.initialSunlight && options.initialSunlight.showSurroundings !== undefined
      ? !!options.initialSunlight.showSurroundings
      : true,
  };

  furnitureGroup.visible = state.showFurniture;

  // =========================================================================
  // Lighting & Smart Cutaway Updaters
  // =========================================================================
  function updateLighting() {
    var effectiveMode = state.mode === 'sunlight' || state.sunlightEnabled ? 'sunlight' : state.mode;
    var sunPos = sunlightSim ? sunlightSim.computeSunPosition(state.sunTermId, state.timeHour) : null;
    var profile = computeLightingProfile(
      state.timeHour,
      effectiveMode,
      sunPos ? sunPos.altitudeDeg : null,
    );

    // Sun direction vector
    var sx = sunPos ? sunPos.dirX : -0.38;
    var sy = sunPos ? Math.max(0.12, sunPos.dirY) : 0.82;
    var sz = sunPos ? sunPos.dirZ : 0.42;
    if (sunPos && !sunPos.isDaylight) {
      sx = -0.5;
      sy = 0.25;
      sz = 0.6;
    }

    var isContext = effectiveMode === 'sunlight' && state.showSurroundings;
    var sunDist = isContext ? 95 : 28;
    sunLight.position.set(5.78 + sx * sunDist, 1.0 + sy * sunDist, 6.61 + sz * sunDist);
    sunLight.color.set(profile.sunColor);
    sunLight.intensity = profile.sunIntensity;

    // Adapt shadow camera frustum tightly to apartment or full site context
    var sc = sunLight.shadow.camera;
    var extent = isContext ? 85 : 13;
    if (sc.right !== extent) {
      sc.left = -extent;
      sc.right = extent;
      sc.top = extent;
      sc.bottom = -extent;
      sc.far = isContext ? 240 : 80;
      sc.updateProjectionMatrix();
    }

    hemiLight.color.set(profile.hemiSky);
    hemiLight.groundColor.set(profile.hemiGround);
    hemiLight.intensity = profile.hemiIntensity;
    fillLight.intensity = profile.phase === 'night' ? 0.14 : (profile.phase === 'dusk' ? 0.24 : 0.48);

    // Warm 3500K indoor PointLights & Emissive strips
    for (var i = 0; i < warmPointLights.length; i++) {
      warmPointLights[i].intensity = profile.pointLightIntensity * warmPointLights[i].userData.base;
    }
    for (var j = 0; j < emissiveMaterials.length; j++) {
      emissiveMaterials[j].emissiveIntensity = profile.emissiveBoost;
    }

    renderer.toneMappingExposure = profile.exposure;

    // Sky dome vs clean studio backdrop
    if (profile.useStudioBackdrop) {
      skyDome.visible = false;
      scene.background = new THREE.Color('#FAF9F7');
    } else {
      skyDome.visible = true;
      skyUniforms.uZenith.value.set(profile.skyZenith);
      skyUniforms.uHorizon.value.set(profile.skyHorizon);
      skyUniforms.uGlow.value.set(profile.skyGlow);
      skyUniforms.uSunDir.value.set(sx, Math.max(-0.08, sunPos ? sunPos.dirY : sy), sz).normalize();
      skyUniforms.uGlowStrength.value = profile.phase === 'dusk' ? 0.85 : (profile.phase === 'dawn' ? 0.65 : 0.32);
    }

    // Sunlight context visibility & 3D sun orb
    sunlightContextGroup.visible = isContext;
    if (isContext && sunlightSim) {
      rebuildSunArc(state.sunTermId);
      if (sunOrbMesh && sunPos) {
        var arcR = 54;
        var ox = 5.78 + sunPos.dirX * arcR;
        var oy = 6.0 + sunPos.dirY * arcR;
        var oz = 6.61 + sunPos.dirZ * arcR;
        sunOrbMesh.visible = sunPos.isDaylight;
        sunOrbMesh.position.set(ox, oy, oz);
        if (sunRayLine) {
          sunRayLine.visible = sunPos.isDaylight;
          var posAttr = sunRayLine.geometry.attributes.position;
          posAttr.setXYZ(0, ox, oy, oz);
          posAttr.setXYZ(1, 5.78, 1.0, 6.61);
          posAttr.needsUpdate = true;
          sunRayLine.computeLineDistances();
        }
      }
    }
  }

  function updateCutawayAndCeiling() {
    var isFull = state.mode === 'interior' || state.mode === 'walk';
    ceilingGroup.visible = isFull;
    baseSlabGroup.visible = !isFull;

    for (var u = 0; u < upperOnlyMeshes.length; u++) {
      upperOnlyMeshes[u].visible = isFull;
    }

    // Compute camera look direction on XZ plane to determine which exterior walls block view in 3D cutaway
    var camDirX = Math.sin(state.yaw); // +X = camera is east of model
    var camDirZ = Math.cos(state.yaw); // +Z = camera is south of model
    var cutSouth = !isFull && state.mode === '3d' && camDirZ > 0.25;
    var cutNorth = !isFull && state.mode === '3d' && camDirZ < -0.25;
    var cutEast = !isFull && state.mode === '3d' && camDirX > 0.35;
    var cutWest = !isFull && state.mode === '3d' && camDirX < -0.35;

    for (var i = 0; i < cutawayItems.length; i++) {
      var item = cutawayItems[i];
      var mesh = item.mesh;
      if (isFull) {
        mesh.visible = true;
        mesh.scale.y += (1 - mesh.scale.y) * 0.35;
        continue;
      }

      var isNearCut =
        (item.side === 'south' && cutSouth) ||
        (item.side === 'north' && cutNorth) ||
        (item.side === 'east' && cutEast) ||
        (item.side === 'west' && cutWest);

      if (item.isGlass) {
        if (isNearCut) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
          var maxGlassTop = state.mode === 'sunlight' ? 1.55 : WALL_CUT_H - 0.04;
          var targetH = Math.max(0.05, Math.min(item.fullH, maxGlassTop - item.baseY));
          var targetScale = targetH / item.fullH;
          mesh.scale.y += (targetScale - mesh.scale.y) * 0.25;
        }
      } else {
        mesh.visible = true;
        var wallTargetTop;
        if (isNearCut) {
          wallTargetTop = 0.28;
        } else if (state.mode === 'sunlight') {
          wallTargetTop = 1.60;
        } else if (item.side === 'interior') {
          wallTargetTop = 1.78;
        } else {
          wallTargetTop = WALL_CUT_H;
        }
        var tScale = Math.min(1, Math.max(0.05, (wallTargetTop - item.baseY) / item.fullH));
        mesh.scale.y += (tScale - mesh.scale.y) * 0.25;
      }
    }
  }

  // =========================================================================
  // 2D Crisp Retina Overlay Drawing (Room Labels, Camera Pins, Compass, Sunlight Labels)
  // =========================================================================
  var labelHitBoxes = [];
  var pinHitBoxes = [];
  var tmpVec = new THREE.Vector3();

  function projectToOverlay(x, y, z, w, h) {
    tmpVec.set(x, y, z);
    tmpVec.project(camera);
    if (tmpVec.z > 1 || tmpVec.z < -1) return null;
    return {
      x: (tmpVec.x * 0.5 + 0.5) * w,
      y: (-tmpVec.y * 0.5 + 0.5) * h,
    };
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

  function drawOverlay() {
    labelHitBoxes = [];
    pinHitBoxes = [];
    if (!overlayCanvas || !overlayCtx) return;

    var rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = Math.round(rect.width * dpr);
    var ph = Math.round(rect.height * dpr);
    if (overlayCanvas.width !== pw || overlayCanvas.height !== ph) {
      overlayCanvas.width = pw;
      overlayCanvas.height = ph;
    }
    var ctx = overlayCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = rect.width;
    var h = rect.height;
    ctx.clearRect(0, 0, w, h);

    if (state.cleanExport) return;
    var isFull = state.mode === 'interior' || state.mode === 'walk';

    // Sunlight mode: crisp desaturated building labels + solar arc hour markers
    if (state.mode === 'sunlight' && state.showSurroundings && sunlightSim) {
      ctx.textBaseline = 'middle';
      var ctxLabels = [
        { text: '本户 · 8层顶层（基准 0m）', x: 5.8, y: 3.5, z: 6.6, accent: true },
        { text: '正南前排同高洋房（8层 · 距约24m）', x: 5.0, y: 5.5, z: 44.0, accent: false },
        { text: '东侧近邻高层（约26层 · +56m）', x: 51.6, y: 42.0, z: 3.0, accent: true },
        { text: '东南偏东高层（约26层 · +56m）', x: 53.6, y: 42.0, z: 43.0, accent: true },
        { text: '正北后排同高洋房（8层 · 距约24m）', x: 5.0, y: 5.5, z: -30.5, accent: false },
        { text: '西侧开阔道路带（西距约75m+）', x: -42.0, y: -12.0, z: 12.0, accent: false },
      ];
      var placedCtx = [];
      for (var cli = 0; cli < ctxLabels.length; cli++) {
        var cl = ctxLabels[cli];
        var cp = projectToOverlay(cl.x, cl.y, cl.z, w, h);
        if (!cp || cp.x < 12 || cp.x > w - 12 || cp.y < 18 || cp.y > h - 18) continue;
        ctx.font = cl.accent ? '600 11px "PingFang SC",system-ui,sans-serif' : '500 10.5px "PingFang SC",system-ui,sans-serif';
        var cw = ctx.measureText(cl.text).width + 16;
        var ch = 22;
        var bx0 = Math.max(12, Math.min(w - 64 - cw, cp.x - cw * 0.5));
        var by0 = Math.max(16, Math.min(h - 16 - ch, cp.y - ch * 0.5));
        for (var pi = 0; pi < placedCtx.length; pi++) {
          var po = placedCtx[pi];
          if (Math.min(bx0 + cw, po.x1) - Math.max(bx0, po.x0) > -4 && Math.min(by0 + ch, po.y1) - Math.max(by0, po.y0) > -4) {
            by0 = Math.max(16, po.y0 - ch - 6);
          }
        }
        placedCtx.push({ x0: bx0, y0: by0, x1: bx0 + cw, y1: by0 + ch });
        ctx.save();
        ctx.fillStyle = cl.accent ? 'rgba(28,27,25,0.88)' : 'rgba(255,255,255,0.92)';
        ctx.strokeStyle = cl.accent ? 'rgba(238,214,170,0.8)' : 'rgba(130,124,114,0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        rrect(ctx, bx0, by0, cw, ch, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = cl.accent ? '#FAF8F5' : '#3E3B37';
        ctx.textAlign = 'center';
        ctx.fillText(cl.text, bx0 + cw * 0.5, by0 + ch * 0.5 + 0.5);
        ctx.restore();
      }
    }

    // 3D Mode: Optional Room Labels (default OFF for pure model art aesthetic!)
    if (state.mode === '3d' && state.showLabels) {
      ctx.textBaseline = 'middle';
      var placed = [];
      for (var ri = 0; ri < rooms.length; ri++) {
        var rm = rooms[ri];
        var rp = projectToOverlay(rm.cx, 1.5, rm.cz, w, h);
        if (!rp || rp.x < 12 || rp.x > w - 12 || rp.y < 16 || rp.y > h - 16) continue;
        ctx.font = '600 11px "PingFang SC",system-ui,sans-serif';
        var tw = ctx.measureText(rm.label).width;
        ctx.font = '500 9.5px "PingFang SC",system-ui,sans-serif';
        var aw = ctx.measureText(rm.area).width;
        var pillW = tw + aw + 20;
        var pillH = 22;
        var rx0 = Math.max(10, Math.min(w - 64 - pillW, rp.x - pillW * 0.5));
        var ry0 = Math.max(14, Math.min(h - 14 - pillH, rp.y - pillH * 0.5));
        for (var j = 0; j < placed.length; j++) {
          var o = placed[j];
          if (Math.min(rx0 + pillW, o.x1) - Math.max(rx0, o.x0) > -4 && Math.min(ry0 + pillH, o.y1) - Math.max(ry0, o.y0) > -4) {
            ry0 = Math.max(14, o.y0 - pillH - 6);
          }
        }
        placed.push({ x0: rx0, y0: ry0, x1: rx0 + pillW, y1: ry0 + pillH });
        labelHitBoxes.push({ roomId: rm.id, x0: rx0, y0: ry0, x1: rx0 + pillW, y1: ry0 + pillH });
        var active = state.selectedRoom === rm.id || state.hoveredRoom === rm.id;
        ctx.save();
        ctx.fillStyle = active ? '#1F1E1C' : 'rgba(255,255,255,0.94)';
        ctx.strokeStyle = active ? '#1F1E1C' : 'rgba(206,198,187,0.95)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        rrect(ctx, rx0, ry0, pillW, pillH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.font = '600 11px "PingFang SC",system-ui,sans-serif';
        ctx.fillStyle = active ? '#FAF8F5' : '#1F1E1C';
        ctx.fillText(rm.label, rx0 + 7, ry0 + pillH * 0.5 + 0.5);
        ctx.font = '500 9.5px "PingFang SC",system-ui,sans-serif';
        ctx.fillStyle = active ? '#EED6AA' : '#6E533E';
        ctx.fillText(rm.area, rx0 + 12 + tw, ry0 + pillH * 0.5 + 0.5);
        ctx.restore();
      }
    }

    // 3D Mode: Optional 📷 01–06 Camera Pins
    if (state.mode === '3d' && state.showPins && cameras.length > 0) {
      for (var kci = 0; kci < cameras.length; kci++) {
        var camPin = cameras[kci];
        var pp = projectToOverlay(camPin.pinPos[0], camPin.pinPos[1] + 0.72, camPin.pinPos[2], w, h);
        var pf = projectToOverlay(camPin.pinPos[0], 0.04, camPin.pinPos[2], w, h);
        if (!pp || pp.x < 12 || pp.x > w - 12 || pp.y < 16 || pp.y > h - 16) continue;
        var isPinHot = state.hoveredPin === camPin.id || state.activeCamera === camPin.id;
        var pinText = '📷 ' + camPin.code;
        ctx.font = '600 10.5px "PingFang SC",system-ui,sans-serif';
        var pinW = ctx.measureText(pinText).width + 14;
        var pinH = 22;
        var px0 = pp.x - pinW * 0.5;
        var py0 = pp.y - pinH * 0.5;
        pinHitBoxes.push({ camId: camPin.id, x0: px0 - 3, y0: py0 - 3, x1: px0 + pinW + 3, y1: py0 + pinH + 3 });

        ctx.save();
        if (pf) {
          ctx.strokeStyle = isPinHot ? 'rgba(31,30,28,0.75)' : 'rgba(110,83,62,0.55)';
          ctx.lineWidth = 1.1;
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.moveTo(pf.x, pf.y);
          ctx.lineTo(pp.x, py0 + pinH);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = isPinHot ? '#1F1E1C' : 'rgba(110,83,62,0.94)';
        ctx.strokeStyle = isPinHot ? '#EED6AA' : '#FAF8F5';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        rrect(ctx, px0, py0, pinW, pinH, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FAF8F5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pinText, pp.x, pp.y + 0.5);
        ctx.restore();
      }
    }

    // Subtle Architectural North Compass (3D & Sunlight modes)
    if (!isFull) {
      var compX = w - 30;
      var compY = 30;
      ctx.save();
      ctx.translate(compX, compY);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = 'rgba(206,198,187,0.9)';
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
      ctx.rotate(-state.yaw);
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(3.5, 2); ctx.lineTo(0, -0.5); ctx.lineTo(-3.5, 2);
      ctx.closePath();
      ctx.fillStyle = '#1F1E1C';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 9); ctx.lineTo(3, 2); ctx.lineTo(-3, 2);
      ctx.closePath();
      ctx.fillStyle = '#CFC9BF';
      ctx.fill();
      ctx.rotate(state.yaw);
      ctx.font = '600 9px system-ui,sans-serif';
      ctx.fillStyle = '#4F3A2A';
      ctx.textAlign = 'center';
      ctx.fillText('N', 0, 23);
      ctx.restore();
    }
  }

  // =========================================================================
  // Render & Animation Loop
  // =========================================================================
  var destroyed = false;
  var rafId = 0;
  var lastFrameTime = performance.now();

  function resizeRenderer() {
    var rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    return true;
  }

  function updateCameraTransform() {
    if (state.mode === 'interior' || state.mode === 'walk') {
      state.fpFov += (state.targetFpFov - state.fpFov) * 0.18;
      if (Math.abs(camera.fov - state.fpFov) > 0.05) {
        camera.fov = state.fpFov;
        camera.updateProjectionMatrix();
      }
      camera.position.copy(state.fpPos);
      var cosP = Math.cos(state.fpPitch);
      camera.lookAt(
        state.fpPos.x + Math.sin(state.fpYaw) * cosP * 4.0,
        state.fpPos.y + Math.sin(state.fpPitch) * 4.0,
        state.fpPos.z + Math.cos(state.fpYaw) * cosP * 4.0,
      );
    } else {
      if (Math.abs(camera.fov - 42) > 0.05) {
        camera.fov = 42;
        camera.updateProjectionMatrix();
      }
      var cosP2 = Math.cos(state.pitch);
      var sinP2 = Math.sin(state.pitch);
      var sinY2 = Math.sin(state.yaw);
      var cosY2 = Math.cos(state.yaw);
      var lookY = state.dist > 34 ? 9.0 : 0.45;
      camera.position.set(
        state.tx + state.dist * cosP2 * sinY2,
        lookY + state.dist * sinP2,
        state.tz + state.dist * cosP2 * cosY2,
      );
      camera.lookAt(state.tx, lookY, state.tz);
    }
  }

  function updateGlassDoorAnimation() {
    var targetDoor = state.glassDoor ? 1 : 0;
    state.doorProgress += (targetDoor - state.doorProgress) * 0.18;
    glassDoorGroup.visible = state.doorProgress > 0.02;
    if (glassDoorGroup.visible) {
      for (var i = 0; i < slideDoorPanels.length; i++) {
        var sp = slideDoorPanels[i];
        sp.group.position.z = sp.openZ + (sp.closedZ - sp.openZ) * state.doorProgress;
      }
    }
  }

  function stepWalk(dt) {
    if (state.mode !== 'walk') return;
    var forwardInput = (state.keys.w || state.keys.up ? 1 : 0) - (state.keys.s || state.keys.down ? 1 : 0) - state.joyZ;
    var strafeInput = (state.keys.d || state.keys.right ? 1 : 0) - (state.keys.a || state.keys.left ? 1 : 0) + state.joyX;

    var mag = Math.hypot(forwardInput, strafeInput);
    if (mag > 1) {
      forwardInput /= mag;
      strafeInput /= mag;
    }

    var speed = 2.65; // m/s brisk natural architectural walk
    var fwdX = Math.sin(state.fpYaw);
    var fwdZ = Math.cos(state.fpYaw);
    var rightX = -fwdZ;
    var rightZ = fwdX;

    var desiredVx = (fwdX * forwardInput + rightX * strafeInput) * speed;
    var desiredVz = (fwdZ * forwardInput + rightZ * strafeInput) * speed;
    var damp = Math.min(1, dt * 11);
    state.walkVelX += (desiredVx - state.walkVelX) * damp;
    state.walkVelZ += (desiredVz - state.walkVelZ) * damp;

    if (Math.hypot(state.walkVelX, state.walkVelZ) > 0.004) {
      var res = resolveWalkMovement(
        { x: state.fpPos.x, z: state.fpPos.z },
        state.walkVelX * dt,
        state.walkVelZ * dt,
        { glassDoorClosed: state.glassDoor },
      );
      state.fpPos.x = res.x;
      state.fpPos.z = res.z;
    }
  }

  function animate(now) {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);
    var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    // Smooth orbit damping
    if (state.mode === '3d' || state.mode === 'sunlight') {
      var k = 0.16;
      state.yaw += (state.targetYaw - state.yaw) * k;
      state.pitch += (state.targetPitch - state.pitch) * k;
      state.dist += (state.targetDist - state.dist) * k;
      state.tx += (state.targetTx - state.tx) * k;
      state.tz += (state.targetTz - state.tz) * k;
    }

    stepWalk(dt);
    updateGlassDoorAnimation();
    updateCutawayAndCeiling();
    updateLighting();
    updateCameraTransform();
    renderer.render(scene, camera);
    drawOverlay();
  }

  // =========================================================================
  // Pointer, Touch, Wheel & Keyboard Interaction
  // =========================================================================
  var dragging = false;
  var pointerMoved = false;
  var lastX = 0;
  var lastY = 0;
  var pinchDist = 0;
  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();

  function emitZoomPercent() {
    onZoomChange(controller.getZoomPercent());
  }

  function hitTestPin(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var x = clientX - r.left;
    var y = clientY - r.top;
    for (var i = pinHitBoxes.length - 1; i >= 0; i--) {
      var b = pinHitBoxes[i];
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return b.camId;
    }
    return null;
  }

  function hitTestRoom(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var x = clientX - r.left;
    var y = clientY - r.top;
    for (var i = labelHitBoxes.length - 1; i >= 0; i--) {
      var b = labelHitBoxes[i];
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return b.roomId;
    }
    pointerNdc.set((x / r.width) * 2 - 1, -(y / r.height) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    var hits = raycaster.intersectObjects(floorMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.roomId) {
      return hits[0].object.userData.roomId;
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

      if (state.mode === 'interior' || state.mode === 'walk') {
        state.fpYaw -= dx * 0.0052;
        state.fpPitch = Math.max(-0.52, Math.min(0.48, state.fpPitch + dy * 0.0042));
        return;
      }

      state.targetYaw -= dx * 0.0075;
      state.targetPitch = Math.max(0.24, Math.min(1.42, state.targetPitch + dy * 0.0062));
      state.yaw = state.targetYaw;
      state.pitch = state.targetPitch;
      if (state.activeView !== null && state.mode === '3d') {
        state.activeView = null;
        onViewChange(null);
      }
      return;
    }

    if (state.mode === '3d') {
      var pinHit = hitTestPin(e.clientX, e.clientY);
      if (pinHit !== state.hoveredPin) {
        state.hoveredPin = pinHit;
        canvas.style.cursor = pinHit ? 'pointer' : 'grab';
      }
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = state.hoveredPin ? 'pointer' : 'grab';
    if (!pointerMoved && state.mode === '3d') {
      var pinHit = hitTestPin(e.clientX, e.clientY);
      if (pinHit) {
        controller.setInteriorCamera(pinHit);
        return;
      }
      var rmHit = hitTestRoom(e.clientX, e.clientY);
      state.selectedRoom = rmHit === state.selectedRoom ? null : rmHit;
      onSelectRoom(state.selectedRoom);
    }
  }

  function onWheel(e) {
    e.preventDefault();
    var factor = e.deltaY > 0 ? 1.08 : 0.92;
    controller.zoomBy(factor);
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
        controller.zoomBy(pinchDist / next);
        pinchDist = next;
      }
    }
  }
  function onTouchEnd() { pinchDist = 0; }

  function setKeyFlag(code, down) {
    if (code === 'KeyW') state.keys.w = down;
    else if (code === 'KeyA') state.keys.a = down;
    else if (code === 'KeyS') state.keys.s = down;
    else if (code === 'KeyD') state.keys.d = down;
    else if (code === 'ArrowUp') state.keys.up = down;
    else if (code === 'ArrowDown') state.keys.down = down;
    else if (code === 'ArrowLeft') state.keys.left = down;
    else if (code === 'ArrowRight') state.keys.right = down;
  }

  function onKeyDown(e) {
    if (state.mode !== 'walk') return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
    if (e.key === 'Escape') {
      onWalkExit();
      return;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) !== -1) {
      e.preventDefault();
      setKeyFlag(e.code, true);
    }
  }

  function onKeyUp(e) {
    setKeyFlag(e.code, false);
  }

  function onResize() { resizeRenderer(); }

  var ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(function () { if (!destroyed) resizeRenderer(); });
    ro.observe(canvas);
  }

  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', onResize);

  // =========================================================================
  // Public Controller API
  // =========================================================================
  var controller = {
    setMode: function (mode, opts) {
      var o = opts || {};
      if (mode === 'interior') {
        var camId = o.cameraId || state.activeCamera || (cameras[0] ? cameras[0].id : null);
        if (camId) controller.setInteriorCamera(camId, o.instant);
        return;
      }
      if (mode === 'walk') {
        state.mode = 'walk';
        state.sunlightEnabled = false;
        state.activeCamera = null;
        state.targetFpFov = 62;
        state.fpFov = 62;
        var wpId = o.waypointId || 'living';
        controller.teleportWalk(wpId);
        onSelectCamera(null);
        return;
      }
      if (mode === 'sunlight') {
        state.mode = 'sunlight';
        state.sunlightEnabled = true;
        state.activeCamera = null;
        var sunView = views.find(function (v) { return v.id === 'sunlight-context'; }) || views[0];
        state.targetYaw = sunView.yaw;
        state.targetPitch = sunView.pitch;
        state.targetDist = sunView.dist;
        state.targetTx = sunView.tx;
        state.targetTz = sunView.tz;
        if (o.instant) {
          state.yaw = sunView.yaw;
          state.pitch = sunView.pitch;
          state.dist = sunView.dist;
          state.tx = sunView.tx;
          state.tz = sunView.tz;
        }
        state.activeView = sunView.id;
        onSelectCamera(null);
        onViewChange(sunView.id);
        emitZoomPercent();
        return;
      }
      // Default: '3d' cutaway mode
      state.mode = '3d';
      state.sunlightEnabled = false;
      state.activeCamera = null;
      var ov = views[0];
      state.targetYaw = ov.yaw;
      state.targetPitch = ov.pitch;
      state.targetDist = ov.dist;
      state.targetTx = ov.tx;
      state.targetTz = ov.tz;
      if (o.instant) {
        state.yaw = ov.yaw;
        state.pitch = ov.pitch;
        state.dist = ov.dist;
        state.tx = ov.tx;
        state.tz = ov.tz;
      }
      state.activeView = ov.id;
      onSelectCamera(null);
      onViewChange(ov.id);
      emitZoomPercent();
    },

    setView: function (viewId, instant) {
      var v = views.find(function (x) { return x.id === viewId; }) || views[0];
      state.mode = v.id === 'sunlight-context' ? 'sunlight' : '3d';
      if (v.id === 'sunlight-context') state.sunlightEnabled = true;
      state.activeCamera = null;
      state.hoveredPin = null;
      state.targetYaw = v.yaw;
      state.targetPitch = v.pitch;
      state.targetDist = v.dist;
      state.targetTx = v.tx;
      state.targetTz = v.tz;
      state.activeView = v.id;
      if (instant) {
        state.yaw = v.yaw;
        state.pitch = v.pitch;
        state.dist = v.dist;
        state.tx = v.tx;
        state.tz = v.tz;
      }
      onSelectCamera(null);
      onViewChange(v.id);
      emitZoomPercent();
    },

    setInteriorCamera: function (camId, instant) {
      var camDef = cameras.find(function (c) { return c.id === camId; }) || cameras[0];
      if (!camDef) return;
      state.mode = 'interior';
      state.sunlightEnabled = false;
      state.activeCamera = camDef.id;
      state.activeView = null;
      state.hoveredPin = null;
      state.fpPos.set(camDef.cameraPos[0], camDef.cameraPos[1], camDef.cameraPos[2]);
      var ldx = camDef.targetPos[0] - camDef.cameraPos[0];
      var ldy = camDef.targetPos[1] - camDef.cameraPos[1];
      var ldz = camDef.targetPos[2] - camDef.cameraPos[2];
      state.fpYaw = Math.atan2(ldx, ldz);
      state.fpPitch = Math.atan2(ldy, Math.hypot(ldx, ldz) || 1);
      state.targetFpFov = camDef.fov || 56;
      if (instant) state.fpFov = state.targetFpFov;
      if (camDef.roomId) {
        state.selectedRoom = camDef.roomId;
        onSelectRoom(camDef.roomId);
      }
      onViewChange(null);
      onSelectCamera(camDef.id);
    },

    exitInteriorCamera: function (instant) {
      controller.setMode('3d', { instant: instant });
    },

    setShowPins: function (show) {
      state.showPins = !!show;
    },

    setShowLabels: function (show) {
      state.showLabels = !!show;
    },

    setShowFurniture: function (show) {
      state.showFurniture = !!show;
      furnitureGroup.visible = state.showFurniture;
    },

    setTimeOfDay: function (hour) {
      if (typeof hour === 'number' && Number.isFinite(hour)) {
        state.timeHour = Math.max(6, Math.min(21, hour));
      }
    },

    setWalkInput: function (vx, vz) {
      state.joyX = Math.max(-1, Math.min(1, vx || 0));
      state.joyZ = Math.max(-1, Math.min(1, vz || 0));
    },

    teleportWalk: function (waypointId) {
      var wp = WALK_WAYPOINTS.find(function (w) { return w.id === waypointId; }) || WALK_WAYPOINTS[0];
      state.fpPos.set(wp.x, 1.52, wp.z);
      state.fpYaw = wp.yaw;
      state.fpPitch = wp.pitch;
      state.walkVelX = 0;
      state.walkVelZ = 0;
    },

    setCleanExportMode: function (clean) {
      state.cleanExport = !!clean;
    },

    setGlassDoor: function (closed, instant) {
      state.glassDoor = !!closed;
      if (instant) {
        state.doorProgress = state.glassDoor ? 1 : 0;
        updateGlassDoorAnimation();
      }
    },

    setSunlight: function (patch) {
      if (!patch) return;
      if (patch.enabled !== undefined) {
        state.sunlightEnabled = !!patch.enabled;
        if (state.sunlightEnabled && state.mode === '3d') {
          state.mode = 'sunlight';
        }
      }
      if (patch.termId !== undefined) state.sunTermId = patch.termId;
      if (typeof patch.hour === 'number') state.timeHour = Math.max(6, Math.min(21, patch.hour));
      if (patch.showSurroundings !== undefined) state.showSurroundings = !!patch.showSurroundings;
    },

    zoomBy: function (factor) {
      if (state.mode === 'interior' || state.mode === 'walk') {
        state.targetFpFov = Math.max(40, Math.min(72, state.targetFpFov * factor));
        return;
      }
      var maxDist = state.mode === 'sunlight' ? 165 : 28;
      var minDist = state.mode === 'sunlight' ? 14 : 7.5;
      state.targetDist = Math.max(minDist, Math.min(maxDist, state.targetDist * factor));
      emitZoomPercent();
    },

    getZoomPercent: function () {
      var baseDist = state.mode === 'sunlight' ? 132.0 : initView.dist;
      return Math.round((baseDist / Math.max(1, state.targetDist)) * 100);
    },

    reset: function () {
      if (state.mode === 'sunlight') {
        controller.setMode('sunlight');
      } else if (state.mode === 'walk') {
        controller.teleportWalk('dining');
      } else if (state.mode === 'interior') {
        controller.setInteriorCamera(state.activeCamera || (cameras[0] ? cameras[0].id : 'cam-01'));
      } else {
        controller.setMode('3d');
      }
    },

    selectRoom: function (roomId) {
      state.selectedRoom = roomId;
      onSelectRoom(roomId);
    },

    resize: function () {
      resizeRenderer();
    },

    destroy: function () {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      if (overlayCanvas && overlayCanvas.parentElement) {
        overlayCanvas.parentElement.removeChild(overlayCanvas);
      }
      pbrLib.dispose();
      renderer.dispose();
    },
  };

  resizeRenderer();
  updateLighting();
  updateCutawayAndCeiling();
  updateCameraTransform();
  renderer.render(scene, camera);
  drawOverlay();
  rafId = requestAnimationFrame(animate);

  return controller;
}
