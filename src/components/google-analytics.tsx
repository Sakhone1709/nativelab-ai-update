'use client';
import Script from 'next/script';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {useLocale} from 'next-intl';
import {analyticsContext,CONSENT_KEY,GA_ID,hasAnalyticsConsent,trackAnalytics} from '@/lib/analytics';
import {analyticsCopy} from '@/lib/analytics-copy';
import './google-analytics.css';

export function GoogleAnalytics(){
 const pathname=usePathname(),locale=useLocale();
 const copy=analyticsCopy[locale as keyof typeof analyticsCopy]||analyticsCopy.en;
 const [consent,setConsent]=useState(false),[show,setShow]=useState(false),[ready,setReady]=useState(false);
 const last=useRef(''),initialized=useRef(false);
 const enabled=process.env.NODE_ENV==='production'||process.env.NEXT_PUBLIC_ANALYTICS_ENABLE_LOCAL==='true';
 useEffect(()=>{const sync=()=>{const granted=hasAnalyticsConsent();setConsent(granted);(window as unknown as Record<string,unknown>)[`ga-disable-${GA_ID}`]=!granted;window.gtag?.('consent','update',{analytics_storage:granted?'granted':'denied'});try{setShow(!localStorage.getItem(CONSENT_KEY));}catch{setShow(true);}};const timer=setTimeout(sync,0);window.addEventListener('storage',sync);return()=>{clearTimeout(timer);window.removeEventListener('storage',sync);};},[]);
 function choose(granted:boolean){
  try{localStorage.setItem(CONSENT_KEY,granted?'granted':'denied');}catch{}
  setConsent(granted);setShow(false);
  // Disable delivery immediately, including an already-loaded tag after withdrawal.
  (window as unknown as Record<string,unknown>)[`ga-disable-${GA_ID}`]=!granted;
  window.gtag?.('consent','update',{analytics_storage:granted?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(!granted){last.current='';for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(name==='_ga'||name.startsWith('_ga_')){const domains=[undefined,location.hostname,...location.hostname.split('.').map((_,i,a)=>'.'+a.slice(i).join('.'))];for(const domain of domains)document.cookie=`${name}=; Max-Age=0; path=/${domain?`; domain=${domain}`:''}`;}}}
 }
 function initialize(){
  if(initialized.current){setReady(true);return;}initialized.current=true;
  window.dataLayer=window.dataLayer||[];
  // Use the official gtag arguments queue, keeping a single instance across routes.
  window.gtag=window.gtag||function(){
   // Google's official gtag queue uses an Arguments command object.
   // eslint-disable-next-line prefer-rest-params
   window.dataLayer.push(arguments);
  };
  (window as unknown as Record<string,unknown>)[`ga-disable-${GA_ID}`]=!hasAnalyticsConsent();
  window.gtag('consent','default',{analytics_storage:hasAnalyticsConsent()?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  const context=analyticsContext();
  window.gtag('config',GA_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:true,page_location:location.origin+(context?.page_path||'/'),page_referrer:''});
  setReady(true);
 }
 useEffect(()=>{
  if(!consent||!ready)return;
  const timer=setTimeout(()=>{
   const context=analyticsContext();if(!context||last.current===pathname)return;
   last.current=pathname;
   // Titles and slugs are public editorial content; strip all query/hash/referrer data.
   const article=document.querySelector('main.article-detail');
   const safePath=context.page_path;
   window.gtag?.('event','page_view',{...context,page_path:safePath,page_location:location.origin+safePath,page_title:document.title,page_referrer:''});
   if(context.page==='article'&&article)trackAnalytics('article_view');
  },100);
  return()=>clearTimeout(timer);
 },[pathname,consent,ready]);
 useEffect(()=>{
  const click=(event:MouseEvent)=>{
   const element=event.target instanceof Element?event.target.closest('a[data-analytics-event],a'):null;
   if(!element)return;
   const type=element.getAttribute('data-contact-type');
   if(type){trackAnalytics('contact_type_select',{contact_type:type as 'new_ai_project'});return;}
   const href=element.getAttribute('href')||'';
   if(/\/(?:en\/|lo\/|th\/|vi\/|zh-CN\/)?contact(?:#.*)?$/.test(href))trackAnalytics('contact_click');
   if(/\/(?:en\/|lo\/|th\/|vi\/|zh-CN\/)?capabilities(?:#.*)?$/.test(href))trackAnalytics('capabilities_click');
  };
  document.addEventListener('click',click);return()=>document.removeEventListener('click',click);
 },[]);
 return <>
  {consent&&enabled&&<Script id="native-google-tag" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" onReady={initialize}/>}
  <button type="button" className="analytics-settings" onClick={()=>setShow(true)}>{copy.settings}</button>
  {show&&<section className="analytics-consent" role="region" aria-label={copy.title}><strong>{copy.title}</strong><p>{copy.body}</p><div><button type="button" onClick={()=>choose(false)}>{copy.decline}</button><button type="button" onClick={()=>choose(true)}>{copy.accept}</button><button type="button" onClick={()=>setShow(false)} aria-label={copy.close}>×</button></div></section>}
 </>;
}
