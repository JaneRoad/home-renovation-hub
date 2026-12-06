import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FLOORPLAN_3D_ROOMS,
  FLOORPLAN_3D_VIEWS,
  INTERIOR_CAMERA_VIEWS,
  mountFloorPlan3D,
  type FloorPlan3DController,
} from '../../shared/floorplan3d-engine.mjs';
import { CONCEPT_RENDERS } from '../../shared/concept-renders.mjs';
import { useLightbox } from './Lightbox';

type CompareMode = '3d' | 'split' | 'render';

export function FloorPlan3D({ houseArea }: { houseArea?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef<FloorPlan3DController | null>(null);
  const { open } = useLightbox();

  const [glassDoor, setGlassDoor] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [activeView, setActiveView] = useState<string | null>(FLOORPLAN_3D_VIEWS[0].id);
  const [activeCameraId, setActiveCameraId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<CompareMode>('3d');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cardCollapsed, setCardCollapsed] = useState(false);

  const activeCamera = activeCameraId
    ? INTERIOR_CAMERA_VIEWS.find((c) => c.id === activeCameraId) ?? null
    : null;
  const activeRender = activeCamera
    ? CONCEPT_RENDERS.find((r) => r.cameraId === activeCamera.id) ?? null
    : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = mountFloorPlan3D(canvas, {
      views: FLOORPLAN_3D_VIEWS,
      rooms: FLOORPLAN_3D_ROOMS,
      cameras: INTERIOR_CAMERA_VIEWS,
      initialGlassDoor: false,
      initialShowPins: true,
      onSelectRoom: setSelectedRoomId,
      onViewChange: setActiveView,
      onSelectCamera: (camId) => {
        setActiveCameraId(camId);
        if (camId) {
          setCardCollapsed(false);
        } else {
          setCompareMode('3d');
        }
      },
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, []);

  // 响应第五章效果图画廊「在 3D 中定位此机位」一键联动
  useEffect(() => {
    const handler = (ev: Event) => {
      const camId = (ev as CustomEvent<{ cameraId?: string }>).detail?.cameraId;
      if (!camId) return;
      setCompareMode('3d');
      setCardCollapsed(false);
      ctrlRef.current?.setInteriorCamera(camId);
    };
    window.addEventListener('fp3d-focus-camera', handler as EventListener);
    return () => window.removeEventListener('fp3d-focus-camera', handler as EventListener);
  }, []);

  // 全屏状态同步（原生 Fullscreen + fixed 固定浮层双兼容 + Esc 平滑退出）
  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
      return;
    }
    setIsFullscreen(true);
    const el = containerRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {
        // Safari/iOS 或 iframe 不支持原生全屏时自动保留 fixed inset-0 沉浸全屏浮层
      });
    }
  }, [isFullscreen, exitFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      if (typeof document !== 'undefined' && !document.fullscreenElement && isFullscreen) {
        // 仅当由原生全屏主动退出时关闭，避免不支持原生全屏的浏览器被误关
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        exitFullscreen();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen, exitFullscreen]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isFullscreen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const id = requestAnimationFrame(() => ctrlRef.current?.resize());
      return () => {
        cancelAnimationFrame(id);
        document.body.style.overflow = prev;
        requestAnimationFrame(() => ctrlRef.current?.resize());
      };
    }
    const id = requestAnimationFrame(() => ctrlRef.current?.resize());
    return () => cancelAnimationFrame(id);
  }, [isFullscreen, compareMode]);

  const handleToggleGlassDoor = (closed: boolean) => {
    setGlassDoor(closed);
    ctrlRef.current?.setGlassDoor(closed);
  };

  const handleTogglePins = () => {
    const next = !showPins;
    setShowPins(next);
    ctrlRef.current?.setShowPins(next);
  };

  const handlePickView = (viewId: string) => {
    setActiveView(viewId);
    setActiveCameraId(null);
    setCompareMode('3d');
    ctrlRef.current?.setView(viewId);
  };

  const handlePickCamera = (camId: string) => {
    if (activeCameraId === camId) {
      ctrlRef.current?.exitInteriorCamera();
      setActiveCameraId(null);
      setCompareMode('3d');
      return;
    }
    setCardCollapsed(false);
    ctrlRef.current?.setInteriorCamera(camId);
  };

  const handleReset = () => {
    setActiveView(FLOORPLAN_3D_VIEWS[0].id);
    setActiveCameraId(null);
    setSelectedRoomId(null);
    setCompareMode('3d');
    ctrlRef.current?.reset();
  };

  const openActiveRenderLightbox = () => {
    if (!activeRender) return;
    const allItems = CONCEPT_RENDERS.map((r) => ({
      kind: 'image' as const,
      src: r.url,
      caption: `📷 机位 ${r.cameraCode} · ${r.title} · ${r.caption}`,
    }));
    const idx = CONCEPT_RENDERS.findIndex((r) => r.id === activeRender.id);
    open(allItems, idx >= 0 ? idx : 0);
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
    <div
      ref={containerRef}
      data-floorplan-3d
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-paper'
          : 'overflow-hidden rounded-xl border border-sand bg-white shadow-card'
      }
    >
      {/* 顶部主控制条：移门一键对比 + 缩放、锚点开关与全屏观看 */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-sand px-3.5 py-2 ${
          isFullscreen ? 'bg-paper/92 backdrop-blur-md' : 'bg-linen/65 py-2.5'
        }`}
      >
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

        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
          <button
            type="button"
            data-testid="fp3d-toggle-pins"
            aria-pressed={showPins}
            onClick={handleTogglePins}
            className={`rounded-md border px-2.5 py-1 text-[12px] transition ${
              showPins
                ? 'border-walnut/60 bg-walnut-wash text-walnut-deep font-medium'
                : 'border-sand bg-white text-ink-mute hover:text-ink'
            }`}
          >
            📷 锚点{showPins ? '开' : '关'}
          </button>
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
          <button
            type="button"
            data-testid="fp3d-fullscreen"
            aria-pressed={isFullscreen}
            onClick={toggleFullscreen}
            className={`rounded-md border px-2.5 py-1 text-[12px] font-medium transition ${
              isFullscreen
                ? 'border-ink bg-ink text-paper'
                : 'border-walnut/60 bg-white text-walnut-deep hover:bg-walnut-wash'
            }`}
          >
            {isFullscreen ? '退出全屏 (Esc)' : '全屏观看'}
          </button>
        </div>
      </div>

      {/* 俯视快捷视角条 */}
      <div
        className={`flex flex-wrap items-center gap-1.5 border-b border-sand/80 px-3.5 py-1.5 ${
          isFullscreen ? 'bg-paper/85 backdrop-blur-sm' : 'bg-paper/70 py-2'
        }`}
      >
        <span className="mr-1 text-[11.5px] font-medium text-ink-mute">快捷视角：</span>
        {FLOORPLAN_3D_VIEWS.map((v) => {
          const on = !activeCameraId && activeView === v.id;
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

      {/* 📷 6 个室内人眼机位切换条 */}
      <div
        className={`flex flex-wrap items-center gap-1.5 border-b border-sand/80 px-3.5 py-1.5 ${
          isFullscreen ? 'bg-tint-warm/85 backdrop-blur-sm' : 'bg-tint-warm/65 py-2'
        }`}
      >
        <span className="mr-1 text-[11.5px] font-medium text-walnut-deep">📷 室内人眼机位（6 个）：</span>
        {INTERIOR_CAMERA_VIEWS.map((cam) => {
          const on = activeCameraId === cam.id;
          return (
            <button
              key={cam.id}
              type="button"
              data-testid={`fp3d-cam-${cam.id}`}
              aria-pressed={on}
              onClick={() => handlePickCamera(cam.id)}
              className={`rounded-md border px-2 py-0.5 text-[11.5px] transition ${
                on
                  ? 'border-ink bg-ink font-medium text-paper'
                  : 'border-sand bg-white text-ink-soft hover:border-walnut/60 hover:text-walnut-deep'
              }`}
            >
              {cam.code} · {cam.shortLabel}
            </button>
          );
        })}
        {activeCameraId && (
          <button
            type="button"
            onClick={() => handlePickView(FLOORPLAN_3D_VIEWS[0].id)}
            className="ml-auto rounded-md border border-sand bg-white px-2 py-0.5 text-[11.5px] text-ink-mute hover:border-walnut hover:text-ink"
          >
            返回鸟瞰俯视
          </button>
        )}
      </div>

      {/* 3D 交互画布 + 同机位照片级效果图对照区 */}
      <div
        className={`relative w-full bg-paper ${
          isFullscreen ? 'min-h-0 flex-1' : 'h-[400px] sm:h-[490px]'
        }`}
      >
        {/* 主舞台：支持 3D 单屏 / 同视角效果图 / 左右分屏对比 */}
        <div
          className={`grid h-full w-full ${
            activeRender && compareMode === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <div
            className={`relative h-full w-full ${
              activeRender && compareMode === 'render' ? 'hidden' : 'block'
            } ${activeRender && compareMode === 'split' ? 'border-b border-sand md:border-b-0 md:border-r' : ''}`}
          >
            <canvas
              ref={canvasRef}
              className="block h-full w-full select-none"
              aria-label="交互式 3D 户型示意模型（上北下南左西右东）"
            />
          </div>

          {activeRender && (compareMode === 'split' || compareMode === 'render') && (
            <div className="relative flex h-full w-full flex-col bg-linen/70" data-testid="fp3d-render-pane">
              <div className="flex items-center justify-between border-b border-sand/80 bg-white/90 px-3 py-1.5 text-[11.5px]">
                <span className="font-medium text-walnut-deep">
                  📷 机位 {activeRender.cameraCode} · 同视角照片级意向参考
                </span>
                <button
                  type="button"
                  onClick={openActiveRenderLightbox}
                  className="text-walnut hover:underline"
                >
                  高清放大
                </button>
              </div>
              <button
                type="button"
                onClick={openActiveRenderLightbox}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2"
                aria-label={`高清放大：${activeRender.title}`}
              >
                <img
                  src={activeRender.url}
                  alt={activeRender.title}
                  className="max-h-full max-w-full rounded-lg object-contain shadow-sm"
                />
              </button>
            </div>
          )}
        </div>

        {/* 右下角浮动「同机位照片级效果图对照」卡片（当选中室内人眼机位时弹出） */}
        {activeCamera && activeRender && (
          <aside
            data-testid="fp3d-camera-compare-card"
            className="absolute bottom-3 right-3 z-20 w-[264px] max-w-[calc(100%-24px)] overflow-hidden rounded-xl border border-sand bg-white/95 shadow-lg backdrop-blur-md sm:w-[296px]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-sand/80 bg-linen/80 px-3 py-1.5">
              <span className="truncate text-[11.5px] font-semibold text-walnut-deep">
                📷 机位 {activeCamera.code} · 同机位效果图对照
              </span>
              <button
                type="button"
                onClick={() => setCardCollapsed((c) => !c)}
                className="text-[11px] text-ink-mute hover:text-ink"
              >
                {cardCollapsed ? '展开' : '收起'}
              </button>
            </div>
            {!cardCollapsed && (
              <div className="space-y-2 p-2.5">
                {compareMode === '3d' && (
                  <button
                    type="button"
                    onClick={openActiveRenderLightbox}
                    className="group relative block aspect-video w-full overflow-hidden rounded-lg border border-sand bg-linen"
                    aria-label={`放大查看同机位效果图：${activeRender.title}`}
                  >
                    <img
                      src={activeRender.url}
                      alt={activeRender.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-ink/75 px-1.5 py-0.5 text-[10px] text-paper">
                      点击看大图
                    </span>
                  </button>
                )}
                <div
                  role="group"
                  aria-label="3D 与效果图对照切换"
                  className="grid grid-cols-3 gap-1 rounded-lg border border-sand bg-paper p-0.5 text-[11px]"
                >
                  {(
                    [
                      ['3d', '3D 空间'],
                      ['render', '同视角图'],
                      ['split', '左右分屏'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      data-testid={`fp3d-compare-${mode}`}
                      aria-pressed={compareMode === mode}
                      onClick={() => setCompareMode(mode)}
                      className={`rounded-md py-1 font-medium transition ${
                        compareMode === mode ? 'bg-ink text-paper' : 'text-ink-mute hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-[11.5px] leading-relaxed text-ink-soft">{activeCamera.note}</p>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* 房间点击 / 当前机位详情提示栏 */}
      <div className="border-t border-sand bg-tint-warm/75 px-4 py-2 text-[12.5px]">
        {activeCamera ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-ink">📷 {activeCamera.label}</span>
              <span className="ml-2 rounded border border-sand bg-white px-1.5 py-0.5 text-[11px] font-medium text-walnut">
                人眼高度约 {activeCamera.cameraPos[1].toFixed(2)}m · FOV {activeCamera.fov}°
              </span>
              <p className="mt-0.5 leading-relaxed text-ink-soft">{activeCamera.note}</p>
            </div>
            <button
              type="button"
              onClick={() => handlePickView(FLOORPLAN_3D_VIEWS[0].id)}
              className="btn-ghost shrink-0 text-[11.5px]"
            >
              退出人眼机位
            </button>
          </div>
        ) : selectedRoom ? (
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
            <span>拖拽 360° 旋转 · 滚轮缩放 · 点击画布 📷 01–06 锚点可飞入室内第一人称人眼透视并对照效果图</span>
            <span className="text-[11.5px] text-walnut">支持全屏观看与左右分屏对照</span>
          </div>
        )}
      </div>

      {/* 底部注脚 */}
      {!isFullscreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand/70 bg-white px-4 py-2 text-[11.5px] text-ink-mute">
          <span>{footText}</span>
          <span>
            含餐厨方案 A（高低台厨房 93–95/84–85cm + 西墙 2.11m 咖啡水吧 + 居中餐岛一体）、阳台三段与猫房、主卧方案 B 零衣柜与 6 个 📷 室内人眼机位对照
          </span>
        </div>
      )}
    </div>
  );
}
