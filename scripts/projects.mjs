import {casePage} from './cases.mjs';
// Retain the editorial order. Only append public originals and never execute repo content.
export async function syncProjects(){
 const res=await fetch('https://api.github.com/users/IDE21/repos?per_page=100',{signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw Error('GitHub '+res.status);
 return (await res.json()).filter(r=>!r.fork&&!r.private&&!['ide21','ide21.github.io'].includes(r.name.toLowerCase())&&/^[\w.-]+$/.test(r.name))
 .map(r=>({repo:r.name,archived:r.archived,lang:r.language||'GitHub',updated:r.pushed_at,stars:r.stargazers_count,description:r.description||''}))
}
export function cards(S,esc,write,logo){
 const keys=[...S.showcase.map(p=>p.repo),'RAG-Pipeline-Development','mateen'];
 for(const p of S.projects)for(const lang of ['ar','en']){
 const i=keys.indexOf(p.repo),prefix=lang==='en'?'en/':'',route=prefix+'p/'+p.repo+'/';
 const id=['work0','work1','work2','work3','mateen'][i]||'repo-'+p.repo;
 const target='/'+prefix+'#'+id;
 const title=esc(p[lang][0]),desc=esc(p[lang][1]);
 const image=({0:'projects/bayan.webp',2:'projects/visual-pollution.webp',4:'projects/mateen.png'})[i]||'enad-profile.jpg';
 write(route,casePage({S,p,lang,i,target,title,desc,esc,route,image,logo}));
 }
}
