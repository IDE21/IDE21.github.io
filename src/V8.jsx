import React,{useState,useRef,useEffect} from 'react';
import {cue} from './Guide.jsx';
const S=window.SITE;
export const featured=[...S.showcase.map(p=>p.repo),'RAG-Pipeline-Development','mateen'];
const projects=featured.map(repo=>S.projects.find(p=>p.repo===repo));
const ids=['work0','work1','work2','work3','mateen'];
export function Share({p,ar}){
 const [copied,set]=useState(false);
 const path=(ar?'/':'/en/')+'p/'+p.repo+'/';
 const url='https://enadalruqi.sa'+path;
 return <><a className="study10" onClick={e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||document.documentElement.matches('.lite,.reading7'))return;
 const title=e.currentTarget.closest('.proj,.work')?.querySelector('.proj-name,h3');
 if(title){title.style.viewTransitionName='project-title';window.addEventListener('pageshow',()=>title.style.removeProperty('view-transition-name'),{once:true})}
 }} href={path}>{ar?'دراسة المشروع':'Case study'} ↗</a><button className="sub8" onClick={async()=>{
 try{if(navigator.share)await navigator.share({title:p[ar?'ar':'en'][0],url});
 else{await navigator.clipboard.writeText(url);set(true)}}
 catch(e){if(e.name!=='AbortError')prompt(ar?'انسخ الرابط':'Copy link',url)}
 }}>{copied?(ar?'نُسخ الرابط':'Copied'):(ar?'مشاركة':'Share')} ↗</button></>
}
function Course({ar}){
 const [result,set]=useState(null);
 const serial=useRef(0);
 const checks=[
 ['مخرجات التعلّم','Learning outcomes',/مخرج|نواتج|outcome|\bCLO/i],
 ['طرق التقييم','Assessment',/تقييم|تقويم|اختبار|assessment|exam/i],
 ['الساعات المعتمدة','Credits',/ساع|credit/i],
 ['محتوى المقرر','Course topics',/موضوع|محتو|topic|syllabus/i]];
 function review(text){set(checks.map(x=>x[2].test(text.normalize('NFKC').replace(/[ً-ْ]/g,''))));cue('smile')}
 return <><p>{ar?'فحص كلمات مفتاحية على جهازك فقط. اختر توصيفًا نصيًا حتى 1 ميغابايت. وجود العنوان لا يضمن جودة المحتوى.':'Local keyword check only. Select a TXT file up to 1 MB. A heading alone does not establish quality.'}</p>
 <button onClick={()=>{serial.current++;review('CLO 1 · Assessment 40% · 3 credits')}}>{ar?'جرّب توصيفًا ناقصًا':'Try an incomplete example'}</button>
 <input type="file" aria-label={ar?'ملف توصيف نصي':'Course text file'} accept=".txt,text/plain" onChange={async e=>{
 const file=e.target.files[0],id=++serial.current;if(!file)return;
 try{if(!/\.txt$/i.test(file.name)||file.size>1000000)throw Error();
 const text=await file.text();if(id===serial.current)review(text)}
 catch{if(id===serial.current)set('error')}
 }}/>
 <div role="status">{result==='error'?(ar?'اختر ملف TXT أصغر من 1 ميغابايت':'Choose a TXT file under 1 MB'):result&&checks.map(([a,b],i)=><div key={b}>{ar?a:b} · {result[i]?(ar?'موجود':'Found'):(ar?'لم يُرصد':'Missing')}</div>)}</div></>
}
function Demo({i,ar}){
 const [v,set]=useState(50),[step,next]=useState(0);
 const l=ar?'ar':'en';
 const text=(a,b)=>ar?a:b;
 if(i===4)return <Course ar={ar}/>;
 if(i===0)return <><p>{text('قائمة افتراضية بالألف ريال. المبيعات 100. غيّر التكاليف لترى أثرها على الربح قبل أي بنود أخرى.','Sample statement in SAR thousands. Sales are 100. Change costs to see profit before other items.')}</p>
 <label>{text('التكاليف','Costs')} · {v}<input type="range" max="130" value={v} onChange={e=>set(+e.target.value)}/></label>
 <output>{text('الربح','Profit')} <bdi>{100-v}</bdi>　·　{text('الهامش','Margin')} <bdi>{100-v}%</bdi></output><a href="#bayan">{text('جرّب توقع الأرباح','Try earnings prediction')} ↓</a></>;
 if(i===1)return <><p>{text('اختر موضعًا مضيئًا في الرسم الثلاثي الأبعاد. المواقع رمزية لشرح طريقة التفسير ولا تمثل تشخيصًا.','Explore the highlights on the 3D illustration. Locations are symbolic and have no diagnostic meaning.')}</p>
 {[0,1].map(j=><button key={j} aria-pressed={step===j} onClick={()=>{next(j);window.dispatchEvent(new CustomEvent('region8',{detail:j}))}}>{text('موضع','Spot')} {j+1}</button>)}
 <p>{step?text('نقارن الخريطة بالوسم المرجعي لتقييم مدى تطابق مواضع التركيز.','Compare the heatmap against reference annotations to assess alignment.'):text('تقدّر Grad-CAM مساهمة مناطق الصورة في قرار التصنيف. اللون الأدفأ يعني مساهمة أكبر.','Grad-CAM estimates how regions contribute to classification. Warmer areas indicate stronger contributions.')}</p></>;
 if(i===2)return <><p>{text('اليسار وسوم الاختبار، واليمين توقعات YOLO11 مع درجات الثقة.','Left shows reference labels. Right shows YOLO11 predictions and confidence.')}</p>
 <div className="compare8"><img src="/projects/test-pred.jpg" alt="YOLO11"/><img style={{clipPath:'inset(0 '+(100-v)+'% 0 0)'}} src="/projects/test-labels.jpg" alt={text('المرجع','Reference')}/><i style={{left:v+'%'}}/></div>
 <input aria-label={text('فاصل المقارنة','Comparison slider')} dir="ltr" type="range" value={v} onChange={e=>set(+e.target.value)}/></>;
 const p=projects[v===50?4:0];
 return <><p>{text('محاكاة استرجاع من بطاقات الموقع','Retrieval walkthrough using portfolio cards')}</p>
 <select aria-label={text('السؤال','Question')} value={v} onChange={e=>{set(+e.target.value);next(0)}}><option value="50">{text('كيف يعمل متين؟','How does Mateen work?')}</option><option value="1">{text('ما هو بيان؟','What is Bayan?')}</option></select>
 <p aria-live="polite">{[text('١ · حدّد اسم المشروع في السؤال','1 · Identify the project name'),text('٢ · استرجاع البطاقة المطابقة','2 · Retrieve the matching card')+' — '+p[l][0],p[l][1]][step]}</p>
 {step===2&&<a href={'https://github.com/IDE21/'+p.repo}>[1] GitHub ↗</a>}
 <button onClick={()=>{next((step+1)%3);if(step===1)cue('smile')}}>{step===2?text('إعادة','Restart'):text('التالي','Next')}</button></>
}
export function Trial({i,ar}){
 const [open,set]=useState(false);
 useEffect(()=>{if(i===1)return ()=>window.dispatchEvent(new CustomEvent('region8',{detail:null}))},[i,open]);
 return <div className="trial8"><button aria-expanded={open} onClick={()=>{set(!open);cue(open?'smile':'interest')}}>{open?(ar?'إغلاق':'Close'):(ar?['حلّل قائمة','استكشف الخريطة','قارن الصور','تتبّع سؤالًا','افحص توصيفًا'][i]:['Explore finances','Explore map','Compare images','Trace a question','Check a course'][i])} {open?'−':'＋'}</button>
 <Share p={projects[i]} ar={ar}/>{open&&<div className="sample8"><Demo i={i} ar={ar}/></div>}</div>
}
export function Brief({lang}){
 const ar=lang==='ar',dialog=useRef(),t=S.t[lang], [more,expand]=useState(false);
 const go=id=>{dialog.current.close();document.getElementById(id)?.scrollIntoView({block:'start'})};
 useEffect(()=>{
  const paper=document.createElement('div');paper.id='print8';
  const cleanup=()=>paper.remove();
  const prepare=()=>{
   if(!dialog.current?.open)return;
   paper.replaceChildren();
   for(const child of dialog.current.children){
    if(child.matches('button:not(.role8),[download]'))continue;
    const line=document.createElement(child.matches('h2,h3')?child.localName:'p');
    line.textContent=child.textContent.replace(' ↗','');line.dir=child.dir||'auto';paper.append(line);
   }
   document.body.append(paper)
  };
  window.addEventListener('beforeprint',prepare);window.addEventListener('afterprint',cleanup);
  return ()=>{cleanup();window.removeEventListener('beforeprint',prepare);window.removeEventListener('afterprint',cleanup)}
 },[]);
 const [stats,read]=useState('');
 function measure(){
 const n=performance.getEntriesByType('navigation')[0];
 const paint=performance.getEntriesByName('first-contentful-paint')[0];
 read([paint&&('FCP '+Math.round(paint.startTime)+' ms'),n&&('DOM '+Math.round(n.domInteractive)+' ms'),Math.round(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'% '+(ar?'من الصفحة':'scrolled')].filter(Boolean).join(' · '))
 }
 return <div className="brief8">
 <button onClick={()=>{dialog.current.showModal();dialog.current.scrollTop=0}}>{ar?'تعرّف عليّ في 60 ثانية':'Meet Enad in 60 seconds'} ↗</button>
 <dialog aria-labelledby="bio8" ref={dialog}>
 <button className="close8" onClick={()=>dialog.current.close()}>{ar?'إغلاق':'Close'} ×</button>
 <h2 id="bio8">{t.name}</h2><strong>{t.role}</strong><p>{t.heroText}</p>
 <h3>{ar?'الخبرة':'Experience'}</h3>
 {S.experience.slice(0,more?undefined:2).map((x,i)=><p key={i}>{x[lang][0]} · {ar?x.orgAr||x.org:x.org} · {ar?x.dateAr||x.date:x.date}</p>)}
 <button onClick={()=>expand(!more)}>{more?(ar?'اختصر':'Less'):(ar?'كل الخبرات':'All roles')}</button>
 <h3>{ar?'ثلاثة مشاريع':'Selected work'}</h3>
 {[0,1,4].map(i=><button className="role8" key={i} onClick={()=>go(ids[i])}>{projects[i][lang][0]} · <bdi>{projects[i].result?.value??S.showcase[i][lang].metrics[0][0]}</bdi> ↗</button>)}
 <h3>{ar?'الأبحاث المنشورة':'Published research'}</h3>
 {S.publications.map(x=><a key={x.url} dir="ltr" href={x.url}>{x.venue} · {x.title}</a>)}
 <h3>{ar?'التعليم':'Education'}</h3>{S.education.map(x=><p key={x.org}>{x[lang]} · {x.org}</p>)}
 <a href={'mailto:'+S.links.email}>{S.links.email}</a>
 <a download href="/cv/Enad-Alruqi-CV.pdf">{t.cvRequest} ↓</a>
 <button onClick={()=>window.print()}>{ar?'طباعة الملخص':'Print profile'}</button>
 <button onClick={()=>go('contact')}>{t.ctaContact}</button>
 </dialog>
 <details onToggle={e=>{if(e.currentTarget.open)measure()}}><summary>{ar?'أداء هذه الزيارة':'This visit’s performance'}</summary>
 <output dir="ltr">{stats}</output><p>{ar?'وقت أول ظهور للمحتوى وجاهزية الصفحة وموضع القراءة. القياس محلي فقط.':'First content paint, DOM readiness and reading position. Measured only in your browser.'}</p></details>
 </div>
}
export function Current({lang}){
 const ar=lang==='ar';
 const list=projects.filter(p=>p.updated&&!p.archived).sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,2);
 return <div className="now8"><h3>{ar?'أحدث نشاطي في المشاريع':'Recent project activity'}</h3>
 {(list.length?list:[projects[4]]).map(p=><a key={p.repo} href={'#'+ids[projects.indexOf(p)]}>{p[lang][0]} <bdi>{p.updated?.slice(0,10)}</bdi> ↓</a>)}</div>
}
export const glossary=[
 [/\bknn\b|الجيران/i,'lab','يصنّف KNN النقطة حسب الفئة الأكثر شيوعًا بين أقرب جيرانها.','KNN assigns the most common label among the nearest neighbours.'],
 [/grad.cam|خريطة حرارية/i,'work1','توضح الخريطة مناطق الصورة التي أثرت على قرار النموذج.','The map highlights image regions that influenced prediction.'],
 [/\bauc\b/i,'work0','المساحة تحت منحنى ROC تقيس قدرة النموذج على ترتيب الحالات الإيجابية أعلى من السلبية.','Area under the ROC curve measures how well positives rank above negatives.'],
 [/\brag\b|الاسترجاع/i,'work3','يسترجع النظام مقاطع مرتبطة بالسؤال ويستخدمها لصياغة جواب مدعوم بمصدر.','Relevant passages are retrieved to ground a generated answer.'],
 [/yolo|الرؤية الحاسوبية/i,'work2','يتوقع YOLO مواقع الأجسام وفئاتها في تمريرة واحدة.','YOLO predicts object locations and classes in a single pass.'],
 [/الانحدار|regression/i,'lab','يتنبأ الانحدار بقيمة عددية مثل الأرباح.','Regression predicts a numeric value such as earnings.']
];
export function Selection({ar,onAsk}){
 const [term,set]=useState('');
 useEffect(()=>{
 function update(){
 const s=window.getSelection(),text=s?.toString().trim();
 set(text&&text.length<72&&s.anchorNode?.parentElement?.closest('main')?text:'')
 }
 document.addEventListener('selectionchange',update);
 return ()=>document.removeEventListener('selectionchange',update)
 },[]);
 return term?<button className="explain8" onPointerDown={e=>e.preventDefault()} onClick={()=>{onAsk(term);set('');window.getSelection()?.removeAllRanges()}}>{ar?'اشرحها لي':'Explain selection'}</button>:null
}
export function switchLang(set,lang){
 const nodes=[...document.querySelectorAll('.story,main section[id],.work[id],footer')];
 const el=nodes.filter(n=>n.getBoundingClientRect().top<=innerHeight*.35).pop();
 const delta=el?(innerHeight*.35-el.getBoundingClientRect().top)/el.offsetHeight:0;
 set(lang);
 if(el)requestAnimationFrame(()=>requestAnimationFrame(()=>{
 window.scrollBy({top:el.getBoundingClientRect().top+delta*el.offsetHeight-innerHeight*.35,behavior:'instant'})
 }))
}
