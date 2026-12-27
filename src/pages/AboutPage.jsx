import React from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { EditorialReveal, KineticRule } from "../components/MotionPrimitives";
import artMonolith from "../assets/images/art_process_monolith_1798093977534.jpg";

const CERTIFICATIONS = [
  "Front-End Development",
  "Back-End Development",
  "Java Programming",
  "Bootstrap Framework",
  "React.js Development",
  "Angular Development",
  "Vue.js Development",
  "Python Programming",
  "SQL Database Management",
  "MongoDB NoSQL",
  "PHP Web Development",
  "Machine Learning Fundamentals",
  "Kotlin Mobile Development",
  "R Programming for Data Analysis",
  "Dart & Flutter Development",
];

function AboutPage() {
  return (
    <section className="section">
      <div className="hero" style={{ gap: "48px", gridTemplateColumns: "0.82fr 1.18fr", paddingTop: "24px" }}>
        <EditorialReveal y={20}>
          <figure style={{ margin: 0 }}>
            <div
              style={{
                borderRadius: "24px",
                overflow: "hidden",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow)",
                maxWidth: "340px",
                background: "var(--bg-elevated)",
              }}
            >
              <img
                src="/founder-kevin.png"
                alt="Kevin Kipkoech Kimutai, Founder and Lead Engineer"
                referrerPolicy="no-referrer"
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>
            <figcaption style={{ marginTop: "18px" }}>
              <h3 style={{ margin: "0 0 4px", fontSize: "1.45rem" }}>Kevin Kipkoech Kimutai</h3>
              <p style={{ color: "var(--accent)", fontWeight: 600, margin: 0, fontSize: "0.94rem" }}>
                Founder &amp; Lead Engineer
              </p>
              <p className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)", margin: "6px 0 0" }}>
                Eldoret, Kenya
              </p>
            </figcaption>
          </figure>
        </EditorialReveal>

        <EditorialReveal delay={0.1} y={24}>
          <div>
            <p className="eyebrow">Meet the founder</p>
            <h1 style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.6rem)", marginBottom: "20px" }}>
              Driving <span className="serif-italic">innovation</span> at Hauzral
            </h1>
            <p className="hero-text" style={{ marginBottom: "16px" }}>
              Kevin Kipkoech Kimutai is a highly motivated Software Engineering student at the University of Eastern
              Africa Baraton with a strong background in software development, artificial intelligence, and modern web
              technologies.
            </p>
            <p className="hero-text">
              As the founder of <strong style={{ color: "var(--text)" }}>Hauzral Technologies</strong>, Kevin combines
              engineering discipline with entrepreneurial focus—creating scalable digital solutions, intelligent software
              systems, and AI-powered products that accelerate growing businesses.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "28px" }}>
              <a
                href="https://portfolio-2-flask-production.up.railway.app"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                View portfolio
                <ArrowUpRight size={15} />
              </a>
              <a href="mailto:kipkoechkev6@gmail.com" className="btn btn-secondary">
                <Mail size={15} />
                Email founder
              </a>
              <a
                href="https://www.linkedin.com/in/kevin-kipkoech-a10b11228"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/kevin10x"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                GitHub
              </a>
            </div>
          </div>
        </EditorialReveal>
      </div>

      <KineticRule />

      <div className="split-section" style={{ marginTop: "48px" }}>
        <EditorialReveal>
          <article className="info-card">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>
              Academic background
            </p>
            <h3>Education</h3>
            <ul style={{ paddingLeft: "18px", color: "var(--muted)", lineHeight: 1.85, margin: "12px 0 0" }}>
              <li>
                <strong style={{ color: "var(--text)" }}>B.S. in Software Engineering</strong>{" "}
                <span className="mono" style={{ fontSize: "0.78rem" }}>(Expected 2026)</span>
                <br />
                University of Eastern Africa Baraton
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>Secondary Education</strong>{" "}
                <span className="mono" style={{ fontSize: "0.78rem" }}>(Grade B)</span>
                <br />
                St. Peter&apos;s Marakwet High School
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>Primary Education</strong>{" "}
                <span className="mono" style={{ fontSize: "0.78rem" }}>(Grade B+)</span>
                <br />
                Salaba Academy
              </li>
            </ul>
          </article>
        </EditorialReveal>

        <EditorialReveal delay={0.08}>
          <article className="info-card">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>
              Technical stack
            </p>
            <h3>Core engineering skills</h3>
            <div style={{ display: "grid", gap: "10px", color: "var(--muted)", fontSize: "0.94rem", marginTop: "12px" }}>
              <p style={{ margin: 0 }}>
                <strong style={{ color: "var(--text)" }}>Languages:</strong> Python, Java, JavaScript, C++, PHP, Kotlin, R, Dart
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: "var(--text)" }}>Web:</strong> HTML5, CSS3, React.js, Angular, Vue.js, Node.js, Express.js
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: "var(--text)" }}>Databases:</strong> MySQL, PostgreSQL, MongoDB, Firestore
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: "var(--text)" }}>AI &amp; Data:</strong> LLMs, AI Architecture, Function Calling, ML Workflows, Automation
              </p>
            </div>
          </article>
        </EditorialReveal>
      </div>

      <EditorialReveal delay={0.1}>
        <div className="art-feature" style={{ marginTop: "36px" }}>
          <div>
            <p className="eyebrow">Credentials &amp; disciplines</p>
            <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", marginBottom: "18px" }}>
              Verified across <span className="serif-italic">fifteen</span> disciplines
            </h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.9, fontSize: "0.95rem", margin: 0 }}>
              {CERTIFICATIONS.join("  ·  ")}
            </p>
          </div>
          <div className="art-feature-media">
            <img
              src={artMonolith}
              alt="Sunlight casting palm frond shadows across cotton paper beside a carved dark jade prism"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </EditorialReveal>
    </section>
  );
}

export default AboutPage;
