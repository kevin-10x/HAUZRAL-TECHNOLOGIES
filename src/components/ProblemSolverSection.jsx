import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { EDITORIAL_EASE, EditorialReveal } from "./MotionPrimitives";

const PROBLEMS = [
  {
    id: "manual",
    label: "Manual work & messy spreadsheets",
    service: "System Development",
    headline: "Replace manual bottlenecks with one clean system",
    solution:
      "We turn repetitive paper logs, Excel sheets, and disconnected WhatsApp approvals into a fast web system built around your team's real workflow.",
    proofTitle: "Pharmacy POS & Kenya Highschool Management System",
    proofLink: "/work/pharmacy-pos",
    deliverables: [
      "Role-based staff dashboards & audit logs",
      "Automated stock, billing, or student records",
      "Mobile-ready interface for fast counter updates",
    ],
    timeline: "3 – 6 weeks",
    promo: "HAUZRAL20",
    oldPrice: "KES 65,000",
    newPrice: "KES 52,000",
  },
  {
    id: "leads",
    label: "Low online visibility & lost leads",
    service: "Web Development",
    headline: "Turn visitors into booked inquiries, automatically",
    solution:
      "We design conversion-focused websites with crisp messaging, instant estimators, fast loading on mobile networks, and frictionless inquiry capture.",
    proofTitle: "Hauzral Technologies & Hauzral Academy",
    proofLink: "/work/hauzral-technologies",
    deliverables: [
      "High-converting responsive marketing site",
      "Built-in lead capture & inquiry dashboard",
      "SEO structure, fast speeds, and analytics setup",
    ],
    timeline: "2 – 4 weeks",
    promo: "LAUNCH15",
    oldPrice: "KES 30,000",
    newPrice: "KES 25,500",
  },
  {
    id: "ai",
    label: "Need AI agents & smart automation",
    service: "AI Development",
    headline: "Put collaborative AI to work inside your product",
    solution:
      "From turning raw ideas into structured specs like Zral AI to building customer concierges, translators, and document assistants, we ship practical AI that saves hours every week.",
    proofTitle: "Zral AI & Law AI",
    proofLink: "/work/zral-ai",
    deliverables: [
      "Custom LLM workflows & structured prompt pipelines",
      "Server-side API security with usage controls",
      "Real databases & dashboards around your AI tool",
    ],
    timeline: "3 – 6 weeks",
    promo: "BUNDLE25",
    oldPrice: "KES 80,000",
    newPrice: "KES 60,000",
  },
  {
    id: "payments",
    label: "Disconnected sales, loans & logistics",
    service: "System Development",
    headline: "Connect orders, lending, dispatch & reporting",
    solution:
      "Stop jumping between tools to reconcile orders, borrower records, or deliveries. We architect end-to-end operational portals that keep money and goods traceable.",
    proofTitle: "Logistics Web & FinTech Start-Up",
    proofLink: "/work/logistics-web",
    deliverables: [
      "Customer tracking portals & status updates",
      "Order, loan, or dispatch pipelines with alerts",
      "Clean CSV exports & executive revenue views",
    ],
    timeline: "4 – 7 weeks",
    promo: "HAUZRAL20",
    oldPrice: "KES 70,000",
    newPrice: "KES 56,000",
  },
  {
    id: "data",
    label: "Data overload with zero clarity",
    service: "Data Analysis",
    headline: "See what is driving growth in one glance",
    solution:
      "We clean raw operational data, build predictive models when you need forecasting, and deliver interactive dashboards your team can actually act on.",
    proofTitle: "Loan Approval Project & Agri-Food",
    proofLink: "/work/loan-approval-project",
    deliverables: [
      "Data cleanup & automated reporting pipelines",
      "Interactive KPI & forecasting dashboards",
      "Python ML models tailored to your dataset",
    ],
    timeline: "2 – 4 weeks",
    promo: "LAUNCH15",
    oldPrice: "KES 20,000",
    newPrice: "KES 17,000",
  },
  {
    id: "security",
    label: "Outdated app or security concerns",
    service: "Cybersecurity",
    headline: "Harden, rescue, and modernize your software",
    solution:
      "Whether a project stalled, authentication feels fragile, or pages load slowly, we audit the codebase, patch vulnerabilities, and ship a reliable upgrade.",
    proofTitle: "Zral AI (Argon2 + JWT) & Firebase Rules",
    proofLink: "/work/zral-ai",
    deliverables: [
      "Auth, API & access-control security audit",
      "Performance & mobile responsiveness overhaul",
      "Clear remediation report and clean handoff",
    ],
    timeline: "1 – 3 weeks",
    promo: "STARTUP10",
    oldPrice: "KES 25,000",
    newPrice: "KES 22,500",
  },
];

