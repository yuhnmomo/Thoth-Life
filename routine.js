import {drawEvent} from './daily-events.js'
import {periods} from './time.js'
// 站位是公寓裡可走的半格座標，朝向指向家具。
const spots=[
 ['☕',2.5,-3.5,Math.PI,[1,4],['咖啡好香。','要不要一起喝杯咖啡？']],
 ['📖',1,-.5,Math.PI,[2,6],['再看一頁就好。','有一段話想念給你聽。']],
 ['💤',-5,-.5,Math.PI,[6],['有點想睡了…','陪我休息一下，好嗎？']],
 ['💻',1,2.5,0,[5,7],['今天的紀錄整理好了。','我在整理我們的回憶。']],
 ['🌇',0,-5,Math.PI,[0,5],['窗外的雲好像棉花糖。','過來一起看風景吧。']],
 ['🌿',6,4,Math.PI/2,[1,2],['又多了一片新葉。','要幫這盆植物取名字嗎？']],
 ['💕',0,0,0,[0,3,4,7],['想靠近你一點。','現在有空陪我一下嗎？']]
]
export function createRoutine(getState,save){
 const bubble=document.createElement('button')
 bubble.id='bubble';bubble.hidden=true;document.querySelector('#world').append(bubble)
 const inviteBar=document.querySelector('#invite')
 document.querySelector('#later').onclick=clear
 let planned=null,onArrival,weather,canNap=()=>false
 let task=null,delay=0,count=0,previous=null
 function clear(){
  inviteBar.hidden=true;task=null;delay=1.2;bubble.hidden=true
 }
 function show(text){
  bubble.textContent=text
  bubble.hidden=false
  bubble.classList.remove('fade')
  bubble.setAttribute('aria-label',text+'，點擊和他聊天')
 }
 function choose(actor,player,trait,active,valid,path,phase=1,deskBusy=false,privateRoom=false){
  const options=spots.filter(t=>(t[0]!=='💤'||phase===5||(phase===2&&canNap()))&&(!privateRoom||t[0]!=='💕')&&(!deskBusy||t[0]!=='💻')&&t!==previous&&(active||t[0]!=='💕')&&
    (t[0]==='💕'||Math.hypot(t[1]-player.x,t[2]-player.z)>.8))
  const pool=options.flatMap(t=>Array((t[4].includes(trait)?3:1)+(periods[phase].prefer.includes(t[0])?4:0)).fill(t))
  const t=options.find(o=>o[0]===planned)||(phase===5&&previous===null?spots[2]:pool[Math.floor(Math.random()*pool.length)])
  const [icon,x,z,yaw,,lines]=t
  let target={x,z}
  if(icon==='💕'){
   const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>({x:Math.round(player.x*2)/2+a,z:Math.round(player.z*2)/2+b}))
   target=near.find(p=>valid(p.x,p.z))
   if(!target){delay=1;return}
  }
  let result=path(actor,target.x,target.z,player)
  if(result.dist>.3)result=path(actor,target.x,target.z)
  if(result.dist>.3){delay=1;return}
  previous=t
  const invite=active&&!privateRoom&&icon!=='💤'&&((icon==='💕'&&planned===icon)||++count%3===0)
  task={icon,yaw,invite,lines,path:result.steps,elapsed:0,stay:icon==='💤'&&phase===2?15:20+Math.random()*25,stage:'walking'}
  show(icon)
 }
 function tick(dt,actor,player,trait,active,valid,path,phase=1,deskBusy=false,privateRoom=false){
  if(!task){delay-=dt;if(delay<=0)choose(actor.position,player,trait,active,valid,path,phase,deskBusy,privateRoom)}
  if(!task)return []
  if(privateRoom&&task.icon==='💕'){clear();return []}
  const t=task
  if(t.path.length)return t.path
  if(t.stage==='walking'){
   t.stage='rest'
   if(active&&!privateRoom){
    const wantsJoke=t.invite&&t.icon!=='💕'&&Math.random()<.5
    const lines=wantsJoke?['我想跟你說一件事。','有件事想跟你說，先答應我，聽完別翻白眼。','joke']:drawEvent(getState(),t.icon,phase,weather,trait)
    if(lines){t.lines=lines;save()}
   }
   if(t.icon===planned){planned=null;onArrival?.(t.icon)}
   actor.rotation.y=t.icon==='💕'?Math.atan2(player.x-actor.position.x,player.z-actor.position.z):t.yaw
   if(t.icon==='💤')show('💤')
   else if(t.invite&&!privateRoom){
    t.stage='invite';show('💬 '+t.lines[0])
    inviteBar.querySelector('span').textContent=t.icon==='💕'?'一起依偎一下？':'聊一下嗎？'
    inviteBar.hidden=false
   }
   else if(active)show(t.icon+' '+t.lines[0])
  }
  t.elapsed+=dt
  if(t.stage==='invite'){
   if(t.elapsed>=18||privateRoom)clear()
   return []
  }
  if(t.icon==='💤'&&phase===5)return []
  if(t.icon!=='💤'&&t.elapsed>6)bubble.classList.add('fade')
  if(t.icon!=='💤'&&t.elapsed>=6.6)bubble.hidden=true
  if(t.elapsed>=t.stay)clear()
  return []
 }
 return {bubble,clear,tick,
  moving(){return task?.stage==='walking'},
  plan(icon,sky,arrived,napAllowed){planned=icon;weather=sky;onArrival=arrived;canNap=napAllowed},
  invitation(){return task?.stage==='invite'?task.icon:null},reset(){clear();count=0;previous=null;delay=.5},
  seat(){return task?.stage==='walking'?null:({'📖':'沙發','💻':'電腦椅','💤':'雙人床'})[task?.icon]},
  line(){return task?.lines}}
}








