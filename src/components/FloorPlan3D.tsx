import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FLOORPLAN_3D_ROOMS,
  FLOORPLAN_3D_VIEWS,
  INTERIOR_CAMERA_VIEWS,
  mountFloorPlan3D,
  type FloorPlan3DController,
} from '../../shared/floorplan3d-engine.mjs';
import { WALK_WAYPOINTS } from '../../shared/floorplan-geometry.mjs';
import {
  createSunlightSim,
  SOLAR_TERMS,
  type SolarTermId,
  type WindowSunlightStatus,
} from '../../shared/sunlight-sim.mjs';
import { CONCEPT_RENDERS } from '../../shared/concept-renders.mjs';
import { FloorPlan2D, type FloorPlan2DHandle } from './FloorPlan2D';
import { useLightbox } from './Lightbox';

const SUNLIGHT_SIM = createSunlightSim();

type ViewMode = 'plan' | '3d' | 'interior' | 'walk' | 'sunlight';

function formatTime24(hour: number): string {
  const totalMin = Math.round(hour * 60);
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  return `${hh < 10 ? '0' : ''}${hh}:${mm < 10 ? '0' : ''}${mm}`;
}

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

/** Minimalist circular checkbox matching architectural studio aesthetic */
function StudioCheck({
  checked,
  label,
  testId,
  onToggle,
}: {
  checked: boolean;
  label: string;
  testId?: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-pressed={checked}
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] font-medium text-ink-soft transition hover:text-ink"
    >
      <span
        className={`inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] leading-none transition ${
          checked
            ? 'border-ink bg-ink text-white'
            : 'border-stone-400 bg-white text-transparent'
        }`}
      >
        ✓
      </span>
      <span>{label}</span>
    </button>
  );
}

/** Translucent circular virtual joystick for Walk mode (mouse + touch) */
function WalkJoystick({ onInput }: { onInput: (vx: number, vz: number) => void }) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxR = 26;

  const updateFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = ringRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      setKnob({ x: dx, y: dy });
      onInput(dx / maxR, dy / maxR);
    },
    [onInput],
  );

  const release = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    setKnob({ x: 0, y: 0 });
    onInput(0, 0);
  }, [onInput]);

  return (
    <div
      ref={ringRef}
      data-testid="fp3d-walk-joystick"
      role="slider"
      aria-label="漫游虚拟摇杆（拖拽移动）"
      aria-valuenow={Math.round(Math.hypot(knob.x, knob.y))}
      tabIndex={0}
      onPointerDown={(e) => {
        e.stopPropagation();
        activeRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!activeRef.current) return;
        e.stopPropagation();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        release();
      }}
      onPointerCancel={release}
      className="absolute bottom-5 left-5 z-20 flex h-[84px] w-[84px] touch-none select-none items-center justify-center rounded-full border border-white/75 bg-black/25 shadow-lg backdrop-blur-md cursor-grab active:cursor-grabbing"
    >
      <span className="pointer-events-none absolute top-2 text-[10px] font-semibold leading-none text-white/80">
        ⌃
      </span>
      <span
        className="pointer-events-none h-7 w-7 rounded-full bg-white shadow-md transition-transform duration-75"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

const MODE_ITEMS: readonly { id: ViewMode; label: string }[] = [
  { id: 'plan', label: '平面图' },
  { id: '3d', label: '3D' },
  { id: 'interior', label: '室内' },
  { id: 'walk', label: '漫游' },
  { id: 'sunlight', label: '日照' },
];

