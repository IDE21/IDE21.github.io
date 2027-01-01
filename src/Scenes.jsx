import {Trial,Selection,glossary,featured} from "./V8.jsx";
import {useGuide,cue} from "./Guide.jsx";
import {Demo} from './Personality.jsx';
import {Companion} from "./Companion.jsx";
import {Brain} from "./Explore.jsx";
import React from "react";
const S=window.SITE;
function Visual({i,p,ar}){
 const [level,set]=React.useState(65),[spot,focus]=React.useState(null);
 React.useEffect(()=>{if(i!==1)return;const change=e=>focus(e.detail);window.addEventListener('region8',change);return ()=>window.removeEventListener('region8',change)},[i]);
 return <figure className="visual">
 {i===0?<><div className="report" dir="ltr">PDF　→　2,159　→　AUC</div><div className="auc-bars" dir="ltr">{p.chart.rows.map(([l,n])=><div key={l}><b>{l}</b><em>{n}</em><i style={{width:n*100+'%'}}/></div>)}</div>
 <figcaption>{ar?'مقارنة AUC على 483 حالة اختبار':'AUC on 483 test cases'}</figcaption></>:i===1?<><Brain level={level}/><svg viewBox="0 0 400 290" aria-hidden="true">
 <defs><radialGradient id="heat"><stop stopColor="#fff48a"/><stop offset=".32" stopColor="#ff6522"/><stop offset="1" stopColor="#ff1166" stopOpacity="0"/></radialGradient></defs>
 {[1,-1].map(d=><g key={d} transform={'translate(200 145) scale('+d+' 1)'}>{Array.from({length:21},(_,j)=><path key={j} transform={'scale('+(1-j*.039)+')'} d="M5 -93 C6 -153 80 -137 91 -97 Q124 -88 114 -52 C153 -29 145 28 119 43 Q122 89 85 93 C60 147 9 138 6 98 Q-2 55 32 33 Q53 4 19 -24 Q0 -44 5 -93Z" stroke={j%4?'#86bcee':'#e5f5ff'} opacity=".7" fill="none"/>)}</g>)}
 <g opacity={level/100}><circle opacity={spot===1?.12:1} cx="119" cy="106" r="68" fill="url(#heat)"/><circle opacity={spot===0?.12:1} cx="280" cy="210" r="48" fill="url(#heat)"/></g></svg>
 <figcaption>{ar?'رسم توضيحي لفكرة Grad-CAM، لا يعرض نتيجة طبية':'Illustrative Grad-CAM concept only'}</figcaption>
 <input aria-label={ar?'شدة الخريطة':'Heat intensity'} type="range" value={level} onChange={e=>set(+e.target.value)}/></>:<><div className="roads"><img src={p.img} alt={p[ar?'ar':'en'].alt}/><i/><i/></div><figcaption>YOLO11 · {ar?'رصد الحفر في صور الطرق':'Pothole detection'}</figcaption></>}
 </figure>
}
export function Gallery({t,lang}){
 const ar=lang==='ar';
 return S.showcase.map((p,i)=>{const x=p[lang];return <article id={'work'+i} key={p.repo} className="work">
 <div data-reveal><small dir="ltr">0{i+1} / 05　 ·　 {['BAYAN','XAI','YOLO11'][i]}</small><h3>{x.title}</h3><p>{x.text}</p>
 <div className="metric"><b dir="ltr">{x.metrics[0][0]}</b> {x.metrics[0][1]}</div>
 {p.links.map(([k,url])=><a key={k} className="ix ulink" href={url||'https://github.com/IDE21/'+p.repo} target="_blank" rel="noopener">{k==='showcase'?t.showcaseLink:t[k]} ↗</a>)}<Trial i={i} ar={ar}/></div>
 <Visual {...{ar,i,p}}/></article>})
}
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f]/g,'').replace(/[^a-z0-9ء-ي]+/g,' ').trim();
export function Ask({lang,t}){
 const ar=lang==='ar',dialog=React.useRef(),[answer,set]=React.useState(null);
 const cv='/cv/Enad-Alruqi-CV.pdf';
 const rows=[
 ['الخبرات خبرة خبراته يعمل عمل وظائف يشتغل experience job work',S.experience.slice(0,2).map(x=>x[lang][0]+' · '+(ar?x.orgAr||x.org:x.org)).join('، '),'#experience',t.nav.experience],
 ['درس تعليم شهادات مؤهلات ماجستير بكالوريوس education degree',S.education.slice(0,2).map(x=>x[lang]+' · '+x.org).join('، '),'#education',t.nav.education],
 ['ينشر ابحاث ابحاثه اوراق بحث papers ieee publications',S.publications.map(x=>x.venue+' · '+x.title).join(' / '),'#achievements',t.nav.achievements],
 ['مشاريع مشاريعه projects',S.showcase.map(p=>p[lang].title).join(' · '),'#top-projects',t.topProjects],
 ['سيرة ذاتية cv resume عناد enad من هو مهارات skills',t.heroText,cv,t.cvRequest],
 ['يدرس تدريس مواد teaching teaches java',ar?'يدرّس هياكل البيانات والخوارزميات وبرمجة جافا ونظم التشغيل في جامعة أم القرى.':'He teaches data structures, algorithms, Java and operating systems at Umm Al-Qura University.',cv,t.cvRequest],
 ['تواصل ايميل اتواصل contact email',S.links.email,'#contact',t.nav.contact],
 ...S.showcase.map((p,i)=>[['بيان ارباح مالي bayan finance','زهايمر الزهايمر خرف دقة الرنين alzheimer mri','طرق حفر تلوث بصري yolo roads'][i],p[lang].text+' '+p[lang].metrics[0].join(' '),'#work'+i,p[lang].title]),
 ...S.projects.map(p=>[p.repo+' '+p[lang][0],p[lang].join(' · '),'https://github.com/IDE21/'+p.repo,p.repo]),
 ...S.experience.map(x=>[x.org+' '+(x.orgAr||''),x[lang][0]+' · '+x[lang][1][0],'#experience',t.nav.experience])];
 const guide=useGuide(ar,dialog);
 const taps=React.useRef([]);
 function greet(e){
  if(!e.target.closest('.companion'))return;
  const time=performance.now();taps.current=[...taps.current.filter(t=>time-t<1100),time];
  if(taps.current.length===3){cue('dance');taps.current=[]}
 }
 const request=React.useRef(0);
 React.useLayoutEffect(()=>{
   const panel=dialog.current;
   if(!panel?.open)return;
   const reply=panel.querySelector('[aria-live="polite"]');
   if(!reply||guide.menu){panel.scrollTop=0;return}
   const form=panel.querySelector('form');
   const head=panel.querySelector('.ask-header');
   const inset=getComputedStyle(head).position==='sticky'?head.offsetHeight+12:10;
   const max=panel.clientHeight-inset;
   const start=reply.offsetHeight+form.offsetHeight<max?form:reply;
   panel.scrollTop=Math.max(0,start.offsetTop-inset);
 },[answer,guide.menu]);
 const [pending,busy]=React.useState(false),[writing,watch]=React.useState(false);
 const [mood,react]=React.useState('idle');
 const timeout=React.useRef();
 React.useEffect(()=>()=>clearTimeout(timeout.current),[]);
 function reading(value){
   clearTimeout(timeout.current);watch(!!value.trim());react('idle');
   if(value.trim())timeout.current=setTimeout(()=>react('curious'),1450);
 }
 function finish(ok){
   clearTimeout(timeout.current);watch(false);react(ok?'smile':'confused');
   timeout.current=setTimeout(()=>react('idle'),2600);
 }
 const context=React.useRef(null);
 async function ask(q,topic,selected=false){
 const query=norm(q);
 topic ||= guide.prompts.find(([text])=>norm(text)===query)?.[1];
 if(!topic&&['من هو عناد الروقي','عرفني علي عناد','who is enad alruqi'].includes(query))topic='top';
 dialog.current.querySelector('input').value=q;guide.link("");
 if(!q.trim())return;
 if(matchMedia('(pointer:coarse)').matches)dialog.current.querySelector('input').blur();
 const id=++request.current;
 const term=glossary.find(([rx])=>rx.test(q));
 if(term&&(selected||/اشرح|يعني|explain|what is/i.test(q))){
 busy(false);finish(true);guide.link(term[1]);set([null,term[ar?2:3]]);context.current=term[1];return
 }
 const keys=['work0','work1','work2','work3','mateen'];
 const idx=[/بيان(?!ات)|bayan/i,/زهايمر|alzheimer/i,/الحفر|طرق|yolo|roads/i,/rag|الاسترجاع/i,/متين|mateen/i].findIndex(rx=>rx.test(q));
 if(!topic&&idx>=0)topic=keys[idx];
 if(!topic&&context.current&&/رابط|عنه|تفاصيل|كيف يعمل|نتيجته|more|link|result|how does it/i.test(query)){
 const i=keys.indexOf(context.current);
 if(i<0){
 const previous=context.current;
 const details={
 top:t.heroText,about:t.skills.join(' · '),
 experience:S.experience.slice(0,2).map(x=>x[lang][1][0]).join(' · '),
 education:S.education.map(x=>x[lang]+' · '+x.org).join(' · '),
 achievements:S.publications.map(x=>x.cite).join(' / '),
 projects:S.showcase.map(x=>x[lang].title+' · '+x[lang].metrics[0].join(' ')).join(' / '),
 lab:glossary[0][ar?2:3]
 }[previous];
 if(details){busy(false);finish(true);guide.link(previous==='top'?'about':previous);set([null,details]);return}
 }
 if(i>=0){
 const p=S.projects.find(x=>x.repo===featured[i]);
 busy(false);finish(true);guide.link(context.current);
 set([null,p[lang][0]+' · '+(p.result?[p.result.value,p.result[lang]]:S.showcase[i][lang].metrics[0]).join(' ')+' — '+p[lang][1],'https://github.com/IDE21/'+p.repo,'GitHub']);return
 }}
 if(topic)context.current=topic;
 const project=S.projects.find(p=>p.repo==='mateen');
 if(project&&(topic==='mateen'||/متين|mateen/i.test(q))){
 busy(false);finish(true);guide.link('mateen');
 set([null,project[lang][1]+(ar?' متاح لويندوز وماك، والنموذج اختياري.':' Available for Windows and macOS with an optional local model.'),null,null,[['GitHub · Mateen','https://github.com/IDE21/mateen']]]);
 return;
 }
 set(null);busy(true);reading('');
 await new Promise(resolve=>setTimeout(resolve,350));
 if(id!==request.current)return;
 busy(false);
 const extra=[
 ['intro','knn الجيران',ar?'يختار KNN الفئة الأكثر تكرارًا بين أقرب k نقاط معلومة الفئة.':'KNN chooses the majority class among the k nearest labelled points.'],
 ['lab','تصنيف التصنيف الانحدار وانحدار والانحدار classification regression',ar?'التصنيف يتوقّع فئة مثل أزرق أو برتقالي، والانحدار يتوقّع قيمة عددية مثل السعر.':'Classification predicts a category such as blue or orange. Regression predicts a number such as a price.'],
 ['about','مهاراته مهارات skills',t.skills.join(' · ')],
 ['tiktok','مقاطع المقاطع فيديو videos tiktok',ar?'أشرح علم البيانات والذكاء الاصطناعي بأمثلة من الحياة اليومية.':'I explain data science and AI through everyday examples.'],
 ['articles','مقالات مقال articles article medium',S.articles?.[0]?.title||t.articlesText],
 ['bayan','تجربة demo',ar?'اختر توقّعك لنمو الأرباح ثم قارنه بتوقّع نموذج بيان.':'Predict earnings growth, then compare your forecast with Bayan.'],
 ['achievements','99 14',S.showcase[1][lang].metrics[0].join(' · ')]
 ];
 rows[3][1]+=' · RAG · '+(ar?'متين':'Mateen');
 const direct={top:rows[4],journey:rows[1],education:rows[1],experience:rows.find(r=>r[0].includes('Taif Health')),projects:rows[3],contact:rows[6],work0:rows[7],work1:rows[8],work2:rows[9],work3:rows.find(r=>r[0].includes('RAG-Pipeline'))};
 for(const [key,words,copy] of extra){
 const row=[words,copy,'#'+key,guide.label(key)];
 direct[key]=row;rows.unshift(row);
 }
 if(topic&&direct[topic]){guide.link(topic==="top"?"about":topic);finish(true);set(direct[topic]);return}
 const tokens=norm(q).split(' ').filter(w=>w.length>1&&!['عن','في','من','هو','وش','ما','هل','كيف','عناد','علي','the','is','what'].includes(w));
 let best=0,hit=null;
 for(const row of rows){const keys=norm(row[0]).split(' ');const score=tokens.reduce((s,w)=>s+(keys.includes(w)?3:keys.some(k=>k.length>=4&&(w.includes(k)||k.includes(w)&&w.length>=4))?1:0),0);if(score>best){best=score;hit=row}}
 if(hit?.[2]?.startsWith("#")){context.current=hit[2].slice(1);guide.link(context.current)}
 finish(!!hit);set(hit||[null,ar?'ما لقيت إجابة موثّقة. جرّب اسم مشروع أو جهة عمل.':'No matching source. Try a project name.']);
 }
 return <><Selection ar={ar} onAsk={text=>{guide.show(false);dialog.current.showModal();ask(text,null,true)}}/><Demo RobotPreview={Companion}/>{guide.bar}<button className={guide.compact?"ask mini9":"ask"} aria-label={ar?"اسأل عناد":"Ask Enad"} aria-haspopup="dialog" onClick={()=>{guide.show(false);dialog.current.showModal();dialog.current.scrollTop=0}}><Companion id="dock"/><span>{ar?'اسأل عناد':'Ask Enad'}</span></button>
 <dialog ref={dialog} className="qa" aria-labelledby="ask-title" onClick={greet} onClose={()=>{request.current++;busy(false);reading("");guide.show(false)}}><div className="ask-header"><button style={{float:ar?'left':'right'}} aria-label={ar?'إغلاق':'Close'} onClick={()=>dialog.current.close()}>✕</button>
 <h2 id="ask-title" className="bot-title"><Companion id="chat" mode={pending?"typing":mood!=="idle"?mood:writing?"reading":"idle"}/>{ar?'اسأل عناد':'Ask Enad'}</h2></div>{guide.panel}{!guide.menu&&<>
 <p className="local7">{ar?"إجابات محلية من الموقع والسيرة. راجع المصادر.":"Local answers from this site and CV. Check the sources."}</p>
 <form onSubmit={e=>{e.preventDefault();ask(e.target.elements.q.value)}}><input enterKeyHint="send" name="q" aria-label={ar?"سؤالك لعناد":"Your question for Enad"} onFocus={e=>reading(e.target.value)} onChange={e=>reading(e.target.value)} onBlur={()=>{if(writing)reading("")}} required placeholder={ar?'اكتب سؤالك هنا':'Type a question'}/><button>{ar?'ابحث':'Search'}</button></form>
 {answer&&<div aria-live="polite"><p>{answer[1]}</p>{guide.related}{answer[4]&&<small>{ar?'مصادر الاسترجاع':'Retrieved sources'}{answer[4].map(([label,url],i)=><a style={{display:'block'}} key={i} href={url} onClick={()=>dialog.current.close()}>{label} ↗</a>)}</small>}{answer[2]&&(!guide.related||!answer[2].startsWith("#"))&&<a href={answer[2]} onClick={()=>dialog.current.close()}>{answer[3]} ↗</a>}</div>}
 <div className="questions7"><small>{ar?'أسئلة من قسم ':'Explore '}{guide.label(guide.section)}</small>{guide.questions.map(([question,topic])=><button key={topic} onClick={()=>ask(question,topic)}>{question}</button>)}</div>
</>}</dialog></>
}
