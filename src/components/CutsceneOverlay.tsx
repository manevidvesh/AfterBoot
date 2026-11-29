"use client";

import React, { useEffect, useState } from "react";
import {
  BOOT_CUTSCENE_LINES,
  FINAL_TARA_LINES,
  HORROR_CUTSCENE_BEATS,
  REVELATION_CUTSCENE_LINES,
} from "@/data/cutscenes";
import { PixelPhotoCanvas } from "@/components/PixelPhotoCanvas";
import { audioEngine } from "@/engine/audioEngine";
import { SceneMode } from "@/types/game";

interface CutsceneOverlayProps {
  sceneMode: SceneMode;
  reducedMotion: boolean;
  onEndingStepChange?: (step: number) => void;
  onCompleteBoot: () => void;
  onCompleteHorror: () => void;
  onCompleteRevelation: () => void;
  onCompleteEnding: () => void;
  onReplay: () => void;
  onReexplore: () => void;
}

export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({
  sceneMode,
  reducedMotion,
  onEndingStepChange,
  onCompleteBoot,
  onCompleteHorror,
  onCompleteRevelation,
  onCompleteEnding,
  onReplay,
  onReexplore,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [horrorFlashPhoto, setHorrorFlashPhoto] = useState(false);
  const [revelationStage, setRevelationStage] = useState<
    "freeze" | "photo" | "black" | "text"
  >("freeze");
  const [endingDialogueCount, setEndingDialogueCount] = useState(0);
  const [endingFadeBlack, setEndingFadeBlack] = useState(false);

  // Cutscene 1: Boot + Approach
  useEffect(() => {
    if (sceneMode !== "cutscene_boot") return;
    setStepIndex(0);

    const stepDelay = reducedMotion ? 260 : 520;
    const totalDelay = reducedMotion ? 1800 : 4200;

    const lineTimers = BOOT_CUTSCENE_LINES.map((_, idx) =>
      window.setTimeout(() => setStepIndex(idx + 1), idx * stepDelay)
    );
    const doneTimer = window.setTimeout(() => {
      onCompleteBoot();
    }, totalDelay);

    return () => {
      lineTimers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(doneTimer);
    };
  }, [sceneMode, reducedMotion, onCompleteBoot]);

  // Cutscene 3: Horror Escalation
  useEffect(() => {
    if (sceneMode !== "cutscene_horror") return;
    setStepIndex(0);
    setHorrorFlashPhoto(false);

    const scale = reducedMotion ? 0.55 : 1;
    const timers: number[] = [];

    HORROR_CUTSCENE_BEATS.forEach((beat, idx) => {
      timers.push(
        window.setTimeout(() => {
          setStepIndex(idx + 1);
          if (idx === 1) audioEngine.playGlitch();
          if (idx === 2) setHorrorFlashPhoto(true);
          if (idx === 3) {
            setHorrorFlashPhoto(false);
            audioEngine.playNotify(true);
          }
        }, beat.atMs * scale)
      );
    });

    timers.push(
      window.setTimeout(() => {
        onCompleteHorror();
      }, 6000 * scale)
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [sceneMode, reducedMotion, onCompleteHorror]);

  // Cutscene 4: Revelation & Shutdown
  useEffect(() => {
    if (sceneMode !== "cutscene_revelation") return;
    setRevelationStage("freeze");

    const scale = reducedMotion ? 0.55 : 1;
    const timers: number[] = [
      window.setTimeout(() => {
        audioEngine.playGlitch();
        setRevelationStage("photo");
      }, 1100 * scale),
      window.setTimeout(() => {
        audioEngine.playShutdown();
        setRevelationStage("black");
      }, 3600 * scale),
      window.setTimeout(() => {
        setRevelationStage("text");
      }, 4700 * scale),
      window.setTimeout(() => {
        onCompleteRevelation();
      }, 8600 * scale),
    ];

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [sceneMode, reducedMotion, onCompleteRevelation]);

  // Cutscene 5: Final Star Ending ("LOOK UP")
  useEffect(() => {
    if (sceneMode !== "cutscene_ending") return;
    setEndingDialogueCount(0);
    setEndingFadeBlack(false);
    onEndingStepChange?.(0);

    const timers: number[] = [];

    if (reducedMotion) {
      timers.push(window.setTimeout(() => onEndingStepChange?.(1), 1200));
      timers.push(window.setTimeout(() => onEndingStepChange?.(2), 2600));
      FINAL_TARA_LINES.forEach((_, idx) => {
        timers.push(
          window.setTimeout(() => {
            if (idx === 0) audioEngine.playStarChime();
            setEndingDialogueCount(idx + 1);
          }, 3600 + idx * 1200)
        );
      });
      timers.push(window.setTimeout(() => setEndingFadeBlack(true), 9200));
      timers.push(window.setTimeout(() => onCompleteEnding(), 10600));
    } else {
      // Timed smoothly with BedroomCanvas 22.5s choreography
      timers.push(
        window.setTimeout(() => {
          audioEngine.stopRainAmbient();
        }, 7600)
      );
      timers.push(
        window.setTimeout(() => {
          audioEngine.playStarChime();
        }, 10800)
      );
      FINAL_TARA_LINES.forEach((_, idx) => {
        timers.push(
          window.setTimeout(() => {
            setEndingDialogueCount(idx + 1);
          }, 13500 + idx * 1700)
        );
      });
      timers.push(window.setTimeout(() => setEndingFadeBlack(true), 21200));
      timers.push(window.setTimeout(() => onCompleteEnding(), 22800));
    }

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [sceneMode, reducedMotion, onEndingStepChange, onCompleteEnding]);

  const handleSkip = () => {
    audioEngine.playClick();
    if (sceneMode === "cutscene_boot") {
      onCompleteBoot();
    } else if (sceneMode === "cutscene_horror") {
      onCompleteHorror();
    } else if (sceneMode === "cutscene_revelation") {
      onCompleteRevelation();
    } else if (sceneMode === "cutscene_ending") {
      onCompleteEnding();
    }
  };

  if (sceneMode === "cutscene_boot") {
    return (
      <div className="cutscene-hud-layer" aria-live="polite">
        <div className="boot-caption-box">
          {BOOT_CUTSCENE_LINES.slice(0, stepIndex).map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <button
          type="button"
          className="skip-cutscene-btn"
          onClick={handleSkip}
          data-testid="skip-cutscene"
        >
          SKIP CUTSCENE
        </button>
      </div>
    );
  }

  if (sceneMode === "cutscene_horror") {
    return (
      <div
        className={`fullscreen-cutscene horror-cutscene ${
          !reducedMotion ? "with-scanlines" : ""
        }`}
        role="region"
        aria-label="Archive anomaly cutscene"
        aria-live="polite"
      >
        <div className="horror-center-card">
          {horrorFlashPhoto ? (
            <div className="horror-flash-wrap">
              <PixelPhotoCanvas
                sceneKey="fairground"
                glitchActive
                desaturated
                reducedMotion={reducedMotion}
                alt="Distorted memory photograph showing burnt-out string lights"
              />
              <p className="horror-photo-whisper">
                04 NOV 1999 — She isn&apos;t looking at the camera anymore.
              </p>
            </div>
          ) : (
            <div className="horror-log-feed">
              {HORROR_CUTSCENE_BEATS.slice(0, stepIndex).map((beat) => (
                <p key={beat.text} className="horror-beat-line">
                  &gt; {beat.text}
                </p>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="skip-cutscene-btn"
          onClick={handleSkip}
          data-testid="skip-cutscene"
        >
          SKIP CUTSCENE
        </button>
      </div>
    );
  }

  if (sceneMode === "cutscene_revelation") {
    return (
      <div
        className={`fullscreen-cutscene revelation-cutscene stage-${revelationStage}`}
        role="region"
        aria-label="System shutdown cutscene"
        aria-live="polite"
      >
        {revelationStage === "freeze" && (
          <div className="revelation-freeze-note">
            <p>FINAL TAPE COMPLETE. WRITING LOGS...</p>
          </div>
        )}

        {revelationStage === "photo" && (
          <div className="revelation-photo-wrap">
            <PixelPhotoCanvas
              sceneKey="dawn_window"
              desaturated
              reducedMotion={reducedMotion}
              alt="Last photograph: early morning hospital window sill with a hairpin and paper star"
            />
            <p className="revelation-caption">04 NOV 1999 — 06:18 AM</p>
          </div>
        )}

        {revelationStage === "text" && (
          <pre className="revelation-terminal">
            {REVELATION_CUTSCENE_LINES.join("\n")}
          </pre>
        )}

        <button
          type="button"
          className="skip-cutscene-btn"
          onClick={handleSkip}
          data-testid="skip-cutscene"
        >
          SKIP CUTSCENE
        </button>
      </div>
    );
  }

  if (sceneMode === "cutscene_ending") {
    return (
      <div
        className={`cutscene-hud-layer ending-hud ${
          endingFadeBlack ? "is-fading-black" : ""
        }`}
        aria-live="polite"
      >
        {endingDialogueCount > 0 && (
          <div className="ending-dialogue-box" data-testid="ending-dialogue">
            {FINAL_TARA_LINES.slice(0, endingDialogueCount).map((line, idx) => (
              <p
                key={line}
                className={idx === 0 ? "ending-speaker" : "ending-line"}
              >
                {line}
              </p>
            ))}
          </div>
        )}

        <button
          type="button"
          className="skip-cutscene-btn"
          onClick={handleSkip}
          data-testid="skip-cutscene"
        >
          SKIP CUTSCENE
        </button>
      </div>
    );
  }

  if (sceneMode === "end_card") {
    return (
      <div
        className="fullscreen-cutscene end-card-screen"
        data-testid="end-card"
        role="region"
        aria-label="AFTERBOOT ending"
      >
        <div className="end-card-inner">
          <p className="end-title">AFTERBOOT</p>
          <p className="end-subtitle">SOME MEMORIES NEVER LOG OUT.</p>
          <p className="end-dot">END.</p>

          <div className="end-card-actions">
            <a href="/" className="retro-btn retro-btn-primary">
              RETURN HOME (/)
            </a>
            <button type="button" className="retro-btn" onClick={onReplay}>
              REPLAY STORY
            </button>
            <button type="button" className="retro-btn" onClick={onReexplore}>
              REOPEN ARCHIVE
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
