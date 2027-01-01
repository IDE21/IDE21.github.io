import React,{useEffect,useRef} from 'react';
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
const TAU=2*Math.PI;

// Each bridge is drawn only while on screen. Scrolling backwards reverses the sequence.
export function Bridge({kind}){
 const ref=useRef();
 useEffect(()=>{
 const canvas=ref.current,ctx=canvas.getContext('2d');
 if(!ctx)return;
 let id=0,visible=false,last=0;
 const mobile=matchMedia('(pointer:coarse), (max-width:930px)').matches;
 if(mobile){
   window.addEventListener('scroll',wake,{passive:true});
   window.addEventListener('resize',wake);
 }
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 function wake(){if(!id&&visible&&!media.matches&&!document.documentElement.classList.contains('lite'))id=requestAnimationFrame(draw)}
 // Keep the bitmap aligned with the layout, but animate only in view.
 function fit(w,h){
 const ratio=Math.min(2,devicePixelRatio);
 const width=Math.round(w*ratio),height=Math.round(h*ratio);
 if(canvas.width!==width||canvas.height!==height){
 canvas.width=width;canvas.height=height;
 }
 return ratio;
 }
 const sizeObserver=new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect;
 if(width&&height){fit(width,height);wake()}
 });
 sizeObserver.observe(canvas);
 function draw(now){
 id=0;if(!visible||media.matches)return;
 if(now-last<40){wake();return}
 if(!mobile)wake();
 last=now;
 const {width:w,height:h,top}=canvas.getBoundingClientRect();if(!w||!h)return;
 const ratio=fit(w,h);
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const rtl=document.dir==='rtl',dark=document.documentElement.classList.contains('dark');
 const palette=dark?['#61e9ff','#589dfd','#cdeeff','#ffb859']:['#005ccc','#117ccc','#033775','#c25107'];
 const p=clamp((innerHeight-top)/(innerHeight+h)),t=now*.00038;
 const fold=smooth((p-.05)/.41)*(1-smooth((p-.56)/.4));
 const spread=Math.min(w*.78,1160);
 const n=w<680?200:470;
 for(let i=0;i<n;i++){
 const u=i/n,x=2*u-1,a=TAU*u,phase=t+a*2;
 const edge=Math.sin(Math.PI*u)**.6;
 let y=0,depth=1;
 for(let j=0;j<3;j++){
 const b=j*TAU/3,offset=Math.sin(phase+b);
 const wave=.35*offset*Math.cos(a+t*.24);
 if(kind===0)y=.31*x+.07*Math.sin(3*a+b+t);
 if(kind===1)y=.31*Math.sin(phase+b*.3)*Math.cos(a*.5);
 if(kind===2)y=(.12+.25*Math.cos(4*a+t))*Math.sin(16*a+b*.18);
 if(kind===3)y=.36*Math.abs(Math.sin(2*a+b*.07))-.18;
 if(kind===4)y=.31*Math.sin(a+b*.3+t)*Math.cos(10*a);
 if(kind===5)y=.33*Math.sin(phase+b)*Math.sin(a*.5);
 depth=.5+.5*Math.cos(phase+b);
 const xx=w*.5+(rtl?-1:1)*spread*(u-.5);
 const yy=h*(.5+edge*(wave*(1-fold)+y*fold));
 const hot=Math.exp(-(((u-p)*12)**2));
 ctx.globalAlpha=edge*(.2+.65*depth);
 ctx.fillStyle=palette[j===0&&hot>.63?3:j];
 ctx.beginPath();ctx.arc(xx,yy,(.8+depth*1.14+hot*2.2)*(w<600?.8:1),0,TAU);ctx.fill();
 }}
 }
 const mo=new MutationObserver(wake);mo.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()});io.observe(canvas);media.addEventListener('change',wake);
 return ()=>{window.removeEventListener('scroll',wake);window.removeEventListener('resize',wake);cancelAnimationFrame(id);sizeObserver.disconnect();mo.disconnect();io.disconnect();media.removeEventListener('change',wake)}
 },[kind]);
 return <canvas className={'bridge bridge'+kind} ref={ref} aria-hidden="true"/>
}

const entries=[
 ['.work','project'],['#intro .play>div:first-child','iris'],
 ['#intro .hero-say','title'],
 ['#lab .labview','graph'],
 ['#about .tag','chip'],['#about dl>div','tile'],
 ['#journey .map','map'],['#experience ul.grid>li','tool'],['#experience .tl-body','role'],
 ['#work0 .auc-bars','bars'],['#work1 .visual','scan'],['#work2 .roads','road'],['#work3 .flow','flow'],
 ['#tiktok .phone','phone'],['#tiktok .clips-more li','clip'],
 ['#achievements .paper','paper'],['#achievements .cell','award'],
 ['#education ol li','degree'],['#education ul li','cert'],
 ['#bayan .sheet','report'],['#projects .proj','row'],['#articles .lead','lead'],['#articles ul li','line'],
 ['.finale h2','title'],['#contact ul li','social'],['footer .logo-mark','seal']
];
export function Motion({lang}){
 useEffect(()=>{
  const io=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('paused10',!e.isIntersecting)
  },{rootMargin:'100px'});
  document.querySelectorAll('main section,.work,.story,.bridge').forEach(el=>io.observe(el));
  return ()=>io.disconnect()
 },[lang]);
 useEffect(()=>{
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 // Touch scroll runs independently of JS. Keep layout still and animate accents once.
 const phone=matchMedia('(pointer:coarse), (max-width:930px)');
 if(phone.matches){
   const once=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries)if(isIntersecting){
       once.unobserve(target);
       target.classList.add('mobile-arrived');
     }
   },{rootMargin:'0px 0px 36px'});
   document.querySelectorAll('.work .visual,.map,.labview,.phone,.sheet,.auc-bars,.roads,.finale h2').forEach(el=>once.observe(el));
   return ()=>once.disconnect()
 }
 const near=new Set();
 let frame=0;
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(render)};
 function render(){
 frame=0;const h=innerHeight,cache=[];
 for(const e of near){const r=e.getBoundingClientRect();cache.push([e,r.top,r.height])}
 for(const [e,y,height] of cache){
 const p=smooth((h-y)/Math.min(h*.54,Math.max(170,height*.79+90)));
 const v=clamp((h-y)/(h+height));
 e.style.setProperty('--arrive',p.toFixed(3));
 if(e.dataset.motion==='project'){
 const x=smooth((h*.88-y)/Math.max(1,h*.63));
 e.style.setProperty('--cross',x.toFixed(4));
 e.style.setProperty('--glide',(v-.5).toFixed(3))
 }
 }
 }
 const io=new IntersectionObserver(list=>{
 for(const e of list){
 if(e.isIntersecting){near.add(e.target);e.target.classList.add('present')}
 else{near.delete(e.target);e.target.classList.remove('present')}
 }
 schedule()
 },{rootMargin:'0px 0px -2% 0px'});
 function configure(){
 io.disconnect();near.clear();
 const enabled=!media.matches&&!document.documentElement.classList.contains('lite');
 document.documentElement.classList.toggle('cinema',enabled);
 if(!enabled)return;
 for(const [selector,name] of entries){
 document.querySelectorAll(selector).forEach((el,i)=>{
 el.dataset.motion=name;el.style.setProperty('--delay',Math.min(i%8,6)*52+'ms');io.observe(el)
 })}
 schedule()
 }
 configure();
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
 media.addEventListener('change',configure);window.addEventListener('motionchange',configure);
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);io.disconnect();media.removeEventListener('change',configure);window.removeEventListener('motionchange',configure)}
 },[lang]);return null
}
