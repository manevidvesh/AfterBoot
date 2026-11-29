# AFTERBOOT — The Things We Left Behind (`KeepsakeOS`)

A nostalgic psychological mystery built for **Hack404**, combining a genuine HTTP 404 entry flow, a 3D bedroom exploration scene (with 2D canvas fallback), and an October 2004 desktop operating system (`KeepsakeOS v2.04`) holding the archived memories of **Dhruv** and **Tara**.

## How to Run

No Node.js build step is required.

### Option 1: Double-click on Windows
Run `start_game.bat` — it launches `server.py` on `http://127.0.0.1:4173` (with genuine HTTP 404 routing) and opens the experience in your browser.

### Option 2: Command line
```bash
python server.py 4173
```
Then visit `http://127.0.0.1:4173/` (Home / Entry Gate) or any missing path such as `http://127.0.0.1:4173/missing-sector-04` (genuine HTTP 404).

## Gameplay & Narrative Structure

1. **HTTP `/` & `404` Entry**:
   - `/` returns HTTP `200` with the entry gate (`Ready to be Dhruv?`).
   - Any unmatched top-level or nested route returns genuine HTTP `404` rendered via `404.html`, allowing players to investigate the missing memory sector inside Dhruv's old computer and always offering a persistent `HOME (/)` return link.
2. **3D Bedroom Exploration & Boot Sequence**:
   - Walk around Dhruv's rainy bedroom (`WASD` / Arrow keys / click-to-move, drag to look, `[E]` to interact) and power on the dusty beige CRT computer (`COMMAND 01` → `COMMAND 04`).
   - A `KEEPSAKE BIOS v2.04` boot sequence flickers briefly with a ghostly `404 ERROR` warning before loading Dhruv's October 14, 2004 desktop.
3. **Three Streamlined Puzzles (`COMMAND 05` → `COMMAND 14`)**:
   - **Puzzle 1 — Unlock `TARA` (`1408`)**: Clues in `dhruv_notes.txt`, `NOTHING/small_clue.txt`, and `Recycle Bin/unsent_apology.txt`.
   - **Explore Memories**: Warm notes (`tara_chai_rules.txt`, `rules_for_dhruv.txt`, `ticket_stub_back.txt`), curated `Photo Album`, and deterministic `Keepsake Chat` archives.
   - **Puzzle 2 — Restore Track 04 (`Paper Lanterns`)**: Unlock `05_observatory_hill_wind.wav` and reveal `FORGOTTEN`.
   - **Puzzle 3 — Recover Forgotten Memory**: Arrange the four autumn voice fragments alongside the Observatory Hill memory inside `FORGOTTEN` to unlock `THE_LAST_MEMORY`.
4. **Revelation & Finale (`Look Up`)**:
   - Read `calendar_entries.txt`, `after_october_log.txt`, `memorial_notice.txt`, and `bench_final.pic`.
   - Listen to `TARA_LAST_RECORDING.wav`, then click `Shut Down Computer` to collapse the CRT, walk to the bedroom window in 3D, watch the clouds clear over Vega while `"Hey, Dhruv. Look up. :)"` / `"No worries."` appear, and reach the final `AFTERBOOT` end card.

## Custom 404 Route Compliance

- `server.py` serves existing files with MIME types and returns an actual **HTTP `404 Not Found`** status with `404.html` for nonexistent top-level (`/missing`) and nested (`/a/b/c`) routes.

## AI, Audio & Accessibility Disclosures

- **Deterministic Archives (No Dynamic Tara Replies)**: `ChatEngine.js` scores player search terms locally against authored `CHAT_ARCHIVES` exchanges and never generates new dialogue from Tara.
- **Audio Muted by Default**: Sound starts muted (`muted: true`) with accessible taskbar/room toggles; original Web Audio synthesis (`SoundEngine.js`) pairs with `assets/audio/ending_star.m4a` for the window/starlight finale.
- **Accessibility & Reduced Motion**: Keyboard controls, skip actions on the final sequences, and `prefers-reduced-motion: reduce` support are included.
