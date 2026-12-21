"use client";

import { useEffect, useRef, useState } from "react";

import "./hero-layout.css";

type Rect = { x: number; y: number; w: number; h: number };

/* The hero backdrop: the AE monogram as a lit 3D object, with a static
   monogram and grid as the fallback when WebGL is missing, the visitor asked
   for reduced motion, or the 3D chunk never arrives. The 3D module is imported
   only after the first paint so it never blocks the initial render. Both the
   3D object and the static monogram are fitted into the free area of the hero
   so the monogram never crosses the copy. */

function freeArea(scene: HTMLElement): Rect {
  const heroRect = scene.getBoundingClientRect();
  const width = heroRect.width || 1;
  const height = heroRect.height || 1;
  const header = document.querySelector("header");
  const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom - heroRect.top) : 0;
  const top = headerBottom + 10;
  const copy = document.querySelector(".hero-copy");

  if (!copy) {
    return { x: width * 0.55, y: top, w: width * 0.42, h: Math.max(120, height - top - 20) };
  }

  const box = copy.getBoundingClientRect();

  /* When the scene has its own column it does not overlap the copy at all,
     so the whole scene box is free space. */
  const overlaps =
    box.left < heroRect.right && box.right > heroRect.left && box.top < heroRect.bottom && box.bottom > heroRect.top;
  if (!overlaps) {
    return { x: 10, y: 10, w: Math.max(40, width - 20), h: Math.max(60, height - 20) };
  }

  const copyRight = box.right - heroRect.left;
  const copyTop = box.top - heroRect.top;
  const copyBottom = box.bottom - heroRect.top;
  const leftSpace = box.left - heroRect.left;
  const rightSpace = width - copyRight;
  const sideSpace = Math.max(leftSpace, rightSpace);

  if (sideSpace > 220) {
    const x = rightSpace >= leftSpace ? copyRight + 18 : 12;
    return { x, y: top, w: sideSpace - 30, h: Math.max(160, height - top - 20) };
  }

  const band = copyTop - top - 12;
  if (band > 70) {
    return { x: 12, y: top, w: width - 24, h: band };
  }

  return { x: 12, y: copyBottom + 10, w: width - 24, h: Math.max(60, height - copyBottom - 26) };
}

export function HeroScene({ monogram }: { monogram: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const monoRef = useRef<HTMLDivElement>(null);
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

  /* Keep the static monogram inside the free area, so the fallback never
     crosses the copy either. */
  useEffect(() => {
    const scene = sceneRef.current;
    const mono = monoRef.current;
    if (!scene || !mono) return;

    function place() {
      if (!scene || !mono) return;
      const rect = freeArea(scene);
      mono.style.position = "absolute";
      mono.style.insetBlockStart = "auto";
      mono.style.insetInlineEnd = "auto";
      mono.style.top = rect.y + "px";
      mono.style.left = rect.x + "px";
      mono.style.width = rect.w + "px";
      mono.style.height = rect.h + "px";
      mono.style.display = "flex";
      mono.style.alignItems = "center";
      mono.style.justifyContent = "center";
      mono.style.lineHeight = "1";
      mono.style.transform = "none";
      mono.style.fontSize = Math.min(rect.h * 0.84, rect.w * 0.55) + "px";
      mono.dataset.aeBox = JSON.stringify({
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        w: Math.round(rect.w),
        h: Math.round(rect.h),
      });
    }

    place();
    const observer = new ResizeObserver(place);
    observer.observe(scene);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const scene = sceneRef.current;
    if (!host || !scene) return;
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
          if (cancelled || !hostRef.current || !sceneRef.current) return;
          stop = mod.mount(hostRef.current, () => freeArea(sceneRef.current as HTMLDivElement));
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
        ref={monoRef}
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
