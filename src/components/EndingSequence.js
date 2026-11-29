// ============================================================================
// Stage 7 (The Last Recording) & Stage 8 (Shutdown -> Night Sky & Bright Star)
// ============================================================================

import { FINAL_RECORDING_LINES } from '../data/memoryDatabase.js';
import { SoundEngine } from '../engines/SoundEngine.js';
import { RoomScene } from './RoomScene.js';

export async function mountWalkToWindowCutscene(root, { onComplete }) {
  SoundEngine.stopAmbient();
  SoundEngine.startTrackLoop('ending_star', () => false);

  root.innerHTML = `
    <div class="room-shell" id="cutscene-walk-shell">
      <canvas class="room-canvas" id="cutscene-walk-canvas"></canvas>
      <div style="position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:rgba(12,15,22,0.88); color:#f3ede0; padding:8px 16px; border:1px solid rgba(232,199,136,0.35); font-family:var(--font-hand); font-size:15px; z-index:7600; text-align:center;">
        Dhruv walks over to the bedroom window and looks outside...
      </div>
      <button class="room-mini-btn" id="cutscene-skip-btn" style="position:fixed; bottom:24px; right:20px; z-index:7700; padding:6px 12px;">Skip</button>
    </div>
  `;

  const canvas = document.getElementById('cutscene-walk-canvas');
  let scene = null;
  try {
    const { RoomScene3D } = await import('./RoomScene3D.js');
    scene = new RoomScene3D(canvas);
  } catch {
    scene = new RoomScene(canvas);
  }

  let finished = false;
  let rafId = 0;
  let zoomTriggered = false;
  const startTime = performance.now();

  const player = {
    x: 520,
    y: 360,
    facing: 'left',
    moving: true,
    stepPhase: 0
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey);
    scene?.dispose?.();
    onComplete();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') finish();
  };
  window.addEventListener('keydown', onKey);

  document.getElementById('cutscene-skip-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    finish();
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    player.x = 245;
    player.y = 280;
    player.facing = 'up';
    player.moving = false;
    scene.render({
      player,
      nearestObj: null,
      stage: 6,
      highlightComputer: false,
      computerOn: false,
      photoBlink: false,
      chairDisplaced: false,
      timeSec: 0
    });
    window.setTimeout(finish, 900);
    return;
  }

  const walkDuration = 2400;
  const loop = (now) => {
    if (finished) return;
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / walkDuration);

    player.x = 520 + (245 - 520) * t;
    player.y = 360 + (280 - 360) * t;
    player.facing = t < 0.85 ? 'left' : 'up';
    player.moving = t < 1;
    player.stepPhase = elapsed * 0.008;

    scene.render({
      player,
      nearestObj: null,
      stage: 6,
      highlightComputer: false,
      computerOn: false,
      photoBlink: false,
      chairDisplaced: false,
      timeSec: elapsed / 1000
    });

    if (t >= 1 && !zoomTriggered) {
      zoomTriggered = true;
      if (scene.triggerZoomToWindow) {
        scene.triggerZoomToWindow(finish);
      } else {
        window.setTimeout(finish, 450);
      }
    }

    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);
}

