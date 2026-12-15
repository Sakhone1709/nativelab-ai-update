/** Analytics accepts only fixed event names and approved non-personal values. */
export const GA_ID = 'G-LZ8357KHEG';
export const CONSENT_KEY = 'native-analytics-consent-v1';
export type AnalyticsEvent = 'contact_click'|'contact_form_submit'|'chat_open'|'chat_start'|'language_change'|'article_view'|'article_search'|'capabilities_click'|'meeting_request'|'contact_type_select';
const allowed = new Set<AnalyticsEvent>(['contact_click','contact_form_submit','chat_open','chat_start','language_change','article_view','article_search','capabilities_click','meeting_request','contact_type_select']);
export const contactTypes = ['new_ai_project','technical_review','partnership','ai_consultation','technical_support','book_a_meeting'] as const;
const locales = ['en','lo','th','vi','zh-CN'];
declare global { interface Window { dataLayer: unknown[]; gtag?: (...args: unknown[])=>void; } }
export function hasAnalyticsConsent() { try { return localStorage.getItem(CONSENT_KEY)==='granted'; } catch { return false; } }
export function analyticsContext() {
 const parts=location.pathname.split('/').filter(Boolean), language=locales.includes(parts[0])?parts.shift()!:'en';
 // Allow only public, known routes. Never transmit query strings or arbitrary URL segments.
 const publicPages=['company','capabilities','technology','case-studies','article','contact','privacy-policy','terms-of-service'];
 const page=parts[0]||'home';
 if(page!=='home'&&!publicPages.includes(page))return null;
 const slugs=['enterprise-ai-agents','data-to-decisions','practical-rag-guide','evaluation-before-scale','private-ai-architecture','workflow-first-engineering'];
 if(parts.length>1&&(page!=='article'||parts.length!==2||!slugs.includes(parts[1])))return null;
 const path=page==='home'?'':`/${page}${page==='article'&&parts[1]?`/${parts[1]}`:''}`;
 return {language,page,page_path:`${language==='en'?'':`/${language}`}${path}`||'/'};
}
export function trackAnalytics(name:AnalyticsEvent, params:{contact_type?:typeof contactTypes[number];language?:string}={}) {
 if(typeof window==='undefined'||!allowed.has(name)||!hasAnalyticsConsent()||!window.gtag)return;
 const context=analyticsContext();if(!context)return;
 const safe:Record<string,string>={language:context.language,page_path:context.page_path,page_location:location.origin+context.page_path,page_referrer:''};
 if(params.contact_type&&contactTypes.includes(params.contact_type))safe.contact_type=params.contact_type;
 if(params.language&&locales.includes(params.language))safe.language=params.language;
 window.gtag('event',name,safe);
}
