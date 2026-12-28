import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { test } from 'node:test';

for (const [service, field, values] of [
  ['healthcare','modules',['Appointments','Records','Billing']],
  ['logistics','fleet',['Routes','Dispatch','Inventory']],
]) {
  test(service+' public service entrypoints and deployment configuration', async () => {
    const root = new URL('../apps/'+service+'/',import.meta.url);
    const config = JSON.parse(readFileSync(new URL('vercel.json',root), 'utf8'));
    assert.equal(config.framework,null);
    assert.equal(config.outputDirectory,'public');
    const health = (await import(new URL('api/health.mjs',root))).default;
    const metadata = (await import(new URL('api/service.mjs',root))).default;
    const page = readFileSync(new URL('public/index.html',root), 'utf8');
    assert.match(page,/Public service preview/);
    assert.match(page,new RegExp('Hauzral '+service,'i'));
    assert.ok(page.includes('/api/'+service+'/health'));
    for (const name of values) assert.ok(page.includes(name));
    const handlers = {'/api/health':health,'/api/service':metadata};
    const server = createServer((req,res) => {
      const path = new URL(req.url,'http://localhost').pathname;
      const route = config.rewrites.find(({source}) => source === path)?.destination || path;
      if (path === '/') {
        res.statusCode=200; res.setHeader('Content-Type','text/html'); return res.end(page);
      }
      if (handlers[route]) return handlers[route](req,res);
      res.statusCode=404; return res.end('Not found');
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin = 'http://127.0.0.1:'+server.address().port;
    try {
      assert.equal((await fetch(origin)).status,200);
      const check = await fetch(origin+'/api/'+service+'/health');
      assert.equal(check.status,200); assert.deepEqual(await check.json(),{status:'ok',service,mode:'public-preview'});
      const response = await fetch(origin+'/api/'+service,{headers:{'x-user-id':'spoofed-admin','x-user-roles':'admin','x-request-id':'ignored','Authorization':'Bearer placeholder'}});
      assert.equal(response.status,200);
      assert.equal(response.headers.get('cache-control'),'no-store');
      const body = await response.json();
      assert.deepEqual(body,{service,mode:'public-preview',[field]:values,dataConnected:false});
      assert.equal((await fetch(origin+'/api/'+service,{method:'POST'})).status,405);
      assert.equal((await fetch(origin+'/api/'+service+'/health',{method:'DELETE'})).status,405);
      const head = await fetch(origin+'/api/'+service+'/health',{method:'HEAD'});
      assert.equal(head.status,200); assert.equal(await head.text(),'');
      assert.equal((await fetch(origin+'/api/'+service+'/records')).status,404);
    } finally {
      await new Promise(resolve=>server.close(resolve));
    }
  });
}
