import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/index.js';
import { buildWhatsAppUrl } from '../src/lib/enquiry.js';
let server, base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(r => server.close(r)); });

test('legacy client, project, auth, contact and admin APIs fail closed before accessing data', async () => {
  const cases = [ ['GET','/api/clients/person%40example.test/projects'], ['GET','/api/clients/person%40example.test/verify'], ['POST','/api/clients/signup'], ['POST','/api/projects'], ['GET','/api/admin/projects'], ['PATCH','/api/admin/projects/1'], ['DELETE','/api/admin/projects/1'], ['POST','/api/contact'], ['GET','/api/contact'], ['GET','/api/auth/google'], ['GET','/api/auth/google/callback?code=synthetic'] ];
  for (const [method,path] of cases) {
    const response = await fetch(base+path,{method,headers:{'x-admin-api-key':'not-a-credential','authorization':'Bearer synthetic'},redirect:'manual'});
    assert.equal(response.status,410,`${method} ${path}`);
    assert.equal(response.headers.get('cache-control'),'no-store');
    assert.match((await response.json()).error,/Legacy API retired/);
  }
});
test('unknown API is JSON 404 rather than SPA or database detail', async ()=>{
  const response = await fetch(base+'/api/unknown');
  assert.equal(response.status,404); assert.deepEqual(await response.json(),{error:'Not found'});
});
test('health exposes no database details and has security headers', async ()=>{
  const r = await fetch(base+'/api/health'); assert.equal(r.status,200);
  assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('x-frame-options'),'DENY');assert.equal(r.headers.get('x-powered-by'),null);
  assert.deepEqual(await r.json(),{status:'ok',service:'hauzral-technologies',api:'public-v2'});
});
test('FAQ is bounded and does not call a paid provider', async ()=>{
  const r = await fetch(base+'/api/ai/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:'How much does it cost?'})});assert.equal(r.status,200);const b=await r.json();assert.equal(b.mode,'faq');assert.match(b.response,/HAUZRAL20/);
  const denied=await fetch(base+'/api/ai/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:'x'.repeat(501)})});assert.equal(denied.status,400);
});
test('invalid and oversized JSON is safely rejected',async()=>{
  const bad=await fetch(base+'/api/ai/chat',{method:'POST',headers:{'content-type':'application/json'},body:'{bad'});assert.equal(bad.status,400);assert.deepEqual(await bad.json(),{error:'Invalid request'});
  const large=await fetch(base+'/api/ai/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:'x'.repeat(9000)})});assert.equal(large.status,413);
});
test('WhatsApp drafts target Hauzral, not a recipient supplied by a visitor',()=>{
  const u=new URL(buildWhatsAppUrl('Test quote HAUZRAL20'));assert.equal(u.origin,'https://wa.me');assert.equal(u.pathname,'/254716606232');assert.equal(u.searchParams.get('text'),'Test quote HAUZRAL20');
});
