
import React,{useState,useEffect} from 'react';
const chapters={
 top:['البداية','Start','من هو عناد؟','Who is Enad?'],
 intro:['التصنيف','Classification','كيف يختار KNN الفئة؟','How does KNN classify points?'],
 lab:['المختبر','Lab','وش الفرق بين التصنيف والانحدار؟','Classification or regression?'],
 about:['نبذة','About','وش مهارات عناد؟','What are Enad’s skills?'],
 journey:['الرحلة','Journey','وين درس عناد؟','Where did Enad study?'],
 experience:['الخبرات','Experience','وش كانت مهام عناد في تجمع الطائف الصحي؟','What did Enad do at Taif Health Cluster?'],
 work0:['بيان','Bayan','كيف يعمل مشروع بيان؟','How does Bayan work?'],
 work1:['الزهايمر','Alzheimer’s','وش يعني رقم 99.14٪ في البحث؟','What does 99.14% mean in the study?'],
 work2:['رصد الطرق','Roads','وش يرصد نموذج YOLO11؟','What does YOLO11 detect?'],
 mateen:['متين','Mateen','وش يجهّز متين لعضو هيئة التدريس؟','What does Mateen produce for instructors?'],
 work3:['الاسترجاع','RAG','كيف يعمل مشروع RAG؟','How does the RAG pipeline work?'],
 tiktok:['المقاطع','Videos','وش يشرح عناد في المقاطع؟','What are the videos about?'],
 achievements:['الأبحاث','Research','أي نموذج حقق دقة 99.14٪؟','Which model reached 99.14%?'],
 education:['التعليم','Education','وش تخصص عناد في الماجستير؟','What was Enad’s master’s degree?'],
 bayan:['تجربة بيان','Bayan demo','كيف أتوقع نمو الأرباح في التجربة؟','How do I try the earnings demo?'],
 projects:['المشاريع','Projects','وش أبرز مشاريع عناد؟','What are Enad’s featured projects?'],
 articles:['المقالات','Articles','وش أحدث مقال معروض؟','What is the latest article here?'],
 contact:['التواصل','Contact','كيف أتواصل مع عناد؟','How can I contact Enad?']
};
const routes=[
 ['دقيقة مع عناد','One minute with Enad','about experience work0 achievements lab contact'],
 ['أبي أتعاون معك','Collaborate','achievements work1 mateen contact'],
 ['أبي أوظفك','Hire Enad','about experience work0 education contact'],
 ['باحث','Researcher','work1 achievements work2 contact'],
 ['أبي أتعلم منك','Learn','intro lab tiktok articles'],
 ['استعراض المشاريع','Projects','work0 work1 work2 work3 mateen bayan projects']
];
const hints={
 about:['تعرّف على المهارات ومجالات الاهتمام.','Review skills and interests.'],
 experience:['افتح أي منصب لاستعراض المهام.','Expand a role to see responsibilities.'],
 work0:['قارن أداء بيان بخط الأساس.','Compare Bayan with its baseline.'],
 education:['راجع الدرجات والشهادات.','Review degrees and certificates.'],
 contact:['حمّل السيرة أو تواصل مباشرة.','Download the CV or get in touch.'],
 work1:['جرّب تغيير شدة خريطة التفسير.','Adjust the illustrative heat map.'],
 achievements:['استعرض الأوراق وانسخ الاستشهاد.','Browse papers and copy citations.'],
 work2:['لاحظ مواضع الحفر في الصور.','Inspect the pothole detections.'],
 intro:['أضف نقطة وغيّر عدد الجيران.','Add a point and change the neighbour count.'],
 lab:['اسحب نقطة وشاهد تغيّر خط الانحدار.','Drag a point to refit the line.'],
 tiktok:['اختر مقطعًا للتعلّم.','Choose a short lesson.'],
 articles:['اختر مقالًا للتعمّق.','Pick an article for further reading.'],
 mateen:['بدّل بين ملفات المقرر والنتائج.','Switch between course files and results.'],
 work3:['تتبّع خطوات الاسترجاع.','Step through retrieval.'],
 bayan:['توقّع النتيجة وقارنها بالنموذج.','Compare your forecast with the model.'],
 projects:['افتح التفاصيل وروابط الكود.','Explore the code and details.']
};
export const cue=detail=>window.dispatchEvent(new CustomEvent('enad-cue',{detail}));
export function useGuide(ar,dialog){
 const [section,mark]=useState('top'),[tour,set]=useState(null),[menu,show]=useState(false),[saved,save]=useState(null),[focus,quiet]=useState(false);
 const [progress,percent]=useState(0),[target,link]=useState('');
 const [compact,compactMode]=useState(false);
 useEffect(()=>{try{compactMode(localStorage.getItem('compact9')==='1')}catch{}},[]);
 function toggleCompact(){
   compactMode(!compact);
   try{localStorage.setItem('compact9',compact?'0':'1')}catch{}
 }
 const l=ar?0:1;
 const label=id=>chapters[id]?.[l];
 const jumps=id=>{const e=document.getElementById(id);if(!e)return;
 dialog.current?.close();show(false);
 const far=Math.abs(e.getBoundingClientRect().top)>innerHeight*1.35;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('lite');
 const top=Math.max(0,scrollY+e.getBoundingClientRect().top-(id==='top'?0:70));
 window.scrollTo({top,behavior:far||still?'instant':'smooth'});
 if(!still&&e.matches('.work'))e.animate([{boxShadow:'0 0 0 3px var(--accent)'},{boxShadow:'0 0 0 3px transparent'}],{duration:2000});
 if(far&&!still)e.animate([{opacity:.62},{opacity:1}],{duration:310,easing:'ease-out'});
 };
 useEffect(()=>{
  try{const old=localStorage.getItem('reading7');if(old&&chapters[old]&&document.getElementById(old))save(old)}catch{}
  const els=[...document.querySelectorAll("[id]")].filter(el=>el.id!=="top"&&Object.hasOwn(chapters,el.id));
  let frame,delay,last,lastPercent;
  function update(){
   frame=0;const max=document.documentElement.scrollHeight-innerHeight;
   const p=Math.min(1,Math.max(0,scrollY/Math.max(1,max)));const value=Math.round(100*p);
   if(value!==lastPercent){lastPercent=value;percent(value)}
   let id='top';
   if(p>.985)id='contact';
   else if(els[0]?.getBoundingClientRect().top<=innerHeight*.48)for(let i=els.length-1;i>=0;i--){
     if(els[i].getBoundingClientRect().top<=innerHeight*.48){id=els[i].id;break}
   }
   if(id!==last){mark(id);last=id;clearTimeout(delay);if(id!=='top')delay=setTimeout(()=>{try{localStorage.setItem('reading7',id)}catch{}},1000)}
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return ()=>{clearTimeout(delay);cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.documentElement.classList.remove('reading7','tour7')}
 },[]);
 function start(i){
  const stops=routes[i][2].split(' ').filter(id=>document.getElementById(id));
  set({stops,pos:0,timed:i===0});jumps(stops[0]);document.documentElement.classList.add('tour7')
 }
 function stop(){set(null);document.documentElement.classList.remove('tour7')}
 function next(n){if(n>=tour.stops.length)return stop();set({...tour,pos:n});jumps(tour.stops[n])}
 function reading(on){stop();dialog.current?.close();show(false);quiet(on);document.documentElement.classList.toggle('reading7',on)}
 useEffect(()=>{function key(e){if(e.key==='Escape'&&!dialog.current?.open){if(focus)reading(false);else stop()}}
 window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[focus]);
 useEffect(()=>{
  if(!tour?.timed||tour.paused)return;
  const pause=()=>set(old=>old?.timed?{...old,paused:true}:old);
  const events=['touchmove','wheel'];
  events.forEach(k=>window.addEventListener(k,pause,{passive:true}));
  let timer;
  function schedule(){clearTimeout(timer);if(!document.hidden)timer=setTimeout(()=>next(tour.pos+1),10000)}
  schedule();document.addEventListener('visibilitychange',schedule);
  return()=>{events.forEach(k=>window.removeEventListener(k,pause));clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)}
 },[tour]);
 const map=['top','intro','lab','about','journey','experience','work0','achievements','education','projects','contact'];
 const active=map.includes(section)?section:section==='articles'?'projects':'work0';
 const current=tour?.stops[tour.pos];
 const bar=<><nav className="map11" aria-label={ar?'خريطة الصفحة':'Page map'}>{map.map(id=><button key={id} title={label(id)} aria-label={label(id)} aria-current={active===id?'location':undefined} onClick={()=>jumps(id)}/>)}</nav>{focus?<button className="exit7" onClick={()=>reading(false)}>{ar?'إنهاء التركيز':'Exit focus'}</button>:tour?
 <div className="tourbar" role="region" aria-label={ar?'الجولة':'Tour'}>
 <button className="end7" onClick={stop} aria-label={ar?'إنهاء الجولة':'Exit tour'}>×</button>
 <div className="hint7" aria-live="polite"><button onClick={()=>jumps(current)}><bdi dir="ltr">{tour.pos+1} / {tour.stops.length}</bdi> · {label(current)}</button><small>{hints[current][l]}</small></div>
 {tour.timed&&<button className="pause11" onClick={()=>set({...tour,paused:!tour.paused})} aria-label={tour.paused?(ar?'استئناف':'Resume'):(ar?'إيقاف مؤقت':'Pause')}>{tour.paused?'▶':'Ⅱ'}</button>}
 <button disabled={!tour.pos} onClick={()=>next(tour.pos-1)}>{ar?'السابق':'Back'}</button>
 <button className="next7" onClick={()=>next(tour.pos+1)}>{tour.pos===tour.stops.length-1?(ar?'إنهاء':'Finish'):(ar?'التالي':'Next')}</button></div>:
 <div className="progress7" aria-hidden="true"><span>{label(section)}</span><b dir="ltr">{progress}%</b></div>}</>;
 const panel=menu?<div className="routes7"><h3>{ar?'وش حاب تعرف عن عناد؟':'What brings you here?'}</h3>
 {routes.map(([a,b,ids],i)=><button key={i} onClick={()=>start(i)}><b>{ar?a:b}</b><small>{ids.split(' ').map(label).join(' · ')}</small></button>)}<button onClick={()=>show(false)}>{ar?'رجوع للأسئلة':'Back to questions'}</button></div>:
 <div className="options7"><button className="take7" onClick={()=>show(true)}>{ar?'خذني بجولة':'Take a tour'} ↗</button><button onClick={()=>reading(true)}>{ar?'وضع التركيز':'Focus mode'}</button><button className="compact9" aria-pressed={compact} onClick={toggleCompact}>{compact?(ar?'إظهار الاسم':'Show name'):(ar?'تصغير المساعد':'Compact assistant')}</button>{saved&&saved!==section&&<button onClick={()=>{jumps(saved);save(null)}}>{ar?'أكمل من':'Resume'} · {label(saved)}</button>}</div>;
 const companions={
 top:['projects','achievements'],about:['experience','education'],journey:['experience','about'],
 intro:['lab','work1'],lab:['intro','tiktok'],experience:['education','work0'],work0:['bayan','projects'],
 work1:['achievements','intro'],work2:['projects','work1'],work3:['projects','articles'],bayan:['work0','lab'],
 mateen:['education','projects'],projects:['mateen','work0'],articles:['work3','tiktok'],achievements:['work1','education'],
 tiktok:['lab','articles'],education:['about','experience'],contact:['about','experience']
 };
 const questions=[section,...companions[section]].map(id=>[chapters[id][2+l],id]);
 const related=target&&chapters[target]&&<button className="go7" onClick={()=>jumps(target)}>{ar?'انتقل إلى':'Go to'} {label(target)} ↓</button>;
 const prompts=Object.entries(chapters).map(([id,entry])=>[entry[2+l],id]);
 return {compact,prompts,section,bar,panel,menu,show,questions,related,link,label};
}