export function mountLastRecording(root, { onShutdownToEnding, onBackToDesktop, onNewGame, onMainMenu }) {
  SoundEngine.stopAmbient();
  SoundEngine.stopTrackLoop();
  SoundEngine.startTrackLoop('tara_last_recording', () => false);

  root.innerHTML = `
    <div class="sequence-screen last-recording-screen">
      <div class="last-recording-box">
        <div class="last-rec-header">
          <span>TARA_LAST_RECORDING.wav</span>
          <span id="rec-status">PLAYING • 0:00</span>
        </div>
        <div class="last-rec-transcript" id="rec-transcript"></div>
        <div class="last-rec-actions">
          <button class="retro-btn" id="rec-back-btn">← Return to Desktop</button>
          <button class="retro-btn primary" id="rec-shutdown-btn" style="display:none;">Shut Down Computer</button>
        </div>
      </div>
    </div>
  `;

  const transcriptEl = root.querySelector('#rec-transcript');
  const statusEl = root.querySelector('#rec-status');
  const shutdownBtn = root.querySelector('#rec-shutdown-btn');
  const backBtn = root.querySelector('#rec-back-btn');

  const timers = [];
  let sec = 0;
  const secTimer = window.setInterval(() => {
    sec += 1;
    statusEl.textContent = `PLAYING • 0:${String(sec).padStart(2, '0')}`;
  }, 1000);
  timers.push(secTimer);

  FINAL_RECORDING_LINES.forEach((entry, idx) => {
    const t = window.setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'last-rec-line';
      p.textContent = entry.text;
      transcriptEl.appendChild(p);
      // Keep the latest 4 lines nicely centered so it feels intimate
      while (transcriptEl.children.length > 4) {
        transcriptEl.removeChild(transcriptEl.firstChild);
      }

      if (idx === FINAL_RECORDING_LINES.length - 1) {
        clearInterval(secTimer);
        statusEl.textContent = 'ENDED';
        SoundEngine.stopTrackLoop();
        shutdownBtn.style.display = 'inline-flex';
      }
    }, entry.delay);
    timers.push(t);
  });

  backBtn.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    clearInterval(secTimer);
    SoundEngine.stopTrackLoop();
    onBackToDesktop();
  });

  shutdownBtn.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    clearInterval(secTimer);
    SoundEngine.stopTrackLoop();
    SoundEngine.playShutdown();
    mountShutdownAndNightSky(root, { onBackToDesktop, onNewGame, onMainMenu });
    onShutdownToEnding();
  });
}

export function mountShutdownAndNightSky(root, { onBackToDesktop, onNewGame, onMainMenu }) {
  root.innerHTML = `
    <div class="sequence-screen crt-shutdown-screen">
      <div class="crt-collapse-line"></div>
    </div>
  `;

  window.setTimeout(() => {
    mountWalkToWindowCutscene(root, {
      onComplete: () => {
        mountNightSkyScene(root, { onBackToDesktop, onNewGame, onMainMenu });
      }
    });
  }, 1500);
}

