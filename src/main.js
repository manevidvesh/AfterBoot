// ============================================================================
// Main Application Orchestrator: The Tara & Dhruv Project (AfterBootOS)
// ============================================================================

import { SaveSystem } from './engines/SaveSystem.js';
import { SoundEngine } from './engines/SoundEngine.js';
import { StoryEngine } from './engines/StoryEngine.js';
import { buildFileSystemTree } from './engines/FileSystem.js';
import { ChatEngine } from './engines/ChatEngine.js';
import { WeirdnessEngine } from './engines/WeirdnessEngine.js';
import { CommandManager } from './engines/CommandManager.js';
import { EnvironmentEvents } from './engines/EnvironmentEvents.js';
import { GlitchEngine } from './engines/GlitchEngine.js';

import { mountMainMenu } from './components/MainMenu.js';
import { mountIntroScreen } from './components/IntroScreen.js';
import { PlayerController } from './components/PlayerController.js';
import { mountComputerTransition } from './components/ComputerTransition.js';
import { Desktop } from './components/Desktop.js';
import { WindowManager } from './components/WindowManager.js';
import { Taskbar } from './components/Taskbar.js';
import { Notifications } from './components/Notifications.js';
import { renderFileExplorer } from './components/FileExplorer.js';
import { renderTextViewer } from './components/TextViewer.js';
import { renderChatApp } from './components/ChatApp.js';
import { renderMusicPlayer } from './components/MusicPlayer.js';
import { renderPhotoViewer } from './components/PhotoViewer.js';
import {
  renderMemoryTimeline,
  renderFinalPhrasePuzzle,
  renderSettingsWindow
} from './components/SystemTools.js';
import {
  renderMinesweeper,
  renderSnakeGame,
  renderBrickBreaker
} from './components/ClassicGames.js';
import {
  mountLastRecording,
  mountNightSkyScene
} from './components/EndingSequence.js';

const rootEl = document.getElementById('app-root');
const commandHudRoot = document.getElementById('command-hud-root');
const glitchOverlay = document.getElementById('glitch-overlay');

let state = SaveSystem.load();
SoundEngine.setVolume(state.volume);
SoundEngine.setMuted(state.muted);
document.body.setAttribute('data-stage', String(state.stage));

const chatEngine = new ChatEngine();
let weirdFlags = {
  phantomFolderVisible: false,
  briefLastRecording: false
};
let chatBannerOverride = null;
let musicBackwardsHook = null;
let photoBlinkHook = null;

let desktop = null;
let winMgr = null;
let taskbar = null;
let notifications = null;
let storyEngine = null;
let weirdnessEngine = null;
let playerController = null;
let envEvents = null;

function persist() {
  SaveSystem.save(state);
}

const commandManager = new CommandManager(commandHudRoot, state, persist);
const glitchEngine = new GlitchEngine();
glitchEngine.setIntensityForStage(state.stage);
glitchEngine.startAmbient();

function getTree() {
  return buildFileSystemTree(state, weirdFlags);
}

function flashGlitch(kind = 'glitch-tear', ms = 240) {
  glitchOverlay.className = kind;
  window.setTimeout(() => {
    glitchOverlay.className = '';
  }, ms);
}

function openDocumentWindow(docId, fileNameOverride) {
  storyEngine.markViewedMemory(`doc_${docId}`);
  commandManager.syncWithStoryState();
  winMgr.openWindow({
    id: `doc_${docId}`,
    title: `📝 ${fileNameOverride || docId}`,
    width: 480,
    height: 360,
    render: (body, winApi) => renderTextViewer(body, winApi, { docId, fileNameOverride })
  });
}

function notifyFsChanged() {
  window.dispatchEvent(new CustomEvent('afterboot:fs-changed'));
}

function openExplorerWindow(folderId = 'desktop') {
  const tree = getTree();
  const node = tree[folderId];
  if (folderId === 'our_songs') state.musicPlayedOnce = true;
  if (folderId === 'forgotten') state.forgottenOpened = true;
  if (folderId === 'last_memory') state.lastMemoryOpened = true;
  if (node) storyEngine.onOpenedFolder(folderId);
  commandManager.syncWithStoryState();

  winMgr.openWindow({
    id: `exp_${folderId}`,
    title: `📁 ${node ? node.name : 'Explorer'}`,
    width: 500,
    height: 360,
    render: (body, winApi) =>
      renderFileExplorer(body, winApi, {
        initialFolderId: folderId,
        getTree,
        getState: () => state,
        onOpenNode: (item, isLeaf) => {
          if (!isLeaf) {
            if (item.id === 'our_songs') state.musicPlayedOnce = true;
            if (item.id === 'forgotten') state.forgottenOpened = true;
            if (item.id === 'last_memory') state.lastMemoryOpened = true;
            storyEngine.onOpenedFolder(item.id);
            commandManager.syncWithStoryState();
            return;
          }
          activateNode(item);
        },
        onSolvedPassword: () => {
          storyEngine.onPuzzleSolved('tara_password');
          commandManager.syncWithStoryState();
          desktop.render();
          notifyFsChanged();
          winMgr.rerenderWindow('app_chat');
          persist();
        }
      })
  });
}

