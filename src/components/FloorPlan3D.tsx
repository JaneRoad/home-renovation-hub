import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FLOORPLAN_3D_ROOMS,
  FLOORPLAN_3D_VIEWS,
  INTERIOR_CAMERA_VIEWS,
  mountFloorPlan3D,
  type FloorPlan3DController,
} from '../../shared/floorplan3d-engine.mjs';
import {
  createSunlightSim,
  QUICK_HOURS,
  SOLAR_TERMS,
  type SolarTermId,
  type WindowSunlightStatus,
} from '../../shared/sunlight-sim.mjs';
import { CONCEPT_RENDERS } from '../../shared/concept-renders.mjs';
import { useLightbox } from './Lightbox';

const SUNLIGHT_SIM = createSunlightSim();

function statusBadgeClass(status: WindowSunlightStatus): string {
  switch (status) {
    case 'direct':
      return 'border-amber-300/80 bg-amber-50 text-amber-900';
    case 'occluded':
      return 'border-slate-300/80 bg-slate-100 text-slate-700';
    case 'night':
      return 'border-stone-300 bg-stone-200/80 text-stone-600';
    default:
      return 'border-sand bg-linen/80 text-ink-soft';
  }
}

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

  // 动态日照模拟状态（默认关闭，保持原有清爽展示照明）
  const [sunlightOn, setSunlightOn] = useState(false);
  const [sunTermId, setSunTermId] = useState<SolarTermId>('winter-solstice');
  const [sunHour, setSunHour] = useState<number>(12.0);
  const [showSurroundings, setShowSurroundings] = useState(true);
  const [sunPlaying, setSunPlaying] = useState(false);
  const [sunCardCollapsed, setSunCardCollapsed] = useState(false);

  const sunEval = useMemo(
    () => (sunlightOn ? SUNLIGHT_SIM.evaluateSunlight(sunTermId, sunHour) : null),
    [sunlightOn, sunTermId, sunHour],
  );
  const sunDaySummary = useMemo(
    () => (sunlightOn ? SUNLIGHT_SIM.computeDaySummary(sunTermId) : null),
    [sunlightOn, sunTermId],
  );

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
      sunlightSim: SUNLIGHT_SIM,
      initialSunlight: {
        enabled: false,
        termId: 'winter-solstice',
        hour: 12.0,
        showSurroundings: true,
      },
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

  // 同步日照模拟参数至 3D 渲染器
  useEffect(() => {
    ctrlRef.current?.setSunlight({
      enabled: sunlightOn,
      termId: sunTermId,
      hour: sunHour,
      showSurroundings,
    });
  }, [sunlightOn, sunTermId, sunHour, showSurroundings]);

  // 日照动画播放（06:00 – 19:00 按 15 分钟刻度平滑推进）
  useEffect(() => {
    if (!sunlightOn || !sunPlaying) return;
    const timer = window.setInterval(() => {
      setSunHour((prev) => {
        const next = Math.round((prev + 0.25) * 4) / 4;
        return next > 19 ? 6 : next;
      });
    }, 360);
    return () => window.clearInterval(timer);
  }, [sunlightOn, sunPlaying]);

  const handleToggleSunlight = () => {
    const next = !sunlightOn;
    setSunlightOn(next);
    if (!next) {
      setSunPlaying(false);
      if (activeView === 'sunlight-context') {
        setActiveView(FLOORPLAN_3D_VIEWS[0].id);
        ctrlRef.current?.setView(FLOORPLAN_3D_VIEWS[0].id);
      }
    } else {
      setSunCardCollapsed(false);
    }
  };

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
    if (viewId === 'sunlight-context') {
      setSunlightOn(true);
      setShowSurroundings(true);
      setSunCardCollapsed(false);
      ctrlRef.current?.setSunlight({
        enabled: true,
        termId: sunTermId,
        hour: sunHour,
        showSurroundings: true,
      });
    }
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
            data-testid="fp3d-toggle-sunlight"
            aria-pressed={sunlightOn}
            onClick={handleToggleSunlight}
            className={`rounded-md border px-2.5 py-1 text-[12px] font-medium transition ${
              sunlightOn
                ? 'border-amber-500/80 bg-amber-50 text-amber-900 shadow-sm'
                : 'border-sand bg-white text-ink-soft hover:border-amber-400 hover:text-amber-900'
            }`}
          >
            ☀️ 日照模拟{sunlightOn ? ' · 开' : ''}
          </button>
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

      {/* ☀️ 动态日照模拟控制条（开启时展开：四节气 + 时间滑块 + 播放/暂停 + 快捷时刻 + 周边楼体开关） */}
      {sunlightOn && sunEval && (
        <div
          data-testid="fp3d-sunlight-bar"
          className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-200/75 px-3.5 py-2 text-[12px] ${
            isFullscreen ? 'bg-amber-50/92 backdrop-blur-md' : 'bg-amber-50/55'
          }`}
        >
          <div role="group" aria-label="节气切换" className="inline-flex flex-wrap items-center gap-1">
            <span className="mr-0.5 text-[11.5px] font-medium text-amber-900/80">节气：</span>
            {SOLAR_TERMS.map((term) => {
              const on = sunTermId === term.id;
              return (
                <button
                  key={term.id}
                  type="button"
                  data-testid={`fp3d-sun-term-${term.id}`}
                  aria-pressed={on}
                  onClick={() => setSunTermId(term.id)}
                  className={`rounded-md border px-2 py-0.5 text-[11.5px] transition ${
                    on
                      ? 'border-amber-700 bg-amber-800 font-medium text-paper'
                      : 'border-amber-200/90 bg-white text-ink-soft hover:border-amber-400 hover:text-ink'
                  }`}
                >
                  {term.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex min-w-[230px] flex-1 flex-nowrap items-center gap-2">
            <button
              type="button"
              data-testid="fp3d-sun-play"
              aria-pressed={sunPlaying}
              onClick={() => setSunPlaying((p) => !p)}
              className={`shrink-0 rounded-md border px-2 py-0.5 text-[11.5px] font-medium transition ${
                sunPlaying
                  ? 'border-ink bg-ink text-paper'
                  : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-50'
              }`}
            >
              {sunPlaying ? '⏸ 暂停' : '▶ 播放'}
            </button>
            <input
              type="range"
              data-testid="fp3d-sun-slider"
              aria-label="日照模拟时间"
              min={6}
              max={19}
              step={0.25}
              value={sunHour}
              onChange={(e) => {
                setSunPlaying(false);
                setSunHour(Number(e.target.value));
              }}
              className="h-1.5 min-w-[100px] flex-1 cursor-pointer accent-amber-700"
            />
            <span className="shrink-0 rounded border border-amber-200 bg-white px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums text-amber-900">
              {sunEval.sun.timeLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {QUICK_HOURS.map((qh) => {
              const on = Math.abs(sunHour - qh.hour) < 0.01;
              return (
                <button
                  key={qh.hour}
                  type="button"
                  data-testid={`fp3d-sun-hour-${qh.hour}`}
                  aria-pressed={on}
                  onClick={() => {
                    setSunPlaying(false);
                    setSunHour(qh.hour);
                  }}
                  className={`rounded-md border px-2 py-0.5 text-[11.5px] transition ${
                    on
                      ? 'border-walnut bg-walnut-wash font-medium text-walnut-deep'
                      : 'border-sand bg-white text-ink-soft hover:border-amber-400 hover:text-ink'
                  }`}
                >
                  {qh.label}
                </button>
              );
            })}
            <button
              type="button"
              data-testid="fp3d-sun-surroundings"
              aria-pressed={showSurroundings}
              onClick={() => setShowSurroundings((s) => !s)}
              className={`ml-1 rounded-md border px-2 py-0.5 text-[11.5px] transition ${
                showSurroundings
                  ? 'border-walnut/70 bg-walnut-wash font-medium text-walnut-deep'
                  : 'border-sand bg-white text-ink-mute hover:text-ink'
              }`}
            >
              周边楼体{showSurroundings ? '开' : '关'}
            </button>
          </div>
        </div>
      )}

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

      {/* ☀️ 日照实时读数条（紧贴画布下方，零遮挡 3D 主画面） */}
      {sunlightOn && sunEval && sunDaySummary && (
        <section
          data-testid="fp3d-sunlight-readout"
          className="border-t border-amber-200/80 bg-white px-4 py-2.5 text-[12px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-amber-950">
                ☀️ {sunEval.sun.termLabel} {sunEval.sun.timeLabel}
              </span>
              <span className="rounded border border-amber-200 bg-amber-50/75 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-amber-900">
                高度角 {sunEval.sun.altitudeDeg.toFixed(1)}° · 方位 {sunEval.sun.compassLabel} {Math.round(sunEval.sun.azimuthDeg)}°
              </span>
              <span className="text-[11px] text-ink-mute tabular-nums">
                当日正午高度 {sunDaySummary.noonAltitudeDeg}°
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSunCardCollapsed((c) => !c)}
              className="text-[11px] text-ink-mute hover:text-ink"
            >
              {sunCardCollapsed ? '展开读数明细' : '收起明细'}
            </button>
          </div>
          {!sunCardCollapsed && (
            <div className="mt-2 space-y-2">
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {sunEval.windows.map((win) => (
                  <div
                    key={win.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-sand/85 bg-paper/75 px-2.5 py-1.5"
                  >
                    <span className="truncate text-[11.5px] font-medium text-ink-soft">{win.label}</span>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${statusBadgeClass(win.status)}`}
                    >
                      {win.statusLabel}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sand/75 bg-linen/45 px-3 py-1.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
                  {sunDaySummary.windows
                    .filter((w) => w.id === 'south-hall' || w.id === 'master-bay')
                    .map((w) => (
                      <span key={w.id} className="text-ink-soft">
                        <span className="text-ink-mute">{w.shortLabel}全天有效直射：</span>
                        <strong className="font-semibold text-walnut-deep">
                          {w.rangeText}
                          {w.totalHours > 0 ? `（约 ${w.totalHours.toFixed(1)}h）` : ''}
                        </strong>
                      </span>
                    ))}
                  {sunEval.westSunAlert && (
                    <span className="font-medium text-amber-800">
                      提示：西侧开阔无近距遮挡，盛夏午后建议拉浅白纱/遮阳帘控热
                    </span>
                  )}
                </div>
                <span className="text-[10.5px] text-ink-mute">{sunEval.disclaimer}</span>
              </div>
            </div>
          )}
        </section>
      )}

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
            含餐厨方案 A（高低台厨房 93–95/84–85cm + 西墙 2.11m 咖啡水吧 + 居中餐岛一体）、阳台三段与猫房、主卧方案 B 零衣柜、卧室 B 主方案 B2（L 型双升降桌 + 折叠沙发床 + 通顶换季柜）与 6 个 📷 室内人眼机位对照
          </span>
        </div>
      )}
    </div>
  );
}
