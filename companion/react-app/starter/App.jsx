import React,{useState} from 'react';
import {request} from '../src/api.js';

// Open /starter.html at the Vite URL; edit this file directly. Compare /solution.html when finished.
// Milestone 1: implement the request and loading/error states before adding other features.
export default function Starter(){
 const [question,setQuestion]=useState('');
 const [answer,setAnswer]=useState('');
 const [status,setStatus]=useState('idle');
 async function ask(){
   // TODO: set loading, await request('chat',{question}), render text and handle failure.
   setStatus('not implemented yet');
 }
 return <main><h1>Policy Desk</h1><textarea aria-label="Question" value={question} onChange={e=>setQuestion(e.target.value)}/><button onClick={ask}>Ask</button><p role="status">{status}</p><p>{answer}</p></main>;
}