export function FloorPlan3D({ houseArea }: { houseArea?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef<FloorPlan3DController | null>(null);
  const plan2dRef = useRef<FloorPlan2DHandle | null>(null);
  const { open } = useLightbox();

  const [mode, setMode] = useState<ViewMode>('3d');
  const [glassDoor, setGlassDoor] = useState(false);
  const [sofaBedOpen, setSofaBedOpen] = useState(false);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showPins, setShowPins] = useState(false);
  const [showSurroundings, setShowSurroundings] = useState(true);
  const [showSunReadout, setShowSunReadout] = useState(true);

  const [activeCameraId, setActiveCameraId] = useState<string>(INTERIOR_CAMERA_VIEWS[0].id);
  const [splitRender, setSplitRender] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [walkMenuOpen, setWalkMenuOpen] = useState(false);
  const [activeWaypointId, setActiveWaypointId] = useState<string>('living');

  // Unified all-day time slider (06:00 – 21:00) + solar term
  const [timeHour, setTimeHour] = useState<number>(10.5);
  const [sunTermId, setSunTermId] = useState<SolarTermId>('winter-solstice');
  const [timePlaying, setTimePlaying] = useState(false);

  const sunEval = useMemo(
    () => (mode === 'sunlight' ? SUNLIGHT_SIM.evaluateSunlight(sunTermId, Math.min(19.5, timeHour)) : null),
    [mode, sunTermId, timeHour],
  );
  const sunDaySummary = useMemo(
    () => (mode === 'sunlight' ? SUNLIGHT_SIM.computeDaySummary(sunTermId) : null),
    [mode, sunTermId],
  );

  const activeCameraIdx = Math.max(
    0,
    INTERIOR_CAMERA_VIEWS.findIndex((c) => c.id === activeCameraId),
  );
  const activeCamera = INTERIOR_CAMERA_VIEWS[activeCameraIdx] ?? INTERIOR_CAMERA_VIEWS[0];
  const activeRender = useMemo(
    () => CONCEPT_RENDERS.find((r) => r.cameraId === activeCamera.id) ?? null,
    [activeCamera.id],
  );

  // Mount Three.js PBR engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = mountFloorPlan3D(canvas, {
      views: FLOORPLAN_3D_VIEWS,
      rooms: FLOORPLAN_3D_ROOMS,
      cameras: INTERIOR_CAMERA_VIEWS,
      sunlightSim: SUNLIGHT_SIM,
      controlsHost: controlsRef.current,
      onKitchenVisit: (waypointId) => {
        setTimePlaying(false);
        setWalkMenuOpen(false);
        setShowFurniture(true);
        setActiveWaypointId(waypointId);
        setMode('walk');
        ctrlRef.current?.setMode('walk', { waypointId });
      },
      initialMode: '3d',
      initialTimeOfDay: 10.5,
      initialSunlight: {
        enabled: false,
        termId: 'winter-solstice',
        hour: 10.5,
        showSurroundings: true,
      },
      initialGlassDoor: false,
      initialSofaBedOpen: false,
      initialShowPins: false,
      initialShowLabels: false,
      initialShowFurniture: true,
      onSelectRoom: setSelectedRoomId,
      onZoomChange: setZoomPercent,
      onSelectCamera: (camId) => {
        if (camId) {
          setActiveCameraId(camId);
          setMode('interior');
        }
      },
      onWalkExit: () => {
        setMode('3d');
        setWalkMenuOpen(false);
        ctrlRef.current?.setMode('3d');
      },
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, []);

  // Sync mode, toggles, time & sunlight parameters to 3D engine
  useEffect(() => {
    const ctrl = ctrlRef.current;
    if (!ctrl) return;
    ctrl.setShowFurniture(showFurniture);
    ctrl.setShowLabels(showLabels);
    ctrl.setShowPins(showPins);
    ctrl.setSofaBedOpen(sofaBedOpen);
    ctrl.setTimeOfDay(timeHour);
    ctrl.setSunlight({
      enabled: mode === 'sunlight',
      termId: sunTermId,
      hour: timeHour,
      showSurroundings,
    });
  }, [mode, showFurniture, showLabels, showPins, sofaBedOpen, timeHour, sunTermId, showSurroundings]);

  // Listen for Section 5 gallery "在 3D 中定位机位 ↗"
  useEffect(() => {
    const handler = (ev: Event) => {
      const camId = (ev as CustomEvent<{ cameraId?: string }>).detail?.cameraId;
      if (!camId) return;
      setActiveCameraId(camId);
      setSplitRender(true);
      setMode('interior');
      ctrlRef.current?.setInteriorCamera(camId);
    };
    window.addEventListener('fp3d-focus-camera', handler as EventListener);
    return () => window.removeEventListener('fp3d-focus-camera', handler as EventListener);
  }, []);

  // Time animation playback (06:00 -> 21:00)
  useEffect(() => {
    if (!timePlaying || mode === 'plan') return;
    const timer = window.setInterval(() => {
      setTimeHour((prev) => {
        const next = Math.round((prev + 0.25) * 4) / 4;
        return next > 21 ? 6 : next;
      });
    }, 320);
    return () => window.clearInterval(timer);
  }, [timePlaying, mode]);

  // Fullscreen management (native + fixed fallback + Esc)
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
      el.requestFullscreen().catch(() => {});
    }
  }, [isFullscreen, exitFullscreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          exitFullscreen();
        } else if (mode === 'walk') {
          setMode('3d');
          setWalkMenuOpen(false);
          ctrlRef.current?.setMode('3d');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen, exitFullscreen, mode]);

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
  }, [isFullscreen, mode, splitRender]);

  // Switch primary mode
  const handleSelectMode = (nextMode: ViewMode) => {
    setMode(nextMode);
    setWalkMenuOpen(false);
    setTimePlaying(false);
    if (nextMode === 'plan') {
      setZoomPercent(100);
      return;
    }
    if (nextMode === 'interior') {
      ctrlRef.current?.setMode('interior', { cameraId: activeCameraId });
    } else if (nextMode === 'walk') {
      ctrlRef.current?.setMode('walk', { waypointId: activeWaypointId });
    } else if (nextMode === 'sunlight') {
      ctrlRef.current?.setMode('sunlight');
      if (timeHour > 18 || timeHour < 7) setTimeHour(8.5);
    } else {
      setSplitRender(false);
      ctrlRef.current?.setMode('3d');
    }
    requestAnimationFrame(() => ctrlRef.current?.resize());
  };

  const handleToggleGlassDoor = (closed: boolean) => {
    setGlassDoor(closed);
    ctrlRef.current?.setGlassDoor(closed);
  };

  const handleStepCamera = (delta: number) => {
    const len = INTERIOR_CAMERA_VIEWS.length;
    const next = INTERIOR_CAMERA_VIEWS[(activeCameraIdx + delta + len) % len];
    setActiveCameraId(next.id);
    ctrlRef.current?.setInteriorCamera(next.id);
  };

  const handleTeleport = (wpId: string) => {
    setActiveWaypointId(wpId);
    setWalkMenuOpen(false);
    ctrlRef.current?.teleportWalk(wpId);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (mode === 'plan') {
      plan2dRef.current?.zoomBy(direction === 'in' ? 1.15 : 0.87);
    } else {
      ctrlRef.current?.zoomBy(direction === 'in' ? 0.86 : 1.16);
    }
  };

  const handleReset = () => {
    setSelectedRoomId(null);
    if (mode === 'plan') {
      plan2dRef.current?.reset();
    } else {
      ctrlRef.current?.reset();
    }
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
  const modelTitle = cleanArea && cleanArea !== '140㎡' ? `${cleanArea} 空间模型` : '套内空间模型';

  return (
    <div
      ref={containerRef}
      data-floorplan-3d
      data-mode={mode}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-white'
          : 'overflow-hidden rounded-2xl border border-sand/90 bg-white shadow-card'
      }
    >
      {/* 顶部极简控制条（对齐建筑事务所标杆：1 行极简，移动端优雅换行） */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/70 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="leading-tight">
            <div className="text-[15.5px] font-semibold tracking-tight text-ink">{modelTitle}</div>
            <div className="text-[11.5px] text-ink-mute">四室两卫 · 63㎡ 大横厅</div>
          </div>

          <div
            role="group"
            aria-label="横厅隔断切换"
            className="inline-flex rounded-lg bg-[#F4F3F1] p-0.5 text-[11.5px]"
          >
            <button
              type="button"
              data-testid="fp3d-door-open"
              aria-pressed={!glassDoor}
              onClick={() => handleToggleGlassDoor(false)}
              className={`rounded-md px-2.5 py-1 transition ${
                !glassDoor ? 'bg-white font-medium text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
              }`}
            >
              横厅敞开
            </button>
            <button
              type="button"
              data-testid="fp3d-door-glass"
              aria-pressed={glassDoor}
              onClick={() => handleToggleGlassDoor(true)}
              className={`rounded-md px-2.5 py-1 transition ${
                glassDoor ? 'bg-white font-medium text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
              }`}
            >
              隐藏移门
            </button>
          </div>
        </div>

        {/* 右侧 5 模式极简胶囊切换 */}
        <div
          role="tablist"
          aria-label="空间视图模式"
          className="inline-flex flex-wrap items-center rounded-xl bg-[#F4F3F1] p-1 text-[12.5px]"
        >
          {MODE_ITEMS.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-testid={`fp3d-mode-${item.id}`}
                aria-selected={active}
                onClick={() => handleSelectMode(item.id)}
                className={`rounded-lg px-3 py-1 transition ${
                  active
                    ? 'bg-white font-semibold text-ink shadow-sm'
                    : 'font-medium text-ink-mute hover:text-ink'
                }`}
              >
                {item.id === 'sunlight' ? '☀️ 日照' : item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={controlsRef} hidden={mode === 'plan' || mode === 'sunlight'} />
      {/* 主舞台区域 */}
      <div
        className={`relative w-full overflow-hidden ${
          mode === 'interior' || mode === 'walk' ? 'bg-white px-3 py-2.5' : 'bg-[#FAF9F7]'
        } ${isFullscreen ? 'min-h-0 flex-1' : 'h-[450px] sm:h-[540px]'}`}
      >
        {/* 2D 建筑蓝图视图 */}
        {mode === 'plan' && (
          <div className="h-full w-full">
            <FloorPlan2D
              ref={plan2dRef}
              showFurniture={showFurniture}
              showDimensions={showDimensions}
              glassDoor={glassDoor}
              sofaBedOpen={sofaBedOpen}
              onZoomChange={setZoomPercent}
            />
          </div>
        )}

        {/* 3D / 室内 / 漫游 / 日照 统一 WebGL 舞台 */}
        <div
          className={`grid h-full w-full min-h-0 ${mode === 'plan' ? 'hidden' : ''} ${
            mode === 'interior' || mode === 'walk'
              ? 'overflow-hidden rounded-xl border border-sand/60 shadow-inner'
              : ''
          } ${
            mode === 'interior' && splitRender && activeRender
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1'
          }`}
        >
          <div
            className={`relative h-full w-full min-h-0 min-w-0 overflow-hidden ${
              mode === 'interior' && splitRender && activeRender
                ? 'border-b border-sand md:border-b-0 md:border-r'
                : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              className="absolute inset-0 block h-full w-full select-none"
              aria-label="交互式 3D 户型模型（上北下南左西右东）"
            />

            {/* 室内 / 漫游模式：右上角轻量日夜快捷胶囊（一键体验 19:00 暮色亮灯） */}
            {(mode === 'interior' || mode === 'walk') && (
              <div className="absolute right-3.5 top-3.5 z-20 inline-flex items-center rounded-full border border-white/25 bg-black/35 p-0.5 text-[11px] text-white backdrop-blur-md">
                <button
                  type="button"
                  data-testid="fp3d-quick-day"
                  onClick={() => {
                    setTimePlaying(false);
                    setTimeHour(10.5);
                  }}
                  className={`rounded-full px-2.5 py-0.5 transition ${
                    timeHour < 17 ? 'bg-white font-semibold text-ink shadow-sm' : 'text-white/85 hover:text-white'
                  }`}
                >
                  ☀️ 日间
                </button>
                <button
                  type="button"
                  data-testid="fp3d-quick-evening"
                  onClick={() => {
                    setTimePlaying(false);
                    setTimeHour(19.0);
                  }}
                  className={`rounded-full px-2.5 py-0.5 transition ${
                    timeHour >= 17 ? 'bg-amber-200 font-semibold text-ink shadow-sm' : 'text-white/85 hover:text-white'
                  }`}
                >
                  🌇 19:00 暮色
                </button>
              </div>
            )}

            {/* 漫游模式：左下角极简半透明圆形虚拟摇杆 */}
            {mode === 'walk' && (
              <WalkJoystick onInput={(vx, vz) => ctrlRef.current?.setWalkInput(vx, vz)} />
            )}
          </div>

          {/* 室内模式同机位照片级效果图分屏面板 */}
          {mode === 'interior' && splitRender && activeRender && (
            <div className="relative flex h-full w-full flex-col bg-[#F6F4F0]" data-testid="fp3d-render-pane">
              <div className="flex items-center justify-between border-b border-sand/80 bg-white/90 px-3 py-1.5 text-[11.5px]">
                <span className="font-medium text-walnut-deep">
                  📷 机位 {activeRender.cameraCode} · 同视角照片级参考
                </span>
                <button
                  type="button"
                  onClick={openActiveRenderLightbox}
                  className="font-medium text-walnut hover:underline"
                >
                  高清放大
                </button>
              </div>
              <button
                type="button"
                onClick={openActiveRenderLightbox}
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2.5"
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
      </div>

      {/* 底部极简白底工具栏（对齐 Garden House 细长底部条） */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-sand/80 bg-white px-4 py-2.5 text-[12px]">
        {/* 左侧：按模式显示干净复选开关 */}
        <div className="flex flex-wrap items-center gap-2">
          <StudioCheck
            checked={showFurniture}
            label="家具"
            testId="fp3d-check-furniture"
            onToggle={() => setShowFurniture((v) => !v)}
          />

          {mode === 'plan' && (
            <>
              <StudioCheck
                checked={showDimensions}
                label="尺寸"
                testId="fp3d-check-dimensions"
                onToggle={() => setShowDimensions((v) => !v)}
              />
              <button
                type="button"
                data-testid="fp3d-print-plan"
                onClick={() => plan2dRef.current?.printBlueprint()}
                className="inline-flex items-center gap-1 rounded-md border border-sand bg-white px-2 py-1 text-[11.5px] font-medium text-ink-soft transition hover:border-stone-400 hover:text-ink"
                title="仅打印干净 2D 建筑蓝图"
              >
                🖨 打印
              </button>
            </>
          )}

          {mode === '3d' && (
            <>
              <StudioCheck
                checked={showLabels}
                label="标注"
                testId="fp3d-check-labels"
                onToggle={() => setShowLabels((v) => !v)}
              />
              <StudioCheck
                checked={showPins}
                label="锚点"
                testId="fp3d-toggle-pins"
                onToggle={() => setShowPins((v) => !v)}
              />
            </>
          )}

          {mode !== 'sunlight' && (
            <div
              role="group"
              aria-label="北次卧折叠沙发床状态"
              data-testid="fp3d-sofabed-toggle"
              className="inline-flex items-center rounded-lg bg-[#F4F3F1] p-0.5 text-[11px]"
            >
              <span className="px-1.5 font-medium text-ink-mute">折叠床</span>
              <button
                type="button"
                data-testid="fp3d-sofabed-folded"
                aria-pressed={!sofaBedOpen}
                onClick={() => setSofaBedOpen(false)}
                className={`rounded-md px-2 py-0.5 transition ${
                  !sofaBedOpen ? 'bg-white font-semibold text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
                }`}
              >
                收起
              </button>
              <button
                type="button"
                data-testid="fp3d-sofabed-open"
                aria-pressed={sofaBedOpen}
                onClick={() => setSofaBedOpen(true)}
                className={`rounded-md px-2 py-0.5 transition ${
                  sofaBedOpen ? 'bg-white font-semibold text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
                }`}
              >
                展开
              </button>
            </div>
          )}

          {mode === 'sunlight' && (
            <>
              <StudioCheck
                checked={showSurroundings}
                label="周边楼体"
                testId="fp3d-sun-surroundings"
                onToggle={() => setShowSurroundings((v) => !v)}
              />
              <StudioCheck
                checked={showSunReadout}
                label="采光读数"
                testId="fp3d-sun-readout-toggle"
                onToggle={() => setShowSunReadout((v) => !v)}
              />
            </>
          )}
        </div>

        {/* 中间：全天时间滑块（06:00–21:00）+ 节气胶囊（日照）或操作提示 */}
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2.5 min-w-[200px]">
          {mode === 'plan' ? (
            <span className="text-[11.5px] text-ink-mute">
              套内实测比例蓝图 · 上北下南 · 滚轮缩放拖拽平移
            </span>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="fp3d-time-play"
                  aria-label={timePlaying ? '暂停时间推演' : '播放全天光影'}
                  aria-pressed={timePlaying}
                  onClick={() => setTimePlaying((p) => !p)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-sand bg-white text-[10px] text-ink transition hover:border-stone-400"
                >
                  {timePlaying ? '⏸' : '▶'}
                </button>
                <input
                  type="range"
                  data-testid="fp3d-time-slider"
                  aria-label="全天光影时间"
                  min={6}
                  max={21}
                  step={0.25}
                  value={timeHour}
                  onChange={(e) => {
                    setTimePlaying(false);
                    setTimeHour(Number(e.target.value));
                  }}
                  className="h-1 w-28 cursor-pointer accent-ink sm:w-36"
                />
                <span
                  data-testid="fp3d-time-readout"
                  className="w-11 text-right font-mono text-[12px] font-medium tabular-nums text-ink"
                >
                  {formatTime24(timeHour)}
                </span>
              </div>

              {mode === 'sunlight' && (
                <div role="group" aria-label="节气切换" className="inline-flex items-center rounded-lg bg-[#F4F3F1] p-0.5 text-[11px]">
                  {SOLAR_TERMS.map((term) => {
                    const active = sunTermId === term.id;
                    return (
                      <button
                        key={term.id}
                        type="button"
                        data-testid={`fp3d-sun-term-${term.id}`}
                        aria-pressed={active}
                        onClick={() => setSunTermId(term.id)}
                        className={`rounded-md px-2 py-0.5 transition ${
                          active ? 'bg-white font-semibold text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
                        }`}
                      >
                        {term.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {mode === 'walk' && (
                <span className="hidden text-[11.5px] text-ink-mute lg:inline">
                  WASD 移动 · 拖拽环视 · Esc 退出
                </span>
              )}
            </>
          )}
        </div>

        {/* 右侧：按模式显示缩放 / 房间切换 / 直达房间 + 全屏 */}
        <div className="relative flex items-center gap-1.5">
          {(mode === 'plan' || mode === '3d' || mode === 'sunlight') && (
            <>
              <div className="inline-flex items-center rounded-lg border border-sand/80 bg-white text-[12px]">
                <button
                  type="button"
                  onClick={() => handleZoom('out')}
                  className="px-2 py-1 text-ink-soft hover:text-ink"
                  aria-label="缩小视图"
                >
                  −
                </button>
                <span className="min-w-[42px] text-center font-mono text-[11.5px] tabular-nums text-ink-soft">
                  {zoomPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => handleZoom('in')}
                  className="px-2 py-1 text-ink-soft hover:text-ink"
                  aria-label="放大视图"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                data-testid="fp3d-reset"
                onClick={handleReset}
                className="rounded-lg border border-sand/80 bg-white px-2.5 py-1 text-[11.5px] text-ink-soft transition hover:border-stone-400 hover:text-ink"
              >
                重置
              </button>
            </>
          )}

          {mode === 'interior' && (
            <>
              <div className="inline-flex items-center gap-1 rounded-lg border border-sand/80 bg-white px-1 py-0.5">
                <button
                  type="button"
                  data-testid="fp3d-cam-prev"
                  onClick={() => handleStepCamera(-1)}
                  className="flex h-6 w-6 items-center justify-center rounded text-ink-soft hover:bg-linen hover:text-ink"
                  aria-label="上一个室内机位"
                >
                  ‹
                </button>
                <span className="min-w-[104px] text-center text-[12px] font-medium text-ink">
                  {activeCamera.code} {activeCamera.shortLabel}
                </span>
                <button
                  type="button"
                  data-testid="fp3d-cam-next"
                  onClick={() => handleStepCamera(1)}
                  className="flex h-6 w-6 items-center justify-center rounded text-ink-soft hover:bg-linen hover:text-ink"
                  aria-label="下一个室内机位"
                >
                  ›
                </button>
              </div>
              <button
                type="button"
                data-testid="fp3d-toggle-split"
                aria-pressed={splitRender}
                onClick={() => setSplitRender((s) => !s)}
                className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition ${
                  splitRender
                    ? 'border-ink bg-ink text-white'
                    : 'border-sand/80 bg-white text-ink-soft hover:border-stone-400 hover:text-ink'
                }`}
              >
                📷 效果图分屏
              </button>
            </>
          )}

          {mode === 'walk' && (
            <div className="relative">
              <button
                type="button"
                data-testid="fp3d-walk-goto"
                aria-expanded={walkMenuOpen}
                onClick={() => setWalkMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1 rounded-lg border border-sand/80 bg-white px-2.5 py-1 text-[12px] font-medium text-ink transition hover:border-stone-400"
              >
                <span>直达房间</span>
                <span className="text-[10px] text-ink-mute">▾</span>
              </button>
              {walkMenuOpen && (
                <div
                  data-testid="fp3d-walk-menu"
                  className="absolute bottom-full right-0 z-30 mb-2 w-44 overflow-hidden rounded-xl border border-sand bg-white py-1 shadow-xl"
                >
                  {WALK_WAYPOINTS.map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      data-testid={`fp3d-wp-${wp.id}`}
                      onClick={() => handleTeleport(wp.id)}
                      className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-[12px] transition ${
                        activeWaypointId === wp.id
                          ? 'bg-linen font-semibold text-ink'
                          : 'text-ink-soft hover:bg-paper hover:text-ink'
                      }`}
                    >
                      <span>{wp.label}</span>
                      {activeWaypointId === wp.id && <span className="text-[10px] text-walnut">●</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            data-testid="fp3d-fullscreen"
            aria-pressed={isFullscreen}
            onClick={toggleFullscreen}
            title={isFullscreen ? '退出全屏 (Esc)' : '全屏观看'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-[13px] transition ${
              isFullscreen
                ? 'border-ink bg-ink text-white'
                : 'border-sand/80 bg-white text-ink-soft hover:border-stone-400 hover:text-ink'
            }`}
          >
            {isFullscreen ? '✕' : '⛶'}
          </button>
        </div>
      </div>

      {/* 日照实时采光读数条（仅在日照模式且勾选「采光读数」时展开，零遮挡 3D 画面） */}
      {mode === 'sunlight' && showSunReadout && sunEval && sunDaySummary && (
        <section
          data-testid="fp3d-sunlight-readout"
          className="border-t border-amber-200/70 bg-[#FDFCF9] px-4 py-2.5 text-[12px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-amber-950">
                ☀️ {sunEval.sun.termLabel} {sunEval.sun.timeLabel}
              </span>
              <span className="rounded border border-amber-200 bg-amber-50/80 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-amber-900">
                高度角 {sunEval.sun.altitudeDeg.toFixed(1)}° · 方位 {sunEval.sun.compassLabel} {Math.round(sunEval.sun.azimuthDeg)}°
              </span>
              <span className="text-[11px] tabular-nums text-ink-mute">
                正午高度 {sunDaySummary.noonAltitudeDeg}°
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums">
              {sunDaySummary.windows
                .filter((w) => w.id === 'south-hall' || w.id === 'master-bay')
                .map((w) => (
                  <span key={w.id} className="text-ink-soft">
                    <span className="text-ink-mute">{w.shortLabel}：</span>
                    <strong className="font-semibold text-walnut-deep">
                      {w.rangeText}
                      {w.totalHours > 0 ? `（约 ${w.totalHours.toFixed(1)}h）` : ''}
                    </strong>
                  </span>
                ))}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {sunEval.windows.map((win) => (
              <div
                key={win.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-sand/85 bg-white px-2.5 py-1.5"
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
        </section>
      )}

      {/* 选中房间详情（点击画布房间时出现，默认保持极简干净） */}
      {mode === '3d' && selectedRoom && (
        <div className="flex items-baseline justify-between gap-3 border-t border-sand/80 bg-tint-warm/60 px-4 py-2 text-[12px]">
          <div className="min-w-0 flex-1">
            <span className="font-semibold text-ink">{selectedRoom.label}</span>
            <span className="ml-2 rounded border border-sand bg-white px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums text-walnut">
              {selectedRoom.area}
            </span>
            <span className="ml-2 text-ink-soft">{selectedRoom.sub}</span>
          </div>
          <button
            type="button"
            onClick={() => ctrlRef.current?.selectRoom(null)}
            className="text-[11.5px] text-ink-mute hover:text-ink"
          >
            关闭
          </button>
        </div>
      )}
    </div>
  );
}
