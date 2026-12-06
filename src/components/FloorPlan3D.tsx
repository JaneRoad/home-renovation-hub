import { useEffect, useRef, useState } from 'react';
import {
  FLOORPLAN_3D_ROOMS,
  FLOORPLAN_3D_VIEWS,
  mountFloorPlan3D,
  type FloorPlan3DController,
} from '../../shared/floorplan3d-engine.mjs';

export function FloorPlan3D({ houseArea }: { houseArea?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef<FloorPlan3DController | null>(null);
  const [glassDoor, setGlassDoor] = useState(false);
  const [activeView, setActiveView] = useState<string | null>(FLOORPLAN_3D_VIEWS[0].id);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = mountFloorPlan3D(canvas, {
      views: FLOORPLAN_3D_VIEWS,
      rooms: FLOORPLAN_3D_ROOMS,
      initialGlassDoor: false,
      onSelectRoom: setSelectedRoomId,
      onViewChange: setActiveView,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, []);

  const handleToggleGlassDoor = (closed: boolean) => {
    setGlassDoor(closed);
    ctrlRef.current?.setGlassDoor(closed);
  };

  const handlePickView = (viewId: string) => {
    setActiveView(viewId);
    ctrlRef.current?.setView(viewId);
  };

  const handleReset = () => {
    setActiveView(FLOORPLAN_3D_VIEWS[0].id);
    setSelectedRoomId(null);
    ctrlRef.current?.reset();
  };

  const selectedRoom = selectedRoomId
    ? FLOORPLAN_3D_ROOMS.find((r) => r.id === selectedRoomId) ?? null
    : null;

  const cleanArea = houseArea?.trim() ?? '';
  const footText =
    cleanArea && cleanArea !== '140㎡'
      ? `按 ${cleanArea} 实测尺寸比例建模示意，非最终施工图`
      : '按套内实测尺寸比例建模示意，非最终施工图';

  return (
    <div className="overflow-hidden rounded-xl border border-sand bg-white shadow-card" data-floorplan-3d>
      {/* 顶部主控制条：移门一键对比 + 缩放与重置 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-sand bg-linen/65 px-3.5 py-2.5">
        <div
          role="group"
          aria-label="卧室 D 隔断切换"
          className="inline-flex flex-wrap rounded-lg border border-sand bg-white p-0.5 text-[12px]"
        >
          <button
            type="button"
            data-testid="fp3d-door-open"
            aria-pressed={!glassDoor}
            onClick={() => handleToggleGlassDoor(false)}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              !glassDoor ? 'bg-ink text-paper' : 'text-ink-mute hover:text-ink'
            }`}
          >
            完全敞开大横厅（沙发背长电竞桌）
          </button>
          <button
            type="button"
            data-testid="fp3d-door-glass"
            aria-pressed={glassDoor}
            onClick={() => handleToggleGlassDoor(true)}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              glassDoor ? 'bg-ink text-paper' : 'text-ink-mute hover:text-ink'
            }`}
          >
            可选预留：极窄黑框隐藏轨道移门（默认敞开）
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[12px]">
          <button
            type="button"
            onClick={() => ctrlRef.current?.zoomBy(0.86)}
            className="btn px-2.5 py-1 text-[12px]"
            aria-label="放大 3D 视图"
          >
            放大 +
          </button>
          <button
            type="button"
            onClick={() => ctrlRef.current?.zoomBy(1.16)}
            className="btn px-2.5 py-1 text-[12px]"
            aria-label="缩小 3D 视图"
          >
            缩小 −
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="btn px-2.5 py-1 text-[12px]"
            data-testid="fp3d-reset"
          >
            重置视角
          </button>
        </div>
      </div>

      {/* 快捷视角切换条 */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-sand/80 bg-paper/70 px-3.5 py-2">
        <span className="mr-1 text-[11.5px] font-medium text-ink-mute">快捷视角：</span>
        {FLOORPLAN_3D_VIEWS.map((v) => {
          const on = activeView === v.id;
          return (
            <button
              key={v.id}
              type="button"
              data-testid={`fp3d-view-${v.id}`}
              aria-pressed={on}
              onClick={() => handlePickView(v.id)}
              className={`rounded-md border px-2.5 py-1 text-[12px] transition ${
                on
                  ? 'border-walnut bg-walnut-wash font-medium text-walnut-deep'
                  : 'border-sand bg-white text-ink-soft hover:border-stone-400 hover:text-ink'
              }`}
            >
              {v.label}
            </button>
          );
        })}
      </div>

      {/* 3D 交互画布 */}
      <div className="relative h-[380px] w-full bg-paper sm:h-[470px]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full select-none"
          aria-label="交互式 3D 户型示意模型（上北下南左西右东）"
        />
      </div>

      {/* 房间点击/选中详情提示栏 */}
      <div className="border-t border-sand bg-tint-warm/70 px-4 py-2.5 text-[12.5px]">
        {selectedRoom ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-ink">{selectedRoom.label}</span>
              <span className="ml-2 rounded border border-sand bg-white px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-walnut">
                {selectedRoom.area}
              </span>
              <p className="mt-1 leading-relaxed text-ink-soft">{selectedRoom.note}</p>
            </div>
            <button
              type="button"
              onClick={() => ctrlRef.current?.selectRoom(null)}
              className="btn-ghost shrink-0 text-[11.5px]"
            >
              关闭提示
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-ink-mute">
            <span>拖拽 360° 旋转 · 滚轮或按钮缩放 · 点击房间标签查看配置说明（原朝向：上北下南左西右东）</span>
            <span className="text-[11.5px] text-walnut">主卧点击可看边界提示</span>
          </div>
        )}
      </div>

      {/* 底部注脚 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand/70 bg-white px-4 py-2 text-[11.5px] text-ink-mute">
        <span>{footText}</span>
        <span>含阳台三段式与玻璃猫房、主卧方案 B（北段更衣梳妆闭环/柔性隔断/睡眠区零衣柜与西墙真隔音高脚床/保留飘窗）、次卧 B 方案 A1 与公卫二分离示意，具体以复尺为准</span>
      </div>
    </div>
  );
}
