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
    scene?.dispose?.();
    onComplete();
  };

  document.getElementById('cutscene-skip-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    finish();
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const walkDuration = reducedMotion ? 300 : 2800;
  let lastNow = performance.now();
  const loop = (now) => {
    if (finished) return;
    const elapsed = now - startTime;
    const dtSec = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const t = Math.min(1, elapsed / walkDuration);
    const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const speedRatio = t < 1 ? Math.sin(Math.PI * t) : 0;

    player.x = 520 + (245 - 520) * ease;
    player.y = 360 + (280 - 360) * ease;
    player.facing = t < 0.78 ? 'left' : 'up';
    player.moving = t < 0.96;
    player.speedRatio = speedRatio;
    player.stepPhase += dtSec * (3.2 + 9.2 * speedRatio);

    scene.render({
      player,
      nearestObj: null,
      stage: 6,
      highlightComputer: false,
      computerOn: false,
      photoBlink: false,
      chairDisplaced: t > 0.05,
      timeSec: elapsed / 1000
    });

    if (t >= 1 && !zoomTriggered) {
      zoomTriggered = true;
      window.setTimeout(() => {
        if (finished) return;
        if (scene.triggerZoomToWindow) {
          scene.triggerZoomToWindow(finish);
        } else {
          finish();
        }
      }, reducedMotion ? 80 : 280);
    }

    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);
}

export function mountLastRecording(root, { onShutdownToEnding, onBackToDesktop, onExploreRoom }) {
  SoundEngine.stopAmbient();
  SoundEngine.startTrackLoop('ending_star', () => false);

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
    SoundEngine.playClick();
    mountShutdownAndNightSky(root, { onBackToDesktop, onExploreRoom });
    onShutdownToEnding();
  });
}

export function mountShutdownAndNightSky(root, { onBackToDesktop, onExploreRoom }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML = `
    <div class="sequence-screen last-recording-screen" id="shutdown-stage-screen">
      <div class="last-recording-box shutdown-crt-box" id="shutdown-crt-box">
        <div class="last-rec-header">
          <span>AfterBootOS v2.04</span>
          <span id="shutdown-hdr-status">SHUTDOWN READY</span>
        </div>
        <div class="shutdown-safe-screen">
          <div class="shutdown-safe-text" id="shutdown-safe-text">
            IT IS NOW SAFE TO TURN OFF<br>YOUR COMPUTER.
          </div>
        </div>
        <div class="last-rec-actions" style="justify-content:flex-end;">
          <button class="retro-btn" id="shutdown-skip-btn" style="font-size:11.5px;">Power Off Monitor →</button>
        </div>
      </div>
    </div>
  `;

  const screenEl = root.querySelector('#shutdown-stage-screen');
  const textEl = root.querySelector('#shutdown-safe-text');
  const statusEl = root.querySelector('#shutdown-hdr-status');
  const skipBtn = root.querySelector('#shutdown-skip-btn');

  let poweredOff = false;
  const scheduled = [];

  const powerOffMonitor = () => {
    if (poweredOff) return;
    poweredOff = true;
    scheduled.forEach((id) => clearTimeout(id));
    SoundEngine.playShutdown();

    if (screenEl) {
      screenEl.className = 'sequence-screen crt-shutdown-screen';
      screenEl.innerHTML = '<div class="crt-collapse-line"></div>';
    }

    window.setTimeout(() => {
      mountWalkToWindowCutscene(root, {
        onComplete: () => {
          mountNightSkyScene(root, { onBackToDesktop, onExploreRoom });
        }
      });
    }, reducedMotion ? 450 : 1450);
  };

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      SoundEngine.playClick();
      powerOffMonitor();
    });
  }

  // Step 1: Hold "IT IS NOW SAFE TO TURN OFF YOUR COMPUTER." inside CRT screen so it is clearly readable
  scheduled.push(
    window.setTimeout(() => {
      if (poweredOff || !textEl) return;
      textEl.classList.add('is-fading-out');
      window.setTimeout(() => {
        if (poweredOff || !textEl) return;
        textEl.classList.remove('is-fading-out');
        textEl.classList.add('is-farewell');
        textEl.textContent = 'TAKE CARE, ASTRONOMER.';
        if (statusEl) statusEl.textContent = 'GOODBYE';
      }, reducedMotion ? 80 : 380);
    }, reducedMotion ? 1400 : 3200)
  );

  // Step 2: Hold "TAKE CARE, ASTRONOMER." inside CRT screen, then power off CRT into window walk
  scheduled.push(
    window.setTimeout(() => {
      powerOffMonitor();
    }, reducedMotion ? 3000 : 6900)
  );
}

