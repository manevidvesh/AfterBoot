"use client";

import React, { useCallback, useEffect, useState } from "react";
import { audioEngine } from "@/engine/audioEngine";
import { BedroomCanvas } from "@/components/BedroomCanvas";
import { Win95Desktop } from "@/components/Win95Desktop";
import { CutsceneOverlay } from "@/components/CutsceneOverlay";

type ExperienceStage = "404_entry" | "desktop" | "cutscene_ending" | "end_card";

export const AfterbootShell: React.FC = () => {
  const [stage, setStage] = useState<ExperienceStage>("404_entry");
  const [missingPath, setMissingPath] = useState<string>("");
  const [muted, setMuted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [endingStep, setEndingStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setMissingPath(window.location.pathname || "/404");

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) setReducedMotion(true);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      audioEngine.stopAll();
    };
  }, []);

  useEffect(() => {
    audioEngine.setMuted(muted);
    if (!muted && (stage === "404_entry" || stage === "desktop")) {
      audioEngine.startRainAmbient();
    } else if (stage === "end_card") {
      audioEngine.stopRainAmbient();
    }
  }, [muted, stage]);

  const handleCompleteEnding = useCallback(() => {
    setStage("end_card");
  }, []);

  const handleReplay = useCallback(() => {
    audioEngine.stopAll();
    setStage("404_entry");
  }, []);

  const handleReexplore = useCallback(() => {
    setStage("desktop");
  }, []);

  return (
    <div
      className="afterboot-root"
      data-stage={stage}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <header className="persistent-404-bar">
        <div className="bar-left">
          <span className="status-404-badge" role="status">
            404 — PAGE NOT FOUND
          </span>
          {missingPath && (
            <span className="missing-path-text" title={missingPath}>
              <code>{missingPath}</code>
            </span>
          )}
        </div>

        <div className="bar-controls">
          <button
            type="button"
            className="bar-toggle-btn"
            aria-pressed={!muted}
            onClick={() => setMuted((m) => !m)}
            data-testid="mute-toggle"
          >
            {muted ? "SOUND: MUTED" : "SOUND: ON"}
          </button>

          <button
            type="button"
            className="bar-toggle-btn"
            aria-pressed={reducedMotion}
            onClick={() => setReducedMotion((r) => !r)}
            data-testid="reduced-motion-toggle"
          >
            {reducedMotion ? "MOTION: REDUCED" : "MOTION: FULL"}
          </button>

          <a href="/" className="bar-home-link" data-testid="home-link">
            HOME
          </a>
        </div>
      </header>

      <main className="afterboot-stage">
        {stage === "404_entry" && (
          <section className="entry-404-card" data-testid="entry-404">
            <p className="entry-404-code">HTTP 404</p>
            <h1 className="entry-404-title">PAGE NOT FOUND.</h1>
            {missingPath && (
              <p className="entry-404-url">
                Requested URL: <code>{missingPath}</code>
              </p>
            )}
            <p className="entry-404-desc">
              The page you requested is missing. Beneath it, an abandoned 1999 computer is still
              powered on.
            </p>
            <div className="entry-404-actions">
              <button
                type="button"
                className="home-btn home-btn-primary"
                onClick={() => {
                  audioEngine.playCrtBoot();
                  setStage("desktop");
                }}
                data-testid="investigate-btn"
              >
                INVESTIGATE COMPUTER
              </button>
              <a href="/" className="home-btn">
                EXIT TO HOME
              </a>
            </div>
          </section>
        )}

        {stage === "desktop" && (
          <Win95Desktop
            missingPath={missingPath}
            reducedMotion={reducedMotion}
            muted={muted}
            onTriggerEnding={() => setStage("cutscene_ending")}
          />
        )}

        {(stage === "cutscene_ending" || stage === "end_card") && (
          <div className="stage-viewport">
            <BedroomCanvas
              sceneMode={stage}
              reducedMotion={reducedMotion}
              endingStep={endingStep}
            />
            <CutsceneOverlay
              sceneMode={stage}
              reducedMotion={reducedMotion}
              onEndingStepChange={setEndingStep}
              onCompleteBoot={() => {}}
              onCompleteHorror={() => {}}
              onCompleteRevelation={() => {}}
              onCompleteEnding={handleCompleteEnding}
              onReplay={handleReplay}
              onReexplore={handleReexplore}
            />
          </div>
        )}
      </main>
    </div>
  );
};
