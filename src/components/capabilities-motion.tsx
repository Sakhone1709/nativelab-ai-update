'use client';
import {useEffect,type ReactNode} from 'react';
import {useAnimate} from 'framer-motion';

/** Progressive enhancement: server-rendered content is always visible. */
export function CapabilitiesMotion({children}:{children:ReactNode}){
 const [scope,animate]=useAnimate<HTMLDivElement>();
 useEffect(()=>{
  const root=scope.current;if(!root)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width: 767px)');
  const elements=[...root.querySelectorAll<HTMLElement>('[data-cap-reveal]')];
  const cards=[...root.querySelectorAll<HTMLElement>('[data-cap-card]')];
  const hero=root.querySelector<HTMLElement>('.cap-cover');
  const steps=root.querySelector<HTMLElement>('.cap-delivery-steps');
  const network=root.querySelector<HTMLElement>('.cap-flow-network');
  const connect=()=>{
   if(!network||!steps)return;
   const svg=network.querySelector('svg');if(!svg)return;
   const rect=network.getBoundingClientRect();
   svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
   const nodes=[...steps.querySelectorAll<HTMLElement>('.cap-step')];
   for(let index=0;index<nodes.length-1;index++){
    const from=nodes[index].getBoundingClientRect(),to=nodes[index+1].getBoundingClientRect();
    const x1=mobile.matches?from.left+from.width/2-rect.left:index%2===0?from.left+50-rect.left:from.right-50-rect.left;
    const x2=mobile.matches?to.left+to.width/2-rect.left:index%2===0?to.right-50-rect.left:to.left+50-rect.left;
    const y1=from.bottom-rect.top,y2=to.top-rect.top,middle=(y1+y2)/2;
    network.querySelectorAll(`[data-flow-link="${index}"]`).forEach(path=>path.setAttribute('d',`M ${x1} ${y1} C ${x1} ${middle}, ${x2} ${middle}, ${x2} ${y2}`));
   }
  };
  let frame=0,observer:IntersectionObserver|undefined;
  const controls:ReturnType<typeof animate>[]=[];
  const reset=()=>{for(const control of controls)control.stop();for(const el of elements){el.style.opacity='1';el.style.transform='none';}root.style.setProperty('--cap-aurora-y','0px');root.style.setProperty('--cap-aurora-opacity','.18');root.style.setProperty('--cap-line-progress','1');for(const card of cards)card.style.setProperty('--cap-edge','.15');};
  const draw=()=>{
   frame=0;if(document.hidden||reduced.matches)return;
   const height=innerHeight;
   if(hero){const box=hero.getBoundingClientRect();if(box.bottom>0&&box.top<height){const progress=Math.max(0,Math.min(1,-box.top/box.height));root.style.setProperty('--cap-aurora-y',`${progress*(mobile.matches?12:36)}px`);root.style.setProperty('--cap-aurora-opacity',String((mobile.matches?.12:.22)*(1-progress*.8)));}}
   for(const card of cards){const rect=card.getBoundingClientRect();if(rect.bottom<0||rect.top>height){card.style.setProperty('--cap-edge','0');continue;}const proximity=Math.max(0,1-Math.abs(rect.top+rect.height/2-height/2)/(height*.65));card.style.setProperty('--cap-edge',String(proximity*(mobile.matches?.3:.65)));}
   if(steps){const box=steps.getBoundingClientRect();root.style.setProperty('--cap-line-progress',String(Math.max(0,Math.min(1,(height*.7-box.top)/Math.max(1,box.height)))));}
  };
  const schedule=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);};
  const setup=()=>{
   observer?.disconnect();reset();connect();
   if(reduced.matches)return;
   if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const element=entry.target as HTMLElement;observer?.unobserve(element);const delay=parseFloat(element.style.getPropertyValue('--cap-delay')||'0')/1000;controls.push(animate(element,{opacity:[.25,1],transform:['translateY(20px)','translateY(0px)']},{duration:.6,delay,ease:[.22,1,.36,1]}));}},{threshold:.08});for(const element of elements)observer.observe(element);}
   schedule();
  };
  setup();reduced.addEventListener('change',setup);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);
  const sizeObserver=network?new ResizeObserver(connect):undefined;if(network)sizeObserver?.observe(network);
  addEventListener('resize',connect);
  return()=>{observer?.disconnect();sizeObserver?.disconnect();cancelAnimationFrame(frame);reduced.removeEventListener('change',setup);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);removeEventListener('resize',connect);document.removeEventListener('visibilitychange',schedule);reset();};
 },[scope,animate]);
 return <div ref={scope} className="cap-experience">{children}</div>;
}
