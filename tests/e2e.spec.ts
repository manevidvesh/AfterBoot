import { expect, test } from "@playwright/test";

test.describe("AFTERBOOT — Combined 404 + Friend Workflow Verification", () => {
  test("HTTP status & genuine 404 routing without redirects", async ({ request, page }) => {
    const homeRes = await request.get("/", { maxRedirects: 0 });
    expect(homeRes.status()).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain("404 — PAGE NOT FOUND");
    expect(homeHtml).toContain("HTTP 200 — ROOT");

    const topRes = await request.get("/something-that-does-not-exist", { maxRedirects: 0 });
    expect(topRes.status()).toBe(404);
    expect(topRes.headers()["location"]).toBeUndefined();

    const slashRes = await request.get("/something-that-does-not-exist/", { maxRedirects: 0 });
    expect(slashRes.status()).toBe(404);
    expect(slashRes.headers()["location"]).toBeUndefined();

    const nestedRes = await request.get("/random/deep/missing/page", { maxRedirects: 0 });
    expect(nestedRes.status()).toBe(404);
    expect(nestedRes.headers()["location"]).toBeUndefined();

    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    const navResponse = await page.goto("/random/deep/missing/page");
    expect(navResponse?.status()).toBe(404);
    await expect(page.getByTestId("entry-404")).toBeVisible();
    await expect(page.getByTestId("entry-404")).toContainText("/random/deep/missing/page");

    const muteBtn = page.getByTestId("mute-toggle");
    await expect(muteBtn).toHaveAttribute("aria-pressed", "false");
    await muteBtn.click();
    await expect(muteBtn).toHaveAttribute("aria-pressed", "true");
    await muteBtn.click();
    await expect(muteBtn).toHaveAttribute("aria-pressed", "false");

    await page.getByTestId("home-link").click();
    await expect(page).toHaveURL("http://127.0.0.1:3199/");
    await expect(page.getByText("HTTP 200 — ROOT")).toBeVisible();

    const runtimeErrors = consoleErrors.filter(
      (msg) => !msg.includes("status of 404 (Not Found)")
    );
    expect(runtimeErrors).toEqual([]);
  });

  test("Full combined workflow: 404 entry, TARA PIN, Chat, Song ID, FORGOTTEN 3 puzzles, 404 recovery & ending", async ({
    page,
  }) => {
    const runtimeErrors: string[] = [];
    page.on("pageerror", (err) => runtimeErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("status of 404")) {
        runtimeErrors.push(msg.text());
      }
    });

    await page.goto("/missing-archive-test");
    await page.getByTestId("investigate-btn").click();
    await expect(page.getByTestId("retro-desktop")).toBeVisible();

    // 1. Check NOTHING clue & unlock TARA folder with PIN 1408
    await page.getByTestId("desktop-explorer").click();
    await page.getByTestId("exp-nothing").click();
    await page.getByTestId("exp-small-clue").click();
    await expect(page.getByTestId("notepad-content")).toContainText("August 14th");

    await page.getByTestId("desktop-explorer").click();
    await page.getByRole("button", { name: "UP ONE LEVEL" }).click();
    await page.getByTestId("exp-tara").click();
    await page.getByTestId("tara-pin-input").fill("1408");
    await page.getByTestId("tara-pin-submit").click();
    await expect(page.getByTestId("exp-letters")).toBeVisible();

    // 2. Keepsake Chat deterministic retrieval
    await page.getByTestId("desktop-chat").click();
    await page.locator("#win95-chat-input").fill("I miss you.");
    await page.getByTestId("win95-chat-search").click();
    await expect(page.getByTestId("win95-chat-result")).toContainText("Annoying me at 10:42 PM");

    // 3. Identify corrupted track in Tape Deck -> unlocks FORGOTTEN
    await page.getByTestId("desktop-music").click();
    await page.getByRole("button", { name: /\?\?\? \(Identify Corrupted Track\)/i }).click();
    await page.locator("#song-id-input").fill("Paper Lanterns");
    await page.getByTestId("song-id-submit").click();
    await expect(page.getByTestId("desktop-forgotten")).toBeVisible();

    // 4a. Solve 3x3 Photo Tile Swap Puzzle
    await page.getByTestId("desktop-photos").click();
    await page.getByTestId("photo-puzzle-tab").click();
    const swaps: [number, number][] = [
      [0, 1],
      [1, 5],
      [3, 5],
      [5, 8],
      [6, 8],
      [7, 8],
    ];
    for (const [a, b] of swaps) {
      await page.getByTestId(`photo-tile-${a}`).click();
      await page.getByTestId(`photo-tile-${b}`).click();
    }
    await expect(page.getByTestId("photo-puzzle-solved")).toBeVisible();

    // 4b. Solve 4-Fragment Audio Order Puzzle
    await page.getByTestId("desktop-music").click();
    await page.getByTestId("tape-fragments-tab").click();
    await page.getByTestId("frag-up-1").click();
    await page.getByTestId("frag-up-3").click();
    await page.getByTestId("frag-up-2").click();
    await page.getByTestId("verify-fragments-btn").click();
    await expect(page.getByTestId("verify-fragments-btn")).toContainText("Tape Repaired");

    // 4c. Solve Encrypted Journal Keyword ("astronomer")
    await page.getByTestId("desktop-forgotten").click();
    await page.getByTestId("forgotten-key-btn").click();
    await page.getByTestId("phrase-input").fill("astronomer");
    await page.getByTestId("phrase-submit").click();
    await expect(page.getByTestId("window-forgotten_key")).toContainText("Journal unlocked");

    // 5. 404 Browser History + Recycle Bin restore + Reconstruct /archive/1999/look-up
    await page.getByTestId("desktop-recycle").click();
    await page.getByTestId("restore-file-btn").click();
    await expect(page.getByTestId("recycle-restored-msg")).toContainText("C:\\ARCHIVE\\1999\\");

    await page.getByTestId("desktop-browser").click();
    await page.getByTestId("browser-history-btn").click();
    await expect(page.getByTestId("browser-history-list")).toContainText("ARCHIVE / 1999 / [PAGE MISSING]");

    const addrInput = page.locator("#browser-address-input");
    await addrInput.fill("/archive/1999/wrong");
    await page.getByRole("button", { name: "GO", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText("1999 archive folder exists");
    await page.getByRole("button", { name: "OK", exact: true }).click();

    await addrInput.fill("/archive/1999/look-up");
    await page.getByRole("button", { name: "GO", exact: true }).click();
    await expect(page.getByTestId("tara-reveal-content")).toBeVisible({ timeout: 4000 });
    await expect(page.getByTestId("tara-reveal-content")).toContainText("TARA HAS SIGNED OFF");

    await page.getByRole("button", { name: /PLAY \/ READ TAPE/i }).click();
    await page.getByTestId("step-outside-btn").click();
    await page.getByTestId("skip-cutscene").click();

    await expect(page.getByTestId("end-card")).toBeVisible();
    await expect(page.getByTestId("end-card")).toContainText("SOME MEMORIES NEVER LOG OUT.");

    expect(runtimeErrors).toEqual([]);
  });

  test("Reduced motion, keyboard navigation, and 360px mobile viewport", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 360, height: 740 });

    await page.goto("/mobile-404-check");
    await expect(page.locator(".afterboot-root")).toHaveAttribute("data-reduced-motion", "true");

    const overflowEntry = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowEntry).toBe(false);

    const invBtn = page.getByTestId("investigate-btn");
    await invBtn.focus();
    await expect(invBtn).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page.getByTestId("retro-desktop")).toBeVisible();
    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBe(false);
  });
});
