import React,{useState} from 'react';
import {dayLabel,lessonMeta,moduleOf,modules,ORDER,moduleLabel} from './curriculum';
import {bank,dueQuestions,type Question,type ReviewState} from './review';

type Navigate=(id:number)=>void;
export function BuildsOn({id,open}:{id:number;open:Navigate}){
 const m=lessonMeta[id];
 return <section className="lesson-context"><h3>Builds on</h3>{m.requires.length?<ul className="concept-links">{m.requires.map(dep=><li key={dep}><button className="text-link" onClick={()=>open(dep)}>{dayLabel(dep)} · {lessonMeta[dep].concept}</button></li>)}</ul>:<p>{id===29?'JavaScript objects, arrays and functions.':'React components, state and REST requests. No AI or ML knowledge required.'}</p>}<p>{m.connection}</p><p><b>Why it matters for an AI frontend engineer:</b> {m.why}</p></section>
}
export function MemoryVisual({id}:{id:number}){
 const m=lessonMeta[id];
 return <figure className="memory-visual" id="visual"><figcaption><span className="eyebrow">MEMORY AID</span><h3>{m.concept}</h3></figcaption><ol className="memory-flow">{m.visual.map((node,i)=><li key={node}><span className="memory-number">{i+1}</span>{node}</li>)}</ol><p><strong>{m.memory}</strong></p></figure>
}
export function ModuleRecap({id}:{id:number}){
 const m=moduleOf(id);
 if(!m||m.ids.at(-1)!==id)return null;
 return <section className="module-recap"><span className="eyebrow">MODULE RECAP</span><h2>{m.title}</h2><p>{m.recap}</p><p><b>Explain without notes:</b> {m.challenge}</p></section>
}
export function ConceptMap({done,open}:{done:number[];open:Navigate}){
 const [selected,setSelected]=useState(1);
 const m=lessonMeta[selected];
 const downstream=ORDER.filter(id=>lessonMeta[id].requires.includes(selected));
 return <section className="concept-map"><div className="eyebrow">CONNECTED LEARNING</div><h1>Concept map</h1><p>Select a concept to discover its prerequisites and what it unlocks. The optional route is separate.</p><div className="map-selection"><h2>{dayLabel(selected)} · {m.concept}</h2><p>{m.why}</p><div className="map-edges"><div><b>Builds on</b>{m.requires.length?m.requires.map(id=><button key={id} onClick={()=>setSelected(id)}>{dayLabel(id)} · {lessonMeta[id].concept} →</button>):<small>Existing frontend knowledge</small>}</div><div className="map-center"><strong>{m.concept}</strong><button className="primary" onClick={()=>open(selected)}>Open lesson</button></div><div><b>Unlocks</b>{downstream.length?downstream.map(id=><button key={id} onClick={()=>setSelected(id)}>→ {dayLabel(id)} · {lessonMeta[id].concept}</button>):<small>End of this learning path</small>}</div></div></div><div className="map-modules">{modules.map((module,i)=><section className="map-module" key={module.title}><h3>{i+1}. {module.title}</h3><small>{moduleLabel(module.ids)}</small><ul>{module.ids.map(id=><li key={id}><button aria-pressed={selected===id} className={selected===id?'selected':m.requires.includes(id)||downstream.includes(id)?'related':''} onClick={()=>setSelected(id)}><span>{dayLabel(id)} · {lessonMeta[id].concept}</span><small>{done.includes(id)?'Completed':'Not completed'}</small></button></li>)}</ul></section>)}</div></section>
}
export function QuestionCard({q,answer,onAnswer}:{q:Question;answer?:string;onAnswer:(option:string)=>void}){
 const [choice,setChoice]=useState<string|undefined>(answer);
 return <fieldset className="question-card"><legend>{q.question}</legend><div className="question-options">{q.options.map((option,i)=><label key={option.id} className={choice===option.id?'chosen':''}><input type="radio" name={q.id} value={option.id} checked={choice===option.id} disabled={answer!==undefined} onChange={()=>setChoice(option.id)}/><span>{String.fromCharCode(65+i)}. {option.text}</span></label>)}</div>{answer===undefined?<button disabled={!choice} onClick={()=>choice&&onAnswer(choice)}>Check answer</button>:<div role="status" className={'option-feedback '+(answer===q.correct?'ok':'bad')}><strong>{answer===q.correct?'Correct':'Not quite — compare the reasoning'}</strong><ul>{q.options.map(o=><li key={o.id}><b>{o.id===q.correct?'Correct':'Incorrect'}{answer===o.id?' · Your choice':''}: {o.text}</b><p>{o.reason}</p></li>)}</ul></div>}</fieldset>
}
export function LessonQuiz({id,passed,onPassed,onAttempt}:{id:number;passed:boolean;onPassed:()=>void;onAttempt:(q:Question,correct:boolean)=>void}){
 const qs=bank[id];const [answers,setAnswers]=useState<Record<string,string>>({});const [attempt,setAttempt]=useState(0);
 const answered=Object.keys(answers).length;const correct=qs.filter(q=>answers[q.id]===q.correct).length;
 return <section id="checkpoint" className="checkpoint"><h2>Knowledge checkpoint</h2><p>Apply the concept to {qs.length} scenarios. Answer each, then read the reasoning for every option. Pass with at least {Math.ceil(qs.length*.75)}/{qs.length}; revisit missed questions even after passing.</p>{passed&&<p className="success">Checkpoint previously passed. You can practice again.</p>}<div className="quiz-progress" aria-live="polite">{answered}/{qs.length} answered · {correct} correct</div>{qs.map(q=><QuestionCard key={q.id+'-'+attempt} q={q} answer={answers[q.id]} onAnswer={option=>{const updated={...answers,[q.id]:option};setAnswers(updated);onAttempt(q,option===q.correct);if(Object.keys(updated).length===qs.length&&qs.filter(x=>updated[x.id]===x.correct).length>=Math.ceil(qs.length*.75))onPassed()}}/>)}{answered===qs.length&&<div className="lesson-context"><b>{correct>=Math.ceil(qs.length*.75)?'Checkpoint passed.':'Review the missed concepts and try again.'}</b><button onClick={()=>{setAnswers({});setAttempt(x=>x+1)}}>Retake checkpoint</button></div>}</section>
}
export function ReviewMode({review,learned,open,onAttempt}:{review:ReviewState;learned:number[];open:Navigate;onAttempt:(q:Question,correct:boolean)=>void}){
 const [queue,setQueue]=useState<Question[]>(()=>dueQuestions(review,learned).slice(0,8));
 const [index,setIndex]=useState(0);const [answers,setAnswers]=useState<Record<string,string>>({});
 const q=queue[index],remaining=dueQuestions(review,learned);
 const future=Object.entries(review).filter(([id,r])=>learned.includes(Number(id.split("-")[0]))&&r.due>Date.now()).map(([,r])=>r).sort((a,b)=>a.due-b.due)[0];
 return <section className="review-mode"><div className="eyebrow">SPACED REPETITION</div><h1>Review earlier concepts</h1><p>Practice only lessons you have studied. Correct answers increase the interval (1, 3, 7, 14, 30 days); a miss returns tomorrow. Your schedule is saved in this browser.</p><div className="lesson-context"><b>{remaining.length} questions due</b>{future&&<p>Next scheduled review: {new Date(future.due).toLocaleDateString()}</p>}</div>{q?<><p className="subtle">Question {index+1} / {queue.length} · {lessonMeta[Number(q.id.split('-')[0])].concept}</p><QuestionCard key={q.id} q={q} answer={answers[q.id]} onAnswer={option=>{setAnswers(a=>({...a,[q.id]:option}));onAttempt(q,option===q.correct)}}/>{answers[q.id]!==undefined&&<div className="actions"><button className="primary" onClick={()=>setIndex(i=>i+1)}>Next question</button><button onClick={()=>open(Number(q.id.split('-')[0]))}>Revisit concept</button></div>}</>:<div className="module-recap"><h2>{queue.length?'Session complete':learned.length?'You are caught up':'Start learning first'}</h2><p>{queue.length?'Correct answers and missed questions are scheduled for future review.':learned.length?'Check again when questions become due.':'Complete a lesson checkpoint to unlock its review questions.'}</p>{remaining.length>0&&<button onClick={()=>{setQueue(remaining.slice(0,8));setIndex(0);setAnswers({})}}>Review more due questions</button>}</div>}</section>
}
