try{document.documentElement.classList.toggle('dark',(localStorage.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark')}catch{}
const input=document.querySelector('input');
if(input){
 const items=[...document.querySelectorAll('article')];
 input.oninput=()=>{
  let count=0;
  for(const el of items){el.hidden=!el.textContent.toLowerCase().includes(input.value.trim().toLowerCase());if(!el.hidden)count++}
  document.querySelector('output').textContent=count+' / '+items.length
 };
 input.oninput()
}
document.querySelector('button')?.addEventListener('click',()=>{
 const closed=[...document.querySelectorAll('details:not([open])')];
 closed.forEach(el=>el.open=true);
 window.addEventListener('afterprint',()=>closed.forEach(el=>el.open=false),{once:true});
 window.print()
})
