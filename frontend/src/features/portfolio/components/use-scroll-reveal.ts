"use client";

import { useEffect, useLayoutEffect } from "react";

/* Scroll-reveal for the phase 2 sections. No library, no dependency: a layout
   effect (so the hidden state lands before the first paint, no flash) marks the
   targets, then an IntersectionObserver adds .is-in once each one enters.
   The [data-motion] attribute is the only switch the CSS reads, and it is never
   set when scripting is unavailable or the visitor asked for reduced motion, so
   the page falls back to the static layout. */

type RevealKind = "section" | "line" | "mark" | "mark-foot";

type RevealSpec = { selector: string; kind: RevealKind; base: number; stagger: number };

const REVEAL_SPECS: RevealSpec[] = [
  { selector: "#about .section-index", kind: "line", base: 100, stagger: 0 },
  { selector: "#about .eyebrow", kind: "line", base: 100, stagger: 0 },
  { selector: "#about h2", kind: "line", base: 260, stagger: 0 },
  { selector: "#about .about-lead", kind: "line", base: 460, stagger: 0 },
  { selector: "#about .focus-list li", kind: "line", base: 660, stagger: 180 },
  { selector: "#about .about-mark-name", kind: "line", base: 180, stagger: 0 },
  { selector: "#about .about-mark-glyph", kind: "mark", base: 120, stagger: 0 },
  { selector: "#about .about-mark-foot", kind: "mark-foot", base: 460, stagger: 0 },
  { selector: "#skills .container", kind: "section", base: 0, stagger: 0 },
  { selector: "#skills .scene-head", kind: "line", base: 140, stagger: 0 },
  { selector: "#skills .skill-row", kind: "line", base: 260, stagger: 160 },
  { selector: "#services .container", kind: "section", base: 0, stagger: 0 },
  { selector: "#services .scene-head", kind: "line", base: 140, stagger: 0 },
  { selector: "#services .service-item", kind: "line", base: 260, stagger: 180 },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useScrollReveal(rootId: string, deps: readonly unknown[] = []) {
  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.getElementById(rootId);
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets: HTMLElement[] = [];
    const rtl = document.documentElement.dir === "rtl";
    REVEAL_SPECS.forEach((spec) => {
      root.querySelectorAll<HTMLElement>(spec.selector).forEach((element, index) => {
        /* The monogram and its caption enter laterally. The distance is measured
           from the resting box so the element starts fully past the page edge it
           enters from, whatever the viewport is: left edge in Arabic, mirrored to
           the right edge in English. Measuring beats a fixed offset, which would
           leave a wide element half visible on a narrow screen. */
        if (spec.kind === "mark" || spec.kind === "mark-foot") {
          const rect = element.getBoundingClientRect();
          const distance = rtl
            ? rect.left + rect.width + 24
            : window.innerWidth - rect.right + rect.width + 24;
          element.style.setProperty("--enter-x", `${rtl ? -distance : distance}px`);
        }
        element.setAttribute("data-reveal", spec.kind);
        element.style.setProperty("--d", `${spec.base + index * spec.stagger}ms`);
        targets.push(element);
      });
    });
    if (targets.length === 0) return;
    root.setAttribute("data-motion", "on");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    targets.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      root.removeAttribute("data-motion");
      targets.forEach((element) => {
        element.classList.remove("is-in");
        element.removeAttribute("data-reveal");
        element.style.removeProperty("--d");
        element.style.removeProperty("--enter-x");
      });
    };
  }, deps);
}
