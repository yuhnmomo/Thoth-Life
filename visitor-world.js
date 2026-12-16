import {hair} from './backup.js'
// A visitor never enters the household actor list or its save.
const stops={entry:[5.5,4.5],plant:[6,4],sofa:[1,-.5],coffee:[2.5,-3.5],desk:[1,2.5],window:[0,-5]}
export function visitorWorld({doll,findPath,cam,canvas,seats,free,atHome}){
 const tag=document.createElement('div')
 tag.id='visitorTag';tag.hidden=true;document.body.append(tag)
 let reserved=null,lastMove=0,guest,path=[],wave=0,until=0,name='',speech='',destination='entry'
 function leave(){
  reserved=null;guest?.removeFromParent();guest=null;tag.hidden=true;path=[];wave=until=0;speech=''
 }
 function join(label,look){
  if(!atHome())return false
  leave();name=label;destination='entry'
  guest=doll(0x9472c3,hair[look]??0x473c57)
  guest.position.set(5.5,.06,4.5);tag.textContent='✦ '+name
  return true
 }
 function act(action,value){
  if(!guest||!atHome())return false
  if(['move','walk','sit'].includes(action)){
   let seat=null,target
   if(action==='move'&&Object.hasOwn(stops,value))target=stops[value]
   if(action==='walk'&&Array.isArray(value)&&value.length===2&&value.every(Number.isFinite)){
    target=value.map(v=>Math.round(v*2)/2)
    if(target[0]<-1.5||target[0]>7.5||Math.abs(target[1])>5.5)return false
   }
   if(action==='sit'&&['沙發','吧檯椅'].includes(value)){
    seat=seats.find(s=>s.label===value&&free(s))
    if(!seat)return false
    target=[Math.round(seat.x*2)/2,seat.front]
   }
   if(!target)return false
   const old=guest.userData.seat
   const start=old?{x:Math.round(old.x*2)/2,z:old.front}:guest.position
   const route=findPath(start,...target)
   if(route.dist>.1||route.steps.some(n=>n.x< -1.5))return false
   if(old){guest.position.set(start.x,.06,start.z);guest.userData.seat=null}
   reserved=seat;path=route.steps;destination=action==='walk'?'floor':seat?(value==='沙發'?'couch':'bar'):value;lastMove=performance.now()
  }else if(action==='wave')wave=performance.now()+2000
  else if(action==='say'&&typeof value==='string'&&value.trim()&&value.length<=80){
   speech=value.trim();until=performance.now()+7000
  }else return false
  return true
 }
 function frame(now){
  if(!guest)return
  const p=guest.position
  let remaining=Math.min(1,Math.max(0,(now-lastMove)/1000))*3
  lastMove=now
  while(path.length&&remaining>0){
   const n=path[0]
   const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz)
   if(d<=remaining){remaining-=d;p.x=n.x;p.z=n.z;path.shift()}
   else{guest.rotation.y=Math.atan2(dx,dz);p.x+=dx*remaining/d;p.z+=dz*remaining/d;break}
  }
  if(!path.length&&reserved){
   guest.userData.seat=reserved
   p.set(reserved.x,reserved.y-.34-guest.userData.extra,reserved.z)
   guest.rotation.y=reserved.yaw
  }else if(!path.length)guest.rotation.y=.4
  const stride=path.length?Math.sin(now*.017)*.6:0
  guest.userData.legs.forEach((l,i)=>l.rotation.x=guest.userData.seat?-1.32:i?stride:-stride)
  guest.userData.knees.forEach(k=>k.rotation.x=guest.userData.seat?1.32:0)
  guest.userData.arms[0].rotation.z=now<wave?2+.45*Math.sin(now*.017):0
  guest.userData.arms[1].rotation.x=-stride
  const q=p.clone();q.y+=2.4;q.project(cam)
  const box=canvas.getBoundingClientRect()
  tag.hidden=false;tag.textContent='✦ '+name+(now<until?' · '+speech:'')
  tag.style.left=Math.max(110,Math.min(innerWidth-110,box.left+(q.x+1)*box.width/2))+'px'
  tag.style.top=Math.max(tag.offsetHeight+6,box.top+(1-q.y)*box.height/2)+'px'
 }
 return {actor:()=>guest,occupies:seat=>!!seat&&reserved===seat,atHome,act,join,leave,frame,status:()=>guest?{destination,moving:!!path.length}:null}
}