function openChatWindow() {
  winMgr.openWindow({
    id: 'app_chat',
    title: '💬 AfterBoot Chat',
    width: 520,
    height: 440,
    render: (body, winApi) =>
      renderChatApp(body, winApi, {
        chatEngine,
        getState: () => state,
        anomalyBannerText: chatBannerOverride,
        onChatUpdated: () => {
          commandManager.syncWithStoryState();
          persist();
        }
      })
  });
}

function openMusicWindow(initialTrackId = null) {
  state.musicPlayedOnce = true;
  commandManager.syncWithStoryState();
  winMgr.openWindow({
    id: 'app_music',
    title: '🎵 OUR_SONGS — Tape Deck',
    width: 490,
    height: 430,
    render: (body, winApi) =>
      renderMusicPlayer(body, winApi, {
        initialTrackId,
        getState: () => state,
        onWeirdBackwardsRef: (fn) => {
          musicBackwardsHook = fn;
        },
        onSolvedSongId: () => {
          storyEngine.onPuzzleSolved('song_id');
          commandManager.syncWithStoryState();
          desktop.render();
          persist();
        }
      })
  });
}

function openPhotoWindow(initialPhotoId = 'yellow_umbrella', openPuzzle = false) {
  winMgr.openWindow({
    id: 'app_photos',
    title: '🖼 Photo Album',
    width: 470,
    height: 430,
    render: (body, winApi) =>
      renderPhotoViewer(body, winApi, {
        initialPhotoId,
        openPuzzle,
        getState: () => state,
        onRegisterBlink: (fn) => {
          photoBlinkHook = fn;
        },
        onViewedPhoto: (memId) => {
          storyEngine.markViewedMemory(memId);
          commandManager.syncWithStoryState();
          persist();
        },
        onSolvedPhotoPuzzle: () => {
          storyEngine.onPuzzleSolved('photo_reconstruct');
          commandManager.syncWithStoryState();
          desktop.render();
          notifyFsChanged();
          persist();
        }
      })
  });
}

function openTimelineWindow() {
  winMgr.openWindow({
    id: 'app_timeline',
    title: '❓ Memory Progress & Clues',
    width: 450,
    height: 350,
    render: (body, winApi) => renderMemoryTimeline(body, winApi, { getState: () => state })
  });
}

function openFinalPhraseWindow() {
  winMgr.openWindow({
    id: 'puz_final_phrase',
    title: '🔑 unlock_last_memory.key',
    width: 440,
    height: 270,
    render: (body, winApi) =>
      renderFinalPhrasePuzzle(body, winApi, {
        getState: () => state,
        onSolvedPhrase: () => {
          storyEngine.onPuzzleSolved('final_phrase');
          commandManager.syncWithStoryState();
          desktop.render();
          notifyFsChanged();
          persist();
        }
      })
  });
}

function openSettingsWindow() {
  winMgr.openWindow({
    id: 'app_settings',
    title: '⚙ System & Save Settings',
    width: 420,
    height: 300,
    render: (body, winApi) =>
      renderSettingsWindow(body, winApi, {
        getState: () => state,
        onVolumeChange: (v) => {
          state.volume = v;
          SoundEngine.setVolume(v);
          taskbar.render();
          persist();
        },
        onToggleMute: () => {
          state.muted = !state.muted;
          SoundEngine.setMuted(state.muted);
          taskbar.render();
          persist();
        },
        onResetGame: () => {
          resetEntireGame();
        }
      })
  });
}

function openGameWindow(gameId) {
  const configs = {
    minesweeper: {
      id: 'game_minesweeper',
      title: '💣 Minesweeper',
      width: 340,
      height: 410,
      render: (body, winApi) => renderMinesweeper(body, winApi)
    },
    snake: {
      id: 'game_snake',
      title: '🐍 Snake.exe',
      width: 380,
      height: 460,
      render: (body, winApi) => renderSnakeGame(body, winApi)
    },
    breakout: {
      id: 'game_breakout',
      title: '🧱 Brick Breaker',
      width: 390,
      height: 395,
      render: (body, winApi) => renderBrickBreaker(body, winApi)
    }
  };
  const cfg = configs[gameId];
  if (cfg) winMgr.openWindow(cfg);
}

