import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, RefreshCw, Search, Star } from "lucide-react";
import { EDITORIAL_EASE, EditorialReveal } from "./MotionPrimitives";
import {
  CURATED_PROJECTS,
  mergeWithLiveGitHub,
  PROJECT_CATEGORIES,
  PROJECT_ORGS,
} from "../data/projects";
import { useGitHubRepos } from "../hooks/useGitHubRepos";
import CaseStudyDrawer from "./CaseStudyDrawer";

function ProjectsSection({ showHeading = true, featuredOnly = false }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: ghData, repos: ghRepos, loading: ghLoading, refresh: refreshGitHub } = useGitHubRepos();

  const [activeCategory, setActiveCategory] = useState("All");
  const [activeOrg, setActiveOrg] = useState("All orgs");
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  const allProjects = useMemo(
    () => mergeWithLiveGitHub(CURATED_PROJECTS, ghRepos),
    [ghRepos]
  );

  // Sync URL /work/:slug with drawer when visiting a direct case study link
  useEffect(() => {
    if (!featuredOnly && slug) {
      const matched = allProjects.find((p) => p.slug === slug);
      if (matched) {
        setSelectedProject(matched);
      }
    }
  }, [slug, allProjects, featuredOnly]);

  function openCaseStudy(project) {
    setSelectedProject(project);
    if (!featuredOnly) {
      navigate(`/work/${project.slug}`, { replace: false });
    }
  }

  function closeCaseStudy() {
    setSelectedProject(null);
    if (!featuredOnly && slug) {
      navigate("/work", { replace: true });
    }
  }

  const visibleProjects = useMemo(() => {
    if (featuredOnly) {
      return allProjects.filter((project) => project.featured);
    }
    const q = query.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesCat = activeCategory === "All" || project.category === activeCategory;
      const matchesOrg = activeOrg === "All orgs" || project.org === activeOrg;
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.text.toLowerCase().includes(q) ||
        project.stack.toLowerCase().includes(q) ||
        project.org.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q);
      return matchesCat && matchesOrg && matchesQuery;
    });
  }, [allProjects, activeCategory, activeOrg, query, featuredOnly]);

  const syncedTimeLabel = ghData?.syncedAt
    ? new Date(ghData.syncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <section className="section" id="work" style={{ paddingTop: showHeading ? undefined : "16px" }}>
      {showHeading && (
        <EditorialReveal>
          <div className="section-header">
            <div>
              <p className="eyebrow">Archive · {allProjects.length} public builds</p>
              <h2>
                Selected <span className="serif-italic">work</span>
              </h2>
            </div>
            <p className="section-lead">
              Live platforms and open repositories across healthcare, fintech, AI, logistics, education, and media.
            </p>
          </div>
        </EditorialReveal>
      )}

      {!featuredOnly && (
        <>
          {ghData && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                padding: "14px 18px",
                marginTop: "20px",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                background: "var(--surface-tint)",
              }}
            >
              <div className="mono" style={{ fontSize: "0.78rem", color: "var(--text-soft)", display: "flex", flexWrap: "wrap", gap: "16px" }}>
                <span>GitHub synced · {ghData.totalRepos} public repos</span>
                <span>{ghData.totalStars} stars</span>
                <span>{ghData.totalForks} forks</span>
                {ghData.topLanguages?.length > 0 && (
                  <span style={{ color: "var(--muted)" }}>
                    Top: {ghData.topLanguages.slice(0, 3).map((l) => l.name).join(", ")}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={refreshGitHub}
                disabled={ghLoading}
                className="btn btn-ghost mono"
                style={{ fontSize: "0.76rem", padding: "4px 8px" }}
              >
                <RefreshCw size={13} className={ghLoading ? "spin" : undefined} />
                {ghLoading ? "Syncing..." : syncedTimeLabel ? `Synced ${syncedTimeLabel}` : "Sync GitHub"}
              </button>
            </div>
          )}

          <div className="filter-bar">
            <div className="filter-tabs" role="tablist" aria-label="Filter projects by category">
              {PROJECT_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveCategory(category)}
                    className={`filter-tab${active ? " active" : ""}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="work-filter-indicator"
                        className="filter-tab-indicator"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {category}
                  </button>
                );
              })}
            </div>

            <div style={{ position: "relative", flex: "0 1 260px", minWidth: "210px" }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                  pointerEvents: "none",
                }}
              />
              <input
                type="search"
                className="editorial-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search repo, org, or stack..."
                aria-label="Search repositories and projects"
                style={{ paddingLeft: "36px", borderRadius: "999px" }}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              marginTop: "14px",
            }}
          >
            <p className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)", margin: 0 }}>
              Showing {visibleProjects.length} of {allProjects.length} public projects
              {activeCategory !== "All" ? ` · ${activeCategory}` : ""}
              {activeOrg !== "All orgs" ? ` · ${activeOrg}` : ""}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center" }}>
              {PROJECT_ORGS.map((org) => {
                const active = activeOrg === org;
                return (
                  <button
                    key={org}
                    type="button"
                    onClick={() => setActiveOrg(org)}
                    className="mono"
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      fontSize: "0.76rem",
                      color: active ? "var(--accent)" : "var(--muted)",
                      fontWeight: active ? 600 : 400,
                      textDecoration: active ? "underline" : "none",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    {org}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {visibleProjects.length === 0 ? (
        <div className="info-card" style={{ marginTop: "24px", textAlign: "center", padding: "48px 24px" }}>
          <p style={{ margin: "0 0 16px" }}>No repositories match your current filters.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setQuery("");
              setActiveCategory("All");
              setActiveOrg("All orgs");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.div layout className="card-grid">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project) => (
              <motion.article
                layout
                key={project.repo}
                className="project-card"
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                style={{ display: "flex", flexDirection: "column" }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--brass)",
                    marginBottom: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span>
                    {project.category} · {project.year}
                  </span>
                  {typeof project.stars === "number" && project.stars > 0 && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "var(--muted)" }}>
                      <Star size={12} style={{ color: "var(--brass)" }} />
                      {project.stars}
                    </span>
                  )}
                </div>

                <h3>
                  <button
                    type="button"
                    onClick={() => openCaseStudy(project)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      font: "inherit",
                      color: "inherit",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    {project.title}
                  </button>
                </h3>
                <p style={{ flex: 1, margin: "0 0 16px" }}>{project.text}</p>
                <div
                  className="mono"
                  style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "20px" }}
                >
                  {project.org} · {project.stack}
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={() => openCaseStudy(project)}
                    className="btn btn-primary"
                    style={{ fontSize: "0.82rem", padding: "9px 16px" }}
                  >
                    Case study
                  </button>
                  {project.live ? (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ fontSize: "0.82rem", padding: "9px 16px" }}
                    >
                      Live
                      <ArrowUpRight size={13} />
                    </a>
                  ) : (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ fontSize: "0.82rem", padding: "9px 16px" }}
                    >
                      GitHub
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {featuredOnly && (
        <EditorialReveal delay={0.1}>
          <div style={{ marginTop: "36px", display: "flex", justifyContent: "center" }}>
            <Link to="/work" className="btn btn-secondary">
              Explore all {allProjects.length} repositories &amp; builds
              <ArrowRight size={15} />
            </Link>
          </div>
        </EditorialReveal>
      )}

      <CaseStudyDrawer project={selectedProject} onClose={closeCaseStudy} />
    </section>
  );
}

export default ProjectsSection;
