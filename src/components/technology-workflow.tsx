"use client";

import { useEffect, useRef, useState, useId } from "react";
import { useTranslations } from "next-intl";
import { FileSearch, Network, ShieldCheck, UserCheck, CircuitBoard, Check, Clock3 } from "lucide-react";

import "./technology-workflow-refined.css";

const paths = ["M190 100 H222", "M222 100 L270 65 L320 100 H410 M222 100 H320 M222 100 L270 135 L320 100", "M500 150 V205 H100 V250", "M190 300 H225 V345 H250", "M350 345 H380 V300 H410"];
const icons = [FileSearch, Network, ShieldCheck, UserCheck, CircuitBoard];

export function TechnologyWorkflow() {
  const t=useTranslations('Profiles.technology.workflow');
  const w={demo:t('demo'),boundary:t('boundary'),approval:t('approval'),trail:t('trail'),rest:t('rest'),pending:t('pending'),done:t('done'),values:t.raw('values') as string[]};
  const root=useRef<HTMLDivElement>(null);
  const explanationId=useId();
  useEffect(()=>{
    const el=root.current;if(!el)return;
    const diagram=el.querySelector<HTMLElement>('.workflow-diagram');
    const svg=el.querySelector<SVGSVGElement>('.workflow-paths');
    if(!diagram||!svg)return;
    const align=()=>{
      const box=diagram.getBoundingClientRect();if(!box.width||!box.height)return;
      const cards=Array.from(diagram.querySelectorAll<HTMLElement>('.workflow-stage button')).map(node=>{
        const r=node.getBoundingClientRect();return {l:(r.left-box.left)/box.width*600,r:(r.right-box.left)/box.width*600,t:(r.top-box.top)/box.height*410,b:(r.bottom-box.top)/box.height*410,y:(r.top+r.height/2-box.top)/box.height*410};
      });if(cards.length!==5)return;
      const [a,b,c,d,e]=cards,m=(a.r+b.l)/2,y=a.y,split=a.r+18,merge=b.l-18;
      const routes=[
        'M'+a.r+' '+y+' H'+split,
        'M'+split+' '+y+' L'+m+' '+(y-28)+' L'+merge+' '+y+' H'+b.l+' M'+split+' '+y+' H'+merge+' M'+split+' '+y+' L'+m+' '+(y+28)+' L'+merge+' '+y,
        'M'+((b.l+b.r)/2)+' '+b.b+' V'+((b.b+c.t)/2)+' H'+((c.l+c.r)/2)+' V'+c.t,
        'M'+c.r+' '+c.y+' H'+((c.r+d.l)/2)+' V'+d.y+' H'+d.l,
        'M'+d.r+' '+d.y+' H'+((d.r+e.l)/2)+' V'+e.y+' H'+e.l
      ];
      svg.querySelectorAll('.workflow-edge').forEach((g,i)=>{g.querySelector('.workflow-track')?.setAttribute('d',routes[i]);g.querySelectorAll('.workflow-signal').forEach((path,j)=>path.setAttribute('d',i===1?'M'+split+' '+y+' L'+m+' '+(y+(j-1)*28)+' L'+merge+' '+y+' H'+b.l:routes[i]));});
      svg.querySelectorAll('.workflow-processor').forEach((node,i)=>node.setAttribute('transform','translate('+(m-270)+' '+(y+(i-1)*28-[65,100,135][i])+')'));
      const boundary=svg.querySelector('.workflow-boundary');boundary?.setAttribute('height',String(Math.max(a.b,b.b)+14-20));
    };
    const observer=new ResizeObserver(align);observer.observe(diagram);diagram.querySelectorAll('button').forEach(node=>observer.observe(node));align();return()=>observer.disconnect();
  },[]);
  const [phase,setPhase]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [staticMode,setStaticMode]=useState(false);
  useEffect(()=>{
    const el=root.current;
    if(!el)return;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,last=0,elapsed=0,visible=false,previous=-1;
    const render=(now:number)=>{
      frame=0;
      if(!visible || document.hidden || media.matches)return;
      elapsed+=last?Math.min(now-last,80):0; last=now;
      const t=elapsed/1000%15;
      const stage=t<2?0:t<5?1:t<7?2:t<9.5?3:t<11.5?4:5;
      if(stage!==previous){setPhase(stage);previous=stage;}
      const bounds=[0,2,5,7,9.5,11.5,15];
      const progress=(t-bounds[stage])/(bounds[stage+1]-bounds[stage]);
      el.style.setProperty('--flow-progress',String((1-Math.cos(progress*Math.PI))/2));
      frame=requestAnimationFrame(render);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);last=0;
      setStaticMode(media.matches);
      if(media.matches){setPhase(5);return;}
      if(visible&&!document.hidden)frame=requestAnimationFrame(render);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05});
    observer.observe(el); document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync);sync();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',sync);media.removeEventListener('change',sync);};
  },[]);
  const stages=t.raw('stages') as {title:string;description:string}[];
  return <div ref={root} className="case-workflow technology-workflow-refined" data-phase={phase} data-selected={selected ?? ''} data-static={staticMode} role="group" aria-label={w.trail}>
    <p className="workflow-demo">{w.demo}</p>
    <p className="workflow-order">{w.trail}</p>
    <div className="workflow-diagram">
      <svg className="workflow-paths" viewBox="0 0 600 410" preserveAspectRatio="none" aria-hidden="true">
        <rect x="6" y="20" width="382" height="155" rx="14" className="workflow-boundary" />
        {paths.map((d,i)=><g key={d} className={`workflow-edge edge-${i}`} data-active={phase===i||selected===i}>
          <path d={d} className="workflow-track"/>
          {i===1 ? [65,100,135].map((y,index)=><path key={y} d={`M222 100 L270 ${y} L320 100 H410`} pathLength="1" className={`workflow-signal branch-${index}`}/>) : <path d={d} pathLength="1" className="workflow-signal"/>}
        </g>)}
        {[65,100,135].map((y,i)=><g key={y} className="workflow-processor"><rect x="262" y={y-8} width="16" height="16" rx="3"/><text x="270" y={y+3} textAnchor="middle">{i+1}</text></g>)}
        {[0,1,2,3].map(i=><g key={i} className={`workflow-document document-${i}`}><rect x="0" y="-6" width="9" height="12" rx="1"/><path d="M2 -2 H7 M2 1 H6"/></g>)}
      </svg>
      <span className="workflow-boundary-label">{w.boundary}</span>
      <ol className="workflow-stages">
        {stages.map((stage,i)=>{const Icon=icons[i];return <li key={i} className={`workflow-stage stage-${i}`} data-active={phase===i||selected===i}>
          <button type="button" onMouseEnter={()=>setSelected(i)} onMouseLeave={()=>setSelected(null)} onFocus={()=>setSelected(i)} onBlur={()=>setSelected(null)} aria-describedby={explanationId}>
            <span className="workflow-stage-top"><Icon size={21} aria-hidden="true"/><strong>{stage.title}</strong><span className="workflow-number">{i+1}</span></span>
            <span className="workflow-description">{stage.description}</span>
            {i===2&&<Check className="workflow-check" size={15} aria-hidden="true"/>}
            {i===3&&<span className="workflow-state">{phase>=4||staticMode?<Check size={13}/>:<Clock3 size={13}/>} {w.approval}</span>}
            {i===4&&<span className="workflow-state">{phase>=5||staticMode?<Check size={13}/>:<Clock3 size={13}/>} {phase>=5||staticMode?w.done:w.pending}</span>}
          </button>
        </li>;})}
      </ol>
    </div>
    <div className="workflow-explanation" id={explanationId}><span aria-hidden="true">{selected===null?(phase===5?'↳':`${phase+1} / 5`):`${selected+1} / 5`}</span><p>{selected!==null?w.values[selected]:phase===5?w.rest:w.values[phase]}</p></div>
  </div>;
}