function stopActiveLoops() {
  if (weirdnessEngine) weirdnessEngine.stop();
  if (envEvents) envEvents.stop();
  if (playerController) {
    playerController.unmount();
    playerController = null;
  }
  SoundEngine.stopTrackLoop();
  SoundEngine.stopAmbient();
}

function resetEntireGame() {
  stopActiveLoops();
  state = SaveSystem.resetForNewGame(state);
  state.introCompleted = true;
  commandManager.state = state;
  commandManager.welcomeActive = false;
  commandManager.glitchOverrideText = null;
  commandManager.hide();
  weirdFlags = { phantomFolderVisible: false, briefLastRecording: false };
  chatBannerOverride = null;
  document.body.setAttribute('data-stage', '1');
  persist();
  mountRoomEnvironment();
}

function returnToMainMenu() {
  persist();
  stopActiveLoops();
  commandManager.hide();
  showMainMenu();
}

function launchLastRecordingStage7() {
  stopActiveLoops();
  glitchEngine.setIntensity(0);
  commandManager.completeCommand('cmd_listen_final');
  commandManager.hide();
  state.stage = 7;
  document.body.setAttribute('data-stage', '7');
  persist();

  mountLastRecording(rootEl, {
    onBackToDesktop: () => {
      if (state.stage >= 7) state.stage = 6;
      document.body.setAttribute('data-stage', String(state.stage));
      glitchEngine.setIntensityForStage(state.stage);
      persist();
      mountDesktopEnvironment();
    },
    onExploreRoom: () => {
      state.stage = 6;
      document.body.setAttribute('data-stage', '6');
      glitchEngine.setIntensityForStage(6);
      persist();
      mountRoomEnvironment();
    },
    onShutdownToEnding: () => {
      state.endingReached = true;
      state.stage = 8;
      document.body.setAttribute('data-stage', '8');
      glitchEngine.setIntensity(0);
      persist();
    }
  });
}

function activateNode(node) {
  if (!node) return;
  if (node.kind === 'folder') {
    if (node.phantom) {
      weirdFlags.phantomFolderVisible = false;
      desktop.render();
      notifications.push({
        title: 'Folder Missing',
        message: 'REMEMBER_ME disappeared the moment you opened it.',
        weird: true
      });
      return;
    }
    openExplorerWindow(node.id);
  } else if (node.kind === 'doc') {
    openDocumentWindow(node.docId, node.name);
  } else if (node.kind === 'photo') {
    openPhotoWindow(node.photoId, false);
  } else if (node.kind === 'audio') {
    openMusicWindow(node.trackId, false);
  } else if (node.kind === 'ghost_audio') {
    notifications.push({
      title: 'File Not Ready',
      message: 'TARA_LAST_RECORDING.wav is waiting until you remember everything first.',
      weird: true
    });
  } else if (node.kind === 'puzzle_photo') {
    openPhotoWindow('observatory_night', true);
  } else if (node.kind === 'puzzle_phrase') {
    openFinalPhraseWindow();
  } else if (node.kind === 'game') {
    openGameWindow(node.gameId);
  } else if (node.kind === 'final_recording') {
    launchLastRecordingStage7();
  } else if (node.kind === 'app') {
    if (node.appId === 'chat') openChatWindow();
    if (node.appId === 'music') openMusicWindow();
    if (node.appId === 'photos') openPhotoWindow();
    if (node.appId === 'timeline') openTimelineWindow();
  }
}

