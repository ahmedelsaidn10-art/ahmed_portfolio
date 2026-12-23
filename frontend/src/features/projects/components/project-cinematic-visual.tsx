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
      const flow = trackRef.current?.closest<HTMLElement>(".detail-cinematic-layout");

      const addScrollMotion = (mobile: boolean) => {
        if (image && flow) {
          gsap.fromTo(image, { y: -18, scale: 0.94, rotate: -1.5 }, {
            y: () => Math.min(window.innerHeight * (mobile ? 0.1 : 0.23), mobile ? 72 : 190),
            scale: 1,
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: flow,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        }

        const stages = flow ? gsap.utils.toArray<HTMLElement>("[data-cinematic-step]", flow) : [];
        if (layers.length > 1 && stages.length) {
          let activeLayer = 0;
          const showLayer = (index: number) => {
            if (index === activeLayer || !layers[index]) return;
            activeLayer = index;
            layers.forEach((layer, layerIndex) => {
              gsap.to(layer, {
                autoAlpha: layerIndex === index ? 1 : 0,
                scale: layerIndex === index ? 1 : 1.08,
                duration: mobile ? 0.55 : 0.8,
                ease: "power2.inOut",
                overwrite: true,
              });
            });
          };

          stages.forEach((stage, stageIndex) => {
            const layerIndex = 1 + (stageIndex % (layers.length - 1));
            ScrollTrigger.create({
              trigger: stage,
              start: mobile ? "top 62%" : "top 58%",
              end: mobile ? "bottom 38%" : "bottom 42%",
              onEnter: () => showLayer(layerIndex),
              onEnterBack: () => showLayer(layerIndex),
              onLeaveBack: () => showLayer(stageIndex === 0 ? 0 : 1 + ((stageIndex - 1) % (layers.length - 1))),
              onToggle: (trigger) => { if (trigger.isActive) showLayer(layerIndex); },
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
