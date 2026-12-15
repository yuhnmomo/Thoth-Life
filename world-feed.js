import {readTime} from './time.js'


export function setupFeed(state,save){
 const panel=document.querySelector('#worldFeed')
 const list=panel.querySelector('ol')
 const summary=panel.querySelector('summary span')
 let entries=state.worldFeed??=[]
 // Move only the original system notifications, preserving manual pins and the summary cursor.
 let removed=0
 const before=entries.length
 state.log=state.log.filter((entry,i)=>{
  if(entry.role!=='system')return true
  if(i<state.summarized)removed++
  entries.push(entry)
  return false
 })
 if(entries.length!==before){
  if(removed)state.summarized-=removed
  const stamp=e=>Number((e.at||'').match(/第\s*(\d+)/)?.[1]||0)*1440+((Number(e.at?.slice(-5,-3)||0)+19)%24)*60+Number(e.at?.slice(-2)||0)
  entries.sort((a,b)=>stamp(a)-stamp(b))
  save()
 }
 function draw(){
  const latest=entries.at(-1)
  summary.textContent=latest?.text||'生活動態'
  list.replaceChildren()
  for(const entry of entries.slice(-50).reverse()){
   const row=document.createElement('li')
   const time=document.createElement('time')
   time.textContent=entry.at
   row.append(time,entry.text)
   list.append(row)
  }
  if(!latest)list.textContent='澆水、收成、洗碗和打掃的消息會出現在這裡。'
  list.scrollTop=0
 }
 draw()
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))panel.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.open=false})
 return (text,place='私人頂層公寓')=>{
  entries.push({role:'system',text,place,at:readTime(state.minutes).label})
  if(entries.length>200)entries=state.worldFeed=entries.filter((e,i)=>i>=entries.length-200||e.important)
  draw();save()
 }
}
