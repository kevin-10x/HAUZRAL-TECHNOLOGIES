import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowUpRight, Tag } from "lucide-react";
import { auth, FIREBASE_ENABLED, db, handleFirestoreError, OperationType } from "../lib/firebase";
import {
  BUDGET_OPTIONS,
  buildWhatsAppUrl,
  serializeEnquiryMessage,
  SERVICE_OPTIONS,
  VALID_PROMOS,
  WHATSAPP_DISPLAY,
} from "../lib/enquiry";
import { WhatsAppLinkButton } from "../components/WhatsAppButton";
import { EditorialReveal } from "../components/MotionPrimitives";

function generateInquiryId() {
  return `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function ContactPage() {
  const location = useLocation();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredChannel: "Email",
    service: SERVICE_OPTIONS[0],
    budget: BUDGET_OPTIONS[0],
    promoCode: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [lastSubmitted, setLastSubmitted] = useState(null);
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
    const phone = form.phone.trim().slice(0, 40);
    const preferredChannel = form.preferredChannel || "Email";
    const service = form.service.slice(0, 80);
    const budget = form.budget || BUDGET_OPTIONS[0];
    const rawMsg = form.message.trim();

    if (!name || !rawMsg) {
      setStatus({ type: "error", text: "Please fill in your name and project details." });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (rawMsg.length < 20) {
      setStatus({ type: "error", text: "Please share at least 20 characters about your project." });
      return;
    }

    const bodyText = serializeEnquiryMessage({
      source: "Contact Form",
      status: "New",
      phone,
      preferredChannel,
      budget,
      promoCode: promoBenefit ? promoKey : "",
      body: rawMsg,
    });

    setSubmitting(true);
    setStatus({ type: "", text: "" });
    setLastSubmitted(null);

    const inquiryId = generateInquiryId();
    const path = `contacts/${inquiryId}`;

    const canStore = FIREBASE_ENABLED && auth?.currentUser?.emailVerified && email === auth.currentUser.email?.toLowerCase();
    try {
      if (canStore) await setDoc(doc(db, "contacts", inquiryId), {
        name,
        email,
        serviceType: service,
        message: bodyText,
        createdAt: serverTimestamp(),
      });

      setLastSubmitted({
        name,
        service,
        budget,
        message: ["Hi Hauzral Technologies, I would like to enquire. [Source: Contact form]", `Name: ${name}`, email ? `Email: ${email}` : "", phone ? `Phone: ${phone}` : "", `Service: ${service}`, `Preferred reply: ${preferredChannel}`, `Budget: ${budget}`, promoBenefit ? `Promo: ${promoKey}` : "", `Details: ${rawMsg.slice(0, 1600)}`].filter(Boolean).join("\n"),
        promoCode: promoBenefit ? promoKey : "",
      });
      setStatus({
        type: "success",
        text: canStore ? "Your enquiry is saved. You can also review and send the WhatsApp message." : "Your message is ready. Nothing has been sent or stored. Continue on WhatsApp to review and send.",
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        preferredChannel: "Email",
        service: SERVICE_OPTIONS[0],
        budget: BUDGET_OPTIONS[0],
        promoCode: "",
        message: "",
      });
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
            <h3>Prepare a project enquiry</h3>
            <p>Review and send your message on WhatsApp. {FIREBASE_ENABLED && "Signed-in clients using their verified email can also save the enquiry."}</p>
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
                Email address (optional)
                <input
                  name="email"
                  type="email"
                  maxLength={200}
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </label>

              <label>
                WhatsApp / Phone (optional)
                <input
                  name="phone"
                  type="tel"
                  maxLength={40}
                  placeholder="+254 7XX XXX XXX"
                  value={form.phone}
                  onChange={handleChange}
                />
              </label>

              <label>
                Preferred contact
                <select name="preferredChannel" value={form.preferredChannel} onChange={handleChange}>
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Phone call">Phone call</option>
                </select>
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
                Estimated budget
                <select name="budget" value={form.budget} onChange={handleChange}>
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="full-width">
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
                  {submitting ? "Preparing..." : promoBenefit ? `Prepare with ${promoKey}` : "Prepare enquiry"}
                </button>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                  {form.message.trim().length} / 20 min chars
                </span>
              </div>
            </form>

            {status.text && (
              <div style={{ marginTop: "14px", display: "grid", gap: "12px" }}>
                <p
                  role={status.type === "error" ? "alert" : "status"}
                  style={{
                    margin: 0,
                    fontWeight: 600,
                    fontSize: "0.92rem",
                    color: status.type === "error" ? "#b91c1c" : "var(--accent)",
                  }}
                >
                  {status.text}
                </p>
                {status.type === "success" && lastSubmitted && (
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <WhatsAppLinkButton
                      label="Continue on WhatsApp"
                      message={lastSubmitted.message}
                      style={{ fontSize: "0.86rem", padding: "10px 16px" }}
                    />
                  </div>
                )}
              </div>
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
              <p style={{ marginBottom: "10px" }}>
                <a href="tel:+254716606232" className="mono" style={{ color: "var(--text)", textDecoration: "none", fontWeight: 500, fontSize: "0.9rem" }}>
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
              <div style={{ marginBottom: "12px" }}>
                <WhatsAppLinkButton
                  label="Chat on WhatsApp"
                  message="Hi Hauzral Technologies, I'd like to discuss a project or ask for a quote."
                  style={{ width: "100%", justifyContent: "center", fontSize: "0.88rem", padding: "11px 16px" }}
                />
              </div>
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
