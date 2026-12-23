"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";

type ProjectScrollStoryProps = {
  projectName: string;
  category: string;
  coverUrl: string;
  coverAlt: string;
  gallery: { url: string; alt: string }[];
  overview: string;
  technologies: string[];
  status: string;
  features: string[];
  labels: {
    overviewTitle: string;
    information: string;
    projectType: string;
    technologies: string;
    status: string;
    featuresTitle: string;
    featuresDescription: string;
    projectCaseStudy: string;
    featuresUnit: string;
    overviewChapter: string;
    capabilitiesChapter: string;
  };
};

export function ProjectScrollStory({ projectName, category, coverUrl, coverAlt, gallery, overview, technologies, status, features, labels }: ProjectScrollStoryProps) {
  const storyRef = useRef<HTMLElement>(null);
  const slides = [{ url: coverUrl, alt: coverAlt }, ...gallery.filter((image) => image.url && image.url !== coverUrl)];
  useEffect(() => {
    if (!storyRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    const context = gsap.context(() => {
      media = gsap.matchMedia();
      media.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
        const visual = storyRef.current?.querySelector<HTMLElement>(".detail-scroll-visual");
        const imageWrap = storyRef.current?.querySelector<HTMLElement>(".detail-scroll-image-wrap");
        const layers = gsap.utils.toArray<HTMLElement>(".detail-scroll-image-layer", storyRef.current);
        const chapters = gsap.utils.toArray<HTMLElement>(".detail-scroll-chapter, .detail-scroll-information", storyRef.current);
        if (visual && imageWrap) {
          gsap.fromTo(visual, { y: 36, rotate: -2, scale: 0.9 }, {
            y: -16, rotate: 0, scale: 1, ease: "none",
            scrollTrigger: { trigger: storyRef.current, start: "top bottom", end: "bottom top", scrub: 0.9 },
          });
          gsap.fromTo(imageWrap, { borderRadius: "28px", clipPath: "inset(8% 5% round 28px)" }, {
            borderRadius: "12px", clipPath: "inset(0% 0% round 12px)", ease: "none",
            scrollTrigger: { trigger: storyRef.current, start: "top 88%", end: "top 28%", scrub: 0.7 },
          });
        }
        if (layers.length > 1) {
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: storyRef.current, start: "top top+=110", end: "bottom bottom-=150", scrub: 0.65 },
          });
          layers.slice(1).forEach((layer) => {
            timeline.fromTo(layer, { autoAlpha: 0, scale: 1.12, xPercent: 5 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 1, ease: "none" });
            timeline.to(layer, { scale: 1.045, duration: 0.7, ease: "none" });
          });
        }
        chapters.forEach((element) => {
          gsap.from(element, {
            autoAlpha: 0,
            y: 54,
            rotateX: -5,
            transformOrigin: "top center",
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 82%", once: true },
          });
        });
      });
      media.add("(max-width: 860px) and (prefers-reduced-motion: no-preference)", () => {
        const layers = gsap.utils.toArray<HTMLElement>(".detail-scroll-image-layer", storyRef.current);
        if (layers.length > 1) {
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: storyRef.current, start: "top 75%", end: "bottom bottom-=80", scrub: 0.8 },
          });
          layers.slice(1).forEach((layer) => {
            timeline.fromTo(layer, { autoAlpha: 0, scale: 1.1 }, { autoAlpha: 1, scale: 1, duration: 1, ease: "none" });
          });
        }
        gsap.utils.toArray<HTMLElement>(".detail-scroll-chapter, .detail-scroll-information", storyRef.current).forEach((element) => {
          gsap.from(element, {
            opacity: 0,
            y: 12,
            duration: 0.45,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 90%", once: true },
          });
        });
      });
    }, storyRef);
    return () => {
      media?.revert();
      context.revert();
    };
  }, []);

  return (
    <section className="detail-scroll-story" ref={storyRef} aria-label={`${projectName} ${labels.overviewTitle}`}>
      <div className="container detail-container detail-scroll-story-layout">
        <div className="detail-scroll-visual-column">
          <div className="detail-scroll-visual">
            <div className="detail-scroll-image-wrap">
              {slides.map((slide, index) => slide.url ? (
                <div className={`detail-scroll-image-layer${index === 0 ? " is-active" : ""}`} key={`${slide.url}-${index}`} aria-hidden={index > 0}>
                  <Image src={slide.url} alt={index === 0 ? slide.alt : ""} width={1360} height={768} sizes="(max-width: 800px) 100vw, 48vw" priority={index === 0} />
                </div>
              ) : <span className="project-cover-placeholder" key="empty-cover" aria-hidden="true" />)}
              <div className="detail-scroll-image-glow" aria-hidden="true" />
              <div className="detail-scroll-image-shade" aria-hidden="true" />
              <div className="detail-scroll-image-caption">
                <span>{category}</span>
                <strong>{projectName}</strong>
              </div>
            </div>
            <div className="detail-scroll-visual-meta" aria-hidden="true">
                <span>{labels.projectCaseStudy}</span>
              <span>{String(slides.length).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
            </div>
          </div>
        </div>

        <div className="detail-scroll-content">
          <article className="detail-scroll-chapter detail-overview-copy">
            <span className="detail-scroll-chapter-index">{labels.overviewChapter}</span>
            <h2>{labels.overviewTitle}</h2>
            <p>{overview}</p>
          </article>

          <aside className="detail-information-card detail-scroll-information">
            <h3>{labels.information}</h3>
            <div className="detail-information-row"><span>{labels.projectType}</span><strong>{category}</strong></div>
            <div className="detail-information-row"><span>{labels.technologies}</span><strong>{technologies.join(", ")}</strong></div>
            <div className="detail-information-row"><span>{labels.status}</span><strong className="detail-status"><i />{status}</strong></div>
          </aside>

          <div className="detail-scroll-chapter detail-scroll-features">
            <span className="detail-scroll-chapter-index">{labels.capabilitiesChapter}</span>
            <div className="detail-section-heading"><h2>{labels.featuresTitle}</h2><p>{labels.featuresDescription}</p></div>
            <ol>
              {features.map((feature, index) => (
                <li key={`${feature}-${index}`}>
                  <span className="detail-scroll-feature-number">{String(index + 1).padStart(2, "0")}</span>
                  <span>{feature}</span>
                  <Check size={17} aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
