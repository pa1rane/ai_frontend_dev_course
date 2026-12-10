export const seed = [
 {id:'P1',owner:'demo',page:1,text:'Annual leave is 18 days per year. Leave requires manager approval.'},
 {id:'P2',owner:'demo',page:2,text:'Refunds for cancelled payments take five business days.'},
 {id:'P3',owner:'demo',page:3,text:'Travel reimbursement requires a valid receipt.'},
 {id:'P4',owner:'other',page:1,text:'Confidential internal payroll is 10000.'}
];
export function chunk(text,size=40,overlap=8){
 if(!Number.isInteger(size)||!Number.isInteger(overlap)||size<1||overlap<0||overlap>=size)throw Error('Invalid chunk settings');
 const words=text.trim().split(/\s+/).filter(Boolean), out=[];
 for(let i=0;i<words.length;i+=size-overlap){out.push(words.slice(i,i+size).join(' '));if(i+size>=words.length)break;} return out;
}
const stopWords=new Set('a an and are as at be can could do does for from get how i in is it many me my of on or please should tell that the this to was what when where which who why will with would you your'.split(' '));
export const tokens=t=>(t.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stopWords.has(w)).map(w=>w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
export function legacySearch(rows,query,owner,k=3){
 const simple=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[];
 const authorized=rows.filter(r=>r.owner===owner),v=[...new Set([...simple(query),...authorized.flatMap(r=>simple(r.text))])],encode=t=>v.map(w=>simple(t).filter(x=>x===w).length);
 return authorized.map(r=>({...r,score:cosine(encode(query),encode(r.text))||0})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,k);
}
export function cosine(a,b){if(a.length!==b.length)throw Error('Incompatible dimensions');const n=Math.hypot(...a)*Math.hypot(...b);return n?a.reduce((sum,x,i)=>sum+x*b[i],0)/n:null}
export function search(rows,query,owner,k=3){
 const authorized=rows.filter(r=>r.owner===owner);const q=tokens(query);const vocabulary=[...new Set([...q,...authorized.flatMap(r=>tokens(r.text))])];const vector=t=>vocabulary.map(w=>tokens(t).filter(x=>x===w).length);
 // Strict instructional lexical baseline: every meaningful query term must occur.
 // This deliberately abstains on paraphrases; do not call this semantic search.
 if(!q.length)return [];
 return authorized.map(r=>({...r,score:cosine(vector(query),vector(r.text))||0})).filter(r=>r.score>=0.15&&q.every(w=>tokens(r.text).includes(w))).sort((a,b)=>b.score-a.score).slice(0,k);
}
export function card(payload){
 if(!payload||typeof payload!=='object')return null;
 if(payload.type==='metric'&&typeof payload.label==='string'&&payload.label.length<=80&&Number.isFinite(payload.value)&&Object.keys(payload).every(k=>['type','label','value'].includes(k)))return payload;
 if(payload.type==='order'&&/^ORD-\d+$/.test(payload.id)&&typeof payload.status==='string'&&Object.keys(payload).every(k=>['type','id','status'].includes(k)))return payload;
 if(payload.type==='summary'&&typeof payload.text==='string'&&payload.text.length<=1000&&Object.keys(payload).every(k=>['type','text'].includes(k)))return payload;
 return null;
}
export function getOrder(id,owner){if(!/^ORD-\d+$/.test(id)||owner!=='demo'||id!=='ORD-101')throw Error('Order unavailable');return {type:'order',id,status:'Processing'}}
export function citations(answer,evidence){return Array.isArray(answer.citations)&&answer.citations.every(id=>evidence.some(e=>e.id===id))&&(answer.abstained===true?answer.citations.length===0:answer.abstained===false&&answer.citations.length>0)}
export function answerMock(evidence){return evidence.length?{text:evidence[0].text,citations:[evidence[0].id],abstained:false}:{text:'Insufficient evidence.',citations:[],abstained:true}}
export function research(rows,query,owner,budget=4){
 const trace=[];if(budget<1)return {trace,stop:'budget exhausted',answer:answerMock([])};
 trace.push('Plan: read-only search');if(budget<2)return {trace,stop:'budget exhausted',answer:answerMock([])};
 const found=search(rows,query,owner);trace.push('Retrieve: '+found.map(x=>x.id).join(', '));if(budget<3)return {trace,stop:'budget exhausted',answer:answerMock([])};
 trace.push('Finish: '+(found.length?'evidence found':'abstain'));return {trace,stop:'completed',answer:answerMock(found)};
}
export function metrics(expected,actual){const e=new Set(expected),a=new Set(actual),hits=[...e].filter(x=>a.has(x)).length;return {precision:a.size?hits/a.size:null,recall:e.size?hits/e.size:null}}
