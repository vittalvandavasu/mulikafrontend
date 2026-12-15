import {readdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [directory,mode]=process.argv.slice(2);
assert.ok(directory && ['production','staging'].includes(mode));
const assets=readdirSync(directory+'/assets').filter(file=>file.endsWith('.js'));
assert.ok(assets.length);
const js=assets.map(name=>readFileSync(directory+'/assets/'+name,'utf8')).join('\n');
for (const marker of ['Mulika Operations Console','Practitioner workspace','Record sample decision'])
  assert.ok(!js.includes(marker),'Internal asset present: '+marker);
for (const marker of ['MULIKA 2.0','Anaya Rao','Mulika demo marketplace'])
  assert.equal(js.includes(marker),mode==='staging',marker);
console.log('PASS: '+mode+' artifact isolation');
