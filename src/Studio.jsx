import React,{useState,useRef} from 'react';
import {cue} from './Guide.jsx';

function fit(points){
 const avg=i=>points.reduce((sum,p)=>sum+p[i],0)/points.length;
 const x=avg(0),y=avg(1),variance=points.reduce((s,p)=>s+(p[0]-x)**2,0);
 if(!variance)return null;
 const m=points.reduce((s,p)=>s+(p[0]-x)*(p[1]-y),0)/variance;
 return [m,y-m*x]
}
export default function Studio({ar,mode}){
 const t=(a,b)=>ar?a:b,chart=useRef(),[count,set]=useState(5),[pts,plot]=useState([]),[pixels,draw]=useState(0b0010000100111110010000100);
 const rare=mode===6,scatter=mode===7,line=fit(pts),bits=Array.from({length:25},(_,i)=>(pixels>>i)&1);
 const score=axis=>bits.reduce((s,b,i)=>s+(b!==Number(axis?i%5===2:Math.floor(i/5)===2)),0);
 const a=score(0),b=score(1);
 const title=rare?t('هل تكفي الدقة؟','Is accuracy enough?'):scatter?t('ارسم بياناتك','Plot your data'):t('كيف يرى المصنّف؟','How does a classifier see?');
 const result=rare?t('الدقة '+(100-count)+'٪ · اكتشف ٠ من '+count,'Accuracy '+(100-count)+'% · detected 0 of '+count):scatter?line?'ŷ = '+line[0].toFixed(2)+'x '+(line[1]<0?'− ':'+ ')+Math.abs(line[1]).toFixed(2):t('اختر نقطتين بموقعين أفقيين مختلفين','Choose two different x positions'):a===b?t('تعادل بين القالبين','Both templates tie'):a<b?t('الأقرب خط أفقي','Closer to horizontal'):t('الأقرب خط عمودي','Closer to vertical');
 async function share(native){
  const c=document.createElement('canvas');c.width=1080;c.height=1080;
  const g=c.getContext('2d');g.fillStyle='#031630';g.fillRect(0,0,1080,1080);
  function label(s,y,size,color){g.fillStyle=color;g.font='bold '+size+'px "Enad Display 03",Arial';g.textAlign='center';g.direction=ar&&!scatter?'rtl':'ltr';g.fillText(s,540,y,980)}
  label(title,118,58,'#fff');
  const img=new Image(),url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(chart.current)],{type:'image/svg+xml'}));
  try{img.src=url;await img.decode();g.drawImage(img,90,165,900,540)}finally{URL.revokeObjectURL(url)}
  label(result,800,50,'#61e9ff');
  if(rare)label(t('المصنّف يقبل كل الرسائل. البرتقالي يشير إلى الرسائل المزعجة.','All messages accepted. Orange marks spam.'),886,30,'#fff');label('ENAD LAB   /   enadalruqi.sa',993,34,'#fff');
  const file=new File([await new Promise(done=>c.toBlob(done))],'enad-lab.png',{type:'image/png'});
  if(native&&navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
  const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 function add(x,y){plot(old=>[...old.slice(-99),[x,y]]);if(pts.length===1)cue('thumb')}
 return <div className="studio11">
 <h3>{title}</h3>
 <p>{rare?t('من كل ١٠٠ رسالة، غيّر عدد الرسائل المزعجة بالبرتقالي. النموذج يقبل كل الرسائل، فكم رسالة مزعجة يكتشف؟','Orange dots are spam. Change their count out of 100. If a model accepts every message, how much spam does it catch?'):scatter?t('المس الشبكة لإضافة نقطة وإعادة حساب خط الانحدار.','Tap the grid to add a point and refit the line.'):t('بدّل المربعات. نقارن الصورة بقالبين لخط يمر بالمنتصف ونختار الأقل اختلافًا.','Toggle pixels. We compare two centred line templates and choose the one with fewer mismatches.')}</p>
 <svg xmlns="http://www.w3.org/2000/svg" ref={chart} width="400" height="240" viewBox="0 0 400 240" onClick={e=>{if(!scatter)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.current.getScreenCTM().inverse());add(p.x,240-p.y)}} style={{cursor:rare?'default':'crosshair'}}>
 {rare?Array.from({length:100},(_,i)=><circle key={i} cx={92+i%10*24} cy={12+24*Math.floor(i/10)} r="8" fill={i<count?'#ffb553':'#61e9ff'}/>):scatter?<>{Array.from({length:11},(_,i)=><path key={i} d={'M'+40*i+' 0v240M0 '+24*i+'h400'} stroke="#234464"/>)}
 {line&&<line x1="0" x2="400" y1={240-line[1]} y2={240-line[1]-400*line[0]} stroke="#ffb553" strokeWidth="3"/>}
 {pts.map(([x,y],i)=><circle key={i} cx={x} cy={240-y} r="6" fill="#61e9ff"/>)}</>:bits.map((v,i)=><rect key={i} x={82+i%5*48} y={4+Math.floor(i/5)*48} width="40" height="40" rx="7" fill={v?'#61e9ff':'#294460'} role="button" tabIndex="0" aria-label={String(i+1)} aria-pressed={!!v} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();draw(pixels^(1<<i))}}} onClick={()=>{draw(pixels^(1<<i));cue('interest')}}/>)}</svg>
 {rare?<label>{t('رسائل مزعجة','Spam')} · {count}<input dir="ltr" type="range" min="1" max="99" value={count} onChange={e=>set(+e.target.value)} onPointerUp={()=>cue('interest')}/></label>:scatter?<form onSubmit={e=>{e.preventDefault();add(+e.target.elements.x.value,+e.target.elements.y.value)}} dir="ltr">{['x','y'].map((k,i)=><label key={k}>{k} <input name={k} required type="number" min="0" max={i?240:400} defaultValue={i?120:200}/></label>)}<button>{t('أضف','Add')}</button></form>:<small>{t('اختلافات القالب الأفقي','Horizontal errors')} {a} · {t('العمودي','Vertical')} {b}</small>}
 <output dir={scatter&&line?'ltr':undefined}>{result}</output>
 <div>{scatter&&<button disabled={!pts.length} onClick={()=>plot(pts.slice(0,-1))}>{t('تراجع','Undo')}</button>}<button onClick={()=>{set(5);plot([]);draw(0b0010000100111110010000100)}}>{t('إعادة ضبط','Reset')}</button>
 <button disabled={scatter&&!line} onClick={()=>share(true)}>{t('شارك النتيجة','Share result')} ↗</button><button disabled={scatter&&!line} onClick={()=>share(false)}>{t("حفظ الصورة","Save PNG")}</button></div></div>
}
