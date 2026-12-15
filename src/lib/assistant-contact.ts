import 'server-only';
import {randomBytes} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {AssistantError,db,hash,encrypt,decrypt,emailTestMode,validateProfile,type Profile} from './assistant-server';
export const GUEST_COOKIE='native_ai_guest';
export type InquiryProfile=Profile & {subject:string;message:string;inquiryId:string};
export function validateInquiry(input:Record<string,unknown>):InquiryProfile{
 const profile=validateProfile(input),subject=typeof input.subject==='string'?input.subject.trim():'',message=typeof input.message==='string'?input.message.trim():'';
 if(!message||message.length>4000||subject.length>160)throw new AssistantError('invalidInquiry');
 return {...profile,subject,message,inquiryId:randomBytes(24).toString('hex')};
}
export function guest(req:NextRequest){const token=req.cookies.get(GUEST_COOKIE)?.value;if(!token)return undefined;const id='g_'+hash(token);return db().prepare('SELECT id FROM guest_sessions WHERE id=? AND expires>?').get(id,Date.now()) as {id:string}|undefined;}
export function createGuest(){const token=randomBytes(32).toString('hex');db().prepare('INSERT INTO guest_sessions(id,expires) VALUES(?,?)').run('g_'+hash(token),Date.now()+24*3600000);return token;}
export function queueInquiry(profileId:string,p:InquiryProfile){
 if(!p.inquiryId||!p.message)throw new AssistantError('invalidInquiry');
 db().prepare("INSERT OR IGNORE INTO inquiries(id,profile_id,payload,created_at,status) VALUES(?,?,?,?, 'pending')").run(p.inquiryId,profileId,encrypt(p),Date.now());return p.inquiryId;
}
export async function deliverInquiry(id:string,profileId:string){
 const row=db().prepare('SELECT * FROM inquiries WHERE id=? AND profile_id=?').get(id,profileId) as {payload:string;status:string;created_at:number}|undefined;
 if(!row)throw new AssistantError('invalidInquiry');
 if(row.status==='sent'||row.status==='test')return {status:row.status};
 if(emailTestMode()){db().prepare("UPDATE inquiries SET status='test' WHERE id=?").run(id);return {status:'test'};}
 // Provider idempotency keys expire after 24 hours. Older unresolved sends need manual reconciliation.
 if(Date.now()-row.created_at>23*3600000)return {status:'pending'};
 const recipient=process.env.CHAT_CONTACT_EMAIL;
 if(!recipient||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)||!process.env.RESEND_API_KEY||!process.env.CHAT_EMAIL_FROM)return {status:'pending'};
 if(!db().prepare('UPDATE inquiries SET busy_until=? WHERE id=? AND busy_until<?').run(Date.now()+30000,id,Date.now()).changes)return {status:'pending'};
 try{const p=decrypt<InquiryProfile>(row.payload);const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':'inquiry-'+id},body:JSON.stringify({from:process.env.CHAT_EMAIL_FROM,to:[recipient],reply_to:p.email,subject:'NATIVE AI website inquiry',text:`Name: ${p.firstName} ${p.surname}\nEmail: ${p.email}\nSubject: ${p.subject}\nSubmitted: ${new Date(row.created_at).toISOString()}\n\n${p.message}`}),signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error();db().prepare("UPDATE inquiries SET status='sent' WHERE id=?").run(id);return {status:'sent'};}
 catch{return {status:'pending'};}finally{db().prepare('UPDATE inquiries SET busy_until=0 WHERE id=?').run(id);}
}
