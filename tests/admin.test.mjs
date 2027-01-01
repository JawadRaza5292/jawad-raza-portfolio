import test from 'node:test';
import assert from 'node:assert/strict';
import {handle} from '../api/admin.mjs';
const env={ADMIN_EMAIL:'owner@example.com',ADMIN_PASSWORD:'test-only-long-unique-password',ADMIN_SESSION_SECRET:'temporary-secret-for-local-tests-only-32bytes',VERCEL_ANALYTICS_TOKEN:'test-token',VERCEL_ANALYTICS_PROJECT:'test-project'};
const base='https://example.com/admin', now=Date.UTC(2027,0,1,12);
let calls=0;
const fetcher=async (url,options)=>{
 calls++;
 assert.equal(new URL(url).hostname,'api.vercel.com');
 assert.equal(options.headers.Authorization,'Bearer test-token');
 const by=new URL(url).searchParams.get('by');
 const key=by==='day'?'timestamp':by;
 const val=by==='environment'?'production':by==='day'?'2027-01-01T00:00:00Z':'Test segment';
 return Response.json({data:[{[key]:val,pageviews:9,visitors:6}]});
};
const get=(cookie='',settings=env)=>handle(new Request(base,{headers:{cookie}}),{env:settings,fetcher,now});
const post=async(fields,origin='https://example.com',withCsrf=true,requestUrl=base)=>{
 const res=await get();const csrfCookie=res.headers.get('set-cookie')?.split(';')[0];const html=await res.text();const csrf=html.match(/name="csrf" type="hidden" value="([^"]+)"/)?.[1];
 return handle(new Request(requestUrl,{method:'POST',headers:{...(origin?{origin}:{}),'sec-fetch-site':origin==='https://evil.invalid'?'cross-site':'same-origin','content-type':'application/x-www-form-urlencoded',...(withCsrf?{cookie:csrfCookie}:{})},body:new URLSearchParams({...fields,...(withCsrf?{csrf}:{})})}),{env,fetcher,now});
};
test('fail closed when missing configuration and never fetch analytics',async()=>{calls=0;const r=await get('',{});assert.equal(r.status,503);assert.match(await r.text(),/not configured/);assert.equal(calls,0)});
test('unauthenticated and forged cookies cannot access reports',async()=>{calls=0;for(const c of ['', '__Host-portfolio_admin=1799000000.fake.fake']){const r=await get(c);assert.equal(r.status,200);assert.match(await r.text(),/Unlock dashboard/);assert.equal(r.headers.get('cache-control'),'private, no-store, max-age=0')}assert.equal(calls,0)});
test('reject cross-origin form and wrong credentials',async()=>{assert.equal((await post({action:'login',email:'wrong',password:'wrong'},'https://evil.invalid')).status,403);assert.equal((await post({action:'login',email:'wrong',password:'wrong'})).status,401)});
test('valid owner login, private reports, and logout invalidate browser session',async()=>{const r=await post({action:'login',email:'owner@example.com',password:env.ADMIN_PASSWORD});assert.equal(r.status,303);const cookie=r.headers.get('set-cookie');for(const attr of ['Secure','HttpOnly','SameSite=Strict','Max-Age=14400'])assert.ok(cookie.includes(attr));calls=0;const result=await get(cookie.split(';')[0]);assert.equal(result.status,200);const html=await result.text();assert.match(html,/Audience overview/);assert.match(html,/Analytics connected/);assert.match(html,/Test segment/);assert.doesNotMatch(html,/test-token|test-only-long/);assert.equal(calls,8);const expired=await handle(new Request(base,{headers:{cookie:cookie.split(';')[0]}}),{env,fetcher,now:now+5*3600000});assert.match(await expired.text(),/Unlock dashboard/);const out=await post({action:'logout'});assert.equal(out.status,303);assert.match(out.headers.get('set-cookie'),/Max-Age=0/)});
test('missing API credentials never substitute example traffic',async()=>{const r=await post({action:'login',email:'owner@example.com',password:env.ADMIN_PASSWORD});calls=0;const result=await get(r.headers.get('set-cookie').split(';')[0],{...env,VERCEL_ANALYTICS_TOKEN:''});assert.match(await result.text(),/No statistics are fabricated/);assert.equal(calls,0)});
test('login password field is hidden initially with accessible non-submitting reveal control',async()=>{const r=await get();const html=await r.text();assert.match(html,/id="owner-password" name="password" type="password"/);assert.match(html,/type="button" class="password-toggle" aria-controls="owner-password" aria-pressed="false" hidden>Show/);assert.match(html,/script src="\/admin-login.js" defer/);assert.match(r.headers.get('content-security-policy'),/script-src 'self'/)});

test('same-site sign-in survives serverless URL rewriting and absent Origin; missing CSRF is rejected',async()=>{
 const good={action:'login',email:'owner@example.com',password:env.ADMIN_PASSWORD};
 assert.equal((await post(good,'https://example.com',true,'https://internal.example.invalid/api/admin')).status,303);
 assert.equal((await post(good,'',true)).status,303);
 assert.equal((await post(good,'',false)).status,403);
});
test('UTC reporting windows support inclusive dates and cap to Hobby retention',async()=>{
 const {selectRange}=await import('../api/admin.mjs');
 const exact=selectRange(new URL(base+'?from=2026-12-29&to=2026-12-30'),now);
 assert.equal(exact.since,'2026-12-29T00:00:00.000Z');assert.equal(exact.until,'2026-12-30T23:59:59.999Z');
 const today=selectRange(new URL(base+'?days=1'),now);assert.equal(today.from,'2027-01-01');assert.equal(today.until,'2027-01-01T12:00:00.000Z');
 assert.match(selectRange(new URL(base+'?from=2026-10-01&to=2027-01-01'),now).error,/last 30/);
 assert.ok(selectRange(new URL(base+'?from=2026-12-31&to=2026-12-30'),now).error);
});
test('report download remains behind owner login and preserves exact inclusive selected dates',async()=>{
 const url=base+'?from=2026-12-29&to=2026-12-30&download=csv';
 const denied=await handle(new Request(url),{env,fetcher,now});assert.match(denied.headers.get('content-type'),/text\/html/);assert.doesNotMatch(await denied.text(),/Report,Start/);
 const login=await post({action:'login',email:'owner@example.com',password:env.ADMIN_PASSWORD});
 const cookie=login.headers.get('set-cookie').split(';')[0];
 const observed=[];const customFetch=async (url,options)=>{observed.push(new URL(url).searchParams);return fetcher(url,options)};
 const result=await handle(new Request(url,{headers:{cookie}}),{env,fetcher:customFetch,now});
 assert.match(result.headers.get('content-type'),/text\/csv/);assert.match(result.headers.get('content-disposition'),/2026-12-29-to-2026-12-30\.csv/);
 assert.match(await result.text(),/2026-12-29.*2026-12-30/);
 for(const p of observed){assert.equal(p.get('since'),'2026-12-29T00:00:00.000Z');assert.equal(p.get('until'),'2026-12-30T23:59:59.999Z')}
});
