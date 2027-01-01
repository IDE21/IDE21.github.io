import React,{useState} from 'react';
const colors=['#61e9ff','#ffbf60','#c8a1ff'];
const points=Array.from({length:48},(_,i)=>[80+112*(i%3)+Math.sin(i*17)*44,65+104*(i%2)+Math.cos(i*4)*34]);
function cluster(n,step){
 let centers=[[44,42],[129,50],[280,210]].slice(0,n);
 for(let k=0;;k++){
  const groups=points.map(([x,y])=>{
   const d=centers.map(([a,b])=>(a-x)**2+(b-y)**2);
   return d.indexOf(Math.min(...d))
  });
  if(k===step)return {centers,groups};
  centers=centers.map((c,j)=>{
   const group=points.filter((_,i)=>groups[i]===j);
   return group.length?[0,1].map(a=>group.reduce((s,p)=>s+p[a],0)/group.length):c
  });
 }
}
function Clusters({ar}){
 const [n,count]=useState(3),[step,set]=useState(0);
 const {centers,groups}=cluster(n,step);
 return <><svg viewBox="0 0 400 240" role="img" aria-label={ar?'تجمّعات النقاط ومراكزها':'Point groups and centroids'}>
 {points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill={colors[groups[i]]}/>)}
 {centers.map(([x,y],j)=><g key={j} style={{transform:'translate('+x+'px,'+y+'px)'}}><circle r="10" stroke={colors[j]} strokeWidth="3" fill="#031630"/><path d="M-5 0H5M0 -5V5" stroke="#fff" strokeWidth="2"/></g>)}</svg>
 <div className="row10">{[2,3].map(k=><button key={k} aria-pressed={n===k} onClick={()=>{count(k);set(0)}}>K = {k}</button>)}<button onClick={()=>set((step+1)%7)}>{step===6?(ar?'إعادة':'Reset'):(ar?'خطوة':'Step')+' '+(step+1)}</button></div>
 <p>{ar?'كل خطوة تنقل المركز إلى متوسط نقاطه، ثم تُسند كل نقطة لأقرب مركز.':'Each step moves centres to group means and reassigns points to their nearest centre.'}</p></>
}
function Fit({ar}){
 const [complexity,set]=useState(0);
 const trend=x=>.23+.53*x,noise=[.15,-.16,.12,-.18,.14,-.1,.1];
 function predict(x){
  const i=Math.min(5,Math.floor(6*x)),f=x*6-i;
  return trend(x)+complexity/100*(noise[i]*(1-f)+noise[i+1]*f)
 }
 const train=noise.map((e,i)=>[i/6,trend(i/6)+e]);
 const test=Array.from({length:6},(_,i)=>[(i+.32)/6,trend((i+.32)/6)]);
 const error=data=>Math.sqrt(data.reduce((a,[x,y])=>a+(predict(x)-y)**2,0)/data.length).toFixed(3);
 return <><svg viewBox="0 0 400 220" role="img" aria-label="RMSE">
 <polyline stroke="#fff" fill="none" strokeWidth="2" points={train.map(([x])=>[25+350*x,210-200*predict(x)].join(',')).join(' ')}/>
 {[train,test].map((data,j)=>data.map(([x,y],i)=><circle key={j+'-'+i} fill={colors[j]} cx={25+350*x} cy={210-200*y} r="6"/>))}</svg>
 <div className="row10" dir="ltr"><span style={{color:colors[0]}}>{ar?'تدريب':'Train'} {error(train)}</span><span style={{color:colors[1]}}>{ar?'اختبار':'Test'} {error(test)}</span></div>
 <label>{ar?'مدى مطابقة ضوضاء التدريب':'Fit to training noise'} · {complexity}%<input type="range" value={complexity} onChange={e=>set(+e.target.value)}/></label>
 <p>{ar?'مثال مصنوع لفرط التعلّم. راقب كيف ينخفض جذر متوسط مربع الخطأ للتدريب بينما يرتفع للاختبار.':'Synthetic example. Fitting noise lowers training RMSE but raises test RMSE.'}</p></>
}
function Tree({ar}){
 const [a,choose]=useState(null),[b,decide]=useState(null);
 const questions=ar?['هل البيانات مصنّفة؟','هل الهدف قيمة مستمرة؟','هل تبحث عن مجموعات؟']:['Are labels available?','Is the target continuous?','Looking for groups?'];
 const opts=(v,change)=><div className="row10">{[true,false].map(x=><button key={String(x)} aria-pressed={v===x} onClick={()=>change(x)}>{x?(ar?'نعم':'Yes'):(ar?'لا':'No')}</button>)}</div>;
 const i=a?(b?0:1):(b?2:3);
 return <><p>{ar?'شجرة قرار مبسطة لاختيار نوع التحليل':'Example decision tree for choosing an analysis'}</p>
 <strong>{questions[0]}</strong>{opts(a,x=>{choose(x);decide(null)})}
 {a!==null&&<><strong>↓　{questions[a?1:2]}</strong>{opts(b,decide)}</>}
 {b!==null&&<output>↓　{(ar?['انحدار','تصنيف','تجميع','تحليل استكشافي']:['Regression','Classification','Clustering','Exploratory analysis'])[i]}</output>}</>
}
function Tokens({ar}){
 const [text,set]=useState(ar?'البيانات تحكي قصة!':'Data tells a story!');
 const tokens=text.match(/[\p{L}\p{M}\p{N}]+|[^\s]/gu)||[];
 return <><label>{ar?'اكتب جملة':'Type a sentence'}<textarea value={text} dir="auto" maxLength={160} onChange={e=>set(e.target.value)}/></label>
 <output>{tokens.length} {ar?'وحدة':'tokens'}</output><div className="row10" dir="auto">{tokens.map((x,i)=><bdi key={i} style={{color:colors[i%3]}}>{x}</bdi>)}</div>
 <p>{ar?'نقسم الكلمات وعلامات الترقيم هنا. قد تقسم نماذج اللغة الكلمة نفسها إلى وحدات أصغر.':'Here words and punctuation are separated. Language models may split a word into smaller units.'}</p></>
}
const demos=[Tree,Fit,Clusters,Tokens];
export function ExtraLab({ar,mode}){
 const Component=demos[mode-2];
 return <div className="extra10" key={mode}><Component ar={ar}/></div>
}
