try{document.documentElement.classList.toggle('dark',(localStorage.theme|| (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark')}catch{}
const buttons=document.querySelectorAll('.path button');
function select(index){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 document.querySelectorAll('[data-step]').forEach((p,i)=>p.hidden=i!==index)
}
buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0)
