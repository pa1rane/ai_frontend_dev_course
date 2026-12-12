import React,{useState} from 'react';
const studio='https://aistudio.google.com/prompts/new_chat';
const keys='https://aistudio.google.com/apikey';
const docs='https://ai.google.dev/gemini-api/docs/models';
const exampleModel='gemini-3.5-flash-lite';

export function LivePractice({id}:{id:number}){
 const prompts=id===1?[
  'Complete this phrase with one word: A cup of',
  'What is the capital of France? Explain in one sentence. Then give a fictional company’s annual leave policy only if you have been supplied it.'
 ]:[
  'Tell me about leave.',
  'You are an employee support assistant. Fictional policy: annual leave is 18 days per year. Unspecified: carry-forward rules. Explain annual leave in two sentences. If information is missing, say so.',
  'Does it carry forward?'
 ];
 const [copied,setCopied]=useState<number|null>(null);
 return <details className="reference-details live-practice" open><summary>Optional: try a real language model</summary>
 <p>Open <a href={studio} target="_blank" rel="noreferrer">Google AI Studio</a> or a chat service you already use. Sign in if required, select an available text model, and paste the prompts below. The course never receives your credentials or responses.</p>
 <ol>{prompts.map((prompt,i)=><li key={prompt}><blockquote>{prompt}</blockquote><button onClick={async()=>{try{await navigator.clipboard.writeText(prompt);setCopied(i)}catch{setCopied(null)}}}>{copied===i?'Copied':'Copy prompt'}</button></li>)}</ol>
 <p>{id===1?'Repeat the same completion prompt in separate chats. If the service exposes a temperature setting, change only that setting and compare variation. A real model does not necessarily use the toy probabilities. Verify the factual answer yourself.':'Compare the first two replies in separate chats, then ask the follow-up in the second chat. Compare it with the same follow-up in a new chat. Did the model admit missing information?'}</p>
 <p className="subtle">Only use fictional text. Access, limits and pricing depend on the provider. If unavailable, continue with the built-in simulation; a real provider is optional.</p>
 </details>
}
export function ProviderSetup(){
 return <details className="reference-details"><summary>Optional live model setup · exact steps</summary>
 <ol><li>Open <a href={keys} target="_blank" rel="noreferrer">Google AI Studio API keys</a>. Sign in, create or choose a project and create a key. See <a href="https://ai.google.dev/gemini-api/docs/api-key" target="_blank" rel="noreferrer">official key instructions</a>.</li><li>Choose a text model available to your project from the <a href={docs} target="_blank" rel="noreferrer">official model list</a>. Example model ID: <code>{exampleModel}</code>. Availability can change.</li><li>Open the extracted <code>policy-desk</code> folder in your editor. Run <code>npm install</code> from that folder. Copy <code>.env.example</code> to <code>.env</code>; replace the placeholder with your key and the model ID.</li></ol>
 <pre>GOOGLE_GENERATIVE_AI_API_KEY=YOUR_KEY_HERE{"\n"}GEMINI_MODEL={exampleModel}</pre>
 <p>Restart the backend with <code>npm start</code>. Refresh the companion React app, check that it says live, then ask a simple question. If the model is unavailable or quota is exhausted, clear the variables and restart in mock mode. Never commit .env or use VITE_ for secrets.</p>
 </details>
}
export function SdkChatExample(){
 const code=`import { useChat } from '@ai-sdk/react';
import { TextStreamChatTransport } from 'ai';
import { useState } from 'react';

const transport = new TextStreamChatTransport({
  api: '/api/sdk-chat'
});

export function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, stop } =
    useChat({ transport });
  const busy = status === 'submitted' || status === 'streaming';

  return (
    <form onSubmit={e => {
      e.preventDefault();
      if (!input.trim() || busy) return;
      sendMessage({ text: input });
      setInput('');
    }}>
      {messages.map(m => (
        <p key={m.id}>
          {m.role}: {m.parts.filter(p => p.type === 'text')
            .map(p => p.text).join('')}
        </p>
      ))}
      <input value={input}
        onChange={e => setInput(e.target.value)} />
      <button disabled={busy}>Send</button>
      <button type="button" onClick={stop}>Stop</button>
    </form>
  );
}`;
 return <details className="reference-details"><summary>React alternative: useChat (runnable)</summary>
 <p>Compare the manual stream with this hook. It manages the conversation array, merges incoming parts into the current message, exposes request status and supports cancellation. You still control the input, rendering and error states.</p>
 <pre className="code"><code>{code}</code></pre><p><b>Run it:</b> Start the companion backend and Vite app, then open /sdk-chat.html at the local Vite URL. The matching backend route receives UI messages, selects allowed text history, and returns a plain-text stream. The JSON chat route cannot be used with this transport.</p><a href="https://ai-sdk.dev/docs/ai-sdk-ui/chatbot" target="_blank" rel="noreferrer">Official AI SDK chat guide</a>
 </details>
}
