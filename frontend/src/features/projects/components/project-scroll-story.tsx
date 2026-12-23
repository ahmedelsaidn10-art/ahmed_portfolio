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

export function ProjectScrollStory({ projectName, category, coverUrl, coverAlt, overview, technologies, status, features, labels }: ProjectScrollStoryProps) {
  const storyRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!storyRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    const context = gsap.context(() => {
      media = gsap.matchMedia();
      media.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".detail-scroll-visual", { y: 24, rotate: -1.2, scale: 0.97 }, {
          y: -24,
          rotate: 1.2,
          scale: 0.98,
          ease: "none",
          scrollTrigger: { trigger: storyRef.current, start: "top bottom", end: "bottom top", scrub: 0.8 },
        });
        gsap.fromTo(".detail-scroll-image-glow", { opacity: 0.06 }, {
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: storyRef.current, start: "top bottom", end: "center center", scrub: 0.8 },
        });
        gsap.utils.toArray<HTMLElement>(".detail-scroll-chapter, .detail-scroll-information").forEach((element) => {
          gsap.from(element, {
            opacity: 0,
            y: 24,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 86%", once: true },
          });
        });
      });
      media.add("(max-width: 860px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".detail-scroll-chapter, .detail-scroll-information").forEach((element) => {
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
              {coverUrl ? <Image src={coverUrl} alt={coverAlt} width={1360} height={768} sizes="(max-width: 800px) 100vw, 48vw" priority /> : <span className="project-cover-placeholder" aria-hidden="true" />}
              <div className="detail-scroll-image-glow" aria-hidden="true" />
              <div className="detail-scroll-image-shade" aria-hidden="true" />
              <div className="detail-scroll-image-caption">
                <span>{category}</span>
                <strong>{projectName}</strong>
              </div>
            </div>
            <div className="detail-scroll-visual-meta" aria-hidden="true">
                <span>{labels.projectCaseStudy}</span>
              <span>{String(features.length).padStart(2, "0")} {labels.featuresUnit}</span>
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
