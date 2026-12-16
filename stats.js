const labels=[
 ['hunger','飢餓度','#d2852f','吃完正餐、點心或喝飲料會降低'],
 ['dirt','骯髒度','#459da4','洗完澡會降低，外出時增加較快'],
 ['bond','親密值','#d75d75','親親、依偎和一起入睡時提升'],
]
export function change(s,delta){
 for(const [k,v] of Object.entries(delta))s.stats[k]=Math.max(0,Math.min(100,s.stats[k]+v))
}
export function elapse(s,minutes,out){
 if(s.stats)change(s,{hunger:minutes/9,dirt:minutes/(out?13:22)})
}
export function statsText(s){
 return labels.map(([k,label])=>label+Math.round(s.stats[k])).join('、')
}
export function setupStats(s){
 s.stats??={hunger:30,dirt:12,bond:25}
 const panel=document.createElement('details')
 panel.id='vitals';panel.open=innerHeight>540
 const summary=document.createElement('summary');summary.textContent='生活與感情'
 const bars=document.createElement('div')
 bars.className='bars'
 panel.append(summary,bars)
 const rows=labels.map(([k,label,color,desc])=>{
  const row=document.createElement('div')
  row.innerHTML='<span>'+label+'</span><b></b><i><em></em></i>'
  row.title=desc;row.style.setProperty('--tone',color);bars.append(row)
  return [k,row]
 })
 document.getElementById('statsSlot').append(panel)
 return ()=>{
  for(const [k,row] of rows){
   const n=Math.round(s.stats[k])
   row.querySelector('b').textContent=n
   row.querySelector('em').style.width=n+'%'
  }
 }
}


