const $=id=>document.getElementById(id)
const history=$('history')
function bottom(){history.scrollTop=history.scrollHeight}
function message(l){
 const row=document.createElement('div')
 const mine=l.role==='user'
 row.className='message '+l.role
 if(!mine){
  const img=new Image()
  img.alt='';img.src=$('portrait').src
  if(!l.supporting)row.append(img)
 }
 const box=document.createElement('div'),meta=document.createElement('small'),p=document.createElement('p')
 meta.title=l.at+' · '+l.place
 meta.textContent=l.at.match(/\d{1,2}:\d{2}/)?.[0]||''
 p.textContent=l.text
 if(l.supporting){
  const who=document.createElement('strong');who.textContent=l.speaker
  box.append(who);row.classList.add('supporting')
 }
 box.append(p,meta);row.append(box)
 return row
}
export function showHistory(log,summary){
 history.replaceChildren()
 let start=log.length
 function older(){
  const previous=history.scrollHeight
  $('earlier')?.remove()
  const end=start;start=Math.max(0,end-60)
  history.prepend(...log.slice(start,end).map(message))
  if(start){
   const b=document.createElement('button')
   b.id='earlier';b.textContent='查看更早的訊息';b.onclick=older;history.prepend(b)
  }
  if(!start&&summary){
   const recap=document.createElement('details'),title=document.createElement('summary'),copy=document.createElement('div')
   recap.id='chatRecap';recap.open=true;title.textContent='前情 · 兩人的關係脈絡'
   copy.textContent=summary;recap.append(title,copy);history.prepend(recap)
  }
  history.scrollTop=history.scrollHeight-previous
 }
 older();bottom()
}
export function appendMessage(l){
 if(!$('scene').hidden){history.append(message(l));bottom()}
}
$('photo').onclick=()=>{
 $('fullPhoto').src=$('portrait').src
 $('photoView').showModal()
}
$('hidePhoto').onclick=()=>$('photoView').close()


