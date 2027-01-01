import React,{useState,useEffect} from 'react';

export function Milestone({project,ar}){
 const [watch,set]=useState(false),[blocked,fail]=useState(false);
 const key='notify:'+project.id,launched=project.percent===100&&!!project.launch;
 const [days,age]=useState(null);
 useEffect(()=>{const n=Math.floor((Date.now()-Date.parse(project.history[0][0]+'T00:00:00+03:00'))/86400000);if(n>=0)age(n)},[project]);
 useEffect(()=>{try{set(localStorage.getItem(key)==='on')}catch{fail(true)}},[key]);
 function change(){
  try{
   if(watch)localStorage.removeItem(key);else localStorage.setItem(key,'on');
   set(!watch)
  }catch{fail(true)}
 }
 return <div className="stage10">
  <details><summary>{launched?(ar?'تم الإطلاق':'Launched'):(ar?'قيد التطوير':'In development')}　＋</summary>
  {days!==null&&<p>{ar?'الأيام منذ أول تحديث موثّق':'Days since first recorded update'} · {days}</p>}
  {launched&&<a href={project.launch}>{ar?'فتح المشروع':'Open project'} ↗</a>}
  {project.history.map(([day,value])=><p key={day}><time dir="ltr">{day}</time>　·　{ar?'تحديث الإنجاز':'Progress update'} <bdi>{value}%</bdi></p>)}{project.portrait&&<a className="cover10" href={project.src} target="_blank" rel="noopener">{ar?'عرض الغلاف كاملًا':'Full cover'} ↗</a>}{!launched&&<a className="cover10" href={'/'+project.id+'.xml'}>{ar?'متابعة الإطلاق عبر RSS':'Subscribe to release via RSS'} ↗</a>}</details>
  <div>{launched&&watch&&<strong role="status">{ar?'المشروع الذي تتابعه أصبح متاحًا':'Your followed project is now live'}</strong>}
  {(!launched||watch)&&<button disabled={blocked} aria-pressed={watch} onClick={change}>{blocked?(ar?'التخزين المحلي غير متاح':'Local storage unavailable'):watch?(ar?'إلغاء التنبيه':'Stop reminder'):(ar?'أخبرني عند الإطلاق':'Notify me at launch')}</button>}
  {!launched&&<small>{ar?'يظهر التنبيه هنا عند عودتك من هذا المتصفح.':'Shown here when you return in this browser.'}</small>}</div>
 </div>
}
