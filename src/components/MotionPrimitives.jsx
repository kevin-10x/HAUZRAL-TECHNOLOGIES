import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

export function EditorialReveal({
  children,
  delay = 0,
  y = 22,
  className = "",
  style,
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function KineticRule({ className = "", style }) {
  return (
    <motion.div
      className={`editorial-rule ${className}`}
      style={style}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
      aria-hidden="true"
    />
  );
}

export function AmbientContours() {
  return (
    <motion.svg
      className="ambient-contours"
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 110, repeat: Infinity, ease: "linear" }}
    >
      <ellipse cx="300" cy="300" rx="250" ry="180" stroke="var(--accent)" strokeWidth="0.7" strokeDasharray="4 8" />
      <ellipse cx="300" cy="300" rx="210" ry="260" stroke="var(--brass)" strokeWidth="0.6" transform="rotate(28 300 300)" />
      <ellipse cx="300" cy="300" rx="160" ry="120" stroke="var(--accent)" strokeWidth="0.5" transform="rotate(-18 300 300)" />
      <circle cx="300" cy="300" r="280" stroke="var(--border-strong)" strokeWidth="0.5" strokeDasharray="2 12" />
    </motion.svg>
  );
}

export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
