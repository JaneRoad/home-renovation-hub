import {
  FLOORPLAN_3D_ROOMS, FLOORPLAN_3D_VIEWS, INTERIOR_CAMERA_VIEWS,
  mountFloorPlan3D, type FloorPlan3DMode, type FloorPlan3DOptions,
} from './floorplan3d-engine.mjs';
import { WALK_WAYPOINTS } from './floorplan-geometry.mjs';
import { ACTIONS, KITCHEN_STOPS } from './kitchen-simulation.mjs';
import { BATH_ACTIONS, HOME_ACTIONS } from './trial-layout.mjs';
import { LIGHT_ROOMS } from './room-lighting.mjs';
import { createSunlightSim, type SolarTermId } from './sunlight-sim.mjs';
import { createPlan } from './viewer-plan';

type Mode = FloorPlan3DMode | 'plan';
type Render = { cameraId: string; title: string; url: string };
const modes: Record<Mode, string> = { plan: '平面', '3d': '3D', interior: '室内', walk: '漫游', sunlight: '日照' };
const names: Record<string, string> = {
  ensuite: '主卫', living: '客厅', kitchen: '餐厨', 'bedroom-b': '北次卧', 'bedroom-d': '电竞区',
  master: '主卧', 'bedroom-a': '健身房', bath: '公卫', entry: '玄关',
};
const stops: Record<string, string> = {
  ensuite: 'ensuite', living: 'living', kitchen: 'bar', 'bedroom-b': 'study', 'bedroom-d': 'living',
  master: 'master-sleep', 'bedroom-a': 'gym', bath: 'bath-dry', entry: 'entry',
};
const icons = {
  room: 'M4 4h16v16H4z M11 4v9H4 M11 10h9 M15 20v-5',
  light: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  layers: 'M2 8l10-5 10 5-10 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  full: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  close: 'M5 5l14 14M5 19 19 5',
  reset: 'M4 5v6h6 M4 11a8 8 0 1 1 2 7',
  down: 'M6 9l6 6 6-6',
};
function icon(name: keyof typeof icons) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', icons[name]);
  svg.append(path);
  return svg;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function row(cls = '') { return el('div', 'fv-row ' + cls); }
function test(node: HTMLElement, id: string) { node.dataset.testid = 'fp3d-' + id; }
function button(id: string, label: string, click: () => void, title?: string) {
  const b = el('button', '', label);
  b.type = 'button';
  test(b, id);
  if (title) b.title = b.ariaLabel = title;
  b.onclick = click;
  return b;
}
function pressed(b: HTMLButtonElement, active: boolean) { b.ariaPressed = String(active); }

