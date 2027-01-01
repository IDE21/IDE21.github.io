import React,{useEffect,useState} from 'react';
const scenes={story:'wave',intro:'points',lab:'graph',about:'heart',journey:'pin',experience:'case',work0:'calc',work1:'lens',work2:'focus',work3:'nodes',mateen:'glasses',tiktok:'play',achievements:'lens','in-progress':'typing',education:'cap',bayan:'calc',projects:'code',articles:'glasses',finale:'smile',contact:'mail',footer:'wave'};
const events=['pointermove','pointerdown','keydown','scroll','touchstart'];
export function usePersonality(id,mode){
 const [action,set]=useState('idle');
 useEffect(()=>{
 if(id!=='dock'||new URLSearchParams(location.search).get('demo')==='robot')return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const menus=[...document.querySelectorAll('.story,main section[id],.work,.finale,footer')];
 const shown=new Set();
 let rest,settle,sleep,yawn,asleep=false,previous='',last=-Infinity;
 const allowed=()=>!document.hidden&&!document.documentElement.classList.contains('reading7')&&!media.matches&&!document.documentElement.classList.contains('lite')&&!document.querySelector('dialog[open]');
 function act(name){
  clearTimeout(rest);set(name);
  rest=setTimeout(()=>set('idle'),name==='wave'?1950:2850);
 }
 function scene(){
  if(!allowed()||asleep)return;
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-8&&!shown.has('footer')){shown.add('footer');act('wave');return}
  const line=innerHeight*.51;
  const e=menus.find(e=>{const b=e.getBoundingClientRect();return b.top<=line&&b.bottom>=line});
  if(!e)return;
  let key=e.id||(e.matches('footer')?'footer':e.matches('.story')?'story':'finale');
  if(!scenes[key]||key===previous)return;
  previous=key;
  if(key==='story'){
   try{if(localStorage.visited7){shown.add(key);act('welcome');return}localStorage.visited7='yes'}catch{}
  }
  if(shown.has(key))return;
  const wait=2600-(performance.now()-last);
  if(wait>0){previous='';settle=setTimeout(scene,wait+20);return}
  shown.add(key);last=performance.now();act(scenes[key]);
 }
 function activity(e){
  clearTimeout(sleep);clearTimeout(yawn);
  if(asleep){asleep=false;set('idle')}
  if(!allowed()){clearTimeout(rest);set('idle');return}
  sleep=setTimeout(()=>{if(allowed()){clearTimeout(rest);asleep=true;set('yawn');yawn=setTimeout(()=>{if(asleep)set('sleep')},1800)}},45000);
  if(!e||e.type==='scroll'||e.type==='resize'||e.type==='close'){
   clearTimeout(settle);settle=setTimeout(scene,650)
  }
 }
 let hover;
 const visited=new WeakSet();
 function signal(e){
  if(e.detail==='dance'&&!media.matches&&!document.documentElement.classList.contains('lite')){
   const bot=document.querySelector('.qa .companion');
   bot?.animate([{transform:'rotate(0)'},{transform:'translateY(-6px) rotate(-10deg)'},{transform:'rotate(8deg)'},{transform:'translateY(-3px) rotate(-5deg)'},{transform:'rotate(0)'}],{duration:880});return}
  if(!allowed())return;last=performance.now();clearTimeout(settle);act(e.detail)
 }
 function over(e){
  if(e.pointerType!=='mouse')return;
  const target=e.target.closest('.ask,a[download],.work,.proj,.lead,#articles li');
  if(!target||target.contains(e.relatedTarget)||visited.has(target))return;
  clearTimeout(hover);
  hover=setTimeout(()=>{
   if(!target.matches(':hover')||!allowed())return;
   visited.add(target);
   signal({detail:target.matches('.ask')?'shy':target.matches('a[download]')?'point':target.closest('#articles')?'glasses':'interest'})
  },target.matches('.ask')?1750:750)
 }
 const downloads=new IntersectionObserver(items=>{
  for(const e of items)if(e.isIntersecting&&allowed()&&!visited.has(e.target)){
    visited.add(e.target);signal({detail:'point'});
    if(!e.target.closest('dialog'))e.target.animate([{backgroundColor:'transparent'},{backgroundColor:'#61e9ff44'},{backgroundColor:'transparent'}],{duration:1250});
  }
 },{threshold:.9});
 document.querySelectorAll('main a[download]').forEach(a=>downloads.observe(a));
 window.addEventListener('enad-cue',signal);
 document.addEventListener('pointerover',over);
 function change(){previous='';activity()}
 for(const type of events)window.addEventListener(type,activity,{passive:true});
 window.addEventListener('resize',activity);document.addEventListener('visibilitychange',change);
 document.addEventListener('close',activity,true);media.addEventListener('change',change);
 activity();
 return ()=>{downloads.disconnect();window.removeEventListener('enad-cue',signal);document.removeEventListener('pointerover',over);[hover,sleep,yawn,rest,settle].forEach(clearTimeout);for(const type of events)window.removeEventListener(type,activity);
 window.removeEventListener('resize',activity);document.removeEventListener('visibilitychange',change);document.removeEventListener('close',activity,true);media.removeEventListener('change',change)}
 },[id]);
 return id==='dock'?action:mode;
}
const drawings={
 point:<path d="M-22 -16H8V-30L34 -5 8 20V6H-22Z" fill="#ffbe54"/>,
 thumb:<path d="M-23 2H-13L-3 -10L1 -28Q14 -31 10 -6H25L19 21H-12L-23 19ZM-13 3V20" fill="#61e9ff"/>,
 file:<><path d="M-23 -12V-24H-4L3 -15H25V21H-23Z"/><path d="M-12 -3H12M-12 8H5"/></>,
 switch:<><path d="M0 -31V8"/><circle cy="14" r="9" fill="#ffbe55" stroke="white"/></>,
 calc:<><rect x="-25" y="-34" width="50" height="68" rx="7"/><path d="M-15 -20H15M-14 -4h3m10 0h3m10 0h3M-14 9h3m10 0h3m10 0h3M-14 22h3m10 0h15"/></>,
 lens:<><path d="M-10 5L-33 34" strokeWidth="11"/><circle cx="8" cy="-10" r="25" fill="#174e7e"/><path d="M-6 -12Q-4 -23 8 -24" stroke="white"/></>,
 graph:<path d="M-29 -24V25H30M-19 10L-6 -5L7 4L27 -22"/>,
 points:<>{[[-17,12],[3,-4],[18,-19],[-20,-10],[20,17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill={y>0?'#ffbd5d':'#61e9ff'}/>)}</>,
 heart:<path d="M0 25L-23 1C-41 -22 -10 -36 0 -15C10 -36 41 -22 23 1Z" fill="#ffb653" stroke="#ffdb91"/>,
 pin:<><path d="M0 30Q-44 -23 0 -29Q44 -23 0 30Z"/><circle cy="-9" r="7"/></>,
 case:<path d="M-28 -13H28V24H-28ZM-12 -13V-24H12V-13M-27 0H28M0 0V8"/>,
 focus:<path d="M-24 -10V-24H-10M10 -24H24V-10M24 10V24H10M-10 24H-24V10M-6 0H6M0 -6V6"/>,
 nodes:<><path d="M-18 -18L20 0L-18 18Z"/><circle cx="-18" cy="-18" r="6"/><circle cx="20" r="6"/><circle cx="-18" cy="18" r="6"/></>,
 play:<path d="M-15 -22L22 0L-15 22Z" fill="#61e9ff"/>,
 medal:<><path d="M-21 -28L-6 -4H6L21 -28M-4 -28L5 -12"/><circle cy="10" r="16" fill="#ffbe54" stroke="#ffe2a3"/></>,
 cap:<path d="M-31 -8L0 -23L31 -8L0 7ZM-18 0V16Q0 27 18 16V0M29 -7V13"/>,
 code:<path d="M-15 -13L-29 0L-15 13M15 -13L29 0L15 13M6 -23L-6 23"/>,
 page:<path d="M-20 -28H19V28H-20ZM-9 -12H8M-9 0H8M-9 12H3"/>,
 mail:<path d="M-28 -19H28V19H-28ZM-28 -19L0 4L28 -19"/>
};
export function Pose({action,id}){
 const scratch=action==='confused',wave=action==='wave',icon=drawings[action];
 if(action==='cap')return <g stroke="#6feeff" strokeWidth="3" strokeLinejoin="round" fill="#062247"><path d="M716 179v18q46 22 94 0v-18Z"/><path d="M688 174l75-26 75 26-75 23Z"/><path d="M823 178v34" stroke="#ffc557"/><circle cx="823" cy="214" r="5" fill="#ffc557"/></g>;
 if(action==='glasses')return <g className="glasses7" stroke="#ffcc70" strokeWidth="4" fill="none"><rect x="721" y="224" width="38" height="36" rx="11"/><rect x="767" y="224" width="38" height="36" rx="11"/><path d="M759 237h8M710 231h11M805 231h11"/></g>
 if(action==='typing')return <g className="dots6">{[0,1,2].map(i=><circle fill="currentColor" key={i} cx={642+i*21} cy="191" r="7" style={{animationDelay:i*.16+'s'}}/>)}</g>
 if(!wave&&!scratch&&!icon)return null;
 return <g className="pose6" key={action} strokeLinecap="round" strokeLinejoin="round">
 <defs><linearGradient id={id+'arm'} x2=".4" y2="1"><stop stopColor="#a2d5f3"/><stop offset=".5" stopColor="#246098"/><stop offset="1" stopColor="#07284d"/></linearGradient></defs>
 <path d="M745 327L806 321L831 331L818 349L742 349Z" fill="#092745"/>
 <path d="M738 348H819L813 353H739Z" fill="#031630"/>
 <path d="M747 335L756 331H787V343H747Z" fill="#11365b"/>
 <path d="M754 336H773" stroke="#557fa4" strokeWidth="3"/>
 <g className="arm6" fill={'url(#'+id+'arm)'} stroke="#031a36" strokeWidth="5">
 <path d="M812 302Q832 291 847 310L858 317L861 279L884 280Q891 360 843 342L810 320Z"/>
 <circle cx="819" cy="310" r="15"/>
 <g className="wrist6">
 {icon&&<g transform="translate(859 240)" stroke="#61e9ff" strokeWidth="5" fill="#072548">
 {action!=='lens'&&action!=='calc'&&<rect x="-36" y="-36" width="72" height="72" rx="19" stroke="#306ca5" strokeWidth="3"/>}
 {icon}</g>}
 <rect x="855" y="261" width="34" height="28" rx="12"/>
 {wave||scratch?<><rect x="849" y="235" width="43" height="41" rx="15"/>{[0,1,2,3].map(i=><rect key={i} x={849+i*11} y={211+Math.abs(i-1)*5} width="11" height={32-Math.abs(i-1)*5} rx="5" strokeWidth="3"/>)}<rect x="838" y="242" width="15" height="23" rx="6" transform="rotate(-32 845 254)"/></>:<path d="M861 271h20m-20 9h20" strokeWidth="3"/>}
 </g></g></g>
}
export function Demo({RobotPreview}){
 const [index,select]=useState(0);
 const [show,open]=useState(false);
 useEffect(()=>{open(new URLSearchParams(location.search).get('demo')==='robot')},[]);
 if(!show)return null;
 const entries=[['welcome','العودة'],['glasses','القراءة'],['thumb','النجاح'],['file','السيرة'],['switch','الإضاءة'],['shy','الخجل'],['interest','الاهتمام'],['wave','الترحيب'],['curious','الفضول'],['typing','التفكير والكتابة'],['smile','الإجابة'],['confused','الحيرة'],['sleep','الغفوة'],['calc','المال'],['lens','البحث'],['points','التصنيف'],['graph','المختبر'],['heart','نبذة'],['pin','الخريطة'],['case','الخبرات'],['focus','الرصد'],['nodes','الاسترجاع'],['play','الفيديو'],['medal','الإنجازات'],['cap','التعليم'],['code','المشاريع'],['page','المقالات'],['mail','التواصل']];
 return <div className="demo6" dir="rtl"><div><a href="/">العودة للموقع ↗</a><h1>حركات روبوت عناد</h1><div className="stage6"><RobotPreview key={index} id="preview" mode={entries[index][0]}/></div><div className="picks6">{entries.map(([a,label],i)=><button key={a} aria-pressed={index===i} onClick={()=>select(i)}>{label}</button>)}</div></div></div>
}
