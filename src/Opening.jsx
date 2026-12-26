import {volume} from './volume';
import React from "react";

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function Opening({t,lang,end=false}){
 const ref=React.useRef(null);
 React.useEffect(()=>{
  const root=ref.current,canvas=root.querySelector("canvas"),ctx=canvas.getContext("2d");
  const space=!end&&!document.documentElement.classList.contains('lite')&&volume(canvas.parentNode);
  const lead=root.querySelector('.motion-lead');
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let frame,points=[],w,h,start=performance.now(),prev=0;
  let mx=-999,my=-999;
  function move(e){mx=e.clientX;my=e.clientY-canvas.getBoundingClientRect().top}
  function reset(){mx=my=-999}
  root.addEventListener('pointermove',move);root.addEventListener('pointerleave',reset);
  const logo=new Image();
  function prepare(){
   const tmp=document.createElement("canvas");tmp.width=214;tmp.height=186;
   const g=tmp.getContext("2d");g.drawImage(logo,0,0,214,186);
   const a=g.getImageData(0,0,214,186).data,targets=[];
   for(let i=0;i<a.length/4;i++)if(a[4*i+3]>128)targets.push([i%214/214-.5,(Math.floor(i/214)-93)/214]);
   if(!targets.length)return;
   const rand=Math.random;
   points=Array.from({length:6500},(_,i)=>{
    const [x,y]=targets[Math.floor(rand()*targets.length)],r=rand();
    return {x,y,u:rand(),branch:i%5<2,phase:rand()*6.283,depth:Math.sqrt(rand()),size:.5+rand()**4*3.5,
     color:r<.14?'#ffb453':r<.35?'#6ceaff':r<.55?'#f2faff':r<.8?'#368aff':'#1547ce'}
   });
   wake();
  }
  function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   const d=Math.min(devicePixelRatio,1.6);
   if(space&&w&&h)space.resize(w,h);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);wake();
  }
  function wake(){if(!frame&&!media.matches)frame=requestAnimationFrame(draw)}
  function draw(now){
   frame=0;
   const rect=root.getBoundingClientRect();
   if(media.matches||rect.bottom<=0||rect.top>innerHeight||!w)return;
   wake();if(now-prev<(document.documentElement.classList.contains('lite')?75:25))return;prev=now;
   const p=end?clamp((innerHeight-rect.top)/Math.min(h,innerHeight)):clamp(-rect.top/Math.max(1,rect.height-h*.9));
   const m=end?ease(p):ease((p-.32)/.17),chart=end?0:ease((p-.04)/.18)*(1-m),net=end?0:ease((p-.61)/.2),z=end?0:ease((p-.85)/.15);
   const time=(now-start)/1000,small=w<760,rtl=document.dir==='rtl',s=end?Math.min(w*.19,h*.49):Math.min(w*(small?.7:.4),h*.58);
   root.style.setProperty('--light',m);root.style.setProperty('--plot',chart);root.style.setProperty('--net',net*(1-z));
   if(lead)lead.inert=p>.16;
   root.style.setProperty('--first',1-ease(p/.17));
   root.style.setProperty('--second',ease((p-.4)/.1)*(1-ease((p-.61)/.12)));
   ctx.clearRect(0,0,w,h);
   const n=document.documentElement.classList.contains('lite')?1300:end?2300:small?3200:5500;
   const cx=w*(end?(rtl?.13:.87):small?.5:rtl?.255:.745),cy=h*(small&&!end?.35:.52);
   const nodes=[4,6,5,2].map((count,l)=>Array.from({length:count},(_,k)=>[cx+s*(l/3-.5),cy+s*((k+.5)/count-.5)]));
   if(net>0){ctx.strokeStyle='#269bff';ctx.globalAlpha=.84*net*(1-z);
   nodes.slice(1).forEach((col,l)=>col.forEach(a=>nodes[l].forEach(b=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()})))}
   const dots=nodes.flat();let count=0;
   for(let i=0;i<Math.min(n,points.length);i++){
    const b=points[i],u=(b.u+time*.038)%1,angle=b.phase+time*.55+u*6;
    const radius=(.045+.13*(u-.55)**2+.013*Math.sin(10*u+time))*Math.min(w,h)*b.depth;
    const offset=radius*Math.sin(angle),depth=b.depth*Math.cos(angle);
    let x=b.branch?w*((small?-.09:.15)+.51*u**3)+offset:w*(u*1.2-.1);
    let y=b.branch?h*(u*1.05-.17):h*(.83-.085*Math.sin(u*4.2-.7+time*.16))+offset;
    if(!rtl)x=w-x;
    const blend=ease((m-b.depth*.17)/.83);
    const X=cx+s*(b.x+.007*Math.sin(angle))*(1+z*5);
    const Y=cy+s*(b.y+.007*Math.cos(angle))*(1+z*5)-z*h*.32;
    const bucket=i%12,bar=(.18+bucket*.047+.14*Math.sin(bucket*1.7));
    x+=(cx+s*((bucket-5.5+b.depth*b.depth*.72-.36)/12)-x)*chart;
    y+=(cy+s*(.37-(b.phase/6.283)*bar)-y)*chart;
    x+=(X-x)*blend;y+=(Y-y)*blend;
    const node=dots[i%dots.length];
    x+=(node[0]+s*.045*Math.cos(angle)*b.depth-x)*net;
    y+=(node[1]+s*.045*Math.sin(angle)*b.depth-y)*net;
    const dx=x-mx,dy=y-my,force=clamp(1-Math.sqrt(dx*dx+dy*dy)/125);
    x+=dx*force*(1+depth*.65);y+=dy*force*(1+depth*.65);
    const perspective=1/(1-depth*.14*(1-m)*(1-chart));
    x=cx+(x-cx)*perspective;y=cy+(y-cy)*perspective;
    if(space){
     
     space.add(count++,x,y,depth*(.13-.1*m),b.size*(small?.91:1.34)*(1-z*.85),b.color);continue
    }
    if(x< -10||x>w+10||y< -10||y>h+10)continue;
    const r=b.size*(1+.42*depth)*(small?.68:1)*(1+z*2)*(1+.28*depth);
    ctx.fillStyle=b.color;ctx.globalAlpha=(.77+.22*depth)*(1-.8*ease((z-.64)/.36));
    ctx.beginPath();ctx.arc(x,y,r,0,6.284);ctx.fill();if(r>3){ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(x-r*.28,y-r*.29,r*.32,0,6.284);ctx.fill()}
   }
   if(space)space.paint(count,time,ease((p-.51)/.065)*(1-ease((p-.575)/.10)),cx,cy)
  }
  logo.onload=prepare;logo.src="/logo-e.png";
  resize();window.addEventListener("resize",resize);window.addEventListener("scroll",wake,{passive:true});media.addEventListener("change",resize);
  return ()=>{if(space)space.stop();root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',reset);logo.onload=null;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);window.removeEventListener("scroll",wake);media.removeEventListener("change",resize)}
 },[]);
 if(end)return <div className="endmark" ref={ref}><canvas aria-hidden="true"/></div>;
 return <div className="opening" ref={ref}>
  <div className="stage">
   <canvas aria-hidden="true"/>
   <div className="motion-lead"><p>{t.name}</p><strong>{t.statement[0].split(" ").map((w,i)=><React.Fragment key={i}><span style={{"--k":i}}>{w}</span>{" "}</React.Fragment>)}</strong><div className="quick">{["lab","journey"].map((x,i)=><a key={x} href={"#"+x}>{(lang==="ar"?["المختبر","رحلتي"]:["Lab","Journey"])[i]}</a>)}</div><a href="#intro">{lang==="ar"?"مرّر للاستكشاف":"Scroll to explore"} ↓</a></div>
   <div className="plotline"><strong>{t.statement[1]}</strong><p>{lang==="ar"?"مثال بصري لقراءة الاتجاه العام":"Illustrative trend"}</p></div>
   <div className="netline"><strong>{lang==="ar"?"كيف يتعلّم النموذج؟":"How does a model learn?"}</strong><p>{lang==="ar"?"جرّب التصنيف بنفسك في القسم التالي.":"Try classification in the next section."}</p></div>
   <div className="identity"><strong>{t.name}</strong><p>{t.role}</p></div>
  </div>
  <Loader/>
 </div>
}

function Loader(){
 const [percent,set]=React.useState(0);
 React.useEffect(()=>{
 let done=0;
 const items=[document.fonts.ready,...['/logo-e.png','/projects/visual-pollution.webp','/tu.png','/uj.png','/uqu.svg'].map(url=>{const img=new Image();img.src=url;return img.decode()})];
 items.forEach(p=>p.catch(()=>{}).then(()=>set(Math.round(100*++done/items.length))));
 },[]);
 return <div className={'curtain '+(percent===100?'ready':'')} aria-hidden="true"><i className="logo-mark"/><b>{percent}%</b></div>
}
