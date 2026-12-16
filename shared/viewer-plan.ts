import { BLUEPRINT_SPEC, createBlueprintSvgElement, type BlueprintOptions } from './floorplan-geometry.mjs';
import { roomAt } from './viewer-framing.mjs';

export function createPlan(host: HTMLElement, onScale: (n: number) => void, select: (id: string | null) => void) {
  const wrap = document.createElement('div');
  host.append(wrap);
  let scale = 1, x = 0, y = 0;
  let svg: SVGSVGElement;
  let drag: { id: number; x: number; y: number; px: number; py: number; moved: boolean } | null = null;

  function transform() {
    wrap.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    onScale(Math.round(scale * 100));
  }
  function zoom(factor: number) {
    scale = Math.min(4, Math.max(0.6, scale * factor));
    transform();
  }
  host.onwheel = e => {
    e.preventDefault();
    zoom(e.deltaY > 0 ? 0.92 : 1.09);
  };
  host.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) { drag = null; return; }
    host.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: x, py: y, moved: false };
  };
  host.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    x = drag.px + dx;
    y = drag.py + dy;
    transform();
  };
  host.onpointercancel = () => { drag = null; };
  host.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const click = !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
    drag = null;
    const matrix = svg.getScreenCTM();
    if (!click || !matrix) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const spec = BLUEPRINT_SPEC;
    select(roomAt((pt.x - spec.originX) / spec.scale, (pt.y - spec.originY) / spec.scale));
  };
  return {
    zoom,
    focus(room: { id: string; cx: number; cz: number }) {
      const { viewBoxW, viewBoxH, originX, originY, scale: unit } = BLUEPRINT_SPEC;
      const ratio = Math.min(host.clientWidth / viewBoxW, host.clientHeight / viewBoxH);
      scale = room.id === 'living' || room.id === 'master' ? 1.5
        : room.id === 'ensuite' || room.id === 'kitchen' ? 3.1 : 2.4;
      const cx = room.id === 'living' ? 3.34 : room.cx;
      const cz = room.id === 'kitchen' ? 2.94 : room.id === 'master' ? 8.6 : room.cz;
      x = (viewBoxW / 2 - originX - cx * unit) * ratio * scale;
      y = (viewBoxH / 2 - originY - cz * unit) * ratio * scale;
      transform();
    },
    reset() { x = y = 0; scale = 1; transform(); },
    render(options: BlueprintOptions) {
      svg = createBlueprintSvgElement(document, options);
      wrap.replaceChildren(svg);
      transform();
    },
    print() {
      // Only clone the generated SVG. No user data or inline script in the print window.
      const page = window.open('', '_blank');
      if (!page) return window.print();
      page.opener = null;
      page.document.title = '建筑平面图';
      const style = page.document.createElement('style');
      style.textContent = '@page{size:landscape;margin:10mm}body{margin:0}svg{width:100%;height:95vh}';
      page.document.head.append(style);
      page.document.body.append(svg.cloneNode(true));
      page.print();
    },
  };
}
