"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { trackAnalytics } from '@/lib/analytics';
import { MessageCircle, X } from "lucide-react";
import { BrandMark } from "@/components/site-chrome";
import { AssistantChat } from "@/components/assistant-chat";
import { AnimatePresence,motion,useReducedMotion } from "framer-motion";

export function FloatingChat() {
  const t=useTranslations('Chat');
  const assistant=useTranslations('Assistant.flow');
  const reduceMotion=useReducedMotion();
  const [open,setOpen]=useState(false);
  const [tabActive,setTabActive]=useState(true);
  useEffect(()=>{
    const sync=()=>setTabActive(!document.hidden);
    sync();document.addEventListener('visibilitychange',sync);
    return()=>document.removeEventListener('visibilitychange',sync);
  },[]);
  const trigger=useRef<HTMLButtonElement>(null);
  const close=useRef<HTMLButtonElement>(null);
  const panel=useRef<HTMLElement>(null);
  const dismiss=()=>{setOpen(false);trigger.current?.focus();};
  useEffect(()=>{
    if(!open)return;
    close.current?.focus();
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus();}};
    const outside=(e:PointerEvent)=>{if(!panel.current?.contains(e.target as Node)&&!trigger.current?.contains(e.target as Node))setOpen(false);};
    document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);};
  },[open]);
  return <div className="floating-chat" data-tab-active={tabActive}>
    <AnimatePresence>{open&&<motion.section initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} transition={{duration:reduceMotion?0:.22}} ref={panel} className="chat-panel assistant-panel" id="native-chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
      <div className="chat-header"><BrandMark uid="chat" className="chat-brand"/><div><h2 id="chat-title">NativeLab AI</h2><p><span aria-hidden="true"/>{assistant('status')}</p></div><button ref={close} type="button" onClick={dismiss} aria-label={t('close')}><X size={20}/></button></div>
      <AssistantChat open={open}/>

    </motion.section>}</AnimatePresence>
    <button ref={trigger} type="button" className="chat-trigger" aria-label={open?t('close'):t('open')} aria-expanded={open} aria-controls={open?'native-chat-panel':undefined} onClick={()=>{if(!open)trackAnalytics('chat_open');setOpen(!open);}}>{open?<X size={25}/>:<MessageCircle size={27}/>}</button>
  </div>;
}
