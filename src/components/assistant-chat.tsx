"use client";

import { useEffect,useRef,useState,type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight,Send,ShieldCheck,LockKeyhole,RotateCcw,Mail,Bot,ArrowLeft,CheckCircle } from 'lucide-react';
import './assistant-chat.css';
import {trackAnalytics} from '@/lib/analytics';

type Message={id:string;role:'user'|'assistant';text:string;createdAt:number;source?:'mock'|'live'};
type State='loading'|'welcome'|'register'|'verify'|'chat'|'success'|'pending';
export function AssistantChat({open}:{open:boolean}){
 const locale=useLocale(),t=useTranslations();
 const c=t.raw('Assistant') as typeof import('../../messages/en.json').Assistant;
 const f=c.flow;
 const [subject,setSubject]=useState(''),[inquiry,setInquiry]=useState(''),[delivery,setDelivery]=useState('');
 const [step,setStep]=useState<State>('loading'),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [firstName,setFirstName]=useState(''),[surname,setSurname]=useState(''),[email,setEmail]=useState(''),[consent,setConsent]=useState(false),[code,setCode]=useState(''),[draft,setDraft]=useState('');
 const [modes,setModes]=useState({emailMode:'live',aiMode:'live',aiConfigured:false});
 const [expiresAt,setExpiresAt]=useState(0),[expiresIn,setExpiresIn]=useState(0);
 const [messages,setMessages]=useState<Message[]>([]),[partial,setPartial]=useState(''),[resendAt,setResendAt]=useState(0),[remaining,setRemaining]=useState(0),[confirmation,setConfirmation]=useState<'messages'|null>(null);
 const log=useRef<HTMLDivElement>(null),abort=useRef<AbortController|null>(null),panel=useRef<HTMLDivElement>(null),changedStep=useRef(step);
 const report=(data:{error?:string;retryAfter?:number})=>{setError(data.error && data.error in c.errors ? data.error : 'unavailable');if(data.retryAfter)setResendAt(Date.now()+data.retryAfter*1000);if(data.error==='unauthorized'){if(step==='chat'){setError('guestExpired');setStep('welcome');}else setStep('register');setMessages([]);}};
 useEffect(()=>{if(!open)return;const controller=new AbortController();fetch('/api/assistant-flow/state',{cache:'no-store',signal:controller.signal}).then(async r=>{const data=await r.json();if(!r.ok)throw new Error();setReady(data.configured);setModes({emailMode:data.emailMode,aiMode:data.aiMode,aiConfigured:data.aiConfigured});setMessages(data.messages||[]);setStep('welcome');}).catch(e=>{if(e.name!=='AbortError'){setStep('welcome');setReady(false);}});return()=>controller.abort();},[open]);
 useEffect(()=>{if(step!=='verify')return;const sync=()=>{setRemaining(Math.max(0,Math.ceil((resendAt-Date.now())/1000)));setExpiresIn(Math.max(0,Math.ceil((expiresAt-Date.now())/1000)));};sync();const timer=setInterval(sync,1000);return()=>clearInterval(timer);},[step,resendAt,expiresAt]);
 useEffect(()=>{const el=log.current;if(!el)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;el.scrollTo({top:el.scrollHeight,behavior:reduced||partial?'auto':'smooth'});},[messages,partial,busy]);
 useEffect(()=>{if(step!==changedStep.current){changedStep.current=step;panel.current?.querySelector<HTMLElement>('input,textarea,button')?.focus();}},[step]);
 useEffect(()=>()=>abort.current?.abort(),[]);
 async function request(action:string,data:unknown={},method='POST'){
  const response=await fetch('/api/assistant-flow/'+action,{method,headers:{'Content-Type':'application/json','X-Native-Locale':locale},body:method==='DELETE'?undefined:JSON.stringify(data)}),result=await response.json();if(!response.ok){report(result);return null;}return result;
 }
 async function register(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;setError('');
  // Read the visible form before disabling it: browser autofill may precede React state updates.
  const form=new FormData(event.currentTarget);
  const profile={firstName:String(form.get('firstName')||'').trim(),surname:String(form.get('surname')||'').trim(),email:String(form.get('email')||'').trim(),subject:String(form.get('subject')||'').trim(),message:String(form.get('inquiry')||'').trim(),consent:form.get('consent')==='on',website:String(form.get('website')||'')};
  setFirstName(profile.firstName);setSurname(profile.surname);setEmail(profile.email);setConsent(profile.consent);
  if(!profile.firstName||!profile.surname){report({error:'invalidName'});return;}
  if(!profile.consent){report({error:'consentRequired'});return;}
  if(!profile.message){report({error:'invalidInquiry'});return;}
  setBusy(true);try{const result=await request('register',profile);if(result){setResendAt(result.resendAt);setExpiresAt(result.expiresAt);setCode('');setStep('verify');}}catch{report({});}finally{setBusy(false);}
 }
 const trackedInquiry=useRef(false);
 async function submitInquiry(){setStep('pending');const result=await request('submit');if(result){if(result.status==='sent'&&!trackedInquiry.current){trackAnalytics('contact_form_submit');trackedInquiry.current=true;}setDelivery(result.status);setStep(result.status==='pending'?'pending':'success');}}
 async function verifyCode(event:FormEvent){event.preventDefault();setError('');setBusy(true);try{if(await request('verify',{code})){setCode('');await submitInquiry();}}catch{report({});}finally{setBusy(false);}}
 async function startChat(){setBusy(true);setError('');try{const result=await request('start');if(result){trackAnalytics('chat_start');setMessages(result.messages);setStep('chat');}}catch{report({});}finally{setBusy(false);}}
 function newContact(){trackedInquiry.current=false;setFirstName('');setSurname('');setEmail('');setSubject('');setInquiry('');setConsent(false);setCode('');setError('');setDelivery('');setStep('register');}
 function back(){setError('');setConfirmation(null);setStep('welcome');}
 async function resend(){setBusy(true);setError('');try{const result=await request('resend');if(result){setResendAt(result.resendAt);setExpiresAt(result.expiresAt);setCode('');}}catch{report({});}finally{setBusy(false);}}
 async function clear(){setBusy(true);setError('');try{if(await request('reset')){setMessages([]);setPartial('');setConfirmation(null);}}catch{report({});}finally{setBusy(false);}}
 async function send(event:FormEvent){event.preventDefault();if(!draft.trim()||busy)return;const message=draft.trim();setError('');setBusy(true);setPartial('');const controller=new AbortController();abort.current=controller;
  try{const response=await fetch('/api/assistant-flow/chat',{method:'POST',headers:{'Content-Type':'application/json','X-Native-Locale':locale},body:JSON.stringify({message}),signal:controller.signal});if(!response.ok){report(await response.json());return;}setDraft('');const reader=response.body!.getReader(),decoder=new TextDecoder();let buffer='',finished=false;
   while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let end:number;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);if(!line.trim())continue;const item=JSON.parse(line);if(item.type==='user')setMessages(m=>[...m,item.message]);if(item.type==='delta')setPartial(p=>p+item.text);if(item.type==='done'){setMessages(m=>[...m,item.message]);setPartial('');finished=true;}if(item.type==='error'){report(item);finished=true;setPartial('');}}}
   if(!finished){report({error:'aiFailed'});setPartial('');}
  }catch{report({error:'aiFailed'});setPartial('');}finally{setBusy(false);abort.current=null;}
 }
 const privacy=<details className="assistant-privacy"><summary>{c.policy}</summary><p>{f.policy}</p></details>;
 return <div className="assistant-content" ref={panel}
  onInput={event=>{if((event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement)){event.target.setCustomValidity('');setError('');}}}
  onInvalid={event=>{const input=event.target;if(!(input instanceof HTMLInputElement)&&!(input instanceof HTMLTextAreaElement))return;input.setCustomValidity(input.type==='checkbox'?c.validation.consent:input.type==='email'?c.validation.email:input.classList.contains('assistant-otp')?c.validation.code:c.validation.required);}}>
  {(modes.emailMode==='test'||modes.aiMode==='mock')&&<aside className="assistant-mode-notice" role="status">{modes.emailMode==='test'&&['register','verify','pending','success'].includes(step)&&<p>{c.testEmail}</p>}{modes.aiMode==='mock'&&<p>{c.mockMode}</p>}</aside>}
  {['register','verify'].includes(step)&&<ol className="assistant-progress" aria-label={f.progress}>{[c.register,c.confirm,f.contact].map((label,i)=><li key={label} aria-current={(step==='register'?0:1)===i?'step':undefined}><span>{i+1}</span>{label}</li>)}</ol>}
  {step!=='welcome'&&step!=='loading'&&<button className="assistant-back" type="button" disabled={busy} onClick={back}><ArrowLeft size={14}/>{f.back}</button>}
  {step==='loading'?<p className="assistant-status" role="status">{c.loading}</p>:step==='welcome'?<div className="assistant-onboard"><div className="assistant-intro"><Bot size={26}/><h3>{f.welcome}</h3><p>{f.help}</p></div><button className="assistant-choice" type="button" disabled={busy} onClick={startChat}><Bot size={25}/><span><strong>{f.start}</strong><small>{f.chatDescription}</small></span><ArrowRight size={17}/></button><button className="assistant-choice" type="button" disabled={busy} onClick={newContact}><Mail size={25}/><span><strong>{f.contact}</strong><small>{f.contactDescription}</small></span><ArrowRight size={17}/></button>{!modes.aiConfigured&&<p className="assistant-notice">{c.aiUnavailable}</p>}</div>:step==='success'||step==='pending'?<div className="assistant-onboard"><div className="assistant-intro"><CheckCircle size={28}/><h3>{busy?f.submitting:step==='pending'?f.pending:delivery==='test'?f.testSaved:f.sent}</h3><p role="status">{step==='pending'?f.pendingDescription:delivery==='test'?f.testDescription:f.sentDescription}</p></div>{step==='pending'&&<button className="assistant-primary" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await submitInquiry();}catch{report({});}finally{setBusy(false);}}}>{f.retry}</button>}<button className="assistant-primary" disabled={busy} onClick={newContact}>{f.contact}</button><button className="assistant-choice" disabled={busy} onClick={startChat}>{f.start}<ArrowRight size={17}/></button></div>:step==='register'?<div className="assistant-onboard">
   <div className="assistant-intro"><LockKeyhole size={22}/><h3>{f.contactIntro}</h3><p>{f.contactDescription}</p></div>
   {!ready&&<div className="assistant-notice" role="status"><p>{c.unavailable}</p><a href="mailto:Info@nativelab.ai"><Mail size={14}/>{c.contact}</a></div>}
   <form onSubmit={register}><div className="assistant-name-row"><label>{c.first}<input name="firstName" required autoComplete="given-name" maxLength={70} value={firstName} onChange={e=>setFirstName(e.target.value)} disabled={busy}/></label><label>{c.surname}<input name="surname" required autoComplete="family-name" maxLength={70} value={surname} onChange={e=>setSurname(e.target.value)} disabled={busy}/></label></div>
   <label>{c.email}<input name="email" required type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></label>
   <label>{f.subject}<input name="subject" maxLength={160} value={subject} onChange={e=>setSubject(e.target.value)} disabled={busy}/></label>
   <label>{f.message}<textarea name="inquiry" required rows={4} maxLength={4000} placeholder={f.messagePlaceholder} value={inquiry} onChange={e=>setInquiry(e.target.value)} disabled={busy}/></label>
   <div className="assistant-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   <label className="assistant-consent"><input name="consent" type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)} disabled={busy}/><span>{f.consent}</span></label>{privacy}
   <button className="assistant-primary" type="submit" disabled={busy||!ready}>{busy?'…':c.sendCode}<ArrowRight size={16}/></button></form>
  </div>:step==='verify'?<div className="assistant-onboard"><div className="assistant-intro"><Mail size={24}/><h3>{c.verifyTitle}</h3><p>{f.verifyText}</p></div><p className="assistant-expiration" role="timer" aria-live="off">{expiresIn>0?c.expires.replace('{seconds}',String(expiresIn)):c.expired}</p><form onSubmit={verifyCode}><label>{c.code}<input className="assistant-otp" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} disabled={busy}/></label><button className="assistant-primary" type="submit" disabled={busy||code.length!==6||expiresIn===0}>{f.verifyButton}<ShieldCheck size={16}/></button></form><div className="assistant-verify-actions"><button type="button" onClick={resend} disabled={busy||remaining>0}>{c.resend}{remaining>0?` · ${remaining} ${c.seconds}`:''}</button><button type="button" disabled={busy} onClick={()=>{setStep('register');setCode('');setError('');}}>{c.change}</button></div>{privacy}</div>:<>
   <div className="assistant-tools"><span><Bot size={14}/>{f.guestStatus}</span><button type="button" disabled={busy} title={c.reset} aria-label={c.reset} onClick={()=>setConfirmation('messages')}><RotateCcw size={16}/></button></div>
   <div className="assistant-log" ref={log} role="log" aria-label={c.chat} aria-live="polite" aria-relevant="additions"><div className="assistant-message assistant-bot"><p>{f.guestWelcome}</p></div>{messages.map(m=><div key={m.id} className={`assistant-message ${m.role==='user'?'assistant-user':'assistant-bot'}`}>{m.source==='mock'&&<strong className="assistant-mock-label">{c.mockLabel}</strong>}<p>{m.text}</p><time dateTime={new Date(m.createdAt).toISOString()}>{new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit'}).format(m.createdAt)}</time></div>)}{partial&&<div className="assistant-message assistant-bot" aria-live="off"><p>{partial}</p></div>}{busy&&<p className="assistant-typing" role="status"><span/>{c.typing}</p>}</div>
   {!modes.aiConfigured&&<p className="assistant-notice" role="status">{c.aiUnavailable}</p>}
   <form className="assistant-composer" onSubmit={send}><textarea aria-label={c.send} placeholder={c.placeholder} value={draft} maxLength={2000} rows={2} disabled={busy||!modes.aiConfigured} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}}}/><button type="submit" aria-label={c.send} disabled={busy||!draft.trim()||!modes.aiConfigured}><Send size={19}/></button></form><p className="assistant-disclaimer">{c.note}</p><div className="assistant-data">{privacy}</div>
  </>}
  {error&&<p className="assistant-error" role="alert">{c.errors[error as keyof typeof c.errors] || c.errors.unavailable}</p>}
  {confirmation&&<div className="assistant-confirm" role="alertdialog" aria-label={c.reset}><p>{c.resetConfirm}</p><button type="button" disabled={busy} onClick={()=>clear()}>{c.yes}</button><button type="button" onClick={()=>setConfirmation(null)}>{c.cancel}</button></div>}
 </div>;
}
