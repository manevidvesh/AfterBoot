# AFTERBOOT — The Things We Left Behind

An interactive 404-first psychological mystery built for **Hack404**.

> *The 404 is the mystery. The computer is the tool. Tara is the reason to remember it.*

---

## Experience Overview

When a visitor hits any nonexistent URL, they arrive at a restrained `404 — PAGE NOT FOUND` screen showing the missing path and an option to investigate an old late-1990s personal computer still running behind it:

1. **404 Discovery:** The visitor inspects the missing route and boots into a 4:3 CRT monitor running a Win95/98-era desktop (`NetBrowse 4.0`, `My Computer`, `Recycle Bin`, `Notepad`, `Start` menu, taskbar, and draggable/minimizable/maximizable windows).
2. **The 3-Clue 404 Puzzle:**
   - **Browser History (`NetBrowse 4.0`):** Reveals the truncated route prefix `/archive/1999/???`.
   - **Recycle Bin:** Restoring `look-up.html` reveals the deleted page slug `look-up`.
   - **Notepad (`note_to_self.txt`):** Explains how to combine the prefix and restored slug into `/archive/1999/look-up`.
3. **Recovery & Reveal:** Entering `/archive/1999/look-up` in `NetBrowse 4.0` recovers Tara's archived page—five curated conversation exchanges, one photograph (`last_photograph.bmp`), and one final voice transcript (`final_tape_04nov.wav`)—followed by the night-sky ending.

---

## Genuine HTTP 404 Routing

- `/` ([src/app/page.tsx](src/app/page.tsx)) serves `HTTP 200 OK`.
- Any unmatched top-level or nested route ([src/app/not-found.tsx](src/app/not-found.tsx)) returns a genuine `HTTP 404 Not Found` with no redirects (`skipTrailingSlashRedirect: true` in [next.config.ts](next.config.ts)) and no HTTP 200 SPA fallback.
- A persistent top bar always displays `404 — PAGE NOT FOUND`, the requested path, `SOUND: MUTED / ON`, `MOTION: FULL / REDUCED`, and a `HOME` link to `/`.

---

## Local Setup & Verification

```bash
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

Run Playwright E2E tests:
```bash
npx.cmd playwright test
```

Verify genuine HTTP 404 headers:
```bash
curl.exe -i http://localhost:3000/something-that-does-not-exist
curl.exe -i http://localhost:3000/random/deep/missing/page
```

---

## Credits & AI Disclosure

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Playwright, Web Audio API, HTML5 `<canvas>`.
- **Fonts:** `IBM Plex Mono` and `VT323` via `next/font/google`.
- **AI Disclosure:** Built with assistance from an AI coding assistant for architecture, TypeScript/React/Canvas implementation, CSS styling, fictional dialogue authoring, and Playwright tests. All dialogue is statically pre-authored; no external LLM APIs are used at runtime.
