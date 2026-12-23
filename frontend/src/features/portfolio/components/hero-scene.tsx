"use client";

import "./hero-layout.css";
import { motion, useReducedMotion } from "framer-motion";

/* The hero graphic: a slanted orange slab behind the copy with the AE
   monogram as a solid black glyph on top of it. Text keeps its own colour
   and sits above the graphic. */
export function HeroScene({ monogram }: { monogram: string }) {
  const reduceMotion = useReducedMotion();
  const panelTransition = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 62, damping: 17, mass: 1.05 };

  return (
    <div className="hero-scene" aria-hidden="true">
      <svg className="hero-grid" focusable="false">
        <defs>
          <pattern id="hero-grid-cells" width="72" height="72" patternUnits="userSpaceOnUse">
            <path d="M72 0H0V72" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
          <radialGradient id="hero-grid-fade" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-grid-mask">
            <rect width="100%" height="100%" fill="url(#hero-grid-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grid-cells)" mask="url(#hero-grid-mask)" />
      </svg>
      <div className="hero-slab">
        <motion.div
          className="hero-slab-half hero-slab-half-start"
          aria-hidden="true"
          initial={reduceMotion ? false : { y: "-110%", opacity: 0.7 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={panelTransition}
        />
        <motion.div
          className="hero-slab-half hero-slab-half-end"
          aria-hidden="true"
          initial={reduceMotion ? false : { y: "110%", opacity: 0.7 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ ...panelTransition, delay: reduceMotion ? 0 : 0.06 }}
        />
        <div className="hero-slab-inner">
          <motion.div
            className="hero-slab-content"
            initial={reduceMotion ? false : { opacity: 0, y: 14, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.34, ease: [0.2, 0.75, 0.25, 1] }}
          >
            <div className="hero-monogram" dir="ltr">{monogram}</div>
            <span className="hero-slab-rule" />
            <span className="hero-slab-name">AHMED ELSAYED</span>
            <span className="hero-slab-role">FULL-STACK DEVELOPER</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
