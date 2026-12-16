import {readTime,periods} from './time.js'
import * as T from 'three'
const weather=['☀ 晴朗','☁ 多雲','☂ 小雨']
const activities={'🌇':'窗邊看風景','📖':'沙發閱讀','☕':'咖啡角休息','🌿':'看看盆栽','💻':'整理工作','💕':'找你作伴','💤':'上床休息'}
const clothes=['晨霧睡衣','松綠家居服','焦糖外套','靛藍工作服']
const palettes=[[0xada0d4,0x746895,0xfff3e0],[0x45998c,0x174d48,0xffe4ac],[0xbf7247,0x633d37,0x354d60],[0x5085b7,0x234569,0xfff0d4]]
export function life(s,out=false){
 const {day,phase}=readTime(s.minutes??180)
 const forecast=i=>[0,1,2,0,2,1][(day-1+Math.floor(i/2))%6]
 const sky=forecast(phase)
 const icons=[day%2?'🌇':'🌿',day%2?'💻':'📖','☕',forecast(3)===2?'📖':'🌿',s.active?'💕':'🌇','💤']
 const outfit=palettes[s.outfit]?Number(s.outfit):out?2:phase===5||phase===0?0:phase===1?3:1
 const done=s.daily?.day===day?s.daily.done:{}
 const icon=icons[phase]
 return {day,phase,sky,icons,icon,outfit,done,weather:weather[sky],clothes:clothes[outfit],
  plan:done[phase]?null:icon,description:activities[icon]}
}
export function record(s,icon,save){
 const l=life(s)
 if(icon!==l.plan)return
 if(s.daily?.day!==l.day)s.daily={day:l.day,done:{}}
 s.daily.done[l.phase]=activities[icon]
 save()
}
export function lifeContext(s,out){
 const l=life(s,out)
 return '天氣：'+l.weather+'，穿著：'+l.clothes+'。這時段預定（可能改變）：'+l.description+'。今天實際到訪或開始過：'+(Object.entries(l.done).map(([i,a])=>periods[i].name+a).join('、')||'尚無紀錄')+'。'
}
export function showPlan(container,s,out,choose){
 const l=life(s,out)
 const box=document.createElement('div')
 box.id='todayPlan'
 box.innerHTML='<h3>第 '+l.day+' 天 · '+l.weather+'</h3><label>他的衣櫥 <select id="wardrobe"></select></label>'
 const picker=box.querySelector('select')
 picker.add(new Option('自動 · 依時段和地點','auto'))
 clothes.forEach((c,i)=>picker.add(new Option(c,i)))
 picker.value=s.outfit??'auto'
 picker.onchange=()=>choose(picker.value)
 const list=document.createElement('ol')
 l.icons.forEach((icon,i)=>{
  const row=document.createElement('li')
  const status=l.done[i]?'已開始':i<l.phase?'未記錄':i===l.phase?'本時段':'預定'
  row.classList.toggle('now',i===l.phase)
  row.innerHTML='<time>'+String(5+periods[i].start/60).padStart(2,'0')+':00</time><span>'+icon+' '+activities[icon]+'</span><small>'+status+'</small>'
  row.querySelector('span').textContent=icon+' '+(l.done[i]||activities[icon])
  list.append(row)
 })
 box.append(list);container.append(box)
}
export function dress(actor,index){
 if(actor.userData.wearing===index)return
 actor.userData.wearing=index
 const [shirt,trim,collar]=palettes[index]
 actor.traverse(o=>{
  if(!o.isMesh)return
  const code=o.userData.fabric??o.material.color.getHex()
  if(![0x5085b7,0x234569,0xfff0d4].includes(code))return
  if(!o.userData.fabric){o.userData.fabric=code;o.material=o.material.clone()}
  o.material.color.setHex(code===0x5085b7?shirt:code===0x234569?trim:collar)
 })
 actor.userData.scarf.visible=index===2
 actor.userData.buttons.visible=index===0
}
export function makeRain(scene,out){
 const n=out?350:160,coords=new Float32Array(n*6)
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(coords,3)
 geo.setAttribute('position',pos)
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xe4faff,transparent:true,opacity:out?.52:.7,depthWrite:false}))
 rain.frustumCulled=false
 scene.add(rain)
 for(let i=0;i<n;i++){
  const j=i*6
  coords[j]=out?Math.random()*16-8:(i%5-2)*3+Math.random()*2.5-1.25
  coords[j+2]=coords[j+5]=out?Math.random()*12-6:-5.66
 }
 return {rain,animate(now){
  if(!rain.visible)return
  for(let i=0;i<n;i++){
   const j=i*6
   coords[j+3]=coords[j]+(out?.08:.012)
   coords[j+1]=(out?0:.68)+(1-(now*(out?.0009:.0002)*(1+i%4*.13)+i*.618)%1)*(out?8:1.65)
   coords[j+4]=coords[j+1]-(out?.32:.085)
  }
  pos.needsUpdate=true
 },dispose(){geo.dispose();rain.material.dispose()}}
}
