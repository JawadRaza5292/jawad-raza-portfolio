import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
test('toggle shows and hides password without changing its value; submission re-masks',async()=>{
 const hooks={}; const form={addEventListener:(name,cb)=>{hooks[name]=cb}};
 const input={type:'password',value:'local-test-only',form};
 const toggle={hidden:true,textContent:'Show',setAttribute:(k,v)=>{toggle[k]=v},addEventListener:(name,cb)=>{hooks[name]=cb}};
 vm.runInNewContext(await readFile(new URL('../public/admin-login.js',import.meta.url),'utf8'),{document:{getElementById:()=>input,querySelector:()=>toggle}});
 assert.equal(toggle.hidden,false);hooks.click();assert.equal(input.type,'text');assert.equal(toggle.textContent,'Hide');assert.equal(toggle['aria-pressed'],'true');assert.equal(input.value,'local-test-only');hooks.click();assert.equal(input.type,'password');hooks.click();hooks.submit();assert.equal(input.type,'password');assert.equal(toggle.textContent,'Show')
});
