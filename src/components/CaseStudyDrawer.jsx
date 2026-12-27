import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitFork,
  Link2,
  Star,
  X,
} from "lucide-react";
import { EDITORIAL_EASE } from "./MotionPrimitives";

export default function CaseStudyDrawer({ project, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [project?.slug]);

  async function handleCopyLink() {
    if (!project) return;
    const url = `${window.location.origin}/work/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const updatedLabel = project?.updatedAt
    ? new Date(project.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const challengeText =
    project?.challenge ||
    `Deliver a focused, maintainable ${project?.category?.toLowerCase() || "software"} product under ${project?.org || "Hauzral"} that solves real operational workflows cleanly.`;

  const approachText =
    project?.approach ||
    `Engineered with ${project?.stack || "modern web tooling"} emphasizing clear domain modeling, responsive UX, and straightforward deployment.`;

  const highlights =
    project?.highlights?.length
      ? project.highlights
      : [
          `Maintained publicly under ${project?.org}`,
          `Primary stack: ${project?.stack}`,
          project?.live
            ? "Deployed live with source code open for review"
            : "Structured repository ready for iteration and deployment",
        ];

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(7, 17, 13, 0.56)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              zIndex: 1100,
            }}
            aria-hidden="true"
          />

          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} case study`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "min(560px, 100vw)",
              background: "var(--surface)",
              borderLeft: "1px solid var(--border-strong)",
              boxShadow: "var(--shadow)",
              zIndex: 1110,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                padding: "20px 28px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span className="mono" style={{ fontSize: "0.76rem", color: "var(--brass)" }}>
                {project.category} · {project.year}
                {project.discovered ? " · Live GitHub" : ""}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn btn-secondary"
                  style={{ padding: "7px 12px", fontSize: "0.78rem" }}
                  aria-label="Copy case study link"
                >
                  {copied ? <Check size={14} /> : <Link2 size={14} />}
                  {copied ? "Copied" : "Share"}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={onClose}
                  aria-label="Close case study"
                  style={{ width: "34px", height: "34px" }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "32px 28px", display: "grid", gap: "28px", alignContent: "start" }}>
              <div>
                <p className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 10px" }}>
                  {project.fullName || project.org}
                </p>
                <h2 style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.6rem)", margin: "0 0 14px" }}>
                  {project.title}
                </h2>
                <p style={{ color: "var(--text-soft)", fontSize: "1.02rem", lineHeight: 1.65, margin: 0 }}>
                  {project.text}
                </p>
              </div>

              {(project.synced || updatedLabel) && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "20px",
                    padding: "16px 0",
                    borderTop: "1px solid var(--border)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {typeof project.stars === "number" && (
                    <span className="mono" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text)" }}>
                      <Star size={14} style={{ color: "var(--brass)" }} />
                      {project.stars} stars
                    </span>
                  )}
                  {typeof project.forks === "number" && (
                    <span className="mono" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text)" }}>
                      <GitFork size={14} style={{ color: "var(--accent)" }} />
                      {project.forks} forks
                    </span>
                  )}
                  {updatedLabel && (
                    <span className="mono" style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                      Updated {updatedLabel}
                    </span>
                  )}
                </div>
              )}

              <div>
                <p className="eyebrow" style={{ marginBottom: "8px" }}>
                  The challenge
                </p>
                <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.65 }}>{challengeText}</p>
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: "8px" }}>
                  Architecture &amp; approach
                </p>
                <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.65 }}>{approachText}</p>
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: "12px" }}>
                  Key highlights
                </p>
                <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "10px", color: "var(--text-soft)", lineHeight: 1.55 }}>
                  {highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div style={{ paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
                <p className="eyebrow" style={{ marginBottom: "6px" }}>
                  Stack
                </p>
                <p className="mono" style={{ margin: 0, fontSize: "0.86rem", color: "var(--text)" }}>
                  {project.stack}
                </p>
              </div>
            </div>

            <div
              style={{
                padding: "18px 28px",
                borderTop: "1px solid var(--border)",
                background: "var(--bg-elevated)",
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ fontSize: "0.85rem", padding: "11px 18px" }}
                >
                  Live preview
                  <ArrowUpRight size={14} />
                </a>
              )}
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className={project.live ? "btn btn-secondary" : "btn btn-primary"}
                style={{ fontSize: "0.85rem", padding: "11px 18px" }}
              >
                View repository
                <ArrowUpRight size={14} />
              </a>
              <Link
                to="/contact"
                state={{
                  service: project.category === "AI & Tools" ? "AI Development" : "Web Development",
                  prefillMessage: `I reviewed the ${project.title} case study and would like to discuss building a similar solution.`,
                }}
                onClick={onClose}
                className="btn btn-ghost"
                style={{ fontSize: "0.85rem", marginLeft: "auto" }}
              >
                Build something similar
                <ArrowRight size={14} />
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
