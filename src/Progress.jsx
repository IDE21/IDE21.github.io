import {Milestone} from "./Milestone.jsx";
import React,{useEffect,useRef} from 'react';
import {cue} from './Guide.jsx';

// Only ship artwork approved for the current milestone.
import previews from "./previews.json";
function Preview({project,lang}){
 const card=useRef(null),image=useRef(null),number=useRef(null),meter=useRef(null),replay=useRef(null);
 const ar=lang==='ar',target=project.percent;
 const format=n=>ar?'اكتمل '+String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+'٪':n+'% complete';
 useEffect(()=>{
  const root=card.current,img=image.current;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,active=false,loaded=img.complete&&img.naturalWidth>0;
  function quiet(){
   if(reduced.matches||document.documentElement.matches('.reading7'))return true;
   try{return document.documentElement.matches('.lite')&&localStorage.lite==='1'}catch{return false}
  }
  function paint(f){
   const n=Math.min(target,Math.floor(f*target));
   root.style.setProperty('--reveal',f);
   number.current.textContent=format(n);
   meter.current.value=n;
  }
  function reset(){
   cancelAnimationFrame(frame);frame=0;
   root.classList.remove('running9');
   paint(quiet()?1:0);
  }
  function play(){
   if(frame||!active||!loaded||document.hidden||quiet())return;
   paint(0);
   root.classList.add('running9');
   cue('typing');
   let start;
   const draw=now=>{
    start??=now;
    const t=Math.min(1,Math.max(0,(now-start-150)/1700));
    paint(t*t*(3-2*t));
    if(t<1)frame=requestAnimationFrame(draw);
    else{frame=0;root.classList.remove('running9')}
   };
   frame=requestAnimationFrame(draw);
  }
  function refresh(){reset();play()}
  function ready(){loaded=true;play()}
  function error(){reset();paint(1)}
  if(!window.IntersectionObserver||img.complete&&!img.naturalWidth&&img.currentSrc)return;
  replay.current=play;
  reset();
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||entry.intersectionRatio<.01){active=false;reset()}
   else if(!active&&entry.intersectionRatio>=.28){active=true;img.loading="eager";play()}
  },{threshold:[0,.01,.28]});
  observer.observe(root);
  const modes=new MutationObserver(()=>{if(quiet())reset();else if(!active)reset()});
  modes.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  img.addEventListener('load',ready);
  img.addEventListener('error',error);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();modes.disconnect();
   img.removeEventListener('load',ready);img.removeEventListener('error',error);
   reduced.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);
   replay.current=null;
  }
 },[lang,target]);
 return <figure id={project.id} data-preview={project.id} className={target===100?"preview8 launched10":"preview8"} ref={card} onPointerEnter={e=>{if(e.pointerType==='mouse')replay.current?.()}}>
  <button className="art9" type="button" onClick={()=>replay.current?.()} aria-label={(ar?"إعادة عرض تقدّم ":"Replay progress for ")+project[lang]}>
   <img ref={image} loading="lazy" decoding="async" width={project.portrait?1051:2172} height={project.portrait?1496:724} src={project.src} alt={project.portrait?(ar?"روبوت أزرق وسط غلاف مموّه":"Blue robot on a blurred cover"):""}/>
   <i aria-hidden="true"/>
  </button>
  <figcaption><span>{project[lang]}</span>
   <bdi ref={number}>{format(target)}</bdi>
   <progress ref={meter} max="100" value={target} aria-label={ar?'نسبة الإنجاز':'Project progress'}/>
  </figcaption><Milestone project={project} ar={ar}/>
 </figure>
}
const released=p=>p.percent===100&&!!p.launch;
export function Releases({lang}){
 const items=previews.filter(released);
 return items.length?<div className="previews10">{items.map(p=><Preview key={p.id} project={p} lang={lang}/>)}</div>:null
}
export default function Progress({lang,title}){
 const pending=previews.filter(p=>!released(p));
 if(!pending.length)return null;
 return <section id="in-progress" aria-labelledby="progress-heading" className="scroll-mt-[90px] mb-8">
  <h2 id="progress-heading" className="text-[24px] lg:text-[30px] font-bold mb-5">{title}</h2>
  <div className="previews10">{pending.map(p=><Preview key={p.src} project={p} lang={lang}/>)}</div>
 </section>
}
