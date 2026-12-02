import type { FileEntry, HubState } from '../shared/types';

/**
 * 首次启动（DATA_DIR/hub-state.json 不存在）时使用的通用示例数据。
 *
 * 这里只放完全虚构的示例内容，真实的房子信息、照片和视频都应该在站点里编辑、
 * 上传，保存在 DATA_DIR 里，永远不要写进代码库。
 * 已经有 hub-state.json 的数据目录不会被这里的内容覆盖。
 */
export const SEED_TIME = '2026-01-01T09:00:00+08:00';

export interface SeedAsset {
  id: string;
  source: string; // seed-assets 下的文件名
  entry: Omit<FileEntry, 'createdAt' | 'updatedAt' | 'size' | 'storage' | 'source'>;
}

/** 随镜像一起分发的通用示例图（纯 SVG 占位图，不含任何真实房屋信息） */
export const SEED_ASSETS: SeedAsset[] = [
  {
    id: 'sample-floor-plan',
    source: 'sample-floor-plan.svg',
    entry: {
      id: 'sample-floor-plan',
      category: '02-户型与复尺',
      name: '示例户型图（占位）.svg',
      note: '程序自带的示例户型图。把自己的户型图上传到“户型与复尺”后，可以删掉这张。',
      mime: 'image/svg+xml',
      visibility: 'public',
      key: '02-户型与复尺/示例户型图-占位.svg',
    },
  },
  {
    id: 'sample-site-view',
    source: 'sample-site-view.svg',
    entry: {
      id: 'sample-site-view',
      category: '03-现场与验房实拍',
      name: '示例现场视野（占位）.svg',
      note: '程序自带的示例图。上传真实的现场照片或视频后，页面会自动换成你的资料。',
      mime: 'image/svg+xml',
      visibility: 'public',
      key: '03-现场与验房实拍/示例现场视野-占位.svg',
    },
  },
];

