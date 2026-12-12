import {search,answerMock} from './core.mjs';
import {toyMeaningSearch} from './retrieval.mjs';
export async function runBoundedResearch({rows,query,owner,budget=4,mode='branching',signal,searchMcp}){
 const trace=[];let found=[];
 const result=stop=>({mode,trace,stop,evidence:stop==='completed'?found:[],answer:answerMock(stop==='completed'?found:[])});
 const allowed=()=>!signal?.aborted&&trace.length<budget;
 const interrupted=()=>result(signal?.aborted?'cancelled':'budget exhausted');
 if(!allowed())return interrupted();
 trace.push({action:'plan',detail:mode==='mcp'?'Allowed MCP search only':'Read-only authorized search'});
 if(!allowed())return interrupted();
 try{
  found=mode==='mcp'?await searchMcp(query,signal):search(rows,query,owner);
  trace.push({action:'search',source:mode==='mcp'?'local MCP':'lexical',ids:found.map(r=>r.id)});
  if(signal?.aborted)return interrupted();
  if(!found.length&&mode==='branching'){
   if(!allowed())return interrupted();
   found=toyMeaningSearch(rows,query,owner);
   trace.push({action:'alternate search',source:'toy meaning vectors',ids:found.map(r=>r.id)});
  }
  if(!allowed())return interrupted();
  trace.push({action:'finish',detail:found.length?'evidence found':'insufficient evidence'});
  return result('completed');
 }catch{
  trace.push({action:'failure',detail:signal?.aborted?'cancelled':'Tool unavailable or invalid result'});
  return result(signal?.aborted?'cancelled':'tool error');
 }
}
