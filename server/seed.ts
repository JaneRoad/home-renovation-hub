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
      note: '程序自带的示例图。上传真实的现场照片或视频后，概览页会自动换成你的资料。',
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
      community: '示例小区（在“编辑”里改成自己的）',
      unit: '示例楼栋 · 示例房号',
      floor: '高层中间楼层',
      area: '140㎡',
      layout: '四房两厅两卫',
      handover: '毛坯交付',
      parking: '地下车位一个（编号自己填）',
      household: '两位常住成员',
    },
    housePrivate: {
      price: '',
      contract: '购房合同、车位协议、付款和税费凭证收齐后放进“合同与费用”。',
      propertyFee: '',
      notes: '',
    },
    people: [
      { id: 'p-a', name: '成员 A', role: '上班族', note: '经常在家办公，需要稳定的网络和一个关上门够安静的房间。' },
      { id: 'p-b', name: '成员 B', role: '上班族', note: '衣服和日用品多，想要一个顺手的更衣和收纳角。' },
    ],
    schedule: [
      { id: 'm-buy', label: '签约买房', when: '已完成', status: 'done', note: '' },
      { id: 'm-handover', label: '收房验房', when: '等交房通知', status: 'todo', note: '重点看门窗密封、墙面渗水和屋面防水。' },
      { id: 'm-measure', label: '激光复尺', when: '收房后一周内', status: 'todo', note: '量各房间净尺寸、层高和梁底高度，决定吊顶和地暖怎么叠。' },
      { id: 'm-hvac', label: '暖通、新风方案和报价', when: '复尺后', status: 'todo', note: '中央空调、水地暖、新风按同一套图纸找两三家报价。' },
      { id: 'm-plan', label: '平面方案和设计定稿', when: '待定', status: 'todo', note: '' },
      { id: 'm-start', label: '开工', when: '待定', status: 'todo', note: '' },
    ],
    budget: {
      target: '按自己的情况填写，比如 30 万左右全包',
      ceiling: '尽量不超过目标',
      shareWithDesigner: true,
      publicNote: '希望方案一开始就按这个总数来配，系统类设备一起算进去。',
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
        { id: 'b-reserve', label: '机动', amount: null, note: '' },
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
        where: '入户',
        summary: '进门的一段小玄关。',
        points: ['想要换鞋凳、到顶的鞋柜。', '强弱电箱如果在这里，柜子要留检修门。'],
      },
      {
        id: 'r-living',
        name: '客厅',
        where: '南面',
        summary: '连着阳台的客厅，采光好。',
        points: ['电视或投影的位置先定下来，留好穿线管。', '吊顶、空调风管、地暖叠加后的净高要先算清楚。'],
      },
      {
        id: 'r-dining',
        name: '餐厅与厨房',
        where: '北面',
        summary: '厨房靠北，带窗。',
        points: ['要放洗碗机，冰箱尽量嵌进柜子里。', '橱柜布局按立管、烟道和燃气预留来排。'],
      },
      {
        id: 'r-master',
        name: '主卧',
        where: '南面',
        summary: '带独立卫生间的主卧。',
        points: ['衣帽区做 L 型，有一面全身镜。', '主卫干湿分开。'],
      },
      {
        id: 'r-study',
        name: '书房',
        where: '北面',
        summary: '在家办公用，以后可以改成卧室。',
        points: ['至少两个网口，桌面附近多留插座。', '门换实心门，注意隔音。'],
      },
      {
        id: 'r-bath',
        name: '公卫',
        where: '北面',
        summary: '带窗的公共卫生间。',
        points: ['淋浴做干湿分区。', '立管包好后做隔音。'],
      },
    ],
    style: {
      summary: '温暖克制的现代风格：大面积暖白、浅灰，局部木色和少量黑色收口，灯光柔和偏暖。',
      palette: [
        { name: '暖白', hex: '#F4F1EA' },
        { name: '浅灰', hex: '#D9D6D0' },
        { name: '木色', hex: '#8A6A4F' },
        { name: '哑光黑', hex: '#22211F' },
        { name: '暖光', hex: '#F2D7A6' },
      ],
      materials: ['大面积暖白墙面', '木饰面用在柜体和门', '少量哑光黑金属做收口和把手', '地面优先耐磨、好打理的材料'],
      lighting: '无主灯或弱化主灯，筒灯、灯带和落地灯组合，色温 2700K–3000K。',
      housework: ['洗烘一体或洗烘叠放', '嵌入式洗碗机', '扫拖机器人的基站有固定位置', '柜门少拉手、台面少缝隙'],
      catFriendly: ['如果有宠物：沙发和餐椅选耐抓面料', '门洞、柜子留宠物通道', '窗户和阳台加防护'],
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
      { id: 't-contract', title: '把购房合同扫描后放进“合同与费用”', note: '', done: false, visibility: 'private', createdAt: t, updatedAt: t },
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
