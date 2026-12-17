// ============================================================================
// Player Controller (2.5D Room Exploration, Keyboard/Mouse/Touch, Interactions)
// ============================================================================

import { PLAYER_START } from '../data/roomData.js';
import { CollisionSystem } from '../engines/CollisionSystem.js';
import { MovementSystem } from '../engines/MovementSystem.js';
import { InteractionSystem } from '../engines/InteractionSystem.js';
import { RoomScene } from './RoomScene.js';
import { SoundEngine } from '../engines/SoundEngine.js';

export class PlayerController {
  constructor(rootEl, { state, commandManager, onTriggerComputerPower, onOpenDesktopDirect, onReturnToMenu, onToggleMute, onSave }) {
    this.rootEl = rootEl;
    this.state = state;
    this.commandManager = commandManager;
    this.onTriggerComputerPower = onTriggerComputerPower;
    this.onOpenDesktopDirect = onOpenDesktopDirect;
    this.onReturnToMenu = onReturnToMenu;
    this.onToggleMute = onToggleMute;
    this.onSave = onSave;

    this.player = {
      x: state.playerPos?.x ?? PLAYER_START.x,
      y: state.playerPos?.y ?? PLAYER_START.y,
      facing: state.playerPos?.facing ?? PLAYER_START.facing,
      moving: false,
      stepPhase: 0
    };

    this.collision = new CollisionSystem(15);
    this.collision.setChairDisplaced(Boolean(state.chairDisplaced));
    this.movement = new MovementSystem(210);
    this.interaction = new InteractionSystem();
    this.scene = null;

    this.photoBlinked = false;
    this.distanceWalked = 0;
    this.wasMoving = false;
    this.lastPosSaveAt = 0;
    this.dialogueOpen = false;
    this.rafId = null;
    this.lastTime = performance.now();

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
  }

