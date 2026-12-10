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
  const exp={};new Function('require','exports',js)(require,exp);return exp;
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
for(const ch of chapters){
  const id=ch.id;
  const t=tutorials[id];
  assert.ok(t.sections.length>=4);
  const blocks=t.sections.flatMap(s=>s.blocks);
  assert.ok(blocks.some(b=>b.type==='ol'||b.type==='ul'),`No list in chapter ${id}`);
  assert.equal(blocks.filter(b=>b.type==='callout').length,1);
  const html=renderToStaticMarkup(React.createElement(React.Fragment,null,...blocks.map((block,i)=>React.createElement(LessonBlock,{block,key:i}))));
  assert.match(html,/<strong>/,`Missing emphasis in chapter ${id}`);
  assert.match(html,/<(?:ol|ul) class="lesson-list/);
  assert.match(html,/<aside class="lesson-callout/);
  assert.doesNotMatch(html,/\*\*|`/,`Unrendered markup in chapter ${id}`);
  for(const key of ['checkQuestion','checkAnswer','next']) assert.ok(t[key]);
  assert.ok(new Function(experiments[id-1][2])()!==undefined);
  assert.equal(stories[id-1].length,3);
}
assert.equal(renderToStaticMarkup(React.createElement(InlineText,{text:'**Term:** *example* `value` <script>x</script>'})), '<strong>Term:</strong> <em>example</em> <code>value</code> &lt;script&gt;x&lt;/script&gt;');
console.log('33 chapters, structured lesson blocks, safe inline rendering, interactive experiments, and 5 projects verified.');
const path=readJson('../src/learning-path.json');
const {ConceptLab,customLabIds,compareRetrieval}=loadTs('../src/ConceptLabs.tsx');
assert.equal(Object.keys(path).length,33);
for(const ch of chapters){
 const g=path[ch.id];
 for(const k of ['objective','mechanism','prerequisite','expected','debug'])assert.ok(g[k],`Missing ${k} in chapter ${ch.id}`);
 assert.ok(g.steps.length>=3);
 assert.ok(Object.values(g.time).every(n=>Number.isInteger(n)&&n>0));
 assert.ok(g.assessment.options[g.assessment.correct]);
 if(customLabIds.includes(ch.id))assert.ok(renderToStaticMarkup(React.createElement(ConceptLab,{id:ch.id})).includes('concept-lab'));
}
console.log('33 guided builds, timing plans and knowledge checkpoints; all new lab components render.');
for (const [i,experiment] of experiments.entries()) {
 assert.ok(experiment[2].split('\n').every(line=>line.length<=110),`Chapter ${i+1} has overly long experiment lines`);
}
assert.ok(chapters.every(c=>!('minutes' in c)), 'Timing must have only one source');
assert.ok(tutorials['1'].sections.flatMap(s=>s.blocks).some(b=>b.text?.includes('**hallucination**')));
assert.ok(!/transformer|attention|parameters/.test(path['1'].mechanism));
console.log('Beginner vocabulary, single timing source and readable playground line lengths verified.');
