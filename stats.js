const labels=[
 ['hunger','飢餓度','#d2852f','吃完正餐、點心或喝飲料會降低'],
 ['dirt','骯髒度','#459da4','洗完澡會降低，外出時增加較快'],
 ['bond','親密值','#d75d75','親親、依偎和一起入睡時提升'],
 ['desire','情慾值','#9569b8','隨聊天、親親與依偎變化，隨時間緩降']
]
export function change(s,delta){
 for(const [k,v] of Object.entries(delta))s.stats[k]=Math.max(0,Math.min(100,s.stats[k]+v))
}
export function chatDesire(s,text,delta){
 // Plain-text providers may omit the optional score.
 const fallback=/停下|別碰|不想|不要|不舒服|生氣|想睡|冷靜/.test(text)?-2:
  /親親|吻我|抱緊|想抱|依偎|靠近他|想你|心動/.test(text)?2:0
 change(s,{desire:Number.isInteger(delta)?Math.min(5,Math.max(-5,delta)):fallback})
}
export function elapse(s,minutes,out){
 if(s.stats)change(s,{hunger:minutes/9,dirt:minutes/(out?13:22),desire:-minutes/36})
}
export function statsText(s){
 return labels.map(([k,label])=>label+Math.round(s.stats[k])).join('、')
}
export function setupStats(s){
 s.stats??={hunger:30,dirt:12,bond:25,desire:10}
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


