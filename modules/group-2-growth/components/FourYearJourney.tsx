"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CheckCircle, FlagBanner, Path } from "@phosphor-icons/react";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

type SemesterJourney = {
  label: string;
  theme: string;
  progress: number;
};

export default function FourYearJourney({
  semesters,
  currentIndex,
  selectedIndex,
  onSelect,
}: {
  semesters: SemesterJourney[];
  currentIndex: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const signature = semesters.map(item => item.progress).join("|");

  useGSAP(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timeline = gsap.timeline({ defaults: { ease: "expo.out" } });
    timeline
      .fromTo(rootRef.current, { xPercent: -104, autoAlpha: 0, clipPath: "inset(0 100% 0 0)" }, { xPercent: 0, autoAlpha: 1, clipPath: "inset(0 0% 0 0)", duration: 0.64 }, 0)
      .fromTo(".journey-track-progress", { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.82 }, 0.12)
      .fromTo(".journey-year", { x: -22, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.42, stagger: 0.075 }, 0.18)
      .fromTo(".journey-semester", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.36, stagger: 0.045 }, 0.24);
  }, { dependencies: [signature], scope: rootRef, revertOnUpdate: true });

  const years = [0, 1, 2, 3].map(yearIndex => {
    const semesterIndexes = [yearIndex * 2, yearIndex * 2 + 1];
    const progress = Math.round(semesterIndexes.reduce((sum, index) => sum + (semesters[index]?.progress ?? 0), 0) / 2);
    return { yearIndex, semesterIndexes, progress };
  });
  const routeProgress = Math.min(100, Math.max(2, currentIndex / 7 * 100));

  return <section className="four-year-journey" ref={rootRef} aria-label="大学四年成长路径">
    <header>
      <div><span className="journey-icon"><Path size={20} weight="duotone" /></span><div><h2>大学四年成长路径</h2><p>从左向右展开，每个学期都可以进入查看行动与佐证。</p></div></div>
      <span className="journey-current">当前位于第 {currentIndex + 1} 学期</span>
    </header>
    <div className="journey-scroll">
      <div className="journey-track" aria-hidden="true"><i className="journey-track-progress" style={{ width: `${routeProgress}%` }} /></div>
      <div className="journey-years">
        {years.map(({ yearIndex, semesterIndexes, progress }) => {
          const isPast = semesterIndexes[1] < currentIndex;
          const isCurrent = semesterIndexes.includes(currentIndex);
          return <article className={`journey-year ${isPast ? "past" : ""} ${isCurrent ? "current" : ""}`} key={yearIndex}>
            <div className="journey-year-node">{isPast ? <CheckCircle size={21} weight="fill" /> : yearIndex === 3 ? <FlagBanner size={20} weight="duotone" /> : <span>{yearIndex + 1}</span>}</div>
            <div className="journey-year-copy"><span>大学第 {yearIndex + 1} 年</span><strong>{progress}%</strong></div>
            <div className="journey-semesters">
              {semesterIndexes.map(index => {
                const item = semesters[index];
                if (!item) return null;
                return <button
                  type="button"
                  className={`journey-semester ${selectedIndex === index ? "active" : ""} ${currentIndex === index ? "current" : ""}`}
                  key={item.label}
                  onClick={() => onSelect(index)}
                  aria-pressed={selectedIndex === index}
                  title={`${item.label}：${item.theme}，任务进度 ${item.progress}%`}
                >
                  <span>{item.label}</span><b>{item.theme}</b><i><em style={{ width: `${item.progress}%` }} /></i><small>{item.progress}% 已核验</small>
                </button>;
              })}
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
