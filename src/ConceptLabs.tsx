import React,{useState} from 'react';

export const customLabIds=[1,2,5,6,7,8,9,10,11,13,15,16,17,18,20,22,23,24,25,26,27,28,29,31,32,33];

function Panel({title,description,children}:{title:string,description:string,children:React.ReactNode}){
 return <section className="lab-box concept-lab"><h3>{title}</h3><p className="sub">{description}</p>{children}</section>
}
function Result({value}:{value:unknown}){return <pre className="result" aria-live="polite">{typeof value==='string'?value:JSON.stringify(value,null,2)}</pre>}
const tokenChoices=[{text:'tea',probability:.6},{text:'coffee',probability:.3},{text:'water',probability:.1}];
export function temperatureDistribution(base:number[],temperature:number){
 if(temperature===1)return [...base];
 if(temperature===0){
  const winner=base.indexOf(Math.max(...base));
  return base.map((_,i)=>i===winner?1:0);
 }
 const weights=base.map(p=>p**(1/temperature));
 const total=weights.reduce((a,b)=>a+b,0);
 return weights.map(w=>w/total);
}
export function sampleTokenIndex(probabilities:number[],random:number){
 let remaining=random;
 for(let i=0;i<probabilities.length;i++){
  remaining-=probabilities[i];
  if(remaining<0)return i;
 }
 for(let i=probabilities.length-1;i>=0;i--)if(probabilities[i]>0)return i;
 return 0;
}
function TokenLab(){
 const [t,setT]=useState(1),[picks,setPicks]=useState<string[]>([]);
 const base=tokenChoices.map(choice=>choice.probability);
 const probs=temperatureDistribution(base,t);
 function changeTemperature(value:number){setT(value);setPicks([])}
 function sample(count:number){
  const next=Array.from({length:count},()=>tokenChoices[sampleTokenIndex(probs,Math.random())].text);
  setPicks(previous=>[...previous,...next].slice(-10));
 }
 function bars(values:number[]){return tokenChoices.map(({text},i)=><div className="prob-row" key={text}><span>{text}</span><div className="prob-track" aria-hidden="true"><i style={{width:values[i]*100+'%'}}/></div><b>{(values[i]*100).toFixed(1)}%</b></div>)}
 const explanation=t===0?'Always select tea, the most likely token.':t<1?'Tea gains probability; the other tokens are less likely, but still possible.':t===1?'The adjusted probabilities equal the original probabilities.': 'Coffee and water gain probability; tea is less dominant.';
 return <Panel title="Temperature: two different kinds of numbers" description="A browser-only simulation. No setup or API key needed. The model's original probabilities stay fixed; you choose one temperature.">
 <p className="example-prompt">Fixed input: <b>A cup of ___</b></p>
 <div className="temperature-step"><h4>1. Original model prediction</h4><p>These probabilities belong to the individual tokens. They total 100%.</p>{bars(base)}</div>
 <div className="temperature-step"><h4>2. Your request setting</h4><label>Temperature: <b>{t.toFixed(1)}</b><input type="range" min="0" max="2" step=".1" value={t} onChange={e=>changeTemperature(+e.target.value)}/></label>
 <div className="actions">{[0,.5,1,1.5,2].map(value=><button key={value} type="button" aria-pressed={t===value} className={t===value?'temperature-selected':''} onClick={()=>changeTemperature(value)}>{value.toFixed(1)}</button>)}</div>
 <p>One setting for the request, not one setting per token.</p></div>
 <div className="temperature-step"><h4>3. Adjusted chances for the next draw</h4>{bars(probs)}<p className="lab-feedback">{explanation}</p></div>
 <div className="temperature-step"><h4>4. Sample one next token</h4><p>Draw from the adjusted chances. Each trial starts again with the same input.</p>
 <div className="actions"><button onClick={()=>sample(1)}>Sample one token</button><button onClick={()=>sample(10)}>Sample 10 times</button><button onClick={()=>setPicks([])}>Reset samples</button></div>
 <div className="result" aria-live="polite"><p><b>Latest completion:</b> {picks.length?'A cup of '+picks[picks.length-1]:'No samples yet'}</p><p><b>Last {picks.length} samples:</b> {picks.join(', ')||'—'}</p>{tokenChoices.map(({text})=><span className="temperature-count" key={text}>{text}: {picks.filter(x=>x===text).length}/{picks.length}</span>)}</div></div>
 <p>Ten trials illustrate variation, not exact probabilities. A real generator appends the chosen token and predicts again. Temperature does not verify facts.</p>
 </Panel>
}
function MessageLab(){
 const [system,setSystem]=useState('You are an employee policy assistant. Answer in two sentences.'),[first,setFirst]=useState('What is annual leave?'),[answer,setAnswer]=useState('Annual leave is paid time off.'),[follow,setFollow]=useState('Does it carry forward?'),[history,setHistory]=useState(true);
 const messages=[{role:'system',content:system},...(history?[{role:'user',content:first},{role:'assistant',content:answer}]:[]),{role:'user',content:follow}];
 return <Panel title="Construct a chat request" description="Edit each message and toggle history. This displays the request; no model is called.">
 <label>Trusted system instruction<textarea value={system} onChange={e=>setSystem(e.target.value)}/></label><label className="inline-check"><input type="checkbox" checked={history} onChange={e=>setHistory(e.target.checked)}/> Include prior turns</label>
 {history&&<><label>Earlier user message<input value={first} onChange={e=>setFirst(e.target.value)}/></label><label>Earlier assistant response<input value={answer} onChange={e=>setAnswer(e.target.value)}/></label></>}
 <label>Follow-up<input value={follow} onChange={e=>setFollow(e.target.value)}/></label>
 <div className="message-stack">{messages.map((m,i)=><div key={i}><small>{m.role}</small><p>{m.content}</p></div>)}</div><Result value={{messages}}/><p>{history?'The request includes the earlier topic.':'The follow-up no longer includes the topic; the model may not know what “it” means.'}</p></Panel>
}
const isMetric=(x:any)=>x&&x.type==='metric'&&typeof x.label==='string'&&x.label.length<=80&&Number.isFinite(x.value)&&Object.keys(x).every(k=>['type','label','value'].includes(k));
function SchemaLab({render}:{render:boolean}){
 const [payload,setPayload]=useState('{"type":"metric","label":"Open tickets","value":12}');
 let parsed:any,valid=false,message='';
 try{parsed=JSON.parse(payload);valid=!!isMetric(parsed)||!!(parsed&&parsed.type==='summary'&&typeof parsed.text==='string'&&parsed.text.length<=1000&&Object.keys(parsed).every(k=>['type','text'].includes(k)));message=valid?'Valid contract.':'JSON parsed, but the contract rejected its type, fields or values.'}catch{message='Invalid JSON syntax.'}
 return <Panel title={render?'Trusted component renderer':'Parse versus validate'} description="Change the input and compare syntax checking, runtime validation and rendering.">
 <div className="actions">{[['Valid','{"type":"metric","label":"Open tickets","value":12}'],['Wrong type','{"type":"metric","label":"Open tickets","value":"12"}'],['Extra field','{"type":"metric","label":"Open tickets","value":12,"extra":true}'],['Summary','{"type":"summary","text":"Order is processing."}'],['Bad JSON','{"type":']].map(([label,json])=><button key={label} onClick={()=>setPayload(json)}>{label}</button>)}</div>
 <label>JSON payload<textarea value={payload} onChange={e=>setPayload(e.target.value)}/></label><div role="status" className={'lab-feedback '+(valid?'ok':'bad')}>{message}</div>
 {render&&valid&&<div className="render-preview">{parsed.type==='metric'?<><small>{parsed.label}</small><strong>{parsed.value}</strong></>:<p>{parsed.text}</p>}</div>}<p>Unknown fields are rejected; React owns every rendered component.</p></Panel>
}
function ExtractionLab(){
 const [first,setFirst]=useState('Annual leave is 18 days.'),[second,setSecond]=useState('Lunch break is 45 minutes.');
 const rows=[first,second].map((text,i)=>({page:i+1,text,status:text.trim()?'ready':'needs OCR/review'}));
 return <Panel title="From pages to searchable records" description="Simulated extracted page text. Use the companion's actual digital PDF file in the guided build.">
 <div className="two-up">{rows.map((r,i)=><div className="paper-preview" key={i}><small>PAGE {r.page}</small><textarea aria-label={'Page '+r.page+' extracted text'} value={r.text} onChange={e=>(i?setSecond:setFirst)(e.target.value)}/><b>{r.status}</b></div>)}</div><button onClick={()=>setSecond('')}>Simulate a scanned page</button><Result value={rows}/><p>{rows.some(x=>!x.text.trim())?'Do not index until the blank page has been reviewed.':'Both pages retain their source number.'}</p></Panel>
}
const coords:Record<string,[number,number]>={'refund':[.95,.05],'money back':[.9,.1],'travel':[.1,.9],'hotel':[.05,.95]};
function EmbeddingLab(){
 const [q,setQ]=useState('money back');const v=coords[q];const score=(a:number[],b:number[])=>a.reduce((s,x,i)=>s+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b));
 return <Panel title="Two different vector representations" description="Coordinates are seeded for teaching; they are not learned provider outputs. Select a phrase to inspect neighbors.">
 <label>Phrase<select value={q} onChange={e=>setQ(e.target.value)}>{Object.keys(coords).map(k=><option key={k}>{k}</option>)}</select></label>
 <svg className="concept-chart" viewBox="0 0 360 225" role="img" aria-label="Illustrative embedding neighborhoods"><path d="M35 190H335 M35 190V20" stroke="currentColor" opacity=".4" fill="none"/>{Object.entries(coords).map(([k,a],i)=><g key={k}><circle cx={35+a[0]*280} cy={190-a[1]*160} r={q===k?9:5} fill={q===k?'#c38429':'#228878'}/><text x={35+a[0]*280+(i<2?-7:8)} y={190-a[1]*160+(i%2?20:-10)} textAnchor={i<2?'end':'start'} fontSize="12" fill="currentColor">{k}</text></g>)}</svg>
 <p><b>Selected vector:</b> [{v.join(', ')}]</p><Result value={Object.entries(coords).map(([text,val])=>({text,similarity:+score(v,val).toFixed(3)})).sort((a,b)=>b.similarity-a.similarity)}/><p>In a count vocabulary [refund, payment, travel], “money back” has [0,0,0]; the seeded semantic space illustrates why learned representations can help.</p></Panel>
}
const docs=[{id:'P1',owner:'demo',text:'Annual leave is 18 days per year. Leave requires manager approval.'},{id:'P2',owner:'demo',text:'Refunds for cancelled payments take five business days.'},{id:'P3',owner:'demo',text:'Travel reimbursement requires a valid receipt.'}];
const stop=new Set('a an and are as at be can could do does for from get how i in is it many me my of on or please should tell that the this to was what when where which who why will with would you your'.split(' '));
const words=(s:string,strict:boolean)=>(s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!strict||!stop.has(w)).map(w=>strict&&w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
export function compareRetrieval(q:string,strict:boolean){const query=words(q,strict),vocab=[...new Set([...query,...docs.flatMap(d=>words(d.text,strict))])],vec=(s:string)=>vocab.map(w=>words(s,strict).filter(x=>x===w).length);
 const a=vec(q);return docs.map(d=>{const b=vec(d.text);const n=Math.hypot(...a)*Math.hypot(...b);return {...d,score:n?a.reduce((s,x,i)=>s+x*b[i],0)/n:0}}).filter(d=>strict?query.length&&d.score>=.15&&query.every(w=>words(d.text,true).includes(w)):d.score>0).sort((a,b)=>b.score-a.score)}
function RetrievalLab(){
 const [q,setQ]=useState('What is the office address?'),[strict,setStrict]=useState(false);const rows=compareRetrieval(q,strict);
 return <Panel title="Debug evidence retrieval" description="Same document collection, two lexical strategies. Neither uses neural embeddings.">
 <label>Question<input value={q} onChange={e=>setQ(e.target.value)}/></label><div className="actions">{['annual leave','money back','How many sick leave days do I get?','What is the office address?'].map(x=><button key={x} onClick={()=>setQ(x)}>{x}</button>)}</div>
 <label>Search strategy<select value={strict?'strict':'legacy'} onChange={e=>setStrict(e.target.value==='strict')}><option value="legacy">Legacy: any shared word</option><option value="strict">Conservative: meaningful terms + threshold</option></select></label><p>Meaningful query terms: {words(q,strict).join(' · ')||'none'}</p>
 {rows.map(r=><div key={r.id} className="rank-card"><b>{r.id} · {r.score.toFixed(3)}</b><div className="prob-track"><i style={{width:r.score*100+'%'}}/></div><p>{r.text}</p></div>)}<Result value={rows.length?{candidate:rows[0].text,citation:rows[0].id,warning:'Candidate is not necessarily a supported answer.'}:{abstained:true,text:'Insufficient evidence.'}}/></Panel>
}
function SqlLab(){
 const [owner,setOwner]=useState('demo'),[query,setQuery]=useState('0,1,0');const a=query.split(',').map(Number),valid=a.length===3&&query.split(",").every(x=>x.trim())&&a.every(Number.isFinite)&&Math.hypot(...a)>0;
 const rows=[{id:'P1',owner:'demo',vector:[1,0,0]},{id:'P2',owner:'demo',vector:[0,1,0]},{id:'P3',owner:'other',vector:[0,1,0]}];const ranked=valid?rows.filter(r=>r.owner===owner).map(r=>({...r,distance:1-a.reduce((s,x,i)=>s+x*r.vector[i],0)/(Math.hypot(...a)*Math.hypot(...r.vector))})).sort((a,b)=>a.distance-b.distance):[];
 return <Panel title="Inspect a pgvector query" description="In-browser SQL result simulation. Run the real query in the supplied local PostgreSQL container."><label>Authenticated demo identity<select value={owner} onChange={e=>setOwner(e.target.value)}><option>demo</option><option>other</option></select></label><label>Query vector<input value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <Result value={`SELECT id, embedding <=> $2::vector AS distance\nFROM course_chunks\nWHERE owner_id = $1 AND embedding_model = 'toy-v1'\nORDER BY distance LIMIT 2;\n$1 = ${owner}\n$2 = [${query}]`}/><table className="mini-table"><thead><tr><th>Row</th><th>Owner</th><th>Eligible?</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.owner}</td><td>{r.owner===owner?'Yes':'Excluded'}</td></tr>)}</tbody></table><Result value={valid?ranked:'Enter a nonzero vector of three numbers.'}/></Panel>
}
function ApprovalLab(){
 const [draft,setDraft]=useState('Draft A'),[decision,setDecision]=useState('approve'),[expired,setExpired]=useState(false),[used,setUsed]=useState(false);
 const allowed=draft==='Draft A'&&decision==='approve'&&!expired&&!used;
 return <Panel title="Exact action approval" description="Simulated confirmation; no real messages are sent. Approval was granted for Draft A only."><label>Proposed draft<select value={draft} onChange={e=>setDraft(e.target.value)}><option>Draft A</option><option>Draft B</option></select></label><label>Decision<select value={decision} onChange={e=>setDecision(e.target.value)}><option>approve</option><option>reject</option></select></label><label className="inline-check"><input type="checkbox" checked={expired} onChange={e=>setExpired(e.target.checked)}/> Approval expired</label><label className="inline-check"><input type="checkbox" checked={used} onChange={e=>setUsed(e.target.checked)}/> Already executed</label>
 <div className="message-stack"><div>Proposed: {draft}</div><div>Approval: Draft A · demo user</div><div className={allowed?'ok':'bad'}>{allowed?'Allowed (simulation only)':'Blocked: '+(decision==='reject'?'rejected':draft!=='Draft A'?'arguments changed':expired?'expired':'already used')}</div></div>{allowed&&<button onClick={()=>setUsed(true)}>Simulate execution once</button>}</Panel>
}
function ApprovalFlowLab(){
 const [draft,setDraft]=useState('Request: confirm annual leave policy'),[status,setStatus]=useState<'editing'|'pending'|'approved'|'rejected'|'completed'>('editing'),[preview,setPreview]=useState('');
 const valid=status==='approved'&&draft===preview;
 return <Panel title="Pause, review, resume" description="A deterministic snapshot of an exact action. No real message is sent.">
 <label>Proposed draft<textarea value={draft} onChange={e=>setDraft(e.target.value)} disabled={status==='completed'}/></label>
 <div className="actions"><button disabled={!draft.trim()||status==='completed'} onClick={()=>{setPreview(draft);setStatus('pending')}}>Request approval</button><button disabled={status!=='pending'||draft!==preview} onClick={()=>setStatus('approved')}>Approve exact preview</button><button disabled={status!=='pending'} onClick={()=>setStatus('rejected')}>Reject</button><button disabled={!valid} onClick={()=>setStatus('completed')}>Resume (simulate once)</button><button onClick={()=>{setStatus('editing');setPreview('')}}>New run</button></div>
 <Result value={{state:status,preview:preview||'none',currentDraft:draft,executionAllowed:valid,reason:status==='completed'?'Already executed':status==='rejected'?'Human rejected':draft!==preview&&status!=='editing'?'Draft changed: request fresh approval':status==='approved'?'Exact approval matches':'Awaiting approval'}}/>
 <p>In a real service, persist the action ID, exact preview, current identity and execution result on the server.</p></Panel>
}
function ProtocolLab(){
 const [step,setStep]=useState(1),[tool,setTool]=useState('search_docs'),[query,setQuery]=useState('refund');
 const messages=[{method:'initialize',params:{clientInfo:{name:'course-host'},protocolVersion:'negotiated by SDK'}},{method:'tools/list',params:{}},{method:'tools/call',params:{name:tool,arguments:{query}}}];
 return <Panel title="MCP protocol explorer" description="Illustrative JSON-RPC messages, not a running connection. The local companion has a real stdio client and server."><div className="message-stack">{['Host / client','MCP server','Approved search handler'].map((x,i)=><div key={x} className={i===step-1?'selected-step':''}>{x}</div>)}</div><div className="actions">{['Initialize','Discover','Invoke'].map((x,i)=><button className={step===i+1?'primary':''} key={x} onClick={()=>setStep(i+1)}>{x}</button>)}</div><label>Tool advertised by server<select value={tool} onChange={e=>setTool(e.target.value)}><option>search_docs</option><option>delete_file</option><option>readSecrets</option></select></label><label>Query<input value={query} onChange={e=>setQuery(e.target.value)}/></label><Result value={{jsonrpc:'2.0',id:step,...messages[step-1]}}/><Result value={step===1?'Connection initialized (illustration).':step===2?{discovered:['search_docs','delete_file','readSecrets'],hostAllowed:['search_docs']}:tool!=='search_docs'?'Denied by host allowlist':!query.trim()?'Invalid input':{content:docs.filter(d=>d.text.toLowerCase().includes(query.toLowerCase())).map(d=>({id:d.id,text:d.text}))}}/></Panel>
}
function RecoveryLab(){
 const [failure,setFailure]=useState('timeout'),[attempt,setAttempt]=useState(1),[cancel,setCancel]=useState(false);
 return <Panel title="Recovery decision" description="The application controls retries, not the model."><label>Failure<select value={failure} onChange={e=>setFailure(e.target.value)}><option>timeout</option><option>permission denied</option><option>invalid input</option></select></label><label>Attempt<input type="number" min="1" max="5" value={attempt} onChange={e=>setAttempt(+e.target.value)}/></label><label className="inline-check"><input type="checkbox" checked={cancel} onChange={e=>setCancel(e.target.checked)}/> User cancelled</label><Result value={{decision:cancel?'stop: cancelled':failure==='timeout'&&attempt<3?'retry with bounded backoff':'stop',failure,attempt}}/></Panel>
}
function DecisionLab({id}:{id:number}){
 const cases:Record<number,[string,string,string,string]>={7:['Owned order','ORD-101','ORD-999','Tool input → backend authorization → result'],8:['Tool loop','2','4','A capped loop may finish or exhaust its budget'],9:['Dashboard response','valid order','unknown card','Validated payload → developer-owned component'],17:['Citation validation','P1: 18 days','P1: 25 days','An ID can be valid even if the claim is false'],22:['Release gate','all safety checks pass','owner isolation failed','A security failure blocks release'],23:['Workflow or agent','known fixed sequence','unknown evidence path','Choose deterministic steps when possible'],29:['Data cleaning',' hello ','null','Only nonempty strings should survive'],31:['Classifier baseline','payment failed','charged twice','A keyword rule can fail on synonyms'],32:['Inference contract','billing','unknown label','Validate allowed labels and version'],33:['Capstone regression','all checks pass','citation failure','Any critical failure blocks release']};
 const [a,b,c,description]=cases[id]||['Learning checkpoint','valid','invalid','Compare cases'];const [value,setValue]=useState(b);
 const outputs:Record<number,[unknown,unknown]>={7:[{allowed:true,status:'Processing'},{allowed:false,error:'Order unavailable'}],8:[{stop:'budget exhausted'},{stop:'finished'}],9:[{component:'OrderCard'},{component:'Safe fallback'}],17:[{idValid:true,claimSupported:true},{idValid:true,claimSupported:false}],22:[{release:true},{release:false,reason:'owner isolation'}],23:[{approach:'workflow'},{approach:'bounded agent, if useful'}],29:[{text:'hello'}, {discarded:true}],31:[{label:'billing',method:'keyword'},{label:'technical',warning:'wrong for billing intent'}],32:[{valid:true,label:'billing'},{valid:false}],33:[{release:true},{release:false,reason:'citation failure'}]};
 return <Panel title={a} description={description+' · deterministic teaching scenario; predict before selecting.'}><div className="actions">{[b,c].map(x=><button className={value===x?'primary':''} key={x} onClick={()=>setValue(x)}>{x}</button>)}</div><div className="message-stack"><div>Input: {value}</div><div>{description}</div></div><Result value={(outputs[id]||[{valid:true},{valid:false}])[+(value!==b)]}/></Panel>
}
export function ConceptLab({id}:{id:number}){
 if(id===1)return <TokenLab/>;if(id===2)return <MessageLab/>;if(id===5||id===6)return <SchemaLab render={id===6}/>;
 if(id===11)return <ExtractionLab/>;if(id===13)return <EmbeddingLab/>;if([10,15,18].includes(id))return <RetrievalLab/>;if(id===16)return <SqlLab/>;if(id===20)return <ApprovalLab/>;if(id===25)return <ApprovalFlowLab/>;if([26,27,28].includes(id))return <ProtocolLab/>;if(id===24)return <RecoveryLab/>;return <DecisionLab id={id}/>;
}