  async mount() {
    const firstRoomVisit = !this.state.openingSeen;

    this.rootEl.innerHTML = `
      <div class="room-shell" id="room-shell">
        <canvas class="room-canvas" id="room-canvas" aria-label="Interactive 3D view of Dhruv's bedroom"></canvas>

        <div class="room-controls-badge">
          <div class="room-controls-row">
            <span class="room-controls-help">Move: WASD / Arrows / Click • Look: Drag</span>
            <div style="display:flex; gap:4px; align-items:center;">
              <button class="room-mini-btn" id="room-mute-btn" aria-label="Toggle audio mute" aria-pressed="${this.state.muted ? 'true' : 'false'}">${this.state.muted ? '🔇' : '🔊'}</button>
              <button class="room-mini-btn" id="room-menu-btn" title="404 Entry" aria-label="Back to 404 entry screen">☰ 404</button>
            </div>
          </div>
          <div class="room-controls-help">Interact: [E] or Click Prompt</div>
          ${this.state.booted ? `<button class="room-mini-btn" id="room-back-pc-btn" style="margin-top:4px;">💻 Return to Computer Screen</button>` : ''}
        </div>

        <button class="room-prompt-pill" id="room-prompt-pill"></button>

        <div class="room-dialogue" id="room-dialogue">
          <div class="room-dialogue-speaker" id="room-dlg-speaker"></div>
          <div class="room-dialogue-text" id="room-dlg-text"></div>
          <div class="room-dialogue-actions" id="room-dlg-actions"></div>
        </div>

        <div class="touch-pad" id="touch-pad" role="group" aria-label="Movement controls">
          <div></div>
          <button class="touch-btn" data-dir="up" aria-label="Move up">▲</button>
          <div></div>
          <button class="touch-btn" data-dir="left" aria-label="Move left">◀</button>
          <button class="touch-btn" id="touch-interact" aria-label="Interact with nearby object">E</button>
          <button class="touch-btn" data-dir="right" aria-label="Move right">▶</button>
          <div></div>
          <button class="touch-btn" data-dir="down" aria-label="Move down">▼</button>
          <div></div>
        </div>

        ${firstRoomVisit ? `
          <div id="room-whisper-toast" class="room-whisper-toast">
            "Some days are just not worth remembering."
          </div>
        ` : ''}
      </div>
    `;

    this.canvas = document.getElementById('room-canvas');
    this.promptPill = document.getElementById('room-prompt-pill');
    this.dialogueEl = document.getElementById('room-dialogue');
    this.dlgSpeakerEl = document.getElementById('room-dlg-speaker');
    this.dlgTextEl = document.getElementById('room-dlg-text');
    this.dlgActionsEl = document.getElementById('room-dlg-actions');

    try {
      const { RoomScene3D } = await import('./RoomScene3D.js');
      this.scene = new RoomScene3D(this.canvas);
    } catch {
      this.scene = new RoomScene(this.canvas);
    }
    this.movement.setEnabled(true);
    SoundEngine.updateAmbient(this.state.stage);

    if (firstRoomVisit) {
      this.state.openingSeen = true;
      this.onSave();
      this.scene?.triggerOpeningSweep?.();
      this.commandManager.showSystemWelcomeThenObjective();
      const whisper = document.getElementById('room-whisper-toast');
      if (whisper) {
        window.setTimeout(() => {
          whisper.style.opacity = '0';
          window.setTimeout(() => whisper.remove(), 950);
        }, 3800);
      }
    } else {
      this.commandManager.render();
    }

    // Event Listeners
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    let pointerDownPos = null;
    let didDragOrbit = false;

    this.canvas.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      didDragOrbit = false;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!pointerDownPos || !this.scene?.setCameraOrbit) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) {
        didDragOrbit = true;
        this.scene.setCameraOrbit(-dx * 0.004, dy * 0.003);
        pointerDownPos = { x: e.clientX, y: e.clientY };
      }
    });

    this.canvas.addEventListener('pointerup', () => {
      pointerDownPos = null;
    });

    this.canvas.addEventListener('click', (e) => {
      if (didDragOrbit) {
        didDragOrbit = false;
        return;
      }
      SoundEngine.init();
      if (this.dialogueOpen || !this.scene) return;
      const worldPt = this.scene.screenToWorld(e.clientX, e.clientY);
      const clickedObj = this.interaction.findClickedObject(worldPt.x, worldPt.y);
      if (clickedObj && this.interaction.nearest?.id === clickedObj.id) {
        this._interactWith(clickedObj);
        return;
      }
      if (clickedObj) {
        this.movement.setClickTarget(clickedObj.zone.x, clickedObj.zone.y);
      } else {
        this.movement.setClickTarget(worldPt.x, worldPt.y);
      }
    });

    this.promptPill.addEventListener('click', () => {
      if (this.interaction.nearest) {
        this._interactWith(this.interaction.nearest);
      }
    });

    const roomMuteBtn = document.getElementById('room-mute-btn');
    roomMuteBtn.addEventListener('click', () => {
      this.onToggleMute();
      roomMuteBtn.textContent = this.state.muted ? '🔇' : '🔊';
      roomMuteBtn.setAttribute('aria-pressed', this.state.muted ? 'true' : 'false');
    });

    const menuBtn = document.getElementById('room-menu-btn');
    if (menuBtn && this.onReturnToMenu) {
      menuBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.unmount();
        this.onReturnToMenu();
      });
    }

    const backPcBtn = document.getElementById('room-back-pc-btn');
    if (backPcBtn) {
      backPcBtn.addEventListener('click', () => {
        SoundEngine.playClick();
        this.unmount();
        this.onOpenDesktopDirect();
      });
    }

    // Touch D-Pad
    document.querySelectorAll('.touch-btn[data-dir]').forEach((btn) => {
      const dir = btn.dataset.dir;
      const on = (e) => {
        e.preventDefault();
        SoundEngine.init();
        this.movement.setPadDirection(dir, true);
      };
      const off = (e) => {
        e.preventDefault();
        this.movement.setPadDirection(dir, false);
      };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
    });

    const touchE = document.getElementById('touch-interact');
    if (touchE) {
      touchE.addEventListener('click', () => {
        if (this.interaction.nearest) this._interactWith(this.interaction.nearest);
      });
    }

    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _savePosition() {
    this.state.playerPos = {
      x: Math.round(this.player.x),
      y: Math.round(this.player.y),
      facing: this.player.facing
    };
    this.onSave();
  }

  unmount() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.scene?.dispose?.();
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this._savePosition();
  }

  setPhotoBlinked(val) {
    this.photoBlinked = val;
  }

  setChairDisplaced(val) {
    this.collision.setChairDisplaced(val);
  }

  _handleKeyDown(e) {
    SoundEngine.init();
    if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
      if (this.dialogueOpen) {
        this._closeDialogue();
        return;
      }
      if (this.interaction.nearest) {
        e.preventDefault();
        this._interactWith(this.interaction.nearest);
      }
      return;
    }
    if (e.key === 'Escape' && this.dialogueOpen) {
      this._closeDialogue();
      return;
    }
    this.movement.onKeyDown(e.key);
  }

  _handleKeyUp(e) {
    this.movement.onKeyUp(e.key);
  }

  _showDialogue({ speaker, text, actions = [] }) {
    this.dialogueOpen = true;
    this.movement.setEnabled(false);
    this.dlgSpeakerEl.textContent = speaker;
    this.dlgTextEl.textContent = text;
    this.dlgActionsEl.innerHTML = '';

    if (actions.length) {
      for (const act of actions) {
        const b = document.createElement('button');
        b.className = `retro-btn ${act.primary ? 'primary' : ''}`;
        b.textContent = act.label;
        b.addEventListener('click', () => {
          SoundEngine.playClick();
          this._closeDialogue();
          act.onClick();
        });
        this.dlgActionsEl.appendChild(b);
      }
    } else {
      const ok = document.createElement('button');
      ok.className = 'retro-btn primary';
      ok.textContent = 'Continue [E]';
      ok.addEventListener('click', () => {
        SoundEngine.playClick();
        this._closeDialogue();
      });
      this.dlgActionsEl.appendChild(ok);
    }

    this.dialogueEl.classList.add('visible');
  }

  _closeDialogue() {
    this.dialogueOpen = false;
    this.dialogueEl.classList.remove('visible');
    this.movement.setEnabled(true);
  }

  _interactWith(obj) {
    SoundEngine.playClick();

    if (!this.state.roomExplored) {
      this.state.roomExplored = true;
    }

    if (obj.id === 'study_table') {
      if (this.state.booted) {
        this._showDialogue({
          speaker: 'Study Table',
          text: 'The old CRT screen is still glowing softly on the desk.',
          actions: [
            { label: 'Step Back', primary: false, onClick: () => {} },
            {
              label: 'Use Computer',
              primary: true,
              onClick: () => {
                this.unmount();
                this.onOpenDesktopDirect();
              }
            }
          ]
        });
        return;
      }

      const startPowerOn = () => {
        this.commandManager.completeCommand('cmd_turn_on_computer');
        this.movement.setEnabled(false);
        this.player.facing = 'up';
        SoundEngine.init();

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          this.scene?.setPowerPhase?.('warming');
          SoundEngine.playClick();
          SoundEngine.playIntroBoot();
          window.setTimeout(() => {
            this.unmount();
            this.onTriggerComputerPower();
          }, 90);
          return;
        }

        // Anticipation wind-up before reaching for the power switch
        this.scene?.setPowerPhase?.('windup');
        window.setTimeout(() => {
          this.scene?.setPowerPhase?.('reach');
          SoundEngine.playClick();
          window.setTimeout(() => {
            this.scene?.setPowerPhase?.('warming');
            SoundEngine.playIntroBoot();
            window.setTimeout(() => {
              if (this.scene?.triggerZoomToComputer) {
                this.scene.triggerZoomToComputer(() => {
                  this.unmount();
                  this.onTriggerComputerPower();
                });
              } else {
                this.unmount();
                this.onTriggerComputerPower();
              }
            }, 440);
          }, 310);
        }, 190);
      };

      if (!this.state.roomComputerInspected) {
        this.state.roomTableReached = true;
        this.state.roomComputerInspected = true;
        this.onSave();

        this._showDialogue({
          speaker: 'Dhruv',
          text: 'My old 2003 computer... buried under dust. Strange. The amber standby light is already warm.',
          actions: [
            { label: 'Keep Looking Around', primary: false, onClick: () => {} },
            { label: 'Press Power Button', primary: true, onClick: startPowerOn }
          ]
        });
        return;
      }

      // Already inspected -> prompt power button directly
      this._showDialogue({
        speaker: 'Old Computer',
        text: "That thing hasn't been turned on in years. The power switch sits right below the monitor.",
        actions: [
          { label: 'Wait', primary: false, onClick: () => {} },
          { label: 'Turn On Computer', primary: true, onClick: startPowerOn }
        ]
      });
      return;
    }

    // Any other room object -> contextual narrative
    const dlg = this.interaction.getObjectDialogue(obj, this.state.stage, this.photoBlinked);
    this._showDialogue(dlg);
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    const delta = this.movement.computeDelta(this.player, dt);
    this.player.speedRatio = delta.speedRatio ?? (delta.moving ? 1 : 0);
    if (delta.moving) {
      const res = this.collision.resolveMove(this.player.x, this.player.y, delta.dx, delta.dy);
      this.player.x = res.x;
      this.player.y = res.y;
      this.player.facing = delta.facing;
      this.player.moving = res.moved;
      this.player.stepPhase += dt * 11 * Math.max(0.3, this.player.speedRatio);
      if (res.moved) {
        this.distanceWalked += Math.hypot(delta.dx, delta.dy);
      } else {
        this.movement.clearClickTarget();
      }
    } else {
      this.player.moving = false;
    }

    // Checkpoint position periodically while moving and immediately when stopping
    if (this.player.moving && now - this.lastPosSaveAt > 900) {
      this.lastPosSaveAt = now;
      this._savePosition();
    } else if (this.wasMoving && !this.player.moving) {
      this._savePosition();
    }
    this.wasMoving = this.player.moving;

    const nearest = this.interaction.update(this.player);

    if (
      nearest?.id === 'study_table' &&
      !this.state.roomTableReached
    ) {
      this.state.roomTableReached = true;
      this.onSave();
    }

    // Prompt pill visibility
    if (nearest && !this.dialogueOpen) {
      let label = `[E] Inspect ${nearest.label}`;
      if (nearest.id === 'study_table') {
        if (this.state.booted) label = '[E] Sit at Computer';
        else if (this.state.roomComputerInspected) label = `[E] ${nearest.promptPower}`;
        else label = `[E] ${nearest.promptNormal}`;
      }
      this.promptPill.textContent = label;
      this.promptPill.classList.add('visible');
    } else {
      this.promptPill.classList.remove('visible');
    }

    const highlightPC = this.state.roomTableReached || nearest?.id === 'study_table';
    this.scene.render({
      player: this.player,
      nearestObj: nearest,
      stage: this.state.stage,
      highlightComputer: highlightPC,
      computerOn: this.state.booted,
      photoBlink: this.photoBlinked,
      chairDisplaced: Boolean(this.state.chairDisplaced),
      timeSec: now / 1000
    });

    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }
}