// Both the document and the encrypted reader mount this viewer. Only the host
// supplies image URLs and opens its lightbox. All state is local to one mount.
export function mountViewer(
  host: HTMLElement,
  renders: readonly Render[],
  enlarge: (index: number) => void,
  model?: Pick<FloorPlan3DOptions, 'views' | 'rooms' | 'cameras'>,
) {
  const views = model?.views ?? FLOORPLAN_3D_VIEWS;
  const rooms = model?.rooms ?? FLOORPLAN_3D_ROOMS;
  const cameras = model?.cameras ?? INTERIOR_CAMERA_VIEWS;
  const root = el('div', 'fv');
  root.dataset.floorplan3d = '';
  root.dataset.fullscreen = 'false';
  const header = el('div', 'fv-header');
  const navigation = row('fv-nav');
  const switcher = row('fv-modes');
  switcher.role = 'group';
  switcher.ariaLabel = '空间视图模式';
  const tools = row('fv-tools');
  header.append(navigation, switcher, tools);
  const stage = el('div', 'fv-stage');
  const pane = el('div', 'fv-pane');
  const canvas = el('canvas');
  canvas.tabIndex = 0;
  pane.append(canvas);
  const blueprint = el('div', 'fv-plan');
  const comparison = button('render-pane', '', () => {
    if (full) toggleFull();
    enlarge(renderIndex);
  }, '放大同机位效果图');
  comparison.className = 'fv-comparison';
  const photo = el('img');
  comparison.append(photo, el('span', '', '意向效果图 · 放大 ↗'));
  stage.append(blueprint, pane, comparison);
  const dock = row('fv-dock');
  const status = el('div', 'fv-feedback');
  status.role = 'status';
  const zoom = row('fv-zoom');
  root.append(header, stage, dock, zoom, status);
  host.replaceChildren(root);

  let mode: Mode = '3d', roomId: string | null = null;
  let cameraId = cameras[0].id, waypoint = 'living', split = false, renderIndex = 0;
  let furniture = true, dimensions = false, labels = false, pins = false;
  const layout = { west: false, original: false };
  let pose: Record<string, number> = {};
  let bed = false, glass = false, surroundings = true;
  let full = false, priorOverflow = '', notice = 0;
  let hour = 10.5, term: SolarTermId = 'winter-solstice', timer = 0;
  const sun = createSunlightSim();
  let panel: HTMLElement | null = null;
  let trigger: HTMLButtonElement | null = null;

  function feedback(message: string) {
    clearTimeout(notice);
    status.textContent = message;
    notice = window.setTimeout(() => { status.textContent = ''; }, 2200);
  }
  function closePanel(restore = false) {
    panel?.remove();
    panel = null;
    if (trigger) {
      trigger.ariaExpanded = 'false';
      if (restore) trigger.focus({ preventScroll: true });
      trigger = null;
    }
    if (mode !== 'sunlight') pause();
  }
  function disclosure(id: string, label: string, title: string, body: HTMLElement, side = 'left') {
    const pop = el('div', 'fv-pop fv-' + side);
    pop.dataset.viewerPanel = '';
    pop.role = 'group';
    pop.ariaLabel = title;
    const top = row('fv-pop-title');
    const close = button('close-' + id, '', () => closePanel(true), '关闭' + title);
    close.append(icon('close'));
    top.append(el('strong', '', title), close);
    pop.append(top, body);
    const b = button(id, label, () => {
      if (panel === pop) return closePanel(true);
      closePanel();
      trigger = b;
      panel = pop;
      root.append(pop);
      b.ariaExpanded = 'true';
      close.focus({ preventScroll: true });
    });
    b.ariaExpanded = 'false';
    b.title = title;
    return b;
  }
  function outside(e: Event) {
    if (panel && e.target instanceof Node && !panel.contains(e.target) && !trigger?.contains(e.target)) closePanel();
  }

  const modeButtons = (Object.keys(modes) as Mode[]).map(id => {
    const b = button('mode-' + id, modes[id], () => changeMode(id));
    switcher.append(b);
    return { id, b };
  });
  const roomList = el('div', 'fv-list');
  const chooseRoom = disclosure('rooms', '', '选择房间', roomList);
  const roomButtons = [null, ...rooms].map(room => {
    const id = room?.id ?? null;
    const b = button('room-' + (id || 'all'), id ? names[id] : '全屋', () => {
      closePanel(true);
      selectRoom(id);
    });
    if (room) {
      b.title = room.label + ' · ' + room.sub;
      b.append(el('small', '', room.area));
    }
    roomList.append(b);
    return { id, b };
  });
  const back = button('back', '← 全屋', () => {
    if (mode === 'plan' || mode === '3d') selectRoom(null);
    else { changeMode('3d'); selectRoom(null); }
    chooseRoom.focus({ preventScroll: true });
  });
  const gotoList = el('div', 'fv-list');
  test(gotoList, 'walk-menu');
  const go = disclosure('walk-goto', '', '直达房间', gotoList);
  for (const wp of [...WALK_WAYPOINTS, ...KITCHEN_STOPS]) {
    const id = KITCHEN_STOPS.includes(wp) ? 'visit-' : 'wp-';
    gotoList.append(button(id + wp.id, wp.label, () => visit(wp.id)));
  }
  function visit(id: string) {
    waypoint = id;
    changeMode('walk', id);
    canvas.focus({ preventScroll: true });
  }
  function selectRoom(id: string | null) {
    if (mode === 'plan') {
      setRoom(id);
      if (!id) plan.reset();
      else plan.focus(rooms.find(r => r.id === id)!);
    } else engine.selectRoom(id);
  }

  const percent = el('span', '', '100%');
  function magnify(factor: number) {
    if (mode === 'plan') plan.zoom(factor);
    else engine.zoomBy(1 / factor);
  }
  const reset = button('reset', '', () => {
    if (mode === 'plan') selectRoom(null);
    else if (mode === '3d' || mode === 'sunlight') engine.setMode(mode);
    else if (mode === 'walk') engine.teleportWalk(waypoint);
    else engine.setInteriorCamera(cameraId);
  }, '复位视角');
  reset.append(icon('reset'));
  const fullscreen = button('fullscreen', '', toggleFull, '全屏观看');
  fullscreen.append(icon('full'));
  const minus = button('minus', '−', () => magnify(1 / 1.16), '缩小视图');
  const plus = button('plus', '+', () => magnify(1.16), '放大视图');
  zoom.append(minus, percent, plus, reset, fullscreen);
  const plan = createPlan(blueprint, n => { percent.textContent = n + '%'; }, selectRoom);
  function redrawPlan() {
    plan.render({ ...layout, pose, showFurniture: furniture, showDimensions: dimensions, glassDoor: glass, sofaBedOpen: bed });
  }

  const layerList = row('fv-wrap');
  const layers = disclosure('layers', '', '图层', layerList, 'right');
  layers.ariaLabel = '图层';
  layers.append(icon('layers'));
  const showFurniture = button('check-furniture', '家具', () => {
    furniture = !furniture;
    engine.setShowFurniture(furniture);
    if (mode === 'plan') redrawPlan();
    updateActions();
  });
  const showDims = button('check-dimensions', '尺寸', () => {
    dimensions = !dimensions;
    pressed(showDims, dimensions);
    redrawPlan();
  });
  const printPlan = button('print-plan', '打印平面图', () => plan.print());
  const showLabels = button('check-labels', '房间标注', () => {
    labels = !labels;
    engine.setShowLabels(labels);
    pressed(showLabels, labels);
  });
  const showPins = button('toggle-pins', '机位锚点', () => {
    pins = !pins;
    engine.setShowPins(pins);
    pressed(showPins, pins);
  });
  pressed(showLabels, false);
  pressed(showPins, false);
  pressed(showDims, false);

  const bedToggle = row('fv-choice');
  test(bedToggle, 'sofabed-toggle');
  const fold = button('sofabed-folded', '收起', () => setBed(false));
  const unfold = button('sofabed-open', '展开', () => setBed(true));
  bedToggle.append(el('span', '', '折叠床'), fold, unfold);
  function setBed(open: boolean) {
    bed = open;
    engine.setSofaBedOpen(bed);
    if (mode === 'plan') redrawPlan();
    updateActions();
    feedback(bed ? '两椅靠门外南墙 · 先取被，柜前仅余 40 mm' : '已收起为沙发');
  }
  const doorToggle = row('fv-choice');
  const openDoor = button('door-open', '横厅敞开', () => setDoor(false));
  const closeDoor = button('door-glass', '合上移门', () => setDoor(true));
  closeDoor.title = '隐藏移门方案';
  doorToggle.append(openDoor, closeDoor);
  function setDoor(closed: boolean) {
    glass = closed;
    engine.setGlassDoor(closed);
    if (mode === 'plan') redrawPlan();
    updateActions();
    feedback(glass ? '横厅移门已合上' : '横厅已敞开');
  }

  function trial(key: keyof typeof layout, value: boolean) {
    if (!engine.setTrial(key, value)) return;
    layout[key] = value;
    if (mode === 'plan') redrawPlan();
    updateActions();
  }
  const east = button('east', '东灶', () => trial('west', false));
  const west = button('west', '西灶', () => trial('west', true));
  const revised = button('trial', '试排', () => trial('original', false));
  const original = button('original', '原模型', () => trial('original', true));
  const shower = row('fv-wrap'), bathCheck = row('fv-wrap');
  const equipment = row('fv-wrap'), clearance = row('fv-wrap');
  const utility = row('fv-wrap');
  const utilityMenu = disclosure('utility', '家政与猫房', '阳台开合', utility, 'bottom');
  const devices = Object.entries({ ...ACTIONS, ...BATH_ACTIONS, ...HOME_ACTIONS }).map(([id, label]) => {
    const b = button('use-' + id, label, () => engine.toggleKitchen(id));
    const parent = id in HOME_ACTIONS ? utility : id in BATH_ACTIONS
      ? ['bathDoor', 'pair', 'seat'].includes(id) ? bathCheck : shower
      : ['tap', 'prep', 'hob', 'serve', 'clear', 'passing'].includes(id) ? equipment : clearance;
    if (id !== 'gym') parent.append(b);
    return { id, label, b };
  });
  const gym = row('fv-choice');
  const exercises = ([['bench', '卧推', 1], ['stretch', '铺垫跟练', -1], ['park', '归位', 0]] as const)
    .map(([id, label, goal]) => {
      const b = button(id, label, () => engine.setGym(goal));
      gym.append(b);
      return { b, goal };
    });
  const desk = row('fv-choice');
  for (const { id, b } of devices) if (['chairs', 'storage'].includes(id)) desk.append(b);
  utility.append(el('small', '', '取衣时停跑。猫房西扇向南叠，清洁前先安置猫。'));
  equipment.append(el('small', '', '取物暂放 → 关冰箱 → 洗沥切配 → 双灶 → 南端盛盘 → 开门上桌。两人各 550 只余 80，开火前先让行。'));
  clearance.append(el('small', '', '西叠门净约 1088。收餐先放洗碗机上方，刮残收桶，再开机装碗。收门后取碗归抽。'));
  bathCheck.append(el('small', '', '西铰内开，关好门再试坐。两人站深 550，身后到南墙 680，进门先让左位。'));
  shower.append(el('small', '', '入口南墙先试手持再开顶喷。干巾在屏外，坡向北端地漏为试排。东窗仅演示内倒，平开轨迹待核。'));
  const wash = disclosure('wash', '淋浴', '试温与采光', shower, 'bottom');
  const occupants = disclosure('occupants', '站位', '门扇与站位', bathCheck, 'bottom');
  const kitchen = row('fv-choice');
  const stow = button('stow', '全部收起', () => engine.stowKitchen());
  const cook = disclosure('kitchen', '做饭', '备菜与上桌', equipment, 'bottom');
  const load = disclosure('clearance', '开合', '取物与收残', clearance, 'bottom');
  const bath = row('fv-choice');
  const walkHere = button('enter', '走进去 ↗', () => visit(stops[roomId!]));
  const roomTitle = el('div', 'fv-room-title');
  const details = el('div', 'fv-details');
  const info = disclosure('room-info', '', '房间信息', details, 'bottom');
  const actionRow = row('fv-actions');

  function updateActions() {
    pressed(east, !layout.west);
    pressed(west, layout.west);
    pressed(revised, !layout.original);
    pressed(original, layout.original);
    pressed(showFurniture, furniture);
    pressed(fold, !bed);
    pressed(unfold, bed);
    pressed(openDoor, !glass);
    pressed(closeDoor, glass);
    for (const { b, id } of devices) b.disabled = !furniture && id !== 'slide';
    const room = rooms.find(r => r.id === roomId);
    const focused = mode === '3d' || mode === 'plan';
    if (focused && room) {
      details.replaceChildren(el('strong', '', room.label + ' · ' + room.area), el('p', '', room.sub));
      if (room.id === 'kitchen') {
        details.append(el('p', '', room.note), el('p', '', '试排 600 转角 + 740 备菜（480 板、210 料、50 边）+ 180 缓冲 + 600 灶 + 320 盛盘。火心距 340，两只 300 锅余 40。通道 1180，两人各占 550 只余 80，开冰箱或热锅时错开。洗碗机按开门占 680 计，余 550。'));
      } else if (room.id === 'ensuite') {
        details.append(el('p', '', layout.original ? '原模型仅有 420 深的厕块，门扇与花洒未建模。切换试排查看完整使用空间。' : room.note));
      } else if (room.id !== 'master') details.append(el('p', '', room.note));
      info.replaceChildren(el('strong', '', names[room.id]), el('small', '', room.area), icon('down'));
      if (!roomTitle.contains(info)) roomTitle.append(info);
    } else roomTitle.replaceChildren();
    const controls: HTMLElement[] = [];
    if (roomId === 'bedroom-a') controls.push(furniture ? gym : enableFurniture);
    if (roomId === 'bedroom-b') controls.push(furniture ? bedToggle : enableFurniture);
    if (roomId === 'living' || roomId === 'bedroom-d') controls.push(doorToggle);
    if (roomId === 'living' && furniture) controls.push(utilityMenu);
    if (roomId === 'bedroom-d' && furniture) controls.push(desk);
    if (roomId === 'kitchen') {
      kitchen.replaceChildren(...(focused ? [east, west] : []), cook, load, stow);
      controls.push(furniture ? kitchen : enableFurniture);
    }
    if (roomId === 'ensuite') {
      bath.replaceChildren(...(focused ? [revised, original] : []), ...(layout.original ? [] : [occupants, wash]));
      controls.push(furniture ? bath : enableFurniture);
    }
    if (room && (mode === '3d' || mode === 'interior')) controls.push(walkHere);
    if (mode === 'walk' && !controls.length) controls.push(el('small', '', '摇杆或 WASD 移动 · 拖动环视'));
    if (controls.length !== actionRow.children.length || controls.some((item, i) => actionRow.children[i] !== item)) {
      actionRow.replaceChildren(...controls);
    }
    dock.hidden = mode !== 'sunlight' && mode !== 'interior' && !room && mode !== 'walk';
  }
  const enableFurniture = button('enable-furniture', '显示家具', () => showFurniture.click());
  function setRoom(id: string | null) {
    if (roomId !== id) {
      closePanel();
      status.textContent = '';
    }
    roomId = id;
    root.dataset.room = id || '';
    chooseRoom.replaceChildren(icon('room'), id ? names[id] : '全屋 · 选房', icon('down'));
    chooseRoom.ariaLabel = '选择房间，当前' + (id ? names[id] : '全屋');
    go.replaceChildren(icon('room'), id ? names[id] + ' · 定位' : '定位', icon('down'));
    back.hidden = !id && mode !== 'walk' && mode !== 'interior';
    for (const item of roomButtons) pressed(item.b, item.id === id);
    updateActions();
  }

  const cameraList = el('div', 'fv-list');
  const chooseCamera = disclosure('cameras', '', '室内机位', cameraList, 'bottom');
  const cameraOptions = cameras.map(c => {
    const b = button(c.id, c.code + ' ' + c.shortLabel, () => changeMode('interior', c.id));
    cameraList.append(b);
    return b;
  });
  function cycle(delta: number) {
    const index = cameras.findIndex(c => c.id === cameraId);
    changeMode('interior', cameras[(index + delta + cameras.length) % cameras.length].id);
  }
  const compare = button('toggle-split', '效果图对照', () => { split = !split; syncPhoto(); });
  const cameraRow = row('fv-camera');
  cameraRow.append(button('cam-prev', '‹', () => cycle(-1), '上一个室内机位'),
    chooseCamera, button('cam-next', '›', () => cycle(1), '下一个室内机位'), compare);
  function syncPhoto() {
    renderIndex = renders.findIndex(r => r.cameraId === cameraId);
    const render = renders[renderIndex];
    compare.disabled = !render;
    const visible = mode === 'interior' && split && !!render;
    pressed(compare, visible);
    stage.classList.toggle('fv-split', visible);
    comparison.hidden = !visible;
    if (visible) {
      photo.src = render.url;
      photo.alt = render.title;
    }
  }

  const lighting = el('div');
  const light = disclosure('lights', '', '光照与分区灯', lighting, 'right');
  const lightTime = el('span');
  light.append(icon('light'), lightTime);
  light.ariaLabel = '光照与分区灯';
  const presets = row();
  presets.append(button('quick-day', '日间', () => setHour(10.5)),
    button('quick-evening', '暮色', () => setHour(19)), button('quick-night', '夜间', () => setHour(21)));
  const lamps = el('div', 'fv-list fv-lamps');
  const lampButtons = Object.entries(LIGHT_ROOMS).map(([id, label]) => {
    const b = button('light-' + id, label, () => engine.light(id));
    lamps.append(b);
    return { b, id, label };
  });
  const auto = button('auto', '恢复自动', () => engine.light('auto'));
  const groups = row();
  groups.append(button('only-dining', '只亮餐厨', () => engine.light('only')),
    button('all-off', '全关', () => engine.light('off')), auto);
  const lampNote = el('small');
  const timeline = row('fv-timeline');
  const play = button('time-play', '▶', () => {
    if (timer) return pause();
    timer = window.setInterval(() => setHour(hour >= 21 ? 6 : hour + 0.25, true), 320);
    play.textContent = 'Ⅱ';
    play.ariaLabel = '暂停时间推演';
    pressed(play, true);
  });
  const slider = el('input');
  Object.assign(slider, { type: 'range', min: '6', max: '21', step: '0.25' });
  slider.ariaLabel = '全天光影时间';
  slider.oninput = () => setHour(Number(slider.value));
  test(slider, 'time-slider');
  const time = el('output');
  test(time, 'time-readout');
  timeline.append(play, el('small', '', '06'), slider, el('small', '', '21'), time);
  const sunRow = row('fv-sun');
  const readings = el('div', 'fv-readings');
  test(readings, 'sunlight-readout');
  const readout = disclosure('sun-readout-toggle', '采光读数', '采光读数', readings, 'right');
  const context = button('sun-surroundings', '周边楼体', () => {
    surroundings = !surroundings;
    pressed(context, surroundings);
    engine.setSunlight({ showSurroundings: surroundings });
  });
  pressed(context, true);
  const terms = sun.SOLAR_TERMS.map(t => {
    const b = button('sun-term-' + t.id, t.label, () => {
      term = t.id;
      syncTime();
    });
    sunRow.append(b);
    return { b, id: t.id };
  });
  const sunTools = row('fv-wrap');
  sunTools.append(context, showFurniture);
  const sunLayers = disclosure('sun-layers', '图层', '日照图层', sunTools, 'right');
  function pause() {
    clearInterval(timer);
    timer = 0;
    play.textContent = '▶';
    play.ariaLabel = '播放全天光影';
    pressed(play, false);
  }
  function setHour(next: number, playing = false) {
    if (!playing) pause();
    hour = next;
    syncTime();
  }
  function syncTime() {
    slider.value = String(hour);
    slider.ariaValueText = time.value = lightTime.textContent = sun.formatHour(hour);
    root.dataset.night = String(hour >= 17.25 || hour < 7.5);
    engine.setSunlight({ termId: term, hour, showSurroundings: surroundings });
    if (mode !== 'sunlight') return;
    for (const t of terms) pressed(t.b, t.id === term);
    const ev = sun.evaluateSunlight(term, hour);
    const day = sun.computeDaySummary(term);
    readings.replaceChildren(el('strong', '', ev.sun.termLabel + ' · ' + ev.sun.timeLabel),
      el('small', '', `高度 ${ev.sun.altitudeDeg.toFixed(1)}° · ${ev.sun.compassLabel} ${Math.round(ev.sun.azimuthDeg)}° · 正午 ${day.noonAltitudeDeg}°`));
    for (const win of ev.windows) {
      const line = row();
      line.append(el('span', '', win.label), el('strong', win.status, win.statusLabel));
      readings.append(line);
    }
    for (const w of day.windows.filter(w => ['south-hall', 'master-bay'].includes(w.id))) {
      readings.append(el('small', '', w.shortLabel + ' ' + w.rangeText + (w.totalHours ? ' · 约 ' + w.totalHours + ' 小时' : '')));
    }
  }

  const joystick = el('div', 'fv-joystick');
  test(joystick, 'walk-joystick');
  const knob = el('span');
  joystick.append(knob);
  pane.append(joystick);
  function move(e: PointerEvent) {
    if (!joystick.hasPointerCapture(e.pointerId)) return;
    const r = joystick.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    const distance = Math.max(24, Math.hypot(dx, dy));
    knob.style.transform = `translate(${24 * dx / distance}px,${24 * dy / distance}px)`;
    engine.setWalkInput(dx / distance, dy / distance);
  }
  joystick.onpointerdown = e => {
    joystick.setPointerCapture(e.pointerId);
    move(e);
  };
  joystick.onpointermove = move;
  joystick.onlostpointercapture = () => {
    knob.style.transform = '';
    engine.setWalkInput(0, 0);
  };

  const start = button('tour', '一键看全屋', () => {
    closePanel();
    pause();
    status.textContent = '';
    canvas.ariaLabel = '全屋导览，WASD 或拖动接管，Esc 退出';
    engine.controlTour('start');
    canvas.focus({ preventScroll: true });
  });
  start.className = 'fv-start';
  const guide = el('div', 'fv-guide');
  const place = el('strong');
  const subtitle = el('span');
  const track = el('progress');
  track.ariaLabel = '全屋导览进度';
  const previous = button('previous', '上一站', () => engine.controlTour('previous'));
  const nextStop = button('next', '下一站', () => engine.controlTour('next'));
  const playTour = button('play-tour', '暂停', () => engine.controlTour('toggle'));
  const exit = button('exit-tour', '退出', () => endTour(true));
  const transport = row('fv-transport');
  transport.append(previous, playTour, nextStop, exit);
  guide.append(place, subtitle, track, transport);
  root.append(start, guide);

  function endTour(focus = false) {
    if (!root.dataset.tour) return;
    delete root.dataset.tour;
    engine.controlTour('stop');
    canvas.ariaLabel = mode === 'walk' ? '漫游，WASD 或方向键走动，拖动环视，Esc 退出' : '3D 户型，点击房间聚焦，拖动旋转';
    joystick.hidden = mode !== 'walk';
    status.textContent = '';
    if (focus) start.focus({ preventScroll: true });
  }
  function onTour(s: Parameters<NonNullable<FloorPlan3DOptions['onTour']>>[0]) {
    root.dataset.tour = s.status;
    joystick.hidden = false;
    const label = s.status === 'manual' ? '手动漫游' : s.room;
    const title = (s.index + 1) + ' / ' + s.count + '　' + label;
    if (place.textContent !== title) place.textContent = title;
    const line = s.status === 'manual' ? '继续将回到刚才的路线' : s.status === 'ended' ? '全屋导览结束' : s.caption;
    if (subtitle.textContent !== line) subtitle.textContent = line;
    const action = s.status === 'ended' ? '重播' : s.status === 'playing' ? '暂停' : '继续';
    if (playTour.textContent !== action) playTour.textContent = action;
    previous.disabled = !s.index;
    nextStop.disabled = s.index === s.count - 1;
    track.max = s.duration;
    track.value = s.time;
  }

  function syncMode() {
    root.dataset.mode = mode;
    for (const item of modeButtons) pressed(item.b, mode === item.id);
    blueprint.hidden = mode !== 'plan';
    pane.hidden = mode === 'plan';
    joystick.hidden = mode !== 'walk';
    canvas.ariaLabel = mode === 'walk' ? '漫游，WASD 或方向键走动，拖动环视，Esc 退出'
      : mode === 'interior' ? '室内机位，拖动环视' : '3D 户型，点击房间聚焦，拖动旋转';
    const orbit = mode === '3d' || mode === 'plan';
    minus.hidden = plus.hidden = percent.hidden = !orbit && mode !== 'sunlight';
    const focused = document.activeElement;
    navigation.replaceChildren();
    tools.replaceChildren();
    if (mode === 'sunlight') {
      navigation.append(sunLayers);
      tools.append(readout);
      sunTools.append(showFurniture);
      dock.replaceChildren(sunRow, timeline);
    } else {
      if (orbit) navigation.append(chooseRoom);
      if (mode === 'walk') navigation.append(go);
      navigation.append(back);
      if (mode === 'plan') tools.append(showFurniture, showDims, printPlan);
      else {
        if (mode === '3d') {
          layerList.replaceChildren(showFurniture, showLabels, showPins);
          tools.append(layers);
        } else tools.append(showFurniture);
        lighting.replaceChildren(presets, timeline, groups, lamps, lampNote);
        tools.append(light);
      }
      dock.replaceChildren(mode === 'interior' ? cameraRow : roomTitle, actionRow);
    }
    syncPhoto();
    setRoom(roomId);
    syncTime();
    if (focused instanceof HTMLElement && root.contains(focused)) focused.focus({ preventScroll: true });
  }
  function transition() {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pane.animate?.([{ opacity: 0.55 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
  }

  function changeMode(next: Mode, target?: string) {
    endTour();
    if (!target && next === mode) return;
    closePanel(true);
    pause();
    status.textContent = '';
    const current = roomId;
    mode = next;
    roomId = null;
    if (next === 'interior') {
      cameraId = target || cameras.find(c => c.roomId === current)?.id || cameraId;
      engine.setInteriorCamera(cameraId);
      return;
    }
    if (next === 'walk') {
      waypoint = target || (current && stops[current]) || waypoint;
      if (KITCHEN_STOPS.some(w => w.id === waypoint) && !furniture) {
        furniture = true;
        engine.setShowFurniture(true);
      }
      engine.setMode('walk', { waypointId: waypoint });
    } else if (next === 'plan') {
      // Stop walking and keyboard input while WebGL is hidden.
      engine.setMode('3d', { instant: true });
      redrawPlan();
    } else {
      engine.setMode(next, { instant: true });
      if (next === '3d' && current) engine.selectRoom(current);
    }
    syncMode();
    if (next === 'plan') selectRoom(current);
    else transition();
  }

  const engine = mountFloorPlan3D(canvas, {
    views, rooms, cameras, sunlightSim: sun, keyboardHost: root, roomNames: names,
    onSelectRoom: setRoom,
    onSelectCamera(id) {
      if (!id) return;
      closePanel();
      pause();
      mode = 'interior';
      cameraId = id;
      const i = cameras.findIndex(c => c.id === id);
      const c = cameras[i];
      chooseCamera.replaceChildren(c.code + ' ' + c.shortLabel, icon('down'));
      cameraOptions.forEach((b, j) => pressed(b, i === j));
      syncMode();
      transition();
    },
    onZoomChange(n) { percent.textContent = n + '%'; },
    onObjectToggle(key) {
      if (key === 'bed') setBed(!bed);
      else setDoor(!glass);
    },
    onTour, onFeedback: feedback,
    onControlsChange(target, levels, overrides) {
      const changed = Object.keys(target).some(key => pose[key] !== target[key]);
      pose = { ...target };
      for (const { b, goal } of exercises) pressed(b, goal === pose.gym);
      if (changed && mode === 'plan') redrawPlan();
      for (const { id, b, label } of devices) {
        const active = ['slide', 'bathDoor', 'screen'].includes(id) ? !target[id] : !!target[id];
        pressed(b, active);
        b.textContent = ['prep', 'passing', 'clear', 'pair', 'seat', 'serve', 'chairs'].includes(id) ? label + (active ? ' ✓' : '') : label + (active ? ' · 开' : ' · 关');
      }
      for (const { id, b, label } of lampButtons) {
        pressed(b, levels[id] > 0);
        b.textContent = label + (id in overrides ? ' · 手动' : '');
      }
      auto.disabled = !Object.keys(overrides).length;
      lampNote.textContent = auto.disabled ? '自动随日照变化' : '其余灯光随日照变化';
    },
  });

  function setFull(value: boolean) {
    if (full === value) return;
    full = value;
    if (full) priorOverflow = document.body.style.overflow;
    document.body.style.overflow = full ? 'hidden' : priorOverflow;
    root.dataset.fullscreen = String(full);
    fullscreen.title = fullscreen.ariaLabel = full ? '退出全屏' : '全屏观看';
    fullscreen.replaceChildren(icon(full ? 'close' : 'full'));
    pressed(fullscreen, full);
    fullscreen.focus({ preventScroll: true });
  }
  function toggleFull() {
    closePanel();
    setFull(!full);
    if (full) root.requestFullscreen?.().catch(() => { /* CSS fallback */ });
    else if (document.fullscreenElement === root) void document.exitFullscreen();
  }
  function fullscreenChanged() {
    if (document.fullscreenElement !== root) setFull(false);
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (root.dataset.tour) endTour(true);
      else if (panel) closePanel(true);
      else if (full) toggleFull();
      else {
        if (mode !== '3d') changeMode('3d');
        else selectRoom(null);
        chooseRoom.focus({ preventScroll: true });
      }
    }
    if (e.key === 'Tab' && (panel || full)) {
      const items = Array.from((panel || root).querySelectorAll<HTMLElement>('button:enabled,input,[tabindex="0"]'))
        .filter(node => node.getClientRects().length);
      if (e.shiftKey && document.activeElement === items[0]) {
        e.preventDefault();
        items.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
        e.preventDefault();
        items[0]?.focus();
      }
    }
  }
  function focusRoom(e: Event) {
    const id = (e as CustomEvent).detail?.roomId;
    if (!rooms.some(r => r.id === id)) return;
    closePanel();
    changeMode('3d');
    if (!furniture) showFurniture.click();
    if (id === 'ensuite' && layout.original) trial('original', false);
    selectRoom(id);
    root.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function focusCamera(e: Event) {
    const id = (e as CustomEvent).detail?.cameraId;
    if (!cameras.some(c => c.id === id)) return;
    split = true;
    changeMode('interior', id);
  }

  pause();
  syncMode();
  root.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('fullscreenchange', fullscreenChanged);
  window.addEventListener('fp3d-focus-room', focusRoom);
  window.addEventListener('fp3d-focus-camera', focusCamera);
  return {
    destroy() {
      pause();
      clearTimeout(notice);
      if (full) setFull(false);
      engine.destroy();
      window.removeEventListener('fp3d-focus-room', focusRoom);
      window.removeEventListener('fp3d-focus-camera', focusCamera);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('fullscreenchange', fullscreenChanged);
      root.remove();
    },
  };
}
