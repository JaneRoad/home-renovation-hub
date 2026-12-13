import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { createBlueprintSvgElement } from '../../shared/floorplan-geometry.mjs';

export interface FloorPlan2DHandle {
  zoomBy: (factor: number) => void;
  reset: () => void;
  printBlueprint: () => void;
}

interface FloorPlan2DProps {
  showFurniture: boolean;
  showDimensions: boolean;
  glassDoor: boolean;
  sofaBedOpen: boolean;
  onZoomChange?: (percent: number) => void;
}

export const FloorPlan2D = forwardRef<FloorPlan2DHandle, FloorPlan2DProps>(function FloorPlan2D(
  { showFurniture, showDimensions, glassDoor, sofaBedOpen, onZoomChange },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; px: number; py: number }>({
    active: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
  });

  // Render pure DOM architectural SVG (zero innerHTML)
  useEffect(() => {
    const wrap = svgWrapRef.current;
    if (!wrap || typeof document === 'undefined') return;
    const svg = createBlueprintSvgElement(document, {
      showFurniture,
      showDimensions,
      glassDoor,
      sofaBedOpen,
    });
    wrap.replaceChildren(svg);
  }, [showFurniture, showDimensions, glassDoor, sofaBedOpen]);

  useEffect(() => {
    onZoomChange?.(Math.round(scale * 100));
  }, [scale, onZoomChange]);

  const applyZoom = (factor: number) => {
    setScale((prev) => {
      const next = Math.max(0.6, Math.min(2.8, +(prev * factor).toFixed(3)));
      return next;
    });
  };

  useImperativeHandle(ref, () => ({
    zoomBy: (factor: number) => applyZoom(factor),
    reset: () => {
      setScale(1);
      setPan({ x: 0, y: 0 });
    },
    printBlueprint: () => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      const svg = createBlueprintSvgElement(document, {
        showFurniture,
        showDimensions,
        glassDoor,
        sofaBedOpen,
      });
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svg);
      const blob = new Blob(
        [
          `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>建筑平面蓝图</title>` +
            `<style>@page{size:landscape;margin:10mm}body{margin:0;background:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh}svg{width:100%;max-height:96vh;height:auto}</style>` +
            `</head><body>${svgStr}</body></html>`,
        ],
        { type: 'text/html;charset=utf-8' },
      );
      const url = URL.createObjectURL(blob);
      const w = window.open(url, '_blank', 'noopener,noreferrer');
      if (w) {
        w.addEventListener('load', () => {
          w.print();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        });
      } else {
        window.print();
        URL.revokeObjectURL(url);
      }
    },
  }));

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      applyZoom(e.deltaY > 0 ? 0.92 : 1.09);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div
      ref={hostRef}
      data-testid="fp2d-stage"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
        (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        setPan({
          x: dragRef.current.px + (e.clientX - dragRef.current.x),
          y: dragRef.current.py + (e.clientY - dragRef.current.y),
        });
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      className="relative flex h-full w-full cursor-grab items-center justify-center overflow-hidden bg-white select-none active:cursor-grabbing"
      aria-label="2D 建筑平面蓝图（上北下南左西右东）"
    >
      <div
        ref={svgWrapRef}
        className="h-full w-full transition-transform duration-75 will-change-transform"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      />
    </div>
  );
});