function handleWeirdnessEvent(ev) {
  if (state.stage >= 7) return;

  switch (ev.type) {
    case 'toast':
      notifications.push({ title: ev.title, message: ev.message, weird: true });
      break;
    case 'repeat_toast':
      [0, 1400, 2800].forEach((d) => {
        window.setTimeout(() => {
          if (state.stage < 7) {
            notifications.push({ title: ev.title, message: ev.message, weird: true, duration: 3000 });
          }
        }, d);
      });
      break;
    case 'clock_glitch':
      taskbar.flashClock(ev.glitchTexts[Math.floor(Math.random() * ev.glitchTexts.length)], 1600);
      break;
    case 'wallpaper_blink':
      desktop.flashWallpaper(240);
      break;
    case 'ghost_cursor':
      desktop.nudgeGhostCursor();
      break;
    case 'phantom_folder':
      weirdFlags.phantomFolderVisible = true;
      desktop.render();
      window.setTimeout(() => {
        weirdFlags.phantomFolderVisible = false;
        if (desktop) desktop.render();
      }, 4500);
      break;
    case 'brief_last_recording':
      weirdFlags.briefLastRecording = true;
      notifyFsChanged();
      window.setTimeout(() => {
        weirdFlags.briefLastRecording = false;
        notifyFsChanged();
      }, 3600);
      break;
    case 'chat_banner_flash':
      chatBannerOverride = ev.message;
      winMgr.rerenderWindow('app_chat');
      window.setTimeout(() => {
        chatBannerOverride = null;
        winMgr.rerenderWindow('app_chat');
      }, 3600);
      break;
    case 'rename_grocery':
      state.renamedGroceryFile = true;
      notifyFsChanged();
      persist();
      break;
    case 'backwards_progress':
      if (musicBackwardsHook) musicBackwardsHook();
      break;
    case 'photo_blink':
      if (photoBlinkHook) photoBlinkHook();
      break;
    case 'self_open_photo':
      notifications.push({
        title: 'Photo Album',
        message: 'Look at this one again.',
        weird: true
      });
      openPhotoWindow('bench_at_dusk', false);
      break;
    case 'shuffle_icons':
      state.iconsShuffled = true;
      desktop.render();
      persist();
      break;
    case 'crt_tear':
      flashGlitch('glitch-tear', 240);
      glitchEngine.triggerMicroGlitch({ rgb: true, bands: true, staticBurst: true, tear: true, duration: 260 });
      winMgr.flickerActiveWindow();
      break;
    case 'ghost_whisper': {
      SoundEngine.playError();
      flashGlitch('glitch-tear', 300);
      const ov = document.createElement('div');
      ov.className = 'desktop-ghost-whisper';
      ov.textContent = ev.line || 'I NEVER LOGGED OUT.';
      document.body.appendChild(ov);
      window.setTimeout(() => ov.classList.add('is-visible'), 20);
      window.setTimeout(() => {
        ov.classList.remove('is-visible');
        window.setTimeout(() => ov.remove(), 450);
      }, 1150);
      break;
    }
  }
  persist();
}

function mountRoomEnvironment() {
  if (weirdnessEngine) weirdnessEngine.stop();
  SoundEngine.stopTrackLoop();
  state.inRoom = true;
  persist();

  playerController = new PlayerController(rootEl, {
    state,
    commandManager,
    onSave: persist,
    onToggleMute: () => {
      state.muted = !state.muted;
      SoundEngine.setMuted(state.muted);
      persist();
    },
    onReturnToMenu: returnToMainMenu,
    onTriggerComputerPower: () => {
      state.inRoom = false;
      playerController = null;
      mountComputerTransition(rootEl, {
        commandManager,
        onComplete: () => {
          state.booted = true;
          persist();
          mountDesktopEnvironment();
        }
      });
    },
    onOpenDesktopDirect: () => {
      state.inRoom = false;
      playerController = null;
      mountDesktopEnvironment();
    }
  });

  playerController.mount();

  if (!envEvents) {
    envEvents = new EnvironmentEvents(state, commandManager, {
      onPhotoBlink: (val) => playerController && playerController.setPhotoBlinked(val),
      onChairDisplaced: (val) => playerController && playerController.setChairDisplaced(val)
    });
    envEvents.start();
  }
}

