"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type VisualSlide = { url: string; alt: string };

export function ProjectCinematicVisual({
  projectName,
  category,
  slides,
  coverAlt,
}: {
  projectName: string;
  category: string;
  slides: VisualSlide[];
  coverAlt: string;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const visualSlides = slides.length ? slides : [{ url: "", alt: coverAlt }];

  useEffect(() => {
    if (!trackRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      const layers = gsap.utils.toArray<HTMLElement>(".detail-cinematic-layer", trackRef.current);
      const image = trackRef.current?.querySelector<HTMLElement>(".detail-cinematic-image");

      const addScrollMotion = (mobile: boolean) => {
        if (!mobile && image) {
          gsap.fromTo(image, { y: -18, scale: 0.94, rotate: -1.5 }, {
            y: () => Math.min(window.innerHeight * 0.24, 210),
            scale: 1,
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: trackRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        }

        if (layers.length > 1) {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: trackRef.current,
              start: mobile ? "top 68%" : "top top+=120",
              end: "bottom bottom-=120",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });
          layers.slice(1).forEach((layer) => {
            timeline.fromTo(layer, { autoAlpha: 0, scale: 1.13, yPercent: -4 }, {
              autoAlpha: 1,
              scale: 1,
              yPercent: 0,
              duration: 1,
              ease: "none",
            });
          });
        }
      };

      media.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => addScrollMotion(false));
      media.add("(max-width: 860px) and (prefers-reduced-motion: no-preference)", () => addScrollMotion(true));
      return () => media.revert();
    }, trackRef);

    return () => context.revert();
  }, [projectName, visualSlides.length]);

  return (
    <aside className="detail-cinematic-visual-track" ref={trackRef} aria-label={`${projectName} project images`}>
      <div className="detail-cinematic-image">
        <div className="detail-cinematic-image-frame">
          {visualSlides.map((slide, index) => slide.url ? (
            <div className={`detail-cinematic-layer${index === 0 ? " is-active" : ""}`} key={`${slide.url}-${index}`} aria-hidden={index > 0}>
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