export default function ProblemSolverSection() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(PROBLEMS[0].id);
  const [customProblem, setCustomProblem] = useState("");

  const active = PROBLEMS.find((p) => p.id === activeId) || PROBLEMS[0];

  function handleCustomSubmit(e) {
    e.preventDefault();
    const cleaned = customProblem.trim();
    if (!cleaned) return;
    navigate("/contact", {
      state: {
        service: "System Development",
        promoCode: "HAUZRAL20",
        prefillMessage: `Here is the challenge we need Hauzral to solve: ${cleaned}. Please let us know the fastest approach and apply the HAUZRAL20 launch discount.`,
      },
    });
  }

  return (
    <section className="section" id="problems">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Any problem, engineered</p>
            <h2>
              What is slowing your business down <span className="highlight-accent">right now?</span>
            </h2>
          </div>
          <p className="section-lead">
            Select a challenge below to see exactly how we solve it, real work we have shipped for similar needs, and your discounted starting rate.
          </p>
        </div>
      </EditorialReveal>

      <div className="problem-layout">
        <div className="problem-list" role="tablist" aria-label="Select a business problem">
          {PROBLEMS.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(item.id)}
                className={`problem-trigger${isActive ? " active" : ""}`}
              >
                <span>{item.label}</span>
                <ArrowRight size={16} style={{ opacity: isActive ? 1 : 0.45, flexShrink: 0 }} />
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="problem-detail-card"
          >
            <div>
              <p className="mono" style={{ fontSize: "0.76rem", color: "var(--brass)", margin: "0 0 10px", fontWeight: 600 }}>
                {active.service} · Typical turnaround {active.timeline}
              </p>
              <h3 style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)", margin: "0 0 12px" }}>
                {active.headline}
              </h3>
              <p style={{ margin: "0 0 22px", color: "var(--muted)", fontSize: "0.98rem", lineHeight: 1.65 }}>
                {active.solution}
              </p>

              <ul style={{ margin: "0 0 22px", padding: 0, listStyle: "none", display: "grid", gap: "10px" }}>
                {active.deliverables.map((line) => (
                  <li key={line} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "0.92rem", color: "var(--text-soft)" }}>
                    <Check size={16} style={{ color: "var(--accent)", marginTop: "3px", flexShrink: 0 }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "12px",
                  paddingTop: "18px",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.78rem", color: "var(--muted)", display: "block" }}>
                    Discounted starting build ({active.promo})
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginTop: "4px" }}>
                    <span className="price-strike">{active.oldPrice}</span>
                    <span className="price-main" style={{ fontSize: "1.65rem" }}>{active.newPrice}</span>
                  </div>
                </div>

                <Link
                  to={active.proofLink}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    color: "var(--accent)",
                    textDecoration: "none",
                  }}
                >
                  Proof: {active.proofTitle}
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Link
                to="/contact"
                state={{
                  service: active.service,
                  promoCode: active.promo,
                  prefillMessage: `I want to solve this problem: "${active.label}". Please share your plan and apply promo code ${active.promo}.`,
                }}
                className="btn btn-primary"
              >
                Solve this problem
                <ArrowRight size={15} />
              </Link>
              <Link to="/services#estimator" className="btn btn-secondary">
                Customize in estimator
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <form onSubmit={handleCustomSubmit} className="custom-problem-bar">
        <span style={{ fontWeight: 600, fontSize: "0.9rem", whiteSpace: "nowrap" }}>
          Different challenge?
        </span>
        <input
          type="text"
          className="editorial-input"
          value={customProblem}
          onChange={(e) => setCustomProblem(e.target.value)}
          placeholder="Describe any business or tech problem you want fixed..."
          aria-label="Describe a custom business problem"
          style={{ flex: "1 1 260px", background: "var(--surface)" }}
        />
        <button type="submit" className="btn btn-primary" disabled={!customProblem.trim()}>
          Get a custom fix + 20% off
          <ArrowRight size={15} />
        </button>
      </form>
    </section>
  );
}