function mountDesktopEnvironment() {
  state.inRoom = false;
  if (playerController) {
    playerController.unmount();
    playerController = null;
  }

  rootEl.innerHTML = `
    <div class="desktop-shell">
      <div class="desktop-workspace" id="desktop-workspace">
        <div class="windows-layer" id="windows-layer"></div>
      </div>
      <div id="taskbar-mount"></div>
      <div class="notifications-stack" id="notifications-stack"></div>
    </div>
  `;

  const workspaceEl = document.getElementById('desktop-workspace');
  const windowsLayerEl = document.getElementById('windows-layer');
  const taskbarMountEl = document.getElementById('taskbar-mount');
  const notifEl = document.getElementById('notifications-stack');

  notifications = new Notifications(notifEl);

  storyEngine = new StoryEngine(
    state,
    () => {
      SoundEngine.updateAmbient(state.stage);
      glitchEngine.setIntensityForStage(state.stage);
      if (desktop) desktop.render();
      if (taskbar) taskbar.render();
      commandManager.syncWithStoryState();
      persist();
    },
    (toast) => notifications.push(toast)
  );

  winMgr = new WindowManager(windowsLayerEl, () => {
    if (taskbar) taskbar.render();
  });

  desktop = new Desktop(workspaceEl, {
    getTree,
    getState: () => state,
    onIconActivate: (node) => activateNode(node)
  });

  // Put windowsLayer back inside workspace after desktop renders innerHTML
  workspaceEl.appendChild(windowsLayerEl);

  taskbar = new Taskbar(taskbarMountEl, {
    getState: () => state,
    getWindows: () => winMgr.getList(),
    getActiveWindowId: () => winMgr.activeId,
    onTaskClick: (wid) => {
      const w = winMgr.windows.get(wid);
      if (!w) return;
      if (w.minimized) {
        winMgr.toggleMinimize(wid);
      } else if (winMgr.activeId === wid) {
        winMgr.toggleMinimize(wid);
      } else {
        winMgr.focusWindow(wid);
      }
    },
    onToggleMute: () => {
      state.muted = !state.muted;
      SoundEngine.setMuted(state.muted);
      taskbar.render();
      persist();
    },
    onVolumeChange: (v) => {
      state.volume = v;
      SoundEngine.setVolume(v);
      persist();
    },
    onMenuAction: (act) => {
      if (act === 'chat') openChatWindow();
      if (act === 'music') openMusicWindow();
      if (act === 'photos') openPhotoWindow();
      if (act === 'games') openExplorerWindow('games');
      if (act === 'explorer') openExplorerWindow('desktop');
      if (act === 'timeline') openTimelineWindow();
      if (act === 'room') mountRoomEnvironment();
      if (act === 'settings') openSettingsWindow();
      if (act === 'main_menu') returnToMainMenu();
    }
  });

  SoundEngine.updateAmbient(state.stage);
  commandManager.syncWithStoryState();

  weirdnessEngine = new WeirdnessEngine(state, {
    onExecute: handleWeirdnessEvent
  });
  weirdnessEngine.start();

  if (!envEvents) {
    envEvents = new EnvironmentEvents(state, commandManager, {
      onPhotoBlink: (val) => playerController && playerController.setPhotoBlinked(val),
      onChairDisplaced: (val) => playerController && playerController.setChairDisplaced(val)
    });
    envEvents.start();
  }

  // First login welcome weirdness
  if (state.stage === 1) {
    window.setTimeout(() => {
      notifications.push({
        title: 'AfterBootOS Login',
        message: 'Welcome back, Dhruv. Last session: 8,081 days ago.',
        weird: true
      });
    }, 1000);
  }
}

function launchIntroOpening() {
  commandManager.hide();
  mountIntroScreen(rootEl, {
    state,
    glitchEngine,
    onToggleMute: () => {
      state.muted = !state.muted;
      SoundEngine.setMuted(state.muted);
      persist();
    },
    onEnterRoom: () => {
      state.introCompleted = true;
      glitchEngine.setIntensityForStage(state.stage);
      persist();
      mountRoomEnvironment();
    }
  });
}

function resumeFromCheckpoint() {
  state = SaveSystem.load();
  commandManager.state = state;
  document.body.setAttribute('data-stage', String(state.stage));
  SoundEngine.setVolume(state.volume);
  SoundEngine.setMuted(state.muted);
  glitchEngine.setIntensityForStage(state.stage);

  if (state.stage === 8) {
    glitchEngine.setIntensity(0);
    commandManager.hide();
    mountNightSkyScene(rootEl, {
      onBackToDesktop: () => {
        state.stage = 6;
        document.body.setAttribute('data-stage', '6');
        glitchEngine.setIntensityForStage(6);
        persist();
        mountDesktopEnvironment();
      },
      onExploreRoom: () => {
        state.stage = 6;
        document.body.setAttribute('data-stage', '6');
        glitchEngine.setIntensityForStage(6);
        persist();
        mountRoomEnvironment();
      }
    });
  } else if (state.stage === 7) {
    launchLastRecordingStage7();
  } else if (!state.introCompleted) {
    launchIntroOpening();
  } else if (!state.booted || state.inRoom) {
    mountRoomEnvironment();
  } else {
    mountDesktopEnvironment();
  }
}

function showMainMenu() {
  state = SaveSystem.load();
  commandManager.state = state;
  const hasSave = SaveSystem.hasSavedGame();
  mountMainMenu(rootEl, {
    state,
    hasSave,
    glitchEngine,
    onToggleMute: () => {
      state.muted = !state.muted;
      SoundEngine.setMuted(state.muted);
      persist();
    },
    onContinue: resumeFromCheckpoint,
    onNewGame: resetEntireGame
  });
}

function startAppFlow() {
  showMainMenu();
}

startAppFlow();
