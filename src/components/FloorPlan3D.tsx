import { useEffect, useRef } from 'react';
import { CONCEPT_RENDERS } from '../../shared/concept-renders.mjs';
import { mountViewer } from '../../shared/viewer';
import '../../shared/viewer.css';
import { useLightbox } from './Lightbox';

export function FloorPlan3D() {
  const host = useRef<HTMLDivElement>(null);
  const { open } = useLightbox();

  useEffect(() => {
    if (!host.current) return;
    const viewer = mountViewer(host.current, CONCEPT_RENDERS, (index) => {
      open(CONCEPT_RENDERS.map(r => ({
        kind: 'image',
        src: r.url,
        caption: `机位 ${r.cameraCode} · ${r.title} · ${r.caption}`,
      })), index);
    });
    return viewer.destroy;
  }, [open]);

  return (
    <div role="region" aria-label="交互式 3D 户型示意模型">
      <p className="sr-only">
        选择房间查看方案，客厅可切换横厅敞开与隐藏移门。可切换平面图、室内、漫游、日照或全屏观看。
        按 Esc 退出当前面板或视图。
      </p>
      <div ref={host} />
    </div>
  );
}
