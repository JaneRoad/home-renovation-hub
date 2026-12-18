import { ROOMS, BUDGET_SUMMARY, STYLE_PALETTE, UI_COPY } from './data.js';
import { FLOORPLAN_DATA } from './floorplan-data.js';
import { mountShowroomApp } from './engine.js';

function boot() {
  const appEl = document.getElementById('app');
  if (!appEl) return;
  mountShowroomApp(appEl, {
    data: {
      rooms: ROOMS,
      budgetSummary: BUDGET_SUMMARY,
      stylePalette: STYLE_PALETTE,
      uiCopy: UI_COPY,
    },
    floorplan: FLOORPLAN_DATA,
    assets: null,
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
