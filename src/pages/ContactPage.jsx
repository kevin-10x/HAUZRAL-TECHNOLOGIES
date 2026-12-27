import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowUpRight, Tag } from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { EditorialReveal } from "../components/MotionPrimitives";

const SERVICE_OPTIONS = [
  "Web Development",
  "System Development",
  "AI Development",
  "Data Science",
  "Data Analysis",
  "Cybersecurity",
];

const VALID_PROMOS = {
  HAUZRAL20: "20% off first project",
  LAUNCH15: "15% off Starter Launch",
  BUNDLE25: "25% off Web + AI bundle",
  STARTUP10: "10% off student & startup rate",
};

function generateInquiryId() {
  return `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function ContactPage() {
  const location = useLocation();
  const [form, setForm] = useState({
    name: "",
    email: "",
    service: SERVICE_OPTIONS[0],
    promoCode: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const prefill = location.state?.prefillMessage;
    const prefillService = location.state?.service;
    const prefillPromo = location.state?.promoCode;
    if (prefill || prefillService || prefillPromo) {
      setForm((prev) => ({
        ...prev,
        service: prefillService || prev.service,
        promoCode: prefillPromo ? String(prefillPromo).toUpperCase() : prev.promoCode,
        message: prefill || prev.message,
      }));
    }
  }, [location.state]);

  const promoKey = form.promoCode.trim().toUpperCase();
  const promoBenefit = VALID_PROMOS[promoKey] || "";

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === "promoCode" ? value.toUpperCase() : value }));
    if (status.text) setStatus({ type: "", text: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim().slice(0, 120);
    const email = form.email.trim().toLowerCase().slice(0, 200);
    const service = form.service.slice(0, 80);
    const rawMsg = form.message.trim();
    const withPromo =
      promoBenefit && !rawMsg.toUpperCase().includes(promoKey)
        ? `[Promo: ${promoKey} — ${promoBenefit}]\n${rawMsg}`
        : rawMsg;
    const bodyText = withPromo.slice(0, 4000);

    if (!name || !email || !rawMsg) {
      setStatus({ type: "error", text: "Please fill in your name, email, and project details." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (bodyText.length < 20) {
      setStatus({ type: "error", text: "Please share at least 20 characters about your project." });
      return;
    }

    setSubmitting(true);
    setStatus({ type: "", text: "" });

    const inquiryId = generateInquiryId();
    const path = `contacts/${inquiryId}`;

    try {
      await setDoc(doc(db, "contacts", inquiryId), {
        name,
        email,
        serviceType: service,
        message: bodyText,
        createdAt: serverTimestamp(),
      });

      setStatus({
        type: "success",
        text: promoBenefit
          ? `Inquiry saved with ${promoKey} (${promoBenefit}). Our team will respond shortly.`
          : "Your inquiry has been saved. Our team will respond shortly.",
      });
      setForm({ name: "", email: "", service: SERVICE_OPTIONS[0], promoCode: "", message: "" });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setStatus({
          type: "error",
          text: "Could not submit your inquiry right now. Please try again.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Start a conversation</p>
            <h1 style={{ fontSize: "clamp(2.3rem, 4.6vw, 3.6rem)", margin: 0 }}>
              Tell us the problem. <span className="highlight-accent">We&apos;ll map the fix.</span>
            </h1>
          </div>
          <p className="section-lead">
            Share what you are building or fixing, apply your discount code, and get a clear roadmap and quote.
          </p>
        </div>
      </EditorialReveal>

      <div className="split-section">
        <EditorialReveal delay={0.06}>
          <article className="info-card">
            <h3>Send a project inquiry</h3>
            <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: "20px" }} noValidate>
              <label>
                Your name
                <input
                  name="name"
                  type="text"
                  maxLength={120}
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  maxLength={200}
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Primary service
                <select name="service" value={form.service} onChange={handleChange}>
                  {SERVICE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Promo / discount code (optional)
                <input
                  name="promoCode"
                  type="text"
                  className="mono"
                  maxLength={24}
                  placeholder="e.g. HAUZRAL20"
                  value={form.promoCode}
                  onChange={handleChange}
                />
              </label>

              {promoBenefit && (
                <div
                  className="full-width mono"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--offer-border)",
                    background: "var(--offer-bg)",
                    color: "var(--brass)",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  }}
                >
                  <Tag size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: "6px" }} />
                  {promoKey} active — {promoBenefit}
                </div>
              )}

              <label className="full-width">
                Problem or project details
                <textarea
                  name="message"
                  rows="5"
                  maxLength={4000}
                  placeholder="Tell us what bottleneck you want solved, key features, and target launch window..."
                  value={form.message}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="full-width" style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                <button className="btn btn-primary" type="submit" disabled={submitting}>
                  {submitting ? "Sending inquiry..." : promoBenefit ? `Send with ${promoKey}` : "Send inquiry"}
                </button>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                  {form.message.trim().length} / 20 min chars
                </span>
              </div>
            </form>

            {status.text && (
              <p
                role={status.type === "error" ? "alert" : "status"}
                style={{
                  marginTop: "14px",
                  marginBottom: 0,
                  fontWeight: 600,
                  fontSize: "0.92rem",
                  color: status.type === "error" ? "#b91c1c" : "var(--accent)",
                }}
              >
                {status.text}
              </p>
            )}
          </article>
        </EditorialReveal>

        <EditorialReveal delay={0.12}>
          <div className="stack">
            <article className="project-card">
              <h3>Direct contact</h3>
              <p style={{ marginBottom: "6px" }}>
                <a href="mailto:hauzraladamae@gmail.com" style={{ color: "var(--text)", textDecoration: "none", fontWeight: 600 }}>
                  hauzraladamae@gmail.com
                </a>
              </p>
              <p style={{ marginBottom: "6px" }}>
                <a href="tel:+254716606232" className="mono" style={{ color: "var(--text)", textDecoration: "none", fontWeight: 500, fontSize: "0.9rem" }}>
                  +254 716 606 232
                </a>
              </p>
              <p className="mono" style={{ fontSize: "0.78rem", margin: 0 }}>Eldoret, Kenya · Mon – Sat, 8:00 AM – 6:00 PM EAT</p>
            </article>

            <article className="project-card">
              <h3>Current discount codes</h3>
              <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "grid", gap: "8px", fontSize: "0.86rem" }}>
                {Object.entries(VALID_PROMOS).map(([code, desc]) => (
                  <li key={code} style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                    <button
                      type="button"
                      className="mono"
                      onClick={() => setForm((prev) => ({ ...prev, promoCode: code }))}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        color: "var(--brass)",
                        fontWeight: 600,
                      }}
                    >
                      {code}
                    </button>
                    <span style={{ color: "var(--muted)" }}>{desc}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="project-card">
              <h3>Unsure of scope?</h3>
              <p>Use the estimator on the Services page to calculate USD/KES pricing with discounts first.</p>
              <Link className="btn btn-secondary" to="/services#estimator">
                Open scope estimator
                <ArrowUpRight size={15} />
              </Link>
            </article>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}

export default ContactPage;
