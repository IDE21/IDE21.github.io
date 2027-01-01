import {impact} from './impact.mjs';
// Inputs and methods from the curated project descriptions in public/content.js.
const cases={
 mateen:['توصيف المقرر وأسئلة الاختبار','Course specification and exam questions','كيف نربط السؤال بمخرج التعلّم؟','How does each question map to an outcome?','مراجعة الاقتراح ثم حساب نسب التحقق','Review proposed matches and compute attainment','Excel · Word'],
 'ECG_Research-public':['تخطيط القلب من أربعة مصادر','ECG recordings from four sources','هل تختلف الإحالة عند تغيير العتبة؟','How does changing a threshold affect referrals?','مقارنة معدلات الحالات الفائتة والنوعية','Compare missed cases and specificity','Python'],
 'Bayan-Project':['تقارير الشركات السعودية المدرجة','Saudi listed companies’ reports','كيف نقرأ التقارير الممسوحة؟','How can scanned reports be used?','استخراج الأرقام والتحقق المحاسبي قبل التوقع','Extract figures and run accounting checks before prediction','Python'],
 'Alzheimers-app':['صورة رنين مغناطيسي للدماغ','Brain MRI','كيف نعرض التصنيف في تطبيق بحثي؟','How can a research classifier be made interactive?','تصنيف الصورة بنموذج التطبيق المستقل عن الأوراق العلمية','Classify the scan using the app model, separate from the papers','PyTorch · Streamlit'],
 'Multiple-Sclerosis-MS-Early-Diagnosis':['صور رنين MCND','MCND MRI scans','كيف نختبر التعميم؟','How can generalization be tested?','اختبار التصنيف على صور محجوزة خارج التدريب','Evaluate on held-out scans','MobileNet'],
 'RAG-Pipeline-Development':['صفحات ويب','Web pages','كيف نختار سياق الإجابة؟','Which passages should support an answer?','تمثيل النصوص عدديًا واسترجاع الأقرب قبل التوليد','Embed passages and retrieve neighbours before generation','FAISS · FLAN-T5 · FastAPI'],
 'Visual-Pollution-Saudi-Roads':['صور الطرق','Road photos','كيف نقلل تسرب البيانات؟','How can data leakage be reduced?','تدقيق البيانات وفصل صور الاختبار عن التدريب','Audit data and isolate test images','YOLO11s'],
 'Alzheimer-classification-Numeric-dataset':['سجلات سريرية رقمية','Tabular clinical records','كيف نفسّر التصنيف؟','What drives the classification?','مقارنة نماذج تجميعية وشرح أثر السمات','Compare ensembles and explain feature contributions','SHAP · LIME'],
 'AdvanceML-Parkinson-s-Disease-Detection':['قياسات الصوت','Voice measurements','كيف نقارن طرق التصنيف؟','How do classifiers compare?','مقارنة أشجار القرار والغابات والتعزيز مع توضيح حدود التقييم','Compare trees, forests and boosting with evaluation caveats','Random Forest · Gradient Boosting'],
 'LLM-Processing':['نصوص ومشاعر عربية','Arabic sentiment texts','كيف نخصص نموذجًا لغويًا؟','How can a language model be adapted?','التدرّج من الشبكات البسيطة إلى الضبط الدقيق','Progress from basic networks to fine-tuning','AraBERT'],
 'Feature-Engineering':['بيانات ويسكونسن لسرطان الثدي','Wisconsin breast cancer dataset','أي السمات نحتفظ بها؟','Which features should be retained?','مقارنة اختيار السمات على عدة مصنفات','Compare feature selectors across classifiers','RFE · KNN'],
 'Analysing-bank-customers-data':['بيانات عملاء بطاقات ائتمان','Credit card customer records','ما أنماط المعاملات؟','What patterns appear in transactions?','تحليل الاستعمال والدخل والخصائص السكانية','Explore usage, income and demographic groups','pandas'],
 'Discussion-Session-the-Depths-of-Data':['بيانات ترك عملاء الاتصالات للخدمة','Telecom churn data','كيف نعلّم الاستكشاف للمبتدئين؟','How can beginners learn exploratory analysis?','ورشة تطبيقية تربط استكشاف البيانات بتعلم الآلة','A workshop connecting exploration to machine learning','pandas · Scikit-learn'],
 'Riyadh-weather':['طقس الرياض اليومي','Daily Riyadh weather','كيف نجمع سجلًا متجددًا؟','How is a daily history maintained?','جدولة الجلب ودمج النتائج في ملف واحد','Schedule collection and merge results into one file','Bash · Python · JSON'],
 'Scraping-web':['كتالوج ساعات','Watch catalogue','كيف نصل للمنتجات التي تظهر بالتمرير؟','How can dynamically loaded products be collected?','تحميل الصفحة كاملة ثم تحليل الحقول وتصديرها','Load all products, parse fields and export','Selenium · BeautifulSoup'],
 'Scriping-rcp':['صفحات ساعات ثابتة','Static watch listings','كيف نجمع الحقول دون متصفح؟','How can fields be collected without a browser?','تحليل الصفحة مباشرة وتصدير البيانات','Parse HTML directly and export the data','requests · BeautifulSoup'],
 'Football-Dictionaries':['قوائم لاعبي كرة القدم','Football player lists','كيف نبحث حسب البلد والمركز؟','How can rosters be indexed by country and position?','تنظيم اللاعبين في قواميس متداخلة','Group players in nested dictionaries','Python'],
 'Warm-Up-Activities':['سجلات مستخدمين','User records','كيف نتحقق من التحويلات؟','How can transformations be checked?','تجميع السجلات حسب النطاق واختبار كل دالة','Group users by domain and test each function','Python']
};
export function casePage({S,p,lang,i,target,title,desc,esc,route,image,logo}){
 const ar=lang==='ar',l=ar?0:1,t=(a,b)=>ar?a:b,C=cases[p.repo];
 const repo='https://github.com/IDE21/'+p.repo;
 const result=p.result?[p.result.value,p.result[lang]]:S.showcase[i][lang].metrics[0];
 const url='https://enadalruqi.sa/'+route;
 const schema={'@context':'https://schema.org','@type':'SoftwareSourceCode',name:p[lang][0],description:p[lang][1],url,codeRepository:repo,inLanguage:lang,author:{'@id':'https://enadalruqi.sa/#person'}};
 const labels=[t('البيانات','Input'),t('الطريقة','Method'),t('النتيجة','Result')];
 const steps=[C?.[l]||S.categories[p.cat][lang],C?.[4+l]||p[lang][1],result.join(' · ')];
 if(impact[p.repo]){
  labels.push(t('الأثر المتوقع','Potential impact'));
  steps.push(impact[p.repo][l]);
 }
 const tools=[...new Set([p.lang,...(C?.[6]||'').split(' · ')].filter(Boolean))];
 return `<!doctype html><html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ${t('عناد الروقي','Enad Alruqi')}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">
 <meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://enadalruqi.sa/${image}"><meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
 <link rel="stylesheet" href="/case.css"><script defer src="/case.js"></script></head>
 <body><main><nav><a href="${target}">${t('عناد الروقي','Enad Alruqi')}</a><a href="/${ar?'en/':''}p/${p.repo}/">${t('English','العربية')}</a></nav>
 <small>${esc(S.categories[p.cat][lang])}</small><h1 style="view-transition-name:project-title">${title}</h1>
 <p>${desc}</p><div class="tools">${tools.map(x=>'<span>'+logo(x)+esc(x)+'</span>').join('')}</div>
 <article><h2>${esc(C?.[2+l]||labels[1])}</h2>
 <div class="path">${labels.map((label,j)=>`<button aria-pressed="${j===0}">0${j+1}　${label}</button>`).join('')}</div>
 <div aria-live="polite">${steps.map((x,j)=>`<p data-step="${j}">${esc(x)}</p>`).join('')}</div></article>
 <nav><a class="cta" href="${target}">${i>=0?t('جرّب العرض','Explore demo'):t('عرض في الموقع','View in portfolio')} ↗</a><a href="${repo}">GitHub ↗</a></nav></main></body></html>`
}
