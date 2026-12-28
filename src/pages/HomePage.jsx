import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import HeroSection from "../components/HeroSection";
import ProblemSolverSection from "../components/ProblemSolverSection";
import OffersSection from "../components/OffersSection";
import ServicesSection from "../components/ServicesSection";
import ProjectsSection from "../components/ProjectsSection";
import QuoteRequestSection from "../components/QuoteRequestSection";
import { EditorialReveal, KineticRule } from "../components/MotionPrimitives";
import zralAiShowcase from "../assets/images/zral_ai_showcase_1798095565537.jpg";

const MARQUEE_ITEMS = [
  "Zral AI Agent Specs",
  "Web Platforms",
  "Pharmacy & Clinic Systems",
  "FinTech & Lending Tools",
  "Logistics & Dispatch",
  "Data & ML Automation",
  "School Management",
  "Security Audits",
];

const PROCESS_STEPS = [
  { step: "01", title: "Discovery", text: "Confirm business goals, target audience, and measurable success criteria." },
  { step: "02", title: "Planning", text: "Define architecture blueprint, delivery milestones, and sprint scope." },
  { step: "03", title: "Design", text: "Prepare interface layouts, user flows, and prototypes for client review." },
  { step: "04", title: "Development", text: "Build frontend, backend APIs, and data integrations with clean handoffs." },
  { step: "05", title: "Testing", text: "Validate responsiveness, security posture, and release quality checks." },
  { step: "06", title: "Deployment", text: "Launch to production with documentation and ongoing support." },
];

function HomePage() {
  const repeatedMarquee = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <>
      <HeroSection />

      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {repeatedMarquee.map((label, idx) => (
            <span key={`${label}-${idx}`} className="marquee-item">
              {label}
              <span className="marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      <ProblemSolverSection />

      <section className="section" id="zral-ai">
        <EditorialReveal>
          <div className="spotlight-dark">
            <div>
              <p className="eyebrow">Flagship build · Live &amp; open on GitHub</p>
              <h2 style={{ marginBottom: "16px", fontSize: "clamp(2rem, 3.8vw, 3rem)" }}>
                Introducing <span style={{ color: "#34d399" }}>Zral AI</span>
              </h2>
              <p style={{ fontSize: "1.02rem", lineHeight: 1.65, marginBottom: "22px" }}>
                An engineering design platform that turns raw software ideas into clear, professional
                technical specifications using collaborative AI agents—so teams build the right thing
                from day one.
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 28px", display: "grid", gap: "10px" }}>
                {[
                  "React, TypeScript, Vite & Tailwind CSS workspace dashboard",
                  "FastAPI backend with PostgreSQL, SQLAlchemy & Alembic migrations",
                  "Argon2 password hashing, JWT auth & workspace membership management",
                ].map((line) => (
                  <li key={line} style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "0.92rem", color: "#d5e5de" }}>
                    <Check size={16} style={{ color: "#34d399", marginTop: "3px", flexShrink: 0 }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                <a
                  href="https://hauzral-technologies.southafricanorth.cloudapp.azure.com/zral/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Open Zral AI
                  <ArrowUpRight size={15} />
                </a>
                <a
                  href="https://github.com/kevin-10x/ZRAL-AI"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    borderColor: "rgba(255,255,255,0.22)",
                    color: "#f3f7f5",
                  }}
                >
                  View on GitHub
                  <ArrowUpRight size={15} />
                </a>
                <Link
                  to="/work/zral-ai"
                  className="btn"
                  style={{
                    background: "transparent",
                    borderColor: "rgba(255,255,255,0.16)",
                    color: "#d5e5de",
                  }}
                >
                  Read case study
                </Link>
              </div>
            </div>

            <div className="spotlight-dark-media">
              <img
                src={zralAiShowcase}
                alt="Architectural isometric render of brushed obsidian and emerald glass modules representing Zral AI"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </EditorialReveal>
      </section>

      <OffersSection />

      <KineticRule />

      <section className="section">
        <EditorialReveal>
          <div className="art-feature">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", alignItems: "start" }}>
              <figure style={{ margin: 0 }}>
                <div
                  style={{
                    borderRadius: "18px",
                    overflow: "hidden",
                    border: "1px solid var(--border)",
                    boxShadow: "var(--shadow)",
                    aspectRatio: "3 / 4",
                    background: "var(--bg-elevated)",
                  }}
                >
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_7e827a9f.jpeg"
                    alt="Kevin Kipkoech Kimutai, CEO & Founder of Hauzral Technologies"
                    referrerPolicy="no-referrer"
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%", display: "block" }}
                  />
                </div>
              </figure>
              <figure style={{ margin: "24px 0 0" }}>
                <div
                  style={{
                    borderRadius: "18px",
                    overflow: "hidden",
                    border: "1px solid var(--border)",
                    boxShadow: "var(--shadow)",
                    aspectRatio: "3 / 4",
                    background: "var(--bg-elevated)",
                  }}
                >
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image__2__3204b271.jpeg"
                    alt="Kevin Kipkoech Kimutai, CEO & Founder of Hauzral Technologies editorial portrait"
                    referrerPolicy="no-referrer"
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%", display: "block" }}
                  />
                </div>
              </figure>
            </div>
            <div>
              <p className="eyebrow">Direct CEO-led partnership</p>
              <h2 style={{ marginBottom: "14px" }}>
                No agency black boxes—just <span className="highlight-accent">real builders</span>
              </h2>
              <p className="section-lead" style={{ marginBottom: "14px" }}>
                Work directly with <strong>Kevin Kipkoech Kimutai</strong>, CEO &amp; Founder of Hauzral
                Technologies. Kevin is a software engineering student at the University of Eastern Africa, Baraton. Work with our engineering team as we design your database, interface, and AI workflows—tracked
                live in your client portal.
              </p>
              <p className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "0 0 24px" }}>
                Kevin Kipkoech Kimutai · CEO, Founder &amp; Lead Engineer · Eldoret, Kenya
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                <Link className="btn btn-primary" to="/services#estimator">
                  Estimate your build
                  <ArrowRight size={15} />
                </Link>
                <Link className="btn btn-secondary" to="/about">
                  Meet the CEO
                </Link>
              </div>
            </div>
          </div>
        </EditorialReveal>
      </section>

      <section className="section" id="process" style={{ paddingTop: "16px" }}>
        <EditorialReveal>
          <div className="section-header">
            <div>
              <p className="eyebrow">How we deliver</p>
              <h2>
                A disciplined <span className="highlight-accent">six-stage</span> workflow
              </h2>
            </div>
            <p className="section-lead">
              Every project moves cleanly from Discovery to Deployment with live visibility in your client workspace.
            </p>
          </div>
        </EditorialReveal>

        <div className="process-list">
          {PROCESS_STEPS.map((item, index) => (
            <EditorialReveal key={item.step} delay={index * 0.05} y={16}>
              <article className="process-cell" style={{ height: "100%" }}>
                <span className="process-index">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            </EditorialReveal>
          ))}
        </div>
      </section>

      <KineticRule />
      <ServicesSection />
      <KineticRule />
      <ProjectsSection featuredOnly />

      <KineticRule />
      <QuoteRequestSection />
    </>
  );
}

export default HomePage;
