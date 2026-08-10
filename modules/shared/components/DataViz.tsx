"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CSSProperties, useMemo, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export type VizDatum = {
  label: string;
  value: number;
  detail?: string;
  color?: string;
};

const chartPalette = ["#ef4438", "#ff7a45", "#f3b43f", "#3f8f72", "#5076b8", "#8c6db5"];

function colorFor(item: VizDatum, index: number) {
  return item.color || chartPalette[index % chartPalette.length];
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function VizSkeleton({ label = "正在生成数据视图" }: { label?: string }) {
  return <div className="viz-skeleton" role="status" aria-label={label}>
    <div className="viz-skeleton-head" />
    <div className="viz-skeleton-bars"><i /><i /><i /><i /><i /></div>
  </div>;
}

export function AnimatedBarChart({
  data,
  title,
  description,
  max,
  depth = false,
  unit = "",
}: {
  data: VizDatum[];
  title: string;
  description?: string;
  max?: number;
  depth?: boolean;
  unit?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const ceiling = Math.max(1, max ?? Math.max(...data.map(item => item.value), 1));
  const signature = data.map(item => `${item.label}:${item.value}`).join("|");

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(".viz-bar-fill", { scaleY: 0, transformOrigin: "center bottom" }, {
      scaleY: 1,
      duration: 0.72,
      stagger: 0.055,
      ease: "expo.out",
      clearProps: "transform",
    });
    gsap.fromTo(".viz-bar-label", { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.36, stagger: 0.04, ease: "expo.out" });
  }, { dependencies: [signature], scope: rootRef, revertOnUpdate: true });

  return <section className={`data-viz data-viz-bars ${depth ? "data-viz-depth" : ""}`} ref={rootRef} aria-label={title}>
    <header className="data-viz-head"><div><h3>{title}</h3>{description && <p>{description}</p>}</div><span>更新后自动重绘</span></header>
    <div className="viz-bar-plot" style={{ "--viz-count": Math.max(data.length, 1) } as CSSProperties}>
      {data.map((item, index) => {
        const height = Math.max(item.value > 0 ? 4 : 0, Math.min(100, item.value / ceiling * 100));
        return <button
          type="button"
          className="viz-bar"
          key={item.label}
          onMouseEnter={() => setActive(index)}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(index)}
          onBlur={() => setActive(null)}
          aria-label={`${item.label} ${item.value}${unit}。${item.detail ?? ""}`}
        >
          <span className="viz-bar-value">{item.value}{unit}</span>
          <span className="viz-bar-rail"><i className="viz-bar-fill" style={{ height: `${height}%`, background: colorFor(item, index) }} /></span>
          <span className="viz-bar-label">{item.label}</span>
          {active === index && <span className="viz-tooltip"><b>{item.label}</b><em>{item.value}{unit}</em><small>{item.detail || "当前数据值"}</small></span>}
        </button>;
      })}
    </div>
  </section>;
}

