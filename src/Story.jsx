import React,{useRef,useEffect,useState} from 'react';

const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const rows=window.SITE.showcase[1].chart.rows;
export default function Story({lang,t}){
 const ar=lang==='ar',root=useRef(),model=useRef(0),[choice,choose]=useState(0),[step,set]=useState(0);
 const wrong=i=>Math.round((100-rows[i][1])*10);

 const current=useRef(0),touch=useRef(null);
 function go(i){
   current.current=i;
   set(i);
   root.current.redraw?.(i);
 }
 function begin(e){
   touch.current=e.touches.length===1?{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}:null;
 }
 function end(e){
   const start=touch.current;
   touch.current=null;
   if(!start||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.7)
     go(Math.max(0,Math.min(2,current.current+Math.sign(dx)*(ar?1:-1))));
 }
 useEffect(()=>{
 const el=root.current,host=el.querySelector('.galaxy'),canvas=host.firstChild,ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const mobile=matchMedia("(pointer:coarse), (max-width:930px)").matches;
 let lite=document.documentElement.classList.contains('lite');
 let mesh=null,disposed=false,loading=false;
 const connected=()=>!navigator.connection?.saveData&&!['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
 function enhance(){
   if(disposed||loading||!visible||lite||mesh||reduce||mobile||!connected())return;
   loading=true;
   import('./volume').then(({volume})=>{
     if(!disposed&&visible&&!lite){
       mesh=volume(host);mesh?.resize(w,h);wake();
     }
   }).catch(()=>{}).finally(()=>{loading=false});
 }
 function mode(){
   lite=document.documentElement.classList.contains('lite');
   if(lite&&mesh){mesh.stop();mesh=null}
   enhance();wake();
 }
 let cost=0,limited=false;
 let w,h,frame,old=0,targets=[],mx=-999,my=-999,assembled=0;
 const image=new Image();
 image.onload=()=>{
 const temp=document.createElement('canvas');temp.width=214;temp.height=186;const g=temp.getContext('2d');g.drawImage(image,0,0,214,186);
 const data=g.getImageData(0,0,214,186).data;
 for(let j=0;j<data.length;j+=4)if(data[j+3]>128)targets.push([(j/4%214-107)/214,(Math.floor(j/856)-93)/214]);wake()
 };image.src='/logo-e.png';
 const TAU=2*Math.PI;
 function wake(){if(!frame)frame=requestAnimationFrame(paint)}
 function resize(){if(w===host.clientWidth&&h===host.clientHeight){wake();return}w=host.clientWidth;h=host.clientHeight;const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);mesh?.resize(w,h);wake()}
 function move(e){const b=host.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;wake()}
 function leave(){mx=my=-999;wake()}
 function redraw(index){
   cancelAnimationFrame(frame);
   paint(performance.now(),index);
 }
 function paint(now,index){
 frame=0;const b=el.getBoundingClientRect();if(b.bottom<=0||b.top>=innerHeight)return;
 const idx=index??current.current,grid=idx===1?1:0;
 const quiet=reduce||lite||document.documentElement.classList.contains('reading7');
 if(targets.length&&!assembled)assembled=now;
 const B=idx===2?1:quiet?1:smooth((now-assembled)/900);

 if(index===undefined&&!reduce&&grid!==1&&now-old<(lite?55:mobile?30:22)){wake();return}
 old=now;
 if(!quiet&&idx===0&&B<1)wake();
 const t=reduce||quiet?0:now*.00032,s=Math.min(w*.88,h*.97),cx=w*.5,cy=h*.5,err=wrong(model.current);
 ctx.clearRect(0,0,w,h);
 const dark=document.documentElement.classList.contains('dark');
 if(grid===1){
   const pitch=s/40;
   for(const error of [false,true]){
     const color=error?(dark?'#ffad4b':'#c54408'):(dark?'#508fc7':'#4986bb');
     const radius=pitch*(error?.435:.302);
     if(!mesh){ctx.fillStyle=color;ctx.beginPath()}
     for(let j=error?1000-err:0;j<(error?1000:1000-err);j++){
       const x=cx+(j%40-19.5)*pitch,y=cy+(Math.floor(j/40)-12)*pitch;
       if(mesh)mesh.add(j,x,y,0,radius,color);
       else{ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,TAU)}
     }
     if(!mesh)ctx.fill();
   }
   mesh?.paint(1000,0,0,cx,cy);
   return;
 }
 const start=performance.now();
 const n=lite||limited&&mobile?1000:mobile?1500:limited?2400:3600;
 let count=0;
 for(let i=0;i<n;i++){
 const j=i%1000,phi=(j*.61803398875%1)*TAU+t,band=i%5,v=TAU*(i/n)+t*.25;
 const a=phi+.4*Math.sin(v*3),r=.31+.095*Math.cos(v*3+2*a)+.035*Math.cos(4*phi+v);
 const z=.155*Math.sin(2*a+v*3)+.035*Math.sin(7*a+t);
 let x=cx+s*(r*Math.cos(a)*.89-z*.4),y=cy+s*(r*Math.sin(a)*.74+z*.62+.13*Math.cos(a));

 const target=targets[(i*2089)%targets.length];
 if(target){
   const scale=idx===2 ? .77 : .9;
   x+=(cx+target[0]*s*scale-x)*B;y+=(cy+target[1]*s*scale-y)*B
 }
 const dx=x-mx,dy=y-my,force=reduce||quiet?0:clamp(1-Math.hypot(dx,dy)/95)*(1-grid);
 x+=dx*force*1.6;y+=dy*force*1.6;

 const size=Math.max(.68,s*(.0022+.0022*(i%23/23)+.001*Math.sin(a)));
 const color=band===0?'#ffb359':band===1?(dark?'#edfaff':'#0055bb'):band===2?'#19b9e4':band===3?(dark?'#61e9ff':'#013a87'):'#1879ff';
 if(mesh)mesh.add(count++,x,y,z*.69*(1-B)+.012*B*Math.sin(phi),size,color);
 else{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill()}
 }
 if(mesh)mesh.paint(count,t*(1-grid),0,cx,cy);
 cost=cost*.9+Math.min(32,performance.now()-start)*.1; if(cost>13)limited=true
 }
 let visible=true;
 const schedule=()=>{if(visible)wake()};
 const viewport=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible){wake();if(assembled)enhance()}
 });
 viewport.observe(el);
 const enhancement=setTimeout(enhance,1600);
 host.addEventListener('pointerup',leave);
 host.addEventListener('pointercancel',leave);
 const obs=new MutationObserver(schedule);obs.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 host.addEventListener('pointermove',move,{passive:true});host.addEventListener('pointerdown',move,{passive:true});host.addEventListener('pointerleave',leave);el.addEventListener('change',wake);
 window.addEventListener('motionchange',mode);window.addEventListener('resize',resize);window.addEventListener('scroll',schedule,{passive:true});resize();el.redraw=redraw;
 return ()=>{disposed=true;clearTimeout(enhancement);cancelAnimationFrame(frame);obs.disconnect();viewport.disconnect();mesh?.stop();image.onload=null;host.removeEventListener('pointermove',move);host.removeEventListener('pointerdown',move);host.removeEventListener('pointerleave',leave);host.removeEventListener('pointerup',leave);host.removeEventListener('pointercancel',leave);el.removeEventListener('change',wake);window.removeEventListener('motionchange',mode);window.removeEventListener('resize',resize);window.removeEventListener('scroll',schedule)}
 },[]);
 const names=ar?['السؤال','التجربة','عناد']:['Question','Explore','Enad'];
 return <div className="story" ref={root}><div className="frame4" onTouchStart={begin} onTouchEnd={end} onTouchCancel={()=>touch.current=null}>
 <div className="galaxy" aria-hidden="true"><canvas/></div>
 <div className="words4" key={step}>
 {step===0?<><p className="who4">{t.name}　·　{ar?'علم البيانات والذكاء الاصطناعي':'Data science & AI'}</p>
 <h2>{t.statement[0]}<br/><span>{t.statement[1]}</span></h2>
 <p>{ar?'إذا كانت دقّة النموذج 99.14٪، كم صورة بيخطئ فيها من كل ألف؟':'At 99.14% accuracy, how many images out of a thousand would the model get wrong?'}</p>
 <button className="enter4" onClick={()=>go(1)}>{ar?'شوفها بالنقاط':'See the dots'}　↓</button>
 <a href="#top-projects">{ar?'مشاريعي':'Projects'} ↗</a></>:step===1?<><p className="who4" dir="ltr">ADNI　/　IEEE FICAC 2025</p>
 <h2 aria-live="polite"><span>{wrong(choice)}</span> {ar?(wrong(choice)===9?'أخطاء تقريبًا':'خطأ تقريبًا'):'est. errors'}</h2><p>{ar?'كل نقطة صورة. البرتقالي أخطاء متوقعة لكل ألف صورة، بحساب تقريبي من دقة البحث.':'Each dot is one image. Orange dots estimate errors per 1,000 using the reported accuracy.'}</p>
 <div className="models4">{rows.map(([name,val],i)=><button key={i} dir="ltr" aria-pressed={choice===i} onClick={()=>{choose(i);model.current=i;root.current.redraw?.(1)}}>{name} <b>{val}%</b></button>)}</div>
 <a href={window.SITE.publications[1].url} target="_blank" rel="noopener">{ar?'الورقة العلمية':'Read the paper'} ↗</a></>:<><p className="who4">{ar?'وراء الأرقام':'Behind the numbers'}</p><h2>{t.name}</h2><p>{t.role}</p><div className="choices">{['lab','journey'].map((id,i)=><a key={id} href={'#'+id}>{(ar?['المختبر','رحلتي']:['Lab','Journey'])[i]} ↓</a>)}</div></>}
 </div>
 <div className="rail4">{names.map((n,i)=><button key={i} aria-pressed={step===i} onClick={()=>go(i)}>0{i+1}　{n}</button>)}</div>
 </div></div>
}
