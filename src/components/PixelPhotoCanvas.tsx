"use client";

import React, { useEffect, useRef } from "react";
import { PhotoMemory } from "@/types/game";

interface PixelPhotoCanvasProps {
  sceneKey: PhotoMemory["sceneKey"];
  glitchActive?: boolean;
  desaturated?: boolean;
  reducedMotion?: boolean;
  alt: string;
}

export const PixelPhotoCanvas: React.FC<PixelPhotoCanvasProps> = ({
  sceneKey,
  glitchActive = false,
  desaturated = false,
  reducedMotion = false,
  alt,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    const w = 160;
    const h = 100;
    ctx.clearRect(0, 0, w, h);

    if (sceneKey === "terrace_rain") {
      // Warm evening clouds + city lights + two steaming steel chai cups on parapet
      const sky = ctx.createLinearGradient(0, 0, 0, 68);
      sky.addColorStop(0, desaturated ? "#192230" : "#2f2a42");
      sky.addColorStop(1, desaturated ? "#313e4f" : "#9c5a44");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, 72);

      // Distant city lights
      ctx.fillStyle = desaturated ? "#121821" : "#1f1924";
      ctx.fillRect(0, 48, 42, 24);
      ctx.fillRect(44, 42, 26, 30);
      ctx.fillRect(88, 50, 32, 22);
      ctx.fillRect(122, 44, 38, 28);
      ctx.fillStyle = desaturated ? "#5a708a" : "#f2ba66";
      ctx.fillRect(14, 54, 2, 2);
      ctx.fillRect(54, 50, 2, 2);
      ctx.fillRect(96, 57, 2, 2);
      ctx.fillRect(138, 52, 2, 2);

      // Parapet wall
      ctx.fillStyle = desaturated ? "#333942" : "#5e463a";
      ctx.fillRect(0, 70, w, 30);
      ctx.fillStyle = desaturated ? "#474f5c" : "#7d6051";
      ctx.fillRect(0, 70, w, 4);

      // Two steel chai cups
      ctx.fillStyle = "#b8c0c8";
      ctx.fillRect(48, 58, 12, 12);
      ctx.fillRect(96, 58, 12, 12);
      ctx.fillStyle = "#8a929a";
      ctx.fillRect(58, 60, 2, 10);
      ctx.fillRect(106, 60, 2, 10);

      // Steam (in glitchActive, second cup is cold!)
      ctx.fillStyle = "rgba(255, 248, 232, 0.7)";
      ctx.fillRect(52, 50, 2, 5);
      ctx.fillRect(55, 46, 2, 6);
      if (!glitchActive) {
        ctx.fillRect(100, 49, 2, 6);
        ctx.fillRect(103, 45, 2, 5);
      }

      // Tara's sleeve & Dhruv's sleeve edge
      ctx.fillStyle = desaturated ? "#374454" : "#b86843";
      ctx.fillRect(62, 62, 10, 8);
    } else if (sceneKey === "fairground") {
      // Warm evening fairground + string lights + Tara holding sparkler
      ctx.fillStyle = desaturated ? "#111824" : "#1e1624";
      ctx.fillRect(0, 0, w, h);

      // String light wires
      ctx.fillStyle = "#3b3238";
      ctx.fillRect(0, 16, w, 1);
      ctx.fillRect(0, 26, w, 1);

      const bulbColors = ["#ffd275", "#ff9f68", "#fff0a8", "#f07c65"];
      for (let i = 0; i < 8; i += 1) {
        if (glitchActive && i % 2 === 1) continue;
        ctx.fillStyle = desaturated ? "#677d99" : bulbColors[i % bulbColors.length];
        ctx.fillRect(12 + i * 20, 17 + (i % 2) * 8, 4, 4);
      }

      // Tara silhouette & warm sweater
      ctx.fillStyle = "#191316";
      ctx.fillRect(66, 28, 26, 24); // hair
      ctx.fillStyle = desaturated ? "#7a8594" : "#d9a982";
      ctx.fillRect(71, 33, 16, 16); // face
      if (!glitchActive) {
        // Smile & bright eyes
        ctx.fillStyle = "#191316";
        ctx.fillRect(74, 38, 2, 2);
        ctx.fillRect(81, 38, 2, 2);
        ctx.fillRect(75, 44, 7, 1);
      } else {
        // Looking slightly away / shadowed
        ctx.fillStyle = "#121620";
        ctx.fillRect(71, 33, 16, 16);
      }
      ctx.fillStyle = desaturated ? "#334154" : "#c75b46"; // sweater
      ctx.fillRect(62, 50, 34, 50);

      // Sparkler in hand
      ctx.fillStyle = "#7a7570";
      ctx.fillRect(102, 54, 10, 1);
      if (!glitchActive) {
        ctx.fillStyle = "#fff6b8";
        ctx.fillRect(110, 48, 3, 12);
        ctx.fillRect(105, 53, 12, 3);
        ctx.fillStyle = "#ffb85c";
        ctx.fillRect(107, 49, 2, 2);
        ctx.fillRect(114, 50, 2, 2);
        ctx.fillRect(108, 57, 2, 2);
      }
    } else if (sceneKey === "canteen") {
      // Wooden canteen table top-down: open notebook, blue cassette, split earphones
      ctx.fillStyle = desaturated ? "#262d38" : "#6b472d";
      ctx.fillRect(0, 0, w, h);

      // Notebook
      ctx.fillStyle = "#ece3cf";
      ctx.fillRect(22, 16, 56, 68);
      ctx.fillStyle = "#c95b4b";
      ctx.fillRect(32, 16, 1, 68); // margin line
      ctx.fillStyle = "#5c7fa3";
      for (let y = 24; y < 78; y += 6) {
        ctx.fillRect(24, y, 52, 1);
      }
      // Star doodle
      ctx.fillStyle = glitchActive ? "#a33333" : "#2f5785";
      ctx.fillRect(62, 30, 5, 1);
      ctx.fillRect(64, 28, 1, 5);

      // Blue cassette labelled T + D
      ctx.fillStyle = desaturated ? "#334766" : "#3a69a8";
      ctx.fillRect(92, 24, 48, 30);
      ctx.fillStyle = "#eae2d0";
      ctx.fillRect(96, 28, 40, 10);
      ctx.fillStyle = "#1c1f24";
      ctx.fillRect(104, 42, 8, 6);
      ctx.fillRect(120, 42, 8, 6);

      // Earphone wire curving across table
      ctx.fillStyle = "#22252a";
      ctx.fillRect(102, 54, 2, 18);
      ctx.fillRect(104, 70, 24, 2);
      ctx.fillRect(92, 72, 12, 2);
      ctx.fillStyle = "#8d949e";
      ctx.fillRect(88, 70, 4, 5);
      ctx.fillRect(128, 69, 4, 5);
    } else if (sceneKey === "dawn_window") {
      // Quiet early morning window sill (04 NOV 1999): pale blue dawn, empty bench outside, yellow hairpin & paper star
      const dawn = ctx.createLinearGradient(0, 0, 0, 74);
      dawn.addColorStop(0, "#1c2c47");
      dawn.addColorStop(1, "#5c7a99");
      ctx.fillStyle = dawn;
      ctx.fillRect(0, 0, w, 74);

      // Soft clearing rain clouds
      ctx.fillStyle = "rgba(180, 200, 224, 0.25)";
      ctx.fillRect(18, 18, 46, 8);
      ctx.fillRect(92, 24, 52, 7);

      // Window frame & white sill
      ctx.fillStyle = "#2c3440";
      ctx.fillRect(0, 0, 14, h);
      ctx.fillRect(146, 0, 14, h);
      ctx.fillRect(78, 0, 4, 70);
      ctx.fillStyle = "#b9c2cc";
      ctx.fillRect(0, 70, w, 30);
      ctx.fillStyle = "#8a94a0";
      ctx.fillRect(0, 96, w, 4);

      // Single yellow hairpin on the sill
      ctx.fillStyle = "#f2c64d";
      ctx.fillRect(46, 80, 18, 2);
      ctx.fillRect(62, 78, 4, 2);

      // Tiny folded paper star next to it
      ctx.fillStyle = "#f5edd8";
      ctx.fillRect(96, 77, 8, 8);
      ctx.fillStyle = "#d9cba8";
      ctx.fillRect(98, 79, 4, 4);
    }

    // Subtle film date stamp in corner
    ctx.fillStyle = glitchActive ? "#d9534f" : "#f0a24b";
    ctx.fillRect(w - 38, h - 10, 32, 5);
    ctx.fillStyle = "#141010";
    ctx.fillRect(w - 36, h - 9, 28, 3);
  }, [sceneKey, glitchActive, desaturated]);

  return (
    <div
      className={`pixel-photo-frame ${glitchActive && !reducedMotion ? "is-glitched" : ""}`}
    >
      <canvas
        ref={canvasRef}
        width={160}
        height={100}
        className="pixel-photo-canvas"
        aria-label={alt}
      />
    </div>
  );
};
