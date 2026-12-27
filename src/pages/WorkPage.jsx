import React from "react";
import ProjectsSection from "../components/ProjectsSection";
import { EditorialReveal, KineticRule } from "../components/MotionPrimitives";

function WorkPage() {
  return (
    <>
      <section className="section" style={{ paddingBottom: "24px" }}>
        <EditorialReveal>
          <p className="eyebrow">Portfolio archive</p>
          <h1 style={{ fontSize: "clamp(2.4rem, 4.8vw, 3.8rem)", marginBottom: "16px" }}>
            Selected <span className="serif-italic">work</span>
          </h1>
          <p className="section-lead">
            Live platforms and public repositories across kevin-10x, Coding-with-zral, and Hauzral-technologies — spanning healthcare, fintech, AI, logistics, education, and media.
          </p>
        </EditorialReveal>
      </section>
      <KineticRule />
      <ProjectsSection showHeading={false} />
    </>
  );
}

export default WorkPage;
