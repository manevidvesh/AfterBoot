"use client";

import React, { useEffect, useRef, useState } from "react";
import { SceneMode } from "@/types/game";

export type BedroomHotspotId =
  | "computer"
  | "desk"
  | "radio"
  | "window"
  | "clock"
  | "bookshelf";

interface HotspotRect {
  id: BedroomHotspotId;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const HOTSPOTS: HotspotRect[] = [
  { id: "window", label: "Rainy Window", x: 38, y: 24, w: 68, h: 66 },
  { id: "clock", label: "Stopped Clock (04:11)", x: 118, y: 28, w: 22, h: 22 },
  { id: "bookshelf", label: "Bookshelf", x: 148, y: 42, w: 50, h: 62 },
  { id: "radio", label: "Cassette Radio", x: 162, y: 98, w: 28, h: 16 },
  { id: "computer", label: "Old Computer (Switch On)", x: 222, y: 66, w: 56, h: 50 },
  { id: "desk", label: "Wooden Desk", x: 204, y: 108, w: 94, h: 46 },
];

const STARS = [
  { x: 46, y: 24, r: 1, phase: 0.2 },
  { x: 74, y: 42, r: 1, phase: 1.1 },
  { x: 102, y: 18, r: 1, phase: 2.3 },
  { x: 126, y: 54, r: 1, phase: 0.7 },
  { x: 148, y: 29, r: 1, phase: 1.9 },
  { x: 170, y: 68, r: 1, phase: 2.8 },
  { x: 214, y: 21, r: 1, phase: 0.4 },
  { x: 238, y: 48, r: 1, phase: 1.6 },
  { x: 266, y: 28, r: 1, phase: 2.1 },
  { x: 282, y: 66, r: 1, phase: 0.9 },
  { x: 88, y: 72, r: 1, phase: 1.5 },
  { x: 252, y: 84, r: 1, phase: 2.5 },
];

const DUST_MOTES = [
  { x: 206, y: 64, speed: 0.14, drift: 0.3 },
  { x: 216, y: 78, speed: 0.11, drift: 0.5 },
  { x: 228, y: 54, speed: 0.16, drift: 0.2 },
  { x: 242, y: 88, speed: 0.12, drift: 0.7 },
  { x: 196, y: 92, speed: 0.1, drift: 0.4 },
  { x: 256, y: 72, speed: 0.13, drift: 0.6 },
];

interface BedroomCanvasProps {
  sceneMode: SceneMode;
  reducedMotion: boolean;
  endingStep?: number;
  highlightedHotspot?: BedroomHotspotId | null;
  onSelectHotspot?: (hotspot: BedroomHotspotId) => void;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeInOut(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function drawDhruv(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pose: "idle" | "walk" | "sit" | "reach",
  frameTick: number,
  facing: "right" | "left" = "right"
) {
  const px = Math.round(x);
  const py = Math.round(y);
  const breath = pose === "idle" && Math.floor(frameTick / 45) % 2 === 1 ? 1 : 0;
  const stride = pose === "walk" ? Math.sin(frameTick * 0.28) * 2.5 : 0;
  const dir = facing === "right" ? 1 : -1;

  // Shadow
  ctx.fillStyle = "rgba(8, 6, 5, 0.45)";
  ctx.fillRect(px - 6, py + 23, 12, 3);

  if (pose === "sit") {
    // Legs tucked under desk
    ctx.fillStyle = "#222938";
    ctx.fillRect(px - 3, py + 12, 8, 5);
    ctx.fillRect(px + 2, py + 14, 3, 7);
    // Sweater torso
    ctx.fillStyle = "#486353";
    ctx.fillRect(px - 4, py + 3, 9, 10);
    // Reaching or resting arm
    ctx.fillStyle = "#3c5245";
    ctx.fillRect(px + 3, py + 5, 7, 3);
    ctx.fillStyle = "#d9a982";
    ctx.fillRect(px + 10, py + 5, 3, 2);
    // Head
    ctx.fillStyle = "#d9a982";
    ctx.fillRect(px - 3, py - 5, 7, 8);
    // Hair
    ctx.fillStyle = "#191514";
    ctx.fillRect(px - 4, py - 7, 9, 4);
    ctx.fillRect(px - 4, py - 4, 2, 4);
    return;
  }

  // Legs
  ctx.fillStyle = "#202736";
  ctx.fillRect(px - 3 + Math.round(stride), py + 14, 3, 10);
  ctx.fillRect(px + 1 - Math.round(stride), py + 14, 3, 10);
  // Shoes
  ctx.fillStyle = "#141110";
  ctx.fillRect(px - 3 + Math.round(stride), py + 22, 4, 2);
  ctx.fillRect(px + 1 - Math.round(stride), py + 22, 4, 2);

  // Sweater torso
  ctx.fillStyle = "#486353";
  ctx.fillRect(px - 5, py + 2 + breath, 10, 12);
  ctx.fillStyle = "#3a5043";
  ctx.fillRect(px - 5, py + 11 + breath, 10, 3);

  // Arm
  ctx.fillStyle = "#3c5245";
  if (pose === "reach") {
    ctx.fillRect(px + 2 * dir, py + 4, 8 * dir, 3);
    ctx.fillStyle = "#d9a982";
    ctx.fillRect(px + (dir > 0 ? 9 : -11), py + 4, 3, 2);
  } else {
    const armSwing = pose === "walk" ? Math.round(-stride * 0.7) : 0;
    ctx.fillRect(px + (dir > 0 ? -6 : 4), py + 3 + breath + armSwing, 2, 8);
    ctx.fillRect(px + (dir > 0 ? 4 : -6), py + 3 + breath - armSwing, 2, 8);
  }

  // Head
  ctx.fillStyle = "#d9a982";
  ctx.fillRect(px - 4, py - 6 + breath, 8, 8);
  // Subtle eye
  ctx.fillStyle = "#1a1412";
  ctx.fillRect(px + (dir > 0 ? 1 : -2), py - 3 + breath, 1, 1);
  // Hair
  ctx.fillStyle = "#191514";
  ctx.fillRect(px - 5, py - 8 + breath, 10, 4);
  ctx.fillRect(px + (dir > 0 ? -5 : 3), py - 5 + breath, 2, 4);
}

function drawRoomBase(
  ctx: CanvasRenderingContext2D,
  options: {
    tick: number;
    reducedMotion: boolean;
    crtLit: number; // 0..1
    lampWarmth: number; // 0..1
    nightSkyClear: number; // 0..1
    isPeaceful: boolean;
  }
) {
  const { tick, reducedMotion, crtLit, lampWarmth, nightSkyClear, isPeaceful } = options;

  // Wall background
  ctx.fillStyle = isPeaceful ? "#171d2c" : "#241b16";
  ctx.fillRect(0, 0, 320, 132);

  // Subtle wallpaper vertical stripes
  ctx.fillStyle = isPeaceful ? "#1b2233" : "#291f1a";
  for (let x = 0; x < 320; x += 16) {
    ctx.fillRect(x, 0, 2, 132);
  }

  // Baseboard & wooden floorboards
  ctx.fillStyle = isPeaceful ? "#111521" : "#1b130f";
  ctx.fillRect(0, 128, 320, 5);
  ctx.fillStyle = isPeaceful ? "#241d1b" : "#3a271b";
  ctx.fillRect(0, 133, 320, 47);

  ctx.fillStyle = isPeaceful ? "#1c1614" : "#2d1d13";
  for (let y = 139; y < 180; y += 8) {
    ctx.fillRect(0, y, 320, 1);
  }

  // Worn woven rug in center
  ctx.fillStyle = isPeaceful ? "#232c3d" : "#492d24";
  ctx.fillRect(88, 144, 114, 24);
  ctx.fillStyle = isPeaceful ? "#303d54" : "#6b4132";
  ctx.fillRect(92, 147, 106, 18);

  // Bed on far left
  ctx.fillStyle = "#4d3221";
  ctx.fillRect(0, 86, 4, 52); // headboard
  ctx.fillRect(0, 114, 34, 24);
  ctx.fillStyle = isPeaceful ? "#283847" : "#334434"; // olive/night blanket
  ctx.fillRect(4, 108, 30, 16);
  ctx.fillStyle = "#b8ae9c"; // pillow
  ctx.fillRect(3, 103, 11, 6);

  // Rainy Window (38..106, 24..90)
  ctx.fillStyle = "#16110e";
  ctx.fillRect(36, 22, 72, 70);
  // Sky inside window
  ctx.fillStyle = nightSkyClear > 0.4 ? "#0c1c3b" : "#101c2d";
  ctx.fillRect(40, 26, 64, 62);
  // Distant apartment silhouettes
  ctx.fillStyle = "#080e18";
  ctx.fillRect(40, 70, 20, 18);
  ctx.fillRect(60, 62, 16, 26);
  ctx.fillRect(76, 73, 28, 15);
  // One faint golden city light
  ctx.fillStyle = "#8a6d3b";
  ctx.fillRect(65, 72, 2, 2);

  // Raindrops outside window (unless cleared or reducedMotion)
  if (nightSkyClear < 0.8) {
    ctx.fillStyle = "rgba(130, 175, 220, 0.45)";
    for (let i = 0; i < 16; i += 1) {
      const rx = 42 + ((i * 19 + (reducedMotion ? 0 : Math.floor(tick * 0.4))) % 60);
      const ry = 28 + ((i * 13 + (reducedMotion ? 0 : Math.floor(tick * 1.4))) % 56);
      ctx.fillRect(rx, ry, 1, 4);
    }
  }

  // Window mullions & sill
  ctx.fillStyle = "#3a281d";
  ctx.fillRect(71, 26, 2, 62);
  ctx.fillRect(40, 56, 64, 2);
  ctx.fillStyle = "#5c3f2c";
  ctx.fillRect(34, 88, 76, 4);
  // Curtains
  ctx.fillStyle = isPeaceful ? "#243142" : "#2f3d30";
  ctx.fillRect(34, 22, 8, 66);
  ctx.fillRect(102, 22, 8, 66);

  // Stopped Wall Clock (frozen at 04:11)
  ctx.fillStyle = "#5b412e";
  ctx.fillRect(120, 30, 18, 18);
  ctx.fillStyle = "#cfc6b4";
  ctx.fillRect(122, 32, 14, 14);
  ctx.fillStyle = "#1c1816";
  ctx.fillRect(129, 39, 1, 4); // minute hand pointing down-ish
  ctx.fillRect(129, 35, 1, 5); // hour hand at ~4/11 frozen look
  ctx.fillRect(129, 39, 4, 1);

  // Bookshelf (148..198, 42..104)
  ctx.fillStyle = "#4d3221";
  ctx.fillRect(148, 42, 50, 74);
  ctx.fillStyle = "#2b1c12";
  ctx.fillRect(151, 45, 44, 16);
  ctx.fillRect(151, 64, 44, 16);
  ctx.fillRect(151, 83, 44, 16);
  ctx.fillRect(151, 102, 44, 12);
  // Books
  const bookColors = ["#8b4c39", "#4f6d5c", "#9a7b4f", "#3e556e", "#765445"];
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = bookColors[i % bookColors.length];
    ctx.fillRect(153 + i * 5, 48 + (i % 2), 4, 13 - (i % 2));
    ctx.fillRect(154 + i * 4, 67 + ((i + 1) % 2), 3, 13 - ((i + 1) % 2));
  }
  // Cassette cases & radio on shelf
  ctx.fillStyle = "#20232a";
  ctx.fillRect(162, 99, 28, 13); // radio body
  ctx.fillStyle = "#6d7480";
  ctx.fillRect(165, 102, 10, 7); // speaker grill
  ctx.fillRect(178, 102, 9, 4); // tape deck
  ctx.fillStyle = "#b54238";
  ctx.fillRect(188, 101, 1, 1); // tiny red radio LED

  // Wooden Desk (204..298, 108..148)
  ctx.fillStyle = "#664028";
  ctx.fillRect(204, 108, 94, 5); // desk top
  ctx.fillStyle = "#492c1b";
  ctx.fillRect(208, 113, 6, 35); // left leg
  ctx.fillRect(268, 113, 26, 35); // drawer unit
  ctx.fillStyle = "#3a2214";
  ctx.fillRect(271, 116, 20, 9);
  ctx.fillRect(271, 127, 20, 9);
  ctx.fillStyle = "#b59d78"; // drawer knobs
  ctx.fillRect(280, 120, 2, 1);
  ctx.fillRect(280, 131, 2, 1);

  // Desk lamp + warm cone
  ctx.fillStyle = "#5c5346";
  ctx.fillRect(276, 104, 10, 4);
  ctx.fillRect(280, 82, 2, 22);
  ctx.fillRect(270, 76, 14, 7);
  if (lampWarmth > 0.01) {
    const grad = ctx.createRadialGradient(274, 84, 4, 262, 102, 72);
    grad.addColorStop(0, `rgba(244, 174, 92, ${0.28 * lampWarmth})`);
    grad.addColorStop(1, "rgba(244, 174, 92, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(188, 44, 124, 104);
  }

  // Spiral notebook + coffee ring on desk left
  ctx.fillStyle = "#d9d0bd";
  ctx.fillRect(208, 105, 13, 3);

  // Desktop Computer Tower (under monitor or beside it)
  ctx.fillStyle = "#b4aa96";
  ctx.fillRect(228, 99, 40, 9);
  ctx.fillStyle = "#8a806e";
  ctx.fillRect(232, 102, 14, 2); // floppy slot
  // Power LED
  ctx.fillStyle = crtLit > 0.15 ? "#72e088" : "#3a352c";
  ctx.fillRect(262, 103, 2, 2);

  // Beige CRT Monitor (228..268, 68..99)
  ctx.fillStyle = "#c8bea8";
  ctx.fillRect(228, 68, 40, 31);
  ctx.fillStyle = "#9e9480";
  ctx.fillRect(228, 96, 40, 3);
  // Screen bezel
  ctx.fillStyle = "#3f3b34";
  ctx.fillRect(232, 72, 32, 22);

  // CRT Screen Glass
  if (crtLit <= 0.02) {
    ctx.fillStyle = "#161a18";
    ctx.fillRect(233, 73, 30, 20);
    // Diagonal subtle glass reflection
    ctx.fillStyle = "rgba(180, 200, 195, 0.12)";
    ctx.fillRect(236, 75, 4, 2);
    ctx.fillRect(235, 77, 3, 2);
  } else {
    // Glowing phosphor screen
    const glow = ctx.createRadialGradient(248, 83, 4, 248, 83, 68);
    glow.addColorStop(0, `rgba(128, 220, 176, ${0.38 * crtLit})`);
    glow.addColorStop(1, "rgba(60, 140, 110, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(190, 35, 116, 100);

    ctx.fillStyle = "#162d26";
    ctx.fillRect(233, 73, 30, 20);
    if (crtLit < 0.55) {
      // Horizontal boot warm-up beam
      ctx.fillStyle = "#eafff4";
      ctx.fillRect(234, 82, 28, 2);
    } else {
      // Mini terminal lines
      ctx.fillStyle = "#8ff0b8";
      ctx.fillRect(235, 76, 16, 1);
      ctx.fillRect(235, 79, 22, 1);
      ctx.fillRect(235, 83, 11, 2);
      ctx.fillStyle = "#f2b866";
      ctx.fillRect(235, 87, 18, 1);
    }
  }

  // Keyboard + chair
  ctx.fillStyle = "#bdb39f";
  ctx.fillRect(218, 106, 20, 2);
  // Chair
  ctx.fillStyle = "#3c271b";
  ctx.fillRect(216, 120, 18, 4);
  ctx.fillRect(215, 104, 3, 18);
  ctx.fillRect(223, 124, 3, 22);

  // Dust motes floating inside warm lamp beam
  if (!isPeaceful) {
    ctx.fillStyle = "rgba(255, 224, 168, 0.55)";
    for (const mote of DUST_MOTES) {
      const mx = reducedMotion
        ? mote.x
        : mote.x + Math.sin(tick * 0.02 + mote.drift * 5) * 4;
      const my = reducedMotion
        ? mote.y
        : mote.y + Math.cos(tick * 0.018 + mote.drift * 7) * 3;
      ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
    }
  }
}

function drawWindowSkyVista(
  ctx: CanvasRenderingContext2D,
  options: {
    tick: number;
    reducedMotion: boolean;
    starProgress: number; // 0..1
    brightStarGlow: number; // 0..1
  }
) {
  const { tick, reducedMotion, starProgress, brightStarGlow } = options;

  // Deep peaceful midnight sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, "#050b18");
  sky.addColorStop(0.55, "#0b1936");
  sky.addColorStop(1, "#162b4d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 320, 180);

  // Subtle ambient stars fading in one by one
  STARS.forEach((star, idx) => {
    const threshold = (idx / STARS.length) * 0.72;
    const vis = clamp01((starProgress - threshold) * 3.5);
    if (vis <= 0.02) return;
    const twinkle = reducedMotion
      ? 1
      : 0.72 + 0.28 * Math.sin(tick * 0.045 + star.phase * 4);
    ctx.fillStyle = `rgba(218, 232, 255, ${vis * twinkle * 0.85})`;
    ctx.fillRect(star.x, star.y, star.r, star.r);
  });

  // THE BRIGHTEST STAR (Tara's star at x=196, y=54)
  if (brightStarGlow > 0.01) {
    const sx = 196;
    const sy = 54;
    const pulse = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(tick * 0.05);

    const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, 28 * brightStarGlow);
    halo.addColorStop(0, `rgba(255, 246, 200, ${0.55 * brightStarGlow * pulse})`);
    halo.addColorStop(0.4, `rgba(180, 215, 255, ${0.18 * brightStarGlow})`);
    halo.addColorStop(1, "rgba(180, 215, 255, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 32, sy - 32, 64, 64);

    // Crisp pixel cross rays
    ctx.fillStyle = `rgba(255, 244, 198, ${0.75 * brightStarGlow})`;
    const ray = Math.round(5 * brightStarGlow);
    ctx.fillRect(sx - ray, sy, ray * 2 + 1, 1);
    ctx.fillRect(sx, sy - ray, 1, ray * 2 + 1);

    // Bright star core
    ctx.fillStyle = `rgba(255, 252, 235, ${brightStarGlow})`;
    ctx.fillRect(sx - 1, sy - 1, 3, 3);
  }

  // Distant quiet rooftops & water tank silhouette (callback to 31 OCT chat!)
  ctx.fillStyle = "#080f1d";
  ctx.fillRect(0, 126, 70, 54);
  ctx.fillRect(68, 114, 58, 66);
  ctx.fillRect(126, 130, 88, 50);
  ctx.fillRect(214, 116, 106, 64);
  // Water tank silhouette on roof
  ctx.fillStyle = "#060b15";
  ctx.fillRect(172, 115, 16, 10);
  ctx.fillRect(174, 125, 2, 5);
  ctx.fillRect(184, 125, 2, 5);
  // Tiny warm faraway window lights
  ctx.fillStyle = "rgba(240, 188, 112, 0.5)";
  ctx.fillRect(82, 126, 2, 3);
  ctx.fillRect(240, 128, 2, 3);
  ctx.fillRect(256, 134, 2, 3);

  // Foreground window frame + warm bedroom corner glow + Dhruv silhouette looking up
  ctx.fillStyle = "#16110e";
  ctx.fillRect(0, 0, 24, 180); // left frame
  ctx.fillRect(296, 0, 24, 180); // right frame
  ctx.fillRect(0, 0, 320, 12); // top frame
  ctx.fillRect(0, 148, 320, 32); // window sill & wall below

  // Warm interior rim light from bedroom lamp on sill
  ctx.fillStyle = "#4d3523";
  ctx.fillRect(24, 148, 272, 4);
  ctx.fillStyle = "rgba(244, 174, 92, 0.12)";
  ctx.fillRect(220, 12, 76, 136);

  // Dhruv looking up calmly from the bottom-left window edge
  ctx.fillStyle = "#12161d";
  ctx.fillRect(62, 118, 14, 30); // shoulders
  ctx.fillRect(64, 106, 10, 12); // head silhouette tilted slightly up
  ctx.fillStyle = "rgba(244, 180, 102, 0.35)";
  ctx.fillRect(72, 108, 2, 8); // soft warm highlight on profile
}

export const BedroomCanvas: React.FC<BedroomCanvasProps> = ({
  sceneMode,
  reducedMotion,
  endingStep = 0,
  highlightedHotspot = null,
  onSelectHotspot,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<BedroomHotspotId | null>(null);
  const modeStartRef = useRef<number>(0);
  const tickRef = useRef<number>(0);

  useEffect(() => {
    modeStartRef.current = performance.now();
  }, [sceneMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const renderFrame = (now: number) => {
      tickRef.current += 1;
      const tick = tickRef.current;
      const elapsed = now - modeStartRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 320, 180);

      if (sceneMode === "bedroom") {
        drawRoomBase(ctx, {
          tick,
          reducedMotion,
          crtLit: 0,
          lampWarmth: 1,
          nightSkyClear: 0,
          isPeaceful: false,
        });
        drawDhruv(ctx, 106, 118, "idle", tick, "right");

        const activeSpot = hoveredHotspot ?? highlightedHotspot;
        if (activeSpot) {
          const spot = HOTSPOTS.find((h) => h.id === activeSpot);
          if (spot) {
            ctx.strokeStyle = "#f2be6b";
            ctx.lineWidth = 1;
            ctx.strokeRect(spot.x + 0.5, spot.y + 0.5, spot.w, spot.h);
          }
        }
      } else if (sceneMode === "cutscene_boot") {
        if (reducedMotion) {
          drawRoomBase(ctx, {
            tick: 0,
            reducedMotion: true,
            crtLit: 1,
            lampWarmth: 0.9,
            nightSkyClear: 0,
            isPeaceful: false,
          });
          drawDhruv(ctx, 214, 118, "sit", 0, "right");
        } else {
          const walkProgress = clamp01(elapsed / 1600);
          const pressProgress = clamp01((elapsed - 1600) / 800);
          const zoomProgress = easeInOut(clamp01((elapsed - 2300) / 1800));
          const crtLit = clamp01((elapsed - 1900) / 1000);

          const zoom = lerp(1, 2.35, zoomProgress);
          const camX = lerp(0, 174, zoomProgress);
          const camY = lerp(0, 42, zoomProgress);

          ctx.save();
          ctx.scale(zoom, zoom);
          ctx.translate(-camX, -camY);

          drawRoomBase(ctx, {
            tick,
            reducedMotion: false,
            crtLit,
            lampWarmth: 1 - zoomProgress * 0.25,
            nightSkyClear: 0,
            isPeaceful: false,
          });

          if (elapsed < 1600) {
            const dx = lerp(106, 212, walkProgress);
            drawDhruv(ctx, dx, 118, "walk", tick, "right");
          } else if (elapsed < 2200) {
            drawDhruv(ctx, 214, 118, pressProgress > 0.2 ? "sit" : "reach", tick, "right");
          } else {
            drawDhruv(ctx, 214, 118, "sit", tick, "right");
          }

          ctx.restore();
        }
      } else if (sceneMode === "cutscene_ending" || sceneMode === "end_card") {
        if (reducedMotion) {
          if (endingStep === 0) {
            drawRoomBase(ctx, {
              tick: 0,
              reducedMotion: true,
              crtLit: 0,
              lampWarmth: 0.75,
              nightSkyClear: 0.4,
              isPeaceful: true,
            });
            drawDhruv(ctx, 214, 118, "sit", 0, "right");
          } else if (endingStep === 1) {
            drawRoomBase(ctx, {
              tick: 0,
              reducedMotion: true,
              crtLit: 0,
              lampWarmth: 0.75,
              nightSkyClear: 0.85,
              isPeaceful: true,
            });
            drawDhruv(ctx, 84, 118, "idle", 0, "left");
          } else {
            drawWindowSkyVista(ctx, {
              tick: 0,
              reducedMotion: true,
              starProgress: 1,
              brightStarGlow: 1,
            });
          }
        } else {
          // Animated 5-beat ending cinematic
          if (elapsed < 2400) {
            // Beat 1: CRT glow dying out while zooming gently back out from desk
            const t = easeInOut(elapsed / 2400);
            const zoom = lerp(2.1, 1.0, t);
            const camX = lerp(164, 0, t);
            const camY = lerp(38, 0, t);
            const crtLit = lerp(0.65, 0, clamp01(elapsed / 1400));

            ctx.save();
            ctx.scale(zoom, zoom);
            ctx.translate(-camX, -camY);
            drawRoomBase(ctx, {
              tick,
              reducedMotion: false,
              crtLit,
              lampWarmth: lerp(0.55, 0.85, t),
              nightSkyClear: 0.2,
              isPeaceful: true,
            });
            drawDhruv(ctx, 214, 118, "sit", tick, "right");
            ctx.restore();
          } else if (elapsed < 7600) {
            // Beat 2 & 3: Dhruv stands up and walks peacefully to the window
            const standT = clamp01((elapsed - 2400) / 900);
            const walkT = easeInOut(clamp01((elapsed - 3300) / 4100));
            const zoom = lerp(1.0, 1.25, walkT);
            const camX = lerp(0, 14, walkT);
            const camY = lerp(0, 8, walkT);

            ctx.save();
            ctx.scale(zoom, zoom);
            ctx.translate(-camX, -camY);
            drawRoomBase(ctx, {
              tick,
              reducedMotion: false,
              crtLit: 0,
              lampWarmth: 0.85,
              nightSkyClear: lerp(0.3, 0.85, walkT),
              isPeaceful: true,
            });

            if (standT < 0.7) {
              drawDhruv(ctx, 214, 118, "sit", tick, "right");
            } else if (elapsed < 3300) {
              drawDhruv(ctx, 206, 118, "idle", tick, "left");
            } else {
              const dx = lerp(206, 82, walkT);
              drawDhruv(ctx, dx, 118, walkT < 0.98 ? "walk" : "idle", tick, "left");
            }
            ctx.restore();
          } else {
            // Beat 4 & 5: Crossfade into composed Window Night Sky Vista + One Bright Star
            const vistaT = elapsed - 7600;
            const fadeIn = clamp01(vistaT / 1400);
            const starProgress = clamp01((vistaT - 800) / 3600);
            const brightStarGlow = easeInOut(clamp01((vistaT - 2600) / 2800));

            drawWindowSkyVista(ctx, {
              tick,
              reducedMotion: false,
              starProgress,
              brightStarGlow,
            });

            if (fadeIn < 1) {
              ctx.fillStyle = `rgba(5, 8, 16, ${1 - fadeIn})`;
              ctx.fillRect(0, 0, 320, 180);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [sceneMode, reducedMotion, endingStep, hoveredHotspot, highlightedHotspot]);

  const mapPointerToHotspot = (
    clientX: number,
    clientY: number
  ): BedroomHotspotId | null => {
    const canvas = canvasRef.current;
    if (!canvas || sceneMode !== "bedroom") return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 320;
    const y = ((clientY - rect.top) / rect.height) * 180;

    // Check computer before desk since computer overlaps desk upper space
    for (const spot of HOTSPOTS) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
        return spot.id;
      }
    }
    return null;
  };

  const activeSpotLabel =
    hoveredHotspot
      ? HOTSPOTS.find((h) => h.id === hoveredHotspot)?.label
      : highlightedHotspot
      ? HOTSPOTS.find((h) => h.id === highlightedHotspot)?.label
      : null;

  return (
    <div className="bedroom-canvas-frame">
      <canvas
        ref={canvasRef}
        width={320}
        height={180}
        className={`bedroom-canvas ${hoveredHotspot && sceneMode === "bedroom" ? "is-clickable" : ""}`}
        aria-label={
          sceneMode === "cutscene_ending" || sceneMode === "end_card"
            ? "Night sky seen from Dhruv's bedroom window with stars and one bright shining star"
            : "Dhruv's late-1990s bedroom with an old computer on a desk, a rainy window, stopped clock, bookshelf, and cassette radio"
        }
        onMouseMove={(e) => {
          if (sceneMode !== "bedroom") return;
          setHoveredHotspot(mapPointerToHotspot(e.clientX, e.clientY));
        }}
        onMouseLeave={() => setHoveredHotspot(null)}
        onClick={(e) => {
          if (sceneMode !== "bedroom" || !onSelectHotspot) return;
          const hit = mapPointerToHotspot(e.clientX, e.clientY);
          if (hit) {
            onSelectHotspot(hit);
          }
        }}
      />
      {sceneMode === "bedroom" && activeSpotLabel && (
        <div className="canvas-hotspot-pill" aria-hidden="true">
          {activeSpotLabel}
        </div>
      )}
    </div>
  );
};
