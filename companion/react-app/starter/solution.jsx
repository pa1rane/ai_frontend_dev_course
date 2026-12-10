import React,{useState} from 'react';
import {request} from '../src/api.js';
export default function Starter(){
 const [question,setQuestion]=useState('');
 const [answer,setAnswer]=useState('');
 const [status,setStatus]=useState('idle');
 async function ask(){
   if(!question.trim()||status==='loading')return;
   setStatus('loading');setAnswer('');
   try{const data=await request('chat',{question});setAnswer(data.text);setStatus('done')}
   catch(e){setAnswer(e.message);setStatus('error')}
 }
 return <main><h1>Policy Desk</h1><textarea aria-label="Question" value={question} onChange={e=>setQuestion(e.target.value)}/><button disabled={status==='loading'} onClick={ask}>Ask</button><p role="status">{status}</p><p>{answer}</p></main>;
}
