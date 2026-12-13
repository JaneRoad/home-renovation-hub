import { ACTIONS, KITCHEN_STOPS } from './kitchen-simulation.mjs';
import { LIGHT_ROOMS } from './room-lighting.mjs';

// Same accessible controls and state in the React and encrypted read-only viewers.
export function mountRoomControls(host, { visit, toggle, light, reset }) {
  if (!host) return null;
  const root = document.createElement('div');
  root.className = 'room-controls';
  const styles = document.createElement('style');
  styles.textContent = `
    .room-controls {padding:6px 12px;background:#faf8f5;border-bottom:1px solid #e9e4db;font-size:12px;line-height:1.4}
    .room-controls .rc-row {display:flex;align-items:center;gap:5px;flex-wrap:wrap}
    .room-controls .rc-panel {margin-top:6px;max-height:min(25vh,148px);overflow:auto}
    .room-controls [hidden] {display:none!important}
    .room-controls button {font:inherit;min-height:32px;padding:5px 10px;border:1px solid #e4dccf;border-radius:9px;color:#51473e;background:white;cursor:pointer}
    .room-controls button:hover {border-color:#997652}
    .room-controls button:disabled {opacity:.5;cursor:default}
    .room-controls button[aria-expanded=true],.room-controls .rc-visit {background:#584538;color:white}
    .room-controls button[aria-pressed=true] {background:#ffebbe;border-color:#dbb36c;color:#6d4017}
    .room-controls small {font-size:11.5px;color:#76685b}
    .room-controls .rc-hint {margin-left:auto;color:#80572f}
    @media(max-width:600px){
      .room-controls {padding:5px 7px}
      .room-controls button {min-height:36px;padding:6px 8px}
      .room-controls .rc-hint:not(:empty){width:100%;text-align:center}
    }
  `;
  function row(panel) {
    const el = document.createElement('div');
    el.className = 'rc-row' + (panel ? ' rc-panel' : '');
    el.hidden = panel;
    root.appendChild(el);
    return el;
  }
  function button(parent, name, label, act) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.testid = 'fp3d-' + name;
    b.textContent = label;
    b.onclick = act;
    parent.appendChild(b);
    return b;
  }
  function note(parent, text) {
    const el = document.createElement('small');
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  const header = row(false), kitchen = row(true), lights = row(true);
  button(header, 'visit-bar', '去餐厨 ↗', () => { visit('bar'); show(kitchen); }).className = 'rc-visit';
  const appliances = button(header, 'kitchen', '厨具', () => show(kitchen.hidden ? kitchen : null));
  const switches = button(header, 'lights', '分区灯', () => show(lights.hidden ? lights : null));
  const hint = note(header, '');
  hint.className = 'rc-hint';
  hint.setAttribute('role', 'status');
  function show(panel) {
    kitchen.hidden = panel !== kitchen;
    lights.hidden = panel !== lights;
    appliances.setAttribute('aria-expanded', String(!kitchen.hidden));
    switches.setAttribute('aria-expanded', String(!lights.hidden));
    appliances.textContent = kitchen.hidden ? '厨具 ▾' : '厨具 ▴';
    switches.textContent = lights.hidden ? '分区灯 ▾' : '分区灯 ▴';
  }
  show(null);
  for (const stop of KITCHEN_STOPS.slice(1)) {
    button(kitchen, 'visit-' + stop.id, stop.label + ' ↗', () => visit(stop.id));
  }
  const devices = {}, lamps = {};
  for (const [id, title] of Object.entries(ACTIONS)) {
    devices[id] = button(kitchen, 'use-' + id, title, () => toggle(id));
  }
  button(kitchen, 'stow', '全部收起', reset);
  note(kitchen, '轻触实物操作 · 开合与通行仅模拟，待复尺');
  button(lights, 'only-dining', '只亮餐厨', () => light('only'));
  button(lights, 'all-off', '全关', () => light('off'));
  for (const [id, title] of Object.entries(LIGHT_ROOMS)) {
    lamps[id] = button(lights, 'light-' + id, title, () => light(id));
  }
  const auto = button(lights, 'auto', '恢复自动', () => light('auto'));
  const status = note(lights, '');
  host.replaceChildren(styles, root);
  return {
    update(target, furniture, levels, overrides) {
      for (const [id, b] of Object.entries(devices)) {
        b.disabled = !furniture && id !== 'slide';
        const on = id === 'slide' ? !target.slide : !!target[id];
        b.setAttribute('aria-pressed', String(on));
        b.textContent = ACTIONS[id] + (on ? ' · 开' : ' · 关');
      }
      for (const [id, b] of Object.entries(lamps)) {
        b.setAttribute('aria-pressed', String(levels[id] > 0));
        b.textContent = LIGHT_ROOMS[id] + (id in overrides ? ' · 手动' : '');
      }
      const manual = Object.keys(overrides).length;
      auto.disabled = !manual;
      status.textContent = manual ? '未手动设置的灯随日照变化' : '自动 · 随日照变化';
    },
    hint(message) { if (hint.textContent !== message) hint.textContent = message; },
    destroy() { host.replaceChildren(); },
  };
}
