"use client";

import { useEffect, useLayoutEffect } from "react";

/* Scroll-reveal for the phase 2 sections. No library, no dependency.

   Two rules keep this safe on a phone:
   1. The observer watches elements that are never themselves transformed or
      clipped out of view. The monogram's column is the trigger and its children
      are what move, because an element parked outside an overflow:hidden
      ancestor can never intersect and would stay hidden for ever.
   2. Geometry is the ground truth. IntersectionObserver is the fast path, and a
      passive scroll/resize sweep plus a first-paint and a one-off late sweep
      reveal anything that is in view, so a missed callback cannot leave content
      invisible.

   The [data-motion] attribute is the only switch the CSS reads, and it is never
   set when scripting is unavailable or the visitor asked for reduced motion, so
   the page falls back to the static layout. */

type RevealKind = "section" | "line" | "mark";

type RevealSpec = { selector: string; kind: RevealKind; base: number; stagger: number };

const REVEAL_SPECS: RevealSpec[] = [
  { selector: "#about .section-index", kind: "line", base: 60, stagger: 0 },
  { selector: "#about .eyebrow", kind: "line", base: 60, stagger: 0 },
  { selector: "#about h2", kind: "line", base: 140, stagger: 0 },
  { selector: "#about .about-lead", kind: "line", base: 220, stagger: 0 },
  { selector: "#about .focus-list li", kind: "line", base: 300, stagger: 90 },
  { selector: "#about .about-mark", kind: "mark", base: 100, stagger: 0 },
  { selector: "#skills .container", kind: "section", base: 0, stagger: 0 },
  { selector: "#skills .scene-head", kind: "line", base: 60, stagger: 0 },
  { selector: "#skills .skill-row", kind: "line", base: 120, stagger: 80 },
  { selector: "#services .container", kind: "section", base: 0, stagger: 0 },
  { selector: "#services .scene-head", kind: "line", base: 60, stagger: 0 },
  { selector: "#services .service-item", kind: "line", base: 120, stagger: 90 },
  { selector: "#projects .section-heading .section-index", kind: "line", base: 50, stagger: 0 },
  { selector: "#projects .section-heading .eyebrow", kind: "line", base: 85, stagger: 0 },
  { selector: "#projects .section-heading h2", kind: "line", base: 130, stagger: 0 },
  { selector: "#projects .section-heading p", kind: "line", base: 185, stagger: 0 },
  { selector: "#projects .project-card", kind: "section", base: 220, stagger: 100 },
  { selector: "#projects .section-footer", kind: "line", base: 300, stagger: 0 },
  { selector: "#experience .section-heading .section-index", kind: "line", base: 50, stagger: 0 },
  { selector: "#experience .section-heading .eyebrow", kind: "line", base: 85, stagger: 0 },
  { selector: "#experience .section-heading h2", kind: "line", base: 130, stagger: 0 },
  { selector: "#experience .section-heading p", kind: "line", base: 185, stagger: 0 },
  { selector: "#experience .certificate-card", kind: "section", base: 220, stagger: 120 },
  { selector: "#experience .experience-row", kind: "section", base: 180, stagger: 100 },
  { selector: "#contact .contact-cta-card", kind: "section", base: 80, stagger: 0 },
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
        /* The monogram enters laterally. The distance is measured on the column
           itself, so every child of it (they are all narrower than the column)
           starts fully past the page edge it enters from: left in Arabic,
           mirrored to the right in English. */
        if (spec.kind === "mark") {
          const rect = element.getBoundingClientRect();
          const distance = rtl
            ? rect.left + rect.width + 24
            : window.innerWidth - rect.left + 24;
          element.style.setProperty("--enter-x", `${rtl ? -distance : distance}px`);
        }
        element.setAttribute("data-reveal", spec.kind);
        element.setAttribute("data-reveal-pending", "");
        element.style.setProperty("--d", `${spec.base + index * spec.stagger}ms`);
        targets.push(element);
      });
    });
    if (targets.length === 0) return;
    root.setAttribute("data-motion", "on");

    const reveal = (element: HTMLElement) => {
      element.removeAttribute("data-reveal-pending");
      if (!element.classList.contains("is-in")) element.classList.add("is-in");
    };
    const inView = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      if (element.dataset.reveal === "mark") {
        return rect.top < window.innerHeight * 0.68 && rect.bottom > window.innerHeight * 0.08;
      }
      return rect.top < window.innerHeight * 0.84 && rect.bottom > 0;
    };
    const sweep = () => {
      targets.forEach((element) => {
        if (!element.classList.contains("is-in") && inView(element)) reveal(element);
      });
    };

    const revealWithObserver: IntersectionObserverCallback = (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    };
    const regularObserver = new IntersectionObserver(revealWithObserver, { threshold: 0, rootMargin: "0px 0px 16% 0px" });
    const markObserver = new IntersectionObserver(revealWithObserver, { threshold: 0, rootMargin: "0px 0px -32% 0px" });
    targets.forEach((element) => (element.dataset.reveal === "mark" ? markObserver : regularObserver).observe(element));

    /* Reveal whatever is already in view before the first paint, so an element
       that is on screen never shows for a moment and then blinks back to its
       from-state when a late callback arrives. */
    sweep();

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; sweep(); });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const firstSweep = window.setTimeout(sweep, 60);
    const lateSweep = window.setTimeout(sweep, 1200);

    return () => {
      regularObserver.disconnect();
      markObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(firstSweep);
      window.clearTimeout(lateSweep);
      root.removeAttribute("data-motion");
      targets.forEach((element) => {
        element.classList.remove("is-in");
        element.removeAttribute("data-reveal");
        element.removeAttribute("data-reveal-pending");
        element.style.removeProperty("--d");
        element.style.removeProperty("--enter-x");
      });
    };
  }, deps);
}
