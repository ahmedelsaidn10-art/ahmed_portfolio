"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
import { ProjectCinematicVisual } from "@/features/projects/components/project-cinematic-visual";

type ProjectScrollStoryProps = {
  projectName: string;
  category: string;
  slides: { url: string; alt: string }[];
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

export function ProjectScrollStory({ projectName, category, slides, coverAlt, overview, technologies, status, features, labels }: ProjectScrollStoryProps) {
  const storyRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!storyRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    let media: ReturnType<typeof gsap.matchMedia> | undefined;
    const context = gsap.context(() => {
      media = gsap.matchMedia();
      media.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
        const chapters = gsap.utils.toArray<HTMLElement>(".detail-scroll-chapter, .detail-scroll-information", storyRef.current);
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
      <div className="detail-scroll-layout">
        <ProjectCinematicVisual variant="story" projectName={projectName} category={category} slides={slides} coverAlt={coverAlt} />
        <div className="detail-scroll-content">
        <article className="detail-scroll-chapter detail-overview-copy" data-cinematic-step="overview">
          <span className="detail-scroll-chapter-index">{labels.overviewChapter}</span>
          <h2>{labels.overviewTitle}</h2>
          <p>{overview}</p>
        </article>

        <aside className="detail-information-card detail-scroll-information" data-cinematic-step="information">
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
              <li key={`${feature}-${index}`} data-cinematic-step={`feature-${index + 1}`}>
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
