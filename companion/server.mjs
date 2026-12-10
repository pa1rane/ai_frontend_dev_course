import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {seed,chunk,search,getOrder,answerMock,research,legacySearch} from './core.mjs';
import {sanitizeHistory,modelMessages,sdkRequest} from './model-input.mjs';
import {liveGrounded,liveMetric} from './grounded.mjs';
const rows=structuredClone(seed);const owner='demo'; // fixed local demo identity; do NOT expose as public authentication
const mode=process.env.GOOGLE_GENERATIVE_AI_API_KEY&&process.env.GEMINI_MODEL?'live':'mock';
const send=(res,data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
async function body(req){let text='';for await(const buf of req){text+=buf;if(text.length>50000)throw Error('Request too large')}return JSON.parse(text||'{}')}
async function live(prompt,signal,history=[]){const {generateText}=await import('ai');const {google}=await import('@ai-sdk/google');return generateText({model:google(process.env.GEMINI_MODEL),messages:modelMessages(prompt,history),system:'You are a concise employee policy support assistant. If you do not know, say so.',abortSignal:signal,maxOutputTokens:512,maxRetries:0})}
const server=http.createServer(async(req,res)=>{
 const abort=new AbortController();const timer=setTimeout(()=>abort.abort(),30000);res.on('close',()=>abort.abort());
 try{
 if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(await readFile(new URL('./index.html',import.meta.url)))}
 if(req.method==='GET'&&req.url==='/api/mode')return send(res,{mode});
 if(req.method!=='POST')return send(res,{error:'Not found'},404);
 const data=await body(req);
 const parsed=req.url==='/api/sdk-chat'?sdkRequest(data.messages):null;
 const question=parsed?.question??String(data.question??'').trim().slice(0,2000);
 const history=sanitizeHistory(parsed?.history??data.history);
 if(req.url==='/api/sdk-chat'&&!parsed)return send(res,{error:'Expected a final user text message'},400);
 if(req.url==='/api/upload'){
  const pages=Array.isArray(data.pages)?data.pages:[{page:1,text:data.text}];
  if(!pages.length||pages.length>100||pages.some(p=>!p||!Number.isInteger(p.page)||p.page<1||typeof p.text!=='string'||!p.text.trim())||pages.reduce((n,p)=>n+p.text.length,0)>30000)return send(res,{error:'Enter nonempty text, preserve page numbers, and review scanned pages (1–30000 characters total)'},400);
  const id=randomUUID();let count=0;for(const {page,text} of pages){for(const part of chunk(text)){rows.push({id:id+'-'+count++,owner,page,text:part})}}
  return send(res,{id,status:'indexed',chunks:count});
 }
 if(req.url==='/api/order')return send(res,getOrder(String(data.id),owner));
 if(!question)return send(res,{error:'Enter a question'},400);
 if(req.url==='/api/assistant'){
  if(mode==='mock'){const match=question.match(/ORD-\d+/);if(!match)return send(res,{text:'Mock: provide an order ID such as ORD-101.',toolCalls:[],mode});const result=getOrder(match[0],owner);return send(res,{text:'Mock order lookup completed.',card:result,toolCalls:[{name:'getOrder',input:{id:match[0]},result}],mode})}
  const {generateText,tool,stepCountIs}=await import('ai');const {google}=await import('@ai-sdk/google');const {z}=await import('zod');
  const trace=[];let card;
  const r=await generateText({model:google(process.env.GEMINI_MODEL),prompt:question,tools:{getOrder:tool({description:'Read a permitted order status',inputSchema:z.object({id:z.string().regex(/^ORD-\d+$/)}),execute:async({id})=>{try{card=getOrder(id,owner);trace.push({name:'getOrder',input:{id},result:card});return card}catch{return {error:'Order unavailable'}}}})},stopWhen:stepCountIs(3),abortSignal:abort.signal,maxOutputTokens:512,maxRetries:0});
  return send(res,{text:r.text,card,toolCalls:trace,mode});
 }
 if(req.url==='/api/research')return send(res,research(rows,question,owner,Math.max(0,Math.min(4,Number(data.budget)||0))));
 if(req.url==='/api/structured'){
  if(mode==='mock'){
   const value=question.match(/(\d+(?:\.\d+)?)\s+open tickets/i);
   if(!value)return send(res,{error:'Mock exercise: enter a number followed by open tickets'},400);
   return send(res,{card:{type:'metric',label:'Open tickets',value:Number(value[1])},mode});
  }
  return send(res,{card:await liveMetric(question,abort.signal),mode});
 }
 if(req.url==='/api/rag'){
  const legacy=data.baseline==='legacy';
  const evidence=(legacy?legacySearch:search)(rows,question,owner);
  const answer=mode==='live'&&!legacy
    ? await liveGrounded(question,evidence,abort.signal):answerMock(evidence);
  return send(res,{answer,evidence,mode:legacy?'mock':mode,
    retrieval:legacy?'Unsafe lexical baseline (learning comparison only)':'Conservative lexical baseline (not neural embeddings)'});
 }
 if(req.url==='/api/chat'){
  if(mode==='live'){
   const r=await live(question,abort.signal,history);
   return send(res,{text:r.text,usage:r.usage,mode,historyCount:history.length});
  }
  return send(res,{text:'Mock reply: '+question,mode,historyCount:history.length});
 }
 if(req.url==='/api/stream'||req.url==='/api/sdk-chat'){
  res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-History-Turns':String(history.length)});
  if(mode==='live'){
   const {streamText}=await import('ai');const {google}=await import('@ai-sdk/google');
   const r=streamText({model:google(process.env.GEMINI_MODEL),
    system:'You are a concise employee policy support assistant. If you do not know, say so.',
    messages:modelMessages(question,history),abortSignal:abort.signal,maxOutputTokens:512,maxRetries:0});
   for await(const part of r.textStream){if(abort.signal.aborted)break;res.write(part)}
  }else{
   for(const word of ('Mock streaming reply: '+question+' — this is a local simulation.').split(' ')){
    if(abort.signal.aborted)break;res.write(word+' ');await new Promise(r=>setTimeout(r,180))
   }
  }
  return res.end();
 }
 send(res,{error:'Not found'},404);
 }catch(err){if(!res.headersSent)send(res,{error:err.message==='Order unavailable'?'Order unavailable':'Request failed'},err.message==='Order unavailable'?403:400);else res.destroy()}finally{clearTimeout(timer)}
});
server.listen(Number(process.env.PORT??3001),'127.0.0.1',()=>console.log('Course companion: http://127.0.0.1:'+server.address().port+' ('+mode+')'));
