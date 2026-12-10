// Unknown keys and malformed types are rejected, not executed.
export function cardType(data){
  if(!data||typeof data!=='object')return null;
  if(data.type==='order'&&typeof data.id==='string'&&/^ORD-\d+$/.test(data.id)&&typeof data.status==='string'&&Object.keys(data).every(k=>['type','id','status'].includes(k)))return 'order';
  if(data.type==='metric'&&typeof data.label==='string'&&data.label.length<=80&&Number.isFinite(data.value)&&Object.keys(data).every(k=>['type','label','value'].includes(k)))return 'metric';
  if(data.type==='summary'&&typeof data.text==='string'&&data.text.length<=1000&&Object.keys(data).every(k=>['type','text'].includes(k)))return 'summary';
  return null;
}
export function validAnswer(answer,evidence){
  return !!answer&&typeof answer.text==='string'&&typeof answer.abstained==='boolean'&&Array.isArray(answer.citations)&&Array.isArray(evidence)&&
    (answer.abstained?answer.citations.length===0:answer.citations.length>0)&&answer.citations.every(id=>evidence.some(e=>e.id===id));
}
