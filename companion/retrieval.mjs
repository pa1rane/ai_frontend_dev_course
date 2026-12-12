import {tokens,cosine,search} from './core.mjs';

// Deliberately hand-written concept mapping, not a learned embedding model.
// Fits a tiny fictional vocabulary; unknown terms remain distinct.
export function meaningTokens(text){
 return tokens(text.toLowerCase().replace(/\bmoney\s+back\b/g,'refund').replace(/\breimbursements?\b/g,'reimbursement'));
}
export function toyMeaningSearch(rows,query,owner,k=3){
 const authorized=rows.filter(r=>r.owner===owner),q=meaningTokens(query);
 if(!q.length)return [];
 const vocabulary=[...new Set([...q,...authorized.flatMap(r=>meaningTokens(r.text))])];
 const vector=t=>{const list=meaningTokens(t);return vocabulary.map(w=>list.filter(x=>x===w).length)};
 return authorized.map(r=>({...r,score:cosine(vector(query),vector(r.text))??0}))
  .filter(r=>r.score>=.15&&q.every(w=>meaningTokens(r.text).includes(w)))
  .sort((a,b)=>b.score-a.score).slice(0,k);
}
export function hybridSearch(rows,query,owner,k=3,rankConstant=60){
 const scores=new Map();
 for(const list of [search(rows,query,owner,k),toyMeaningSearch(rows,query,owner,k)]){
  list.forEach((r,i)=>{const old=scores.get(r.id);scores.set(r.id,{...r,score:(old?.score??0)+1/(rankConstant+i+1)})});
 }
 return [...scores.values()].sort((a,b)=>b.score-a.score).slice(0,k);
}
