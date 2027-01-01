const menu=document.querySelector("#menu"), nav=document.querySelector("#nav-links"), theme=document.querySelector("#theme");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open)});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
function applyTheme(value){document.documentElement.dataset.theme=value;theme.textContent=value==="dark"?"☀":"☾";theme.setAttribute("aria-label",value==="dark"?"Switch to light theme":"Switch to dark theme");}
try{applyTheme(localStorage.getItem("portfolio-theme-v2")==="dark"?"dark":"light")}catch{applyTheme("light")}
theme.addEventListener("click",()=>{let value=document.documentElement.dataset.theme==="dark"?"light":"dark";applyTheme(value);try{localStorage.setItem("portfolio-theme-v2",value)}catch{}});
let sequence=0;
const projectCards=[...document.querySelectorAll(".project")],buttons=[...document.querySelectorAll("[data-filter]")];
function filterLocal(category,ids=null){projectCards.forEach(card=>card.hidden=ids? !ids.includes(card.querySelector("h3").textContent) : category!=="all"&&card.dataset.type!==category)}
buttons.forEach(button=>button.addEventListener("click",async()=>{const category=button.dataset.filter;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));filterLocal(category);const token=++sequence;try{const response=await fetch("/api/projects?category="+encodeURIComponent(category));if(!response.ok)throw Error("API unavailable");const data=await response.json();if(token===sequence&&Array.isArray(data.projects))filterLocal(category,data.projects.map(p=>p.name))}catch{/* static fallback remains available */}}));

// Accessible, opt-in motion: content remains readable without JavaScript.
const motionButton=document.querySelector("#motion-toggle");
const prefersReduced=window.matchMedia("(prefers-reduced-motion: reduce)");
const root=document.documentElement;
function setMotion(paused){root.classList.toggle("motion-paused",paused);motionButton.textContent=paused?"Resume motion":"Pause motion";motionButton.setAttribute("aria-pressed",String(paused));if(paused)document.querySelectorAll(".reveal").forEach(el=>el.classList.add("revealed"));}
let paused=prefersReduced.matches;
try{paused=paused||localStorage.getItem("portfolio-motion")==="paused"}catch{}
setMotion(paused);
motionButton.addEventListener("click",()=>{setMotion(!root.classList.contains("motion-paused"));try{localStorage.setItem("portfolio-motion", root.classList.contains("motion-paused")?"paused":"active")}catch{}});
if(!paused&&"IntersectionObserver" in window){
 const sections=[...document.querySelectorAll(".section-heading, .project, .timeline, .skill-card, .cloud, .credential, .contact-box, .proof>div")];
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("revealed");observer.unobserve(entry.target)}}),{threshold:0.10,rootMargin:"0px 0px -20px 0px"});
 sections.forEach((el,i)=>{el.classList.add("reveal");el.style.setProperty("--stagger",String((i%3)*65)+"ms");observer.observe(el)});
}
const scrollIndicator=document.createElement("div");scrollIndicator.className="scroll-progress";scrollIndicator.setAttribute("aria-hidden","true");document.body.prepend(scrollIndicator);
let ticking=false;function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;scrollIndicator.style.transform="scaleX("+Math.max(0,Math.min(1,max>0?scrollY/max:0))+")";ticking=false;}
window.addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(updateProgress)}},{passive:true});updateProgress();

const privacyBanner=document.querySelector("#privacy-banner"), privacyButton=document.querySelector("#privacy-settings"), allowButton=document.querySelector("#analytics-allow"), denyButton=document.querySelector("#analytics-deny");
const consentKey="portfolio-analytics-consent-v1";
let analyticsConsent=null, analyticsLoaded=false;
try{analyticsConsent=localStorage.getItem(consentKey)}catch{}
const userOptOut=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==="1";
function loadAnalytics(){
 if(analyticsLoaded||analyticsConsent!=="allow"||userOptOut())return;
 analyticsLoaded=true;
 window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
 window.va("beforeSend",event=>{if(analyticsConsent!=="allow"||userOptOut())return null;try{const url=new URL(event.url,location.origin);if(url.origin!==location.origin||url.pathname.startsWith("/admin"))return null;url.search="";url.hash="";return {...event,url:url.toString()}}catch{return null}});
 const script=document.createElement("script");script.src="/_vercel/insights/script.js";script.defer=true;script.id="portfolio-analytics-script";document.head.append(script);
}
function setConsent(choice){analyticsConsent=choice;try{localStorage.setItem(consentKey,choice)}catch{}privacyBanner.hidden=true;if(choice==="allow")loadAnalytics()}
if(userOptOut()){analyticsConsent="deny";privacyBanner.hidden=true}
else if(analyticsConsent==="allow")loadAnalytics();
else if(analyticsConsent!=="deny")privacyBanner.hidden=false;
privacyButton.addEventListener("click",()=>{privacyBanner.hidden=!privacyBanner.hidden;if(!privacyBanner.hidden){if(userOptOut()){allowButton.disabled=true;allowButton.textContent="Browser opted out"}else allowButton.disabled=false;denyButton.focus()}});
allowButton.addEventListener("click",()=>{if(!userOptOut())setConsent("allow")});denyButton.addEventListener("click",()=>setConsent("deny"));
