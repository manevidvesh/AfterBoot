// ============================================================================
// Cinematic Opening Cutscene ("Before the Room")
// Animated 4-beat prelude explaining why Dhruv returns to the 2004 desktop
// ============================================================================

import { SoundEngine } from '../engines/SoundEngine.js';

const STORY_BEATS = [
  {
    id: 'rain_window',
    timestamp: 'AUGUST 14, 2004 — 09:42 PM',
    lines: [
      'It started on a rainy evening under a bent yellow umbrella.',
      'Two cups of over-gingered chai. A paper lantern over an old bus stop.'
    ],
    durationMs: 4600
  },
  {
    id: 'packed_box',
    timestamp: 'AFTER OCTOBER 23, 2004',
    lines: [
      'When October ended without warning, Dhruv packed away everything that sounded like her.',
      'The tapes. The photographs. The desktop by the wall.'
    ],
    durationMs: 4800
  },
  {
    id: 'tonight_desk',
    timestamp: 'TONIGHT — RAIN OUTSIDE',
    lines: [
      'Years later, the storm against the bedroom window sounded just like that August night.',
      'Unplugged in the dark corner, the old study desk waited untouched.'
    ],
    durationMs: 4800
  },
  {
    id: 'crt_wake',
    timestamp: 'SECTOR // UNCLOSED SESSION',
    lines: [
      'Before Dhruv even touched the switch, the amber standby light blinked once...',
      'As if the old computer still remembered a session she never closed.'
    ],
    durationMs: 4600
  }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOut(t) {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function drawRainBeat(ctx, w, h, p, tSec) {
  // Deep rainy twilight backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#091122');
  sky.addColorStop(0.55, '#13233d');
  sky.addColorStop(1, '#1b293c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft Observatory Hill & Crescent Moon through mist
  const moonX = w * 0.72;
  const moonY = h * 0.24;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, Math.min(w, h) * 0.26);
  halo.addColorStop(0, 'rgba(236, 224, 186, 0.32)');
  halo.addColorStop(0.5, 'rgba(130, 170, 220, 0.1)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#f6ecd0';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d182b';
  ctx.beginPath();
  ctx.arc(moonX + 7, moonY - 4, 15, 0, Math.PI * 2);
  ctx.fill();

  // Distant silhouettes & warm streetlamp
  ctx.fillStyle = '#0b121e';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.28, h * 0.57, w * 0.55, h * 0.69);
  ctx.quadraticCurveTo(w * 0.82, h * 0.77, w, h * 0.65);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Bus stop awning & warm glowing yellow paper lantern
  const lampX = w * 0.36;
  const lampY = h * 0.54;
  const lampGlow = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 150);
  lampGlow.addColorStop(0, 'rgba(255, 214, 128, 0.5)');
  lampGlow.addColorStop(0.5, 'rgba(240, 165, 92, 0.14)');
  lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#333b4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(lampX - 70, h * 0.5);
  ctx.lineTo(lampX + 70, h * 0.5);
  ctx.moveTo(lampX - 52, h * 0.5);
  ctx.lineTo(lampX - 52, h * 0.76);
  ctx.moveTo(lampX + 52, h * 0.5);
  ctx.lineTo(lampX + 52, h * 0.76);
  ctx.stroke();

  // Swaying paper lantern & yellow umbrella silhouette
  const sway = Math.sin(tSec * 1.8) * 3;
  ctx.fillStyle = '#ffd97d';
  ctx.beginPath();
  ctx.arc(lampX + sway, lampY, 11, 0, Math.PI * 2);
  ctx.fill();

  // Bent yellow umbrella held by two warm silhouettes
  const umbX = lampX + 8 + lerp(-12, 6, easeInOut(p));
  const umbY = h * 0.63;
  ctx.fillStyle = '#efc34d';
  ctx.beginPath();
  ctx.arc(umbX, umbY, 28, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#171c26';
  ctx.fillRect(umbX - 13, umbY, 10, 44);
  ctx.fillRect(umbX + 3, umbY + 3, 10, 41);

  // Slanted rain streaks
  ctx.strokeStyle = 'rgba(195, 224, 255, 0.34)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 65; i++) {
    const rx = ((i * 61 + tSec * 190) % (w + 80)) - 40;
    const ry = ((i * 43 + tSec * 460) % (h + 60)) - 30;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 9, ry + 22);
    ctx.stroke();
  }
}

