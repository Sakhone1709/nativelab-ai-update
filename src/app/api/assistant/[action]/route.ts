import {liveChatResponse} from '@/lib/assistant-live';
import { NextRequest,NextResponse } from 'next/server';
import {mockChatStream} from '@/lib/assistant-mock';
import { aiConfigured,mockAiMode,modeInfo,AssistantError,body,checkOrigin,clientKey,limit,cleanup,configured,register,validateProfile,verify,challenge,decrypt,session,requireSession,history,db,lease,SESSION_COOKIE,CHALLENGE_COOKIE,SESSION_SECONDS,type Profile } from '@/lib/assistant-server';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
type Context={params:Promise<{action:string}>};
let lastCleanup=0;
function cookieOptions(maxAge:number){return {httpOnly:true,secure:process.env.CHAT_PUBLIC_ORIGIN?.startsWith('https://')??false,sameSite:'strict' as const,path:'/',maxAge};}
function json(value:unknown,status=200){return NextResponse.json(value,{status,headers});}
function failure(error:unknown){if(error instanceof AssistantError){const response=json({error:error.code,retryAfter:error.retryAfter},error.status);if(error.retryAfter)response.headers.set('Retry-After',String(error.retryAfter));return response;}console.error('Assistant request failed:',error instanceof Error?error.name:'UnknownError');return json({error:'unavailable'},503);}
function maintenance(){if(Date.now()-lastCleanup>60000){cleanup();lastCleanup=Date.now();}}
export async function GET(req:NextRequest,{params}:Context){try{
 const {action}=await params;if(action!=='session')return json({error:'notFound'},404);
 const modes=modeInfo();
 if(!configured())return json({configured:false,verified:false,...modes});maintenance();
 const found=session(req);
 if(found){const p=decrypt<Profile>(found.payload);return json({configured:true,verified:true,firstName:p.firstName,messages:history(found.id),...modes});}
 const pending=req.cookies.get(CHALLENGE_COOKIE)?.value,row=pending?challenge(pending):undefined;
 return json({configured:true,verified:false,pending:!!row&&row.expires>Date.now(),expiresAt:row?.expires,resendAt:row?.resend_at,...modes});
 }catch(error){return failure(error);}}

export async function POST(req:NextRequest,{params}:Context){try{
 checkOrigin(req);const {action}=await params;
 if(!['register','verify','resend','messages'].includes(action))return json({error:'notFound'},404);
 if(!configured())throw new AssistantError('unavailable',503);maintenance();
 limit('ip:'+action+':'+clientKey(req),action==='messages'?100:action==='verify'?25:10,15*60000);
 const input=await body(req);
 if(action==='register'||action==='resend'){
  let p:Profile;
  if(action==='register')p=validateProfile(input);
  else {const id=req.cookies.get(CHALLENGE_COOKIE)?.value,row=id?challenge(id):undefined;if(!row)throw new AssistantError('invalidCode');p=decrypt<Profile>(row.payload);}
  const issued=await register(p,req.headers.get("x-native-locale")||"en"),response=json({sent:true,resendAt:issued.resendAt,expiresAt:issued.expiresAt});
  response.cookies.set(CHALLENGE_COOKIE,issued.id,cookieOptions(20*60));return response;
 }
 if(action==='verify'){
  const id=req.cookies.get(CHALLENGE_COOKIE)?.value;if(!id)throw new AssistantError('invalidCode');
  const result=verify(id,typeof input.code==='string'?input.code:'');const response=json({verified:true,firstName:result.profile.firstName,messages:[]});
  response.cookies.set(SESSION_COOKIE,result.token,cookieOptions(SESSION_SECONDS));response.cookies.set(CHALLENGE_COOKIE,'',cookieOptions(0));return response;
 }
 const found=requireSession(req);
 if(!aiConfigured())throw new AssistantError('aiUnavailable',503);
 const text=typeof input.message==='string'?input.message.trim():'';
 if(!text||text.length>2000)throw new AssistantError('tooLong');
 limit('messages:profile:'+found.profile_id,100,86400000);limit('messages:global',1000,86400000);
 lease(found.id);
 if(mockAiMode())return new Response(mockChatStream(found.id,text,req.headers.get('x-native-locale')||'en'),{headers:{...headers,'Content-Type':'application/x-ndjson','X-Accel-Buffering':'no'}});
 return liveChatResponse(found.id,text,req.headers.get('x-native-locale'));
 }catch(error){return failure(error);}}

export async function DELETE(req:NextRequest,{params}:Context){try{
 checkOrigin(req);const {action}=await params;if(!['messages','session','account'].includes(action))return json({error:'notFound'},404);
 const found=requireSession(req);
 if(found.busy_until>Date.now())throw new AssistantError('busy',409);
 if(action==='messages')db().prepare('DELETE FROM messages WHERE session_id=?').run(found.id);
 if(action==='session')db().prepare('DELETE FROM sessions WHERE id=?').run(found.id);
 if(action==='account')db().prepare('DELETE FROM profiles WHERE id=?').run(found.profile_id);
 const response=json({ok:true});if(action!=='messages')response.cookies.set(SESSION_COOKIE,'',cookieOptions(0));return response;
 }catch(error){return failure(error);}}
