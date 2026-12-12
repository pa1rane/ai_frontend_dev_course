import raw from './questions.json';
export type Question={id:string;question:string;correct:string;options:{id:string;text:string;reason:string}[]};
export const bank=raw as Record<string,Question[]>;
export type ReviewRecord={level:number;due:number;attempts:number;lastCorrect:boolean};
export type ReviewState=Record<string,ReviewRecord>;
const intervals=[1,3,7,14,30];
const day=86400000;
export function schedule(previous:ReviewRecord|undefined,correct:boolean,now=Date.now()):ReviewRecord{
  const level=correct?Math.min((previous?.level??-1)+1,intervals.length-1):0;
  return {level,due:now+intervals[level]*day,attempts:(previous?.attempts??0)+1,lastCorrect:correct};
}
export function dueQuestions(review:ReviewState,learned:number[],now=Date.now()){
  return learned.flatMap(id=>bank[id]??[]).filter(q=>!review[q.id]||review[q.id].due<=now)
    .sort((a,b)=>(review[a.id]?.due??0)-(review[b.id]?.due??0)||a.id.localeCompare(b.id,undefined,{numeric:true}));
}
export function sanitizeReview(value:unknown):ReviewState{
  const ids=new Set(Object.values(bank).flat().map(q=>q.id));
  if(!value||typeof value!=='object'||Array.isArray(value))return {};
  return Object.fromEntries(Object.entries(value).filter(([id,r])=>ids.has(id)&&r&&Number.isInteger(r.level)&&r.level>=0&&r.level<intervals.length&&Number.isFinite(r.due)&&r.due>=0&&Number.isInteger(r.attempts)&&r.attempts>0&&typeof r.lastCorrect==='boolean'));
}