function drawBoxBeat(ctx, w, h, p, tSec) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#12151f');
  bg.addColorStop(1, '#1e1918');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Floor & cardboard box perspective
  const panY = lerp(10, -8, easeInOut(p));
  ctx.save();
  ctx.translate(0, panY);

  // Overhead dim cone light
  const cone = ctx.createRadialGradient(w * 0.5, h * 0.25, 16, w * 0.5, h * 0.54, w * 0.42);
  cone.addColorStop(0, 'rgba(246, 206, 146, 0.25)');
  cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = cone;
  ctx.fillRect(0, 0, w, h);

  // Wooden floor planks
  ctx.fillStyle = '#2d2018';
  ctx.fillRect(0, h * 0.62, w, h * 0.42);

  // Memory Box "2004"
  const bx = w * 0.5 - 105;
  const by = h * 0.44;
  ctx.fillStyle = '#8b6844';
  ctx.fillRect(bx, by, 210, 128);
  ctx.fillStyle = '#6f5133';
  ctx.fillRect(bx, by, 210, 22);
  ctx.strokeStyle = '#3b2919';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, 210, 128);

  // Packing tape & handwritten marker label
  ctx.fillStyle = 'rgba(234, 215, 178, 0.72)';
  ctx.fillRect(bx + 48, by + 38, 114, 42);
  ctx.fillStyle = '#251e19';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MEMORIES // 2004', bx + 105, by + 64);

  // Tucked cassette + yellow umbrella handle peeking from box corner
  ctx.fillStyle = '#eac24c';
  ctx.fillRect(bx + 178, by - 46, 12, 62);
  ctx.fillStyle = '#232833';
  ctx.fillRect(bx + 26, by - 16, 46, 20);
  ctx.fillStyle = '#d9b583';
  ctx.fillRect(bx + 32, by - 12, 34, 7);

  // Floating dust motes
  ctx.fillStyle = 'rgba(255, 232, 188, 0.48)';
  for (let i = 0; i < 22; i++) {
    const dx = w * 0.22 + ((i * 79 + Math.sin(tSec + i) * 14) % (w * 0.56));
    const dy = h * 0.2 + ((i * 53 + tSec * 14) % (h * 0.5));
    ctx.beginPath();
    ctx.arc(dx, dy, 1.5 + (i % 2) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDeskBeat(ctx, w, h, p, tSec) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0b111c');
  bg.addColorStop(1, '#181417');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Rainy bedroom window glow on left
  const winX = w * 0.14;
  const winY = h * 0.18;
  ctx.fillStyle = '#14243b';
  ctx.fillRect(winX, winY, 136, 154);
  ctx.strokeStyle = '#332820';
  ctx.lineWidth = 6;
  ctx.strokeRect(winX, winY, 136, 154);
  ctx.beginPath();
  ctx.moveTo(winX + 68, winY);
  ctx.lineTo(winX + 68, winY + 154);
  ctx.moveTo(winX, winY + 77);
  ctx.lineTo(winX + 136, winY + 77);
  ctx.stroke();

  // Rain streaks on glass
  ctx.strokeStyle = 'rgba(182, 214, 246, 0.45)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 16; i++) {
    const rx = winX + 10 + ((i * 23) % 116);
    const ry = winY + 6 + ((i * 31 + tSec * 90) % 136);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 12);
    ctx.stroke();
  }

  // Study desk & dusty CRT silhouette across room
  const zoom = lerp(1, 1.07, easeInOut(p));
  ctx.save();
  ctx.translate(w * 0.62, h * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-w * 0.62, -h * 0.56);

  const deskY = h * 0.64;
  ctx.fillStyle = '#3a291f';
  ctx.fillRect(w * 0.42, deskY, 310, 20);
  ctx.fillRect(w * 0.44, deskY + 20, 14, 110);
  ctx.fillRect(w * 0.42 + 278, deskY + 20, 14, 110);

  // Warm lamp glow over chipped pink mug
  const lampX = w * 0.69;
  const lampGlow = ctx.createRadialGradient(lampX, deskY - 64, 6, lampX, deskY - 40, 145);
  lampGlow.addColorStop(0, 'rgba(255, 198, 122, 0.35)');
  lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(w * 0.35, h * 0.25, w * 0.5, h * 0.6);

  // Beige PC tower + CRT
  ctx.fillStyle = '#8b8374';
  ctx.fillRect(w * 0.45, deskY - 76, 46, 76);
  ctx.fillStyle = '#a49b8a';
  ctx.fillRect(w * 0.53, deskY - 96, 108, 84);
  ctx.fillStyle = '#141c1a';
  ctx.fillRect(w * 0.545, deskY - 84, 82, 58);

  // Chipped pink mug
  ctx.fillStyle = '#cf7f8c';
  ctx.fillRect(w * 0.665, deskY - 22, 16, 22);

  // Warm amber LED pulse on tower
  const pulse = 0.45 + 0.55 * Math.sin(tSec * 3.4);
  ctx.fillStyle = `rgba(255, 184, 77, ${pulse})`;
  ctx.beginPath();
  ctx.arc(w * 0.473, deskY - 56, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCrtWakeBeat(ctx, w, h, p, tSec) {
  ctx.fillStyle = '#070a10';
  ctx.fillRect(0, 0, w, h);

  const flicker = p > 0.32 ? (0.72 + 0.28 * Math.sin(tSec * 14)) : p * 1.4;
  const cx = w * 0.5;
  const cy = h * 0.46;

  // Ambient cyan/mint CRT bloom in the dark room
  const bloom = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.min(w, h) * 0.55);
  bloom.addColorStop(0, `rgba(128, 224, 178, ${0.32 * flicker})`);
  bloom.addColorStop(0.5, `rgba(82, 136, 164, ${0.12 * flicker})`);
  bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);

  // CRT Monitor close-up frame
  const mw = Math.min(370, w * 0.72);
  const mh = mw * 0.74;
  const mx = cx - mw / 2;
  const my = cy - mh / 2;

  ctx.fillStyle = '#b4ab98';
  ctx.fillRect(mx - 14, my - 14, mw + 28, mh + 34);
  ctx.fillStyle = '#8b8272';
  ctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);

  // Screen surface
  ctx.fillStyle = '#0c1614';
  ctx.fillRect(mx, my, mw, mh);

  // Faint glowing screen text waking up
  ctx.save();
  ctx.globalAlpha = Math.max(0.08, Math.min(1, (p - 0.14) * 1.5)) * flicker;
  ctx.fillStyle = '#8ce6b0';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('AFTERBOOTOS // BIOS 2004', mx + 22, my + 44);
  ctx.fillStyle = '#cfeadd';
  ctx.font = '12.5px monospace';
  ctx.fillText('STATUS: UNCLOSED SESSION FOUND', mx + 22, my + 74);
  if (p > 0.46) {
    ctx.fillStyle = '#f6df97';
    ctx.fillText('USER: TARA [ARCHIVED]', mx + 22, my + 104);
  }
  if (p > 0.68) {
    ctx.fillStyle = '#f2b0b8';
    ctx.fillText('> STEP CLOSER TO TURN IT ON_', mx + 22, my + 136);
  }
  ctx.restore();

  // Horizontal scanlines across CRT glass
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let y = my; y < my + mh; y += 4) {
    ctx.fillRect(mx, y, mw, 1.5);
  }

  // Glowing power LED on monitor corner
  ctx.fillStyle = '#84eb9f';
  ctx.beginPath();
  ctx.arc(cx + mw * 0.38, my + mh + 10, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function mountOpeningCutscene(rootEl, { state, onComplete }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  SoundEngine.init();
  if (!state.muted) {
    SoundEngine.startRainAmbience();
  }

  rootEl.innerHTML = `
    <div class="sequence-screen opening-cutscene-screen" id="opening-cutscene-screen" role="dialog" aria-label="Opening story prelude">
      <canvas class="opening-cutscene-canvas" id="opening-cutscene-canvas"></canvas>
      <div class="opening-letterbox-top" aria-hidden="true"></div>
      <div class="opening-letterbox-bot" aria-hidden="true"></div>

      <div class="opening-cutscene-hud">
        <div class="opening-cutscene-top">
          <span class="opening-cutscene-badge" id="cutscene-timestamp">${STORY_BEATS[0].timestamp}</span>
          <button type="button" class="room-mini-btn opening-skip-btn" id="cutscene-skip-btn" aria-label="Skip opening cutscene">Skip Cutscene →</button>
        </div>

        <div class="opening-cutscene-caption-wrap">
          <div class="opening-cutscene-line" id="cutscene-line-1"></div>
          <div class="opening-cutscene-line secondary" id="cutscene-line-2"></div>
          <div class="opening-cutscene-dots" id="cutscene-dots" aria-hidden="true">
            ${STORY_BEATS.map((_, i) => `<span class="opening-dot ${i === 0 ? 'active' : ''}"></span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  const screenEl = rootEl.querySelector('#opening-cutscene-screen');
  const canvas = rootEl.querySelector('#opening-cutscene-canvas');
  const tsEl = rootEl.querySelector('#cutscene-timestamp');
  const line1El = rootEl.querySelector('#cutscene-line-1');
  const line2El = rootEl.querySelector('#cutscene-line-2');
  const dotsWrap = rootEl.querySelector('#cutscene-dots');
  const skipBtn = rootEl.querySelector('#cutscene-skip-btn');

  let finished = false;
  let rafId = null;
  let beatIdx = 0;
  let beatStartMs = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const showBeatText = (idx) => {
    const beat = STORY_BEATS[idx];
    tsEl.textContent = beat.timestamp;
    line1El.textContent = beat.lines[0];
    line2El.textContent = beat.lines[1] || '';
    line1El.classList.remove('is-entered');
    line2El.classList.remove('is-entered');
    void line1El.offsetWidth;
    line1El.classList.add('is-entered');
    line2El.classList.add('is-entered');
    dotsWrap.querySelectorAll('.opening-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  };
  showBeatText(0);

  const cleanupAndFinish = () => {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKey);
    SoundEngine.stopRainAmbience();
    screenEl.classList.add('is-exiting');
    window.setTimeout(() => {
      onComplete();
    }, reducedMotion ? 120 : 520);
  };

  const onKey = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cleanupAndFinish();
    }
  };
  window.addEventListener('keydown', onKey);

  skipBtn.addEventListener('click', () => {
    SoundEngine.playClick();
    cleanupAndFinish();
  });

  const drawers = [drawRainBeat, drawBoxBeat, drawDeskBeat, drawCrtWakeBeat];

  const tick = (nowMs) => {
    if (finished || !document.body.contains(canvas)) return;
    const beat = STORY_BEATS[beatIdx];
    const dur = reducedMotion ? Math.min(2600, beat.durationMs) : beat.durationMs;
    const elapsed = nowMs - beatStartMs;
    const progress = Math.min(1, elapsed / dur);

    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tSec = reducedMotion ? 0.5 : nowMs / 1000;

    drawers[beatIdx](ctx, w, h, reducedMotion ? 0.85 : progress, tSec);

    if (elapsed >= dur) {
      if (beatIdx + 1 < STORY_BEATS.length) {
        beatIdx += 1;
        beatStartMs = nowMs;
        showBeatText(beatIdx);
        if (beatIdx === 3 && !state.muted) {
          SoundEngine.playIntroBoot();
        }
      } else {
        cleanupAndFinish();
        return;
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
