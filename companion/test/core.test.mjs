import test from 'node:test';import assert from 'node:assert/strict';
import {seed,chunk,cosine,search,card,getOrder,citations,answerMock,research,metrics} from '../core.mjs';
test('chunk overlap',()=>assert.deepEqual(chunk('a b c d e',3,1),['a b c','c d e']));
test('invalid overlap',()=>assert.throws(()=>chunk('a b',2,2)));
test('cosine',()=>{assert.equal(cosine([1,0],[2,0]),1);assert.equal(cosine([0,0],[1,0]),null)});
test('known retrieval',()=>assert.equal(search(seed,'refund payments','demo')[0].id,'P2'));
test('no unauthorized rows',()=>assert.equal(search(seed,'payroll','demo').length,0));
test('unsupported abstains',()=>assert.equal(answerMock(search(seed,'unicorn','demo')).abstained,true));
test('bad schema rejected',()=>assert.equal(card({type:'metric',label:'Count',value:'12'}),null));
test('unknown card rejected',()=>assert.equal(card({type:'html',html:'<script>'}),null));
test('order scope enforced',()=>{assert.equal(getOrder('ORD-101','demo').status,'Processing');assert.throws(()=>getOrder('ORD-999','demo'));assert.throws(()=>getOrder('ORD-101','other'))});
test('unknown citation rejected',()=>assert.equal(citations({citations:['P4'],abstained:false},search(seed,'refund','demo')),false));
test('budget enforced',()=>assert.equal(research(seed,'refund','demo',1).stop,'budget exhausted'));
test('research citation',()=>assert.deepEqual(research(seed,'refunds','demo',3).answer.citations,['P2']));
test('retrieval metrics',()=>assert.deepEqual(metrics(['P1','P3'],['P1','P2']),{precision:.5,recall:.5}));

test('conservative retrieval abstains on unsupported natural questions',()=>{
  for(const q of ['What is the office address?','How many sick leave days do I get?','How many holidays can I take?'])assert.equal(search(seed,q,'demo').length,0);
});
test('citations and abstention cannot contradict each other',()=>{
  assert.equal(citations({abstained:true,citations:['P1']},seed),false);
});
