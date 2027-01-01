'use strict';
const auto=document.getElementById('live-refresh'),printButton=document.getElementById('print-report'),rangeForm=document.querySelector('.range-form');
if(printButton){printButton.hidden=false;printButton.addEventListener('click',()=>window.print())}
if(auto){
 const key='portfolio-admin-live-refresh';let timer=null,editing=false;
 try{const saved=sessionStorage.getItem(key);if(saved!==null)auto.checked=saved==='on'}catch{}
 function schedule(){if(timer)clearTimeout(timer);timer=null;if(auto.checked&&!document.hidden&&!editing)timer=setTimeout(()=>{if(!document.hidden&&auto.checked&&!editing)location.reload()},60000)}
 auto.addEventListener('change',()=>{try{sessionStorage.setItem(key,auto.checked?'on':'off')}catch{}schedule()});
 rangeForm?.addEventListener('input',()=>{editing=true;schedule()});
 document.addEventListener('visibilitychange',schedule);schedule();
}
