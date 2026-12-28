import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Tag } from "lucide-react";
import { EditorialReveal } from "./MotionPrimitives";

const USD_TO_KES = 129;

const PROMO_CODES = {
  HAUZRAL20: { percent: 20, label: "New Client Launch Offer" },
  LAUNCH15: { percent: 15, label: "Starter Launch Savings" },
  BUNDLE25: { percent: 25, label: "Web + AI Bundle Discount" },
  STARTUP10: { percent: 10, label: "Student & Early Startup Rate" },
};

const BASE_SERVICES = [
  { id: "Web Development", label: "Web Development", minKes: 20000, maxKes: 45000, weeks: 2 },
  { id: "System Development", label: "System Development", minKes: 55000, maxKes: 110000, weeks: 4 },
  { id: "AI Development", label: "AI Development", minKes: 45000, maxKes: 95000, weeks: 3 },
  { id: "Data Science", label: "Data Science", minKes: 35000, maxKes: 80000, weeks: 3 },
  { id: "Data Analysis", label: "Data Analysis", minKes: 15000, maxKes: 35000, weeks: 2 },
  { id: "Cybersecurity", label: "Cybersecurity", minKes: 25000, maxKes: 60000, weeks: 2 },
];

const TIERS = [
  { id: "mvp", label: "Focused MVP", multiplier: 1, weekBonus: 0, note: "Core workflows ready to launch and validate." },
  { id: "growth", label: "Growth Build", multiplier: 1.4, weekBonus: 1, note: "Full feature set with custom UX and polish." },
  { id: "scale", label: "Enterprise Scale", multiplier: 1.9, weekBonus: 3, note: "Multi-role architecture, audits, and SLA handoff." },
];

const ADDONS = [
  { id: "auth", label: "User auth & roles", costKes: 8000, weeks: 1 },
  { id: "dashboard", label: "Analytics dashboard", costKes: 12000, weeks: 1 },
  { id: "integrations", label: "M-Pesa / API integrations", costKes: 10000, weeks: 1 },
  { id: "support", label: "Post-launch support (30 days)", costKes: 7000, weeks: 0 },
];

function formatMoney(kesAmount, currency) {
  if (currency === "USD") {
    const usd = Math.round(kesAmount / USD_TO_KES / 5) * 5;
    return `$${usd.toLocaleString()}`;
  }
  return `KES ${kesAmount.toLocaleString()}`;
}

