import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {useChat} from '@ai-sdk/react';
import {TextStreamChatTransport} from 'ai';
import './style.css';

// The transport matches the plain-text endpoint in server.mjs.
const transport = new TextStreamChatTransport({api:'/api/sdk-chat'});
function SdkChat(){
  const [input,setInput]=useState('');
  const {messages,sendMessage,status,stop,error}=useChat({transport});
  const busy=status==='submitted'||status==='streaming';
  function submit(e){
    e.preventDefault();
    if (!input.trim()||busy) return;
    sendMessage({text:input.trim()});
    setInput('');
  }
  return <main><a href="./">Back to the manual stream</a>
    <h1>Policy Desk · useChat</h1>
    <p>Status: <strong>{status}</strong>. The backend is mock unless live mode is configured.</p>
    <section aria-label="Conversation">
      {messages.map(message=><p key={message.id}><strong>{message.role}: </strong>
        {message.parts.filter(part=>part.type==='text').map((part,i)=><React.Fragment key={i}>{part.text}</React.Fragment>)}
      </p>)}
    </section>
    <form onSubmit={submit}>
      <label htmlFor="sdk-input">Question</label>
      <textarea id="sdk-input" value={input} onChange={e=>setInput(e.target.value)} />
      <button disabled={busy||!input.trim()}>Send</button>
      <button type="button" disabled={!busy} onClick={()=>stop()}>Stop</button>
    </form>
    {error&&<p role="alert">Request failed: {error.message}</p>}
    <p>Inspect Network: the hook sends UI messages with text parts. The server selects only recent user/assistant text; it does not trust browser-provided system instructions.</p>
  </main>
}
createRoot(document.getElementById('root')).render(<SdkChat/>);
