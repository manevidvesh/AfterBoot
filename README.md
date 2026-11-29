# The Tara & Dhruv Project (`AfterBoothOS`)

A story-driven 2.5D bedroom exploration mystery, nostalgic romance, and retro early-2000s desktop narrative game.

## How to Run

No Node.js or build step is required.

### Option 1: Double-click on Windows
Run `start_game.bat` — it launches `server.py` on `http://127.0.0.1:4173` (with custom HTTP 404 support) and opens the game in your browser.

### Option 2: Command line
```bash
python server.py 4173
```
Then visit `http://127.0.0.1:4173` in Chrome, Edge, or Firefox.

## Controls & Gameplay Flow

1. **2.5D Bedroom Exploration**:
   - **Desktop**: `WASD` or Arrow Keys to walk, or click anywhere on the floor to move. Press `E` / `Space` (or click the prompt) to interact with objects (bed, study table, computer, chair, window, bookshelf, framed photographs, cupboard, yellow umbrella, chipped chai mug, memory box).
   - **Mobile / Touch**: Use the on-screen D-pad + `E` button, or tap directly on the floor/objects.
2. **Directed Command System**:
   - Follow the persistent `OBJECTIVE 01` → `OBJECTIVE 12` prompt bar as it guides you from turning on Dhruv's old computer, unlocking nostalgic memories, reading letters & notes, and uncovering what happened inside `FORGOTTEN` and `THE_LAST_MEMORY`. Use the on-screen Hint buttons whenever you want a clue.
3. **AfterBoothOS Desktop, Games & Room Link**:
   - Use `✦ AfterBooth → Step Back Into Room` anytime from the Desktop to revisit Dhruv's bedroom, or open the `Games` folder for internet classics (`minesweeper.exe`, `snake.exe`, `brick_breaker.exe`).

## Custom 404 Route Compliance

- `server.py` serves existing files only and returns an actual **HTTP `404 Not Found`** response with the custom-styled `404.html` page for all nonexistent shallow (`/missing`) and nested (`/a/b/c`) routes.

## AI & External Asset Disclosures

- **No Live AI API Calls**: All archived chat matching (`ChatEngine.js`), commands (`CommandManager.js`), puzzles, and weirdness events run 100% locally using deterministic keyword/stem scoring and local state.
- **Visual Assets**: All 2.5D room art, retro photographs, desktop icons, and starry night sky visuals are procedurally rendered on HTML5 `<canvas>` and inline SVG. No external or copyrighted image assets are used.
- **Audio**: All chimes, ambient soundscapes, music loops, and voice-note tones are synthesized locally via Web Audio API (`SoundEngine.js`) with synchronized captions. Custom `.wav`/`.mp3` tracks can optionally be mapped via `AUDIO_ASSET_PATHS` in `src/engines/SoundEngine.js`.