export function AnimatedDonutChart({
  data,
  title,
  description,
  centerLabel = "总计",
  unit = "",
}: {
  data: VizDatum[];
  title: string;
  description?: string;
  centerLabel?: string;
  unit?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const circumference = 2 * Math.PI * 46;
  const segments = useMemo(() => data.map((item, index) => {
    const lengthFor = (candidate: VizDatum) => total ? Math.max(0, candidate.value) / total * circumference : 0;
    const offset = data.slice(0, index).reduce((sum, candidate) => sum + lengthFor(candidate), 0);
    return { ...item, length: lengthFor(item), offset, color: colorFor(item, index) };
  }), [data, total, circumference]);
  const signature = data.map(item => `${item.label}:${item.value}`).join("|");

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const circles = gsap.utils.toArray<SVGCircleElement>(".viz-donut-segment");
    gsap.fromTo(circles, { scale: 0.72, rotation: -156, autoAlpha: 0, transformOrigin: "50% 50%" }, {
      scale: 1,
      rotation: -90,
      autoAlpha: 1,
      duration: 0.72,
      stagger: 0.065,
      ease: "expo.out",
    });
    gsap.fromTo(".viz-donut-center", { scale: 0.86, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.48, ease: "expo.out", delay: 0.12 });
  }, { dependencies: [signature], scope: rootRef, revertOnUpdate: true });

  return <section className="data-viz data-viz-donut" ref={rootRef} aria-label={title}>
    <header className="data-viz-head"><div><h3>{title}</h3>{description && <p>{description}</p>}</div><span>悬停查看明细</span></header>
    <div className="viz-donut-layout">
      <div className="viz-donut-canvas">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${title}，共 ${total}${unit}`}>
          <circle className="viz-donut-track" cx="60" cy="60" r="46" />
          {segments.map((item, index) => <circle
            key={item.label}
            className={`viz-donut-segment ${active === index ? "active" : ""}`}
            cx="60"
            cy="60"
            r="46"
            pathLength={circumference}
            stroke={item.color}
            strokeDasharray={`${item.length} ${circumference - item.length}`}
            strokeDashoffset={-item.offset}
            tabIndex={0}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
          ><title>{`${item.label}：${item.value}${unit}。${item.detail ?? ""}`}</title></circle>)}
        </svg>
        <div className="viz-donut-center"><strong>{active == null ? total : data[active]?.value ?? total}{unit}</strong><span>{active == null ? centerLabel : data[active]?.label}</span></div>
      </div>
      <div className="viz-legend">
        {data.map((item, index) => <button type="button" key={item.label} onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}>
          <i style={{ background: colorFor(item, index) }} /><span><b>{item.label}</b><small>{item.detail || "数据分类"}</small></span><strong>{item.value}{unit}</strong>
        </button>)}
      </div>
    </div>
  </section>;
}

export function AnimatedLineChart({
  data,
  title,
  description,
  max,
  unit = "",
}: {
  data: VizDatum[];
  title: string;
  description?: string;
  max?: number;
  unit?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const width = 520;
  const height = 210;
  const padX = 34;
  const padY = 24;
  const ceiling = Math.max(1, max ?? Math.max(...data.map(item => item.value), 1));
  const points = data.map((item, index) => ({
    x: data.length <= 1 ? width / 2 : padX + index * (width - padX * 2) / (data.length - 1),
    y: height - padY - Math.min(1, Math.max(0, item.value / ceiling)) * (height - padY * 2),
  }));
  const path = points.length ? `M ${points.map(point => `${point.x} ${point.y}`).join(" L ")}` : "";
  const area = points.length ? `${path} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z` : "";
  const signature = data.map(item => `${item.label}:${item.value}`).join("|");

  useGSAP(() => {
    if (prefersReducedMotion() || !pathRef.current) return;
    const length = pathRef.current.getTotalLength();
    gsap.fromTo(pathRef.current, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.95, ease: "expo.out" });
    gsap.fromTo(".viz-line-area", { autoAlpha: 0 }, { autoAlpha: 0.13, duration: 0.55, delay: 0.22, ease: "power2.out" });
    gsap.fromTo(".viz-line-point", { scale: 0, transformOrigin: "center" }, { scale: 1, duration: 0.38, stagger: 0.055, delay: 0.18, ease: "expo.out" });
  }, { dependencies: [signature], scope: rootRef, revertOnUpdate: true });

  return <section className="data-viz data-viz-line" ref={rootRef} aria-label={title}>
    <header className="data-viz-head"><div><h3>{title}</h3>{description && <p>{description}</p>}</div><span>折线随数据重绘</span></header>
    <div className="viz-line-canvas">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        {[0.25, 0.5, 0.75].map(value => <line key={value} className="viz-grid-line" x1={padX} x2={width - padX} y1={padY + (height - padY * 2) * value} y2={padY + (height - padY * 2) * value} />)}
        <path className="viz-line-area" d={area} />
        <path ref={pathRef} className="viz-line-path" d={path} />
        {points.map((point, index) => <g className="viz-line-point" key={data[index].label} tabIndex={0} onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}>
          <circle className="viz-line-hit" cx={point.x} cy={point.y} r="16" />
          <circle className="viz-line-dot" cx={point.x} cy={point.y} r="5" />
          <title>{`${data[index].label}：${data[index].value}${unit}。${data[index].detail ?? ""}`}</title>
        </g>)}
      </svg>
      {active != null && <div className="viz-line-tooltip" style={{ left: `${points[active].x / width * 100}%`, top: `${points[active].y / height * 100}%` }}><b>{data[active].label}</b><strong>{data[active].value}{unit}</strong><small>{data[active].detail || "当前节点"}</small></div>}
      <div className="viz-line-labels">{data.map(item => <span key={item.label}>{item.label}</span>)}</div>
    </div>
  </section>;
}