export function createSeedState(): HubState {
  const t = SEED_TIME;
  return {
    schema: 1,
    updatedAt: t,
    house: {
      name: '示例新家',
      community: '',
      unit: '',
      floor: '高层中间楼层',
      area: '140㎡',
      layout: '四房两厅两卫',
      handover: '毛坯交付',
      parking: '',
      household: '两位常住成员',
      deliveryHighlights: [
        '毛坯交付，动工前须向物业调取原建筑、结构、水电与暖通竣工图',
        '所有定制尺寸、地暖找平与吊顶高度须以现场激光复尺为准',
        '不依据宣传户型图墙线粗细判断承重墙',
      ],
    },
    // 旧版字段，只为兼容保留；站点只管装修本身，不再展示或编辑
    housePrivate: { price: '', contract: '', propertyFee: '', notes: '' },
    basics: {
      propertyTypes: {
        id: 'prop-type',
        label: '房屋属性',
        options: ['毛坯新房', '精装新房', '二手房'],
        selected: ['毛坯新房'],
      },
      usageTypes: {
        id: 'usage-type',
        label: '装修用途',
        options: ['长期自住', '短期过渡', '家人居住'],
        selected: ['长期自住'],
      },
      renovationRules: [
        '保留公区通透采光，优先合理动线而非过度装饰',
        '不依据营销图判断承重墙，拆改前核对原结构竣工图',
        '优先保障防水、隔音、净高与机电管线检修条件',
      ],
      budgetPriorities: [
        '环保与隐蔽工程（水电、防水、基层材料）',
        '机电舒适系统（地暖、中央空调、新风）',
        '空间布局与动线合理性',
        '高频储物与家务自动化落地',
        '整体色彩、灯光与表面材质质感',
        '品牌溢价（同类达标下优先性价比）',
      ],
    },
    people: [
      {
        id: 'p-a',
        name: '成员 A',
        role: '上班族',
        note: '经常在家办公，需要稳定的网络和一个关上门够安静的房间。',
        traits: [
          { label: '居家办公', value: '高频使用电脑，重视有线网口与理线' },
          { label: '生活习惯', value: '偏好简洁台面与低维护地面材料' },
        ],
      },
      {
        id: 'p-b',
        name: '成员 B',
        role: '上班族',
        note: '衣服和日用品多，想要一个顺手的更衣和收纳角。',
        traits: [
          { label: '日常收纳', value: '高频衣物分区悬挂，减少翻找' },
          { label: '家务偏好', value: '洗碗机、洗烘与扫拖机器人自动运行' },
        ],
      },
    ],
    occupancy: [
      { id: 'occ-1', period: '入住～2年', plan: '两位常住，保留独立书房与运动空间', beds: '1 张主床 + 临时留宿' },
      { id: 'occ-2', period: '2～5年', plan: '不作不可逆格局破坏，预留父母偶来短住能力', beds: '1–2 张床' },
      { id: 'occ-3', period: '5～10年', plan: '次卧可按阶段切换为家庭成员卧室', beds: '2–3 张床' },
      { id: 'occ-4', period: '10年以上', plan: '长期自住，强调耐久好打理与检修便利', beds: '2 张床' },
    ],
    livingHabits: [
      { id: 'hab-work', category: '办公与桌面', items: ['预留有线网口与充足桌面插座，隐藏电源线理线槽'] },
      { id: 'hab-media', category: '客厅影音', items: ['预埋影音穿线管，保证南向采光与观影不反光'] },
      { id: 'hab-sleep', category: '洗漱与睡眠', items: ['卧室隔音遮光到位，卫生间台盆易清洁且无死角'] },
      { id: 'hab-clean', category: '烹饪与家务自动化', items: ['嵌入式洗碗机、洗烘叠放、扫拖机器人上下水基站'] },
      { id: 'hab-smart', category: '智能家居', items: ['基础电动窗帘、分区无主灯场景调光与起夜感应灯'] },
    ],
    schedule: [
      { id: 'm-budget', label: '定下装修预算和重点', when: '已完成', status: 'done', note: '40 万软硬装全包，优先保证地暖、中央空调和新风。' },
      { id: 'm-handover', label: '收房验房', when: '等交房通知', status: 'doing', note: '重点看门窗密封、墙面渗水和屋面防水。' },
      { id: 'm-measure', label: '激光复尺', when: '收房后一周内', status: 'todo', note: '量各房间净尺寸、层高和梁底高度，决定吊顶和地暖怎么叠。' },
      { id: 'm-hvac', label: '暖通、新风方案和报价', when: '复尺后', status: 'todo', note: '中央空调、水地暖、新风按同一套图纸找两三家报价。' },
      { id: 'm-plan', label: '平面方案和设计定稿', when: '待定', status: 'todo', note: '' },
      { id: 'm-start', label: '开工', when: '待定', status: 'todo', note: '' },
    ],
    budget: {
      target: '40 万软硬装全包',
      ceiling: '签约/下单 ≤ 35 万 + 5 万不动用机动金',
      shareWithDesigner: true,
      publicNote: '希望方案一开始就按 40 万全包口径配齐，地暖、中央空调、新风等系统设备和软装全部包含在内。',
      privateNote: '',
      lines: [
        { id: 'b-hvac', label: '中央空调 + 水地暖 + 新风', amount: null, note: '等暖通报价' },
        { id: 'b-water', label: '净水 / 软水', amount: null, note: '' },
        { id: 'b-window', label: '阳台封窗', amount: null, note: '' },
        { id: 'b-base', label: '基础硬装（水电、泥木、油漆）', amount: null, note: '' },
        { id: 'b-material', label: '主材（瓷砖、地板、卫浴、门）', amount: null, note: '' },
        { id: 'b-cabinet', label: '定制柜', amount: null, note: '' },
        { id: 'b-appliance', label: '厨电与家电', amount: null, note: '' },
        { id: 'b-soft', label: '灯具与软装', amount: null, note: '' },
        { id: 'b-reserve', label: '机动金（不可提前动用）', amount: 5, note: '留作增项缓冲' },
      ],
    },
    systems: [
      { id: 's-ac', label: '中央空调', included: true, note: '风管和出风口要沿着梁排，复尺后再定内机位置。' },
      { id: 's-floor', label: '水地暖', included: true, note: '热源和找平厚度、层高一起算。' },
      { id: 's-fresh', label: '新风系统', included: true, note: '倾向带热回收的，主机位置和吊顶、空调风管一起排。' },
      { id: 's-water', label: '全屋净水 / 软水', included: true, note: '进户装前置过滤，厨房水槽下留净水机的位置和插座。' },
      { id: 's-window', label: '阳台封窗', included: true, note: '注意避开阳台的立管和地漏。' },
    ],
    rooms: [
      {
        id: 'r-entry',
        name: '玄关',
        area: '入户区',
        where: '入户',
        summary: '进门的一段小玄关。',
        points: ['想要换鞋凳、到顶的鞋柜。', '强弱电箱如果在这里，柜子要留检修门。'],
        avoid: ['进门鞋子堆在地上无处落脚', '鞋柜没有透气孔导致异味', '检修门被柜体封死'],
        mapBoxes: [{ x: 70, y: 63.3, w: 22.5, h: 26.7 }],
      },
      {
        id: 'r-living',
        name: '客厅',
        area: '公区',
        where: '南面',
        summary: '连着阳台的客厅，采光好。',
        points: ['电视或投影的位置先定下来，留好穿线管。', '吊顶、空调风管、地暖叠加后的净高要先算清楚。'],
        avoid: ['沙发周边缺充电插座', '过厚吊顶压低空间净高', '杂乱电线暴露在墙面'],
        mapBoxes: [{ x: 37.5, y: 38.3, w: 32.5, h: 51.7 }],
      },
      {
        id: 'r-dining',
        name: '餐厅与厨房',
        area: '餐厨区',
        where: '北面',
        summary: '厨房靠北，带窗。',
        points: ['要放洗碗机，冰箱尽量嵌进柜子里。', '橱柜布局按立管、烟道和燃气预留来排。'],
        avoid: ['备菜台面过短或动线打架', '台面接缝积污难以擦洗', '冰箱散热空间预留不足'],
        mapBoxes: [{ x: 37.5, y: 10, w: 25, h: 28.3 }],
      },
      {
        id: 'r-master',
        name: '主卧',
        area: '套房',
        where: '南面',
        summary: '带独立卫生间的主卧。',
        points: ['衣帽区做 L 型，有一面全身镜。', '主卫干湿分开。'],
        avoid: ['窗帘漏光影响睡眠', '过道偏窄造成压迫感'],
        mapBoxes: [{ x: 7.5, y: 50, w: 30, h: 40 }],
      },
      {
        id: 'r-study',
        name: '书房',
        area: '北向房',
        where: '北面',
        summary: '在家办公用，以后可以改成卧室。',
        points: ['至少两个网口，桌面附近多留插座。', '门换实心门，注意隔音。'],
        avoid: ['隔音差导致办公相互干扰', '桌面光线背光或刺眼'],
        mapBoxes: [{ x: 7.5, y: 10, w: 30, h: 40 }],
      },
      {
        id: 'r-bath',
        name: '公卫',
        area: '北向明卫',
        where: '北面',
        summary: '带窗的公共卫生间。',
        points: ['淋浴做干湿分区。', '立管包好后做隔音。'],
        avoid: ['下水返臭或地漏排水缓慢', '台面水渍难清理'],
        mapBoxes: [{ x: 70, y: 38.3, w: 22.5, h: 25 }],
      },
    ],
    style: {
      summary: '温暖克制的意式极简：大面积暖白、浅灰，局部深胡桃木与少量哑光黑收口，灯光柔和偏暖。',
      palette: [
        { name: '暖白', hex: '#FAF8F5' },
        { name: '暖米灰', hex: '#E7E2DA' },
        { name: '胡桃木', hex: '#6E533E' },
        { name: '哑光黑', hex: '#1F1E1C' },
        { name: '暖光', hex: '#EED6AA' },
      ],
      materials: ['大面积暖白墙面', '木饰面用在柜体和门', '少量哑光黑金属做收口和把手', '地面优先耐磨、好打理的材料'],
      lighting: '无主灯或弱化主灯，筒灯、灯带和落地灯组合，色温 2700K–3000K。',
      housework: ['洗烘一体或洗烘叠放', '嵌入式洗碗机', '扫拖机器人的基站有固定位置', '柜门少拉手、台面少缝隙'],
      catFriendly: [],
      chipGroups: [
        { id: 'cg-color', label: '喜欢的颜色', options: ['暖白/米白', '浅灰/石色', '深胡桃木', '哑光黑点缀', '低饱和大地色', '高饱和撞色'], selected: ['暖白/米白', '浅灰/石色', '深胡桃木', '哑光黑点缀'] },
        { id: 'cg-style', label: '风格倾向', options: ['意式极简', '现代简约', '原木奶油', '中古包豪斯', '轻法式', '日式侘寂'], selected: ['意式极简', '现代简约'] },
        { id: 'cg-mat', label: '喜欢的材质', options: ['哑光漆面', '天然木饰面', '微水泥/哑光砖', '哑光金属收口', '岩板/石材', '亮面烤漆'], selected: ['哑光漆面', '天然木饰面', '微水泥/哑光砖', '哑光金属收口'] },
        { id: 'cg-focus', label: '材质关注点', options: ['环保等级', '耐脏易打理', '低反光耐看质感', '实用耐造', '高性价比'], selected: ['环保等级', '耐脏易打理', '低反光耐看质感'] },
        { id: 'cg-soft', label: '软装与智能偏好', options: ['克制少物显大', '低饱和舒缓配色', '接入全屋智能', '灯具氛围优先', '留白可变软装'], selected: ['克制少物显大', '低饱和舒缓配色', '接入全屋智能'] },
      ],
      references: [
        {
          id: 'ref-1',
          title: '意式极简暖白横厅与木饰面收口参考',
          source: '实景案例参考',
          url: '',
          note: '仅参考配色比例、无主灯层次与大面宽通透感；落地选材仍以 40 万全包预算为准。',
          tags: ['意式极简', '暖白+胡桃木', '大横厅'],
          fileId: null,
        },
      ],
    },
    siteNotes: [
      {
        id: 'n-sample',
        time: '00:00',
        title: '示例：现场记录',
        body: '看现场或实拍视频时，把要留意的地方记在这里，可以关联资料库里的一张图片。',
        fileId: 'sample-site-view',
        attention: false,
      },
    ],
    privateMemo: '',
    todos: [
      { id: 't-drawings', title: '向开发商或物业要建筑、结构、水电和暖通竣工图', note: '', done: false, visibility: 'public', createdAt: t, updatedAt: t },
      { id: 't-height', title: '复尺时量梁底净高和各房间层高', note: '', done: false, visibility: 'public', createdAt: t, updatedAt: t },
      { id: 't-hvac-quote', title: '拿同一套图纸找两三家做中央空调 + 地暖 + 新风报价', note: '', done: false, visibility: 'public', createdAt: t, updatedAt: t },
      { id: 't-contract', title: '装修合同签好后扫描放进“合同与费用”', note: '', done: false, visibility: 'private', createdAt: t, updatedAt: t },
    ],
    records: [
      {
        id: 'rec-sample',
        date: '2026-01-01',
        kind: '其他',
        title: '开始用装修协同站',
        body: '这是一条示例记录，可以删掉。',
        visibility: 'public',
        createdAt: t,
        updatedAt: t,
      },
    ],
    files: [],
    shares: [],
    drive: { contextFileId: null, lastSyncAt: null, lastError: null },
  };
}
