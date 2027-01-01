import { createHash, createHmac, timingSafeEqual, randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
const derive=promisify(scrypt);
const cookieName='__Host-portfolio_admin';
const csrfCookieName='__Host-portfolio_csrf';
const csrfTtl=30*60;
const ttl=4*60*60;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeNum=n=>Number.isFinite(Number(n))&&Number(n)>=0?Math.round(Number(n)):0;
const fmt=n=>new Intl.NumberFormat('en-US').format(safeNum(n));
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'};
const configured=env=>typeof env.ADMIN_EMAIL==='string'&&env.ADMIN_EMAIL.includes('@')&&typeof env.ADMIN_PASSWORD==='string'&&env.ADMIN_PASSWORD.length>=16&&typeof env.ADMIN_SESSION_SECRET==='string'&&env.ADMIN_SESSION_SECRET.length>=32;
const eq=(a,b)=>timingSafeEqual(createHash('sha256').update(String(a)).digest(),createHash('sha256').update(String(b)).digest());
function signature(value,env){return createHmac('sha256',env.ADMIN_SESSION_SECRET).update(value).digest('base64url')}
function token(env,now){const value=(Math.floor(now/1000)+ttl)+'.'+randomBytes(24).toString('base64url');return value+'.'+signature(value,env)}
function authenticated(req,env,now){
 if(!configured(env))return false;
 const value=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 if(!value||value.length>200)return false;
 const parts=value.split('.'); if(parts.length!==3||!/^\d{10}$/.test(parts[0])||!/^[-_\w]{32}$/.test(parts[1]))return false;
 const expiry=Number(parts[0]),current=Math.floor(now/1000);
 return expiry>current&&expiry<=current+ttl&&eq(parts[2],signature(parts.slice(0,2).join('.'),env));
}
function csrfCookie(token){return csrfCookieName+'='+token+'; Path=/; Max-Age='+csrfTtl+'; Secure; HttpOnly; SameSite=Strict'}
function csrfValue(req,env,now){
 const value=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(csrfCookieName+'='))?.slice(csrfCookieName.length+1);
 if(!value||value.length>200)return null;
 const parts=value.split('.');if(parts.length!==3||!/^\d{10}$/.test(parts[0])||!/^[-_\w]{32}$/.test(parts[1]))return null;
 const expiry=Number(parts[0]),current=Math.floor(now/1000);
 return expiry>current&&expiry<=current+csrfTtl&&eq(parts[2],signature('csrf:'+parts.slice(0,2).join('.'),env))?value:null;
}
function newCsrf(env,now){const plain=(Math.floor(now/1000)+csrfTtl)+'.'+randomBytes(24).toString('base64url');return plain+'.'+signature('csrf:'+plain,env)}
const hiddenCsrf=csrf=>'<input name="csrf" type="hidden" value="'+esc(csrf)+'">';
const page=(title,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+'</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/admin.css"><script src="/admin-login.js" defer></script><script src="/admin-report.js" defer></script></head><body>'+body+'</body></html>';
const response=(body,status=200,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
const redirect=(setCookie)=>response(null,303,{Location:'/admin','Set-Cookie':setCookie});
function login(error='',ready=true,csrf=''){
 return page('Owner access | Jawad Raza','<main class="login"><div class="glow"></div><section class="login-card"><span class="badge">PRIVATE · OWNER ONLY</span><div class="mark">JR</div><h1>Portfolio intelligence</h1><p>Sign in to your private analytics workspace.</p>'+(error?'<p class="notice" role="alert">'+esc(error)+'</p>':'')+(ready?'<form method="post" action="/admin"><input type="hidden" name="action" value="login">'+hiddenCsrf(csrf)+'<label>Email<input name="email" type="email" autocomplete="username" required maxlength="254"></label><div class="password-field"><label for="owner-password">Administrator password</label><div class="password-wrap"><input id="owner-password" name="password" type="password" autocomplete="current-password" required maxlength="256"><button type="button" class="password-toggle" aria-controls="owner-password" aria-pressed="false" hidden>Show</button></div></div><button class="primary" type="submit">Unlock dashboard →</button></form>':'<p class="notice">Administrator access is not configured yet. The owner must configure the private settings before login is enabled.</p>')+'<a href="/">← View public portfolio</a><p class="foot">No visitor analytics are exposed before sign-in.</p></section></main>');
}
const dims={country:'Countries',deviceType:'Devices',browserName:'Browsers',osName:'Operating systems',referrerHostname:'Traffic sources',requestPath:'Pages'};
const oneDay=86400000;
const isoDay=n=>new Date(n).toISOString().slice(0,10);
function dayValue(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return NaN;const t=Date.parse(value+'T00:00:00Z');return Number.isFinite(t)&&isoDay(t)===value?t:NaN}
export function selectRange(url,now){
 const params=url.searchParams,today=isoDay(now),endDay=dayValue(today),oldest=endDay-29*oneDay;
 const preset=['1','7','14','30'].includes(params.get('days'))?Number(params.get('days')):30;
 const from=params.get('from'),to=params.get('to');
 let start=endDay-(preset-1)*oneDay,end=endDay,error='';
 if(from!==null||to!==null){
   const a=dayValue(from),b=dayValue(to);
   if(!Number.isFinite(a)||!Number.isFinite(b)||a>b||a<oldest||b>endDay)error='Choose valid dates within the last 30 calendar days.';
   else{start=a;end=b}
 }
 return {from:isoDay(start),to:isoDay(end),since:new Date(start).toISOString(),until:new Date(Math.min(now,end+oneDay-1)).toISOString(),min:isoDay(oldest),max:today,preset:from!==null&&!error?null:preset,error,current:end===endDay};
}
async function report(env,range,fetcher,now){
 if(!env.VERCEL_ANALYTICS_TOKEN)return {configured:false,range,checkedAt:new Date(now).toISOString()};
 const projectId=env.VERCEL_ANALYTICS_PROJECT||'jawad-raza-portfolio';
 const groups=['environment','day',...Object.keys(dims)];
 const results=await Promise.all(groups.map(async by=>{
   const p=new URLSearchParams({projectId,by,since:range.since,until:range.until,limit:by==='day'?'31':'8'});
   if(env.VERCEL_ANALYTICS_TEAM)p.set('slug',env.VERCEL_ANALYTICS_TEAM);
   try {
     const r=await fetcher('https://api.vercel.com/v1/query/web-analytics/visits/aggregate?'+p,{headers:{Authorization:'Bearer '+env.VERCEL_ANALYTICS_TOKEN},cache:'no-store',signal:AbortSignal.timeout(8000)});
     if(!r.ok)return [by,null];const data=(await r.json()).data;
     if(!Array.isArray(data)||data.some(x=>!x||x.pageviews===null||x.visitors===null||!Number.isFinite(Number(x.pageviews))||!Number.isFinite(Number(x.visitors))))return [by,null];
     return [by,data.map(x=>({label:String(by==='day'?x.timestamp??'':x[by]??'Unknown').slice(0,180),pageviews:safeNum(x.pageviews),visitors:safeNum(x.visitors)}))];
   }catch{return [by,null]}
 }));
 return {configured:true,rows:Object.fromEntries(results),range,checkedAt:new Date(now).toISOString()};
}
const metric=(label,value,info)=>'<article class="metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(info)+'</small></article>';
function sortedRows(rows){return [...rows].sort((a,b)=>b.visitors-a.visitors||b.pageviews-a.pageviews)}
function bars(label,rows){
 if(rows===null)return '<section class="card"><h2>'+esc(label)+'</h2><p class="muted">Data temporarily unavailable.</p></section>';
 const ordered=sortedRows(rows),max=Math.max(1,...ordered.map(r=>r.visitors));
 return '<section class="card"><h2>'+esc(label)+'</h2><p class="muted">Reported visitors by category</p>'+(ordered.length?ordered.map(r=>'<div class="barrow"><div><span>'+esc(r.label||'Direct / unknown')+'</span><b>'+fmt(r.visitors)+'</b></div><meter min="0" max="'+max+'" value="'+r.visitors+'">'+fmt(r.visitors)+'</meter><small>'+fmt(r.pageviews)+' page views</small></div>').join(''):'<p class="empty">No consented visits in this period.</p>')+'</section>';
}
function chart(rows,range){
 if(rows===null)return '<p class="muted">Traffic trend unavailable.</p>';
 if(!rows.length)return '<p class="empty">No consented visits in this period.</p>';
 const start=dayValue(range.from),end=dayValue(range.to),map=new Map(rows.map(r=>[r.label.slice(0,10),r]));
 const daily=[];for(let d=start;d<=end;d+=oneDay){const label=isoDay(d);daily.push(map.get(label)||{label,pageviews:0,visitors:0})}
 const w=720,h=300,l=60,r=20,t=20,b=50,max=Math.max(1,...daily.map(x=>Math.max(x.pageviews,x.visitors))), innerW=w-l-r;
 const x=i=>l+(daily.length===1?innerW/2:i*innerW/(daily.length-1)),y=v=>t+(h-t-b)*(1-v/max);
 const grid=[0,.25,.5,.75,1].map(v=>'<line class="chart-grid" x1="'+l+'" y1="'+y(max*v)+'" x2="'+(w-r)+'" y2="'+y(max*v)+'"/><text class="chart-label" x="'+(l-10)+'" y="'+(y(max*v)+4)+'" text-anchor="end">'+fmt(Math.round(max*v))+'</text>').join('');
 const coords=key=>daily.map((v,i)=>x(i)+','+y(v[key])).join(' ');
 const dots=key=>daily.map((v,i)=>'<circle class="plot-dot '+key+'" cx="'+x(i)+'" cy="'+y(v[key])+'" r="3.5"><title>'+esc(v.label.slice(0,10))+' · '+fmt(v[key])+' '+(key==='pageviews'?'page views':'visitors')+'</title></circle>').join('');
 const labels=daily.map((v,i)=>(daily.length<=7||i===0||i===daily.length-1||i%Math.ceil(daily.length/5)===0)?'<text class="chart-label" x="'+x(i)+'" y="'+(h-20)+'" text-anchor="middle">'+esc(v.label.slice(5,10))+'</text>':'').join('');
 return '<div class="legend"><span><i class="swatch views"></i> Page views</span><span><i class="swatch visitor"></i> Visitors</span></div><div class="chart-scroll"><svg class="linechart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Daily page views and visitor trend">'+grid+'<polygon class="chart-area" points="'+x(0)+','+y(0)+' '+coords('pageviews')+' '+x(daily.length-1)+','+y(0)+'"/><polyline class="chart-line views" points="'+coords('pageviews')+'"/><polyline class="chart-line visitor" points="'+coords('visitors')+'"/>'+dots('pageviews')+dots('visitors')+labels+'</svg></div><details class="trend-data"><summary>View daily values</summary><table><thead><tr><th>Date</th><th>Page views</th><th>Visitors</th></tr></thead><tbody>'+daily.map(v=>'<tr><td>'+esc(v.label.slice(0,10))+'</td><td>'+fmt(v.pageviews)+'</td><td>'+fmt(v.visitors)+'</td></tr>').join('')+'</tbody></table></details>';
}
function totalRow(rows){return rows?.find(x=>x.label==='production')??(rows?.length===1?rows[0]:rows?.length===0?{visitors:0,pageviews:0}:null)}
function reportLink(range,extra={}){
 return '/admin?'+new URLSearchParams({from:range.from,to:range.to,...extra}).toString();
}
function csvCell(v){let s=String(v??'');if(/^[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
function csvReport(result){
 const range=result.range,rows=result.rows||{},data=[['Report','Start (UTC)','End (UTC)','Fetched (UTC)','Category','Value','Page views','Visitors','Status']];
 for(const key of ['environment','day',...Object.keys(dims)]){
   const vals=rows[key];const common=['Portfolio analytics',range.from,range.to,result.checkedAt,key==='environment'?'Totals':key==='day'?'Daily trend':dims[key]];
   if(!Array.isArray(vals))data.push([...common,'','','','Unavailable']);
   else if(!vals.length)data.push([...common,'','0','0','No data reported']);
   else for(const v of vals)data.push([...common,key==='day'?v.label.slice(0,10):v.label,v.pageviews,v.visitors,'Reported']);
 }
 return '\uFEFF'+data.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
function dashboard(result,csrf){
 const range=result.range,rows=result.rows||{},total=totalRow(rows.environment);
 const available=!!result.configured&&Object.values(rows).some(v=>Array.isArray(v));
 const status=!result.configured?'Setup needed':available?'Analytics connected':'Analytics unavailable';
 const summary=!result.configured?'<p class="notice">Your private dashboard is ready, but a Vercel Analytics access token is not configured. No statistics are fabricated.</p>':!available?'<p class="notice">Vercel Analytics could not be queried. Check token permissions, scope and plan.</p>':'';
 const top=(k)=>rows[k]?.length?sortedRows(rows[k])[0].label:'—';
 const actions='<section class="controls"><div class="period"><span>Reporting period · UTC</span><div class="presets">'+[['1','Today'],['7','7 days'],['14','14 days'],['30','30 days']].map(([n,label])=>'<a class="'+(range.preset===Number(n)?'selected':'')+'" href="/admin?days='+n+'">'+label+'</a>').join('')+'</div></div><form class="range-form" action="/admin" method="get"><label>Start date<input name="from" type="date" required min="'+range.min+'" max="'+range.max+'" value="'+range.from+'"></label><label>End date<input name="to" type="date" required min="'+range.min+'" max="'+range.max+'" value="'+range.to+'"></label><button type="submit" class="primary">Apply dates</button></form><div class="report-actions"><a class="secondary" href="'+esc(reportLink(range,{download:'csv'}))+'">↓ Download CSV</a><button id="print-report" type="button" class="secondary" hidden>Print / Save PDF</button><a class="secondary" href="'+esc(reportLink(range))+'">↻ Refresh now</a><label class="live-setting"><input id="live-refresh" type="checkbox" '+(range.current?'checked':'')+' data-current="'+(range.current?'true':'false')+'"> Auto-refresh (60s)</label></div><p class="muted fetched">Last server refresh: '+esc(result.checkedAt.replace('T',' ').slice(0,19))+' UTC · Analytics provider may process visits with a delay. Hobby reporting window: 30 days.</p></section>';
 return page('Portfolio analytics | Jawad Raza','<div class="shell"><aside><div class="mark">JR</div><h2>Portfolio<br>Intelligence</h2><p class="muted">Owner workspace</p><nav><a class="active" href="/admin">Overview</a><a href="/">Public portfolio ↗</a><a href="https://vercel.com/e-clearance-app/jawad-raza-portfolio/analytics">Vercel analytics ↗</a></nav><form method="post" action="/admin"><input name="action" type="hidden" value="logout">'+hiddenCsrf(csrf)+'<button class="secondary">Sign out</button></form></aside><main class="workspace"><header><div><span class="badge">PRIVATE REPORTS</span><h1>Audience overview</h1><p class="muted">Anonymous, consent-based portfolio traffic</p></div><div class="status">'+esc(status)+'</div></header>'+actions+(range.error?'<p class="notice">'+esc(range.error)+'</p>':'')+summary+'<h2 class="range-heading">'+esc(range.from)+' – '+esc(range.to)+'</h2><div class="metrics">'+metric('Page views',total?fmt(total.pageviews):'—','Consented recorded views')+metric('Visitors',total?fmt(total.visitors):'—','Reported by Vercel')+metric('Top country',top('country'),'Audience location')+metric('Top device',top('deviceType'),'Device category')+'</div><section class="card trend-card"><h2>Traffic over time</h2><p class="muted">Daily page views and reported visitor counts; do not add daily visitors to infer unique people over the whole period.</p>'+chart(rows.day??null,range)+'</section><div class="grid">'+Object.entries(dims).map(([key,label])=>bars(label,rows[key]??null)).join('')+'</div><footer>Vercel Web Analytics · Aggregated statistics only. No IP addresses, precise locations, device names or individual identities. Public portfolio remains accessible.</footer></main></div>');
}
const attempts=new Map();
function permitted(req,now){const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'local').split(',')[0];const k=createHash('sha256').update(ip).digest('hex');for(const [key,val] of attempts)if(val.until<=now)attempts.delete(key);if(attempts.size>5000)return false;const v=attempts.get(k)||{count:0,until:now+600000};if(v.count>=8)return false;v.count++;attempts.set(k,v);return true}
export async function handle(request,{env=process.env,fetcher=fetch,now=Date.now()}={}){
 const url=new URL(request.url),ready=configured(env);
 if(request.method==='GET'||request.method==='HEAD'){
   if(!ready)return response(request.method==='HEAD'?null:login('',false),503);
   if(request.method==='HEAD')return response(null);
   const csrf=csrfValue(request,env,now)||newCsrf(env,now);
   const extra={'Set-Cookie':csrfCookie(csrf)};
   if(!authenticated(request,env,now))return response(login('',true,csrf),200,extra);
   const range=selectRange(url,now),result=await report(env,range,fetcher,now);
   if(url.searchParams.get('download')==='csv'){
     if(range.error)return response('Choose valid dates within the last 30 days.',400,extra);
     return response(csvReport(result),200,{...extra,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="portfolio-analytics-'+range.from+'-to-'+range.to+'.csv"'});
   }
   return response(dashboard(result,csrf),200,extra);
 }
 if(request.method!=='POST')return response('Method not allowed',405,{Allow:'GET, HEAD, POST'});
 if(!ready)return response(login('',false),503);
 if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return response('Unsupported request',415);
 const body=await request.text();if(body.length>4096)return response('Request too large',413);
 const form=new URLSearchParams(body),action=form.get('action'),csrf=csrfValue(request,env,now);
 // Do not rely on exact request.url origin matching behind a serverless rewrite.
 // The signed, expiring form token must match the Secure, host-only, SameSite cookie.
 if(request.headers.get('sec-fetch-site')==='cross-site'||!csrf||!eq(form.get('csrf')||'',csrf)){
   const fresh=newCsrf(env,now);
   return response(login('Your sign-in form expired. Please try again.',true,fresh),403,{'Set-Cookie':csrfCookie(fresh)});
 }
 if(action==='logout')return redirect(cookieName+'=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict');
 if(action!=='login')return response('Bad request',400);
 if(!permitted(request,now))return response(login('Too many attempts. Try again in 10 minutes.',true,csrf),429,{'Retry-After':'600'});
 const password=form.get('password')||'',email=(form.get('email')||'').trim().toLowerCase();
 if(password.length>256)return response(login('Invalid sign-in credentials.',true,csrf),401);
 const [actual,expected]=await Promise.all([derive(password,env.ADMIN_SESSION_SECRET,32),derive(env.ADMIN_PASSWORD,env.ADMIN_SESSION_SECRET,32)]);
 if(!timingSafeEqual(actual,expected)||!eq(email,env.ADMIN_EMAIL))return response(login('Invalid sign-in credentials.',true,csrf),401);
 return redirect(cookieName+'='+token(env,now)+'; Path=/; Max-Age='+ttl+'; Secure; HttpOnly; SameSite=Strict');
}
export default {fetch:handle};
