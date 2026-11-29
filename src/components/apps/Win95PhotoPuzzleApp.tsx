"use client";

import React, { useEffect, useRef, useState } from "react";
import { PHOTOGRAPHS } from "@/data/memories";
import { PixelPhotoCanvas } from "@/components/PixelPhotoCanvas";
import { audioEngine } from "@/engine/audioEngine";

interface Win95PhotoPuzzleAppProps {
  songIdSolved: boolean;
  photoTileSolved: boolean;
  routeRecovered: boolean;
  reducedMotion: boolean;
  onSolvedPhotoPuzzle: () => void;
}

const INITIAL_TILES = [3, 0, 2, 6, 4, 1, 7, 8, 5];

function drawObservatorySource(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = 180;
  const h = 120;

  // Deep starry night sky (top row)
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#071024");
  sky.addColorStop(0.55, "#112447");
  sky.addColorStop(1, "#1e3252");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars + one bright Vega star
  ctx.fillStyle = "#e6f0ff";
  [
    [22, 16],
    [56, 24],
    [130, 14],
    [156, 28],
    [40, 34],
  ].forEach(([sx, sy]) => ctx.fillRect(sx, sy, 2, 2));

  ctx.fillStyle = "#fff5bd";
  ctx.fillRect(92, 14, 4, 4);
  ctx.fillRect(90, 15, 8, 2);
  ctx.fillRect(93, 12, 2, 8);

  // Observatory Hill treeline (middle row)
  ctx.fillStyle = "#0b1420";
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(35, 58);
  ctx.lineTo(72, 66);
  ctx.lineTo(118, 54);
  ctx.lineTo(154, 64);
  ctx.lineTo(180, 74);
  ctx.lineTo(180, 120);
  ctx.lineTo(0, 120);
  ctx.closePath();
  ctx.fill();

  // Two figures looking up (bottom row)
  ctx.fillStyle = "#162133";
  ctx.fillRect(0, 88, w, 32);
  // Tara & Dhruv silhouettes
  ctx.fillStyle = "#d9a982";
  ctx.fillRect(72, 82, 8, 8);
  ctx.fillRect(96, 80, 8, 8);
  ctx.fillStyle = "#b85c44";
  ctx.fillRect(69, 90, 14, 24);
  ctx.fillStyle = "#486353";
  ctx.fillRect(93, 88, 14, 26);
}

export const Win95PhotoPuzzleApp: React.FC<Win95PhotoPuzzleAppProps> = ({
  songIdSolved,
  photoTileSolved,
  routeRecovered,
  reducedMotion,
  onSolvedPhotoPuzzle,
}) => {
  const [tab, setTab] = useState<"gallery" | "puzzle">(
    songIdSolved && !photoTileSolved ? "puzzle" : "gallery"
  );
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [tiles, setTiles] = useState<number[]>(() =>
    photoTileSolved ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [...INITIAL_TILES]
  );
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tileCanvasesRef = useRef<(HTMLCanvasElement | null)[]>([]);

  const visiblePhotos = PHOTOGRAPHS.filter((p) => !p.requiresTruth || routeRecovered);
  const currentPhoto = visiblePhotos[selectedPhotoIdx] ?? visiblePhotos[0];

  useEffect(() => {
    if (tab !== "puzzle") return;
    if (!sourceCanvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 180;
      c.height = 120;
      drawObservatorySource(c);
      sourceCanvasRef.current = c;
    }
    const src = sourceCanvasRef.current;
    const tw = 60;
    const th = 40;
    tiles.forEach((origIdx, posIdx) => {
      const dest = tileCanvasesRef.current[posIdx];
      if (!dest) return;
      const ctx = dest.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      const sx = (origIdx % 3) * tw;
      const sy = Math.floor(origIdx / 3) * th;
      ctx.clearRect(0, 0, 60, 40);
      ctx.drawImage(src, sx, sy, tw, th, 0, 0, 60, 40);
    });
  }, [tab, tiles]);

  const handleTileClick = (posIdx: number) => {
    if (photoTileSolved) return;
    audioEngine.playClick();
    if (selectedTileIdx === null) {
      setSelectedTileIdx(posIdx);
      return;
    }
    const next = [...tiles];
    if (selectedTileIdx !== posIdx) {
      [next[selectedTileIdx], next[posIdx]] = [next[posIdx], next[selectedTileIdx]];
    }
    setTiles(next);
    setSelectedTileIdx(null);

    if (next.every((v, idx) => v === idx)) {
      audioEngine.playNotify(false);
      onSolvedPhotoPuzzle();
    }
  };

  return (
    <div className="win95-app-col">
      <div className="win95-tab-row">
        <button
          type="button"
          className={`win95-btn ${tab === "gallery" ? "win95-btn-primary" : ""}`}
          onClick={() => {
            audioEngine.playClick();
            setTab("gallery");
          }}
        >
          Gallery
        </button>
        {songIdSolved && (
          <button
            type="button"
            className={`win95-btn ${tab === "puzzle" ? "win95-btn-primary" : ""}`}
            onClick={() => {
              audioEngine.playClick();
              setTab("puzzle");
            }}
            data-testid="photo-puzzle-tab"
          >
            Observatory Fragments {photoTileSolved ? "(Fixed)" : "(Puzzle)"}
          </button>
        )}
      </div>

      {tab === "gallery" ? (
        <div className="win95-inset-box">
          <div className="photo-meta-row">
            <strong>{currentPhoto.title}</strong>
            <span>{currentPhoto.dateLabel}</span>
          </div>
          <PixelPhotoCanvas
            sceneKey={currentPhoto.sceneKey}
            desaturated={routeRecovered}
            reducedMotion={reducedMotion}
            alt={`${currentPhoto.title}: ${currentPhoto.caption}`}
          />
          <p className="photo-caption">{currentPhoto.caption}</p>
          <div className="win95-tab-row">
            <button
              type="button"
              className="win95-btn"
              onClick={() => {
                audioEngine.playClick();
                setSelectedPhotoIdx((i) => (i - 1 + visiblePhotos.length) % visiblePhotos.length);
              }}
            >
              ◀ Prev
            </button>
            <button
              type="button"
              className="win95-btn"
              onClick={() => {
                audioEngine.playClick();
                setSelectedPhotoIdx((i) => (i + 1) % visiblePhotos.length);
              }}
            >
              Next ▶
            </button>
          </div>
        </div>
      ) : (
        <div className="win95-inset-box">
          <p className="win95-box-heading">
            OBSERVATORY HILL — OCT 19, 1999 {photoTileSolved ? "[RESTORED]" : ""}
          </p>
          <p className="history-time" style={{ marginBottom: "0.45rem" }}>
            Swap two tiles to restore the sky at the top, treeline in the middle, and two figures
            looking up at the bottom.
          </p>
          <div className="tile-grid-3x3" data-testid="photo-tile-grid">
            {tiles.map((origIdx, posIdx) => (
              <button
                key={posIdx}
                type="button"
                className={`photo-tile-btn ${selectedTileIdx === posIdx ? "is-selected" : ""}`}
                onClick={() => handleTileClick(posIdx)}
                aria-label={`Photo tile position ${posIdx + 1}`}
                data-testid={`photo-tile-${posIdx}`}
              >
                <canvas
                  ref={(el) => {
                    tileCanvasesRef.current[posIdx] = el;
                  }}
                  width={60}
                  height={40}
                  className="photo-tile-canvas"
                />
              </button>
            ))}
          </div>
          {photoTileSolved && (
            <div className="clue-callout" data-testid="photo-puzzle-solved">
              Observatory Hill photograph restored.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
