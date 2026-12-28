import React, { useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowRight, CheckCircle2, Tag } from "lucide-react";
import { auth, FIREBASE_ENABLED, db, handleFirestoreError, OperationType } from "../lib/firebase";
import {
  BUDGET_OPTIONS,
  buildWhatsAppUrl,
  serializeEnquiryMessage,
  SERVICE_OPTIONS,
  VALID_PROMOS,
} from "../lib/enquiry";
import { EditorialReveal } from "./MotionPrimitives";
import { WhatsAppIcon } from "./WhatsAppButton";

function generateQuoteId() {
  return `qte_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function QuoteRequestSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredChannel: "WhatsApp",
    service: SERVICE_OPTIONS[0],
    budget: BUDGET_OPTIONS[0],
    promoCode: "HAUZRAL20",
    details: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedQuote, setSubmittedQuote] = useState(null);

  const promoKey = form.promoCode.trim().toUpperCase();
  const promoBenefit = VALID_PROMOS[promoKey] || "";

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "promoCode" ? value.toUpperCase() : value,
    }));
    if (error) setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim().slice(0, 120);
    const email = form.email.trim().toLowerCase().slice(0, 200);
    const phone = form.phone.trim().slice(0, 40);
    const details = form.details.trim();

    if (!name || !details) {
      setError("Please share your name and a short note about what you need.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (details.length < 15) {
      setError("Please write at least 15 characters describing your project or problem.");
      return;
    }

    setSubmitting(true);
    setError("");

    const quoteId = generateQuoteId();
    const path = `contacts/${quoteId}`;
    const serialized = serializeEnquiryMessage({
      source: "Quick Quote",
      status: "New",
      phone,
      preferredChannel: form.preferredChannel,
      budget: form.budget,
      promoCode: promoBenefit ? promoKey : "",
      body: details,
    });

    const canStore = FIREBASE_ENABLED && auth?.currentUser?.emailVerified && email === auth.currentUser.email?.toLowerCase();
    try {
      if (canStore) await setDoc(doc(db, "contacts", quoteId), {
        name,
        email,
        serviceType: form.service.slice(0, 80),
        message: serialized,
        createdAt: serverTimestamp(),
      });

      const waFollowUp = [
        `Hi Hauzral Technologies, I would like a quote. [Source: Homepage quote]`,
        `Name: ${name}`,
        email ? `Email: ${email}` : "",
        phone ? `Phone: ${phone}` : "",
        `Service: ${form.service}`,
        `Preferred reply: ${form.preferredChannel}`,
        form.budget !== "Not sure yet" ? `Budget: ${form.budget}` : "",
        promoBenefit ? `Promo code: ${promoKey} (${promoBenefit})` : "",
        `Summary: ${details.slice(0, 1600)}`,
      ]
        .filter(Boolean)
        .join("\n");

      setSubmittedQuote({
        name,
        stored: Boolean(canStore),
        service: form.service,
        preferredChannel: form.preferredChannel,
        promoKey: promoBenefit ? promoKey : "",
        waUrl: buildWhatsAppUrl(waFollowUp),
      });

      setForm({
        name: "",
        email: "",
        phone: "",
        preferredChannel: "WhatsApp",
        service: SERVICE_OPTIONS[0],
        budget: BUDGET_OPTIONS[0],
        promoCode: "HAUZRAL20",
        details: "",
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setError("Could not send your quote request right now. Please try WhatsApp instead.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section" id="quote">
      <EditorialReveal>
        <div className="split-section" style={{ alignItems: "stretch" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "24px" }}>
            <div>
              <p className="eyebrow">Free quote &amp; direct reply</p>
              <h2 style={{ fontSize: "clamp(2rem, 3.8vw, 3rem)", marginBottom: "14px" }}>
                Want a clear quote? <span className="highlight-accent">Reach us directly.</span>
              </h2>
              <p className="section-lead" style={{ marginBottom: "22px" }}>
                Leave only the details you want to share. Review and send your enquiry on WhatsApp. {FIREBASE_ENABLED && "Signed-in clients using their verified email can also save the request."}
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px", fontSize: "0.94rem", color: "var(--text-soft)" }}>
                <li style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <CheckCircle2 size={17} style={{ color: "var(--accent)", marginTop: "3px", flexShrink: 0 }} />
                  <span>Voluntary contact details — share email, WhatsApp, or both.</span>
                </li>
                <li style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <CheckCircle2 size={17} style={{ color: "var(--accent)", marginTop: "3px", flexShrink: 0 }} />
                  <span>You choose whether to send the prepared message.</span>
                </li>
                <li style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <CheckCircle2 size={17} style={{ color: "var(--accent)", marginTop: "3px", flexShrink: 0 }} />
                  <span>Includes free discovery scope &amp; applicable launch discount.</span>
                </li>
              </ul>
            </div>

            <div className="info-card" style={{ background: "var(--surface-tint)" }}>
              <p className="eyebrow" style={{ marginBottom: "6px" }}>
                Prefer an instant conversation?
              </p>
              <h3 style={{ margin: "0 0 8px", fontSize: "1.25rem" }}>Chat directly on WhatsApp</h3>
              <p style={{ margin: "0 0 18px", fontSize: "0.9rem" }}>
                Skip the form and message our team directly with your idea, timeline, or question.
              </p>
              <a
                href={buildWhatsAppUrl("Hi Hauzral Technologies, I'd like a quick quote for my project.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <WhatsAppIcon size={17} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          <article className="info-card">
            {submittedQuote ? (
              <div style={{ display: "grid", gap: "16px", padding: "12px 0" }}>
                <CheckCircle2 size={32} style={{ color: "var(--accent)" }} />
                <h3 style={{ margin: 0, fontSize: "1.55rem" }}>{submittedQuote.stored ? "Quote request received" : "Your quote message is ready"}</h3>
                <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.65 }}>
                  Thank you, <strong>{submittedQuote.name}</strong>. Your {submittedQuote.service} request is
                  {submittedQuote.stored ? "saved in our dashboard." : "prepared, not sent or stored."} {submittedQuote.promoKey ? `Code: ${submittedQuote.promoKey}.` : ""} Review the message before continuing on WhatsApp.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" }}>
                  <a
                    href={submittedQuote.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <WhatsAppIcon size={16} />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSubmittedQuote(null)}
                  >
                    Submit another quote
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 style={{ margin: "0 0 6px", fontSize: "1.45rem" }}>Request a free quote</h3>
                <p style={{ margin: "0 0 20px", fontSize: "0.88rem", color: "var(--muted)" }}>
                  Optional WhatsApp number lets us reply faster with a tailored estimate.
                </p>

                <form onSubmit={handleSubmit} className="form-grid" noValidate>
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
                    Preferred reply channel
                    <select name="preferredChannel" value={form.preferredChannel} onChange={handleChange}>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Phone call">Phone call</option>
                    </select>
                  </label>

                  <label>
                    Service needed
                    <select name="service" value={form.service} onChange={handleChange}>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Estimated budget
                    <select name="budget" value={form.budget} onChange={handleChange}>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="full-width">
                    Promo code (optional)
                    <input
                      name="promoCode"
                      type="text"
                      className="mono"
                      maxLength={24}
                      placeholder="HAUZRAL20"
                      value={form.promoCode}
                      onChange={handleChange}
                    />
                  </label>

                  {promoBenefit && (
                    <div
                      className="full-width mono"
                      style={{
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--offer-border)",
                        background: "var(--offer-bg)",
                        color: "var(--brass)",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                      }}
                    >
                      <Tag size={12} style={{ display: "inline", verticalAlign: "-2px", marginRight: "6px" }} />
                      {promoKey} applied — {promoBenefit}
                    </div>
                  )}

                  <label className="full-width">
                    What would you like us to build or fix?
                    <textarea
                      name="details"
                      rows={3}
                      maxLength={3000}
                      placeholder="Tell us about your goal, timeline, or problem..."
                      value={form.details}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <div className="full-width" style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? "Preparing..." : "Prepare quote request"}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </form>

                {error && (
                  <p role="alert" style={{ margin: "12px 0 0", color: "#b91c1c", fontSize: "0.86rem", fontWeight: 600 }}>
                    {error}
                  </p>
                )}
              </>
            )}
          </article>
        </div>
      </EditorialReveal>
    </section>
  );
}
