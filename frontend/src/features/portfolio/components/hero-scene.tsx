"use client";

import "./hero-layout.css";

/* The hero graphic: a slanted orange slab behind the copy with the AE
   monogram as a solid black glyph on top of it. Text keeps its own colour
   and sits above the graphic. */
export function HeroScene({ monogram }: { monogram: string }) {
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
        <div className="hero-slab-inner">
          <div className="hero-monogram" dir="ltr">
            <span className="hero-monogram-part hero-monogram-part-start">{monogram.slice(0, 1)}</span>
            <span className="hero-monogram-part hero-monogram-part-end">{monogram.slice(1)}</span>
          </div>
          <span className="hero-slab-rule" />
          <span className="hero-slab-name">AHMED ELSAYED</span>
          <span className="hero-slab-role">FULL-STACK DEVELOPER</span>
        </div>
      </div>
    </div>
  );
}
