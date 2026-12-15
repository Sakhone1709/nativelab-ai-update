"use client";

import { useEffect, useId, useRef } from "react";

export function ArticleWave() {
  const root = useRef<SVGSVGElement>(null);
  const id = useId();
  useEffect(() => {
    const el = root.current; if (!el) return;
    let visible = false;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { el.dataset.running = String(visible && !document.hidden && !media.matches); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(el); document.addEventListener("visibilitychange", sync); media.addEventListener("change", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); media.removeEventListener("change", sync); };
  }, []);
  return <svg ref={root} className="article-wave" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-running="false">
    <defs><radialGradient id={id}><stop stopColor="#91d900" stopOpacity=".13"/><stop offset="1" stopColor="#91d900" stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="760" cy="210" rx="430" ry="250" fill={`url(#${id})`}/>
    {Array.from({ length: 18 }, (_, i) => {
      const d = `M-40 ${260+i*5} C240 ${385-i*3},480 ${40+i*8},720 ${130+i*4} S1000 ${260-i*5},1100 ${75+i*6}`;
      return <g key={i}><path d={d} className="article-wave-line"/>{i%3 === 0 && <path d={d} pathLength="1" className="article-wave-light" style={{ animationDelay: `${i*-1.7}s` }}/>}</g>;
    })}
  </svg>;
}
