/**
 * 零外部依赖 HTML5 Canvas 3D 建筑轴测/室内第一人称透视户型引擎（意式极简暖白细线风）。
 *
 * 严格按套内+阳台实测尺寸比例与原朝向建模（上北下南左西右东，绝不翻转）：
 *   X: 西 (0) -> 东 (11.56m)
 *   Y: 地面 (0) -> 俯视剖切墙顶 (1.46m) / 室内第一人称全高吊顶 (2.75m)
 *   Z: 北 (0) -> 南 (13.22m)
 *
 * 关键空间实测落位：
 *   - 独立玄关：中左侧西墙（卧室 A 下方、卧室 D 上方，宽约 1.49m，进门正对实体墙、右转 90° 入客餐厅）；
 *   - 正北侧：左上角卧室 A（10.4㎡ 无梁平顶力量健身房）+ 中厨（6.8㎡，179cm 人体工学高低台面 93–95 / 84–85cm + 162–165cm 吊柜 + 南口极窄黑框三联动玻璃移门）+ 公卫 B（4.7㎡ 干湿二分离）紧邻排布，右接东北双面采光卧室 B（10.7㎡ 主方案 B2：西北角 L 型双电动升降桌 + 东北窄高书架柜 + 南墙西段通顶换季衣柜 + 东南角 1.5m 折叠沙发床，100% 灵活可逆）；
 *   - 餐厅方案 A：西墙 2.11m 实墙做深胡桃木+暖白咖啡水吧餐边柜（85–86cm 操作台、159cm 顺手高度、4㎡ 专线轨道插座 + 暗埋 PE 净水直饮管），餐厅正中落位 0.85m 紧凑岛台 + 1.45m 深胡桃木餐桌一体（总长 2.30m，四周洄游过道 0.95–1.10m+）；
 *   - 63.0㎡ 南向贯通大横厅（客厅 39.2㎡ + 卧室 D 12.2㎡ + 6.68m 宽封南阳台 11.6㎡）：
 *     东墙嵌入式哑光黑框大电视 + 悬浮低地台；中轴暖灰大沙发朝东；紧贴沙发靠背平行放置 2.4m 深胡桃木双屏电竞桌；
 *     卧室 D 西墙做整面 3.68m 暖白 + 深胡桃木暖光通顶收纳展示柜；
 *     封后南阳台三段式：最西端一体式封闭暖白防晒家政区（叠放洗烘+洗衣台盆+底部嵌入式扫地机基站）、中偏西正面看电视跑步机（视距约 3.4m–3.8m）、最东端意式极简深胡桃木+极窄黑框玻璃猫房；
 *   - 东南侧：主卫（7.0㎡ 双台盆+独立马桶+淋浴）+ 主卧套房方案 B（19.2㎡，北段 1.90–1.95m L 型单排更衣与通顶每日衣柜+东墙面朝东悬空梳妆台及上方到顶吊柜+无遮挡内开主卫门 + 交界处顶轨轻量柔性隔断 + 南段纯睡眠区彻底零衣柜、西墙 5–7cm 真隔音与无厚床头高脚架空床、床尾至东墙留白约 1.60m + 保留干净东南 L 型飘窗，主卧不让猫进）。
 */

