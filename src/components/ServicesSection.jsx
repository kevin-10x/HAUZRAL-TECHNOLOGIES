import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { EditorialReveal } from "./MotionPrimitives";

const services = [
  {
    index: "01",
    title: "Web Development",
    text: "Building fast, modern, responsive, and search-optimized web applications tailored to your business goals.",
  },
  {
    index: "02",
    title: "System Development",
    text: "Designing scalable, efficient, and robust backend systems and custom software architectures.",
  },
  {
    index: "03",
    title: "AI Development",
    text: "Integrating intelligent solutions, machine learning datasets, and LLM architectures into digital products.",
  },
  {
    index: "04",
    title: "Data Science",
    text: "Preparing datasets, building machine learning models, and turning complex data into predictive power.",
  },
  {
    index: "05",
    title: "Data Analysis",
    text: "Synthesizing raw operational data into clear, interactive dashboards and strategic insights.",
  },
  {
    index: "06",
    title: "Cybersecurity",
    text: "Securing codebases, protecting user authentication portals, and preventing web system vulnerabilities.",
  },
];

function ServicesSection() {
  return (
    <section className="section" id="services">
      <EditorialReveal>
        <div className="section-header">
          <div>
            <p className="eyebrow">Capabilities</p>
            <h2>
              Services built for <span className="serif-italic">momentum</span>
            </h2>
          </div>
          <p className="section-lead">
            We blend strategy, design, and data engineering so your product ships cleanly and scales gracefully.
          </p>
        </div>
      </EditorialReveal>

      <div className="card-grid">
        {services.map((service, idx) => (
          <EditorialReveal key={service.title} delay={idx * 0.055} y={20}>
            <article className="project-card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <span
                className="mono"
                style={{ fontSize: "0.78rem", color: "var(--brass)", marginBottom: "14px", display: "block" }}
              >
                {service.index}
              </span>
              <h3>{service.title}</h3>
              <p style={{ flex: 1, margin: "0 0 22px" }}>{service.text}</p>
              <Link
                to="/contact"
                state={{
                  service: service.title,
                  prefillMessage: `I'd like to discuss a ${service.title} project with Hauzral Technologies.`,
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  color: "var(--accent)",
                  textDecoration: "none",
                }}
              >
                Start an inquiry
                <ArrowUpRight size={15} />
              </Link>
            </article>
          </EditorialReveal>
        ))}
      </div>
    </section>
  );
}

export default ServicesSection;
