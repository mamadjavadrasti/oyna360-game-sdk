const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { companionPresence } = require('../dist/server');

test('only the server SDK publishes scoped companion slots', async t => {
  const key='test-only-'.repeat(4);
  const seen=[];
  const server=createServer(async (req,res)=>{
    let body='';
    for await(const chunk of req) body+=chunk;
    const {slots}=JSON.parse(body);
    seen.push([req.method,req.url,req.headers.authorization,slots]);
    if(slots.includes(3)) res.writeHead(401);
    res.end(JSON.stringify({accounts:slots.map(slot=>({
      slot,userId:'system-'+slot,kind:slot===2?'REGISTERED':'COMPANION',displayName:'سارا'
    }))}));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const apiBase='http://127.0.0.1:'+server.address().port+'/api';
  const sync=companionPresence({apiBase,slug:'birahe',key});
  assert.equal((await sync([1]))[0].displayName,'سارا');
  assert.deepEqual(seen[0],['PUT','/api/presence/birahe/companions','Bearer '+key,[1]]);
  assert.deepEqual(await sync([]),[]);
  await assert.rejects(sync([2]),/Invalid companion roster/);
  await assert.rejects(sync([3]),/401/);
  assert.throws(()=>companionPresence({apiBase:'http://example.org/api',slug:'birahe',key}));
  assert.equal(require('../dist').companionPresence,undefined);
});
