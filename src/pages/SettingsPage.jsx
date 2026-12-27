import React, { useState, useEffect } from "react";
import { useTheme } from "../components/ThemeProvider";
import { EditorialReveal } from "../components/MotionPrimitives";

const DEFAULT_ACCENT = "#0e6e4e";
const ACCENT_PRESETS = [
  { name: "Moss", hex: "#0e6e4e" },
  { name: "Jade", hex: "#1f8a64" },
  { name: "Brass", hex: "#b67b28" },
  { name: "Slate", hex: "#355c7d" },
  { name: "Terracotta", hex: "#a64b3b" },
];

function SettingsPage() {
  const { isDark, toggleTheme } = useTheme();
  const [accent, setAccent] = useState(() => {
    return localStorage.getItem("custom-accent") || DEFAULT_ACCENT;
  });

  useEffect(() => {
    if (accent === DEFAULT_ACCENT) {
      document.documentElement.style.removeProperty("--accent");
      localStorage.removeItem("custom-accent");
    } else {
      document.documentElement.style.setProperty("--accent", accent);
      localStorage.setItem("custom-accent", accent);
    }
  }, [accent]);

  const resetAccent = () => {
    setAccent(DEFAULT_ACCENT);
  };

  return (
    <section className="section">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Preferences</p>
            <h2>
              Workspace <span className="serif-italic">settings</span>
            </h2>
          </div>
          <p className="section-lead">
            Configure your appearance theme and highlight tone across the interface.
          </p>
        </div>
      </EditorialReveal>

      <div className="card-grid">
        <EditorialReveal delay={0.04}>
          <article className="info-card" style={{ height: "100%" }}>
            <h3>Appearance</h3>
            <p>Switch between warm alabaster paper and nocturnal ink dark themes.</p>
            <div style={{ marginTop: "20px" }}>
              <button className="btn btn-primary" type="button" onClick={toggleTheme}>
                Switch to {isDark ? "Light Mode" : "Dark Mode"}
              </button>
            </div>
          </article>
        </EditorialReveal>

        <EditorialReveal delay={0.08}>
          <article className="info-card" style={{ height: "100%" }}>
            <h3>Brand Accent</h3>
            <p>Choose a highlight color applied across interactive links, underlines, and progress lines.</p>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.name}
                  aria-label={`Set accent color to ${preset.name}`}
                  onClick={() => setAccent(preset.hex)}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border: accent === preset.hex ? "3px solid var(--text)" : "1px solid var(--border)",
                    background: preset.hex,
                    cursor: "pointer",
                    transition: "transform 0.15s ease",
                  }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom accent color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                style={{
                  width: "36px",
                  height: "36px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  background: "transparent",
                }}
              />
            </div>
            <p className="mono" style={{ fontSize: "0.78rem", marginTop: "12px", color: "var(--muted)" }}>
              Active: {accent.toUpperCase()}
            </p>
            <button className="btn btn-secondary" type="button" onClick={resetAccent} style={{ marginTop: "14px" }}>
              Reset to Moss
            </button>
          </article>
        </EditorialReveal>

        <EditorialReveal delay={0.12}>
          <article className="info-card" style={{ height: "100%" }}>
            <h3>Saved locally</h3>
            <p>Theme and accent color selections are remembered automatically in your browser.</p>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                localStorage.removeItem("custom-accent");
                setAccent(DEFAULT_ACCENT);
              }}
              style={{ marginTop: "20px" }}
            >
              Restore default appearance
            </button>
          </article>
        </EditorialReveal>
      </div>
    </section>
  );
}

export default SettingsPage;
