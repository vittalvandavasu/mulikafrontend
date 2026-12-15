import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {searchBundledCorpus} from '../src/services/api';
const base='http://127.0.0.1:4199';
const server=spawn(process.execPath,['dist/server.cjs'],{env:{...process.env,NODE_ENV:'production',PORT:'4199'},stdio:'ignore'});
try {
  for(let tries=0;tries<40;tries++){
    try {if((await fetch(base+'/api/health')).ok)break;} catch {}
    await new Promise(resolve=>setTimeout(resolve,150));
  }
  for(const route of ['/api/user-remedies','/api/user-remedies/test/vote','/api/community','/api/community/test/vote']){
    const response=await fetch(base+route,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
    assert.equal(response.status,403,route);
  }
  assert.ok((await fetch(base+'/api/community')).ok);
  for(const query of ['ginger','sleep','ginger quantum teleportation','quantum teleportation']){
    const response=await fetch(base+'/api/search',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query})});
    assert.equal(response.status,200);
    assert.deepEqual(await response.json(),JSON.parse(JSON.stringify(searchBundledCorpus(query,'ALL','ALL'))));
  }
  console.log('PASS: all four write routes reject anonymous writes; read access and server/static parity verified.');
} finally {server.kill();}
