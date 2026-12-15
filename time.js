import {elapse} from './stats.js'
// One game day starts at 05:00. Store elapsed game minutes from that point.
export const periods=[
 {name:'清晨',start:0,prefer:'☕🌇🌿',sun:0xffc698,power:1.35,sky:'#f5c8ba'},
 {name:'上午',start:180,prefer:'💻📖🌿',sun:0xffedce,power:1.86,sky:'#98cfdf'},
 {name:'中午',start:420,prefer:'☕',sun:0xfff6dc,power:2.12,sky:'#84cde7'},
 {name:'下午',start:540,prefer:'📖🌿💕',sun:0xffdfb5,power:1.7,sky:'#b3cfdc'},
 {name:'晚上',start:780,prefer:'☕📖💕',sun:0xffa67b,power:1.1,sky:'#947fa9'},
 {name:'深夜',start:1080,prefer:'💤',sun:0x97bfff,power:.72,sky:'#253654'}
]
export function readTime(minutes){
 const offset=Math.floor(minutes)%1440
 const phase=periods.findLastIndex(p=>offset>=p.start)
 const wall=(offset+300)%1440
 const two=n=>String(n).padStart(2,'0')
 const day=Math.floor(minutes/1440)+1
 return {phase,day,label:'第 '+day+' 天 · '+periods[phase].name+' '+two(Math.floor(wall/60))+':'+two(wall%60),
 next:Math.floor(minutes/1440)*1440+(periods[phase+1]?.start??1440)}
}
export function advance(s,minutes,out,sleep=false){
 // One energy tick per six game minutes, even when skipping across periods.
 const ticks=Math.floor((s.minutes+minutes)/6)-Math.floor(s.minutes/6)
 elapse(s,minutes,out)
 s.minutes+=minutes
 s.energy=Math.max(0,Math.min(100,s.energy+ticks*(out?-1:sleep?4:2)))
}
export function gameClock(s,save,away,update,sleeping){
 s.minutes??=180;s.speed??=1;s.paused??=false
 const $=id=>document.getElementById(id)
 const panel=$('clock')
 let before=performance.now(),lastSaved=s.minutes
 function render(){
  const {label,phase}=readTime(s.minutes)
  $('time').textContent=label
  $('pause').textContent=s.paused?'繼續':'暫停'
  $('speed').value=String(s.speed)
  panel.classList.toggle('frozen',s.paused)
  update(phase,s.paused)
 }
 function tick(){
  const now=performance.now(),seconds=(now-before)/1000;before=now
  if(s.story?.current||$('cookView').open||document.querySelector('#menu')?.open||s.paused||document.hidden||$('modal').open||!$('scene').hidden)return
  const old=Math.floor(s.minutes)
  advance(s,seconds*.4*s.speed,away(),sleeping())
  if(old!==Math.floor(s.minutes))render()
  if(s.minutes-lastSaved>=6){save();lastSaved=s.minutes}
 }
 $('pause').onclick=()=>{tick();s.paused=!s.paused;render();save()}
 $('speed').onchange=e=>{const speed=Number(e.target.value);tick();s.speed=speed;render();save();e.target.blur()}
 $('skip').onclick=()=>{
  before=performance.now()
  advance(s,readTime(s.minutes).next-s.minutes,away(),sleeping())
  lastSaved=s.minutes;render();save()
 }
 document.addEventListener('visibilitychange',()=>{before=performance.now();save()})
 window.addEventListener('pagehide',save)
 render();setInterval(tick,250)
}



