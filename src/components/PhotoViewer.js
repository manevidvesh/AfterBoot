// ============================================================================
// Photo Album Viewer (+ Blink-Swap Weirdness & 3x3 Reconstruction Puzzle)
// ============================================================================

import { PHOTOS, renderPhotoToCanvas } from '../data/photoGenerator.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderPhotoViewer(container, winApi, {
  initialPhotoId = 'yellow_umbrella',
  getState,
  onViewedPhoto,
  onRegisterBlink
}) {
  let currentId = initialPhotoId;
  let altFrame = false;

  const getAvailablePhotoIds = () => {
    const s = getState();
    const list = ['yellow_umbrella', 'rooftop_tea', 'noodles_2am', 'blurry_laugh', 'bench_at_dusk'];
    if (s.stage >= 4) list.push('observatory_night');
    if (s.stage >= 6) list.push('empty_bench');
    return list;
  };

  if (onRegisterBlink) {
    onRegisterBlink(() => {
      if (getState().stage >= 7) return;
      altFrame = true;
      renderUI();
      window.setTimeout(() => {
        altFrame = false;
        renderUI();
      }, 320);
    });
  }

  const renderUI = () => {
    const s = getState();
    const available = getAvailablePhotoIds();
    if (!available.includes(currentId)) currentId = available[0];
    const photo = PHOTOS[currentId];

    winApi.setTitle(`🖼 Photo Album — ${photo.filename}`);
    winApi.setStatus(`Frame ${available.indexOf(currentId) + 1} of ${available.length}`, photo.stamp);

    container.innerHTML = `
      <div class="photo-layout">
        <div id="pv-content" style="flex:1; display:flex; flex-direction:column; gap:8px; min-height:0;"></div>
      </div>
    `;

    const content = container.querySelector('#pv-content');

    // Gallery Mode
    onViewedPhoto(`photo_${currentId}`);
    content.innerHTML = `
      <div class="photo-stage retro-inset">
        <canvas class="photo-canvas" id="photo-canvas" width="320" height="220"></canvas>
      </div>
      <div class="photo-caption retro-inset">
        <strong>${photo.title}</strong> — ${altFrame ? photo.altCaption : photo.caption}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <button class="retro-btn" id="pv-prev">◀ Prev</button>
        <span style="font-family:var(--font-mono); font-size:11px; color:var(--ink-muted);">${photo.filename}</span>
        <button class="retro-btn" id="pv-next">Next ▶</button>
      </div>
    `;

    const canvas = content.querySelector('#photo-canvas');
    renderPhotoToCanvas(canvas, currentId, altFrame);

    content.querySelector('#pv-prev').addEventListener('click', () => {
      SoundEngine.playClick();
      const idx = available.indexOf(currentId);
      currentId = available[(idx - 1 + available.length) % available.length];
      renderUI();
    });

    content.querySelector('#pv-next').addEventListener('click', () => {
      SoundEngine.playClick();
      const idx = available.indexOf(currentId);
      currentId = available[(idx + 1) % available.length];
      renderUI();
    });
  };

  renderUI();
}
