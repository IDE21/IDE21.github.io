// Retain the editorial order. Only append public originals and never execute repo content.
export async function syncProjects(){
 const res=await fetch('https://api.github.com/users/IDE21/repos?per_page=100',{signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw Error('GitHub '+res.status);
 return (await res.json()).filter(r=>!r.fork&&!r.private&&!['ide21','ide21.github.io'].includes(r.name.toLowerCase())&&/^[\w.-]+$/.test(r.name))
 .map(r=>({repo:r.name,archived:r.archived,lang:r.language||'GitHub',updated:r.pushed_at,stars:r.stargazers_count,description:r.description||''}))
}
export function cards(S,esc,write){
 const keys=[...S.showcase.map(p=>p.repo),'RAG-Pipeline-Development','mateen'];
 for(const p of S.projects)for(const lang of ['ar','en']){
 const i=keys.indexOf(p.repo),prefix=lang==='en'?'en/':'',route=prefix+'p/'+p.repo+'/';
 const id=['work0','work1','work2','work3','mateen'][i]||'repo-'+p.repo;
 const target='/'+prefix+'#'+id;
 const title=esc(p[lang][0]),desc=esc(p[lang][1]);
 const image=({0:'projects/bayan.webp',2:'projects/visual-pollution.webp',4:'projects/mateen.png'})[i]||'enad-profile.jpg';
 write(route,`<!doctype html><html lang="${lang}" dir="${prefix?'ltr':'rtl'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
 <meta property="og:type" content="website"><meta property="og:url" content="https://enadalruqi.sa/${route}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://enadalruqi.sa/${image}"><meta name="twitter:card" content="summary_large_image">
 <style>body{color:#f8fbff;background:#031630;max-width:44rem;margin:12vh auto;padding:24px;font:18px/1.8 system-ui}a{color:#61e9ff}</style></head>
 <body><h1>${title}</h1><p>${desc}</p><a href="${target}">${prefix?'View project':'عرض المشروع'}</a><script>location.replace('${target}')</script></body></html>`)
 }
}
