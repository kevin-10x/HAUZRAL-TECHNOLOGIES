import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import {
  buildDefaultStages,
  db,
  formatTimestamp,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";
import { EDITORIAL_EASE, EditorialReveal } from "./MotionPrimitives";

function generateProjectId() {
  return `prj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function safeHttpUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : "";
}

function StageProgressBar({ stages }) {
  const total = stages.length;
  const completed = stages.filter((s) => s.status === "Completed").length;
  const inProgress = stages.findIndex((s) => s.status === "In progress");
  const pct = total ? Math.round(((completed + (inProgress !== -1 ? 0.5 : 0)) / total) * 100) : 0;

  return (
    <div style={{ marginBottom: "18px" }}>
      <div
        className="mono"
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.78rem",
          color: "var(--muted)",
          marginBottom: "8px",
        }}
      >
        <span>Delivery progress</span>
        <span style={{ color: "var(--accent)", fontWeight: 600 }}>{pct}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [draft, setDraft] = useState({
    title: project.title || "",
    summary: project.summary || "",
    budget: project.budget || "",
    timeline: project.timeline || "",
    requirements: project.requirements || "",
  });

  const stages = Array.isArray(project.stages) ? project.stages : [];
  const createdIso = formatTimestamp(project.createdAt);
  const canEdit = project.stageStatus !== "Deployment";

  useEffect(() => {
    if (!editing) {
      setDraft({
        title: project.title || "",
        summary: project.summary || "",
        budget: project.budget || "",
        timeline: project.timeline || "",
        requirements: project.requirements || "",
      });
    }
  }, [project, editing]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    const title = draft.title.trim().slice(0, 160);
    const summary = draft.summary.trim().slice(0, 3000);
    if (title.length < 2 || summary.length < 5) {
      setFeedback({ type: "error", text: "Title (2+ chars) and summary (5+ chars) are required." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "", text: "" });
    const path = `projects/${project.id}`;
    try {
      await updateDoc(doc(db, "projects", project.id), {
        title,
        summary,
        budget: draft.budget.trim().slice(0, 100),
        timeline: draft.timeline.trim().slice(0, 100),
        requirements: draft.requirements.trim().slice(0, 3000),
        updatedAt: serverTimestamp(),
      });
      setEditing(false);
      setFeedback({ type: "success", text: "Project brief updated." });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        setFeedback({ type: "error", text: "Unable to save changes right now." });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setSaving(true);
    const path = `projects/${project.id}`;
    try {
      await deleteDoc(doc(db, "projects", project.id));
    } catch (err) {
      setSaving(false);
      setConfirmDelete(false);
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        setFeedback({ type: "error", text: "Unable to delete this project." });
      }
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
      className="project-card"
      style={{ display: "flex", flexDirection: "column" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", marginBottom: "8px" }}>
        <h3 style={{ margin: 0, fontSize: "1.3rem" }}>{project.title}</h3>
        <span className="mono" style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--accent)", whiteSpace: "nowrap" }}>
          {project.stageStatus || "Discovery"}
        </span>
      </div>

      {!editing ? (
        <>
          <p style={{ margin: "0 0 12px", fontSize: "0.94rem", color: "var(--muted)", lineHeight: 1.6 }}>
            {project.summary}
          </p>

          {project.requirements && (
            <p style={{ margin: "0 0 12px", fontSize: "0.86rem", color: "var(--text-soft)", lineHeight: 1.55 }}>
              <strong>Notes:</strong> {project.requirements}
            </p>
          )}

          <div className="mono" style={{ fontSize: "0.76rem", color: "var(--brass)", marginBottom: "18px" }}>
            {[
              project.budget ? `Budget ${project.budget}` : "",
              project.timeline ? `Timeline ${project.timeline}` : "",
              createdIso
                ? new Date(createdIso).toLocaleDateString("en-KE", { year: "numeric", month: "short", day: "numeric" })
                : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </>
      ) : (
        <form onSubmit={handleSaveEdit} className="stack" style={{ marginBottom: "18px", marginTop: "8px" }}>
          <input
            type="text"
            className="editorial-input"
            maxLength={160}
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder="Project title"
            required
          />
          <textarea
            rows={3}
            className="editorial-input"
            maxLength={3000}
            value={draft.summary}
            onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
            placeholder="Project summary"
            required
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <input
              type="text"
              className="editorial-input"
              maxLength={100}
              value={draft.budget}
              onChange={(e) => setDraft((d) => ({ ...d, budget: e.target.value }))}
              placeholder="Budget (USD or KES)"
            />
            <input
              type="text"
              className="editorial-input"
              maxLength={100}
              value={draft.timeline}
              onChange={(e) => setDraft((d) => ({ ...d, timeline: e.target.value }))}
              placeholder="Target timeline"
            />
          </div>
          <textarea
            rows={2}
            className="editorial-input"
            maxLength={3000}
            value={draft.requirements}
            onChange={(e) => setDraft((d) => ({ ...d, requirements: e.target.value }))}
            placeholder="Additional requirements"
          />
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: "8px 16px", fontSize: "0.82rem" }}>
              {saving ? "Saving..." : "Save changes"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} style={{ padding: "8px 16px", fontSize: "0.82rem" }}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {stages.length > 0 && <StageProgressBar stages={stages} />}

      <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
        {stages.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setExpanded((v) => !v)}
            style={{ padding: "8px 14px", fontSize: "0.82rem" }}
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {expanded ? "Hide milestones" : "View milestones"}
          </button>
        )}

        {canEdit && !editing && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setEditing(true)}
            style={{ fontSize: "0.82rem" }}
          >
            <Pencil size={13} />
            Edit brief
          </button>
        )}

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => window.print()}
          style={{ fontSize: "0.82rem" }}
        >
          <Printer size={13} />
          Print
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setConfirmDelete(true)}
            style={{ fontSize: "0.82rem", color: "#b91c1c", marginLeft: "auto" }}
          >
            <Trash2 size={13} />
            Delete
          </button>
        ) : (
          <div style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={saving}
              onClick={handleDelete}
              style={{ padding: "6px 12px", fontSize: "0.78rem", color: "#b91c1c", borderColor: "#b91c1c" }}
            >
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmDelete(false)}
              style={{ padding: "6px 10px", fontSize: "0.78rem" }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {feedback.text && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          style={{
            margin: "12px 0 0",
            fontSize: "0.84rem",
            fontWeight: 600,
            color: feedback.type === "error" ? "#b91c1c" : "var(--accent)",
          }}
        >
          {feedback.text}
        </p>
      )}

      <AnimatePresence initial={false}>
        {expanded && stages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ display: "grid", gap: "10px", marginTop: "18px", paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
              {stages.map((stage, i) => {
                const isDone = stage.status === "Completed";
                const isActive = stage.status === "In progress";
                const deliverable = safeHttpUrl(stage.deliverableUrl);
                return (
                  <div key={stage.name} className={`stage-item${isActive ? " active" : ""}`}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "0.9rem" }}>
                        {isDone ? (
                          <CheckCircle2 size={15} style={{ color: "var(--accent)" }} />
                        ) : (
                          <Circle size={14} style={{ color: isActive ? "var(--brass)" : "var(--muted)" }} />
                        )}
                        <span className="mono" style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
                          0{i + 1}
                        </span>
                        {stage.name}
                      </span>
                      <span
                        className="mono"
                        style={{
                          fontSize: "0.74rem",
                          fontWeight: 600,
                          color: isDone || isActive ? "var(--accent)" : "var(--muted)",
                        }}
                      >
                        {stage.status}
                      </span>
                    </div>
                    <p style={{ margin: "6px 0 0", fontSize: "0.83rem", color: "var(--muted)" }}>
                      {stage.description}
                    </p>
                    {stage.note && (
                      <p style={{ margin: "8px 0 0", fontSize: "0.84rem", color: "var(--text-soft)", fontWeight: 500 }}>
                        Update: {stage.note}
                      </p>
                    )}
                    {deliverable && (
                      <a
                        href={deliverable}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          marginTop: "8px",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          color: "var(--accent)",
                          textDecoration: "none",
                        }}
                      >
                        Open shared deliverable
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function ProjectRequestForm({ user }) {
  const [form, setForm] = useState({
    title: "",
    summary: "",
    budget: "",
    timeline: "",
    requirements: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const title = form.title.trim().slice(0, 160);
    const summary = form.summary.trim().slice(0, 3000);

    if (title.length < 2 || summary.length < 5) {
      setStatus({ type: "error", text: "Please enter a valid project title and summary." });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "", text: "" });

    const projectId = generateProjectId();
    const path = `projects/${projectId}`;

    try {
      await setDoc(doc(db, "projects", projectId), {
        ownerId: user.uid,
        clientName: (user.name || user.email?.split("@")[0] || "Client").slice(0, 120),
        clientEmail: user.email.toLowerCase().slice(0, 200),
        ...(user.company ? { company: user.company.slice(0, 120) } : {}),
        title,
        summary,
        ...(form.budget.trim() ? { budget: form.budget.trim().slice(0, 100) } : {}),
        ...(form.timeline.trim() ? { timeline: form.timeline.trim().slice(0, 100) } : {}),
        ...(form.requirements.trim() ? { requirements: form.requirements.trim().slice(0, 3000) } : {}),
        stageStatus: "Discovery",
        stages: buildDefaultStages(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setStatus({ type: "success", text: "Project request submitted and synced live." });
      setForm({ title: "", summary: "", budget: "", timeline: "", requirements: "" });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setStatus({ type: "error", text: "Unable to submit project request right now." });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <EditorialReveal delay={0.08}>
      <article className="info-card no-print">
        <p className="eyebrow" style={{ marginBottom: "6px" }}>
          New engagement
        </p>
        <h3 style={{ marginTop: 0, marginBottom: "8px", fontSize: "1.6rem" }}>
          Submit a project brief
        </h3>
        <p style={{ color: "var(--muted)", fontSize: "0.94rem", marginTop: 0, marginBottom: "22px" }}>
          Describe what you would like to build and follow every milestone, note, and shared deliverable here.
        </p>

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <label className="full-width">
            Project title
            <input
              type="text"
              maxLength={160}
              placeholder="e.g. Clinic Appointment Platform"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </label>
          <label className="full-width">
            Project summary
            <textarea
              rows={4}
              maxLength={3000}
              placeholder="What problem does this project solve and who will use it?"
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              required
            />
          </label>
          <label>
            Budget (optional)
            <input
              type="text"
              maxLength={100}
              placeholder="e.g. $2,500 or KES 180,000"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            />
          </label>
          <label>
            Target timeline (optional)
            <input
              type="text"
              maxLength={100}
              placeholder="e.g. 6 weeks"
              value={form.timeline}
              onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))}
            />
          </label>
          <label className="full-width">
            Additional requirements (optional)
            <textarea
              rows={3}
              maxLength={3000}
              placeholder="Integrations, design preferences, or compliance requirements..."
              value={form.requirements}
              onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
            />
          </label>

          <div className="full-width">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit project request"}
            </button>
          </div>
        </form>

        {status.text && (
          <p
            role={status.type === "error" ? "alert" : "status"}
            style={{
              margin: "12px 0 0",
              fontSize: "0.9rem",
              fontWeight: 600,
              color: status.type === "error" ? "#b91c1c" : "var(--accent)",
            }}
          >
            {status.text}
          </p>
        )}
      </article>
    </EditorialReveal>
  );
}

export default function ClientPortalSection() {
  const { user, authReady } = useAuth();
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!authReady || !user?.uid) return undefined;
    setLoading(true);
    const path = "projects";
    const liveQuery = query(
      collection(db, path),
      where("ownerId", "==", user.uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
          .sort((a, b) => formatTimestamp(b.createdAt).localeCompare(formatTimestamp(a.createdAt)));
        setProjects(list);
        setLoadError("");
        setLoading(false);
      },
      (error) => {
        setLoadError("Could not load your projects right now.");
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Handled via UI message
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user?.uid]);

  const filteredProjects = useMemo(() => {
    if (filter === "Active") return projects.filter((p) => p.stageStatus !== "Deployment");
    if (filter === "Deployment") return projects.filter((p) => p.stageStatus === "Deployment");
    return projects;
  }, [projects, filter]);

  const displayName = user?.name || user?.email?.split("@")[0] || "Client";

  return (
    <section className="section">
      <EditorialReveal>
        <div className="section-header" style={{ marginBottom: "28px" }}>
          <div>
            <p className="eyebrow">Client workspace</p>
            <h1 style={{ fontSize: "clamp(2.2rem, 4.2vw, 3.4rem)", margin: 0 }}>
              Welcome, <span className="serif-italic">{displayName}</span>
            </h1>
          </div>
          <p className="section-lead">
            Submit briefs, edit project details before launch, and track every delivery stage and shared link live.
          </p>
        </div>
      </EditorialReveal>

      {projects.length > 0 && (
        <ul className="hero-metrics" style={{ marginBottom: "36px" }}>
          <li>
            <strong>{projects.length}</strong>
            <span>Total projects</span>
          </li>
          <li>
            <strong>{projects.filter((p) => p.stageStatus !== "Deployment").length}</strong>
            <span>Active in delivery</span>
          </li>
          <li>
            <strong>{projects.filter((p) => p.stageStatus === "Deployment").length}</strong>
            <span>In deployment</span>
          </li>
        </ul>
      )}

      {loading ? (
        <div className="info-card" style={{ textAlign: "center", padding: "36px", marginBottom: "28px" }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>Loading your projects...</p>
        </div>
      ) : loadError ? (
        <div className="info-card" style={{ marginBottom: "28px", color: "#b91c1c" }}>
          {loadError}
        </div>
      ) : projects.length > 0 ? (
        <div style={{ marginBottom: "40px" }}>
          <div className="filter-bar no-print" style={{ marginTop: 0 }}>
            <div className="filter-tabs" role="tablist" aria-label="Filter client projects">
              {["All", "Active", "Deployment"].map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
                    className={`filter-tab${active ? " active" : ""}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="portal-filter-indicator"
                        className="filter-tab-indicator"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {tab}
                  </button>
                );
              })}
            </div>
            <span className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
              {filteredProjects.length} shown
            </span>
          </div>

          <motion.div layout className="card-grid">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      ) : null}

      <ProjectRequestForm user={user} />
    </section>
  );
}