export function mountNightSkyScene(root, { onBackToDesktop, onExploreRoom }) {
  SoundEngine.updateAmbient(8);
  SoundEngine.startTrackLoop('ending_star', () => false);

  root.innerHTML = `
    <div class="ending-sky-screen">
      <canvas class="sky-canvas" id="sky-canvas"></canvas>
      <div class="ending-messages" id="ending-messages"></div>
      <div class="ending-footer" id="ending-footer" style="display:none;">
        <button class="ending-btn" id="end-sit-btn">Just Watch the Sky</button>
        <button class="ending-btn" id="end-desktop-btn">Revisit Memories</button>
        ${onExploreRoom ? '<button class="ending-btn" id="end-room-btn">Explore the Room</button>' : ''}
        <a href="/" class="ending-btn" style="text-decoration:none;">Return Home (/)</a>
      </div>
    </div>
  `;

  const canvas = root.querySelector('#sky-canvas');
  const msgEl = root.querySelector('#ending-messages');
  const footerEl = root.querySelector('#ending-footer');

  // Starry night procedural canvas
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

  let animId = null;
  let t = 0;

  const drawSky = () => {
    if (!document.body.contains(canvas)) return;
    t += 1;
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
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.fillStyle = `rgba(220, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tara's Bright Steady Star
    const sx = w * 0.5;
    const sy = h * 0.28;
    const pulse = 1 + 0.08 * Math.sin(t * 0.035);
    const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 68 * pulse);
    glow.addColorStop(0, 'rgba(255, 248, 224, 1)');
    glow.addColorStop(0.22, 'rgba(246, 212, 146, 0.55)');
    glow.addColorStop(1, 'rgba(246, 212, 146, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 68 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Soft cross flare
    ctx.strokeStyle = 'rgba(255, 245, 215, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - 18 * pulse, sy);
    ctx.lineTo(sx + 18 * pulse, sy);
    ctx.moveTo(sx, sy - 18 * pulse);
    ctx.lineTo(sx, sy + 18 * pulse);
    ctx.stroke();

    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
    ctx.fill();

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

    animId = requestAnimationFrame(drawSky);
  };
  drawSky();

  window.setTimeout(() => {
    const l1 = document.createElement('div');
    l1.className = 'ending-msg-line';
    l1.textContent = 'Hey, Dhruv. Look up. :)';
    msgEl.appendChild(l1);
  }, 1500);

  window.setTimeout(() => {
    const l2 = document.createElement('div');
    l2.className = 'ending-msg-line secondary';
    l2.textContent = "Now that I'm gone, I will be the brightest star, watching over you.";
    msgEl.appendChild(l2);
  }, 4200);

  window.setTimeout(() => {
    footerEl.style.display = 'flex';
  }, 6800);

  root.querySelector('#end-sit-btn').addEventListener('click', () => {
    SoundEngine.playClick();
    footerEl.style.display = 'none';
    msgEl.classList.add('is-fading-away');
    window.setTimeout(() => {
      msgEl.style.display = 'none';
      startSkyCredits();
    }, 850);
  });

  const startSkyCredits = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const screenEl = root.querySelector('.ending-sky-screen');
    if (!screenEl) return;

    const creditsRoot = document.createElement('div');
    creditsRoot.className = 'credits-overlay';
    creditsRoot.innerHTML = `
      <div class="credits-black-bg" id="credits-black-bg"></div>
      <div class="credits-track" id="credits-track">
        <div class="credits-main" id="credits-main">
          <div class="credits-block">
            <h1 class="credits-title">AFTERBOOT</h1>
            <div class="credits-subtitle">Some memories never log out.</div>
          </div>

          <div class="credits-divider"></div>

          <div class="credits-block">
            <div class="credits-role">A GAME BY</div>
            <div class="credits-studio">C@talyst</div>
            <div class="credits-names">
              <div>Sreeja Palakurthi</div>
              <div>Mane Vidvesh</div>
              <div>Sai Varshini Mudu</div>
            </div>
          </div>

          <div class="credits-divider"></div>

          <div class="credits-block">
            <div class="credits-role">CODED BY</div>
            <div class="credits-names">
              <div>Antigravity :)</div>
            </div>
          </div>

          <div class="credits-divider"></div>

          <div class="credits-block">
            <div class="credits-role">SPECIAL THANKS</div>
            <div class="credits-thanks">
              <p>To the memories that inspired this story.</p>
              <p>To the little moments that make ordinary days unforgettable.</p>
              <p>To everyone who believes there&apos;s always something worth remembering.</p>
              <p class="credits-thanks-note">And, of course, to Ctrl + Z — for being there when nothing else worked.</p>
            </div>
          </div>

          <div class="credits-divider"></div>

          <div class="credits-block">
            <div class="credits-role">PRODUCED BY</div>
            <div class="credits-names">
              <div>No budget</div>
            </div>
          </div>

          <div class="credits-divider"></div>

          <div class="credits-block">
            <div class="credits-thankyou">THANK YOU FOR PLAYING.</div>
          </div>
        </div>

        <div class="credits-final-spacer"></div>

        <div class="credits-final-wrap" id="credits-final-wrap">
          <div class="credits-final-line" id="credits-final-line">CHERISH THE PEOPLE YOU LOVE.</div>
          <div class="credits-final-actions" id="credits-final-actions">
            <a href="/" class="ending-btn credits-home-btn" style="text-decoration:none;">Go Home (/)</a>
          </div>
        </div>
      </div>
      <button class="room-mini-btn credits-skip-btn" id="credits-skip-btn">Skip Credits</button>
    `;

    screenEl.appendChild(creditsRoot);

    const track = creditsRoot.querySelector('#credits-track');
    const mainBlock = creditsRoot.querySelector('#credits-main');
    const finalWrap = creditsRoot.querySelector('#credits-final-wrap');
    const finalLine = creditsRoot.querySelector('#credits-final-line');
    const blackBg = creditsRoot.querySelector('#credits-black-bg');
    const finalActions = creditsRoot.querySelector('#credits-final-actions');
    const creditsSkipBtn = creditsRoot.querySelector('#credits-skip-btn');

    const settleAtFinalMessage = () => {
      const targetCenter = window.innerHeight * 0.5;
      const lockedY = targetCenter - (finalWrap.offsetTop + finalLine.offsetTop + finalLine.offsetHeight / 2);
      track.style.transform = `translate3d(-50%, ${lockedY}px, 0)`;

      if (creditsSkipBtn) creditsSkipBtn.style.display = 'none';
      // Ensure all prior credits stay off above the viewport
      mainBlock.classList.add('is-hidden');

      // Layer 1: Starry sky & Vega slowly fade to black over ~4.5s; Layer 2 text remains crisp at opacity 1
      blackBg.classList.add('is-black');

      // Hold final message alone on pure black for 6 seconds after the 4.5s background fade finishes
      window.setTimeout(() => {
        if (!document.body.contains(creditsRoot)) return;
        if (animId) cancelAnimationFrame(animId);
        finalActions.classList.add('is-visible');
      }, reducedMotion ? 1500 : 10500);
    };

    if (reducedMotion) {
      // Show readable static credit pages over the starry sky, then settle cleanly at the final centered message
      const blocks = Array.from(mainBlock.querySelectorAll('.credits-block'));
      const dividers = Array.from(mainBlock.querySelectorAll('.credits-divider'));
      dividers.forEach((d) => { d.style.display = 'none'; });
      track.style.position = 'relative';
      track.style.top = 'auto';
      track.style.left = 'auto';
      track.style.transform = 'none';
      finalWrap.style.display = 'none';
      const spacer = creditsRoot.querySelector('.credits-final-spacer');
      if (spacer) spacer.style.display = 'none';

      const pages = [
        [0, 1],
        [2, 3],
        [4, 5]
      ];
      const showPage = (pageIdx) => {
        blocks.forEach((b, i) => {
          b.style.display = pages[pageIdx].includes(i) ? 'flex' : 'none';
        });
      };

      let pageIdx = 0;
      showPage(0);

      const pageTimer = window.setInterval(() => {
        if (!document.body.contains(creditsRoot)) {
          clearInterval(pageTimer);
          return;
        }
        pageIdx += 1;
        if (pageIdx < pages.length) {
          showPage(pageIdx);
        } else {
          clearInterval(pageTimer);
          mainBlock.style.display = 'none';
          finalWrap.style.display = 'flex';
          if (creditsSkipBtn) creditsSkipBtn.style.display = 'none';
          blackBg.classList.add('is-black');
          window.setTimeout(() => {
            if (!document.body.contains(creditsRoot)) return;
            if (animId) cancelAnimationFrame(animId);
            finalActions.classList.add('is-visible');
          }, 10500);
        }
      }, 4200);

      creditsSkipBtn?.addEventListener('click', () => {
        clearInterval(pageTimer);
        mainBlock.style.display = 'none';
        finalWrap.style.display = 'flex';
        if (creditsSkipBtn) creditsSkipBtn.style.display = 'none';
        blackBg.classList.add('is-black');
        window.setTimeout(() => {
          if (!document.body.contains(creditsRoot)) return;
          if (animId) cancelAnimationFrame(animId);
          finalActions.classList.add('is-visible');
        }, 10500);
      });
      return;
    }

    let y = window.innerHeight + 36;
    let lastNow = performance.now();
    let settled = false;
    track.style.transform = `translate3d(-50%, ${y}px, 0)`;

    const onSkipCredits = () => {
      if (settled) return;
      settled = true;
      SoundEngine.playClick();
      settleAtFinalMessage();
    };
    creditsSkipBtn?.addEventListener('click', onSkipCredits);

    const scrollStep = (now) => {
      if (!document.body.contains(track) || settled) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Slow, deliberate cinematic roll (26 px/sec)
      y -= 26 * dt;
      track.style.transform = `translate3d(-50%, ${y}px, 0)`;

      const lineCenter = y + finalWrap.offsetTop + finalLine.offsetTop + finalLine.offsetHeight / 2;
      const viewportCenter = window.innerHeight * 0.5;

      if (lineCenter <= viewportCenter) {
        settled = true;
        settleAtFinalMessage();
        return;
      }

      requestAnimationFrame(scrollStep);
    };

    requestAnimationFrame(scrollStep);
  };

  root.querySelector('#end-desktop-btn').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
    SoundEngine.stopTrackLoop();
    onBackToDesktop();
  });

  const roomBtn = root.querySelector('#end-room-btn');
  if (roomBtn && onExploreRoom) {
    roomBtn.addEventListener('click', () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      SoundEngine.stopTrackLoop();
      onExploreRoom();
    });
  }
}
