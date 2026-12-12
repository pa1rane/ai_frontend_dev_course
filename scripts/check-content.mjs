import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const loadTs=path=>{
  const src=fs.readFileSync(new URL(path,import.meta.url),'utf8');
  const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  const exp={};new Function('require','exports',js)(createRequire(new URL(path,import.meta.url)),exp);return exp;
};
const readJson=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const chapters=readJson('../src/chapters.json');
const tutorials=readJson('../src/tutorials.json');
const {LessonBlock,InlineText}=loadTs('../src/LessonProse.tsx');
const {stories}=loadTs('../src/stories.ts');
const {experiments}=loadTs('../src/experiments.ts');
const {projects}=loadTs('../src/projects.ts');
assert.equal(chapters.length,33);
assert.equal(Object.keys(tutorials).length,33);
assert.equal(stories.length,33);
assert.equal(experiments.length,33);
assert.equal(Object.keys(projects).length,5);
let diagramCount=0;
function validateNode(node, edgeRequired){
  assert.ok(typeof node.label==='string'&&node.label.trim());
  if(edgeRequired)assert.ok(typeof node.relation==='string'&&node.relation.trim(),'Missing relationship label');
  else assert.ok(!node.relation,'Root should not imply an incoming relationship');
  if(node.children){assert.ok(node.children.length>0);node.children.forEach(child=>validateNode(child,true));}
}
for(const ch of chapters){
  const id=ch.id;
  const t=tutorials[id];
  assert.ok(t.sections.length>=4);
  const blocks=t.sections.flatMap(s=>s.blocks);
  const diagrams=blocks.filter(b=>b.type==='diagram');
  assert.ok(diagrams.length>=1,`No in-context relationship diagram in chapter ${id}`);
  diagramCount+=diagrams.length;
  for(const b of diagrams){
    assert.ok(b.title&&b.note&&['tree','flow'].includes(b.kind)&&b.nodes.length);
    b.nodes.forEach((n,i)=>{
      validateNode(n,b.kind==='flow'&&i>0);
      if(b.kind==='flow')assert.ok(!n.children,'Flow stages must be linear');
    });
    if(b.kind==='tree')assert.ok(b.nodes.some(node=>node.children?.length),'Tree must have branches');
  }
  assert.ok(blocks.some(b=>b.type==='ol'||b.type==='ul'),`No list in chapter ${id}`);
  assert.equal(blocks.filter(b=>b.type==='callout').length,1);
  const html=renderToStaticMarkup(React.createElement(React.Fragment,null,...blocks.map((block,i)=>React.createElement(LessonBlock,{block,key:i}))));
  assert.ok(html.includes('relationship-diagram'));
  assert.match(html,/<strong>/,`Missing emphasis in chapter ${id}`);
  assert.match(html,/<(?:ol|ul) class="lesson-list/);
  assert.match(html,/<aside class="lesson-callout/);
  assert.doesNotMatch(html,/\*\*|`/,`Unrendered markup in chapter ${id}`);
  assert.ok(new Function(experiments[id-1][2])()!==undefined);
  assert.equal(stories[id-1].length,3);
}
assert.equal(renderToStaticMarkup(React.createElement(InlineText,{text:'**Term:** *example* `value` <script>x</script>'})), '<strong>Term:</strong> <em>example</em> <code>value</code> &lt;script&gt;x&lt;/script&gt;');
assert.ok(diagramCount>=37);
console.log(`${diagramCount} labeled relationship diagrams across all 33 chapters verified.`);
console.log('33 chapters, structured lesson blocks, safe inline rendering, interactive experiments, and 5 projects verified.');
const path=readJson('../src/learning-path.json');
const {ConceptLab,customLabIds,compareRetrieval,temperatureDistribution,sampleTokenIndex}=loadTs('../src/ConceptLabs.tsx');
assert.equal(Object.keys(path).length,33);
for(const ch of chapters){
 const g=path[ch.id];
 for(const k of ['objective','expected','debug'])assert.ok(g[k],`Missing ${k} in chapter ${ch.id}`);
 assert.ok(g.steps.length>=3);
 assert.ok(Object.values(g.time).every(n=>Number.isInteger(n)&&n>0));
 if(customLabIds.includes(ch.id))assert.ok(renderToStaticMarkup(React.createElement(ConceptLab,{id:ch.id})).includes('concept-lab'));
}
const base=[.6,.3,.1];
assert.deepEqual(temperatureDistribution(base,0),[1,0,0]);
assert.deepEqual(temperatureDistribution(base,1),base);
assert.ok(temperatureDistribution(base,.5)[0]>.78);
const warm=temperatureDistribution(base,1.5);
assert.deepEqual(warm.map(p=>(p*100).toFixed(1)),['51.7','32.6','15.7']);
for(const t of [0,.1,.5,1,1.5,2]){
 const p=temperatureDistribution(base,t);
 assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-1)<1e-9);
}
assert.equal(sampleTokenIndex([1,0,0],.9999),0);
assert.equal(sampleTokenIndex([0,1,0],0),1);
assert.equal(sampleTokenIndex(base,.65),1);
assert.equal(sampleTokenIndex(base,.95),2);
const temperatureHtml=renderToStaticMarkup(React.createElement(ConceptLab,{id:1}));
for(const term of ['Original model prediction','Your request setting','Adjusted chances','Sample 10 times','60.0%','30.0%','10.0%']) assert.ok(temperatureHtml.includes(term));
console.log('Temperature distribution and sampling verified.');
console.log('33 guided builds, timing plans and knowledge checkpoints; all new lab components render.');
for (const [i,experiment] of experiments.entries()) {
 assert.ok(experiment[2].split('\n').every(line=>line.length<=110),`Chapter ${i+1} has overly long experiment lines`);
}
assert.ok(chapters.every(c=>!('minutes' in c)), 'Timing must have only one source');
assert.ok(tutorials['1'].sections.flatMap(s=>s.blocks).some(b=>b.text?.includes('**hallucination**')));
assert.ok(!/transformer|attention|parameters/.test(JSON.stringify(tutorials['1'])));
console.log('Beginner vocabulary, single timing source and readable playground line lengths verified.');

const manifest=readJson('../src/curriculum.json');
const ordered=manifest.modules.flatMap(m=>m.ids);
assert.equal(ordered.length,33);assert.equal(new Set(ordered).size,33);
assert.deepEqual(ordered.slice(9,20),[10,19,20,11,12,13,14,15,17,16,18]);
for(const [i,id] of ordered.entries()){
 const meta=manifest.lessons[id];
 assert.ok(meta.concept&&meta.connection&&meta.why&&meta.memory&&meta.bridge);
 assert.ok(meta.visual.length>=3);
 assert.ok(meta.requires.every(dep=>ordered.indexOf(dep)>=0&&ordered.indexOf(dep)<i),`Invalid prerequisite for ${id}`);
 if(i<29)assert.ok(meta.requires.every(dep=>ordered.indexOf(dep)<29));
}
assert.ok(manifest.modules.every(m=>m.recap&&m.challenge));
const bank=readJson('../src/questions.json');
let questionIds=new Set(),positions=[0,0,0];
for(const id of ordered){
 const questions=bank[id];
 assert.ok(questions.length>=3&&questions.length<=5);
 for(const q of questions){
  assert.ok(!questionIds.has(q.id)&&q.id.startsWith(id+'-'));questionIds.add(q.id);
  assert.ok(q.question&&q.options.length===3);
  assert.equal(new Set(q.options.map(o=>o.id)).size,3);
  assert.ok(q.options.every(o=>o.text&&o.reason));
  assert.equal(new Set(q.options.map(o=>o.reason)).size,3);
  const correct=q.options.findIndex(o=>o.id===q.correct);assert.ok(correct>=0);positions[correct]++;
 }
}
assert.equal(questionIds.size,132);
assert.ok(positions.every(n=>n>=40&&n<=48),JSON.stringify(positions));
const {schedule,dueQuestions,sanitizeReview}=loadTs('../src/review.ts');
const now=1000000,day=86400000;
let record=schedule(undefined,true,now);
assert.equal(record.due,now+day);
record=schedule(record,true,record.due);
assert.equal(record.level,1);assert.equal(record.due,now+4*day);
assert.equal(schedule(record,false,now).level,0);
assert.equal(schedule(record,false,now).due,now+day);
assert.equal(dueQuestions({},[1],now).length,4);
assert.equal(dueQuestions({'1-1':record},[1],now).length,3);
assert.equal(dueQuestions({},[],now).length,0);
assert.deepEqual(sanitizeReview({'bad':record,'1-1':{...record,level:99}}),{});
assert.deepEqual(sanitizeReview({'1-1':record}),{'1-1':record});
console.log('33 ordered prerequisite nodes, 8 module recaps, 132 option-explained MCQs, balanced answers and review scheduling verified.');
