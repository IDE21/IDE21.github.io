import React,{useEffect,useRef} from 'react';
export function EndMark(){
 const ref=useRef();
 useEffect(()=>{
  const el=ref.current,ctx=el.getContext('2d',{willReadFrequently:true}),img=new Image();
  if(!ctx)return;
  let frame,observer;
  img.onload=()=>{
   ctx.drawImage(img,0,0,214,186);
   const data=ctx.getImageData(0,0,214,186).data,points=[];
   for(let y=0;y<186;y+=6)for(let x=0;x<214;x+=6)if(data[(y*214+x)*4+3]>127)points.push([x,y,Math.sin(x+y*3)*110,Math.cos(y+x*3)*95]);
   function paint(q){
    ctx.clearRect(0,0,214,186);ctx.fillStyle='#61e9ff';
    for(const [x,y,dx,dy] of points)ctx.fillRect(x+q*dx,y+q*dy,4,4)
   }
   paint(0);
   observer=new IntersectionObserver(([e])=>{
    cancelAnimationFrame(frame);
    if(!e.isIntersecting||matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.matches('.lite,.reading7'))return paint(0);
    const start=performance.now();
    function tick(t){const q=Math.max(0,1-(t-start)/880);paint(q*q);if(q)frame=requestAnimationFrame(tick)}
    frame=requestAnimationFrame(tick)
   });observer.observe(el)
  };img.src='/logo-e.png';
  return()=>{img.onload=null;observer?.disconnect();cancelAnimationFrame(frame)}
 },[]);
 return <canvas className="end11" aria-hidden="true" ref={ref} width="214" height="186"/>
}
