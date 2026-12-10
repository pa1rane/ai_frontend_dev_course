import {readFileSync} from 'node:fs';
import {seed,search,legacySearch,metrics} from './core.mjs';
const cases=JSON.parse(readFileSync(new URL('./fixtures/questions.json',import.meta.url),'utf8'));
for(const [name,fn] of [['legacy',legacySearch],['conservative',search]]){
  let passed=0; console.log('\n'+name);
  for(const c of cases){const got=fn(seed,c.question,'demo').map(p=>p.id);const expected=c.expected;const pass=expected.length?expected.every(x=>got.includes(x)):got.length===0;passed+=+pass;console.log(pass?'PASS':'FAIL',c.question,'expected',expected,'actual',got,metrics(expected,got))}
  console.log(passed+'/'+cases.length,'cases passed');
}
