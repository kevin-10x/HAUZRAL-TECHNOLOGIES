import React from "react";
import ServicesSection from "../components/ServicesSection";
import OffersSection from "../components/OffersSection";
import ProjectEstimator from "../components/ProjectEstimator";
import { EditorialReveal, KineticRule } from "../components/MotionPrimitives";

function ServicesPage() {
  return (
    <>
      <section className="section" style={{ paddingBottom: "28px" }}>
        <EditorialReveal>
          <p className="eyebrow">Hauzral capabilities</p>
          <h1 style={{ fontSize: "clamp(2.4rem, 4.8vw, 3.8rem)", marginBottom: "16px" }}>
            Solutions built for <span className="highlight-accent">real problems</span>
          </h1>
          <p className="section-lead">
            From websites and business software to collaborative AI agents like Zral AI—explore our services, launch discounts, and live scope estimator.
          </p>
        </EditorialReveal>
      </section>
      <KineticRule />
      <OffersSection />
      <KineticRule />
      <ServicesSection />
      <KineticRule />
      <ProjectEstimator />
    </>
  );
}

export default ServicesPage;
