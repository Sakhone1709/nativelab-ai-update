import 'server-only';
import en from '../../messages/en.json';
import th from '../../messages/th.json';
import lo from '../../messages/lo.json';
import { DatabaseSync } from 'node:sqlite';
import { createHash,createHmac,randomBytes,randomInt,createCipheriv,createDecipheriv,timingSafeEqual } from 'node:crypto';
import { mkdirSync,chmodSync } from 'node:fs';
import { dirname } from 'node:path';
import type { NextRequest } from 'next/server';

export const SESSION_COOKIE='native_ai_session';
export const CHALLENGE_COOKIE='native_ai_challenge';
export const SESSION_SECONDS=7*24*60*60;
const DAY=86400000,OTP_MS=10*60*1000;
export class AssistantError extends Error {
 constructor(public code:string,public status=400,public retryAfter=0){super(code);}
}
function secret(){const key=process.env.CHAT_SECRET;if(!key||Buffer.byteLength(key)<32)throw new AssistantError('unavailable',503);return key;}
export function hash(value:string){return createHmac('sha256',secret()).update(value).digest('hex');}
function key(){return createHash('sha256').update(secret()).digest();}
export function encrypt(value:unknown){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);const body=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64');}
export function decrypt<T>(value:string):T {const data=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',key(),data.subarray(0,12));cipher.setAuthTag(data.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString('utf8'));}
let database:DatabaseSync|undefined;
export function db(){
 secret();
 if(!database){const path=process.env.CHAT_DATABASE_PATH||'.data/assistant.sqlite';mkdirSync(/* turbopackIgnore: true */dirname(path),{recursive:true,mode:0o700});database=new DatabaseSync(path);if(process.platform!=='win32')chmodSync(path,0o600);
 database.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY,email_hash TEXT UNIQUE NOT NULL,payload TEXT NOT NULL,verified_at INTEGER NOT NULL,last_seen INTEGER NOT NULL,consent_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,expires INTEGER NOT NULL,busy_until INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS challenges(id TEXT PRIMARY KEY,email_hash TEXT NOT NULL,payload TEXT NOT NULL,otp_hash TEXT NOT NULL,expires INTEGER NOT NULL,resend_at INTEGER NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,consent_at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS challenge_email ON challenges(email_hash);
 CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY,session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,role TEXT NOT NULL,payload TEXT NOT NULL,created_at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS message_session ON messages(session_id,created_at);
 CREATE TABLE IF NOT EXISTS guest_sessions(id TEXT PRIMARY KEY,expires INTEGER NOT NULL,busy_until INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS guest_messages(id TEXT PRIMARY KEY,session_id TEXT NOT NULL REFERENCES guest_sessions(id) ON DELETE CASCADE,role TEXT NOT NULL,payload TEXT NOT NULL,created_at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS inquiries(id TEXT PRIMARY KEY,profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,payload TEXT NOT NULL,created_at INTEGER NOT NULL,status TEXT NOT NULL,busy_until INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS rate_limits(id TEXT PRIMARY KEY,expires INTEGER NOT NULL,count INTEGER NOT NULL);`);}
 return database;
}
export function get<T>(sql:string,...values:(string|number|null)[]){return db().prepare(sql).get(...values) as T|undefined;}
export function transaction<T>(work:()=>T):T {const d=db();d.exec('BEGIN IMMEDIATE');try{const result=work();d.exec('COMMIT');return result;}catch(error){d.exec('ROLLBACK');throw error;}}
export function cleanup(){const now=Date.now();transaction(()=>{
 if(db().prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='development_mailbox'").get())db().prepare('DELETE FROM development_mailbox WHERE expires < ?').run(now);
 db().prepare('DELETE FROM messages WHERE created_at < ?').run(now-30*DAY);
 db().prepare('DELETE FROM guest_sessions WHERE expires < ?').run(now);
 db().prepare('DELETE FROM inquiries WHERE created_at < ?').run(now-30*DAY);
 db().prepare('DELETE FROM profiles WHERE last_seen < ?').run(now-30*DAY);
 db().prepare('DELETE FROM sessions WHERE expires < ?').run(now);
 db().prepare('DELETE FROM challenges WHERE expires < ?').run(now-3600000);
 db().prepare('DELETE FROM rate_limits WHERE expires < ?').run(now);
 });}
export function limit(scope:string,maximum:number,windowMs:number){
 const id=hash(scope),now=Date.now();
 const exceeded=transaction(()=>{const row=get<{expires:number;count:number}>('SELECT expires,count FROM rate_limits WHERE id=?',id);if(row&&row.expires>now){if(row.count>=maximum)return Math.ceil((row.expires-now)/1000);db().prepare('UPDATE rate_limits SET count=count+1 WHERE id=?').run(id);}else db().prepare('INSERT OR REPLACE INTO rate_limits VALUES(?,?,1)').run(id,now+windowMs);return 0;});
 if(exceeded)throw new AssistantError('rateLimited',429,exceeded);
}
export function checkOrigin(req:NextRequest){
 const origin=process.env.CHAT_PUBLIC_ORIGIN;if(!origin)throw new AssistantError('unavailable',503);
 const expected=new URL(origin),received=req.headers.get('origin');
 let localAlias=false;
 // Local development may be opened as localhost or 127.0.0.1. Still require
 // a same-origin browser request on the configured protocol and port.
 if(developmentModesAllowed()&&received){try{const actual=new URL(received);localAlias=['localhost','127.0.0.1','[::1]'].includes(actual.hostname)&&actual.protocol===expected.protocol&&actual.port===expected.port&&actual.host===req.headers.get('host');}catch{/* Reject malformed origins below. */}}
 if(received!==expected.origin&&!localAlias)throw new AssistantError('forbidden',403);
 if(req.headers.get('sec-fetch-site')==='cross-site')throw new AssistantError('forbidden',403);
}
export function clientKey(req:NextRequest){
 // Enable only behind an ingress that overwrites this header, never merely forwards it.
 return process.env.CHAT_TRUST_PROXY==='true'?(req.headers.get('x-real-ip')||'shared-ingress'):'shared-ingress';
}
export async function body(req:NextRequest):Promise<Record<string,unknown>>{
 if(!req.headers.get('content-type')?.startsWith('application/json'))throw new AssistantError('invalidRequest',415);
 const reader=req.body?.getReader();if(!reader)throw new AssistantError('invalidRequest');let size=0;const chunks:Uint8Array[]=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();throw new AssistantError('tooLong',413);}chunks.push(value);}
 try{const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw new Error();return parsed;}catch{throw new AssistantError('invalidRequest');}
}
export type Profile={firstName:string;surname:string;email:string};
export function validateProfile(input:Record<string,unknown>):Profile {
 const name=(value:unknown)=>typeof value==='string'?value.trim().normalize('NFC'):'';
 const firstName=name(input.firstName),surname=name(input.surname),email=name(input.email).toLowerCase();
 if(!/^[\p{L}\p{M}][\p{L}\p{M} '\u2019-]{0,69}$/u.test(firstName)||!/^[\p{L}\p{M}][\p{L}\p{M} '\u2019-]{0,69}$/u.test(surname))throw new AssistantError('invalidName');
 const [local,domain,...extra]=email.split('@');
 if(email.length>254||!local||local.length>64||!domain||extra.length||local.startsWith('.')||local.endsWith('.')||local.includes('..')||! /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)||domain.length>253||!domain.includes('.')||domain.split('.').some(label=>! /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))throw new AssistantError('invalidEmail');
 if(input.consent!==true||input.website)throw new AssistantError('consentRequired');return {firstName,surname,email};
}
function emailKey(email:string){
 const [local,domain]=email.toLowerCase().split('@');
 // Gmail aliases are equivalent; never collapse distinct mailboxes at other providers.
 const canonical=domain==='gmail.com'||domain==='googlemail.com'?local.split('+')[0].replaceAll('.','')+'@gmail.com':local+'@'+domain;
 return hash('email:'+canonical);
}
export function developmentModesAllowed(){
 if(process.env.NODE_ENV!=='development'||process.env.VERCEL||process.env.CI)return false;
 try{const url=new URL(process.env.CHAT_PUBLIC_ORIGIN||'');return ['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&['http:','https:'].includes(url.protocol);}catch{return false;}
}
export function emailTestMode(){return developmentModesAllowed()&&process.env.CHAT_EMAIL_MODE==='test';}
export function mockAiMode(){return developmentModesAllowed()&&process.env.CHAT_AI_MODE==='mock';}
export function aiConfigured(){return mockAiMode()||!!(process.env.OPENAI_API_KEY&&process.env.OPENAI_MODEL);}
export function modeInfo(){return {emailMode:emailTestMode()?'test':'live',aiMode:mockAiMode()?'mock':'live',aiConfigured:aiConfigured()};}
export function otpDigest(id:string,code:string){return hash(`otp:${emailTestMode()?'development:':''}${id}:${code}`);}
function sessionDigest(token:string){return hash((emailTestMode()?'development-session:':'')+token);}
export async function register(profile:Profile, locale:string="en"){
 if(!emailTestMode()&&(!process.env.RESEND_API_KEY||!process.env.CHAT_EMAIL_FROM))throw new AssistantError('unavailable',503);
 const now=Date.now(),emailHash=emailKey(profile.email);limit('email:'+emailHash,5,3600000);
 const id=randomBytes(32).toString('hex'),code=String(randomInt(0,1000000)).padStart(6,'0');
 transaction(()=>{const previous=get<{resend_at:number}>('SELECT resend_at FROM challenges WHERE email_hash=? ORDER BY resend_at DESC LIMIT 1',emailHash);if(previous&&previous.resend_at>now)throw new AssistantError('cooldown',429,Math.ceil((previous.resend_at-now)/1000));db().prepare('DELETE FROM challenges WHERE email_hash=?').run(emailHash);db().prepare('INSERT INTO challenges VALUES(?,?,?,?,?,?,0,?)').run(hash(id),emailHash,encrypt(profile),otpDigest(id,code),now+OTP_MS,now+60000,now);});
 const emailCopy=(locale==='lo'?lo:locale==='th'?th:en).AssistantEmail;
 try{
 if(emailTestMode()){
  // Encrypted, short-lived local outbox. No HTTP route can read this table.
  db().exec('CREATE TABLE IF NOT EXISTS development_mailbox(challenge_id TEXT PRIMARY KEY REFERENCES challenges(id) ON DELETE CASCADE,payload TEXT NOT NULL,expires INTEGER NOT NULL)');
  db().prepare('INSERT INTO development_mailbox VALUES(?,?,?)').run(hash(id),encrypt({code}),now+OTP_MS);
 }else{
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':hash(id)},body:JSON.stringify({from:process.env.CHAT_EMAIL_FROM,to:[profile.email],subject:emailCopy.subject,text:emailCopy.body.replace('{code}',code)}),signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error();
 }}
 catch{db().prepare('DELETE FROM challenges WHERE id=?').run(hash(id));throw new AssistantError('emailFailed',502);}
 return {id,resendAt:now+60000,expiresAt:now+OTP_MS};
}
type Challenge={email_hash:string;payload:string;otp_hash:string;expires:number;attempts:number;consent_at:number;resend_at:number};
export function challenge(id:string){return get<Challenge>('SELECT * FROM challenges WHERE id=?',hash(id));}
export function verify(id:string,code:string){
 if(!/^\d{6}$/.test(code))throw new AssistantError('invalidCode');
 const token=randomBytes(32).toString('hex'),now=Date.now();
 const result=transaction(()=>{const row=challenge(id);if(!row||row.expires<=now||row.attempts>=5)return null;
 db().prepare('UPDATE challenges SET attempts=attempts+1 WHERE id=?').run(hash(id));
 if(!timingSafeEqual(Buffer.from(row.otp_hash,'hex'),Buffer.from(otpDigest(id,code),'hex')))return null;
 const existing=get<{id:string}>('SELECT id FROM profiles WHERE email_hash=?',row.email_hash),profileId=existing?.id||randomBytes(16).toString('hex');
 db().prepare('INSERT INTO profiles VALUES(?,?,?,?,?,?) ON CONFLICT(email_hash) DO UPDATE SET payload=excluded.payload,verified_at=excluded.verified_at,last_seen=excluded.last_seen,consent_at=excluded.consent_at').run(profileId,row.email_hash,row.payload,now,now,row.consent_at);
 db().prepare('INSERT INTO sessions(id,profile_id,expires) VALUES(?,?,?)').run(sessionDigest(token),profileId,now+SESSION_SECONDS*1000);
 db().prepare('DELETE FROM challenges WHERE email_hash=?').run(row.email_hash);return decrypt<Profile>(row.payload);
 });
 if(!result)throw new AssistantError('invalidCode');return {token,profile:result};
}
export type Session={id:string;profile_id:string;expires:number;busy_until:number;payload:string};
export function session(req:NextRequest){const token=req.cookies.get(SESSION_COOKIE)?.value;if(!token)return undefined;return get<Session>('SELECT s.*,p.payload FROM sessions s JOIN profiles p ON p.id=s.profile_id WHERE s.id=? AND s.expires>? AND p.verified_at>0',sessionDigest(token),Date.now());}
export function requireSession(req:NextRequest){const found=session(req);if(!found)throw new AssistantError('unauthorized',401);db().prepare('UPDATE profiles SET last_seen=? WHERE id=?').run(Date.now(),found.profile_id);return found;}
export type ChatMessage={id:string;role:'user'|'assistant';text:string;createdAt:number;source?:'mock'|'live'};
export function history(id:string){return (db().prepare(`SELECT * FROM ${id.startsWith('g_')?'guest_messages':'messages'} WHERE session_id=? ORDER BY created_at DESC,rowid DESC LIMIT 80`).all(id) as {id:string;role:ChatMessage['role'];payload:string;created_at:number}[]).reverse().map(m=>{const payload=decrypt<string|{text:string;source?:'mock'|'live'}>(m.payload);return {id:m.id,role:m.role,...(typeof payload==='string'?{text:payload}:payload),createdAt:m.created_at};});}
export function saveMessage(id:string,role:ChatMessage['role'],text:string,source?:'mock'|'live'){const message={id:randomBytes(16).toString('hex'),role,text,createdAt:Date.now(),...(source?{source}:{})};db().prepare(`INSERT INTO ${id.startsWith('g_')?'guest_messages':'messages'} VALUES(?,?,?,?,?)`).run(message.id,id,role,encrypt({text,source}),message.createdAt);return message;}
export function lease(id:string){if(!db().prepare(`UPDATE ${id.startsWith('g_')?'guest_sessions':'sessions'} SET busy_until=? WHERE id=? AND busy_until<?`).run(Date.now()+90000,id,Date.now()).changes)throw new AssistantError('busy',409);}
export function release(id:string){db().prepare(`UPDATE ${id.startsWith('g_')?'guest_sessions':'sessions'} SET busy_until=0 WHERE id=?`).run(id);}
export function configured(){return !!(process.env.CHAT_SECRET&&process.env.CHAT_SECRET.length>=32&&process.env.CHAT_PUBLIC_ORIGIN&&(emailTestMode()||(process.env.RESEND_API_KEY&&process.env.CHAT_EMAIL_FROM)));}
