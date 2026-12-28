import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy } from "lucide-react";
import { EditorialReveal } from "./MotionPrimitives";

const USD_TO_KES = 129;

const PACKAGES = [
  {
    id: "starter",
    name: "Starter Launch",
    tagline: "Best for local businesses, professionals & fast launches",
    service: "Web Development",
    code: "LAUNCH15",
    discountLabel: "15% off launch offer",
    oldKes: 30000,
    newKes: 25500,
    timeline: "2 – 3 weeks",
    features: [
      "Custom responsive website (up to 5 pages)",
      "Mobile-first UX & SEO essentials",
      "Direct contact, WhatsApp & inquiry capture",
      "Free discovery & launch handoff",
    ],
  },
  {
    id: "growth",
    name: "Growth System",
    tagline: "Most popular — full web platform + client workflows",
    service: "System Development",
    code: "HAUZRAL20",
    discountLabel: "20% off first project",
    oldKes: 75000,
    newKes: 60000,
    timeline: "3 – 5 weeks",
    featured: true,
    features: [
      "Full-stack web app, portal, or POS/CRM system",
      "User accounts, role permissions & database",
      "Admin dashboard & CSV/reporting tools",
      "Live 6-stage milestone tracking + 30-day support",
    ],
  },
  {
    id: "ai-bundle",
    name: "AI & Enterprise Bundle",
    tagline: "Save 25% when pairing custom Web + AI agents",
    service: "AI Development",
    code: "BUNDLE25",
    discountLabel: "25% off Web + AI bundle",
    oldKes: 140000,
    newKes: 105000,
    timeline: "4 – 7 weeks",
    features: [
      "Custom AI agent or LLM workflow (Zral AI grade)",
      "FastAPI/Node.js backend & scalable database",
      "Security hardening, auth audit & analytics",
      "Priority delivery & 60-day post-launch care",
    ],
  },
];

const EXTRA_PERKS = [
  { code: "HAUZRAL20", label: "20% off first project" },
  { code: "LAUNCH15", label: "15% off Starter web" },
  { code: "BUNDLE25", label: "25% off Web + AI bundle" },
  { code: "STARTUP10", label: "10% off students & startups" },
];

function formatCurrency(kes, currency) {
  if (currency === "USD") {
    const usd = Math.round(kes / USD_TO_KES / 5) * 5;
    return `$${usd.toLocaleString()}`;
  }
  return `KES ${kes.toLocaleString()}`;
}

export default function OffersSection() {
  const [currency, setCurrency] = useState("KES");
  const [copiedCode, setCopiedCode] = useState("");

  async function handleCopy(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 2000);
    } catch {
      setCopiedCode("");
    }
  }

  return (
    <section className="section" id="offers">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Transparent pricing &amp; discounts</p>
            <h2>
              Flexible packages with <span className="highlight-gold">real savings</span>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Offers currency"
            style={{
              display: "inline-flex",
              padding: "4px",
              borderRadius: "10px",
              border: "1px solid var(--border-strong)",
              background: "var(--surface)",
              gap: "2px",
            }}
          >
            {["KES", "USD"].map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={active}
                  className="mono"
                  style={{
                    position: "relative",
                    border: "none",
                    background: "transparent",
                    padding: "7px 14px",
                    borderRadius: "7px",
                    cursor: "pointer",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: active ? "var(--accent-ink)" : "var(--muted)",
                    zIndex: 1,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="offers-currency"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "7px",
                        background: "var(--accent)",
                        zIndex: -1,
                      }}
                    />
                  )}
                  {code}
                </button>
              );
            })}
          </div>
        </div>
      </EditorialReveal>

      <div className="pricing-grid">
        {PACKAGES.map((pkg, idx) => {
          const savedKes = pkg.oldKes - pkg.newKes;
          return (
            <EditorialReveal key={pkg.id} delay={idx * 0.06} y={18}>
              <article
                className={`pricing-card${pkg.featured ? " featured" : ""}`}
                style={{ height: "100%" }}
              >
                <div>
                  <p
                    className="mono"
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: pkg.featured ? "var(--accent)" : "var(--muted)",
                      margin: "0 0 10px",
                    }}
                  >
                    {pkg.featured ? `Most popular · ${pkg.discountLabel}` : pkg.discountLabel}
                  </p>
                  <h3 style={{ margin: "0 0 6px", fontSize: "1.5rem" }}>{pkg.name}</h3>
                  <p style={{ margin: "0 0 22px", fontSize: "0.9rem", color: "var(--muted)" }}>
                    {pkg.tagline}
                  </p>

                  <div style={{ marginBottom: "6px" }}>
                    <span className="price-strike">{formatCurrency(pkg.oldKes, currency)}</span>
                  </div>
                  <div className="price-main">{formatCurrency(pkg.newKes, currency)}</div>
                  <p className="savings-line" style={{ margin: "8px 0 0" }}>
                    Save {formatCurrency(savedKes, currency)} · Code {pkg.code} · {pkg.timeline}
                  </p>

                  <ul style={{ margin: "22px 0 0", padding: "20px 0 0", borderTop: "1px solid var(--border)", listStyle: "none", display: "grid", gap: "11px" }}>
                    {pkg.features.map((feat) => (
                      <li key={feat} style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "0.9rem", color: "var(--text-soft)" }}>
                        <Check size={15} style={{ color: "var(--accent)", marginTop: "3px", flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: "grid", gap: "8px" }}>
                  <Link
                    to="/contact"
                    state={{
                      service: pkg.service,
                      promoCode: pkg.code,
                      prefillMessage: `I'd like to claim the ${pkg.name} package (${formatCurrency(pkg.newKes, currency)}, down from ${formatCurrency(pkg.oldKes, currency)}) using discount code ${pkg.code}.`,
                    }}
                    className={pkg.featured ? "btn btn-primary" : "btn btn-secondary"}
                    style={{ width: "100%" }}
                  >
                    Claim {pkg.name}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            </EditorialReveal>
          );
        })}
      </div>

      <div className="promo-code-bar">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
          <strong style={{ fontSize: "0.9rem", color: "var(--text)" }}>Active promo codes:</strong>
          {EXTRA_PERKS.map((perk) => {
            const isCopied = copiedCode === perk.code;
            return (
              <button
                key={perk.code}
                type="button"
                onClick={() => handleCopy(perk.code)}
                className="mono"
                title={`Copy ${perk.code}`}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--offer-border)",
                  borderRadius: "8px",
                  padding: "6px 10px",
                  fontSize: "0.78rem",
                  color: "var(--text)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span style={{ fontWeight: 600, color: "var(--brass)" }}>{perk.code}</span>
                <span style={{ color: "var(--muted)" }}>{isCopied ? "Copied" : perk.label}</span>
                {isCopied ? <Check size={12} style={{ color: "var(--accent)" }} /> : <Copy size={12} style={{ color: "var(--muted)" }} />}
              </button>
            );
          })}
        </div>
        <Link to="/services#estimator" className="offer-strip-action">
          Apply in calculator
          <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}
