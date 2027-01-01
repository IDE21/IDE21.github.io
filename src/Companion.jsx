import {Pose,usePersonality} from './Personality.jsx';
import React,{useRef,useEffect} from 'react';

export function Companion({id,mode}){
 const ref=useRef();
 const action=usePersonality(id,mode);
 useEffect(()=>{
  const el=ref.current,eyes=el.querySelector('.bot-eyes');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const enabled=()=>!media.matches&&!document.hidden&&!document.documentElement.classList.contains('lite');
  let blinkTimer,blink,frame,x=0;
  function schedule(){
   clearTimeout(blinkTimer);
   if(!enabled())return;
   blinkTimer=setTimeout(()=>{
    if(!enabled())return;
    if(el.dataset.mode!=="sleep"&&el.getClientRects().length){
     blink=eyes.animate([{transform:'scaleY(1)'},{transform:'scaleY(.1)',offset:.36},{transform:'scaleY(.1)',offset:.46},{transform:'scaleY(1)'}],{duration:145+Math.random()*65,easing:'ease-in-out'});
    }
    schedule();
   },2400+Math.random()*4100);
  }
  function move(e){
   if(e.pointerType!=='mouse'||!enabled())return;
   x=Math.tanh(2.3*(2*e.clientX/innerWidth-1));
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;el.style.setProperty('--side-look',String(x))});
  }
  function center(){cancelAnimationFrame(frame);frame=0;el.style.setProperty('--side-look','0')}
  function reset(){center();blink?.cancel();schedule()}
  window.addEventListener('pointermove',move,{passive:true});
  document.documentElement.addEventListener('pointerleave',center);
  window.addEventListener('motionchange',reset);
  window.addEventListener('blur',center);
  document.addEventListener('visibilitychange',reset);
  media.addEventListener('change',reset);
  schedule();
  return ()=>{
   clearTimeout(blinkTimer);blink?.cancel();cancelAnimationFrame(frame);
   window.removeEventListener('pointermove',move);
   document.documentElement.removeEventListener('pointerleave',center);
   window.removeEventListener('motionchange',reset);
   window.removeEventListener('blur',center);
   document.removeEventListener('visibilitychange',reset);media.removeEventListener('change',reset);
  }
 },[]);
 useEffect(()=>{
  if(id!=='dock')return;
  const el=ref.current,media=matchMedia('(prefers-reduced-motion: reduce)');
  let y=scrollY,timer,frame;
  const rest=()=>{delete el.dataset.moving;el.style.setProperty('--look','0');el.style.setProperty('--speed','0')};
  function track(){
   frame=0;
   const d=scrollY-y;y=scrollY;
   if(media.matches||document.documentElement.classList.contains('lite')){rest();return}
   if(!d)return;
   el.dataset.moving='true';
   el.style.setProperty('--look',String(Math.sign(d)));
   el.style.setProperty('--speed',String(Math.sign(d)*Math.min(1,.55+Math.abs(d)/38)));
   clearTimeout(timer);timer=setTimeout(rest,620);
  }
  function scroll(){if(!frame)frame=requestAnimationFrame(track)}
  window.addEventListener('scroll',scroll,{passive:true});
  return ()=>{clearTimeout(timer);cancelAnimationFrame(frame);window.removeEventListener('scroll',scroll)}
 },[id]);
 return <svg data-mode={action} ref={ref} aria-hidden="true" className="companion" viewBox="603 137 288 248" focusable="false">
  <defs>
   <clipPath id={id+'desk'}><path d="M744 284L844 283Q861 282 860 298L852 347Q881 349 880 357V365Q875 376 747 377Q615 375 613 366V356Q618 349 649 347L632 301Q631 291 637 291L709 294Q718 294 723 317L731 313Z"/></clipPath>
   <clipPath id={id+'head'}><path d="M769 186V178H765L761 174V160L766 156H782L787 160V174L782 178H778V186H814Q837 191 843 211V220Q854 222 854 232V251L842 262Q834 287 807 294H735Q709 290 701 260Q690 258 690 249V231Q691 222 702 220V211Q708 190 732 186Z"/></clipPath>
  </defs>
  <image width="1500" height="500" href="/enad-header.png" clipPath={'url(#'+id+'desk)'}/>
  {action==="typing"&&<g className="keywork">
   <defs>
    <linearGradient id={id+"hand-blue"} x2="0" y2="1"><stop stopColor="#92c7ed"/><stop offset=".45" stopColor="#306697"/><stop offset="1" stopColor="#082b51"/></linearGradient>
    <clipPath id={id+"lid"}><path d="M633 296L708 293Q716 293 718 302L734 357H656Z"/></clipPath>
   </defs>
   <path fill="#082444" d="M720 323L824 323L819 348L721 351Z"/>
   <path d="M722 344H796L784 355H726Z" fill="#031630" stroke="#3774a4" strokeWidth="3"/>
   {[0,1].map(n=><g key={n} className={'tap tap'+n} stroke="#021a34" strokeWidth="3" fill={"url(#"+id+"hand-blue)"}>
    <path d={n?'M817 319Q830 343 780 346L775 331Q803 331 803 317Z':'M734 313Q729 323 736 337L751 336L746 313Z'}/>
    <path d={n?'M787 344Q781 349 756 347Q752 332 766 328Q782 325 787 344Z':'M752 345H723Q722 328 737 327Q752 326 752 345Z'}/>
    {[0,1,2].map(i=><rect key={i} x={(n?754:723)+i*8} y="337" rx="4" width="9" height="12" strokeWidth="2"/>)}
   </g>)}
   <image href="/enad-header.png" width="1500" height="500" clipPath={"url(#"+id+"lid)"}/>
  </g>}
  <g className="bot-head">
   <image width="1500" height="500" href="/enad-header.png" clipPath={'url(#'+id+'head)'}/>
   <rect x="724" y="226" width="81" height="47" rx="7" fill="#031c38"/>
   <g className="bot-gaze" fill="#f6fdff">
    <g className="bot-eyes">{[732,775].map(x=><g key={x}><rect x={x} y="234" width="19" height="19" rx="2"/><rect className="bot-pupil" x={x+4} y="238" width="11" height="11" fill="#031c38"/></g>)}</g>
   </g>
   {action==='yawn'?<ellipse cx="764" cy="264" rx="8" ry="10" fill="#61e9ff"/>:<path className="bot-mouth"  d={["smile","wave","shy","welcome","thumb"].includes(action)?"M750 257Q763 274 778 257":action==="confused"?"M755 266L770 261":"M758 259h10v9h-10Z"} stroke="white" strokeWidth="3" fill="none"/>}
   <circle className="bot-signal" cx="774" cy="166" r="7" fill="#61e9ff"/>
  </g>
  <Pose id={id} action={action}/>
 </svg>
}
