import 'server-only';
import {release,saveMessage} from './assistant-server';
import {assistantKnowledge} from './assistant-knowledge';
import en from '../../messages/en.json';
import lo from '../../messages/lo.json';
import th from '../../messages/th.json';

/** Scripted UI test only. No model call or external transmission. */
export function mockChatStream(sessionId:string,text:string,locale:string){
 const catalog=locale==='lo'?lo:locale==='th'?th:en;
 const reply=catalog.Assistant.mockResponse.replace('{email}',assistantKnowledge.contact.email).replace('{phone}',assistantKnowledge.contact.phone).replace('{services}',catalog.Home.features.items.map(item=>item.title).join(' · '));
 const user=saveMessage(sessionId,'user',text),encoder=new TextEncoder();
 return new ReadableStream({async start(controller){
  const emit=(value:unknown)=>{try{controller.enqueue(encoder.encode(JSON.stringify(value)+'\n'));}catch{/* Closed viewer. */}};
  try{emit({type:'user',message:user});for(const chunk of reply.match(/.{1,30}/gu)||[]){emit({type:'delta',text:chunk});await new Promise(resolve=>setTimeout(resolve,35));}emit({type:'done',message:saveMessage(sessionId,'assistant',reply,'mock')});}
  catch{emit({type:'error',error:'aiFailed'});}finally{release(sessionId);try{controller.close();}catch{}}
 }});
}
