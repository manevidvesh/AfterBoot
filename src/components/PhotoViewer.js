// ============================================================================
// Photo Album Viewer (+ Blink-Swap Weirdness & 3x3 Reconstruction Puzzle)
// ============================================================================

import { PHOTOS, renderPhotoToCanvas } from '../data/photoGenerator.js';
import { PUZZLES } from '../data/puzzleData.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export function renderPhotoViewer(container, winApi, {
  initialPhotoId = 'yellow_umbrella',
  openPuzzle = false,
  getState,
  onViewedPhoto,
  onSolvedPhotoPuzzle,
  onRegisterBlink
}) {
  const state = getState();
  let mode = openPuzzle && !state.completedPuzzles.includes('photo_reconstruct') ? 'puzzle' : 'gallery';
  let currentId = initialPhotoId;
  let altFrame = false;

  // Clean, fair 3-swap scramble for 3x3 photo reconstruction puzzle
  let tiles = [1, 0, 2, 3, 5, 4, 6, 8, 7];
  let selectedTileIdx = null;

  const getAvailablePhotoIds = () => {
    const s = getState();
    const list = ['yellow_umbrella', 'rooftop_tea', 'noodles_2am', 'blurry_laugh', 'bench_at_dusk'];
    if (s.completedPuzzles.includes('photo_reconstruct')) list.push('observatory_night');
    if (s.stage >= 6) list.push('empty_bench');
    return list;
  };

  if (onRegisterBlink) {
    onRegisterBlink(() => {
      if (mode !== 'gallery' || getState().stage >= 7) return;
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
    const puzzleSolved = s.completedPuzzles.includes('photo_reconstruct');

    winApi.setTitle(mode === 'puzzle' ? '🖼 Reconstruct Corrupted Photograph' : `🖼 Photo Album — ${photo.filename}`);
    winApi.setStatus(mode === 'puzzle' ? 'Click two tiles to swap' : `Frame ${available.indexOf(currentId) + 1} of ${available.length}`, photo.stamp);

    container.innerHTML = `
      <div class="photo-layout">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <button class="retro-btn ${mode === 'gallery' ? 'primary' : ''}" id="pv-tab-gal">Gallery</button>
          ${s.stage >= 4 ? `<button class="retro-btn ${mode === 'puzzle' ? 'primary' : ''}" id="pv-tab-puz">Photo Fragments (${puzzleSolved ? 'Fixed' : 'Puzzle'})</button>` : ''}
        </div>
        <div id="pv-content" style="flex:1; display:flex; flex-direction:column; gap:8px; min-height:0;"></div>
      </div>
    `;

    container.querySelector('#pv-tab-gal').addEventListener('click', () => {
      SoundEngine.playClick();
      mode = 'gallery';
      renderUI();
    });

    const puzBtn = container.querySelector('#pv-tab-puz');
    if (puzBtn) {
      puzBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        mode = 'puzzle';
        renderUI();
      });
    }

    const content = container.querySelector('#pv-content');

    if (mode === 'puzzle') {
      if (puzzleSolved) {
        currentId = 'observatory_night';
        mode = 'gallery';
        renderUI();
        return;
      }

      content.innerHTML = `
        <div class="puzzle-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div><strong>Missing Photograph: Observatory Hill</strong></div>
            <button type="button" class="retro-btn" id="photo-hint-btn">Show Hint</button>
          </div>
          <div id="photo-hint-box" class="hint-reveal-box" style="display:none;">${PUZZLES.photo_reconstruct.hint}</div>
          <div class="tile-grid" id="tile-grid"></div>
          <div style="text-align:center; font-size:11.5px; color:var(--ink-muted);" id="tile-hint">
            Click one tile, then click another tile to swap them.
          </div>
        </div>
      `;

      const photoHintBtn = content.querySelector('#photo-hint-btn');
      const photoHintBox = content.querySelector('#photo-hint-box');
      if (photoHintBtn && photoHintBox) {
        photoHintBtn.addEventListener('click', () => {
          SoundEngine.playClick();
          const shown = photoHintBox.style.display !== 'none';
          photoHintBox.style.display = shown ? 'none' : 'block';
          photoHintBtn.textContent = shown ? 'Show Hint' : 'Hide Hint';
        });
      }

      // Render source observatory_night offscreen canvas to slice tiles
      const offscreen = document.createElement('canvas');
      offscreen.width = 320;
      offscreen.height = 220;
      renderPhotoToCanvas(offscreen, 'observatory_night', false);

      const grid = content.querySelector('#tile-grid');
      const tw = 320 / 3;
      const th = 220 / 3;

      tiles.forEach((tileOrigIdx, posIdx) => {
        const btn = document.createElement('button');
        btn.className = `photo-tile-btn ${selectedTileIdx === posIdx ? 'selected' : ''}`;
        const c = document.createElement('canvas');
        c.width = 84;
        c.height = 62;
        const cctx = c.getContext('2d');
        const sx = (tileOrigIdx % 3) * tw;
        const sy = Math.floor(tileOrigIdx / 3) * th;
        cctx.drawImage(offscreen, sx, sy, tw, th, 0, 0, 84, 62);
        btn.appendChild(c);

        btn.addEventListener('click', () => {
          SoundEngine.playClick();
          if (selectedTileIdx === null) {
            selectedTileIdx = posIdx;
            renderUI();
          } else {
            if (selectedTileIdx !== posIdx) {
              [tiles[selectedTileIdx], tiles[posIdx]] = [tiles[posIdx], tiles[selectedTileIdx]];
            }
            selectedTileIdx = null;
            if (PuzzleEngine.isTileOrderSolved(tiles)) {
              SoundEngine.playPuzzleSolved();
              onSolvedPhotoPuzzle();
              currentId = 'observatory_night';
              mode = 'gallery';
            }
            renderUI();
          }
        });
        grid.appendChild(btn);
      });
      return;
    }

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

    // Optional soft rain ambience associated with yellow_umbrella.pic before THE_LAST_MEMORY
    if (currentId === 'yellow_umbrella' && s.stage < 6) {
      SoundEngine.startRainAmbience();
    } else {
      SoundEngine.stopRainAmbience();
    }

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

  return () => {
    SoundEngine.stopRainAmbience();
  };
}
