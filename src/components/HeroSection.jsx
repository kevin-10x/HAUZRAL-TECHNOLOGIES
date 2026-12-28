import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import heroTechStudio from "../assets/images/hero_tech_studio_1798095565760.jpg";
import { AmbientContours, EDITORIAL_EASE } from "./MotionPrimitives";
import { WhatsAppLinkButton } from "./WhatsAppButton";
import { CURATED_PROJECTS, mergeWithLiveGitHub } from "../data/projects";
import { useGitHubRepos } from "../hooks/useGitHubRepos";

function HeroSection() {
  const heroRef = useRef(null);
  const { repos: ghRepos } = useGitHubRepos();
  const repoCount = mergeWithLiveGitHub(CURATED_PROJECTS, ghRepos).length;
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.1]);

  return (
    <div ref={heroRef} style={{ position: "relative" }}>
      <AmbientContours />

      <div className="offer-strip">
        <span>
          <Tag size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: "6px", color: "var(--brass)" }} />
          <strong>New Client Offer:</strong> Get 20% off your first project with code{" "}
          <span className="mono" style={{ fontWeight: 600 }}>HAUZRAL20</span> + a free technical audit.
        </span>
        <a href="#offers" className="offer-strip-action">
          See discounts
          <ArrowRight size={14} />
        </a>
      </div>

      <section className="hero">
        <div>
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          >
            Software · AI Systems · Business Automation
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.06, ease: EDITORIAL_EASE }}
          >
            Bring us any problem.{" "}
            <span className="highlight-accent">We build the fix.</span>
          </motion.h1>

          <motion.p
            className="hero-text"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.14, ease: EDITORIAL_EASE }}
          >
            Whether you are losing leads to an outdated site, drowning in spreadsheets, or ready
            to automate operations with AI like <strong>Zral AI</strong>, Hauzral Technologies
            turns complex bottlenecks into fast, revenue-ready software.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EDITORIAL_EASE }}
          >
            <Link
              className="btn btn-primary"
              to="/contact"
              state={{
                promoCode: "HAUZRAL20",
                prefillMessage:
                  "Hi Hauzral team, I'd like to claim the HAUZRAL20 (20% off first project) offer and discuss solving a business challenge.",
              }}
            >
              Claim 20% off — Request quote <ArrowRight size={16} />
            </Link>
            <WhatsAppLinkButton
              message="Hi Hauzral Technologies, I'd like to discuss a project and claim the HAUZRAL20 offer."
              label="Chat on WhatsApp"
            />
            <Link className="btn btn-ghost" to="/work/zral-ai">
              Explore Zral AI
            </Link>
          </motion.div>

          <p className="hero-proof-line">
            Flexible USD &amp; KES pricing · Direct founder-led delivery · Track every milestone live
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: EDITORIAL_EASE }}
        >
          <div className="hero-media-frame">
            <motion.img
              src={heroTechStudio}
              alt="Modern software engineering studio with emerald analytics interface and warm desk lighting"
              referrerPolicy="no-referrer"
              style={{ y: mediaY, scale: mediaScale }}
            />
          </div>
          <div className="hero-media-caption">
            <span>Eldoret, Kenya · Serving clients worldwide</span>
            <span>Codebase live on GitHub</span>
          </div>
        </motion.div>
      </section>

      <motion.ul
        className="hero-metrics"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.28, ease: EDITORIAL_EASE }}
      >
        <li>
          <strong>{repoCount}+</strong>
          <span>Live-synced public builds &amp; repositories</span>
        </li>
        <li>
          <strong>Up to 25%</strong>
          <span>Bundle &amp; new-client launch discounts</span>
        </li>
        <li>
          <strong>6-stage</strong>
          <span>Transparent delivery tracked in your portal</span>
        </li>
      </motion.ul>
    </div>
  );
}

export default HeroSection;