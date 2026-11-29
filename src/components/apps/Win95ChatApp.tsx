"use client";

import React, { useState } from "react";
import { retrieveHistoricalConversation } from "@/engine/chatRetrieval";
import { audioEngine } from "@/engine/audioEngine";
import { ChatRetrievalResult } from "@/types/game";

interface Win95ChatAppProps {
  truthUnlocked: boolean;
}

const PROMPTS = [
  "Hey Tara.",
  "I miss you.",
  "What was our favourite song?",
  "Look up",
  "Why did you leave?",
];

export const Win95ChatApp: React.FC<Win95ChatAppProps> = ({ truthUnlocked }) => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ChatRetrievalResult>(() =>
    retrieveHistoricalConversation("I miss you.", truthUnlocked)
  );

  const search = (text: string) => {
    audioEngine.playClick();
    setResult(retrieveHistoricalConversation(text, truthUnlocked));
  };

  return (
    <div className="win95-app-col">
      <form
        className="win95-address-bar"
        onSubmit={(e) => {
          e.preventDefault();
          search(query);
        }}
      >
        <label htmlFor="win95-chat-input" className="win95-label">
          Search:
        </label>
        <input
          id="win95-chat-input"
          type="text"
          className="win95-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search archived messages (e.g. 'stars', 'song')..."
          maxLength={200}
        />
        <button type="submit" className="win95-btn" data-testid="win95-chat-search">
          SEARCH
        </button>
      </form>

      <div className="win95-tab-row">
        {PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            className="win95-btn"
            onClick={() => {
              setQuery(p);
              search(p);
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="win95-inset-box" data-testid="win95-chat-result">
        {result.matched && result.exchange ? (
          <div>
            <div className="tara-ex-date">{result.exchange.timestampHeader}</div>
            {result.exchange.messages.map((m) => (
              <div key={m.id} className={`tara-ex-line speaker-${m.sender.toLowerCase()}`}>
                <strong>{m.sender}:</strong> {m.text}
              </div>
            ))}
          </div>
        ) : (
          <div className="history-time">
            {result.fallbackLines?.join(" ") ?? "No matching conversation found."}
          </div>
        )}
      </div>
    </div>
  );
};
