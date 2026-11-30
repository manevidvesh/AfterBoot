# AfterBoot (`AfterBootOS` — The Tara & Dhruv Project)

A bittersweet, 404-first interactive mystery and retro early-2000s desktop narrative game built in the **"Old Computer"** aesthetic.

- **Live Site (`/`, HTTP `200 OK`)**: https://after-boot.vercel.app/
- **Sample Broken Route (`/deep/lost/page`, HTTP `404 Not Found`)**: https://after-boot.vercel.app/deep/lost/page

---

## How It Handles HTTP 404

- `/` introduces **The Old Computer** with story context and entry links to missing sectors.
- Any nonexistent shallow (`/ghost`, `/missing-sector-04`) or nested (`/deep/lost/page`, `/archive/2004/lost-memory`) route returns an **actual HTTP `404 Not Found`** response (never a 200 SPA fallback or redirect) displaying clear `404 — Page Not Found` copy, an immediate **`HOME (/)`** escape route, a muted-by-default audio toggle, and the `[ ENTER THE ROOM ]` launch button.

Verify locally or on production:
```bash
curl -I https://after-boot.vercel.app/deep/lost/page
```

---

## How to Run Locally

No Node.js or build step is required. Python 3 serves the project with true HTTP `404` status codes for all missing paths.

### Option 1: Windows Launcher
Double-click `start_game.bat` to launch `server.py` on `http://127.0.0.1:4173` and open your browser.

### Option 2: Command Line
```bash
python server.py 4173
```
Then visit `http://127.0.0.1:4173` (or test a missing route like `http://127.0.0.1:4173/deep/lost/page`).  
*(Set `HOST=0.0.0.0` if binding inside a cloud container.)*

---

## Gameplay & Features

1. **3D Bedroom Exploration (`Three.js`)**:
   - **Desktop**: `WASD` / Arrow Keys or click to walk, drag to look around, and press `E` / `Space` (or click prompts) to inspect the computer, window, chair, notes, photographs, yellow umbrella, and keepsakes.
   - **Mobile / Touch**: On-screen D-pad + `E` button, or tap directly on the floor and objects.
2. **Guided Mystery & Hint System**:
   - Follow `OBJECTIVE 01` → `OBJECTIVE 12` from Dhruv's old computer through archived letters, notes, puzzles, and `THE_LAST_MEMORY`. Every hint stays tucked behind an optional hint toggle button.
3. **AfterBootOS Desktop, Classic Games & Subtleties**:
   - Includes `minesweeper.exe`, `snake.exe`, and `brick_breaker.exe`, an offline archived chat search (`AfterBoot Chat`), evolving sunset-to-night wallpaper, deterministic system anomalies, `SYSTEM.LOG`, an idle photo screensaver, a safe CRT shutdown sequence, and movie-style end credits under the stars.

---

## AI & External Asset Disclosures

- **AI Development Tools Used**: Built with **Google Antigravity** (AI coding assistant used for architecture, Three.js scene wiring, CSS/responsive fixes, gameplay scripting, and debugging).
- **No Live Runtime AI Calls**: All in-game chat matching (`src/engines/ChatEngine.js`), commands (`src/engines/CommandManager.js`), puzzles, and weirdness events run 100% locally using deterministic JavaScript logic and `localStorage`.
- **Open-Source Libraries**:
  - **Three.js `v0.170.0`** (MIT License) loaded via `https://esm.sh/three@0.170.0` in `src/components/RoomScene3D.js` (with procedural 2D canvas fallback in `src/components/RoomScene.js`).
- **Visual & Audio Assets**:
  - All desktop wallpapers, photographs, UI sprites, icons, and starry sky scenes are procedurally generated via HTML5 `<canvas>` and inline SVG.
  - System chimes, UI clicks, CRT hum, rain ambience, and voice-note synth effects are generated locally via the Web Audio API (`src/engines/SoundEngine.js`).
  - `assets/audio/paper_lanterns.ogg`: Erik Satie — *Gymnopédie No. 1 (Lent et douloureux)*, Public Domain recording performed by Robin Alciatore (via Wikimedia Commons).
  - `assets/audio/paper_lanterns_alt.ogg`: Erik Satie — *Gnossienne No. 1*, Public Domain recording performed by La Pianista (via Wikimedia Commons).
  - `assets/audio/rain_on_tin_roof.mp3`, `assets/audio/observatory_bside.mp3`, and `assets/audio/ending_star.m4a`: Free-to-use instrumental tracks provided by the team and mapped via `AUDIO_ASSET_PATHS` in `src/engines/SoundEngine.js`.