export function mountNightSkyScene(root, { onBackToDesktop, onNewGame, onMainMenu }) {
  SoundEngine.updateAmbient(8);
  SoundEngine.startTrackLoop('ending_star', () => false);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML = `
    <div class="ending-sky-screen">
      <canvas class="sky-canvas" id="sky-canvas"></canvas>
      <div class="ending-messages" id="ending-messages"></div>
      <button class="room-mini-btn" id="sky-skip-btn" style="position:fixed; bottom:24px; right:20px; z-index:8400; padding:6px 12px;">Skip</button>
      <div class="ending-final-card" id="ending-final-card" style="display:none;">
        <div class="ending-card-title">AFTERBOOT</div>
        <div class="ending-card-sub">SOME MEMORIES NEVER LOG OUT.</div>
        <div class="ending-card-end">END.</div>
        <div class="ending-footer" style="opacity:1; animation:none; margin-top:20px;">
          <button class="ending-btn" id="end-sit-btn">Watch the Sky</button>
          <button class="ending-btn" id="end-desktop-btn">Revisit Memories</button>
          <a href="/" class="ending-btn" style="text-decoration:none;">Return Home (/)</a>
          ${onMainMenu ? '<button class="ending-btn" id="end-menu-btn">404 Entry</button>' : ''}
          ${onNewGame ? '<button class="ending-btn" id="end-new-btn">Start New Journey</button>' : ''}
        </div>
      </div>
    </div>
  `;

  const canvas = root.querySelector('#sky-canvas');
  const msgEl = root.querySelector('#ending-messages');
  const finalCardEl = root.querySelector('#ending-final-card');
  const skipBtn = root.querySelector('#sky-skip-btn');

  // Starry night procedural canvas with slowly clearing clouds revealing Vega
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const stars = Array.from({ length: 170 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.78,
    r: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.015 + Math.random() * 0.025
  }));

  const skyStartTime = performance.now();
  let animId = null;
  let t = 0;

  const drawSky = () => {
    if (!document.body.contains(canvas)) return;
    t += 1;
    const elapsedSec = (performance.now() - skyStartTime) / 1000;
    const cloudClear = reducedMotion ? 1 : Math.min(1, Math.max(0, (elapsedSec - 0.4) / 2.6));

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#060c1a');
    skyGrad.addColorStop(0.58, '#0f1c38');
    skyGrad.addColorStop(1, '#1a2b4d');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Background stars
    for (const s of stars) {
      const tw = reducedMotion ? 0.8 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.fillStyle = `rgba(220, 232, 255, ${(tw * (0.35 + 0.65 * cloudClear)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tara's Bright Steady Star: Vega
    const sx = w * 0.5;
    const sy = h * 0.28;
    const vegaVis = cloudClear;
    if (vegaVis > 0.02) {
      const pulse = reducedMotion ? 1 : 1 + 0.08 * Math.sin(t * 0.035);
      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 68 * pulse);
      glow.addColorStop(0, `rgba(255, 248, 224, ${vegaVis.toFixed(2)})`);
      glow.addColorStop(0.22, `rgba(246, 212, 146, ${(0.55 * vegaVis).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(246, 212, 146, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, 68 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 245, 215, ${(0.72 * vegaVis).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - 18 * pulse, sy);
      ctx.lineTo(sx + 18 * pulse, sy);
      ctx.moveTo(sx, sy - 18 * pulse);
      ctx.lineTo(sx, sy + 18 * pulse);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 250, 240, ${vegaVis.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft clouds slowly clearing away from the center
    if (cloudClear < 0.99) {
      const drift = cloudClear * 240;
      const cloudAlpha = 0.45 * (1 - cloudClear);
      ctx.fillStyle = `rgba(18, 28, 48, ${cloudAlpha.toFixed(3)})`;
      [
        [w * 0.36 - drift, h * 0.26, 210, 58],
        [w * 0.62 + drift, h * 0.31, 230, 64],
        [w * 0.5 - drift * 0.6, h * 0.21, 180, 48]
      ].forEach(([cx, cy, rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Quiet horizon / rooftop silhouette
    ctx.fillStyle = '#070b14';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.lineTo(w * 0.18, h * 0.81);
    ctx.lineTo(w * 0.36, h * 0.85);
    ctx.lineTo(w * 0.62, h * 0.79);
    ctx.lineTo(w * 0.84, h * 0.84);
    ctx.lineTo(w, h * 0.8);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    if (!reducedMotion) {
      animId = requestAnimationFrame(drawSky);
    }
  };
  drawSky();

  const timers = [];
  const showEndCard = () => {
    timers.forEach((id) => clearTimeout(id));
    if (skipBtn) skipBtn.style.display = 'none';
    finalCardEl.style.display = 'flex';
    window.setTimeout(() => finalCardEl.classList.add('is-visible'), 40);
  };

  timers.push(
    window.setTimeout(() => {
      const l1 = document.createElement('div');
      l1.className = 'ending-msg-line';
      l1.textContent = 'Hey, Dhruv. Look up. :)';
      msgEl.appendChild(l1);
    }, reducedMotion ? 300 : 2800)
  );

  timers.push(
    window.setTimeout(() => {
      const l2 = document.createElement('div');
      l2.className = 'ending-msg-line secondary';
      l2.textContent = 'No worries.';
      msgEl.appendChild(l2);
    }, reducedMotion ? 600 : 5200)
  );

  timers.push(
    window.setTimeout(showEndCard, reducedMotion ? 1600 : 8600)
  );

  skipBtn?.addEventListener('click', () => {
    SoundEngine.playClick();
    showEndCard();
  });

  root.querySelector('#end-sit-btn').addEventListener('click', () => {
    finalCardEl.classList.remove('is-visible');
    window.setTimeout(() => {
      finalCardEl.style.display = 'none';
    }, 350);
  });

  root.querySelector('#end-desktop-btn').addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
    SoundEngine.stopTrackLoop();
    onBackToDesktop();
  });

  const menuBtn = root.querySelector('#end-menu-btn');
  if (menuBtn && onMainMenu) {
    menuBtn.addEventListener('click', () => {
      timers.forEach((id) => clearTimeout(id));
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      SoundEngine.stopTrackLoop();
      onMainMenu();
    });
  }

  const newBtn = root.querySelector('#end-new-btn');
  if (newBtn && onNewGame) {
    newBtn.addEventListener('click', () => {
      timers.forEach((id) => clearTimeout(id));
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      SoundEngine.stopTrackLoop();
      onNewGame();
    });
  }
}