export default function ProjectEstimator() {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState("KES");
  const [serviceId, setServiceId] = useState(BASE_SERVICES[0].id);
  const [tierId, setTierId] = useState(TIERS[0].id);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [promoInput, setPromoInput] = useState("HAUZRAL20");
  const [copied, setCopied] = useState(false);

  const normalizedPromo = promoInput.trim().toUpperCase();
  const activePromo = PROMO_CODES[normalizedPromo] || null;

  function toggleAddon(id) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  const estimate = useMemo(() => {
    const base = BASE_SERVICES.find((s) => s.id === serviceId) || BASE_SERVICES[0];
    const tier = TIERS.find((t) => t.id === tierId) || TIERS[0];
    const addonCost = selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found ? found.costKes : 0);
    }, 0);
    const addonWeeks = selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found ? found.weeks : 0);
    }, 0);

    const rawMinKes = Math.round((base.minKes * tier.multiplier + addonCost) / 500) * 500;
    const rawMaxKes = Math.round((base.maxKes * tier.multiplier + addonCost) / 500) * 500;
    const discountPct = activePromo ? activePromo.percent : 0;
    const minKes = Math.round((rawMinKes * (1 - discountPct / 100)) / 500) * 500;
    const maxKes = Math.round((rawMaxKes * (1 - discountPct / 100)) / 500) * 500;
    const minWeeks = base.weeks + tier.weekBonus + addonWeeks;
    const maxWeeks = minWeeks + 2;

    return { base, tier, rawMinKes, rawMaxKes, minKes, maxKes, discountPct, minWeeks, maxWeeks };
  }, [serviceId, tierId, selectedAddons, activePromo]);

  function buildSummary() {
    const addonNames = selectedAddons
      .map((id) => ADDONS.find((a) => a.id === id)?.label)
      .filter(Boolean);
    const rangeLabel = `${formatMoney(estimate.minKes, currency)} – ${formatMoney(estimate.maxKes, currency)}`;
    return [
      `Interested in ${estimate.base.label} (${estimate.tier.label}).`,
      addonNames.length ? `Requested add-ons: ${addonNames.join(", ")}.` : "",
      activePromo ? `Applied discount code: ${normalizedPromo} (${activePromo.percent}% off).` : "",
      `Estimated window: ${estimate.minWeeks}-${estimate.maxWeeks} weeks (${rangeLabel}).`,
      "Let's discuss milestones and next steps.",
    ]
      .filter(Boolean)
      .join(" ");
  }

  function handleSendScope() {
    navigate("/contact", {
      state: {
        service: estimate.base.id,
        promoCode: activePromo ? normalizedPromo : "",
        prefillMessage: buildSummary(),
      },
    });
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="section" id="estimator">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Scope calculator</p>
            <h2>
              Project <span className="highlight-accent">estimator</span>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Select currency"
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
                      layoutId="estimator-currency"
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

      <EditorialReveal delay={0.08}>
        <div className="split-section">
          <article className="info-card" style={{ display: "grid", gap: "26px" }}>
            <div>
              <h3 style={{ margin: "0 0 14px", fontSize: "1.12rem" }}>
                <span className="mono" style={{ color: "var(--accent)", fontSize: "0.78rem", marginRight: "10px" }}>
                  01
                </span>
                Choose primary service
              </h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {BASE_SERVICES.map((service) => {
                  const active = serviceId === service.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setServiceId(service.id)}
                      className={active ? "btn btn-primary" : "btn btn-secondary"}
                      style={{ padding: "9px 15px", fontSize: "0.84rem" }}
                    >
                      {service.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="editorial-rule" />

            <div>
              <h3 style={{ margin: "0 0 14px", fontSize: "1.12rem" }}>
                <span className="mono" style={{ color: "var(--accent)", fontSize: "0.78rem", marginRight: "10px" }}>
                  02
                </span>
                Select delivery scope
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
                {TIERS.map((tier) => {
                  const active = tierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTierId(tier.id)}
                      className={active ? "btn btn-primary" : "btn btn-secondary"}
                      style={{
                        flexDirection: "column",
                        alignItems: "flex-start",
                        textAlign: "left",
                        padding: "16px",
                        borderRadius: "12px",
                        whiteSpace: "normal",
                        lineHeight: 1.4,
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: "0.92rem" }}>{tier.label}</span>
                      <span style={{ fontSize: "0.78rem", fontWeight: 400, opacity: 0.85, marginTop: "4px" }}>
                        {tier.note}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="editorial-rule" />

            <div>
              <h3 style={{ margin: "0 0 14px", fontSize: "1.12rem" }}>
                <span className="mono" style={{ color: "var(--accent)", fontSize: "0.78rem", marginRight: "10px" }}>
                  03
                </span>
                Optional modules
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: "10px" }}>
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={checked ? "btn btn-primary" : "btn btn-secondary"}
                      style={{
                        justifyContent: "space-between",
                        padding: "11px 14px",
                        borderRadius: "10px",
                        fontSize: "0.84rem",
                        whiteSpace: "normal",
                        textAlign: "left",
                      }}
                    >
                      <span>{addon.label}</span>
                      <span className="mono" style={{ fontSize: "0.75rem", opacity: 0.85, flexShrink: 0 }}>
                        +{formatMoney(addon.costKes, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          <article
            className="info-card"
            style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "22px" }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: "8px" }}>
                Estimated range ({currency})
              </p>

              {activePromo && (
                <div style={{ marginBottom: "4px" }}>
                  <span className="price-strike">
                    {formatMoney(estimate.rawMinKes, currency)} – {formatMoney(estimate.rawMaxKes, currency)}
                  </span>
                </div>
              )}

              <h3
                className="mono"
                style={{
                  margin: "0 0 8px",
                  fontSize: currency === "KES" ? "clamp(1.3rem, 2.2vw, 1.75rem)" : "clamp(1.55rem, 2.7vw, 2.15rem)",
                  color: "var(--accent)",
                  letterSpacing: "-0.02em",
                }}
              >
                {formatMoney(estimate.minKes, currency)} – {formatMoney(estimate.maxKes, currency)}
              </h3>

              {activePromo ? (
                <p className="savings-line" style={{ margin: "0 0 18px" }}>
                  <Tag size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: "5px" }} />
                  {activePromo.percent}% off applied ({activePromo.label})
                </p>
              ) : (
                <p className="mono" style={{ margin: "0 0 18px", fontSize: "0.82rem", color: "var(--muted)" }}>
                  Delivery window: {estimate.minWeeks} – {estimate.maxWeeks} weeks
                </p>
              )}

              <div style={{ marginBottom: "18px" }}>
                <label
                  htmlFor="promo-code-input"
                  style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-soft)", marginBottom: "6px" }}
                >
                  Discount / promo code
                </label>
                <input
                  id="promo-code-input"
                  type="text"
                  className="editorial-input mono"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter HAUZRAL20"
                />
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                  {Object.entries(PROMO_CODES).map(([code, meta]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setPromoInput(code)}
                      className="mono"
                      style={{
                        background: normalizedPromo === code ? "var(--offer-bg)" : "transparent",
                        border: `1px solid ${normalizedPromo === code ? "var(--brass)" : "var(--border)"}`,
                        borderRadius: "6px",
                        padding: "3px 8px",
                        fontSize: "0.72rem",
                        color: normalizedPromo === code ? "var(--brass)" : "var(--muted)",
                        cursor: "pointer",
                      }}
                    >
                      {code} (-{meta.percent}%)
                    </button>
                  ))}
                </div>
                {promoInput.trim() && !activePromo && (
                  <p style={{ margin: "6px 0 0", fontSize: "0.76rem", color: "#b91c1c" }}>
                    Code not recognized. Try HAUZRAL20, LAUNCH15, BUNDLE25, or STARTUP10.
                  </p>
                )}
              </div>

              <dl style={{ margin: 0, display: "grid", gap: "10px", fontSize: "0.88rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", paddingBottom: "10px", borderBottom: "1px solid var(--border)" }}>
                  <dt style={{ color: "var(--muted)" }}>Service</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>{estimate.base.label}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", paddingBottom: "10px", borderBottom: "1px solid var(--border)" }}>
                  <dt style={{ color: "var(--muted)" }}>Delivery window</dt>
                  <dd className="mono" style={{ margin: 0, fontWeight: 500 }}>
                    {estimate.minWeeks} – {estimate.maxWeeks} weeks
                  </dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <dt style={{ color: "var(--muted)" }}>Alternate currency</dt>
                  <dd className="mono" style={{ margin: 0, fontSize: "0.8rem", color: "var(--muted)" }}>
                    {currency === "USD"
                      ? `${formatMoney(estimate.minKes, "KES")} – ${formatMoney(estimate.maxKes, "KES")}`
                      : `${formatMoney(estimate.minKes, "USD")} – ${formatMoney(estimate.maxKes, "USD")}`}
                  </dd>
                </div>
              </dl>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              <button type="button" className="btn btn-primary" onClick={handleSendScope}>
                {activePromo ? `Lock in ${activePromo.percent}% off` : "Send scope to contact form"}
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCopySummary}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied estimate summary" : "Copy estimate summary"}
              </button>
              <p style={{ margin: 0, fontSize: "0.76rem", color: "var(--muted)", textAlign: "center" }}>
                Non-binding estimate{currency === "USD" ? ` · Indicative rate 1 USD ≈ ${USD_TO_KES} KES` : " · M-Pesa & bank payments accepted"}. Final quote confirmed after discovery.
              </p>
            </div>
          </article>
        </div>
      </EditorialReveal>
    </section>
  );
}
