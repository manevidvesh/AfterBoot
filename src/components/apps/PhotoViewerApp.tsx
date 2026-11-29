"use client";

import React, { useEffect, useState } from "react";
import { PHOTOGRAPHS } from "@/data/memories";
import { PixelPhotoCanvas } from "@/components/PixelPhotoCanvas";
import { audioEngine } from "@/engine/audioEngine";
import { ChapterId } from "@/types/game";

interface PhotoViewerAppProps {
  chapter: ChapterId;
  truthUnlocked: boolean;
  viewedPhotoIds: string[];
  reducedMotion: boolean;
  onViewPhoto: (photoId: string) => void;
}

export const PhotoViewerApp: React.FC<PhotoViewerAppProps> = ({
  chapter,
  truthUnlocked,
  viewedPhotoIds,
  reducedMotion,
  onViewPhoto,
}) => {
  const availablePhotos = PHOTOGRAPHS.filter(
    (p) => !p.requiresTruth || truthUnlocked
  );
  const [selectedId, setSelectedId] = useState<string>(availablePhotos[0].id);
  const [glitchVariant, setGlitchVariant] = useState(false);

  const activePhoto =
    availablePhotos.find((p) => p.id === selectedId) ?? availablePhotos[0];

  useEffect(() => {
    onViewPhoto(activePhoto.id);
    // Subtle weirdness on revisited or unease/horror photos
    const shouldShowWeird =
      chapter === "unease" ||
      chapter === "horror" ||
      chapter === "truth" ||
      viewedPhotoIds.length >= 2;
    setGlitchVariant(shouldShowWeird && activePhoto.id === "photo_fairground");
  }, [activePhoto.id, chapter, viewedPhotoIds.length, onViewPhoto]);

  const handleSelectPhoto = (photoId: string) => {
    audioEngine.playClick();
    setSelectedId(photoId);
  };

  return (
    <div className="app-panel photo-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\PHOTOGRAPHS\RETROPIX.EXE</span>
        <span className="badge-tag">{availablePhotos.length} FILES</span>
      </div>

      <div className="photo-layout">
        <div className="photo-sidebar" role="listbox" aria-label="Saved photographs">
          {availablePhotos.map((photo) => {
            const isSelected = photo.id === activePhoto.id;
            return (
              <button
                key={photo.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`file-list-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => handleSelectPhoto(photo.id)}
              >
                <span className="file-icon" aria-hidden="true">
                  [IMG]
                </span>
                <span className="file-name">{photo.filename}</span>
              </button>
            );
          })}

          {!truthUnlocked && (
            <div className="locked-file-item" aria-label="Corrupted photograph locked">
              <span>[ERR]</span>
              <span>corrupted_04nov.bmp</span>
              <span className="locked-tag">DAMAGED</span>
            </div>
          )}
        </div>

        <div className="photo-stage">
          <div className="photo-meta-row">
            <strong>{activePhoto.title}</strong>
            <span className={glitchVariant ? "glitch-date" : "photo-date"}>
              {glitchVariant ? "04 NOV 1999 (?)" : activePhoto.dateLabel}
            </span>
          </div>

          <PixelPhotoCanvas
            sceneKey={activePhoto.sceneKey}
            glitchActive={glitchVariant}
            desaturated={chapter === "horror" || chapter === "truth"}
            reducedMotion={reducedMotion}
            alt={`${activePhoto.title}: ${activePhoto.caption}`}
          />

          <p className="photo-caption">
            {glitchVariant ? activePhoto.glitchCaption : activePhoto.caption}
          </p>
        </div>
      </div>
    </div>
  );
};
