import React from "react";
import { createRoot } from "react-dom/client";
import { Portfolio } from "./app.jsx";

const root = document.getElementById("root");
const html = document.documentElement;
const snapshot = root.cloneNode(true);
function restorePage(error) {
  console.error(error);
  html.classList.remove("cinema","reveal-on","reading7","tour7");
  html.classList.add("static-view");
  document.body.style.removeProperty("overflow");
  root.replaceWith(snapshot);
}
function Site(){
  React.useLayoutEffect(()=>{
    html.classList.remove("static-view");
    // The static first screen is shorter than the interactive story. Resolve
    // direct links against the final layout, without stealing a user's scroll.
    const fragment=location.hash;
    const nav=performance.getEntriesByType("navigation")[0];
    if(!fragment || (nav && nav.type!=="navigate"))return;
    const target=document.getElementById(fragment.slice(1));
    if(!target)return;
    let cancelled=false;
    const events=["pointerdown","touchstart","wheel","keydown"];
    function stop(){
      cancelled=true;
      for(const name of events)window.removeEventListener(name,stop,true);
    }
    function align(){
      if(!cancelled&&location.hash===fragment)target.scrollIntoView({behavior:"instant",block:"start"});
    }
    for(const name of events)window.addEventListener(name,stop,{capture:true,passive:true});
    align();
    Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(()=>{align();stop()}));
    return stop;
  },[]);
  return <Portfolio />;
}
if(new URLSearchParams(location.search).get("safe")!=="1"){
  const guard=new MutationObserver(()=>{if(!root.firstElementChild){guard.disconnect();restorePage("Empty app root")}});
  guard.observe(root,{childList:true});
  createRoot(root,{onUncaughtError:restorePage}).render(<Site />);
}

// Optional visitor counter: GoatCounter needs no cookies. Turned on by links.goatcounter in content.js.
const gc = window.SITE.links.goatcounter;
if (gc && location.hostname === "enadalruqi.sa") {
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = "https://" + gc + ".goatcounter.com/count";
  document.head.appendChild(s);
}
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 let active;
 document.addEventListener('pointermove',e=>{
  const target=e.target.closest('.btn,.ask,.work a');
  if(active&&active!==target)active.style.translate='';
  active=target;
  if(!target)return;
  const r=target.getBoundingClientRect();
  target.style.translate=Math.max(-6,Math.min(6,(e.clientX-r.left-r.width/2)*.13))+'px '+(e.clientY-r.top-r.height/2)*.19+'px';
 });
}
let preference;
try { preference=localStorage.lite } catch {}
document.documentElement.classList.toggle('lite',preference==='1'||(preference!=='0'&&(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.hardwareConcurrency<=4)));
const finePointer=matchMedia('(pointer:fine)');
const pointer=document.createElement('div');
pointer.className='orb';
function followPointer(e){
 if(e.pointerType==='touch')return;
 pointer.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
 pointer.classList.toggle('on',!!e.target.closest('button,a,input,.volume'));
}
function syncPointer(){
 if(finePointer.matches){
  document.body.append(pointer);
  window.addEventListener('pointermove',followPointer);
 }else{
  window.removeEventListener('pointermove',followPointer);
  pointer.remove();
 }
}
finePointer.addEventListener('change',syncPointer);
syncPointer();

document.addEventListener('click',e=>{
 if(e.target.closest('a[href="#top"]')&&!html.classList.contains('lite')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
 document.querySelector('.brand-mark')?.animate([{scale:1},{scale:.84,rotate:'-8deg'},{scale:1}],{duration:520});
});

if('serviceWorker' in navigator && window.isSecureContext){
 const offline=()=>navigator.serviceWorker.register('/sw.js').catch(()=>{});
 if(document.readyState==='complete')offline();else window.addEventListener('load',offline,{once:true});
}

// Collect performance entries in this tab only, without sending visitor data.
if ('PerformanceObserver' in window) {
 const metrics={layoutShift:0,slowTasks:0};
 for(const type of ['largest-contentful-paint','layout-shift','longtask']){
  if(!PerformanceObserver.supportedEntryTypes?.includes(type))continue;
  new PerformanceObserver(list=>{
   for(const e of list.getEntries()){
    if(type==='largest-contentful-paint')metrics.contentMs=Math.round(e.startTime);
    if(type==='layout-shift'&&!e.hadRecentInput)metrics.layoutShift+=e.value;
    if(type==='longtask')metrics.slowTasks++;
   }
  }).observe({type,buffered:true})
 }
 window.enadPerformance=metrics
}
