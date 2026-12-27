import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightCircle,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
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

function calculateProgress(stages = []) {
  if (!stages.length) return 0;
  const completed = stages.filter((s) => s.status === "Completed").length;
  const inProgress = stages.some((s) => s.status === "In progress") ? 0.5 : 0;
  return Math.round(((completed + inProgress) / stages.length) * 100);
}

function safeHttpUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : "";
}

function csvEscape(value) {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const content = [headers.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const { user, authReady, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState("projects");
  const [projects, setProjects] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [stageFilter, setStageFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmDeleteContactId, setConfirmDeleteContactId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [updates, setUpdates] = useState({});

  async function loadAdminData() {
    if (!isAdmin) return;
    setLoading(true);
    setMessage("");

    try {
      const [projSnap, contactSnap] = await Promise.all([
        getDocs(collection(db, "projects")),
        getDocs(collection(db, "contacts")),
      ]);

      const nextProjects = projSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => formatTimestamp(b.createdAt).localeCompare(formatTimestamp(a.createdAt)));
      const nextContacts = contactSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => formatTimestamp(b.createdAt).localeCompare(formatTimestamp(a.createdAt)));

      setProjects(nextProjects);
      setContacts(nextContacts);
      setUpdates({});
      setConfirmDeleteId(null);
      setConfirmDeleteContactId(null);
      setMessage(
        `Synced ${nextProjects.length} project${nextProjects.length === 1 ? "" : "s"} and ${nextContacts.length} inquir${nextContacts.length === 1 ? "y" : "ies"}.`
      );
    } catch (error) {
      setMessage("Unable to load admin records.");
      try {
        handleFirestoreError(error, OperationType.LIST, "projects/contacts");
      } catch {
        // Surfaced cleanly in message
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isAdmin]);

  async function updateProject(project) {
    const update = updates[project.id] || {};
    const currentStages = Array.isArray(project.stages) ? project.stages : [];
    const targetStageName = update.stageName || project.stageStatus || currentStages[0]?.name || "Discovery";
    const stageIndex = currentStages.findIndex((s) => s.name === targetStageName);
    if (stageIndex === -1) {
      setMessage("Select a valid stage.");
      return;
    }

    const rawUrl = (update.deliverableUrl ?? "").trim();
    if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
      setMessage("Deliverable URL must start with http:// or https://");
      return;
    }

    const now = new Date().toISOString();
    const nextStages = currentStages.map((stage, idx) => {
      if (idx < stageIndex) return { ...stage, status: "Completed", updatedAt: now };
      if (idx === stageIndex) {
        return {
          ...stage,
          status: update.status || "In progress",
          updatedAt: now,
          ...(update.note?.trim() ? { note: update.note.trim() } : stage.note ? { note: stage.note } : {}),
          ...(rawUrl ? { deliverableUrl: rawUrl } : stage.deliverableUrl ? { deliverableUrl: stage.deliverableUrl } : {}),
        };
      }
      return { ...stage, status: "Queued", updatedAt: now };
    });

    const path = `projects/${project.id}`;
    try {
      await updateDoc(doc(db, "projects", project.id), {
        stageStatus: targetStageName,
        stages: nextStages,
        updatedAt: serverTimestamp(),
      });
      setMessage(`Updated "${project.title}" to ${targetStageName}.`);
      await loadAdminData();
    } catch (error) {
      setMessage("Unable to update project stage.");
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        // Handled cleanly in message
      }
    }
  }

  async function handleDeleteProject(projectId) {
    const path = `projects/${projectId}`;
    try {
      await deleteDoc(doc(db, "projects", projectId));
      setConfirmDeleteId(null);
      setMessage("Project deleted.");
      await loadAdminData();
    } catch (error) {
      setMessage("Unable to delete project.");
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Handled cleanly in message
      }
    }
  }

  async function handleDeleteContact(contactId) {
    const path = `contacts/${contactId}`;
    try {
      await deleteDoc(doc(db, "contacts", contactId));
      setConfirmDeleteContactId(null);
      setMessage("Inquiry deleted.");
      await loadAdminData();
    } catch (error) {
      setMessage("Unable to delete inquiry.");
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Handled cleanly in message
      }
    }
  }

  async function handleConvertInquiry(inquiry) {
    const projectId = `prj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = `projects/${projectId}`;
    const serviceLabel = inquiry.serviceType || inquiry.service || "Project";

    try {
      await setDoc(doc(db, "projects", projectId), {
        ownerId: user.uid,
        clientName: (inquiry.name || "Client").slice(0, 120),
        clientEmail: (inquiry.email || "").toLowerCase().slice(0, 200),
        title: `${inquiry.name} — ${serviceLabel}`.slice(0, 160),
        summary: (inquiry.message || "Converted from contact inquiry.").slice(0, 3000),
        stageStatus: "Discovery",
        stages: buildDefaultStages(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveTab("projects");
      setMessage(`Converted "${inquiry.name}" inquiry into a project.`);
      await loadAdminData();
    } catch (error) {
      setMessage("Unable to convert inquiry to project.");
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Surfaced cleanly in message
      }
    }
  }

  function handleExportCsv() {
    if (activeTab === "projects") {
      downloadCsv(
        "hauzral-projects.csv",
        ["Title", "Client", "Email", "Stage", "Progress", "Budget", "Timeline", "Summary"],
        filteredProjects.map((p) => [
          p.title,
          p.clientName,
          p.clientEmail,
          p.stageStatus,
          `${calculateProgress(p.stages)}%`,
          p.budget || "",
          p.timeline || "",
          p.summary,
        ])
      );
    } else {
      downloadCsv(
        "hauzral-inquiries.csv",
        ["Name", "Email", "Service", "Date", "Message"],
        filteredContacts.map((c) => [
          c.name,
          c.email,
          c.serviceType || c.service || "",
          formatTimestamp(c.createdAt),
          c.message,
        ])
      );
    }
  }

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const stageMatch = stageFilter === "All" || p.stageStatus === stageFilter;
      const textMatch =
        !q ||
        (p.title || "").toLowerCase().includes(q) ||
        (p.clientName || "").toLowerCase().includes(q) ||
        (p.clientEmail || "").toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q);
      return stageMatch && textMatch;
    });
  }, [projects, stageFilter, searchQuery]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.serviceType || c.service || "").toLowerCase().includes(q) ||
        (c.message || "").toLowerCase().includes(q)
    );
  }, [contacts, searchQuery]);

  const stageNames = useMemo(() => {
    const set = new Set(["All"]);
    projects.forEach((p) => {
      if (p.stageStatus) set.add(p.stageStatus);
    });
    return Array.from(set);
  }, [projects]);

  if (!authReady) {
    return (
      <section className="section" style={{ textAlign: "center", padding: "64px 24px" }}>
        <p style={{ color: "var(--muted)" }}>Checking permissions...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="section" style={{ maxWidth: "520px", margin: "0 auto", textAlign: "center" }}>
        <p className="eyebrow">Restricted</p>
        <h2>Admin dashboard</h2>
        <p className="section-lead" style={{ margin: "0 auto 20px" }}>
          Sign in with your administrator Google account to manage client projects and inquiries.
        </p>
        <Link to="/login" state={{ from: "/admin" }} className="btn btn-primary">
          Sign in as admin
        </Link>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="section" style={{ maxWidth: "520px", margin: "0 auto", textAlign: "center" }}>
        <p className="eyebrow">Restricted</p>
        <h2>Admin access required</h2>
        <p className="section-lead" style={{ margin: "0 auto 20px" }}>
          Your account ({user.email}) does not have administrator permissions.
        </p>
        <Link to="/client-portal" className="btn btn-secondary">
          Open client portal
        </Link>
      </section>
    );
  }

  return (
    <section className="section">
      <EditorialReveal>
        <div className="section-header" style={{ marginBottom: "28px" }}>
          <div>
            <p className="eyebrow">Studio operations</p>
            <h1 style={{ fontSize: "clamp(2.2rem, 4.2vw, 3.4rem)", margin: 0 }}>
              Admin <span className="serif-italic">dashboard</span>
            </h1>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary" onClick={handleExportCsv} style={{ fontSize: "0.84rem", padding: "10px 16px" }}>
              <Download size={14} />
              Export CSV
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={loadAdminData}
              disabled={loading}
              style={{ fontSize: "0.84rem", padding: "10px 16px" }}
            >
              <RefreshCw size={14} className={loading ? "spin" : undefined} />
              {loading ? "Syncing..." : "Refresh"}
            </button>
          </div>
        </div>
      </EditorialReveal>

      <ul className="hero-metrics" style={{ marginBottom: "32px" }}>
        <li>
          <strong>{projects.length}</strong>
          <span>Active client projects</span>
        </li>
        <li>
          <strong>{contacts.length}</strong>
          <span>Contact inquiries</span>
        </li>
        <li>
          <strong>{projects.filter((p) => p.stageStatus === "Deployment").length}</strong>
          <span>In deployment</span>
        </li>
      </ul>

      <div className="filter-bar">
        <div className="filter-tabs" role="tablist" aria-label="Admin sections">
          {[
            { id: "projects", label: `Client Projects (${projects.length})` },
            { id: "inquiries", label: `Contact Inquiries (${contacts.length})` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`filter-tab${active ? " active" : ""}`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab-indicator"
                    className="filter-tab-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative", flex: "0 1 260px", minWidth: "200px" }}>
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === "projects" ? "Search projects..." : "Search inquiries..."}
            aria-label="Search admin records"
            style={{ paddingLeft: "36px", borderRadius: "999px" }}
          />
        </div>
      </div>

      {message && (
        <p className="mono" style={{ fontSize: "0.78rem", color: "var(--accent)", margin: "12px 0 0" }}>
          {message}
        </p>
      )}

      {activeTab === "projects" && (
        <>
          {stageNames.length > 1 && (
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "16px" }}>
              {stageNames.map((name) => {
                const active = stageFilter === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setStageFilter(name)}
                    className="mono"
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      color: active ? "var(--accent)" : "var(--muted)",
                      fontWeight: active ? 600 : 400,
                      textDecoration: active ? "underline" : "none",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          )}

          {filteredProjects.length > 0 ? (
            <motion.div layout className="card-grid" style={{ marginTop: "22px" }}>
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => {
                  const stages = Array.isArray(project.stages) ? project.stages : [];
                  const progress = calculateProgress(stages);
                  const currentStageName =
                    updates[project.id]?.stageName ||
                    (stages.find((s) => s.name === project.stageStatus)
                      ? project.stageStatus
                      : stages[0]?.name || "Discovery");
                  const activeStageObj = stages.find((s) => s.name === currentStageName);
                  const existingDeliverable = safeHttpUrl(activeStageObj?.deliverableUrl);
                  const isConfirming = confirmDeleteId === project.id;

                  return (
                    <motion.article
                      layout
                      key={project.id}
                      className="project-card"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px", marginBottom: "8px" }}>
                        <h3 style={{ margin: 0, fontSize: "1.2rem" }}>{project.title}</h3>
                        <span className="mono" style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--accent)", whiteSpace: "nowrap" }}>
                          {project.stageStatus} · {progress}%
                        </span>
                      </div>

                      <div className="progress-track" style={{ marginBottom: "14px" }}>
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                      </div>

                      <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: "0 0 8px" }}>
                        {project.summary}
                      </p>

                      <p className="mono" style={{ fontSize: "0.75rem", color: "var(--brass)", margin: "0 0 16px" }}>
                        {project.clientName} · {project.clientEmail}
                        {project.company ? ` · ${project.company}` : ""}
                      </p>

                      <div className="stack">
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <select
                            className="editorial-input"
                            value={currentStageName}
                            onChange={(e) =>
                              setUpdates((prev) => ({
                                ...prev,
                                [project.id]: { ...prev[project.id], stageName: e.target.value },
                              }))
                            }
                          >
                            {stages.map((stage) => (
                              <option key={stage.name} value={stage.name}>
                                {stage.name} — {stage.status}
                              </option>
                            ))}
                          </select>

                          <select
                            className="editorial-input"
                            value={updates[project.id]?.status || "In progress"}
                            onChange={(e) =>
                              setUpdates((prev) => ({
                                ...prev,
                                [project.id]: { ...prev[project.id], status: e.target.value },
                              }))
                            }
                          >
                            <option value="In progress">In progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>

                        <input
                          className="editorial-input"
                          value={updates[project.id]?.note || ""}
                          onChange={(e) =>
                            setUpdates((prev) => ({
                              ...prev,
                              [project.id]: { ...prev[project.id], note: e.target.value },
                            }))
                          }
                          placeholder="Add milestone note for the client (optional)"
                        />

                        <input
                          type="url"
                          className="editorial-input"
                          value={updates[project.id]?.deliverableUrl || ""}
                          onChange={(e) =>
                            setUpdates((prev) => ({
                              ...prev,
                              [project.id]: { ...prev[project.id], deliverableUrl: e.target.value },
                            }))
                          }
                          placeholder="Share deliverable URL (https://...)"
                        />

                        {existingDeliverable && (
                          <a
                            href={existingDeliverable}
                            target="_blank"
                            rel="noreferrer"
                            style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "0.8rem", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}
                          >
                            Current deliverable
                            <ExternalLink size={12} />
                          </a>
                        )}

                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                          <button
                            className="btn btn-primary"
                            type="button"
                            onClick={() => updateProject(project)}
                            style={{ flex: 1, fontSize: "0.84rem", padding: "10px 16px" }}
                          >
                            Update stage
                          </button>

                          {isConfirming ? (
                            <>
                              <button
                                className="btn btn-secondary"
                                type="button"
                                onClick={() => handleDeleteProject(project.id)}
                                style={{ fontSize: "0.82rem", padding: "10px 14px", color: "#b91c1c", borderColor: "#b91c1c" }}
                              >
                                Confirm
                              </button>
                              <button
                                className="btn btn-ghost"
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                style={{ fontSize: "0.82rem" }}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn btn-secondary"
                              type="button"
                              onClick={() => setConfirmDeleteId(project.id)}
                              style={{ fontSize: "0.84rem", padding: "10px 14px", color: "#b91c1c" }}
                              aria-label={`Delete ${project.title}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="info-card" style={{ marginTop: "20px", textAlign: "center", padding: "44px" }}>
              <p style={{ margin: 0, fontWeight: 600 }}>No matching projects</p>
              <p style={{ margin: "6px 0 0", fontSize: "0.88rem", color: "var(--muted)" }}>
                Client briefs and converted inquiries will appear here.
              </p>
            </div>
          )}
        </>
      )}

      {activeTab === "inquiries" && (
        filteredContacts.length > 0 ? (
          <motion.div layout className="card-grid" style={{ marginTop: "22px" }}>
            <AnimatePresence mode="popLayout">
              {filteredContacts.map((item) => {
                const dateIso = formatTimestamp(item.createdAt);
                const confirming = confirmDeleteContactId === item.id;
                return (
                  <motion.article
                    layout
                    key={item.id}
                    className="project-card"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px", marginBottom: "6px" }}>
                      <h3 style={{ margin: 0, fontSize: "1.2rem" }}>{item.name}</h3>
                      <span className="mono" style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                        {dateIso ? new Date(dateIso).toLocaleDateString() : ""}
                      </span>
                    </div>
                    <p className="mono" style={{ fontSize: "0.76rem", color: "var(--brass)", margin: "0 0 8px" }}>
                      {item.serviceType || item.service}
                    </p>
                    <p style={{ fontSize: "0.88rem", margin: "0 0 12px" }}>
                      <a href={`mailto:${item.email}`} style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
                        {item.email}
                      </a>
                    </p>
                    <p style={{ margin: "0 0 20px", fontSize: "0.92rem", whiteSpace: "pre-wrap", flex: 1 }}>
                      {item.message}
                    </p>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleConvertInquiry(item)}
                        style={{ fontSize: "0.82rem", padding: "9px 14px" }}
                      >
                        <ArrowRightCircle size={14} />
                        Convert to project
                      </button>

                      {confirming ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => handleDeleteContact(item.id)}
                            style={{ fontSize: "0.8rem", padding: "8px 12px", color: "#b91c1c", borderColor: "#b91c1c" }}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => setConfirmDeleteContactId(null)}
                            style={{ fontSize: "0.8rem" }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setConfirmDeleteContactId(item.id)}
                          style={{ fontSize: "0.82rem", color: "#b91c1c", marginLeft: "auto" }}
                          aria-label={`Delete inquiry from ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="info-card" style={{ marginTop: "20px", textAlign: "center", padding: "44px" }}>
            <p style={{ margin: 0, fontWeight: 600 }}>No matching inquiries</p>
            <p style={{ margin: "6px 0 0", fontSize: "0.88rem", color: "var(--muted)" }}>
              Messages submitted from the Contact page will appear here.
            </p>
          </div>
        )
      )}
    </section>
  );
}