import {liveChatResponse} from '@/lib/assistant-live';
import {NextRequest,NextResponse} from 'next/server';
import {AssistantError,body,checkOrigin,clientKey,limit,cleanup,configured,register,verify,challenge,decrypt,requireSession,history,db,lease,release,modeInfo,mockAiMode,aiConfigured,CHALLENGE_COOKIE,SESSION_COOKIE,SESSION_SECONDS} from '@/lib/assistant-server';
import {GUEST_COOKIE,guest,createGuest,validateInquiry,queueInquiry,deliverInquiry,type InquiryProfile} from '@/lib/assistant-contact';
import {mockChatStream} from '@/lib/assistant-mock';
export const runtime='nodejs';export const dynamic='force-dynamic';
type Context={params:Promise<{action:string}>};
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers});
const cookie=(maxAge:number)=>({httpOnly:true,secure:process.env.CHAT_PUBLIC_ORIGIN?.startsWith('https://')??false,sameSite:'strict' as const,path:'/',maxAge});
function failure(error:unknown){if(error instanceof AssistantError)return json({error:error.code,retryAfter:error.retryAfter},error.status);return json({error:'unavailable'},503);}
export async function GET(req:NextRequest,{params}:Context){try{
 if((await params).action!=='state')return json({},404);
 const modes=modeInfo();const g=process.env.CHAT_SECRET?guest(req):undefined;
 return json({...modes,aiConfigured:aiConfigured(),configured:configured(),messages:g?history(g.id):[]});
}catch(e){return failure(e);}}
export async function POST(req:NextRequest,{params}:Context){try{
 checkOrigin(req);cleanup();const {action}=await params;
 limit('flow:'+action+':'+clientKey(req),action==='chat'?100:action==='verify'?25:10,15*60000);
 const input=await body(req);
 if(action==='start'){
  if(!aiConfigured())throw new AssistantError('aiUnavailable',503);
  const existing=guest(req),response=json({messages:existing?history(existing.id):[]});
  if(!existing)response.cookies.set(GUEST_COOKIE,createGuest(),cookie(24*3600));return response;
 }
 if(action==='chat'||action==='reset'){
  const g=guest(req);if(!g)throw new AssistantError('unauthorized',401);
  if(action==='reset'){lease(g.id);try{db().prepare('DELETE FROM guest_messages WHERE session_id=?').run(g.id);}finally{release(g.id);}return json({ok:true});}
  if(!aiConfigured())throw new AssistantError('aiUnavailable',503);
  const text=typeof input.message==='string'?input.message.trim():'';if(!text||text.length>2000)throw new AssistantError('tooLong');
  limit('guest:'+g.id,100,86400000);limit('public-chat:global',1000,86400000);lease(g.id);
  if(!mockAiMode())return liveChatResponse(g.id,text,req.headers.get('x-native-locale'));
  return new Response(mockChatStream(g.id,text,req.headers.get('x-native-locale')||'en'),{headers:{...headers,'Content-Type':'application/x-ndjson'}});
 }
 if(!configured())throw new AssistantError('unavailable',503);
 if(action==='register'||action==='resend'){
  let p:InquiryProfile;
  if(action==='register')p=validateInquiry(input);
  else{const id=req.cookies.get(CHALLENGE_COOKIE)?.value,row=id?challenge(id):undefined;if(!row)throw new AssistantError('invalidCode');p=decrypt<InquiryProfile>(row.payload);if(!p.inquiryId)throw new AssistantError('invalidInquiry');}
  const issued=await register(p,req.headers.get('x-native-locale')||'en'),response=json({resendAt:issued.resendAt,expiresAt:issued.expiresAt});response.cookies.set(CHALLENGE_COOKIE,issued.id,cookie(1200));return response;
 }
 if(action==='verify'){
  const id=req.cookies.get(CHALLENGE_COOKIE)?.value;if(!id)throw new AssistantError('invalidCode');
  const row=challenge(id);if(!row||!decrypt<InquiryProfile>(row.payload).inquiryId)throw new AssistantError('invalidInquiry');
  const result=verify(id,typeof input.code==='string'?input.code:'');
  // Persist the verified session before notification delivery; retries never need another OTP.
  const response=json({verified:true});response.cookies.set(SESSION_COOKIE,result.token,cookie(SESSION_SECONDS));response.cookies.set(CHALLENGE_COOKIE,'',cookie(0));return response;
 }
 if(action==='submit'){
  const found=requireSession(req),p=decrypt<InquiryProfile>(found.payload),id=queueInquiry(found.profile_id,p);
  return json({accepted:true,...await deliverInquiry(id,found.profile_id)});
 }
 return json({},404);
}catch(e){return failure(e);}}
