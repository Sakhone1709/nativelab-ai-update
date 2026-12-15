// Local, read-only developer command. Never imported by a browser or HTTP route.
import {DatabaseSync} from 'node:sqlite';
import {createHmac,createHash,createDecipheriv} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
export function retrieveTestOtp(email){
 const origin=new URL(process.env.CHAT_PUBLIC_ORIGIN||'http://invalid');
 if(process.env.NODE_ENV!=='development'||process.env.CHAT_EMAIL_MODE!=='test'||process.env.VERCEL||process.env.CI||!['http:','https:'].includes(origin.protocol)||!['localhost','127.0.0.1','[::1]'].includes(origin.hostname))throw new Error('Test OTP retrieval is available only in local development TEST MODE.');
 const secret=process.env.CHAT_SECRET;if(!secret||Buffer.byteLength(secret)<32)throw new Error('Missing development CHAT_SECRET.');
 const [local,domain,...extra]=(email||'').trim().toLowerCase().split('@');if(!local||!domain||extra.length)throw new Error('Provide --email with the registered test address.');
 const canonical=['gmail.com','googlemail.com'].includes(domain)?local.split('+')[0].replaceAll('.','')+'@gmail.com':local+'@'+domain;
 const emailHash=createHmac('sha256',secret).update('email:'+canonical).digest('hex');
 const databasePath=process.env.CHAT_DATABASE_PATH||'.data/assistant-development.sqlite';
 if(!existsSync(databasePath))throw new Error('No local test mailbox. Submit registration first.');
 const db=new DatabaseSync(databasePath,{readOnly:true});
 try{
  const row=db.prepare('SELECT d.payload,d.expires FROM development_mailbox d JOIN challenges c ON c.id=d.challenge_id WHERE c.email_hash=? AND c.attempts<5 AND c.expires>? AND d.expires>? ORDER BY d.expires DESC LIMIT 1').get(emailHash,Date.now(),Date.now());
  if(!row)throw new Error('No active test OTP. Submit registration or resend first.');
  const data=Buffer.from(row.payload,'base64'),cipher=createDecipheriv('aes-256-gcm',createHash('sha256').update(secret).digest(),data.subarray(0,12));cipher.setAuthTag(data.subarray(12,28));
  const {code}=JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString('utf8'));
  return {mode:'LOCAL DEVELOPMENT TEST OTP',code,expiresAt:new Date(row.expires).toISOString()};
 }finally{db.close();}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const index=process.argv.indexOf('--email');console.log(JSON.stringify(retrieveTestOtp(index>=0?process.argv[index+1]:''),null,2));}
 catch(error){console.error(error.message);process.exitCode=1;}
}
