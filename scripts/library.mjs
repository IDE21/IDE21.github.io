import {mkdirSync,writeFileSync} from 'node:fs';
export function library(S,esc){
 writeFileSync('dist/enad.vcf',['BEGIN:VCARD','VERSION:3.0','FN:Enad Alruqi','N:Alruqi;Enad;;;','EMAIL:'+S.links.email,'URL:https://enadalruqi.sa/','END:VCARD',''].join('\r\n'));
 for(const lang of ['ar','en']){
  const ar=lang==='ar',t=(a,b)=>ar?a:b,base=ar?'/':'/en/',copy=S.t[lang];
  for(const kind of ['resume','reading']){
   const cv=kind==='resume',title=cv?t('السيرة الذاتية','Résumé'):t('مكتبة المقالات','Article library');
   const content=cv?
    '<p>'+esc(copy.heroText)+'</p><a href="mailto:'+S.links.email+'">'+S.links.email+'</a> · enadalruqi.sa<h2>'+copy.experienceTitle+'</h2>'+
    S.experience.map(x=>'<details open><summary>'+esc(x[lang][0])+' · '+esc(ar?x.orgAr||x.org:x.org)+'<time dir="ltr">'+esc(x.date)+'</time></summary><ul>'+x[lang][1].map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul></details>').join('')+
    '<h2>'+copy.educationTitle+'</h2>'+S.education.map(x=>'<article>'+esc(x[lang])+' · '+esc(x.org)+' <bdi>'+esc(x.date)+'</bdi></article>').join('')+
    '<h2>'+t('الأبحاث','Research')+'</h2>'+S.publications.map(p=>'<article dir="ltr">'+esc(p.cite)+'</article>').join(''):
    S.articles.filter(x=>x.url.startsWith('https://')).map(x=>'<article dir="auto"><time dir="ltr">'+esc(x.date)+'</time><h2><a href="'+esc(x.url)+'">'+esc(x.title)+' ↗</a></h2><p>'+esc(x.excerpt)+'</p></article>').join('');
   const dir='dist'+base+kind+'/';mkdirSync(dir,{recursive:true});
   writeFileSync(dir+'index.html',`<!doctype html><html lang="${lang}" dir="${ar?'rtl':'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ${copy.name}</title>
<link rel="stylesheet" href="/library.css"><script defer src="/library.js"></script>
<main><nav><a href="${base}#${cv?'contact':'articles'}">← ${copy.name}</a><a href="${ar?'/en/':'/'}${kind}/">${t('English','العربية')}</a></nav>
<small>ENAD ALRUQI　/　${cv?'CV':'READING'}</small><h1>${cv?copy.name:title}</h1>
${cv?'<button>'+t('طباعة أو حفظ PDF','Print or save PDF')+'</button>':'<input type="search" placeholder="'+t('ابحث في المقالات','Search articles')+'" aria-label="'+title+'"><output aria-live="polite"></output>'}
${content}</main></html>`)
  }
 }
}
