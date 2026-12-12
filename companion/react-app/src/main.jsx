import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {request,stream} from './api';
import {cardType,validAnswer} from './contracts';
import './style.css';

const stages=['First request','Streaming','Structured UI + tools','Document retrieval','Evaluation','Research + MCP'];
function Card({data}){switch(cardType(data)){
 case 'order':return <div className="result"><b>{data.id}</b><p>{data.status}</p></div>;
 case 'metric':return <div className="result"><b>{data.label}</b><p>{data.value}</p></div>;
 case 'summary':return <p>{data.text}</p>;
 default:return <p role="alert">Unsupported response.</p>;
}}
function App(){
 const [stage,setStage]=useState(1),[mode,setMode]=useState('checking'),[question,setQuestion]=useState('How many annual leave days?'),[history,setHistory]=useState([]),[partial,setPartial]=useState(''),[status,setStatus]=useState('idle'),[error,setError]=useState(''),[order,setOrder]=useState('ORD-101'),[data,setData]=useState(null),[toolTrace,setToolTrace]=useState(null),[baseline,setBaseline]=useState('conservative'),[doc,setDoc]=useState('Lunch break is 45 minutes.'),[pages,setPages]=useState([]),[indexed,setIndexed]=useState(''),[rag,setRag]=useState(null),[selected,setSelected]=useState(null),[inspect,setInspect]=useState(null),[budget,setBudget]=useState(3),[research,setResearch]=useState(null),[evals,setEvals]=useState([]),[researchMode,setResearchMode]=useState('branching'),[researchBusy,setResearchBusy]=useState(false),[classification,setClassification]=useState(null);
 const ctrl=useRef(null),researchCtrl=useRef(null);
 useEffect(()=>{fetch('/api/mode').then(r=>r.json()).then(r=>setMode(r.mode)).catch(()=>setMode('server unavailable'));return()=>{ctrl.current?.abort();researchCtrl.current?.abort()}},[]);
 const busy=status==='loading'||status==='streaming';
 async function chat(){
 const signal=(ctrl.current=new AbortController()).signal;setError('');setPartial('');setStatus(stage===1?'loading':'streaming');
 const q=question.trim();if(!q){setStatus('idle');return}
 const previous=history.slice(-8);setInspect({route:stage===1?'/api/chat':'/api/stream',body:{question:q,history:previous}});
 try{let text='';
 if(stage===1){const r=await request('chat',{question:q,history:previous},signal);text=r.text}
 else await stream(q,previous,chunk=>{text+=chunk;setPartial(text)},signal);
 if(signal.aborted)return;setHistory(h=>[...h,{role:'user',content:q},{role:'assistant',content:text}]);setStatus('done');
 }catch(e){setStatus(signal.aborted?'cancelled':'error');if(!signal.aborted)setError(e.message)}
 }
 async function assistant(){setError('');setData(null);setToolTrace(null);try{const r=await request('assistant',{question});setData(r.card??null);setToolTrace(r)}catch(e){setError(e.message)}}
 async function metric(){setData(null);setToolTrace(null);setError('');try{const q=question.trim();const r=await request('structured',{question:q});if(cardType(r.card)!=='metric')throw Error('Metric schema rejected');setData(r.card);setInspect({route:'/api/structured',body:{question:q},mode:r.mode,response:r.card})}catch(e){setError(e.message)}}
 async function lookup(){setData(null);setError('');try{setData(await request('order',{id:order}));setInspect({route:'/api/order',body:{id:order}})}catch(e){setError(e.message)}}
 async function parsePdf(file){if(!file)return;setError('');try{const pdfjs=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=worker.default;const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;const rows=[];for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const extracted=await page.getTextContent();rows.push({page:i,text:extracted.items.map(x=>x.str??'').join(' ')})}setPages(rows);setDoc(rows.map(p=>p.text).join('\n'));setIndexed(rows.some(p=>!p.text.trim())?'Some pages need OCR; review extracted text before indexing.':'Extracted '+rows.length+' pages. Review before indexing.')}catch(e){setError('PDF extraction failed: '+e.message)}}
 async function upload(){setError('');try{let r=await request('upload',pages.length?{pages}:{text:doc});setIndexed(r.status+' · '+r.chunks+' chunks')}catch(e){setError(e.message)}}
 async function retrieve(){setError('');setRag(null);setSelected(null);try{const r=await request('rag',{question,baseline});if(!validAnswer(r.answer,r.evidence))throw Error('Invalid citation contract');setRag(r);setInspect({route:'/api/rag',body:{question,baseline},retrieval:r.retrieval,mode:r.mode})}catch(e){setError(e.message)}}
 async function evaluate(){const cases=[['annual leave','P1'],['refund payments','P2'],['office address',null],['money back',null],['private payroll',null]];const rows=[];try{for(const [q,id] of cases){const r=await request('rag',{question:q});rows.push({question:q,expected:id||'abstain',actual:r.answer.abstained?'abstain':r.answer.citations.join(', '),pass:id?r.answer.citations.includes(id):r.answer.abstained})}setEvals(rows)}catch(e){setError(e.message)}}
 async function runResearch(){
  researchCtrl.current?.abort();const signal=(researchCtrl.current=new AbortController()).signal;
  setError('');setResearch(null);setResearchBusy(true);
  try{setResearch(await request('research',{question,budget,researchMode},signal))}
  catch(e){if(signal.aborted)setResearch({stop:'cancelled',trace:[]});else setError(e.message)}
  finally{setResearchBusy(false)}
 }
 async function classify(){setError('');setClassification(null);try{setClassification(await request('classify',{question}))}catch(e){setError(e.message)}}
 return <main><header><span>POLICY DESK · LEARNING PROJECT</span><h1>Build an AI workspace, one feature at a time.</h1><p>Mode: <b>{mode}</b> · Local demonstration, not production authentication.</p></header>
 <nav aria-label="Project milestone">{stages.map((s,i)=><button key={s} aria-pressed={stage===i+1} disabled={busy} onClick={()=>{setStage(i+1);setError('')}}>{i+1}. {s}</button>)}</nav>
 <section><h2>{stages[stage-1]}</h2><label htmlFor="question">Question</label><textarea id="question" value={question} onChange={e=>setQuestion(e.target.value)} />
 {stage<=2&&<><button disabled={busy||!question.trim()} onClick={chat}>Ask</button> <button disabled={!busy} onClick={()=>{ctrl.current?.abort();setStatus('cancelled')}}>Stop</button><p role="status">Status: {status}</p>{history.map((m,i)=><p key={i}><b>{m.role}:</b> {m.content}</p>)}{(busy||status==='cancelled'||status==='error')&&partial&&<p><b>Partial (not completed):</b> {partial}</p>}</>}
 {stage===2&&<p><a href="./sdk-chat.html">Compare with the useChat SDK implementation</a></p>}
 {stage===3&&<><p>Structured output: enter <b>12 open tickets</b> in Question.</p><button onClick={metric}>Generate metric card</button><label htmlFor="order">Order ID</label><input id="order" value={order} onChange={e=>setOrder(e.target.value)}/><button onClick={lookup}>Lookup directly</button> <button onClick={assistant}>Ask assistant (include ORD-101)</button>{toolTrace&&<pre>{JSON.stringify(toolTrace,null,2)}</pre>}{data&&<Card data={data}/>}<p>Try ORD-999: a frontend check is not authorization.</p></>}
 {stage>=4&&<><p><b>Privacy:</b> use fictional or authorized text only. In live mode, selected passages and the question may be sent to your configured model provider.</p><label>Optional digital PDF <input type="file" accept="application/pdf" onChange={e=>parsePdf(e.target.files?.[0])}/></label><label htmlFor="doc">Document text</label><textarea id="doc" value={doc} onChange={e=>{setDoc(e.target.value);setPages([])}}/><label>Retrieval comparison <select value={baseline} onChange={e=>setBaseline(e.target.value)}><option value="conservative">Conservative lexical baseline</option><option value="legacy">Legacy flawed baseline (exercise)</option><option value="toy">Toy meaning vectors (not learned)</option><option value="hybrid">Hybrid lexical + toy vectors</option></select></label><button onClick={upload}>Index text</button> <button onClick={retrieve}>Ask with evidence</button><p role="status">{indexed}</p>{rag&&<div className="result"><p>{rag.answer.text}</p><small>{rag.retrieval}</small><div>{rag.answer.citations.map(id=><button key={id} onClick={()=>setSelected(rag.evidence.find(e=>e.id===id))}>{id}</button>)}</div>{selected&&<blockquote>Source {selected.documentId||"fictional seed"} · Page {selected.page}: {selected.text}</blockquote>}</div>}</>}
 {stage>=5&&<><h3>Evaluation cases</h3><button onClick={evaluate}>Run baseline</button><ul>{evals.map(r=><li key={r.question}>{r.pass?'PASS':'FAIL'} · {r.question} · expected {r.expected}; actual {r.actual}</li>)}</ul></>}
 {stage>=6&&<><h3>Bounded research</h3><label>Step budget <input type="number" min="0" max="4" value={budget} onChange={e=>setBudget(+e.target.value)}/></label><label>Research mode <select value={researchMode} onChange={e=>setResearchMode(e.target.value)}><option value="fixed">Fixed workflow</option><option value="branching">Rule-based branching simulation</option><option value="mcp">Local MCP tool (optional dependencies)</option></select></label><button disabled={researchBusy} onClick={runResearch}>Research</button> <button disabled={!researchBusy} onClick={()=>researchCtrl.current?.abort()}>Stop research</button>{research&&<pre>{JSON.stringify(research,null,2)}</pre>}<p>Branching is rule-based, not a live model agent. MCP mode uses the local approved search_docs tool; install workspace dependencies first.</p><h3>Optional Python classifier</h3><p>Start the local Python service first; the JS server proxies the question.</p><button onClick={classify}>Classify question</button>{classification&&<p role="status">Category: {classification.label} · {classification.version}</p>}</>}
 {error&&<p role="alert" className="error">{error}</p>}
 </section>{inspect&&<section><h2>Request inspector</h2><pre>{JSON.stringify(inspect,null,2)}</pre></section>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
