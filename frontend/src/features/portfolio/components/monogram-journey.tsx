"use client";

import { useEffect, useRef } from "react";

/** A faint AE mark travels from the hero into the contact scene as the page scrolls. */
export function MonogramJourney({ monogram }: { monogram: string }) {
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mark = markRef.current;
    const source = document.querySelector<HTMLElement>(".hero-monogram");
    const contact = document.querySelector<HTMLElement>("#contact .contact-cta-card");
    const contactSection = document.getElementById("contact");
    if (!mark || !source || !contact || !contactSection || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.documentElement.dataset.monogramJourney = "on";
    let frame = 0;

    const update = () => {
      frame = 0;
      const sourceRect = source.getBoundingClientRect();
      const contactRect = contact.getBoundingClientRect();
      const sourceStyle = window.getComputedStyle(source);
      const startX = sourceRect.left;
      const startY = sourceRect.top + window.scrollY;
      const endX = contactRect.left + contactRect.width * 0.7;
      const endY = contactRect.top + window.scrollY + Math.min(150, contactRect.height * 0.35);
      const span = Math.max(1, endY - startY);
      const progress = Math.max(0, Math.min(1, (window.scrollY - startY) / span));
      const x = startX + (endX - startX) * progress;
      const y = startY + (endY - startY) * progress - window.scrollY;
      const startSize = Number.parseFloat(sourceStyle.fontSize) || 160;
      const endSize = Math.min(92, Math.max(54, window.innerWidth * 0.12));
      const size = startSize + (endSize - startSize) * progress;
      const sectionBottom = contactSection.getBoundingClientRect().bottom + window.scrollY;
      const exit = Math.max(0, Math.min(1, (sectionBottom - window.scrollY) / Math.max(1, window.innerHeight * 0.55)));

      mark.style.left = `${x}px`;
      mark.style.top = `${y}px`;
      mark.style.fontSize = `${size}px`;
      mark.style.opacity = `${(0.09 + progress * 0.055) * exit}`;
      mark.style.visibility = exit > 0 ? "visible" : "hidden";
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
      delete document.documentElement.dataset.monogramJourney;
    };
  }, []);

  return (
    <div ref={markRef} className="monogram-journey" aria-hidden="true" dir="ltr">
      <span className="hero-monogram-part hero-monogram-part-start">{monogram.slice(0, 1)}</span>
      <span className="hero-monogram-part hero-monogram-part-end">{monogram.slice(1)}</span>
    </div>
  );
}
