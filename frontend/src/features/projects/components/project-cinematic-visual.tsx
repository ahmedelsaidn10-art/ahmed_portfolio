"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

type VisualSlide = { url: string; alt: string };

export function ProjectCinematicVisual({
  projectName,
  category,
  slides,
  coverAlt,
  variant = "hero",
}: {
  projectName: string;
  category: string;
  slides: VisualSlide[];
  coverAlt: string;
  variant?: "hero" | "story";
}) {
  const visualSlides = slides.length ? slides : [{ url: "", alt: coverAlt }];
  const variantClass = variant === "story" ? "detail-story-visual" : "detail-hero-visual";

  return (
    <aside className={`detail-cinematic-visual-track ${variantClass}`} aria-label={`${projectName} project images`}>
      <div className="detail-cinematic-image">
        <div className="detail-cinematic-image-frame">
          {visualSlides.map((slide, index) => slide.url ? (
            <div
              className={`detail-cinematic-layer${index === 0 ? " is-active" : ""}`}
              key={`${slide.url}-${index}`}
              aria-hidden={index > 0}
              style={{ "--layer-index": index, "--layer-count": visualSlides.length } as CSSProperties}
            >
              <Image src={slide.url} alt={index === 0 ? slide.alt || coverAlt : ""} width={1360} height={768} sizes="(max-width: 860px) 100vw, 42vw" priority={index === 0} />
            </div>
          ) : <span className="project-cover-placeholder" key="empty-cover" aria-hidden="true" />)}
          <span className="detail-cinematic-image-shade" aria-hidden="true" />
          <span className="detail-cinematic-image-caption">
            <span>{category}</span>
            <strong>{projectName}</strong>
          </span>
        </div>
        <div className="detail-cinematic-image-index" aria-hidden="true">
          <span>{projectName}</span>
          <span>{String(visualSlides.length).padStart(2, "0")}</span>
        </div>
      </div>
    </aside>
  );
}
