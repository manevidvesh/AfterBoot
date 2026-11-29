import React from "react";

export default function HomePage() {
  return (
    <div className="home-root">
      <header className="home-topbar">
        <span className="home-brand">AFTERBOOT // NODE 1999</span>
        <span className="home-status-pill">HTTP 200 — ROOT</span>
      </header>

      <main className="home-main-minimal">
        <div className="home-terminal-card">
          <p className="home-eyebrow">INDEX /</p>
          <h1 className="home-title">404 — PAGE NOT FOUND</h1>
          <p className="home-lead-minimal">
            An old personal computer is still running behind every missing URL on this host.
          </p>
          <div className="home-cta-group">
            <a href="/something-that-does-not-exist" className="home-btn home-btn-primary">
              VISIT A MISSING ROUTE
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
