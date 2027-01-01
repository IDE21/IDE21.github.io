import {EndMark} from "./EndMark.jsx";
import Studio from './Studio.jsx';
import {ExtraLab} from "./Lab10.jsx";
import {Trial} from "./V8.jsx";
import React,{useState,useEffect,useRef} from 'react';

import shape from './sa.json';
const cities=[[39.2,21.49,'جدة','Jeddah','جامعة جدة','University of Jeddah','2018 – 2023','uj.png'],[46.7,24.7,'الرياض','Riyadh','مدينة الملك فهد الطبية','King Fahad Medical City','2022'],[40.42,21.27,'الطائف','Taif','جامعة الطائف','Taif University','2023 – 2025','tu.png'],[39.83,21.43,'مكة','Makkah','جامعة أم القرى','Umm Al-Qura University','2026','uqu.svg']];
export function Journey({ar}){
 const [k,set]=useState(0),c=cities[k],point=([x,y])=>[18*(x-34)+14,(33-y)*18+18];
 const path='M'+shape.map(point).join('L')+'Z';
 return <section className="duo" id="journey"><div><small>02　/　SA</small><h2>{ar?'رحلتي في السعودية':'My journey in Saudi Arabia'}</h2>
 <div className="choices">{cities.map((d,i)=><button key={i} aria-pressed={i===k} onClick={()=>set(i)}>{d[ar?2:3]}</button>)}</div>
 <div className="institution" key={k}>{c[7]&&<img src={'/'+c[7]} alt=""/>}<div>{c[ar?4:5]}<br/><b dir="ltr">{c[6]}</b></div></div></div>
 <svg viewBox="0 0 440 370" className="map" aria-label={c[ar?2:3]}><defs><linearGradient id="land" x2="1" y2="1"><stop stopColor="#0769c9"/><stop offset="1" stopColor="#032757"/></linearGradient></defs>
 {Array.from({length:11},(_,i)=><path key={i} d={path} transform={'translate(0 '+(10-i)+')'} fill={i===10?'url(#land)':'#003482'} stroke={i===10?'#61e9ff':'#0052a0'}/>)}
 {cities.slice(1).map((d,i)=>{const a=point(cities[i]),b=point(d);return <path key={i} d={'M'+a+' Q'+(a[0]+b[0])/2+' '+(Math.min(a[1],b[1])-66)+' '+b} fill="none" stroke="#61e9ff" strokeDasharray="5 4" className="fly route5"/>})}
 {cities.map((d,i)=>{const [x,y]=point(d);return <circle key={i} cx={x} cy={y} r={i===k?6:3} fill={k===i?'#ffb553':'white'} onClick={()=>set(i)}/>})}
 <circle key={k} className="pulse5" cx={point(c)[0]} cy={point(c)[1]} r="7" fill="none" stroke="#ffbd59"/><text x={point(c)[0]} y={point(c)[1]+29} textAnchor="middle" fill="white" fontSize="15">{c[ar?2:3]}</text></svg></section>
}
export function Lab({ar}){
 const [pts,set]=useState([1,3,2,5,4,7,6]),[nodes,change]=useState(4),[value,input]=useState(.65),[mode,toggle]=useState(0),[depth,stack]=useState(1);
 const active=mode===1;
 const avg=pts.reduce((a,b)=>a+b)/7,m=pts.reduce((a,b,i)=>a+(i-3)*b,0)/28;
 const layers=[[value,1-value]];
 for(let d=0;d<depth;d++){
   const prev=layers[d];
   layers.push(Array.from({length:nodes},(_,i)=>Math.max(0,prev.reduce((acc,x,j)=>acc+x*Math.cos(i+j*1.7+d),0)/Math.sqrt(prev.length)+.19)));
 }
 const result=1/(1+Math.exp(2-layers[depth].reduce((a,b)=>a+b,0)));
 layers.push([result]);
 const xy=(l,i)=>[40+320*l/(depth+1),240*(i+1)/(layers[l].length+1)];
 return <section className="duo" id="lab"><div><small dir="ltr">ENAD LAB　/　0{mode+1}</small><h2>{ar?'مختبر عناد':'Enad Lab'}</h2>
 <div className="choices">{(ar?['الانحدار','شبكة عصبية','شجرة القرار','فرط التعلّم','التجميع','تقسيم النص','الدقة','ارسم بياناتك','تصنيف الصور']:['Regression','Neural net','Decision tree','Overfitting','K-Means','Tokens','Accuracy','Plot data','Image classifier']).map((n,i)=><button key={i} onClick={()=>toggle(i)} aria-pressed={mode===i}>{n}</button>)}<a href="#intro">KNN ↑</a></div>
 {mode<2&&<><p>{active?(ar?'غيّر المدخل وعدد العصبونات وراقب ناتج شبكة تجريبية بأوزان ثابتة.':'Adjust inputs and units in this fixed-weight demo.'):(ar?'اسحب النقاط رأسيًا وشاهد كيف يتغيّر خط الانحدار.':'Drag points vertically to refit the line.')}</p>
 <div className="lab-controls">{active?<><label>{ar?'الطبقات المخفية':'Hidden layers'} {depth}<input type="range" min="1" max="4" value={depth} onChange={e=>stack(+e.target.value)}/></label><label>{ar?'العصبونات':'Units'} {nodes}<input type="range" min="2" max="8" value={nodes} onChange={e=>change(+e.target.value)}/></label><label>{ar?'المدخل':'Input'} {value}<input type="range" min="0" max="1" step=".01" value={value} onChange={e=>input(+e.target.value)}/></label></>:<button onClick={()=>set([1,3,2,5,4,7,6])}>{ar?'إعادة ضبط':'Reset'} ↺</button>}</div></>}</div>
 {mode>=6?<Studio key={mode} ar={ar} mode={mode}/>:mode>=2?<ExtraLab ar={ar} mode={mode}/>:<div className="labview" dir="ltr"><svg key={String(active)} viewBox="0 0 400 240">{active?layers.map((col,l)=>col.map((v,i)=>{const [x,y]=xy(l,i);return <g key={i}>{layers[l+1]?.map((_,j)=><line className="fly" key={j} strokeDasharray="6 5" stroke="#61e9ff" opacity={.2+.8*v} x1={x} y1={y} x2={xy(l+1,j)[0]} y2={xy(l+1,j)[1]}/>)}<circle cx={x} cy={y} r="10" fill={l===depth+1?'#ffaa48':'#61e9ff'}/></g>})):<>
 <line x1="32" x2="368" y1={216-24*(avg-3*m)} y2={216-24*(avg+3*m)} stroke="#ffb553" strokeWidth="3"/>
 {pts.map((v,i)=><circle key={i} cx={32+i*56} cy={216-v*24} r="11" fill="#61e9ff" style={{touchAction:'none',cursor:'grab'}} onPointerDown={e=>{e.target.dataset.y=e.clientY;e.target.setPointerCapture(e.pointerId)}} onPointerUp={e=>{if(Math.abs(e.clientY-e.target.dataset.y)>14)window.dispatchEvent(new CustomEvent("enad-cue",{detail:"thumb"}))}} onPointerMove={e=>{if(!e.target.hasPointerCapture(e.pointerId))return;const y=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.target.getScreenCTM().inverse()).y;set(pts.map((p,j)=>i===j?Math.max(0,Math.min(8,(216-y)/24)):p))}}/>)}</>}</svg>
 <b>{active?'σ = '+result.toFixed(3):'ŷ = '+m.toFixed(2)+'x + '+(avg-3*m).toFixed(2)}</b></div>}</section>
}
export function Brain({level}){
 const ref=useRef(),val=useRef(level);val.current=level;
 useEffect(()=>{
 if(matchMedia('(pointer:coarse), (prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('lite'))return;
 const canvas=ref.current;
 let dispose,cancelled=false;
 const preload=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return;
 preload.disconnect();
 import('./volume').then(({engine})=>{if(!cancelled)dispose=initialize(engine)}).catch(()=>{});
 },{rootMargin:'600px 0px'});
 preload.observe(canvas);
 return ()=>{cancelled=true;preload.disconnect();dispose?.()};
 function initialize(T){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,50);
 renderer.setSize(550,550,false);cam.position.z=6;
 const group=new T.Group();scene.add(group);const light=new T.DirectionalLight(0xffffff,3);light.position.set(2,4,3);scene.add(light,new T.AmbientLight(0xa8caff,.9));
 for(const side of [-1,1]){
 const g=new T.SphereGeometry(1,128,96),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i),d=1-.085*Math.pow(Math.cos(10*x+3*Math.sin(y*6)+Math.sin(6*z))*Math.sin(7*y+4*z+Math.cos(9*x)),4);
 a.setXYZ(i,x*.87*d,y*1.16*d,z*1.32*d)}
 g.computeVertexNormals();
 const part=new T.Mesh(g,new T.MeshPhongMaterial({color:0x72afef,shininess:22}));part.position.x=side*.88;group.add(part);
 const heat=new T.Mesh(new T.SphereGeometry(.38,36,22),new T.MeshBasicMaterial({color:0xff8035,transparent:true}));heat.position.set(side*.86,side*.41,1.12);group.add(heat)}
 let frame,visible=false,region=null;
 const highlight=e=>{region=e.detail};
 window.addEventListener('region8',highlight);
 function draw(time){if(!visible)return;group.rotation.y=document.documentElement.classList.contains("reading7")?0:.6*Math.sin(time*.00045);group.rotation.x=-.25;group.children.forEach(m=>{if(m.material.transparent)m.material.opacity=val.current/100*(region===null||region===Number(m.position.x>0)?1:.12)});renderer.render(scene,cam);frame=requestAnimationFrame(draw)}
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(frame);if(visible)frame=requestAnimationFrame(draw)});io.observe(canvas);
 canvas.classList.add('live');
 return ()=>{window.removeEventListener("region8",highlight);io.disconnect();cancelAnimationFrame(frame);group.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});renderer.dispose()}
 }
 },[]);return <canvas ref={ref} className="brain"/>
}
export function Finale({ar}){
 const ref=useRef(),text=ar?'كل شيء يبدأ ببيانات.':'It starts with data.';
 useEffect(()=>{
 if(matchMedia('(pointer:coarse), (max-width:930px), (prefers-reduced-motion:reduce)').matches)return;
 const el=ref.current,g=el.getContext('2d',{willReadFrequently:true});let id,dead=false;
 if(!g||!document.fonts)return;
 document.fonts.ready.then(()=>{
 if(dead)return;g.font='700 88px "Enad Display 03",Inter,Arial';g.textAlign='center';g.fillText(text,600,140);
 const a=g.getImageData(0,0,1200,220).data,pts=[];
 for(let x=0;x<1200;x+=3)for(let y=0;y<220;y+=3)if(a[4*(y*1200+x)+3]>100)pts.push([x,y,Math.random()*6.28]);
 function draw(t){const r=el.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const p=document.documentElement.classList.contains("reading7")?1:Math.min(1,Math.max(0,(innerHeight-r.top)/(.36*innerHeight)));
 g.clearRect(0,0,1200,220);for(const [x,y,v] of pts){g.fillStyle=v>4?'#61e9ff':'#effaff';g.fillRect(x+180*Math.cos(v+t*.0005)*(1-p),y+94*Math.sin(v+t*.001)*(1-p),2.6,2.6)}
 }
 function update(){cancelAnimationFrame(id);id=requestAnimationFrame(draw)}
 el.refresh=update;update();window.addEventListener('scroll',update,{passive:true})});
 return ()=>{dead=true;cancelAnimationFrame(id);window.removeEventListener('scroll',el.refresh)}
 },[ar]);return <section className="finale"><EndMark/><p className="closing-text">{text}</p><canvas ref={ref} width="1200" height="220" aria-label={text}/><h2>{ar?'وش قصتك أنت؟':'What’s your story?'}</h2><a href="#contact">{ar?'خلّنا نتكلم':'Let’s talk'} ↓</a></section>
}
export function Flow({ar}){
 const [i,set]=useState(0),p=window.SITE.projects.find(p=>p.repo==='RAG-Pipeline-Development');
 return <article className="work" id="work3"><div><small>04 / 05　·　RAG</small><h3>{p[ar?'ar':'en'][0]}</h3><p>{p[ar?'ar':'en'][1]}</p><a href={'https://github.com/IDE21/'+p.repo}>GitHub ↗</a><Trial i={3} ar={ar}/></div>
 <div className="visual flow"><div className="tokens5" aria-hidden="true" data-step={i}>{Array.from({length:48},(_,j)=>{
 const x=[(j%8)*7+Math.floor(j/24)*120, j%16*11, (j%8)*9+(j<24?0:105),j%12*12][i];
 const y=[Math.floor(j%24/8)*14,Math.floor(j/16)*22+Math.sin(j*4)*8,Math.floor(j%24/8)*15+Math.sin(j)*5,Math.floor(j/12)*13][i];
 return <i key={j} style={{left:x,top:y+10,transitionDelay:j*6+'ms',opacity:i===2&&j<24?.18:1}}/>})}</div><small>RAG　 /　0{i+1}</small><h3 key={i}>{['PDF · HTML','[ 0.12, −0.39, … ]','FAISS · Top K','FLAN-T5 → [1]'][i]}</h3><p>{(ar?['تجميع النصوص','مثال لتمثيل عددي','استرجاع المقاطع الأقرب','توليد الجواب مع مصدره']:['Documents','Example vector','Retrieval','Grounded answer'])[i]}</p><button onClick={()=>set((i+1)%4)}>{ar?'الخطوة التالية':'Next step'} ←</button></div></article>
}

export function Mateen({ar}){
 const [step,select]=useState(0);
 const project=window.SITE.projects.find(p=>p.repo==='mateen');
 if(!project)return null;
 const [title,copy]=project[ar?'ar':'en'];
 const tabs=ar?['ملفات المقرر','النتائج']:['Course files','Results'];
 return <article className="work" id="mateen">
 <div><small dir="ltr">05 / 05　·　MATEEN</small><h3>{title}</h3><p>{copy}</p>
 <a href="https://github.com/IDE21/mateen">GitHub ↗</a>
 <a href="https://github.com/IDE21/mateen/releases/latest">{ar?'تنزيل لويندوز وماك':'Windows & Mac downloads'} ↗</a><Trial i={4} ar={ar}/></div>
 <div className="visual mateen-demo">
 <img key={step} width="1024" height="720" src={step?'/projects/mateen-results.png':'/projects/mateen.png'} alt={title+' · '+tabs[step]}/>
 <div>{tabs.map((name,i)=><button key={name} aria-pressed={step===i} onClick={()=>select(i)}>{name}</button>)}</div>
 </div></article>
}