export const FLOORPLAN_3D_VIEWS = [
  { id: 'overview', label: '全景鸟瞰', yaw: -0.22, pitch: 0.78, dist: 17.8, tx: 5.75, tz: 6.50 },
  { id: 'sunlight-context', label: '☀️ 周边日照鸟瞰', yaw: -0.40, pitch: 0.46, dist: 112.0, tx: 20.0, tz: 15.0 },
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

/**
 * 挂接交互式 3D 户型 Canvas 控制器（纯函数实现，可直接 .toString() 内联进加密静态页）。
 */
export function mountFloorPlan3D(canvas, options) {
  var views = options.views;
  var rooms = options.rooms;
  var cameras = Array.isArray(options.cameras) ? options.cameras : [];
  var sunlightSim = options.sunlightSim || (typeof window !== 'undefined' && window.__sunlightSim ? window.__sunlightSim : null);
  var onSelectRoom = options.onSelectRoom || function () {};
  var onViewChange = options.onViewChange || function () {};
  var onSelectCamera = options.onSelectCamera || function () {};

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setView: function () {},
      setInteriorCamera: function () {},
      exitInteriorCamera: function () {},
      setShowPins: function () {},
      setCleanExportMode: function () {},
      setGlassDoor: function () {},
      setSunlight: function () {},
      zoomBy: function () {},
      reset: function () {},
      selectRoom: function () {},
      resize: function () {},
      destroy: function () {},
    };
  }

  function orbitEye(yaw, pitch, dist, tx, tz) {
    var cosP = Math.cos(pitch);
    var sinP = Math.sin(pitch);
    var sinY = Math.sin(yaw);
    var cosY = Math.cos(yaw);
    var lookElev = dist > 34 ? 11.0 : 0.35;
    return {
      cx: tx + dist * cosP * sinY,
      cy: lookElev + dist * sinP,
      cz: tz + dist * cosP * cosY,
      lx: tx,
      ly: lookElev,
      lz: tz,
    };
  }

  var initial = views[0];
  var initPose = orbitEye(initial.yaw, initial.pitch, initial.dist, initial.tx, initial.tz);

  var state = {
    mode: 'orbit', // 'orbit' | 'interior'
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
    // 统一渲染相机位姿（俯视与室内第一人称平滑过渡）
    camX: initPose.cx,
    camY: initPose.cy,
    camZ: initPose.cz,
    lookX: initPose.lx,
    lookY: initPose.ly,
    lookZ: initPose.lz,
    fov: 44,
    wallT: 0, // 0 = 剖切 1.46m，1 = 室内全高 2.75m
    targetCamX: initPose.cx,
    targetCamY: initPose.cy,
    targetCamZ: initPose.cz,
    targetLookX: initPose.lx,
    targetLookY: initPose.ly,
    targetLookZ: initPose.lz,
    targetFov: 44,
    targetWallT: 0,
    // 室内第一人称微调偏航/俯仰
    fpYaw: 0,
    fpPitch: 0,
    glassDoor: !!options.initialGlassDoor,
    doorProgress: options.initialGlassDoor ? 1 : 0,
    showPins: options.initialShowPins !== false,
    cleanExport: !!options.cleanExport,
    sunlightEnabled: !!(options.initialSunlight && options.initialSunlight.enabled),
    sunTermId: (options.initialSunlight && options.initialSunlight.termId) || 'winter-solstice',
    sunHour: (options.initialSunlight && typeof options.initialSunlight.hour === 'number') ? options.initialSunlight.hour : 12.0,
    showSurroundings: options.initialSunlight && options.initialSunlight.showSurroundings !== undefined ? !!options.initialSunlight.showSurroundings : true,
    hoveredRoom: null,
    selectedRoom: null,
    hoveredPin: null,
    activeView: initial.id,
    activeCamera: null,
  };

  var dragging = false;
  var pointerMoved = false;
  var lastX = 0;
  var lastY = 0;
  var pinchDist = 0;
  var rafId = 0;
  var destroyed = false;
  var labelHitBoxes = [];
  var pinHitBoxes = [];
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
  function shadeHexTint(hex, rMul, gMul, bMul, alpha) {
    var rgb = parseHex(hex);
    var r = Math.max(0, Math.min(255, Math.round(rgb[0] * rMul)));
    var g = Math.max(0, Math.min(255, Math.round(rgb[1] * gMul)));
    var b = Math.max(0, Math.min(255, Math.round(rgb[2] * bMul)));
    return alpha === undefined || alpha >= 1 ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function convexHull2D(pts) {
    if (pts.length <= 3) return pts;
    var sorted = pts.slice().sort(function (a, b) {
      return a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1];
    });
    function cross(o, a, b) {
      return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    }
    var lower = [];
    for (var i = 0; i < sorted.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], sorted[i]) <= 0) lower.pop();
      lower.push(sorted[i]);
    }
    var upper = [];
    for (var j = sorted.length - 1; j >= 0; j--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], sorted[j]) <= 0) upper.pop();
      upper.push(sorted[j]);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  function projectBoxShadowXZ(box, planeY, sunVec, maxReach) {
    if (sunVec[1] <= 0.04 || box.y1 <= planeY) return null;
    var yTop = box.y1;
    var yBot = Math.max(planeY, box.y0);
    var tTop = Math.min(maxReach, (yTop - planeY) / sunVec[1]);
    var tBot = Math.min(maxReach, (yBot - planeY) / sunVec[1]);
    var sxT = -sunVec[0] * tTop;
    var szT = -sunVec[2] * tTop;
    var sxB = -sunVec[0] * tBot;
    var szB = -sunVec[2] * tBot;
    var pts = [
      [box.x0 + sxB, box.z0 + szB],
      [box.x1 + sxB, box.z0 + szB],
      [box.x1 + sxB, box.z1 + szB],
      [box.x0 + sxB, box.z1 + szB],
      [box.x0 + sxT, box.z0 + szT],
      [box.x1 + sxT, box.z0 + szT],
      [box.x1 + sxT, box.z1 + szT],
      [box.x0 + sxT, box.z1 + szT],
    ];
    return convexHull2D(pts);
  }

  function lerpColorRGB(c1, c2, t) {
    var ct = Math.max(0, Math.min(1, t));
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * ct),
      Math.round(c1[1] + (c2[1] - c1[1]) * ct),
      Math.round(c1[2] + (c2[2] - c1[2]) * ct),
    ];
  }
  function rgbCss(rgb, a) {
    return a === undefined ? 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')' : 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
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

  var sunLen = Math.hypot(-0.38, 0.84, 0.39);
  var SUN = [-0.38 / sunLen, 0.84 / sunLen, 0.39 / sunLen];
  var NEAR = 0.08;

  function syncOrbitTargets() {
    var p = orbitEye(state.targetYaw, state.targetPitch, state.targetDist, state.targetTx, state.targetTz);
    state.targetCamX = p.cx;
    state.targetCamY = p.cy;
    state.targetCamZ = p.cz;
    state.targetLookX = p.lx;
    state.targetLookY = p.ly;
    state.targetLookZ = p.lz;
    state.targetFov = 44;
    state.targetWallT = 0;
  }

  function buildCamera(w, h) {
    var cx = state.camX;
    var cy = state.camY;
    var cz = state.camZ;

    var fx = state.lookX - cx;
    var fy = state.lookY - cy;
    var fz = state.lookZ - cz;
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

    var focal =
      state.wallT > 0.05
        ? (h * 0.5) / Math.tan(((state.fov * Math.PI) / 180) * 0.5)
        : Math.min(w, h) * 1.18;
    var hhRatio = 0.52 - 0.02 * state.wallT;
    return {
      cx: cx, cy: cy, cz: cz,
      fx: fx, fy: fy, fz: fz,
      rx: rx, ry: ry, rz: rz,
      ux: ux, uy: uy, uz: uz,
      focal: focal,
      hw: w * 0.5,
      hh: h * hhRatio,
    };
  }

  function toView(cam, x, y, z) {
    var dx = x - cam.cx;
    var dy = y - cam.cy;
    var dz = z - cam.cz;
    return {
      vx: dx * cam.rx + dy * cam.ry + dz * cam.rz,
      vy: dx * cam.ux + dy * cam.uy + dz * cam.uz,
      vz: dx * cam.fx + dy * cam.fy + dz * cam.fz,
    };
  }

  function project(cam, x, y, z) {
    var v = toView(cam, x, y, z);
    if (v.vz < NEAR) return null;
    var s = cam.focal / v.vz;
    return { x: cam.hw + v.vx * s, y: cam.hh - v.vy * s, depth: v.vz };
  }

  function clipAndProjectPoly(cam, worldPts) {
    var vpts = [];
    for (var i = 0; i < worldPts.length; i++) {
      vpts.push(toView(cam, worldPts[i][0], worldPts[i][1], worldPts[i][2]));
    }
    var clipped = [];
    for (var j = 0; j < vpts.length; j++) {
      var a = vpts[j];
      var b = vpts[(j + 1) % vpts.length];
      var aIn = a.vz >= NEAR;
      var bIn = b.vz >= NEAR;
      if (aIn && bIn) {
        clipped.push(b);
      } else if (aIn && !bIn) {
        var t1 = (NEAR - a.vz) / (b.vz - a.vz);
        clipped.push({
          vx: a.vx + (b.vx - a.vx) * t1,
          vy: a.vy + (b.vy - a.vy) * t1,
          vz: NEAR,
        });
      } else if (!aIn && bIn) {
        var t2 = (NEAR - a.vz) / (b.vz - a.vz);
        clipped.push({
          vx: a.vx + (b.vx - a.vx) * t2,
          vy: a.vy + (b.vy - a.vy) * t2,
          vz: NEAR,
        });
        clipped.push(b);
      }
    }
    if (clipped.length < 3) return null;
    var out = [];
    var sumDepth = 0;
    for (var k = 0; k < clipped.length; k++) {
      var c = clipped[k];
      var s = cam.focal / c.vz;
      out.push({ x: cam.hw + c.vx * s, y: cam.hh - c.vy * s, depth: c.vz });
      sumDepth += c.vz;
    }
    return { pts: out, avgDepth: sumDepth / clipped.length };
  }

  function clipAndProjectSeg(cam, x0, y0, z0, x1, y1, z1) {
    var a = toView(cam, x0, y0, z0);
    var b = toView(cam, x1, y1, z1);
    if (a.vz < NEAR && b.vz < NEAR) return null;
    if (a.vz < NEAR) {
      var ta = (NEAR - a.vz) / (b.vz - a.vz);
      a = { vx: a.vx + (b.vx - a.vx) * ta, vy: a.vy + (b.vy - a.vy) * ta, vz: NEAR };
    } else if (b.vz < NEAR) {
      var tb = (NEAR - b.vz) / (a.vz - b.vz);
      b = { vx: b.vx + (a.vx - b.vx) * tb, vy: b.vy + (a.vy - b.vy) * tb, vz: NEAR };
    }
    var sa = cam.focal / a.vz;
    var sb = cam.focal / b.vz;
    return {
      x0: cam.hw + a.vx * sa,
      y0: cam.hh - a.vy * sa,
      x1: cam.hw + b.vx * sb,
      y1: cam.hh - b.vy * sb,
    };
  }

  function pushSegmentedWall(boxes, x0, z0, x1, z1, y0, y1, color, stroke, segLen) {
    var dx = x1 - x0;
    var dz = z1 - z0;
    var len = Math.max(Math.abs(dx), Math.abs(dz));
    var stepSize = segLen || (state.wallT > 0.3 ? 0.95 : 2.2);
    var steps = Math.max(1, Math.ceil(len / stepSize));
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
        bias: 0,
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
      depthBias: o.depthBias || 0,
      rotY: o.rotY || 0,
      pivX: o.pivX !== undefined ? o.pivX : (x0 + x1) * 0.5,
      pivZ: o.pivZ !== undefined ? o.pivZ : (z0 + z1) * 0.5,
    });
  }

  function buildScene() {
    var wallT = state.wallT;
    var isFull = wallT > 0.45;
    var WALL_H = 1.46 + (2.75 - 1.46) * wallT;
    var WIN_TOP = isFull ? 2.42 : WALL_H - 0.06;
    var BAL_WIN_TOP = isFull ? 2.52 : WALL_H - 0.05;
    var DOOR_H = isFull ? 2.15 : WALL_H - 0.12;
    var TALL_H = isFull ? 2.68 : WALL_H - 0.06;
    var EXT_T = 0.16;
    var WALL_C = '#F5F1EB';
    var GLASS_C = isFull ? '#D7E8F2' : '#C6DCE6';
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

    // 室内模式吊顶面（仅在第一人称室内视角绘制，含 3500K 回字形暖光灯槽提示）
    var ceilings = [];
    if (isFull) {
      for (var cfi = 0; cfi < floors.length; cfi++) {
        var fItem = floors[cfi];
        ceilings.push({
          x0: fItem.x0, z0: fItem.z0, x1: fItem.x1, z1: fItem.z1,
          y: WALL_H,
          color: '#F7F4EE',
        });
      }
    }

    var boxes = [];

    // 紧贴真实轮廓的建筑薄底座（俯视模式显示，室内模式略过以减少绘制干扰）
    if (!isFull) {
      pushBox(boxes, 0.96, -0.22, -0.18, 4.28, 0, 3.60, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, 4.05, -0.22, 0.54, 8.60, 0, 5.25, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, 8.35, -0.22, 1.54, 11.74, 0, 5.30, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, 2.70, -0.22, 3.30, 6.84, 0, 7.75, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, 0.96, -0.22, 5.38, 3.00, 0, 7.22, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, -0.18, -0.22, 7.42, 6.84, 0, 13.40, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
      pushBox(boxes, 6.54, -0.22, 4.98, 10.60, 0, 12.28, '#E6E0D6', { topColor: '#F3EFE8', stroke: 'rgba(62,59,55,0.16)', bias: -200 });
    }

    // ---------- 外墙与门窗（严格对齐实测尺寸图） ----------
    // 1) 卧室 A 北外墙（z = 0）& 西外墙（x = 1.13）
    pushSegmentedWall(boxes, 1.13, 0, 1.90, EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 1.90, 0, 0, 3.38, 0.42, EXT_T, WALL_C);
    pushBox(boxes, 1.90, 0.42, 0.04, 3.38, WIN_TOP, 0.12, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 2.62, 0.42, 0.03, 2.66, WIN_TOP + 0.02, 0.13, FRAME_C);
    if (isFull) pushSegmentedWall(boxes, 1.90, 0, 3.38, EXT_T, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 3.38, 0, 4.13, EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 0, 1.13 + EXT_T, 3.44, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 4.00, 0, 4.16, 0.84, 0, WALL_H, WALL_C);

    // 2) 厨房与公卫 B 正北外墙（z = 0.72，两者直接紧邻）
    pushSegmentedWall(boxes, 4.13, 0.72, 4.62, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 4.62, 0, 0.72, 6.16, 0.94, 0.72 + EXT_T, WALL_C); // 厨房北窗窗台齐平 94cm 洗切高台
    pushBox(boxes, 4.62, 0.94, 0.76, 6.16, WIN_TOP, 0.84, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 5.37, 0.94, 0.75, 5.41, WIN_TOP, 0.85, FRAME_C);
    if (isFull) pushSegmentedWall(boxes, 4.62, 0.72, 6.16, 0.72 + EXT_T, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 6.16, 0.72, 7.08, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 7.08, 0, 0.72, 7.98, 0.60, 0.72 + EXT_T, WALL_C);
    pushBox(boxes, 7.08, 0.60, 0.76, 7.98, WIN_TOP, 0.84, GLASS_C, { alpha: 0.42, glass: true, stroke: FRAME_C });
    if (isFull) pushSegmentedWall(boxes, 7.08, 0.72, 7.98, 0.72 + EXT_T, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 7.98, 0.72, 8.43, 0.72 + EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 8.27, 0.72, 8.43, 1.84, 0, WALL_H, WALL_C);

    // 3) 卧室 B 北窗 + 东侧山墙窗（双面采光）
    pushSegmentedWall(boxes, 8.43, 1.72, 9.20, 1.72 + EXT_T, 0, WALL_H, WALL_C);
    pushBox(boxes, 9.20, 0, 1.72, 10.76, 0.42, 1.72 + EXT_T, WALL_C);
    pushBox(boxes, 9.20, 0.42, 1.76, 10.76, WIN_TOP, 1.84, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 9.96, 0.42, 1.75, 10.00, WIN_TOP, 1.85, FRAME_C);
    if (isFull) pushSegmentedWall(boxes, 9.20, 1.72, 10.76, 1.72 + EXT_T, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.76, 1.72, 11.56, 1.72 + EXT_T, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 11.40, 1.72, 11.56, 2.52, 0, WALL_H, WALL_C);
    pushBox(boxes, 11.40, 0, 2.52, 11.56, 0.42, 4.18, WALL_C);
    pushBox(boxes, 11.44, 0.42, 2.52, 11.52, WIN_TOP, 4.18, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    if (isFull) pushSegmentedWall(boxes, 11.40, 2.52, 11.56, 4.18, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 11.40, 4.18, 11.56, 5.13, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.43, 4.97, 11.56, 5.13, 0, WALL_H, WALL_C);

    // 4) 主卫 A + 主卧 C 东外墙与南向 L 型转角大飘窗（x = 10.43, z = 12.10）
    pushSegmentedWall(boxes, 10.27, 5.13, 10.43, 5.62, 0, WALL_H, WALL_C);
    pushBox(boxes, 10.27, 0, 5.62, 10.43, 0.56, 6.56, WALL_C);
    pushBox(boxes, 10.31, 0.56, 5.62, 10.39, WIN_TOP, 6.56, GLASS_C, { alpha: 0.42, glass: true, stroke: FRAME_C });
    if (isFull) pushSegmentedWall(boxes, 10.27, 5.62, 10.43, 6.56, WIN_TOP, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 10.27, 6.56, 10.43, 10.25, 0, WALL_H, WALL_C);
    // 主卧南向 L 型转角大飘窗（东段 + 南段 + 飘窗台）
    pushBox(boxes, 9.90, 0, 10.25, 10.43, 0.46, 12.10, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 7.50, 0, 11.55, 10.43, 0.46, 12.10, '#EFEAE2', { topColor: '#FAF8F5' });
    pushBox(boxes, 10.33, 0.46, 10.25, 10.41, WIN_TOP, 12.06, GLASS_C, { alpha: 0.32, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.50, 0.46, 12.00, 10.41, WIN_TOP, 12.08, GLASS_C, { alpha: 0.32, glass: true, stroke: FRAME_C });
    pushBox(boxes, 10.31, 0.46, 11.98, 10.42, WIN_TOP, 12.09, FRAME_C);
    if (isFull) {
      pushSegmentedWall(boxes, 10.27, 10.25, 10.43, 12.10, WIN_TOP, WALL_H, WALL_C);
      pushSegmentedWall(boxes, 7.50, 11.94, 10.43, 12.10, WIN_TOP, WALL_H, WALL_C);
    }
    pushSegmentedWall(boxes, 6.68, 11.94, 7.50, 12.10, 0, WALL_H, WALL_C);

    // 5) 中左侧西墙：餐厅西墙 2.11m 实墙（z: 3.44..5.55）+ 独立玄关入户门（宽约 1.49m）+ 卧室 D 西实墙
    pushSegmentedWall(boxes, 1.13, 3.28, 2.95, 3.44, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 2.80, 3.44, 2.96, 5.65, 0, WALL_H, WALL_C);
    // 独立玄关北墙、西侧入户防盗门（深胡桃木色）、南墙
    pushSegmentedWall(boxes, 1.13, 5.45, 2.96, 5.61, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 5.55, 1.29, 5.76, 0, WALL_H, WALL_C);
    pushBox(boxes, 1.15, 0, 5.76, 1.27, DOOR_H, 6.82, WALNUT, { topColor: WALNUT_L }); // 西侧入户门
    if (isFull) pushSegmentedWall(boxes, 1.13, 5.76, 1.29, 6.82, DOOR_H, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 6.82, 1.29, 7.08, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 6.96, 2.85, 7.10, 0, WALL_H, WALL_C);
    // 卧室 D 西北转角与整面西实墙（x = 0，z: 7.58 -> 13.22）
    pushSegmentedWall(boxes, 0, 7.46, 1.29, 7.62, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 1.13, 7.04, 1.29, 7.62, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 0, 7.58, EXT_T, 13.22, 0, WALL_H, WALL_C);

    // 6) 封后南阳台（6.68m × 1.65m，x: 0..6.68, z = 13.22）：高透全景大玻璃 + 轻盈白纱帘
    pushBox(boxes, 0.16, 0, 13.06, 6.68, 0.34, 13.22, '#EFECE6');
    var winSpan = [0.16, 1.55, 3.40, 5.20, 6.68];
    for (var wi = 0; wi < winSpan.length - 1; wi++) {
      pushBox(boxes, winSpan[wi] + 0.03, 0.34, 13.10, winSpan[wi + 1] - 0.03, BAL_WIN_TOP, 13.18, GLASS_C, { alpha: 0.24, glass: true, stroke: FRAME_C });
      pushBox(boxes, winSpan[wi], 0.34, 13.08, winSpan[wi] + 0.045, BAL_WIN_TOP + 0.01, 13.20, FRAME_C);
    }
    pushBox(boxes, 6.635, 0.34, 13.08, 6.68, BAL_WIN_TOP + 0.01, 13.20, FRAME_C);
    pushBox(boxes, 0.16, BAL_WIN_TOP - 0.02, 13.08, 6.68, BAL_WIN_TOP + 0.03, 13.20, FRAME_C);
    if (isFull) pushSegmentedWall(boxes, 0.16, 13.06, 6.68, 13.22, BAL_WIN_TOP + 0.03, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 6.56, 11.57, 6.72, 13.22, 0, WALL_H, WALL_C);
    // 轻盈白纱帘（中段两侧 + 猫房南窗防晒白纱）
    pushBox(boxes, 0.94, 0.04, 12.95, 1.48, BAL_WIN_TOP - 0.02, 13.04, SHEER_C, { alpha: 0.56, stroke: 'rgba(180,173,164,0.35)' });
    pushBox(boxes, 4.86, 0.04, 12.95, 5.32, BAL_WIN_TOP - 0.02, 13.04, SHEER_C, { alpha: 0.56, stroke: 'rgba(180,173,164,0.35)' });
    pushBox(boxes, 5.42, 0.34, 12.98, 6.46, BAL_WIN_TOP - 0.02, 13.04, SHEER_C, { alpha: 0.30, stroke: 'rgba(180,173,164,0.28)' });

    // ---------- 内隔墙与房门 ----------
    var doorArcs = [];
    // 卧室 A 南侧入户门洞与实心门扇（x: 2.95..4.07, z: 3.32..3.44，闭合态使餐厨背景整洁利落）
    pushSegmentedWall(boxes, 2.95, 3.32, 3.14, 3.44, 0, WALL_H, WALL_C);
    pushBox(boxes, 3.12, 0, 3.31, 3.17, DOOR_H + 0.04, 3.45, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 3.93, 0, 3.31, 3.98, DOOR_H + 0.04, 3.45, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 3.17, 0.02, 3.35, 3.93, DOOR_H - 0.02, 3.41, '#E6E0D7', { topColor: '#F2EEE8' });
    if (isFull) pushSegmentedWall(boxes, 3.12, 3.32, 3.98, 3.44, DOOR_H, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 3.98, 3.32, 4.07, 3.44, 0, WALL_H, WALL_C);
    // 卧室 A 与厨房隔墙
    pushSegmentedWall(boxes, 4.07, 0.16, 4.19, 3.44, 0, WALL_H, WALL_C);
    // 厨房与公卫 B 隔墙（紧邻正北墙）
    pushSegmentedWall(boxes, 6.62, 0.84, 6.74, 3.44, 0, WALL_H, WALL_C);
    // 厨房南侧短墙（x: 5.98..6.68），西侧留 1.79m 宽口安装极窄黑框三联动玻璃移门
    pushSegmentedWall(boxes, 5.98, 3.36, 6.68, 3.48, 0, WALL_H, WALL_C);
    // 厨房南侧极窄黑框三联动玻璃移门（x: 4.19..5.98, z: 3.37..3.47）
    var kDoorTop = isFull ? 2.38 : WALL_H - 0.04;
    if (isFull) pushSegmentedWall(boxes, 4.19, 3.36, 5.98, 3.48, kDoorTop, WALL_H, WALL_C); // 门楣过梁
    pushBox(boxes, 4.19, kDoorTop - 0.04, 3.36, 5.98, kDoorTop, 3.48, FRAME_C); // 三联动吊轨黑框
    pushBox(boxes, 4.19, 0.01, 3.37, 4.23, kDoorTop, 3.47, FRAME_C); // 左竖框
    pushBox(boxes, 5.94, 0.01, 3.37, 5.98, kDoorTop, 3.47, FRAME_C); // 右竖框
    // 三扇极窄黑框联动玻璃（平时全推开收纳于东侧，保留清晰三联层次且透见中厨高低台面）
    var kSlidePanels = [
      { x0: 5.36, x1: 5.95, z: 3.38 },
      { x0: 5.18, x1: 5.77, z: 3.415 },
      { x0: 4.98, x1: 5.57, z: 3.45 },
    ];
    for (var ksi = 0; ksi < kSlidePanels.length; ksi++) {
      var kp = kSlidePanels[ksi];
      pushBox(boxes, kp.x0, 0.03, kp.z, kp.x1, kDoorTop - 0.04, kp.z + 0.018, GLASS_C, { alpha: 0.24, glass: true, stroke: FRAME_C });
      pushBox(boxes, kp.x0, 0.02, kp.z - 0.004, kp.x0 + 0.024, kDoorTop - 0.04, kp.z + 0.022, FRAME_C);
      pushBox(boxes, kp.x1 - 0.024, 0.02, kp.z - 0.004, kp.x1, kDoorTop - 0.04, kp.z + 0.022, FRAME_C);
    }

    // 公卫 B 东墙 + 卧室 B 西墙与西南角约 0.85m 内开房门（北墙段按西桌末端 z=3.34 切分防透视遮挡）
    pushSegmentedWall(boxes, 8.37, 0.84, 8.49, 1.88, 0, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 8.37, 1.88, 8.49, 3.34, 0, WALL_H, WALL_C, null, 0.75);
    pushBox(boxes, 8.37, 0, 3.34, 8.49, WALL_H, 3.60, WALL_C, { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.22)', depthBias: 0.35 });
    pushBox(boxes, 8.36, 0, 3.58, 8.50, DOOR_H + 0.04, 3.63, WALNUT, { topColor: WALNUT_L, depthBias: 0.35 }); // 卧室 B 门北框
    pushBox(boxes, 8.36, 0, 4.43, 8.50, DOOR_H + 0.04, 4.48, WALNUT, { topColor: WALNUT_L, depthBias: 0.35 }); // 卧室 B 门南框
    pushBox(boxes, 8.36, DOOR_H, 3.58, 8.50, WALL_H, 4.48, WALL_C, { depthBias: 0.35 }); // 门楣过梁
    var bDoorRot = isFull ? -Math.PI * 0.5 : -0.78; // 室内机位门扇闭合贴墙不遮挡西南入口视角，鸟瞰保留内开弧线示意
    pushBox(boxes, 8.48, 0.02, 4.42, 9.30, DOOR_H - 0.02, 4.48, '#A99079', { topColor: '#C2AA93', rotY: bDoorRot, pivX: 8.49, pivZ: 4.45, depthBias: isFull ? 0.40 : 0 }); // 西南内开门扇
    pushBox(boxes, 9.14, 0.92, 4.40, 9.22, 0.98, 4.50, FRAME_C, { rotY: bDoorRot, pivX: 8.49, pivZ: 4.45, depthBias: isFull ? 0.38 : 0 }); // 门把手
    pushSegmentedWall(boxes, 8.37, 4.46, 8.49, 5.13, 0, WALL_H, WALL_C);
    doorArcs.push({ hx: 8.49, hz: 4.45, r: 0.84, a0: -Math.PI * 0.5, a1: 0 });

    // 公卫干湿二分离：磨砂/长虹玻璃隔断与门（z = 2.48..2.54）
    pushBox(boxes, 6.74, 0.02, 2.48, 7.56, TALL_H, 2.54, GLASS_C, { alpha: 0.42, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.56, 0.02, 2.49, 8.36, TALL_H - 0.02, 2.53, '#DAE5EA', { alpha: 0.36, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.54, 0.02, 2.47, 7.59, TALL_H, 2.55, FRAME_C);

    // 主卫 A 北墙（兼卧室 B 南墙）
    pushSegmentedWall(boxes, 6.68, 5.07, 10.43, 5.19, 0, WALL_H, WALL_C);
    // 主卫/主卧隔墙：北墙中偏左留无遮挡内开主卫门洞+门框+半开木门扇（x=7.36..8.16）
    pushSegmentedWall(boxes, 6.74, 6.92, 7.36, 7.04, 0, WALL_H, WALL_C);
    pushBox(boxes, 7.34, 0, 6.91, 7.40, DOOR_H + 0.04, 7.05, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 8.14, 0, 6.91, 8.20, DOOR_H + 0.04, 7.05, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 7.34, DOOR_H, 6.91, 8.20, WALL_H, 7.05, WALL_C);
    pushBox(boxes, 7.39, 0.02, 6.93, 8.15, DOOR_H - 0.02, 6.99, '#A99079', { topColor: '#C2AA93', rotY: -0.96, pivX: 7.39, pivZ: 6.96 });
    pushBox(boxes, 7.98, 0.92, 6.91, 8.06, 0.98, 7.01, FRAME_C, { rotY: -0.96, pivX: 7.39, pivZ: 6.96 });
    pushSegmentedWall(boxes, 8.18, 6.92, 10.27, 7.04, 0, WALL_H, WALL_C);
    doorArcs.push({ hx: 7.39, hz: 6.96, r: 0.76, a0: -Math.PI * 0.5, a1: 0 });

    // 主卫/主卧西总隔墙（也是客厅东侧电视墙背墙，留主卧闭合实心门洞）
    pushSegmentedWall(boxes, 6.62, 5.13, 6.74, 7.12, 0, WALL_H, WALL_C);
    pushBox(boxes, 6.63, 0, 7.10, 6.73, DOOR_H + 0.04, 7.14, WALNUT);
    pushBox(boxes, 6.63, 0, 7.88, 6.73, DOOR_H + 0.04, 7.92, WALNUT);
    pushBox(boxes, 6.64, 0, 7.14, 6.72, DOOR_H - 0.02, 7.88, '#9A826E', { topColor: '#B39C88' });
    if (isFull) pushSegmentedWall(boxes, 6.62, 7.12, 6.74, 7.90, DOOR_H, WALL_H, WALL_C);
    pushSegmentedWall(boxes, 6.62, 7.90, 6.74, 11.96, 0, WALL_H, WALL_C);

    // ---------- 可选预留：极窄黑框隐藏轨道移门（默认完全敞开不挡大横厅） ----------
    var p = state.doorProgress;
    if (p > 0.02) {
      pushBox(boxes, 2.94, TALL_H - 0.03, 7.58, 3.01, TALL_H + 0.02, 11.55, FRAME_C);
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
        pushBox(boxes, px, 0.04, pz0, px + 0.026, TALL_H - 0.04, pz1, GLASS_C, { alpha: 0.32 * p + 0.08, glass: true, stroke: FRAME_C });
        pushBox(boxes, px - 0.005, 0.02, pz0, px + 0.032, TALL_H - 0.03, pz0 + 0.032, FRAME_C);
        pushBox(boxes, px - 0.005, 0.02, pz1 - 0.032, px + 0.032, TALL_H - 0.03, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, TALL_H - 0.06, pz0, px + 0.032, TALL_H - 0.03, pz1, FRAME_C);
        pushBox(boxes, px - 0.005, 0.01, pz0, px + 0.032, 0.04, pz1, FRAME_C);
      }
    }

    // ---------- 63.0㎡ 南向大横厅家具（东墙大电视 + 沙发 + 紧贴沙发背后平行长电竞桌 + 西墙通顶收纳柜） ----------
    // 1) 东墙（x = 6.62 靠主卧侧）：分段暖白/深胡桃木背景墙 + 嵌入式哑光黑框大电视 + 悬浮深灰/黑色低地台（配 3500K 底灯带）
    pushBox(boxes, 6.55, 0.02, 8.05, 6.62, TALL_H, 8.85, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 6.55, 0.02, 8.85, 6.62, TALL_H, 10.45, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 6.55, 0.02, 10.45, 6.62, TALL_H, 11.15, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 6.47, 0.02, 8.10, 6.55, TALL_H - 0.02, 8.85, WALNUT, { topColor: WALNUT_L, depthBias: -0.04 });
    pushBox(boxes, 6.47, 0.02, 10.45, 6.55, TALL_H - 0.02, 11.10, WALNUT, { topColor: WALNUT_L, depthBias: -0.04 });
    pushBox(boxes, 6.10, 0.14, 8.15, 6.52, 0.36, 11.05, '#2E2D2B', { topColor: '#3E3C39', depthBias: -0.05 });
    pushBox(boxes, 6.14, 0.11, 8.20, 6.50, 0.14, 11.00, '#F0D9B1', { stroke: 'rgba(240,217,177,0.4)', depthBias: -0.06 });
    pushBox(boxes, 6.42, 0.62, 8.70, 6.52, isFull ? 1.66 : 1.38, 10.55, '#1B1A18', { topColor: '#2C2A27', stroke: '#141311', depthBias: -0.08 });
    if (isFull) {
      // 3500K 客厅吊顶回字形灯带槽
      pushBox(boxes, 0.45, WALL_H - 0.07, 7.90, 6.35, WALL_H - 0.03, 7.98, '#F3DAB0', { stroke: 'rgba(243,218,176,0.45)' });
      pushBox(boxes, 0.45, WALL_H - 0.07, 11.35, 6.35, WALL_H - 0.03, 11.43, '#F3DAB0', { stroke: 'rgba(243,218,176,0.45)' });
      pushBox(boxes, 6.27, WALL_H - 0.07, 7.98, 6.35, WALL_H - 0.03, 11.35, '#F3DAB0', { stroke: 'rgba(243,218,176,0.45)' });
    }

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
    pushBox(boxes, 0.18, 0.02, 7.68, 0.70, 0.08, 11.36, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 0.18, 0.08, 7.68, 0.70, TALL_H - 0.04, 8.86, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 0.18, 0.08, 8.86, 0.70, 0.72, 10.20, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 0.18, 0.72, 8.86, 0.34, isFull ? 2.02 : WALL_H - 0.16, 10.20, '#E8CFA6', { stroke: 'rgba(110,83,62,0.35)' });
    pushBox(boxes, 0.18, 1.12, 8.86, 0.66, 1.17, 10.20, WALNUT, { topColor: WALNUT_L });
    if (isFull) {
      pushBox(boxes, 0.18, 1.56, 8.86, 0.66, 1.61, 10.20, WALNUT, { topColor: WALNUT_L });
      pushBox(boxes, 0.18, 2.02, 8.86, 0.70, TALL_H - 0.04, 10.20, CREAM, { topColor: '#FFFFFF' });
    } else {
      pushBox(boxes, 0.18, WALL_H - 0.18, 8.86, 0.70, WALL_H - 0.08, 10.20, WALNUT, { topColor: WALNUT_L });
    }
    pushBox(boxes, 0.18, 0.08, 10.20, 0.70, TALL_H - 0.04, 11.36, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 0.18, TALL_H - 0.04, 7.68, 0.70, TALL_H, 11.36, WALNUT, { topColor: WALNUT_L });

    // 5) 餐厅方案 A：西墙 2.11m 咖啡水吧餐边柜 + 正中「紧凑岛台 + 深胡桃木餐桌一体」
    // 5a) 西墙咖啡水吧餐边柜（贴 x = 2.96 黄金实墙，z: 3.48..5.52 宽 2.04m × 深 0.54m，台面高 85–86cm 照顾 159cm 冲咖啡）
    pushBox(boxes, 2.97, 0.02, 3.48, 3.44, 0.09, 5.52, '#3C2D22'); // 踢脚内收
    pushBox(boxes, 2.97, 0.09, 3.48, 3.50, 0.82, 5.52, WALNUT, { topColor: WALNUT_L }); // 深胡桃木下柜体
    pushBox(boxes, 2.97, 0.82, 3.48, 3.51, 0.86, 5.52, '#F4F1EC', { topColor: '#FFFFFF' }); // 86cm 微水泥/岩板水吧台面
    // 中空操作台（高 58cm，y: 0.86..1.44）+ 深胡桃木背板 + 电力轨道插座 + 3500K 隐藏灯带
    pushBox(boxes, 2.97, 0.86, 3.48, 3.04, isFull ? 1.46 : WALL_H - 0.06, 5.52, '#513B2C', { topColor: WALNUT_L });
    pushBox(boxes, 3.04, 0.98, 3.62, 3.08, 1.04, 4.92, FRAME_C, { depthBias: -0.02 }); // 独立 4㎡ 专线哑光黑电力轨道插座
    pushBox(boxes, 3.04, isFull ? 1.42 : WALL_H - 0.10, 3.54, 3.46, isFull ? 1.46 : WALL_H - 0.06, 5.46, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' }); // 3500K 隐藏灯带
    // 水吧台面核心器具：意式半自动咖啡机 + 磨豆机/直饮管线机 + 28cm 迷你洗杯槽
    pushBox(boxes, 3.08, 0.86, 3.72, 3.44, 1.24, 4.10, '#2B2927', { topColor: '#484542' }); // 意式咖啡机机身
    pushBox(boxes, 3.42, 0.94, 3.82, 3.48, 1.12, 4.00, '#8C8780'); // 冲煮头与压力表
    pushBox(boxes, 3.12, 0.86, 4.24, 3.36, 1.18, 4.46, '#3B3936', { topColor: '#56524E' }); // 磨豆机/管线机
    pushBox(boxes, 3.10, 0.85, 4.74, 3.42, 0.89, 5.08, '#DCD9D3', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' }); // 28cm 迷你洗杯槽
    pushBox(boxes, 3.04, 0.89, 4.89, 3.11, 1.08, 4.94, FRAME_C); // 极简黑直饮龙头
    // 西墙水吧柜上柜（室内模式全高暖白无拉手通顶吊柜；俯视模式保留轻薄胡桃木收口框以免遮挡水吧台面）
    if (isFull) {
      pushBox(boxes, 2.97, 1.46, 3.48, 3.48, TALL_H - 0.04, 4.16, CREAM, { topColor: '#FFFFFF' });
      pushBox(boxes, 2.97, 1.46, 4.16, 3.48, TALL_H - 0.04, 4.84, CREAM, { topColor: '#FFFFFF' });
      pushBox(boxes, 2.97, 1.46, 4.84, 3.48, TALL_H - 0.04, 5.52, CREAM, { topColor: '#FFFFFF' });
      pushBox(boxes, 2.97, TALL_H - 0.04, 3.48, 3.50, TALL_H, 5.52, WALNUT, { topColor: WALNUT_L });
    } else {
      pushBox(boxes, 2.97, WALL_H - 0.07, 3.48, 3.50, WALL_H - 0.03, 5.52, WALNUT, { topColor: WALNUT_L });
    }

    // 5b) 餐厅正中「紧凑岛台 + 深胡桃木餐桌一体」（总长 2.30m × 宽 0.85m，x: 4.68..5.53, z: 4.52..6.82，四周过道 1.08–1.18m+）
    // 北端紧凑岛台：0.85m × 0.85m，高 87cm（z: 4.52..5.37）
    pushBox(boxes, 4.72, 0.02, 4.56, 5.49, 0.08, 5.35, '#3C2D22'); // 岛台踢脚内收
    pushBox(boxes, 4.68, 0.08, 4.52, 5.53, 0.82, 5.37, WALNUT, { topColor: WALNUT_L }); // 深胡桃木岛台主体
    pushBox(boxes, 4.66, 0.82, 4.50, 5.55, 0.87, 5.39, '#F4F1EC', { topColor: '#FFFFFF' }); // 87cm 浅石材/微水泥岛台台面
    pushBox(boxes, 4.84, 0.24, 4.50, 5.37, 0.72, 4.55, '#262422', { stroke: '#4A4743', depthBias: -0.02 }); // 岛台内嵌蒸烤箱/咖啡豆收纳门面
    pushBox(boxes, 5.52, 0.68, 4.68, 5.56, 0.74, 5.20, FRAME_C, { depthBias: -0.02 }); // 岛台侧面哑光黑轨道插座
    // 南端顺接 1.45m × 0.85m 深胡桃木餐桌（高 75cm，z: 5.37..6.82）
    pushBox(boxes, 4.68, 0.70, 5.37, 5.53, 0.75, 6.82, WALNUT, { topColor: WALNUT_L }); // 深胡桃木实木桌面
    pushBox(boxes, 4.80, 0.02, 6.56, 5.41, 0.70, 6.72, '#3C2D22'); // 南端建筑感板式桌脚
    // 4 把意式极简餐椅（西侧 2 把 + 东侧 2 把，不挡玄关与公卫动线）
    var dChairsZ = [5.56, 6.22];
    for (var dci = 0; dci < dChairsZ.length; dci++) {
      var czChair = dChairsZ[dci];
      // 西侧餐椅（面向东）
      pushBox(boxes, 4.24, 0.04, czChair, 4.64, 0.45, czChair + 0.42, STONE, { topColor: '#E8E3DB' });
      pushBox(boxes, 4.22, 0.45, czChair + 0.02, 4.30, 0.82, czChair + 0.40, WALNUT, { topColor: WALNUT_L });
      // 东侧餐椅（面向西）
      pushBox(boxes, 5.57, 0.04, czChair, 5.97, 0.45, czChair + 0.42, STONE, { topColor: '#E8E3DB' });
      pushBox(boxes, 5.91, 0.45, czChair + 0.02, 5.99, 0.82, czChair + 0.40, WALNUT, { topColor: WALNUT_L });
    }
    if (isFull) {
      // 餐厅一字极简暖光吊灯（悬吊在餐岛正上方 y = 1.92m）
      pushBox(boxes, 5.06, 1.92, 4.95, 5.15, 1.97, 6.45, WALNUT, { topColor: WALNUT_L });
      pushBox(boxes, 5.08, 1.90, 5.00, 5.13, 1.92, 6.40, '#F5DFAF', { stroke: 'rgba(245,223,175,0.5)' });
      pushBox(boxes, 5.10, 1.97, 5.15, 5.115, WALL_H, 5.165, FRAME_C);
      pushBox(boxes, 5.10, 1.97, 6.22, 5.115, WALL_H, 6.235, FRAME_C);
    }

    // 6) 封后南阳台三段式重构（6.68m × 1.65m）
    // 6a) 最西端（约 1.30m × 1.65m）：一体式封闭暖白防晒家政区
    pushBox(boxes, 0.18, 0.02, 11.60, 0.84, TALL_H, 12.28, CREAM, { topColor: '#FFFFFF', stroke: 'rgba(110,83,62,0.32)' });
    pushBox(boxes, 0.24, 0.06, 11.65, 0.86, 0.70, 12.23, '#E8E3DC', { topColor: '#F3EFE9' });
    pushBox(boxes, 0.84, 0.20, 11.77, 0.89, 0.54, 12.11, '#2C2B29', { stroke: '#1A1918' });
    pushBox(boxes, 0.88, 0.26, 11.83, 0.90, 0.48, 12.05, '#7E94A0', { alpha: 0.78, glass: true, stroke: '#1F1E1C' });
    pushBox(boxes, 0.24, 0.72, 11.65, 0.86, 1.34, 12.23, '#E8E3DC', { topColor: '#F3EFE9' });
    pushBox(boxes, 0.84, 0.86, 11.77, 0.89, 1.18, 12.11, '#2C2B29', { stroke: '#1A1918' });
    pushBox(boxes, 0.88, 0.92, 11.83, 0.90, 1.12, 12.05, '#7E94A0', { alpha: 0.78, glass: true, stroke: '#1F1E1C' });
    pushBox(boxes, 0.18, 1.34, 11.60, 0.88, TALL_H, 12.28, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 0.18, 0.24, 12.28, 0.82, 0.80, 12.92, CREAM, { topColor: '#F5F2EC' });
    pushBox(boxes, 0.18, 0.80, 12.28, 0.84, 0.86, 12.92, '#F5F2EC', { topColor: '#FFFFFF' });
    pushBox(boxes, 0.28, 0.85, 12.38, 0.74, 0.89, 12.82, '#DCD9D3', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.36)' });
    pushBox(boxes, 0.22, 0.86, 12.58, 0.30, 1.08, 12.63, FRAME_C);
    pushBox(boxes, 0.18, isFull ? 1.56 : 1.16, 12.28, 0.62, TALL_H, 12.92, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 0.28, 0.02, 12.42, 0.76, 0.22, 12.80, '#363431', { topColor: '#4A4743' });
    pushBox(boxes, 0.62, 0.02, 12.46, 0.94, 0.11, 12.76, '#232220', { topColor: '#3E3C38' });

    // 6b) 中偏西开阔段：哑光黑跑步机正面朝东（微偏东北约 15°）直对东墙 85 寸大电视
    var tmPivotX = 2.70, tmPivotZ = 12.36, tmRot = -0.26;
    pushBox(boxes, 1.76, 0.01, 11.88, 3.64, 0.04, 12.84, '#3D3B38', { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
    pushBox(boxes, 1.90, 0.04, 12.02, 3.50, 0.22, 12.70, '#242321', { topColor: '#353431', rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
    pushBox(boxes, 3.24, 0.22, 12.06, 3.36, 1.15, 12.16, FRAME_C, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
    pushBox(boxes, 3.24, 0.22, 12.56, 3.36, 1.15, 12.66, FRAME_C, { rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });
    pushBox(boxes, 3.16, 1.04, 12.04, 3.48, 1.24, 12.68, '#1C1B19', { topColor: '#383633', rotY: tmRot, pivX: tmPivotX, pivZ: tmPivotZ });

    // 6c) 最东端（约 1.20m × 1.65m，x: 5.36..6.56, z: 11.55..13.06）：意式极简深胡桃木 + 极窄黑框玻璃猫房
    var catH = isFull ? 2.66 : WALL_H - 0.04;
    pushBox(boxes, 6.46, 0.02, 11.56, 6.56, catH, 13.04, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 6.36, catH - 0.08, 11.60, 6.46, catH - 0.03, 13.00, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' });
    pushBox(boxes, 5.92, 0.02, 11.66, 6.42, 0.56, 12.14, '#FAF8F4', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.28)' });
    pushBox(boxes, 5.89, 0.16, 11.76, 5.94, 0.44, 12.02, '#3A3835');
    pushBox(boxes, 6.10, 0.02, 12.24, 6.40, 0.18, 12.50, '#EFECE6', { topColor: '#C6DCE6' });
    pushBox(boxes, 6.12, 0.46, 12.56, 6.46, 0.51, 12.92, WALNUT_L, { topColor: '#8B6B54' });
    pushBox(boxes, 6.12, 0.92, 12.12, 6.46, 0.97, 12.54, WALNUT_L, { topColor: '#8B6B54' });
    pushBox(boxes, 6.10, isFull ? 1.46 : 1.02, 11.68, 6.46, isFull ? 1.84 : 1.32, 12.08, WALNUT, { topColor: WALNUT_L });
    if (isFull) {
      pushBox(boxes, 6.12, 1.98, 12.30, 6.46, 2.04, 12.82, WALNUT_L, { topColor: '#8B6B54' }); // 高位观景猫跳板
    }
    pushBox(boxes, 5.36, 0.02, 11.55, 6.56, 0.05, 11.60, FRAME_C);
    pushBox(boxes, 5.36, catH - 0.04, 11.55, 6.56, catH, 11.60, FRAME_C);
    pushBox(boxes, 5.36, 0.05, 11.56, 6.56, catH - 0.04, 11.59, GLASS_C, { alpha: 0.24, glass: true, stroke: FRAME_C });
    pushBox(boxes, 5.94, 0.02, 11.55, 5.98, catH, 11.60, FRAME_C);
    pushBox(boxes, 5.36, 0.02, 11.55, 5.41, 0.05, 13.05, FRAME_C);
    pushBox(boxes, 5.36, catH - 0.04, 11.55, 5.41, catH, 13.05, FRAME_C);
    pushBox(boxes, 5.36, 0.02, 11.55, 5.41, catH, 11.60, FRAME_C);
    pushBox(boxes, 5.36, 0.02, 12.22, 5.41, catH, 12.26, FRAME_C);
    pushBox(boxes, 5.37, 0.05, 11.60, 5.40, catH - 0.04, 13.04, GLASS_C, { alpha: 0.24, glass: true, stroke: FRAME_C });
    pushBox(boxes, 5.34, 0.10, 12.40, 5.42, 0.34, 12.64, FRAME_C);

    // ---------- 独立玄关家具（中左西墙） ----------
    pushBox(boxes, 1.48, 0.16, 5.62, 2.74, TALL_H, 6.04, CREAM, { topColor: '#FFFFFF' }); // 玄关通顶鞋柜（底留空 16cm）
    pushBox(boxes, 1.56, 0.02, 6.62, 2.52, 0.45, 6.94, WALNUT, { topColor: WALNUT_L }); // 换鞋凳

    // ---------- 右上角卧室 B（10.7㎡，3.13m × 3.41m）主方案 B2：L 型双电动升降桌书房 + 1.5m 折叠沙发床 + 通顶换季衣柜 ----------
    // 1) 北窗 + 东窗柔光白纱帘（防正午天空反光且保持双面通透采光）
    pushBox(boxes, 9.18, 0.42, 1.85, 9.42, WIN_TOP - 0.02, 1.90, SHEER_C, { alpha: 0.44, stroke: 'rgba(180,173,164,0.32)' });
    pushBox(boxes, 10.54, 0.42, 1.85, 10.76, WIN_TOP - 0.02, 1.90, SHEER_C, { alpha: 0.44, stroke: 'rgba(180,173,164,0.32)' });
    pushBox(boxes, 11.34, 0.42, 2.52, 11.39, WIN_TOP - 0.02, 2.74, SHEER_C, { alpha: 0.44, stroke: 'rgba(180,173,164,0.32)' });
    pushBox(boxes, 11.34, 0.42, 3.96, 11.39, WIN_TOP - 0.02, 4.18, SHEER_C, { alpha: 0.44, stroke: 'rgba(180,173,164,0.32)' });

    // 2) 西北角 L 型双电动升降桌：北窗主桌（1.65–1.75m 跨北窗正对远景）+ 西墙副桌（1.40–1.45m×0.65m，距西南门留 26cm 缓冲）
    var deskTopC = '#F3EFE8';
    var deskLegC = '#2C2A28';
    // 2a) 北窗主电动升降桌（哑白/浅暖灰桌面 + 升降 T 型桌腿 + 桌下理线槽 + 带鱼屏/双屏与桌面音响）
    pushBox(boxes, 9.25, 0.02, 2.22, 9.32, 0.72, 2.30, deskLegC, { depthBias: 0.65 }); // 左电动升降立柱
    pushBox(boxes, 9.24, 0.02, 2.00, 9.33, 0.05, 2.54, deskLegC, { depthBias: 0.65 }); // 左底座脚
    pushBox(boxes, 10.58, 0.02, 2.22, 10.65, 0.72, 2.30, deskLegC, { depthBias: 0.65 }); // 右电动升降立柱
    pushBox(boxes, 10.57, 0.02, 2.00, 10.66, 0.05, 2.54, deskLegC, { depthBias: 0.65 }); // 右底座脚
    pushBox(boxes, 9.36, 0.62, 1.97, 10.54, 0.71, 2.09, '#3A3835', { depthBias: 0.65 }); // 桌下隐藏理线槽
    pushBox(boxes, 9.15, 0.72, 1.91, 10.75, 0.76, 2.62, deskTopC, { topColor: '#FAF8F4', depthBias: -0.02 }); // 主桌桌面
    pushBox(boxes, 9.52, 0.76, 2.24, 10.36, 0.775, 2.54, WALNUT, { topColor: WALNUT_L, depthBias: -0.10 }); // 深胡桃木皮质桌垫
    pushBox(boxes, 9.72, 0.775, 2.32, 10.16, 0.795, 2.46, '#2C2A28', { depthBias: -0.14 }); // 机械键盘
    pushBox(boxes, 9.91, 0.76, 1.98, 9.97, 1.04, 2.03, '#2B2927', { depthBias: -0.08 }); // 显示器支架臂
    pushBox(boxes, 9.50, 0.87, 2.02, 10.38, 1.24, 2.07, '#1B1A19', { topColor: '#2E2C2A', stroke: '#141311', depthBias: -0.12 }); // 带鱼屏/双联屏机身
    pushBox(boxes, 9.53, 0.89, 2.065, 10.35, 1.22, 2.08, '#2E3A47', { stroke: 'rgba(255,255,255,0.22)', depthBias: -0.14 }); // 主屏显示面
    pushBox(boxes, 9.24, 0.76, 1.98, 9.38, 0.98, 2.12, '#2B2927', { topColor: WALNUT_L, depthBias: -0.10 }); // 左桌面音响
    pushBox(boxes, 10.50, 0.76, 1.98, 10.64, 0.98, 2.12, '#2B2927', { topColor: WALNUT_L, depthBias: -0.10 }); // 右桌面音响
    // 主桌人体工学椅（朝北轻推贴桌，释放中央 1.7m+ 开阔活动区）
    pushBox(boxes, 9.96, 0.04, 2.68, 10.38, 0.08, 3.06, '#2D2B29', { depthBias: 0.55 }); // 五星轮底盘
    pushBox(boxes, 10.14, 0.08, 2.84, 10.20, 0.44, 2.90, '#3B3936', { depthBias: 0.55 }); // 气杆
    pushBox(boxes, 9.96, 0.44, 2.66, 10.38, 0.50, 3.04, '#3A3835', { topColor: '#524E4A', depthBias: -0.02 }); // 坐垫
    pushBox(boxes, 9.98, 0.50, 2.98, 10.36, 0.98, 3.05, '#2C2A28', { topColor: '#413E3B', depthBias: -0.08 }); // 椅背

    // 2b) 西墙副电动升降桌（1.41m×0.64m，与主桌 L 型拼合，南端距西南门框留足 26cm 缓冲）
    pushBox(boxes, 8.79, 0.02, 2.04, 8.87, 0.72, 2.11, deskLegC, { depthBias: 0.65 }); // 北升降立柱
    pushBox(boxes, 8.59, 0.02, 2.03, 9.07, 0.05, 2.12, deskLegC, { depthBias: 0.65 }); // 北底座脚
    pushBox(boxes, 8.79, 0.02, 3.14, 8.87, 0.72, 3.21, deskLegC, { depthBias: 0.72 }); // 南升降立柱
    pushBox(boxes, 8.59, 0.02, 3.13, 9.07, 0.05, 3.22, deskLegC, { depthBias: 0.72 }); // 南底座脚
    pushBox(boxes, 8.51, 0.72, 1.91, 9.15, 0.76, 3.32, deskTopC, { topColor: '#FAF8F4', depthBias: -0.06 }); // 副桌桌面
    pushBox(boxes, 8.56, 0.76, 1.97, 8.78, 1.15, 2.34, '#242220', { topColor: '#373532', depthBias: -0.12 }); // 角落哑黑主机箱
    pushBox(boxes, 8.56, 0.87, 2.58, 8.61, 1.22, 3.12, '#1B1A19', { topColor: '#2E2C2A', stroke: '#141311', depthBias: -0.14 }); // 副桌单屏机身
    pushBox(boxes, 8.605, 0.89, 2.61, 8.62, 1.20, 3.09, '#2E3A47', { stroke: 'rgba(255,255,255,0.22)', depthBias: -0.16 }); // 副屏显示面
    pushBox(boxes, 8.55, 0.76, 2.83, 8.60, 0.94, 2.88, '#2B2927', { depthBias: -0.12 }); // 副屏底座
    pushBox(boxes, 8.82, 0.76, 2.68, 8.95, 0.785, 3.04, '#2C2A28', { depthBias: -0.16 }); // 副桌键盘
    // 副桌人体工学椅（轻推贴西桌，与主桌椅错位留足间距）
    pushBox(boxes, 9.12, 0.04, 2.78, 9.48, 0.08, 3.14, '#2D2B29', { depthBias: 0.55 }); // 五星轮底盘
    pushBox(boxes, 9.27, 0.08, 2.93, 9.33, 0.44, 2.99, '#3B3936', { depthBias: 0.55 }); // 气杆
    pushBox(boxes, 9.10, 0.44, 2.78, 9.48, 0.50, 3.14, '#3A3835', { topColor: '#524E4A', depthBias: -0.02 }); // 坐垫
    pushBox(boxes, 9.42, 0.50, 2.80, 9.49, 0.96, 3.12, '#2C2A28', { topColor: '#413E3B', depthBias: -0.08 }); // 椅背
    // 西实墙上方双层极简胡桃木/暖白展示隔板
    var shelfY1 = isFull ? 1.50 : 1.16;
    pushBox(boxes, 8.50, shelfY1, 2.02, 8.74, shelfY1 + 0.04, 3.24, WALNUT, { topColor: WALNUT_L, depthBias: -0.02 }); // 下层隔板
    pushBox(boxes, 8.53, shelfY1 + 0.04, 2.18, 8.70, shelfY1 + 0.24, 2.42, '#EAE4DA', { topColor: '#F7F4EE', depthBias: -0.10 }); // 精装书组
    pushBox(boxes, 8.54, shelfY1 + 0.04, 2.78, 8.69, shelfY1 + 0.20, 3.06, '#D8CFC3', { topColor: '#EAE4DA', depthBias: -0.10 }); // 收纳展示盒
    if (isFull) {
      pushBox(boxes, 8.50, 1.90, 2.02, 8.74, 1.94, 3.24, CREAM, { topColor: '#FFFFFF', depthBias: -0.02 }); // 上层暖白隔板
      pushBox(boxes, 8.53, 1.94, 2.26, 8.69, 2.16, 2.54, WALNUT_L, { topColor: '#8B6B54', depthBias: -0.10 }); // 上层木质摆件/书立
      pushBox(boxes, 8.54, 1.94, 2.84, 8.68, 2.12, 3.04, '#3A3835', { depthBias: -0.10 }); // 上层外设展示件
    }

    // 3) 东北角窗边窄高书架/外设展示柜（0.61m×0.35m×1.96m，不挡北窗与东窗）
    var shelfCabH = isFull ? 1.96 : 1.38;
    pushBox(boxes, 10.77, 0.02, 1.90, 11.38, 0.66, 2.25, CREAM, { topColor: '#FFFFFF' }); // 下段封闭暖白柜
    pushBox(boxes, 10.77, 0.66, 1.90, 11.38, shelfCabH, 1.95, WALNUT, { topColor: WALNUT_L, depthBias: 0.06 }); // 上段胡桃木背板
    pushBox(boxes, 10.77, 0.66, 1.90, 10.81, shelfCabH, 2.25, CREAM, { topColor: '#FFFFFF' }); // 左侧板
    pushBox(boxes, 11.34, 0.66, 1.90, 11.38, shelfCabH, 2.25, CREAM, { topColor: '#FFFFFF' }); // 右侧板
    pushBox(boxes, 10.77, shelfCabH - 0.04, 1.90, 11.38, shelfCabH, 2.25, CREAM, { topColor: '#FFFFFF' }); // 顶板
    pushBox(boxes, 10.81, 1.02, 1.95, 11.34, 1.05, 2.24, CREAM, { topColor: '#FFFFFF' }); // 隔板 1
    pushBox(boxes, 10.86, 0.68, 1.99, 11.24, 0.94, 2.18, '#EFEAE2', { topColor: '#FAF8F4', depthBias: -0.06 }); // 展示书目
    if (isFull) {
      pushBox(boxes, 10.81, 1.38, 1.95, 11.34, 1.41, 2.24, CREAM, { topColor: '#FFFFFF' }); // 隔板 2
      pushBox(boxes, 10.81, 1.72, 1.95, 11.34, 1.75, 2.24, CREAM, { topColor: '#FFFFFF' }); // 隔板 3
      pushBox(boxes, 10.83, 1.69, 1.97, 11.32, 1.72, 2.02, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)', depthBias: -0.04 }); // 3500K 暖光层板灯带
      pushBox(boxes, 10.88, 1.06, 2.00, 11.12, 1.29, 2.18, '#D5CCC0', { depthBias: -0.06 }); // 展示收纳盒
      pushBox(boxes, 11.15, 1.06, 2.02, 11.30, 1.26, 2.17, '#343230', { depthBias: -0.06 }); // 键盘/外设展示
      pushBox(boxes, 10.88, 1.42, 2.00, 11.26, 1.64, 2.18, '#EAE4DA', { depthBias: -0.06 }); // 上层书籍
    }

    // 4) 南墙西段（西南进门右手边，避开内开门开启半径）：1.18m×0.57m 极简无拉手哑光暖白通顶换季衣柜
    pushBox(boxes, 8.51, 0.02, 4.49, 9.69, 0.07, 5.06, WALNUT, { topColor: WALNUT_L }); // 踢脚线收口
    pushBox(boxes, 8.51, 0.07, 4.49, 9.10, TALL_H, 5.06, CREAM, { topColor: '#FFFFFF' }); // 换季衣柜西扇（通顶）
    pushBox(boxes, 9.10, 0.07, 4.49, 9.69, TALL_H, 5.06, CREAM, { topColor: '#FFFFFF' }); // 换季衣柜东扇（通顶）

    // 5) 东南角/东窗南段（落位 A）：1.5m 折叠沙发床（浅暖米白布艺 + 深胡桃木实木框架，收起深约 0.90m，释放 1.7m+ 中央活动区）
    pushBox(boxes, 10.48, 0.02, 2.96, 10.54, 0.12, 3.02, WALNUT, { depthBias: 0.24 }); // 沙发床实木前北脚
    pushBox(boxes, 10.48, 0.02, 4.38, 10.54, 0.12, 4.44, WALNUT, { depthBias: 0.24 }); // 沙发床实木前南脚
    pushBox(boxes, 11.24, 0.02, 2.96, 11.30, 0.12, 3.02, WALNUT, { depthBias: 0.24 }); // 沙发床实木后北脚
    pushBox(boxes, 11.24, 0.02, 4.38, 11.30, 0.12, 4.44, WALNUT, { depthBias: 0.24 }); // 沙发床实木后南脚
    pushBox(boxes, 10.45, 0.12, 2.92, 11.34, 0.21, 4.46, WALNUT, { topColor: WALNUT_L, depthBias: 0.16 }); // 深胡桃木实木底框
    pushBox(boxes, 10.46, 0.21, 2.92, 11.34, 0.60, 3.00, WALNUT, { topColor: WALNUT_L, depthBias: 0.04 }); // 北侧实木扶手
    pushBox(boxes, 10.46, 0.21, 4.38, 11.34, 0.60, 4.46, WALNUT, { topColor: WALNUT_L, depthBias: -0.04 }); // 南侧实木扶手
    pushBox(boxes, 10.44, 0.21, 3.00, 11.12, 0.44, 4.38, '#EFEAE2', { topColor: '#F8F5EF', depthBias: 0.02 }); // 浅暖米白整片坐垫（无穿插）
    pushBox(boxes, 11.12, 0.21, 3.00, 11.34, 0.84, 4.38, '#E4DCD1', { topColor: '#F1EBE2', depthBias: 0.08 }); // 浅暖米白整片靠背垫
    pushBox(boxes, 10.94, 0.44, 3.06, 11.10, 0.72, 3.40, '#C8BEB2', { topColor: '#D6CDC2', depthBias: -0.14 }); // 浅驼抱枕
    pushBox(boxes, 10.94, 0.44, 3.96, 11.10, 0.72, 4.30, '#9C856F', { topColor: '#B29B84', depthBias: -0.14 }); // 胡桃棕抱枕
    // 东南角极简落地灯（呼应备用常电五孔插座）
    var lampTop = isFull ? 1.58 : 1.32;
    pushBox(boxes, 10.94, 0.02, 4.62, 11.18, 0.06, 4.86, '#2D2B29'); // 落地灯底座
    pushBox(boxes, 11.04, 0.06, 4.72, 11.08, lampTop - 0.22, 4.76, '#4A443E'); // 细灯杆
    pushBox(boxes, 10.92, lampTop - 0.24, 4.60, 11.20, lampTop, 4.88, '#FAF4E8', { topColor: '#FFFDF8', stroke: 'rgba(130,115,96,0.32)' }); // 亚麻暖光灯罩

    // ---------- 左上角卧室 A · 独立力量健身房（无梁平顶 + 深蹲架 + 哑铃架 + 胡桃木洞洞板 + 整墙镜） ----------
    var rx0 = 1.42, rx1 = 2.52, rz0 = 0.42, rz1 = 1.46;
    var rackH = isFull ? 2.15 : 1.38;
    pushBox(boxes, rx0, 0.02, rz0, rx0 + 0.09, rackH, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz0, rx1, rackH, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, 0.02, rz1 - 0.09, rx0 + 0.09, rackH, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, 0.02, rz1 - 0.09, rx1, rackH, rz1, FRAME_C);
    pushBox(boxes, rx0, rackH - 0.08, rz0, rx1, rackH, rz0 + 0.09, FRAME_C);
    pushBox(boxes, rx0, rackH - 0.08, rz1 - 0.09, rx1, rackH, rz1, FRAME_C);
    pushBox(boxes, rx0, rackH - 0.08, rz0, rx0 + 0.09, rackH, rz1, FRAME_C);
    pushBox(boxes, rx1 - 0.09, rackH - 0.08, rz0, rx1, rackH, rz1, FRAME_C);
    pushBox(boxes, rx0 - 0.16, 0.92, rz1 - 0.07, rx1 + 0.16, 0.97, rz1 - 0.02, '#4A4845'); // 杠铃杆
    pushBox(boxes, 2.75, 0.04, 1.25, 3.65, 0.44, 1.68, '#2B2927', { topColor: '#3C3A37' }); // 卧推凳
    pushBox(boxes, 1.34, 0.04, 2.02, 1.78, 0.72, 3.12, '#2F2D2B', { topColor: '#45423F' }); // 哑铃架
    // 西墙胡桃木配件洞洞板（哑铃架上方）
    pushBox(boxes, 1.30, 0.98, 2.00, 1.35, isFull ? 1.98 : 1.38, 3.10, WALNUT, { topColor: WALNUT_L, depthBias: -0.02 });
    pushBox(boxes, 3.98, 0.08, 0.65, 4.05, isFull ? 2.35 : 1.36, 2.65, '#C8D6DF', { alpha: 0.72, glass: true, stroke: '#EED6AA' }); // 东墙灯带整墙镜
    // 天猫精灵闺蜜机（移动立式触控屏，落位卧室 A 东南角/东墙安全停靠区，避开深蹲架与哑铃半径）
    var gmX = 3.80, gmZ = 2.94, gmRot = -0.58;
    pushBox(boxes, 3.64, 0.02, 2.78, 3.96, 0.07, 3.10, '#F0EDE7', { topColor: '#FFFFFF', rotY: gmRot, pivX: gmX, pivZ: gmZ }); // 带万向轮加重底座
    pushBox(boxes, 3.78, 0.07, 2.92, 3.82, 0.92, 2.96, '#D6D2CA', { topColor: '#EAE6DF', rotY: gmRot, pivX: gmX, pivZ: gmZ }); // 细立柱
    pushBox(boxes, 3.63, 0.90, 2.91, 3.97, isFull ? 1.44 : 1.32, 2.96, '#1C1B1A', { topColor: '#2E2C2A', stroke: '#141311', rotY: gmRot, pivX: gmX, pivZ: gmZ }); // 哑黑窄框竖屏主体
    pushBox(boxes, 3.65, 0.93, 2.895, 3.95, isFull ? 1.41 : 1.29, 2.915, '#2E3B4A', { topColor: '#3C4D60', stroke: 'rgba(255,255,255,0.22)', rotY: gmRot, pivX: gmX, pivZ: gmZ }); // 闺蜜机触控显示面

    // ---------- 右下角主卧套房 19.2㎡（3.75m × 5.12m）：方案 B ----------
    // 1a) 东北实墙通顶每日衣柜 + 次净衣挂区 + 下置抽拉脏衣篮
    pushBox(boxes, 8.22, 0.02, 7.05, 10.25, 0.07, 7.62, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 8.22, 0.07, 7.05, 8.82, TALL_H, 7.63, CREAM, { topColor: '#FFFFFF' });
    pushBox(boxes, 8.82, 0.07, 7.05, 9.42, TALL_H, 7.63, CREAM, { topColor: '#FFFFFF' });
    var nicheTop = isFull ? 2.12 : WALL_H - 0.06;
    pushBox(boxes, 9.42, 0.07, 7.05, 10.00, nicheTop, 7.12, '#4A3628', { topColor: WALNUT_L });
    pushBox(boxes, 9.42, 0.07, 7.05, 9.46, TALL_H, 7.63, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 9.96, 0.07, 7.05, 10.00, TALL_H, 7.63, WALNUT, { topColor: WALNUT_L });
    if (isFull) {
      pushBox(boxes, 9.42, nicheTop, 7.05, 10.00, TALL_H, 7.63, CREAM, { topColor: '#FFFFFF' }); // 55cm 顶柜
    } else {
      pushBox(boxes, 9.42, 1.24, 7.05, 10.00, WALL_H - 0.06, 7.63, WALNUT, { topColor: WALNUT_L });
    }
    pushBox(boxes, 9.46, isFull ? 1.98 : 1.20, 7.12, 9.96, isFull ? 2.02 : 1.24, 7.56, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' });
    pushBox(boxes, 9.46, isFull ? 1.88 : 1.12, 7.34, 9.96, isFull ? 1.91 : 1.15, 7.38, FRAME_C);
    pushBox(boxes, 9.54, 0.60, 7.20, 9.71, isFull ? 1.86 : 1.11, 7.46, '#EFECE6', { topColor: '#FFFFFF' });
    pushBox(boxes, 9.75, 0.56, 7.22, 9.91, isFull ? 1.86 : 1.11, 7.46, '#BDB6AC', { topColor: '#D0C9BF' });
    pushBox(boxes, 9.47, 0.08, 7.16, 9.95, 0.44, 7.67, '#6E533E', { topColor: '#8B6D56' });
    pushBox(boxes, 9.64, 0.34, 7.66, 9.78, 0.38, 7.70, FRAME_C);
    pushBox(boxes, 10.00, 0.07, 7.05, 10.25, TALL_H, 7.63, CREAM, { topColor: '#FFFFFF' });

    // 1b) 东墙北段悬空深胡桃木梳妆台 + 上方轻薄通顶吊柜 + 侧装全身镜
    pushBox(boxes, 9.79, 0.67, 7.72, 10.26, 0.75, 8.76, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 9.79, 0.62, 7.76, 10.24, 0.67, 8.72, '#4A3628');
    pushBox(boxes, 10.20, 0.80, 7.90, 10.26, isFull ? 1.44 : 1.18, 8.58, '#DCE4E8', { alpha: 0.88, glass: true, stroke: '#F0D5A3', depthBias: -0.02 });
    // 梳妆台上方通顶吊柜（北扇 + 南扇）
    var vanCabY0 = isFull ? 1.54 : 1.23;
    pushBox(boxes, 9.90, vanCabY0 - 0.03, 7.76, 10.24, vanCabY0, 8.72, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' });
    pushBox(boxes, 9.86, vanCabY0, 7.72, 10.26, TALL_H, 8.24, CREAM, { topColor: '#FFFFFF' }); // 梳妆台上方通顶吊柜（北扇）
    pushBox(boxes, 9.86, vanCabY0, 8.24, 10.26, TALL_H, 8.76, CREAM, { topColor: '#FFFFFF' }); // 梳妆台上方通顶吊柜（南扇）
    pushBox(boxes, 9.28, 0.04, 8.04, 9.66, 0.44, 8.42, '#B8AEA2', { topColor: '#CFC6BA' });
    pushBox(boxes, 9.26, 0.44, 8.06, 9.34, 0.78, 8.40, WALNUT, { topColor: WALNUT_L });
    // 侧装单扇全身镜（贴每日衣柜西侧端板面向更衣过道，绝不朝床反光且不遮挡东墙梳妆台视线）
    pushBox(boxes, 8.19, 0.10, 7.08, 8.22, isFull ? 2.12 : 1.34, 7.60, '#DCE4E8', { alpha: 0.86, glass: true, stroke: FRAME_C, depthBias: -0.08 });

    // 2) 南北交界处：预埋顶轨轻量柔性隔断（西侧厚遮光帘 + 中偏西极窄黑框长虹/茶玻移门 + 东侧开敞通行口）
    pushBox(boxes, 6.74, TALL_H - 0.01, 8.87, 10.27, TALL_H + 0.03, 8.92, FRAME_C);
    pushBox(boxes, 6.76, 0.03, 8.84, 6.89, TALL_H - 0.01, 8.95, '#A79F95', { topColor: '#BBB4AA' });
    pushBox(boxes, 6.89, 0.03, 8.84, 7.01, TALL_H - 0.01, 8.95, '#9A9288', { topColor: '#AEA79D' });
    pushBox(boxes, 7.01, 0.03, 8.84, 7.13, TALL_H - 0.01, 8.95, '#A79F95', { topColor: '#BBB4AA' });
    pushBox(boxes, 7.13, 0.03, 8.84, 7.25, TALL_H - 0.01, 8.95, '#9A9288', { topColor: '#AEA79D' });
    pushBox(boxes, 7.26, 0.03, 8.87, 7.30, TALL_H - 0.01, 8.92, FRAME_C);
    pushBox(boxes, 8.30, 0.03, 8.87, 8.34, TALL_H - 0.01, 8.92, FRAME_C);
    pushBox(boxes, 7.26, 0.03, 8.87, 8.34, 0.06, 8.92, FRAME_C);
    pushBox(boxes, 7.26, TALL_H - 0.04, 8.87, 8.34, TALL_H - 0.01, 8.92, FRAME_C);
    pushBox(boxes, 7.30, 0.06, 8.88, 8.30, TALL_H - 0.04, 8.91, '#B8AEA2', { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 7.62, 0.06, 8.885, 7.64, TALL_H - 0.04, 8.905, '#7E766D', { alpha: 0.45 });
    pushBox(boxes, 7.96, 0.06, 8.885, 7.98, TALL_H - 0.04, 8.905, '#7E766D', { alpha: 0.45 });
    pushBox(boxes, 8.24, 0.88, 8.86, 8.29, 1.12, 8.93, FRAME_C);

    // 3) 南侧纯睡眠区：西墙 5–7cm 真隔音构造 + 下半段深胡桃木半墙护墙板（y: 0.02..1.12）+ 上半段隔音暖白墙面（y: 1.16..TALL_H）+ 无厚床头极简高脚架空床（睡眠区零衣柜）
    for (var mwi = 0; mwi < 6; mwi++) {
      var mwz0 = 8.96 + mwi * ((11.86 - 8.96) / 6);
      var mwz1 = 8.96 + (mwi + 1) * ((11.86 - 8.96) / 6);
      pushBox(boxes, 6.74, 1.16, mwz0, 6.84, TALL_H, mwz1, '#ECE7DF', { topColor: '#F5F1EB' });
      pushBox(boxes, 6.74, 0.02, mwz0, 6.86, 1.12, mwz1, WALNUT, { topColor: WALNUT_L, depthBias: -0.05 });
    }
    pushBox(boxes, 6.76, 1.12, 9.00, 6.86, 1.16, 11.82, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)', depthBias: -0.06 });
    // 主卧西墙上方极简深胡桃木壁挂隔板 + 正投投影仪（避开 3500K 灯带与减震龙骨，直投东墙约 1.60m 纯暖白留白实墙）
    var projShelfY = isFull ? 2.06 : 1.24;
    pushBox(boxes, 6.84, projShelfY, 10.06, 7.12, projShelfY + 0.035, 10.58, WALNUT, { topColor: WALNUT_L, depthBias: -0.04 }); // 极简深胡桃木壁挂隔板
    pushBox(boxes, 6.86, projShelfY + 0.035, 10.17, 7.07, projShelfY + 0.145, 10.47, '#EFECE6', { topColor: '#FAF8F4', stroke: 'rgba(62,59,55,0.34)', depthBias: -0.05 }); // 紧凑暖白投影仪机身
    pushBox(boxes, 7.06, projShelfY + 0.055, 10.25, 7.10, projShelfY + 0.125, 10.39, '#1C1B1A', { topColor: '#2F2D2B', stroke: '#141311', depthBias: -0.06 }); // 朝东哑黑投影镜头
    pushBox(boxes, 6.90, 0.02, 9.46, 6.97, 0.18, 9.53, FRAME_C);
    pushBox(boxes, 8.70, 0.02, 9.46, 8.77, 0.18, 9.53, FRAME_C);
    pushBox(boxes, 6.90, 0.02, 11.11, 6.97, 0.18, 11.18, FRAME_C);
    pushBox(boxes, 8.70, 0.02, 11.11, 8.77, 0.18, 11.18, FRAME_C);
    pushBox(boxes, 6.86, 0.18, 9.42, 8.80, 0.27, 11.22, '#3C2F26', { topColor: '#524034' });
    pushBox(boxes, 6.89, 0.27, 9.45, 8.77, 0.45, 11.19, '#D8D0C6', { topColor: '#F7F4EE' });
    pushBox(boxes, 6.96, 0.45, 9.56, 7.36, 0.58, 10.24, '#FFFFFF');
    pushBox(boxes, 6.96, 0.45, 10.40, 7.36, 0.58, 11.08, '#FFFFFF');
    pushBox(boxes, 8.16, 0.45, 9.47, 8.75, 0.49, 11.17, '#C5BCB0');
    pushBox(boxes, 6.86, 0.30, 9.00, 7.26, 0.44, 9.38, WALNUT, { topColor: WALNUT_L });
    pushBox(boxes, 6.86, 0.30, 11.26, 7.26, 0.44, 11.66, WALNUT, { topColor: WALNUT_L });
    // 5) 东南 L 型保留飘窗
    pushBox(boxes, 7.54, 0.46, 11.58, 10.30, 0.51, 11.98, '#DDD5CA', { topColor: '#EAE3D9', stroke: 'rgba(110,83,62,0.22)' });
    pushBox(boxes, 9.93, 0.46, 10.28, 10.30, 0.51, 11.58, '#DDD5CA', { topColor: '#EAE3D9', stroke: 'rgba(110,83,62,0.22)' });
    pushBox(boxes, 9.96, 0.51, 11.62, 10.24, 0.74, 11.90, '#C8BEB2');
    pushBox(boxes, 10.22, 0.46, 10.30, 10.31, WIN_TOP, 10.52, '#A79F95', { alpha: 0.85 });
    pushBox(boxes, 7.54, 0.46, 11.88, 7.78, WIN_TOP, 11.98, '#A79F95', { alpha: 0.85 });

    // ---------- 主卫 A 7.0㎡（1.75m 双台盆 + 独立马桶 + 淋浴） ----------
    pushBox(boxes, 6.84, 0.42, 5.20, 8.62, 0.80, 5.74, WALNUT, { topColor: '#F5F2EC' });
    pushBox(boxes, 7.00, 0.79, 5.30, 7.58, 0.84, 5.66, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' });
    pushBox(boxes, 7.08, 0.80, 5.36, 7.50, 0.845, 5.60, '#C5C2BC', { stroke: 'rgba(62,59,55,0.28)' });
    pushBox(boxes, 7.88, 0.79, 5.30, 8.46, 0.84, 5.66, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' });
    pushBox(boxes, 7.96, 0.80, 5.36, 8.38, 0.845, 5.60, '#C5C2BC', { stroke: 'rgba(62,59,55,0.28)' });
    pushBox(boxes, 7.26, 0.84, 5.24, 7.32, 0.98, 5.31, FRAME_C);
    pushBox(boxes, 8.14, 0.84, 5.24, 8.20, 0.98, 5.31, FRAME_C);
    pushBox(boxes, 6.84, 0.96, 5.19, 8.62, isFull ? 1.80 : 1.38, 5.30, '#DCE4E8', { alpha: 0.84, glass: true, stroke: '#EED6AA' });
    pushBox(boxes, 8.76, 0.02, 6.46, 9.22, 0.44, 6.88, '#F6F4F0', { topColor: '#FFFFFF' });
    pushBox(boxes, 8.76, 0.44, 6.72, 9.22, 0.76, 6.88, '#EFECE6', { topColor: '#FFFFFF' });
    pushBox(boxes, 9.42, 0.01, 5.20, 10.26, 0.05, 6.88, '#D5D0C8', { topColor: '#DFDAD2' });
    pushBox(boxes, 9.38, 0.04, 5.20, 9.43, isFull ? 2.15 : WALL_H - 0.12, 6.32, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });
    pushBox(boxes, 10.14, 0.85, 5.95, 10.22, isFull ? 2.10 : 1.36, 6.03, FRAME_C);

    // ---------- 厨房 6.8㎡（2.55m × 2.65m）：179cm 人体工学 L/U 型高低台面 + 吊柜 + 油烟机 + 嵌入式冰箱 ----------
    // 1) 北段洗菜水槽 + 切菜高区（高 94cm，x: 4.21..6.58, z: 0.90..1.52，踢脚线内收 9cm）
    pushBox(boxes, 4.21, 0.02, 0.90, 6.56, 0.10, 1.43, '#3C2D22'); // 踢脚内收 9cm
    pushBox(boxes, 4.21, 0.10, 0.90, 6.58, 0.90, 1.52, CREAM, { topColor: '#F5F2EC' }); // 高区地柜
    pushBox(boxes, 4.21, 0.90, 0.90, 6.59, 0.94, 1.53, '#F6F4F0', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.34)' }); // 94cm 高区石材台面
    // 大单槽（x: 4.96..5.70）+ 哑光黑抽拉龙头 + 旁侧 13-16 套全嵌洗碗机面板缝示意
    pushBox(boxes, 4.96, 0.93, 0.98, 5.70, 0.955, 1.44, '#CFCBC4', { topColor: '#DFDCD6', stroke: 'rgba(46,43,39,0.42)', depthBias: -0.02 }); // 大单槽
    pushBox(boxes, 5.31, 0.94, 0.93, 5.36, 1.24, 0.98, FRAME_C); // 抽拉黑龙头立柱
    pushBox(boxes, 5.31, 1.22, 0.93, 5.36, 1.26, 1.12, FRAME_C); // 龙头弯臂
    pushBox(boxes, 4.30, 0.12, 1.51, 4.90, 0.88, 1.54, '#EDEAE3', { stroke: 'rgba(110,83,62,0.45)', depthBias: -0.02 }); // 13-16 套全嵌洗碗机位
    // 2) 西段灶台炒菜低区（高 84.5cm，落差 9.5cm 肉眼清晰可辨！x: 4.21..4.84, z: 1.53..3.18）
    pushBox(boxes, 4.21, 0.02, 1.53, 4.75, 0.10, 3.16, '#3C2D22'); // 踢脚内收 9cm
    pushBox(boxes, 4.21, 0.10, 1.53, 4.84, 0.805, 3.18, CREAM, { topColor: '#F5F2EC' }); // 低区地柜
    pushBox(boxes, 4.21, 0.805, 1.53, 4.85, 0.845, 3.19, '#F6F4F0', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.34)' }); // 84.5cm 低区台面
    // 哑光黑钢化玻璃双灶（x: 4.30..4.74, z: 2.00..2.74）
    pushBox(boxes, 4.30, 0.845, 2.00, 4.74, 0.87, 2.74, '#1F1E1C', { topColor: '#2E2C2A', stroke: '#141311', depthBias: -0.02 });
    pushBox(boxes, 4.44, 0.87, 2.12, 4.62, 0.89, 2.30, '#4A4743', { depthBias: -0.03 }); // 左炉头
    pushBox(boxes, 4.44, 0.87, 2.46, 4.62, 0.89, 2.64, '#4A4743', { depthBias: -0.03 }); // 右炉头
    // 3) 162–165cm 抬高吊柜（深 34cm）+ 7 字型/顶侧双吸超薄黑油烟机（室内全高模式呈现，绝不挡俯视操作台）
    if (isFull) {
      pushBox(boxes, 4.21, 1.63, 1.52, 4.55, TALL_H, 1.94, CREAM, { topColor: '#FFFFFF' }); // 西墙北段高吊柜
      pushBox(boxes, 4.21, 1.63, 2.80, 4.55, TALL_H, 3.18, CREAM, { topColor: '#FFFFFF' }); // 西墙南段高吊柜
      pushBox(boxes, 4.21, 1.61, 1.54, 4.52, 1.63, 1.92, '#F3DAB0', { stroke: 'rgba(243,218,176,0.5)' });
      // 超薄 7 字型 / 顶侧双吸哑光黑油烟机（x: 4.21..4.62, z: 1.94..2.80, y: 1.56..2.68）
      pushBox(boxes, 4.21, 1.56, 1.96, 4.42, 2.24, 2.78, '#232220', { topColor: '#363431' }); // 侧吸面板
      pushBox(boxes, 4.21, 2.18, 1.96, 4.64, 2.30, 2.78, '#1E1D1B', { topColor: '#33312E' }); // 7 字顶吸罩
      pushBox(boxes, 4.21, 2.30, 2.22, 4.48, TALL_H, 2.54, '#2B2A28'); // 烟管包覆
      // 北窗两侧短吊柜
      pushBox(boxes, 4.21, 1.63, 0.90, 4.60, TALL_H, 1.24, CREAM, { topColor: '#FFFFFF' });
      pushBox(boxes, 6.18, 1.63, 0.90, 6.58, TALL_H, 1.24, CREAM, { topColor: '#FFFFFF' });
    }
    // 4) 东侧嵌入式大冰箱位（x: 5.96..6.58, z: 2.32..3.22）
    pushBox(boxes, 5.96, 0.02, 2.32, 6.58, isFull ? 2.15 : WALL_H - 0.10, 3.22, '#D7D2CA', { topColor: '#EAE6DF' });
    if (isFull) pushBox(boxes, 5.96, 2.15, 2.32, 6.58, TALL_H, 3.22, CREAM, { topColor: '#FFFFFF' }); // 冰箱上方吊柜

    // ---------- 公卫 B 4.7㎡（干湿二分离：南端外置洗手台干区 + 北端独立湿区） ----------
    pushBox(boxes, 6.76, 0.42, 2.60, 7.36, 0.80, 3.36, WALNUT, { topColor: '#F5F2EC' });
    pushBox(boxes, 6.84, 0.79, 2.74, 7.26, 0.84, 3.22, '#E4E2DE', { topColor: '#FFFFFF', stroke: 'rgba(62,59,55,0.38)' });
    pushBox(boxes, 6.75, 0.94, 2.62, 6.85, isFull ? 1.80 : 1.38, 3.34, '#DCE4E8', { alpha: 0.84, glass: true, stroke: '#EED6AA' });
    pushBox(boxes, 6.78, 0.02, 1.72, 7.28, 0.44, 2.16, '#F6F4F0', { topColor: '#FFFFFF' });
    pushBox(boxes, 6.78, 0.44, 1.72, 6.94, 0.74, 2.16, '#EFECE6', { topColor: '#FFFFFF' });
    pushBox(boxes, 7.46, 0.01, 0.90, 8.34, 0.05, 1.88, '#D5D0C8', { topColor: '#DFDAD2' });
    pushBox(boxes, 7.44, 0.04, 0.90, 7.49, isFull ? 2.15 : WALL_H - 0.14, 1.88, GLASS_C, { alpha: 0.34, glass: true, stroke: FRAME_C });

    return { floors: floors, ceilings: ceilings, boxes: boxes, doorArcs: doorArcs, isFull: isFull };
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

    var cam = buildCamera(w, h);
    var scene = buildScene();
    var isFull = scene.isFull;
    var sunOn = !!(state.sunlightEnabled && sunlightSim);
    var sunEval = sunOn ? sunlightSim.evaluateSunlight(state.sunTermId, state.sunHour) : null;
    var sunPos = sunEval ? sunEval.sun : null;
    var activeSun = sunPos && sunPos.isDaylight ? [sunPos.dirX, sunPos.dirY, sunPos.dirZ] : SUN;
    var showContext = sunOn && state.showSurroundings && !isFull && state.dist > 24;

    // 根据太阳高度角平滑过渡天空渐变与色温系数（清晨暖金 -> 正午清亮 -> 午后暖阳 -> 傍晚橘红 -> 夜间蓝灰）
    var skyTop = '#FBF9F6';
    var skyMid = '#F6F3EE';
    var skyBot = '#F3EEE7';
    var lightWarmth = [1.0, 1.0, 1.0];
    var ambientMin = isFull || state.cleanExport ? 0.84 : 0.80;
    if (sunOn && sunPos) {
      if (!sunPos.isDaylight) {
        skyTop = '#2A3342';
        skyMid = '#3C4658';
        skyBot = '#4A5260';
        lightWarmth = [0.68, 0.74, 0.86];
        ambientMin = 0.56;
      } else {
        var altT = Math.max(0, Math.min(1, (sunPos.altitudeDeg - 6) / 34));
        var isAfternoon = sunPos.azimuthDeg > 180;
        var lowTop = isAfternoon ? [232, 206, 186] : [224, 214, 198];
        var lowMid = isAfternoon ? [246, 222, 198] : [248, 232, 206];
        var lowBot = isAfternoon ? [238, 212, 190] : [242, 224, 200];
        var highTop = [212, 228, 244];
        var highMid = [244, 242, 236];
        var highBot = [236, 231, 222];
        skyTop = rgbCss(lerpColorRGB(lowTop, highTop, altT));
        skyMid = rgbCss(lerpColorRGB(lowMid, highMid, altT));
        skyBot = rgbCss(lerpColorRGB(lowBot, highBot, altT));
        lightWarmth = [
          1.0 + (1 - altT) * 0.08,
          1.0 - (1 - altT) * 0.02,
          1.0 - (1 - altT) * 0.14,
        ];
        ambientMin = isFull ? 0.72 : 0.66;
      }
    } else if (isFull) {
      skyTop = '#EBF2F7';
      skyMid = '#F6F3EE';
      skyBot = '#EDE7DE';
    }

    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, skyTop);
    if (sunOn || isFull) bg.addColorStop(0.55, skyMid);
    bg.addColorStop(1, skyBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    var baseFaces = [];
    var solidFaces = [];
    var surrBackFaces = [];
    var surrFrontFaces = [];
    var FACE_DEFS = [
      { idx: [0, 1, 2, 3], n: [0, 0, -1] },
      { idx: [4, 5, 6, 7], n: [0, 0, 1] },
      { idx: [0, 4, 7, 3], n: [-1, 0, 0] },
      { idx: [1, 2, 6, 5], n: [1, 0, 0] },
      { idx: [3, 2, 6, 7], n: [0, 1, 0] },
      { idx: [0, 1, 5, 4], n: [0, -1, 0] }, // 底面（室内抬头看吊柜/吊灯底部时可见）
    ];

    var ambientDiff = 1 - ambientMin;

    // 周边日照鸟瞰基地地面、西侧开阔道路带与楼体地面阴影（Y = GROUND_Y）
    if (showContext) {
      var gY = sunlightSim.GROUND_Y;
      var siteClip = clipAndProjectPoly(cam, [
        [-125, gY, -70],
        [95, gY, -70],
        [95, gY, 85],
        [-125, gY, 85],
      ]);
      if (siteClip) {
        ctx.beginPath();
        ctx.moveTo(siteClip.pts[0].x, siteClip.pts[0].y);
        for (var si0 = 1; si0 < siteClip.pts.length; si0++) ctx.lineTo(siteClip.pts[si0].x, siteClip.pts[si0].y);
        ctx.closePath();
        ctx.fillStyle = sunPos && !sunPos.isDaylight ? '#555C68' : '#E7E2D9';
        ctx.fill();
      }

      // 基地淡网格与西侧开阔道路带（x: -72..-18）
      var roadClip = clipAndProjectPoly(cam, [
        [-72, gY + 0.08, -68],
        [-18, gY + 0.08, -68],
        [-18, gY + 0.08, 82],
        [-72, gY + 0.08, 82],
      ]);
      if (roadClip) {
        ctx.beginPath();
        ctx.moveTo(roadClip.pts[0].x, roadClip.pts[0].y);
        for (var rdi = 1; rdi < roadClip.pts.length; rdi++) ctx.lineTo(roadClip.pts[rdi].x, roadClip.pts[rdi].y);
        ctx.closePath();
        ctx.fillStyle = sunPos && !sunPos.isDaylight ? '#4B525E' : '#DADCE0';
        ctx.fill();
        ctx.strokeStyle = 'rgba(120,126,136,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      var roadCenter = clipAndProjectSeg(cam, -45, gY + 0.12, -62, -45, gY + 0.12, 76);
      if (roadCenter) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(roadCenter.x0, roadCenter.y0);
        ctx.lineTo(roadCenter.x1, roadCenter.y1);
        ctx.stroke();
        ctx.restore();
      }

      // 周边楼体投射在室外基地地面上的实时建筑长影
      if (sunPos && sunPos.isDaylight) {
        var bldList = sunlightSim.SURROUNDING_BUILDINGS;
        for (var sbi = 0; sbi < bldList.length; sbi++) {
          var sb = bldList[sbi];
          var shHull = projectBoxShadowXZ(sb, gY, activeSun, 180);
          if (!shHull || shHull.length < 3) continue;
          var shWorld = [];
          for (var shi = 0; shi < shHull.length; shi++) {
            shWorld.push([shHull[shi][0], gY + 0.14, shHull[shi][1]]);
          }
          var shClip = clipAndProjectPoly(cam, shWorld);
          if (!shClip) continue;
          ctx.beginPath();
          ctx.moveTo(shClip.pts[0].x, shClip.pts[0].y);
          for (var shpi = 1; shpi < shClip.pts.length; shpi++) ctx.lineTo(shClip.pts[shpi].x, shClip.pts[shpi].y);
          ctx.closePath();
          ctx.fillStyle = sb.kind === 'highrise' ? 'rgba(36,48,72,0.28)' : 'rgba(54,60,72,0.20)';
          ctx.fill();
        }
      }

      // 收集周边建筑体块 3D 面片（按与本户中心的深度远近自动切分前后层，杜绝穿插）
      var aptDepth = toView(cam, 5.78, 0.7, 6.61).vz;
      var surrBuildings = sunlightSim.SURROUNDING_BUILDINGS;
      for (var sbi2 = 0; sbi2 < surrBuildings.length; sbi2++) {
        var sb2 = surrBuildings[sbi2];
        var sbCorners = [
          [sb2.x0, sb2.y0, sb2.z0], [sb2.x1, sb2.y0, sb2.z0], [sb2.x1, sb2.y1, sb2.z0], [sb2.x0, sb2.y1, sb2.z0],
          [sb2.x0, sb2.y0, sb2.z1], [sb2.x1, sb2.y0, sb2.z1], [sb2.x1, sb2.y1, sb2.z1], [sb2.x0, sb2.y1, sb2.z1],
        ];
        var sbCenterDepth = toView(cam, (sb2.x0 + sb2.x1) * 0.5, (sb2.y0 + sb2.y1) * 0.5, (sb2.z0 + sb2.z1) * 0.5).vz;
        for (var sfi2 = 0; sfi2 < 5; sfi2++) {
          var sfd = FACE_DEFS[sfi2];
          var swPts = [
            sbCorners[sfd.idx[0]],
            sbCorners[sfd.idx[1]],
            sbCorners[sfd.idx[2]],
            sbCorners[sfd.idx[3]],
          ];
          var smx = (swPts[0][0] + swPts[1][0] + swPts[2][0] + swPts[3][0]) * 0.25;
          var smy = (swPts[0][1] + swPts[1][1] + swPts[2][1] + swPts[3][1]) * 0.25;
          var smz = (swPts[0][2] + swPts[1][2] + swPts[2][2] + swPts[3][2]) * 0.25;
          var sFacing = (cam.cx - smx) * sfd.n[0] + (cam.cy - smy) * sfd.n[1] + (cam.cz - smz) * sfd.n[2];
          if (sFacing <= 0) continue;
          var sClip = clipAndProjectPoly(cam, swPts);
          if (!sClip) continue;
          var sDiff = Math.max(0, sfd.n[0] * activeSun[0] + sfd.n[1] * activeSun[1] + sfd.n[2] * activeSun[2]);
          var sShade = ambientMin + ambientDiff * sDiff;
          var sCol = sfd.n[1] === 1 && sb2.topColor ? sb2.topColor : sb2.color;
          var sFill = shadeHexTint(sCol, sShade * lightWarmth[0], sShade * lightWarmth[1], sShade * lightWarmth[2], sb2.alpha);
          var sFace = {
            pts: sClip.pts,
            depth: sClip.avgDepth,
            fill: sFill,
            stroke: sb2.kind === 'self-base' ? 'rgba(92,76,62,0.34)' : 'rgba(66,76,92,0.28)',
            glass: false,
            dashed: false,
          };
          if (sb2.kind === 'self-base') {
            baseFaces.push(sFace);
          } else if (sbCenterDepth > aptDepth) {
            surrBackFaces.push(sFace);
          } else {
            surrFrontFaces.push(sFace);
          }
        }
      }
    }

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

      var faceCount = isFull ? 6 : 5;
      for (var fi = 0; fi < faceCount; fi++) {
        var fd = FACE_DEFS[fi];
        var wPts = [
          corners[fd.idx[0]],
          corners[fd.idx[1]],
          corners[fd.idx[2]],
          corners[fd.idx[3]],
        ];
        var mx = (wPts[0][0] + wPts[1][0] + wPts[2][0] + wPts[3][0]) * 0.25;
        var my = (wPts[0][1] + wPts[1][1] + wPts[2][1] + wPts[3][1]) * 0.25;
        var mz = (wPts[0][2] + wPts[1][2] + wPts[2][2] + wPts[3][2]) * 0.25;

        var nx = b.rotY ? fd.n[0] * cosR - fd.n[2] * sinR : fd.n[0];
        var ny = fd.n[1];
        var nz = b.rotY ? fd.n[0] * sinR + fd.n[2] * cosR : fd.n[2];
        var facing = (cam.cx - mx) * nx + (cam.cy - my) * ny + (cam.cz - mz) * nz;
        if (!b.glass && facing <= 0) continue;

        var clipped = clipAndProjectPoly(cam, wPts);
        if (!clipped) continue;

        var diff = Math.max(0, nx * activeSun[0] + ny * activeSun[1] + nz * activeSun[2]);
        var shade = ambientMin + ambientDiff * diff;
        if (ny === -1) shade = sunOn ? 0.78 : 0.88;
        var baseColor = ny === 1 && b.topColor ? b.topColor : b.color;
        var fill;
        if (sunOn) {
          var topShade = ny === 1 && b.topColor ? (sunPos && sunPos.isDaylight ? 0.96 : 0.62) : shade;
          fill = shadeHexTint(baseColor, topShade * lightWarmth[0], topShade * lightWarmth[1], topShade * lightWarmth[2], b.alpha);
        } else {
          fill = ny === 1 && b.topColor ? shadeHex(baseColor, 0.99, b.alpha) : shadeHex(baseColor, shade, b.alpha);
        }
        var dyWeight = Math.abs(ny) < 0.5 ? 0.25 : 1.0;
        var dist3 = Math.hypot(mx - cam.cx, (my - cam.cy) * dyWeight, mz - cam.cz);
        var depth = (isFull ? dist3 : clipped.avgDepth) + (b.depthBias || 0);

        var faceObj = {
          pts: clipped.pts,
          depth: depth,
          fill: fill,
          stroke: b.stroke,
          glass: b.glass,
          dashed: b.dashed,
        };
        if (b.bias < 0) baseFaces.push(faceObj);
        else solidFaces.push(faceObj);
      }
    }

    function drawFace(f) {
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (var pIdx = 1; pIdx < f.pts.length; pIdx++) {
        ctx.lineTo(f.pts[pIdx].x, f.pts[pIdx].y);
      }
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.fill();
      if (f.stroke) {
        ctx.save();
        if (f.dashed) ctx.setLineDash([4, 3]);
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = f.glass ? 0.9 : (state.cleanExport ? 0.85 : 0.75);
        ctx.stroke();
        ctx.restore();
      }
      if (f.glass && f.pts.length >= 4 && !state.cleanExport) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(f.pts[0].x * 0.7 + f.pts[1].x * 0.3, f.pts[0].y * 0.7 + f.pts[1].y * 0.3);
        ctx.lineTo(f.pts[3].x * 0.3 + f.pts[2].x * 0.7, f.pts[3].y * 0.3 + f.pts[2].y * 0.7);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (surrBackFaces.length) {
      surrBackFaces.sort(function (a, b) { return b.depth - a.depth; });
      for (var sbi3 = 0; sbi3 < surrBackFaces.length; sbi3++) drawFace(surrBackFaces[sbi3]);
    }

    baseFaces.sort(function (a, b) { return b.depth - a.depth; });
    for (var i = 0; i < baseFaces.length; i++) drawFace(baseFaces[i]);

    // 地面绘制（支持近平面裁剪，室内人眼视角零缺失）
    floorHitPolys = [];
    for (var fli = 0; fli < scene.floors.length; fli++) {
      var fl = scene.floors[fli];
      var flClip = clipAndProjectPoly(cam, [
        [fl.x0, 0.005, fl.z0],
        [fl.x1, 0.005, fl.z0],
        [fl.x1, 0.005, fl.z1],
        [fl.x0, 0.005, fl.z1],
      ]);
      if (!flClip) continue;
      var poly = flClip.pts;
      floorHitPolys.push({ roomId: fl.roomId, pts: poly });

      ctx.beginPath();
      ctx.moveTo(poly[0].x, poly[0].y);
      for (var pi0 = 1; pi0 < poly.length; pi0++) ctx.lineTo(poly[pi0].x, poly[pi0].y);
      ctx.closePath();
      ctx.fillStyle = fl.color;
      ctx.fill();

      var isActive = !state.cleanExport && (state.selectedRoom === fl.roomId || state.hoveredRoom === fl.roomId);
      if (isActive) {
        ctx.fillStyle = state.selectedRoom === fl.roomId ? 'rgba(110,83,62,0.14)' : 'rgba(110,83,62,0.08)';
        ctx.fill();
      }

      if (fl.grid) {
        ctx.save();
        ctx.strokeStyle = fl.gridColor;
        ctx.lineWidth = 0.65;
        for (var gx = fl.x0 + fl.grid; gx < fl.x1 - 0.05; gx += fl.grid) {
          var sg1 = clipAndProjectSeg(cam, gx, 0.008, fl.z0, gx, 0.008, fl.z1);
          if (sg1) { ctx.beginPath(); ctx.moveTo(sg1.x0, sg1.y0); ctx.lineTo(sg1.x1, sg1.y1); ctx.stroke(); }
        }
        if (!fl.plank) {
          for (var gz = fl.z0 + fl.grid; gz < fl.z1 - 0.05; gz += fl.grid) {
            var sg2 = clipAndProjectSeg(cam, fl.x0, 0.008, gz, fl.x1, 0.008, gz);
            if (sg2) { ctx.beginPath(); ctx.moveTo(sg2.x0, sg2.y0); ctx.lineTo(sg2.x1, sg2.y1); ctx.stroke(); }
          }
        }
        ctx.restore();
      }
    }

    // 实时室内日照光斑、周边高层投影遮挡带与家具墙体阴影（开启日照模拟时绘制）
    if (sunOn && sunPos && floorHitPolys.length > 0) {
      ctx.save();
      // 裁剪到本户室内地坪合集
      ctx.beginPath();
      for (var cfl = 0; cfl < floorHitPolys.length; cfl++) {
        var fp = floorHitPolys[cfl].pts;
        ctx.moveTo(fp[0].x, fp[0].y);
        for (var fpi = 1; fpi < fp.length; fpi++) ctx.lineTo(fp[fpi].x, fp[fpi].y);
        ctx.closePath();
      }
      ctx.clip();

      // 1) 室内漫射暗底（让阳光直射光斑与阴影形成肉眼清晰可辨的明暗层次）
      ctx.fillStyle = sunPos.isDaylight ? 'rgba(34,46,68,0.17)' : 'rgba(24,32,48,0.46)';
      ctx.fillRect(0, 0, w, h);

      if (sunPos.isDaylight) {
        var sunDir = [sunPos.dirX, sunPos.dirY, sunPos.dirZ];
        var invY = 1 / Math.max(0.14, sunPos.dirY);
        var altWarm = Math.max(0, Math.min(1, (sunPos.altitudeDeg - 8) / 36));
        var beamNear = rgbCss(lerpColorRGB([255, 206, 108], [255, 232, 146], altWarm), 0.72);
        var beamFar = rgbCss(lerpColorRGB([255, 198, 96], [255, 224, 132], altWarm), 0.36);

        // 2) 各实际外窗透入室内的实时阳光光斑（逐窗检测朝向与周边楼体遮挡）
        var apertures = [
          // 南阳台 4 扇全景大玻璃（照入阳台与 63㎡ 大横厅）
          { p0: [0.20, 0.34, 13.12], p1: [1.52, 0.34, 13.12], yTop: 2.52, normal: [0, 0, 1], probe: [0.86, 1.2, 13.15], room: [0.16, 6.56, 3.44, 13.12] },
          { p0: [1.58, 0.34, 13.12], p1: [3.37, 0.34, 13.12], yTop: 2.52, normal: [0, 0, 1], probe: [2.48, 1.2, 13.15], room: [0.16, 6.56, 3.44, 13.12] },
          { p0: [3.43, 0.34, 13.12], p1: [5.17, 0.34, 13.12], yTop: 2.52, normal: [0, 0, 1], probe: [4.30, 1.2, 13.15], room: [0.16, 6.56, 3.44, 13.12] },
          { p0: [5.23, 0.34, 13.12], p1: [6.62, 0.34, 13.12], yTop: 2.52, normal: [0, 0, 1], probe: [5.92, 1.2, 13.15], room: [0.16, 6.56, 3.44, 13.12] },
          // 主卧东南 L 型飘窗（南窗 + 东窗）
          { p0: [7.50, 0.46, 12.00], p1: [10.35, 0.46, 12.00], yTop: 2.42, normal: [0, 0, 1], probe: [8.92, 1.2, 12.04], room: [6.74, 10.27, 7.04, 12.00] },
          { p0: [10.35, 0.46, 10.25], p1: [10.35, 0.46, 12.00], yTop: 2.42, normal: [1, 0, 0], probe: [10.38, 1.2, 11.12], room: [6.74, 10.35, 7.04, 12.00] },
          // 主卫东明窗
          { p0: [10.33, 0.56, 5.62], p1: [10.33, 0.56, 6.56], yTop: 2.42, normal: [1, 0, 0], probe: [10.36, 1.2, 6.08], room: [6.74, 10.33, 5.19, 6.92] },
          // 卧室 B 东窗 + 北窗
          { p0: [11.46, 0.42, 2.52], p1: [11.46, 0.42, 4.18], yTop: 2.42, normal: [1, 0, 0], probe: [11.50, 1.2, 3.35], room: [8.49, 11.46, 1.88, 4.97] },
          { p0: [9.20, 0.42, 1.80], p1: [10.76, 0.42, 1.80], yTop: 2.42, normal: [0, 0, -1], probe: [9.98, 1.2, 1.78], room: [8.49, 11.40, 1.80, 4.97] },
          // 卧室 A 健身房北窗 + 厨房北窗 + 公卫北窗
          { p0: [1.90, 0.42, 0.08], p1: [3.38, 0.42, 0.08], yTop: 2.42, normal: [0, 0, -1], probe: [2.64, 1.2, 0.06], room: [1.29, 4.07, 0.08, 3.32] },
          { p0: [4.62, 0.94, 0.80], p1: [6.16, 0.94, 0.80], yTop: 2.42, normal: [0, 0, -1], probe: [5.39, 1.2, 0.78], room: [4.19, 6.62, 0.80, 3.36] },
          { p0: [7.08, 0.60, 0.80], p1: [7.98, 0.60, 0.80], yTop: 2.42, normal: [0, 0, -1], probe: [7.53, 1.2, 0.78], room: [6.74, 8.37, 0.80, 2.48] },
        ];

        for (var ai = 0; ai < apertures.length; ai++) {
          var ap = apertures[ai];
          var nDot = ap.normal[0] * sunDir[0] + ap.normal[1] * sunDir[1] + ap.normal[2] * sunDir[2];
          if (nDot <= 0.06) continue;
          if (sunlightSim.findOccludingBuilding(ap.probe, sunDir)) continue;

          var tSill = Math.min(8.5, ap.p0[1] * invY);
          var tHead = Math.min(8.5, ap.yTop * invY);
          var b0 = [ap.p0[0] - sunDir[0] * tSill, 0.015, ap.p0[2] - sunDir[2] * tSill];
          var b1 = [ap.p1[0] - sunDir[0] * tSill, 0.015, ap.p1[2] - sunDir[2] * tSill];
          var b2 = [ap.p1[0] - sunDir[0] * tHead, 0.015, ap.p1[2] - sunDir[2] * tHead];
          var b3 = [ap.p0[0] - sunDir[0] * tHead, 0.015, ap.p0[2] - sunDir[2] * tHead];

          var roomBounds = ap.room;
          var roomClipPoly = clipAndProjectPoly(cam, [
            [roomBounds[0], 0.015, roomBounds[2]],
            [roomBounds[1], 0.015, roomBounds[2]],
            [roomBounds[1], 0.015, roomBounds[3]],
            [roomBounds[0], 0.015, roomBounds[3]],
          ]);
          var beamClip = clipAndProjectPoly(cam, [b0, b1, b2, b3]);
          if (!roomClipPoly || !beamClip) continue;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(roomClipPoly.pts[0].x, roomClipPoly.pts[0].y);
          for (var rpi = 1; rpi < roomClipPoly.pts.length; rpi++) ctx.lineTo(roomClipPoly.pts[rpi].x, roomClipPoly.pts[rpi].y);
          ctx.closePath();
          ctx.clip();

          var nearPt = project(cam, (b0[0] + b1[0]) * 0.5, 0.015, (b0[2] + b1[2]) * 0.5);
          var farPt = project(cam, (b2[0] + b3[0]) * 0.5, 0.015, (b2[2] + b3[2]) * 0.5);
          var bGrad = nearPt && farPt
            ? ctx.createLinearGradient(nearPt.x, nearPt.y, farPt.x, farPt.y)
            : null;
          if (bGrad) {
            bGrad.addColorStop(0, beamNear);
            bGrad.addColorStop(1, beamFar);
          }
          ctx.beginPath();
          ctx.moveTo(beamClip.pts[0].x, beamClip.pts[0].y);
          for (var bpi = 1; bpi < beamClip.pts.length; bpi++) ctx.lineTo(beamClip.pts[bpi].x, beamClip.pts[bpi].y);
          ctx.closePath();
          ctx.fillStyle = bGrad || beamNear;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,232,164,0.45)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        }

        // 3) 周边高层楼体直接投射在本户地坪高度（Y = 0）的真实遮挡影区
        var occList = sunlightSim.SURROUNDING_BUILDINGS;
        for (var obi = 0; obi < occList.length; obi++) {
          var ob = occList[obi];
          if (!ob.occludes || ob.y1 <= 0.2) continue;
          var floorShadowHull = projectBoxShadowXZ(ob, 0.016, sunDir, 170);
          if (!floorShadowHull || floorShadowHull.length < 3) continue;
          var fsWorld = [];
          for (var fsi = 0; fsi < floorShadowHull.length; fsi++) {
            fsWorld.push([floorShadowHull[fsi][0], 0.016, floorShadowHull[fsi][1]]);
          }
          var fsClip = clipAndProjectPoly(cam, fsWorld);
          if (!fsClip) continue;
          ctx.beginPath();
          ctx.moveTo(fsClip.pts[0].x, fsClip.pts[0].y);
          for (var fspi = 1; fspi < fsClip.pts.length; fspi++) ctx.lineTo(fsClip.pts[fspi].x, fsClip.pts[fspi].y);
          ctx.closePath();
          ctx.fillStyle = 'rgba(28,40,66,0.34)';
          ctx.fill();
        }

        // 4) 室内墙体与家具向地面投射的柔和建筑阴影（增强空间光影立体感）
        if (state.dist <= 30) {
          ctx.fillStyle = 'rgba(34,42,58,0.16)';
          for (var shbi = 0; shbi < scene.boxes.length; shbi++) {
            var shb = scene.boxes[shbi];
            if (shb.bias < 0 || shb.glass || shb.y1 < 0.22 || shb.y0 > 1.8) continue;
            var objHull = projectBoxShadowXZ(shb, 0.017, sunDir, 3.6);
            if (!objHull || objHull.length < 3) continue;
            var objWorld = [];
            for (var ohi = 0; ohi < objHull.length; ohi++) {
              objWorld.push([objHull[ohi][0], 0.017, objHull[ohi][1]]);
            }
            var objClip = clipAndProjectPoly(cam, objWorld);
            if (!objClip) continue;
            ctx.beginPath();
            ctx.moveTo(objClip.pts[0].x, objClip.pts[0].y);
            for (var opi = 1; opi < objClip.pts.length; opi++) ctx.lineTo(objClip.pts[opi].x, objClip.pts[opi].y);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    // 室内吊顶绘制（仅在室内模式且相机低于吊顶时绘制，位于所有墙体/家具之前）
    if (isFull && cam.cy < 2.74) {
      for (var ci0 = 0; ci0 < scene.ceilings.length; ci0++) {
        var ce = scene.ceilings[ci0];
        var ceClip = clipAndProjectPoly(cam, [
          [ce.x0, ce.y, ce.z0],
          [ce.x1, ce.y, ce.z0],
          [ce.x1, ce.y, ce.z1],
          [ce.x0, ce.y, ce.z1],
        ]);
        if (!ceClip) continue;
        ctx.beginPath();
        ctx.moveTo(ceClip.pts[0].x, ceClip.pts[0].y);
        for (var cpi = 1; cpi < ceClip.pts.length; cpi++) ctx.lineTo(ceClip.pts[cpi].x, ceClip.pts[cpi].y);
        ctx.closePath();
        ctx.fillStyle = ce.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(110,83,62,0.12)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    // 地面门扇开启弧线（仅俯视非导出态显示）
    if (!isFull && !state.cleanExport && scene.doorArcs && scene.doorArcs.length) {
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

    if (surrFrontFaces.length) {
      surrFrontFaces.sort(function (a, b) { return b.depth - a.depth; });
      for (var sfi3 = 0; sfi3 < surrFrontFaces.length; sfi3++) drawFace(surrFrontFaces[sfi3]);
    }

    // 3D 太阳运行轨迹弧线（Sun Path Arc）与当前时刻发光太阳球
    if (sunOn && sunPos && !isFull) {
      var arcCx = 5.78;
      var arcCz = 6.61;
      var arcR = showContext ? 48.0 : 8.6;
      var arcBaseY = showContext ? 8.0 : 1.5;
      var sunPath = sunlightSim.computeSunPath(state.sunTermId);

      // 地平方位参考环（仅周边鸟瞰展示）
      if (showContext) {
        ctx.save();
        ctx.strokeStyle = 'rgba(182,140,78,0.28)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        var ringStarted = false;
        for (var rDeg = 0; rDeg <= 360; rDeg += 10) {
          var rr = (rDeg * Math.PI) / 180;
          var rp0 = project(cam, arcCx + Math.sin(rr) * arcR, 0.2, arcCz - Math.cos(rr) * arcR);
          if (!rp0) continue;
          if (!ringStarted) { ctx.moveTo(rp0.x, rp0.y); ringStarted = true; }
          else ctx.lineTo(rp0.x, rp0.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 太阳运行轨迹弧线
      if (sunPath.length >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(218,146,42,0.82)';
        ctx.lineWidth = showContext ? 2.2 : 1.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        var arcStarted = false;
        for (var spi = 0; spi < sunPath.length; spi++) {
          var spt = sunPath[spi];
          var ap3 = project(cam, arcCx + spt.dirX * arcR, arcBaseY + spt.dirY * arcR, arcCz + spt.dirZ * arcR);
          if (!ap3) continue;
          if (!arcStarted) { ctx.moveTo(ap3.x, ap3.y); arcStarted = true; }
          else ctx.lineTo(ap3.x, ap3.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // 整点刻度微点（08:00 / 10:00 / 12:00 / 14:00 / 16:00）
        for (var spi2 = 0; spi2 < sunPath.length; spi2++) {
          var spt2 = sunPath[spi2];
          var hrRound = Math.round(spt2.hour);
          if (Math.abs(spt2.hour - hrRound) > 0.01 || hrRound % 2 !== 0) continue;
          var tp3 = project(cam, arcCx + spt2.dirX * arcR, arcBaseY + spt2.dirY * arcR, arcCz + spt2.dirZ * arcR);
          if (!tp3 || tp3.x < 12 || tp3.x > w - 12 || tp3.y < 12 || tp3.y > h - 12) continue;
          ctx.fillStyle = 'rgba(214,138,34,0.88)';
          ctx.beginPath();
          ctx.arc(tp3.x, tp3.y, 2.6, 0, Math.PI * 2);
          ctx.fill();
          if (showContext) {
            ctx.font = '600 9.5px "PingFang SC",system-ui,sans-serif';
            ctx.fillStyle = '#7A4F16';
            ctx.textAlign = 'center';
            ctx.fillText(spt2.timeLabel, tp3.x, tp3.y - 8);
          }
        }

        // 当前时刻发光太阳球与入射光线方向引导
        if (sunPos.isDaylight) {
          var sunWx = arcCx + sunPos.dirX * arcR;
          var sunWy = arcBaseY + sunPos.dirY * arcR;
          var sunWz = arcCz + sunPos.dirZ * arcR;
          var sunP = project(cam, sunWx, sunWy, sunWz);
          var ctrP = project(cam, arcCx, 0.8, arcCz);
          if (sunP && ctrP) {
            ctx.strokeStyle = 'rgba(232,164,46,0.45)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(sunP.x, sunP.y);
            ctx.lineTo(ctrP.x, ctrP.y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (sunP) {
            var orbR = showContext ? 11 : 9;
            var glow = ctx.createRadialGradient(sunP.x, sunP.y, 2, sunP.x, sunP.y, orbR * 2.8);
            glow.addColorStop(0, 'rgba(255,244,196,0.98)');
            glow.addColorStop(0.35, 'rgba(255,196,74,0.82)');
            glow.addColorStop(1, 'rgba(255,180,48,0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(sunP.x, sunP.y, orbR * 2.8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFF6CF';
            ctx.strokeStyle = '#E29724';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(sunP.x, sunP.y, orbR * 0.72, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // 纯净导出模式或室内透视模式：隐藏所有 2D 文字浮层/标签/箭头，保持纯粹建筑透视
    labelHitBoxes = [];
    pinHitBoxes = [];
    if (state.cleanExport) return;

    if (!isFull && showContext) {
      // 周边日照鸟瞰模式：仅显示克制脱敏的周边方位楼体标注，不堆砌室内小标签
      ctx.textBaseline = 'middle';
      var ctxLabels = [
        { text: '本户 · 8层顶层（基准 0m）', x: 5.8, y: 2.5, z: 6.6, accent: true },
        { text: '正南前排同高洋房（8层 · 距约24m）', x: 5.0, y: 5.0, z: 44.0, accent: false },
        { text: '东侧近邻高层（约26层 · +56m）', x: 51.6, y: 40.0, z: 3.0, accent: true },
        { text: '东南偏东高层（约26层 · +56m）', x: 53.6, y: 40.0, z: 43.0, accent: true },
        { text: '正北后排同高洋房（8层 · 距约24m）', x: 5.0, y: 5.0, z: -30.5, accent: false },
        { text: '西侧开阔道路带（西距约75m+远景）', x: -34.0, y: -16.0, z: 10.0, accent: false },
      ];
      var ctxPlaced = [];
      for (var cli = 0; cli < ctxLabels.length; cli++) {
        var cl = ctxLabels[cli];
        var cp = project(cam, cl.x, cl.y, cl.z);
        if (!cp || cp.x < 10 || cp.x > w - 10 || cp.y < 42 || cp.y > h - 14) continue;
        ctx.font = cl.accent ? '600 11px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif' : '500 10.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
        var cw = ctx.measureText(cl.text).width + 14;
        var ch = 22;
        var bx0 = Math.max(12, Math.min(w - 68 - cw, cp.x - cw * 0.5));
        var by0 = Math.max(46, Math.min(h - 14 - ch, cp.y - ch * 0.5));
        for (var cpi0 = 0; cpi0 < ctxPlaced.length; cpi0++) {
          var po = ctxPlaced[cpi0];
          if (Math.min(bx0 + cw, po.x1) - Math.max(bx0, po.x0) > -4 && Math.min(by0 + ch, po.y1) - Math.max(by0, po.y0) > -4) {
            by0 = Math.max(46, po.y0 - ch - 6);
          }
        }
        ctxPlaced.push({ x0: bx0, y0: by0, x1: bx0 + cw, y1: by0 + ch });
        ctx.save();
        ctx.fillStyle = cl.accent ? 'rgba(31,30,28,0.88)' : 'rgba(255,255,255,0.92)';
        ctx.strokeStyle = cl.accent ? '#EED6AA' : 'rgba(130,124,114,0.45)';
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
    } else if (!isFull) {
      // 跑步机 -> 东墙大电视正面视线提示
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

      // 先为可见 📷 相机锚点预留碰撞框，确保房间标签与微标自动避让绝不重叠
      if (state.showPins && cameras.length > 0) {
        for (var pkci = 0; pkci < cameras.length; pkci++) {
          var pCam = cameras[pkci];
          var ppp = project(cam, pCam.pinPos[0], pCam.pinPos[1] + 0.65, pCam.pinPos[2]);
          if (!ppp || ppp.x < 12 || ppp.x > w - 12 || ppp.y < 36 || ppp.y > h - 12) continue;
          ctx.font = '600 10.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
          var pW = ctx.measureText('📷 ' + pCam.code).width + 16;
          placed.push({ x0: ppp.x - pW * 0.5, y0: ppp.y - 13, x1: ppp.x + pW * 0.5, y1: ppp.y + 13 });
        }
      }

      var isMasterView = state.activeView === 'master';
      var isDiningView = state.activeView === 'dining-kitchen';
      var isGymView = state.activeView === 'gym';
      var isStudyView = state.activeView === 'study';
      var roomCards = [];
      for (var ri = 0; ri < rooms.length; ri++) {
        var rm = rooms[ri];
        if (isMasterView && rm.id !== 'master') continue;
        if (isDiningView && rm.id !== 'kitchen' && rm.id !== 'entry' && rm.id !== 'bath') continue;
        if (isGymView && rm.id !== 'bedroom-a') continue;
        if (isStudyView && rm.id !== 'bedroom-b') continue;
        var cardX = isMasterView && rm.id === 'master' ? 7.30 : (isStudyView && rm.id === 'bedroom-b' ? 9.95 : rm.cx);
        var cardZ = isMasterView && rm.id === 'master' ? 11.65 : (isStudyView && rm.id === 'bedroom-b' ? 1.48 : rm.cz);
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
            { text: '西墙上方正投投影仪（直投东墙）', x: 7.02, y: 1.44, z: 10.32, accent: true },
            { text: '睡眠区零衣柜 · 东墙留白约 1.60m', x: 9.58, y: 0.30, z: 9.75, accent: false },
            { text: '保留干净东南 L 型飘窗', x: 9.45, y: 0.65, z: 11.78, accent: false },
          ]
        : isStudyView
          ? [
              { text: '北窗主升降桌（1.65–1.75m）', x: 9.95, y: 1.24, z: 2.08, accent: true },
              { text: '西墙副升降桌 + 双层隔板（留 26cm 避门）', x: 8.76, y: 1.18, z: 2.86, accent: true },
              { text: '东北窄高书架柜（0.65×0.35m）', x: 11.08, y: 1.38, z: 2.08, accent: true },
              { text: '东南 1.5m 折叠沙发床（收起深 0.90m）', x: 10.88, y: 0.84, z: 3.68, accent: true },
              { text: '南墙通顶换季衣柜（1.18×0.58m）', x: 9.10, y: 1.40, z: 4.78, accent: true },
              { text: '中央 1.7m+ 净空活动区', x: 9.86, y: 0.16, z: 3.68, accent: false },
            ]
        : isGymView
          ? [
              { text: '深蹲架 / 龙门架', x: 1.98, y: 1.38, z: 0.94, accent: true },
              { text: '卧推凳', x: 3.18, y: 0.56, z: 1.46, accent: false },
              { text: '哑铃架 + 胡桃木洞洞板', x: 1.54, y: 1.12, z: 2.58, accent: false },
              { text: '东墙灯带整墙镜', x: 3.98, y: 1.24, z: 1.65, accent: false },
              { text: '天猫精灵闺蜜机停靠位（30cm插座+网口）', x: 3.80, y: 1.36, z: 2.94, accent: true },
            ]
        : isDiningView
          ? [
              { text: '高低台厨房（93–95 / 84–85cm）', x: 5.15, y: 1.18, z: 1.45, accent: true },
              { text: '洗切高区 93–95cm + 全嵌洗碗机', x: 5.35, y: 1.08, z: 1.05, accent: false },
              { text: '灶台低区 84–85cm', x: 4.52, y: 0.96, z: 2.38, accent: false },
              { text: '极窄黑框三联动玻璃移门', x: 5.25, y: 1.42, z: 3.42, accent: true },
              { text: '西墙咖啡水吧柜（2.11m · 85–86cm）', x: 3.25, y: 1.38, z: 4.50, accent: true },
              { text: '居中餐岛一体（0.85m 岛台 + 1.45m 餐桌）', x: 5.12, y: 0.92, z: 5.55, accent: true },
              { text: '公卫干区（外置洗手台）', x: 7.08, y: 1.05, z: 3.08, accent: false },
            ]
          : [
              { text: '高低台厨房（93–95 / 84–85cm）', x: 5.10, y: 1.22, z: 1.65, accent: true },
              { text: '西墙咖啡水吧柜', x: 3.25, y: 1.36, z: 4.45, accent: true },
              { text: '居中餐岛一体', x: 5.12, y: 0.96, z: 5.50, accent: true },
              { text: '沙发背长电竞桌', x: 2.58, y: 1.04, z: 8.15, accent: true },
              { text: '卧室D西墙通顶收纳柜', x: 0.44, y: 1.48, z: 9.55, accent: false },
              { text: '西端一体家政区（洗烘+台盆+扫地机）', x: 0.54, y: 1.32, z: 12.28, accent: true },
              { text: '正面看电视 · 视距 3.4–3.8m', x: 4.32, y: 1.08, z: 11.40, accent: true },
              { text: '阳台极简玻璃猫房', x: 5.96, y: 1.46, z: 12.32, accent: true },
              { text: '东墙嵌入大电视', x: 6.45, y: 1.42, z: 8.35, accent: false },
              { text: '公卫干区（外置洗手台）', x: 7.08, y: 1.05, z: 3.08, accent: true },
              { text: '主卫 7.0㎡ · 双台盆', x: 7.95, y: 1.15, z: 5.55, accent: true },
              { text: '北段更衣 + 东墙梳妆', x: 9.55, y: 1.34, z: 7.70, accent: false },
              { text: '轻量柔性隔断', x: 8.05, y: 1.30, z: 8.92, accent: true },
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

      // 📷 室内人眼机位相机锚点（克制圆角徽章，点击直接飞入人眼视角并弹出效果图对照）
      if (state.showPins && cameras.length > 0) {
        for (var kci = 0; kci < cameras.length; kci++) {
          var camPin = cameras[kci];
          var pp = project(cam, camPin.pinPos[0], camPin.pinPos[1] + 0.65, camPin.pinPos[2]);
          var pf = project(cam, camPin.pinPos[0], 0.02, camPin.pinPos[2]);
          if (!pp || pp.x < 12 || pp.x > w - 12 || pp.y < 36 || pp.y > h - 12) continue;
          var isPinHot = state.hoveredPin === camPin.id || state.activeCamera === camPin.id;
          var pinText = '📷 ' + camPin.code;
          ctx.font = '600 10.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
          var pinW = ctx.measureText(pinText).width + 12;
          var pinH = 22;
          var px0 = pp.x - pinW * 0.5;
          var py0 = pp.y - pinH * 0.5;
          pinHitBoxes.push({ camId: camPin.id, x0: px0 - 2, y0: py0 - 2, x1: px0 + pinW + 2, y1: py0 + pinH + 2 });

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
            ctx.fillStyle = isPinHot ? '#1F1E1C' : '#6E533E';
            ctx.beginPath();
            ctx.arc(pf.x, pf.y, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = isPinHot ? '#1F1E1C' : 'rgba(110,83,62,0.92)';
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

          if (state.hoveredPin === camPin.id) {
            var tip = camPin.shortLabel || camPin.label;
            ctx.font = '500 10.5px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
            var tipW = ctx.measureText(tip).width + 14;
            var tx0 = Math.max(10, Math.min(w - tipW - 10, pp.x - tipW * 0.5));
            var ty0 = Math.max(44, py0 - 25);
            ctx.fillStyle = 'rgba(31,30,28,0.92)';
            ctx.beginPath();
            rrect(ctx, tx0, ty0, tipW, 20, 5);
            ctx.fill();
            ctx.fillStyle = '#FAF8F5';
            ctx.fillText(tip, tx0 + tipW * 0.5, ty0 + 10.5);
          }
          ctx.restore();
        }
      }
    }

    // 指北针（俯视模式显示）
    if (!isFull) {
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
    }

    // 左上角轻提示条
    var activeCamObj = state.activeCamera
      ? cameras.find(function (c) { return c.id === state.activeCamera; })
      : null;
    var modeBadge = activeCamObj
      ? '📷 室内人眼透视 · ' + activeCamObj.label + '（可拖拽环视）'
      : sunOn && sunPos
        ? '☀️ 日照模拟 · ' + sunPos.termLabel + ' ' + sunPos.timeLabel + ' · 高度角 ' + sunPos.altitudeDeg.toFixed(1) + '° · 方位 ' + sunPos.compassLabel + ' (' + Math.round(sunPos.azimuthDeg) + '°)'
        : state.glassDoor
          ? '可选预留预览：极窄黑框隐藏轨道移门（闭合态）'
          : '默认完全敞开：63.0㎡ 大横厅 · 餐厨方案 A 咖啡水吧与餐岛一体';
    ctx.save();
    ctx.font = '500 11px "PingFang SC","Hiragino Sans GB",system-ui,sans-serif';
    var mbW = Math.min(w - 92, ctx.measureText(modeBadge).width + 18);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = activeCamObj ? 'rgba(110,83,62,0.55)' : '#E7E2DA';
    ctx.lineWidth = 1;
    ctx.beginPath();
    rrect(ctx, 14, 14, mbW, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = activeCamObj ? '#4F3A2A' : state.glassDoor ? '#1F1E1C' : '#6E533E';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(modeBadge, 23, 26.5, mbW - 16);
    ctx.restore();
  }

  function step() {
    if (destroyed) return;
    rafId = 0;
    var k = 0.16;
    var targetDoor = state.glassDoor ? 1 : 0;

    if (state.mode === 'orbit') {
      state.yaw += (state.targetYaw - state.yaw) * k;
      state.pitch += (state.targetPitch - state.pitch) * k;
      state.dist += (state.targetDist - state.dist) * k;
      state.tx += (state.targetTx - state.tx) * k;
      state.tz += (state.targetTz - state.tz) * k;
      var op = orbitEye(state.yaw, state.pitch, state.dist, state.tx, state.tz);
      state.targetCamX = op.cx;
      state.targetCamY = op.cy;
      state.targetCamZ = op.cz;
      state.targetLookX = op.lx;
      state.targetLookY = op.ly;
      state.targetLookZ = op.lz;
    }

    var diff =
      Math.abs(state.camX - state.targetCamX) +
      Math.abs(state.camY - state.targetCamY) +
      Math.abs(state.camZ - state.targetCamZ) +
      Math.abs(state.lookX - state.targetLookX) +
      Math.abs(state.lookY - state.targetLookY) +
      Math.abs(state.lookZ - state.targetLookZ) +
      Math.abs(state.fov - state.targetFov) * 0.05 +
      Math.abs(state.wallT - state.targetWallT) * 2 +
      Math.abs(state.doorProgress - targetDoor) +
      (state.mode === 'orbit'
        ? Math.abs(state.yaw - state.targetYaw) +
          Math.abs(state.pitch - state.targetPitch) +
          Math.abs(state.dist - state.targetDist) +
          Math.abs(state.tx - state.targetTx) +
          Math.abs(state.tz - state.targetTz)
        : 0);

    if (diff > 0.004) {
      state.camX += (state.targetCamX - state.camX) * k;
      state.camY += (state.targetCamY - state.camY) * k;
      state.camZ += (state.targetCamZ - state.camZ) * k;
      state.lookX += (state.targetLookX - state.lookX) * k;
      state.lookY += (state.targetLookY - state.lookY) * k;
      state.lookZ += (state.targetLookZ - state.lookZ) * k;
      state.fov += (state.targetFov - state.fov) * k;
      state.wallT += (state.targetWallT - state.wallT) * 0.2;
      state.doorProgress += (targetDoor - state.doorProgress) * 0.18;
      draw();
      rafId = requestAnimationFrame(step);
    } else {
      if (state.mode === 'orbit') {
        state.yaw = state.targetYaw;
        state.pitch = state.targetPitch;
        state.dist = state.targetDist;
        state.tx = state.targetTx;
        state.tz = state.targetTz;
        syncOrbitTargets();
      }
      state.camX = state.targetCamX;
      state.camY = state.targetCamY;
      state.camZ = state.targetCamZ;
      state.lookX = state.targetLookX;
      state.lookY = state.targetLookY;
      state.lookZ = state.targetLookZ;
      state.fov = state.targetFov;
      state.wallT = state.targetWallT;
      state.doorProgress = targetDoor;
      draw();
    }
  }

  function schedule() {
    if (!destroyed && !rafId) rafId = requestAnimationFrame(step);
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

      if (state.mode === 'interior') {
        state.fpYaw -= dx * 0.005;
        state.fpPitch = Math.max(-0.42, Math.min(0.42, state.fpPitch + dy * 0.004));
        var lookDist = 3.2;
        var cosFp = Math.cos(state.fpPitch);
        state.targetLookX = state.camX + Math.sin(state.fpYaw) * cosFp * lookDist;
        state.targetLookY = state.camY + Math.sin(state.fpPitch) * lookDist;
        state.targetLookZ = state.camZ + Math.cos(state.fpYaw) * cosFp * lookDist;
        state.lookX = state.targetLookX;
        state.lookY = state.targetLookY;
        state.lookZ = state.targetLookZ;
        draw();
        return;
      }

      state.targetYaw -= dx * 0.008;
      state.targetPitch = Math.max(0.28, Math.min(1.36, state.targetPitch + dy * 0.0065));
      state.yaw = state.targetYaw;
      state.pitch = state.targetPitch;
      var op = orbitEye(state.yaw, state.pitch, state.dist, state.tx, state.tz);
      state.camX = state.targetCamX = op.cx;
      state.camY = state.targetCamY = op.cy;
      state.camZ = state.targetCamZ = op.cz;
      state.lookX = state.targetLookX = op.lx;
      state.lookY = state.targetLookY = op.ly;
      state.lookZ = state.targetLookZ = op.lz;
      if (state.activeView !== null) {
        state.activeView = null;
        onViewChange(null);
      }
      draw();
      return;
    }

    if (state.mode === 'orbit') {
      var pinHit = hitTestPin(e.clientX, e.clientY);
      if (pinHit !== state.hoveredPin) {
        state.hoveredPin = pinHit;
        canvas.style.cursor = pinHit ? 'pointer' : (state.hoveredRoom ? 'pointer' : 'grab');
        draw();
        if (pinHit) return;
      }
      if (pinHit) return;
      var hit = hitTestRoom(e.clientX, e.clientY);
      if (hit !== state.hoveredRoom) {
        state.hoveredRoom = hit;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
        draw();
      }
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = state.hoveredPin || state.hoveredRoom ? 'pointer' : 'grab';
    if (!pointerMoved && state.mode === 'orbit') {
      var pinHit = hitTestPin(e.clientX, e.clientY);
      if (pinHit) {
        controller.setInteriorCamera(pinHit);
        return;
      }
      var hit = hitTestRoom(e.clientX, e.clientY);
      state.selectedRoom = hit === state.selectedRoom ? null : hit;
      onSelectRoom(state.selectedRoom);
      draw();
    }
  }

  function onWheel(e) {
    e.preventDefault();
    var factor = e.deltaY > 0 ? 1.08 : 0.92;
    if (state.mode === 'interior') {
      state.targetFov = Math.max(40, Math.min(68, state.targetFov * factor));
      schedule();
      return;
    }
    var maxDist = state.sunlightEnabled ? 150 : 28;
    state.targetDist = Math.max(6.8, Math.min(maxDist, state.targetDist * factor));
    syncOrbitTargets();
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
        if (state.mode === 'interior') {
          state.targetFov = Math.max(40, Math.min(68, state.targetFov * (pinchDist / next)));
        } else {
          var maxDist = state.sunlightEnabled ? 150 : 28;
          state.targetDist = Math.max(6.8, Math.min(maxDist, state.targetDist * (pinchDist / next)));
          syncOrbitTargets();
        }
        pinchDist = next;
        schedule();
      }
    }
  }
  function onTouchEnd() { pinchDist = 0; }
  function onResize() { draw(); }

  var ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(function () { if (!destroyed) draw(); });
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
  window.addEventListener('resize', onResize);

  var controller = {
    setView: function (viewId, instant) {
      var v = views.find(function (x) { return x.id === viewId; }) || views[0];
      state.mode = 'orbit';
      state.activeCamera = null;
      state.hoveredPin = null;
      state.targetYaw = v.yaw;
      state.targetPitch = v.pitch;
      state.targetDist = v.dist;
      state.targetTx = v.tx;
      state.targetTz = v.tz;
      state.activeView = v.id;
      syncOrbitTargets();
      onSelectCamera(null);
      onViewChange(v.id);
      if (v.id === 'master') {
        state.selectedRoom = 'master';
        onSelectRoom('master');
      } else if (v.id === 'dining-kitchen') {
        state.selectedRoom = 'kitchen';
        onSelectRoom('kitchen');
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
      } else if (v.id === 'overview' || v.id === 'sunlight-context') {
        state.selectedRoom = null;
        onSelectRoom(null);
      }
      if (instant) {
        state.yaw = state.targetYaw;
        state.pitch = state.targetPitch;
        state.dist = state.targetDist;
        state.tx = state.targetTx;
        state.tz = state.targetTz;
        state.camX = state.targetCamX;
        state.camY = state.targetCamY;
        state.camZ = state.targetCamZ;
        state.lookX = state.targetLookX;
        state.lookY = state.targetLookY;
        state.lookZ = state.targetLookZ;
        state.fov = state.targetFov;
        state.wallT = 0;
        draw();
      } else {
        schedule();
      }
    },
    setInteriorCamera: function (camId, instant) {
      var camDef = cameras.find(function (c) { return c.id === camId; });
      if (!camDef) return;
      state.mode = 'interior';
      state.activeCamera = camDef.id;
      state.activeView = null;
      state.hoveredPin = null;
      state.targetCamX = camDef.cameraPos[0];
      state.targetCamY = camDef.cameraPos[1];
      state.targetCamZ = camDef.cameraPos[2];
      state.targetLookX = camDef.targetPos[0];
      state.targetLookY = camDef.targetPos[1];
      state.targetLookZ = camDef.targetPos[2];
      state.targetFov = camDef.fov || 55;
      state.targetWallT = 1;
      var ldx = state.targetLookX - state.targetCamX;
      var ldy = state.targetLookY - state.targetCamY;
      var ldz = state.targetLookZ - state.targetCamZ;
      state.fpYaw = Math.atan2(ldx, ldz);
      state.fpPitch = Math.atan2(ldy, Math.hypot(ldx, ldz) || 1);
      if (camDef.roomId) {
        state.selectedRoom = camDef.roomId;
        onSelectRoom(camDef.roomId);
      }
      onViewChange(null);
      onSelectCamera(camDef.id);
      if (instant) {
        state.camX = state.targetCamX;
        state.camY = state.targetCamY;
        state.camZ = state.targetCamZ;
        state.lookX = state.targetLookX;
        state.lookY = state.targetLookY;
        state.lookZ = state.targetLookZ;
        state.fov = state.targetFov;
        state.wallT = 1;
        draw();
      } else {
        schedule();
      }
    },
    exitInteriorCamera: function (instant) {
      controller.setView(views[0].id, instant);
    },
    setShowPins: function (show) {
      state.showPins = !!show;
      draw();
    },
    setCleanExportMode: function (clean) {
      state.cleanExport = !!clean;
      draw();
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
    setSunlight: function (patch) {
      if (!patch) return;
      if (patch.enabled !== undefined) state.sunlightEnabled = !!patch.enabled;
      if (patch.termId !== undefined) state.sunTermId = patch.termId;
      if (typeof patch.hour === 'number') state.sunHour = patch.hour;
      if (patch.showSurroundings !== undefined) state.showSurroundings = !!patch.showSurroundings;
      draw();
    },
    zoomBy: function (factor) {
      if (state.mode === 'interior') {
        state.targetFov = Math.max(40, Math.min(68, state.targetFov * factor));
        schedule();
        return;
      }
      var maxDist = state.sunlightEnabled ? 150 : 28;
      state.targetDist = Math.max(6.8, Math.min(maxDist, state.targetDist * factor));
      syncOrbitTargets();
      schedule();
    },
    reset: function () {
      controller.setView(views[0].id);
    },
    selectRoom: function (roomId) {
      state.selectedRoom = roomId;
      onSelectRoom(roomId);
      draw();
    },
    resize: function () {
      draw();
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
      window.removeEventListener('resize', onResize);
    },
  };

  draw();
  return controller;
}
