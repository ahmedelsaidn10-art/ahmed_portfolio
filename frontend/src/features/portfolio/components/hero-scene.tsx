"use client";

import { useEffect, useRef, useState } from "react";

/* The hero backdrop: the AE monogram as a lit 3D object, with a static
   monogram and grid as the fallback when WebGL is missing, the visitor asked
   for reduced motion, or the 3D chunk never arrives. The 3D module is imported
   only after the first paint so it never blocks the initial render. */
export function HeroScene({ monogram }: { monogram: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = sceneRef.current;
    if (!node) return;
    const scene: HTMLDivElement = node;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    let frame = 0;
    let nextX = 0;
    let nextY = 0;

    function paint() {
      frame = 0;
      scene.style.setProperty("--pointer-x", nextX.toFixed(3));
      scene.style.setProperty("--pointer-y", nextY.toFixed(3));
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    function handleMove(event: PointerEvent) {
      if (reduced.matches || coarse.matches) return;
      const box = scene.getBoundingClientRect();
      nextX = ((event.clientX - box.left) / box.width - 0.5) * 2;
      nextY = ((event.clientY - box.top) / box.height - 0.5) * 2;
      schedule();
    }

    function handleReset() {
      nextX = 0;
      nextY = 0;
      schedule();
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleReset);
    reduced.addEventListener("change", handleReset);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleReset);
      reduced.removeEventListener("change", handleReset);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const probe = document.createElement("canvas");
    const supported = Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
    if (!supported) return;

    let stop: (() => void) | undefined;
    let cancelled = false;
    let timer = 0;

    const start = () => {
      import("./hero-monogram-3d")
        .then((mod) => {
          if (cancelled || !hostRef.current) return;
          stop = mod.mount(hostRef.current);
          setLive(true);
        })
        .catch(() => {
          /* keep the static monogram */
        });
    };

    const afterPaint = window.requestAnimationFrame(() => {
      timer = window.setTimeout(start, 120);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(afterPaint);
      if (timer) window.clearTimeout(timer);
      if (stop) stop();
    };
  }, []);

  return (
    <div className="hero-scene" ref={sceneRef} aria-hidden="true">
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
      <div
        className="hero-monogram"
        style={{
          color: "#ff6b35",
          WebkitTextStroke: "0",
          opacity: live ? 0 : 0.92,
          transition: "opacity .5s ease",
        }}
      >
        {monogram}
      </div>
      <div ref={hostRef} style={{ position: "absolute", inset: 0, zIndex: 1 }} />
    </div>
  );
}
