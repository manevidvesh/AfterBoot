"use client";

import React, { useState } from "react";
import { retrieveHistoricalConversation } from "@/engine/chatRetrieval";
import { audioEngine } from "@/engine/audioEngine";
import { ChatRetrievalResult } from "@/types/game";

interface ChatArchiveAppProps {
  truthUnlocked: boolean;
  onRecordSearch: (foundSongClue: boolean) => void;
}

const QUICK_PROMPTS = [
  "Hey Tara.",
  "I miss you.",
  "How are you?",
  "What was our favourite song?",
  "I love you.",
  "Why did you leave?",
  "What happened on our last day?",
];

export const ChatArchiveApp: React.FC<ChatArchiveAppProps> = ({
  truthUnlocked,
  onRecordSearch,
}) => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ChatRetrievalResult>(() =>
    retrieveHistoricalConversation("I miss you.", truthUnlocked)
  );
  const [historyLabels, setHistoryLabels] = useState<string[]>(["I miss you."]);

  const runSearch = (queryText: string) => {
    audioEngine.playClick();
    const retrieved = retrieveHistoricalConversation(queryText, truthUnlocked);
    setResult(retrieved);

    const foundSongClue = retrieved.exchange?.id === "cassette_song";
    onRecordSearch(foundSongClue);

    if (queryText.trim()) {
      const short =
        queryText.trim().length > 36
          ? `${queryText.trim().slice(0, 33)}...`
          : queryText.trim();
      setHistoryLabels((prev) =>
        prev.includes(short) ? prev : [short, ...prev.slice(0, 4)]
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(input);
  };

  return (
    <div className="app-panel chat-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\CHAT_HISTORY\ARCHIVE_QUERY.EXE</span>
        <span className="badge-tag">READ-ONLY LOGS (1999)</span>
      </div>

      <form className="chat-search-form" onSubmit={handleSubmit}>
        <label htmlFor="chat-memory-input" className="sr-only">
          Type a phrase or question to search Tara and Dhruv&apos;s archived conversations
        </label>
        <input
          id="chat-memory-input"
          type="text"
          className="retro-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            audioEngine.playKeyTick();
          }}
          placeholder="Say something or search a memory (e.g. 'I miss you', 'favourite song')..."
          maxLength={300}
        />
        <button type="submit" className="retro-btn retro-btn-primary">
          SEARCH
        </button>
      </form>

      <div className="quick-chips" role="group" aria-label="Suggested memory queries">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="retro-chip"
            onClick={() => {
              setInput(prompt);
              runSearch(prompt);
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="chat-transcript-box" aria-live="polite">
        {result.displayQuery && (
          <div className="chat-query-echo">
            QUERY: <span className="query-echo-text">&quot;{result.displayQuery}&quot;</span>
          </div>
        )}

        {result.emptyQuery && result.fallbackLines && (
          <div className="chat-fallback-box">
            {result.fallbackLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}

        {!result.emptyQuery && !result.matched && result.fallbackLines && (
          <div className="chat-fallback-box" data-testid="chat-fallback">
            {result.fallbackLines.map((line) => (
              <p key={line} className="fallback-line">
                {line}
              </p>
            ))}
          </div>
        )}

        {result.matched && result.exchange && (
          <div className="chat-exchange" data-testid="chat-exchange">
            {result.locked && result.fallbackLines && (
              <div className="chat-lock-warning" role="status">
                {result.fallbackLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}

            <div className="exchange-header">
              <span>{result.exchange.timestampHeader}</span>
              <span className="exchange-title">{result.exchange.title}</span>
            </div>

            <div className="exchange-messages">
              {result.exchange.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-line chat-line-${msg.sender.toLowerCase()}`}
                >
                  <span className="chat-sender">{msg.sender}:</span>{" "}
                  <span className="chat-text">{msg.text}</span>
                </div>
              ))}
            </div>

            <div className="exchange-dhruv-note">
              <strong>DHRUV&apos;S NOTE:</strong> {result.exchange.dhruvNote}
            </div>
          </div>
        )}
      </div>

      {historyLabels.length > 0 && (
        <div className="chat-recent-strip">
          <span className="recent-label">RECENT QUERIES:</span>
          {historyLabels.map((item) => (
            <button
              key={item}
              type="button"
              className="retro-link-inline"
              onClick={() => {
                setInput(item);
                runSearch(item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
