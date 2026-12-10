// One transport contract; the browser never receives the model key.
export async function request(path, body, signal) {
  const res = await fetch('/api/'+path, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
  const data=await res.json();
  if(!res.ok) throw Error(data.error||'Request failed');
  return data;
}
export async function stream(question,history,onText,signal){
  const res=await fetch('/api/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history}),signal});
  if(!res.ok||!res.body)throw Error('Stream unavailable');
  const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {while(true){const {value,done}=await reader.read();if(done)break;onText(value)}}finally{reader.releaseLock()}
}
