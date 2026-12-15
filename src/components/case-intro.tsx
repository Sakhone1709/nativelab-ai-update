"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { FileSearch, Network, ShieldCheck, CircuitBoard } from "lucide-react";

const icons=[FileSearch,Network,ShieldCheck,CircuitBoard];
export function CaseIntro({labels}:{labels:string[]}) {
  const root=useRef<HTMLDivElement>(null);
  const id=useId();
  const t=useTranslations("Profiles.case-studies.heroNetwork");
  const descriptions=t.raw("descriptions") as string[];
  const [selected,setSelected]=useState<number|null>(null);
  useEffect(()=>{
    const el=root.current;if(!el)return;
    let visible=false;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>{el.dataset.running=String(visible&&!document.hidden&&!media.matches);};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05});
    observer.observe(el);document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync);
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);media.removeEventListener('change',sync);};
  },[]);
  return <div ref={root} className="case-intro ai-workflow-network" data-running="false">
    <svg viewBox="0 0 640 370" className="ai-network-art case-orbit-art" role="group" aria-label={t("label")}>
      <defs>
        <radialGradient id={`${id}-halo`}><stop stopColor="#9fe000" stopOpacity=".2"/><stop offset="1" stopColor="#9fe000" stopOpacity="0"/></radialGradient>
        <linearGradient id={`${id}-glass`} x2=".8" y2="1"><stop stopColor="#243d27" stopOpacity=".9"/><stop offset="1" stopColor="#0a170e" stopOpacity=".95"/></linearGradient>
        <radialGradient id={`${id}-core`}><stop stopColor="#243e1c"/><stop offset="1" stopColor="#0a150c"/></radialGradient>
      </defs>
      <ellipse cx="330" cy="185" rx="290" ry="182" fill={`url(#${id}-halo)`}/>
      <g className="case-orbit-rings" fill="none" stroke="#b4e96d">
        <circle cx="320" cy="185" r="72" opacity=".2"/>
        <circle cx="320" cy="185" r="94" opacity=".1" strokeDasharray="3 9"/>
        <ellipse cx="320" cy="185" rx="235" ry="128" opacity=".08"/>
        <ellipse cx="320" cy="185" rx="300" ry="168" opacity=".05"/>
      </g>
      {['M170 87 C220 87 215 155 267 166','M470 87 C420 87 425 155 373 166','M170 283 C220 283 215 215 267 204','M470 283 C420 283 425 215 373 204'].map((d,i)=><g key={d} className="ai-network-connection" data-highlight={selected===i}>
        <path d={d} className="ai-network-track"/>
        <path d={d} pathLength="1" className="ai-network-signal" style={{animationDelay:`${i*1.2}s`}}/>
      </g>)}
      <path d="M0 185 H244 M396 185 H640" className="case-orbit-horizon"/>
      <g className="case-orbit-core">
        <circle cx="320" cy="185" r="55" fill={`url(#${id}-core)`} stroke="#b8ef7480"/>
        <circle cx="320" cy="185" r="60" fill="none" stroke="#b8ef7425"/>
        <image href="/brand/native-ai-symbol.svg" x="284" y="149" width="72" height="72"/>
      </g>
      {labels.map((label,i)=>{const Icon=icons[i];const x=i%2===0?36:434;const y=i<2?61:257;return <g key={label} transform={`translate(${x} ${y})`}>
        <g className="ai-network-node case-orbit-card" style={{animationDelay:`${i*.18}s`}} data-selected={selected===i} tabIndex={0} role="group" aria-label={`${i+1}. ${label}: ${descriptions[i]}`} aria-describedby={`${id}-detail`} onMouseEnter={()=>setSelected(i)} onMouseLeave={()=>setSelected(null)} onFocus={()=>setSelected(i)} onBlur={()=>setSelected(null)}>
          <rect width="170" height="56" rx="17" fill={`url(#${id}-glass)`} className="ai-network-shell" style={{animationDelay:`${i*1.2}s`}}/>
          <Icon x="15" y="16" width="24" height="24" strokeWidth="1.5" aria-hidden="true" className="ai-network-icon"/>
          <text x="49" y="26" className="ai-network-label case-orbit-label">{label}</text>
          <rect x="49" y="36" width="65" height="3" rx="1.5" fill="#b0d58c" opacity=".18"/>
          <rect x="120" y="36" width="26" height="3" rx="1.5" fill="#b0d58c" opacity=".1"/>
          <text x="15" y="-10" className="ai-network-index">0{i+1}</text>
        </g>
      </g>;})}
    </svg>
    <ol className="ai-network-mobile-labels" aria-hidden="true">{labels.map((label,i)=><li key={label}><span>0{i+1}</span>{label}</li>)}</ol>
    <p className="ai-network-detail" id={`${id}-detail`}>{selected===null?t("summary"):descriptions[selected]}</p>
  </div>;
}
