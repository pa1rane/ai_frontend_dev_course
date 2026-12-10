import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {cardType,validAnswer} from '../react-app/src/contracts.js';

test('localhost mock API integration', {timeout:10000},async t=>{
 const server=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{env:{...process.env,PORT:'0',GOOGLE_GENERATIVE_AI_API_KEY:'',GEMINI_MODEL:''},stdio:['ignore','pipe','pipe']});
 t.after(()=>server.kill());
 const [chunk]=await once(server.stdout,'data');
 const url=String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
 assert.ok(url);
 async function post(route,body){const res=await fetch(url+'/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:res.status,data:await res.json()}}
 assert.equal((await (await fetch(url+'/api/mode')).json()).mode,'mock');
 assert.equal((await post('chat',{question:'Hello'})).data.text,'Mock reply: Hello');
 const stream=await fetch(url+'/api/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'Hi'})});
 assert.match(await stream.text(),/Mock streaming reply: Hi/);
 assert.equal(cardType((await post('assistant',{question:'Check ORD-101'})).data.card),'order');
 assert.equal((await post('order',{id:'ORD-999'})).status,403);
 assert.equal((await post('upload',{pages:[{page:1,text:''}]})).status,400);
 assert.equal((await post('upload',{pages:[{page:2,text:'Lunch break is 45 minutes.'}]})).data.status,'indexed');
 const rag=(await post('rag',{question:'lunch break'})).data;
 assert.ok(validAnswer(rag.answer,rag.evidence));
 assert.equal(rag.evidence[0].page,2);
 const unknown=(await post('rag',{question:'office address'})).data;
 assert.equal(unknown.answer.abstained,true);
 const legacy=(await post('rag',{question:'What is the office address?',baseline:'legacy'})).data;
 assert.equal(legacy.answer.abstained,false);
 assert.equal((await post('research',{question:'refund',budget:1})).data.stop,'budget exhausted');
});
