"use client";

import { useState, type ComponentProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { ProjectCard } from "./project-card";

type Project = ComponentProps<typeof ProjectCard>["project"];

export function FeaturedProjectDeck({ projects }: { projects: Project[] }) {
  const t = useTranslations("home");
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState(1);
  if (projects.length === 0) return null;

  const move = (amount: number) => {
    setSwipeDirection(amount < 0 ? -1 : 1);
    setActiveIndex((current) => (current + amount + projects.length) % projects.length);
  };
  const visibleBehind = Math.min(2, projects.length - 1);
  const activeProject = projects[activeIndex];

  return (
    <div className="featured-project-deck-mobile">
      <div className="featured-project-deck" role="group" aria-label={t("projectDeckLabel")}>
        {Array.from({ length: visibleBehind }, (_, depth) => {
          const projectIndex = (activeIndex + depth + 1) % projects.length;
          return (
            <div className="featured-deck-card featured-deck-card-back" key={`back-${depth}-${projects[projectIndex].slug}`} aria-hidden="true" inert style={{ zIndex: visibleBehind - depth, top: `${14 + depth * 14}px`, insetInline: "0px" }}>
              <ProjectCard project={projects[projectIndex]} projectNumber={projectIndex + 1} />
            </div>
          );
        })}
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            className="featured-deck-card featured-deck-card-front"
            key={activeProject.slug}
            style={{ insetInline: "16px" }}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: swipeDirection * 36, rotate: swipeDirection * 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: swipeDirection * -280, rotate: swipeDirection * -7 }}
            transition={{ type: "spring", stiffness: 330, damping: 30, mass: 0.8 }}
            drag={projects.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            dragMomentum={false}
            whileDrag={{ scale: 0.98, cursor: "grabbing" }}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 450) move(1); }}
          >
            <ProjectCard project={activeProject} projectNumber={activeIndex + 1} />
          </motion.div>
        </AnimatePresence>
      </div>
      {projects.length > 1 ? (
        <div className="featured-deck-controls">
          <button type="button" onClick={() => move(-1)} aria-label={t("previousProject")}><ChevronLeft size={19} aria-hidden="true" /></button>
          <span aria-live="polite" aria-atomic="true">{String(activeIndex + 1).padStart(2, "0")} <i aria-hidden="true">/</i> {String(projects.length).padStart(2, "0")}</span>
          <button type="button" onClick={() => move(1)} aria-label={t("nextProject")}><ChevronRight size={19} aria-hidden="true" /></button>
        </div>
      ) : null}
    </div>
  );
}
