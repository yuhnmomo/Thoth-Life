import {visitorWorld} from './visitor-world.js'
import {change} from './stats.js'
import {periods} from './time.js'
import {windows} from './materials.js'
let phase=1,frozen=false
export function setTime(index,paused,force=false){
 frozen=paused
 if(phase===index&&!force)return
 if(!force){stopAutoSweep();dirtySeconds=0;endPair();routine.reset();rise(actors[1])}
 updateGarden()
 phase=index
 const l=life(playerState,outside)
 routine.plan(l.plan,l.sky,icon=>record(playerState,icon,saveLife),()=>playerState.lastNapDay!==l.day)
 refreshLook()
 rain.rain.visible=l.sky===2
 lightOverride=null;updateLights(true);refreshDust()
 const t=periods[index]
 const sun=scene.children.find(o=>o.isDirectionalLight)
 sun.color.setHex(t.sun);sun.intensity=t.power+(outside ? .26 : 0)
 const ambient=scene.children.find(o=>o.isHemisphereLight)
 ambient.intensity=(outside?2:1.48)*[.91,1,1,.97,.82,.66][phase]
 ambient.color.setHex(phase===5?0xabc5ff:0xfff4e5)
 for(const m of windows)m.color.setHex([0xffdbbe,0xffffff,0xffffff,0xffead0,0xffb492,0x647dc2][phase])
 if(l.sky){
  sun.intensity*=l.sky===2?.47:.76
  ambient.color.lerp(new T.Color(0xa7c5e8),.35)
  for(const m of windows)m.color.multiplyScalar(l.sky===2?.58:.82)
 }
 document.body.classList.toggle('night',phase>=4)
 document.body.style.background='linear-gradient('+(phase>=4?t.sky:l.sky===2?'#819eb6':l.sky===1?'#bfd2db':t.sky)+','+(phase===5?'#665c80':'#fae7d9')+')'
}
import {life,dress,makeRain,record} from './life.js'
let rain,saveLife
let lightOverride=null,lightState,wasSleeping
function updateLights(force=false){
 if(outside)return
 const bed=anyInBed()
 if(bed!==wasSleeping){lightOverride=null;wasSleeping=bed}
 const on=lightOverride??(phase>=4&&!bed)
 if(!force&&on===lightState)return
 lightState=on
 lamp.color.setHex(on?0xffdb85:0xb3a899)
 for(const o of scene.children)if(o.isPointLight)o.intensity=on?2.4:0
}
function toggleLamp(){
 lightOverride=!lightState;updateLights()
 tip(lightState?'💡 開燈':'已關燈')
}
export function refreshLook(){dress(actors[1],life(playerState,outside).outfit)}
import {apartment,lamp} from './apartment.js'
import {createRoutine} from './routine.js'
const routine=createRoutine(()=>playerState,()=>saveLife()),head=new T.Vector3()
let outside=false,persona=0,active=true
export function currentLine(){return routine.line()}
import * as T from './three.js'
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
document.querySelector('#world').append(renderer.domElement)
const cam=new T.OrthographicCamera(-10,10,10,-10,.1,100)
let scene,angle=.48,zoom=1,items,blocks,actors,route,finish,clock,ground
const cream=0xfff0d4,wood=0xb87758,mint=0x60b9ab,pink=0xf58c87,ink=0x335064,white=0xfffaf0
const initialPitch=Math.atan2(17.5,22)
let pitch=initialPitch
function resize(){
 const bounds=document.getElementById('world').getBoundingClientRect()
 const w=Math.max(1,Math.round(bounds.width)),height=Math.max(1,Math.round(bounds.height))
 const ratio=w/height,h=Math.max(7.85,10.35/ratio)/zoom
 Object.assign(cam,{left:-h*ratio,right:h*ratio,top:h,bottom:-h})
 cam.position.set(22*Math.sin(angle),.5+22*Math.tan(pitch),22*Math.cos(angle));cam.lookAt(0,.5,0)
 cam.updateProjectionMatrix();if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(height*renderer.getPixelRatio()))renderer.setSize(w,height,false)
}
export function turn(){angle=.48;pitch=initialPitch;zoom=1;resize()}
window.onresize=resize;resize()
new ResizeObserver(()=>{resize();if(scene)renderer.render(scene,cam)}).observe(document.querySelector('#world'))
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,20,14),cyl=new T.CylinderGeometry(.5,.5,1,32)
const mats=new Map()
function mesh(x,y,z,w,h,d,c,shape=cube,parent=scene){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.85}))
 const m=new T.Mesh(shape,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d)
 m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
function solid(x,z,w,d,h,c,action){
 blocks.push([x,z,w/2+.23,d/2+.23])
 const m=mesh(x,h/2,z,w,h,d,c)
 if(action)items.push([m,action])
 return m
}
function tree(x,z){
 solid(x,z,.25,.25,1,wood)
 mesh(x,1.32,z,1.24,1.7,1.24,0x479d87,sphere)
 mesh(x+.24,1.65,z,.75,1,.75,0x87c993,sphere)
}
function doll(c,hair){
 const g=new T.Group();scene.add(g)
 const girl=c===pink,skin=0xffd0ad,accent=girl?0xbd515a:0x234569
 const add=(x,y,z,w,h,d,color,geo=sphere,parent=g)=>mesh(x,y,z,w,h,d,color,geo,parent)
 const eyes=[],legs=[],arms=[],knees=[],extra=girl?0:.34
 for(const sign of [-1,1]){
  const hip=new T.Group();hip.position.set(.132*sign,.44,0);g.add(hip);legs.push(hip)
  const thigh=girl ? .18:.36
  const knee=new T.Group()
  hip.add(knee);knees.push(knee);knee.position.y=-thigh
  add(0,-thigh/2,0,.19,thigh+.045,.21,girl?skin:ink,cyl,hip)
  const shin=.34+extra-thigh
  add(0,-shin/2,0,.185,shin+.04,.2,girl?skin:ink,cyl,knee)
  add(0,-shin+.03,0,.198,girl ? .15:.075,.21,white,cyl,knee)
  add(0,-shin-.02,.046,.233,.174,.33,accent,sphere,knee)
  add(0,-shin-.071,.046,.236,.071,.334,cream,sphere,knee)
  const shoulder=new T.Group();shoulder.position.set(.269*sign,.816,0);g.add(shoulder);arms.push(shoulder)
  shoulder.rotation.z=sign*.18
  add(0,-.142,0,.206,.429,.235,c,sphere,shoulder)
  add(0,-.286,0,.18,.072,.19,cream,cyl,shoulder)
  add(0,-.367,.015,.178,.194,.18,skin,sphere,shoulder)
 }
 add(0,.673,0,.608,.67,.532,c)
 if(girl){
  add(0,.448,0,.73,.237,.64,c)
  add(0,.419,0,.707,.144,.61,cream)
  add(0,.623,0,.598,.058,.514,accent,cyl)
 }else{
  add(0,.505,0,.553,.16,.47,accent,cyl)
  add(0,.704,.255,.033,.35,.028,white,cube)
  add(.139,.733,.237,.104,.073,.037,0xffcb62,cube)
 }
 add(0,.887,.016,.58,.198,.546,cream)
 for(const sign of [-1,1])add(sign*.087,.841,.262,.19,.103,.088,accent).rotation.z=sign*.41
 add(0,.838,.289,.081,.081,.081,0xffc05b)
 // Layered hair, side locks and face
 add(0,1.297,-.066,1.031,1.01,.968,hair)
 if(girl){
  add(0,1.742,-.26,.539,.5,.491,hair)
  add(0,1.616,-.24,.507,.118,.46,c,cyl)
  for(const sign of [-1,1])add(sign*.13,1.715,-.465,.315,.18,.14,c).rotation.z=sign*.36
 }else{
  for(let i=-1;i<=1;i++)add(.178*i,1.684,.055,.285,.32,.29,hair).rotation.z=.52
 }
 add(0,1.235,.056,.963,.874,.913,skin)
 for(const sign of [-1,1]){
  add(sign*.456,1.18,.045,.166,.21,.184,skin)
  add(sign*.432,1.348,.176,.139,.426,.249,hair).rotation.z=sign*.14
  eyes.push([add(sign*.177,1.229,.48,.105,.155,.064,0x38293b),add(sign*.161,1.262,.511,.034,.041,.022,white)])
  add(sign*.178,1.354,.45,.128,.027,.042,hair).rotation.z=-sign*.12
  add(sign*.288,1.133,.405,.127,.058,.044,0xf19388)
 }
 add(0,1.107,.487,.095,.031,.028,0x984a49)
 for(const [x,y,r,w] of [[-.29,1.548,-.56,.33],[.267,1.557,.63,.36],[-.063,1.612,girl?-.38:.52,.495]])
  add(x,y,.327,w,.287,.324,hair).rotation.z=r
 if(girl)for(const x of [.33,.387])add(x,1.535,.455,.05,.172,.05,0xffcf59).rotation.z=.64
 for(const part of g.children)part.position.y+=extra
 let scarf,buttons
 if(!girl){
  scarf=add(0,1.22,.085,.63,.18,.56,0x983947)
  add(.16,-.16,.19,.14,.34,.14,0x983947,cube,scarf)
  buttons=new T.Group();g.add(buttons)
  for(const y of [.94,1.04,1.14])add(0,y,.271,.055,.055,.05,0xffda98,sphere,buttons)
 }
 g.userData={legs,arms,knees,extra,eyes,scarf,buttons};return g
}

export function anyInBed(){return !!actors?.some(a=>a.userData.seat?.bed)}
export function sleeping(){return !!actors?.[1].userData.seat?.bed}
function recline(g,on){
 g.rotation.x=on?-Math.PI/2:0
 for(const [eye,shine] of g.userData.eyes){
  eye.scale.y=on ? .025 : .155
  shine.visible=!on
 }
}
const seats=[]
const tip=text=>document.querySelector('#tip').textContent=text
function rise(g){
 const seat=g.userData.seat
 if(!seat)return
 g.position.set(Math.round(seat.x*2)/2,.06,seat.front)
 seat.cover?.(false);recline(g,false);g.userData.seat=null
 if(seat.bed)refreshFood()
 if(g===actors[0])tip('點椅子坐下 · 點地板移動')
}
function sit(g,seat){
 if(actors.some(a=>a.userData.seat===seat))return false
 g.userData.seat=seat
 g.position.set(seat.x,seat.y-.34-g.userData.extra,seat.z)
 g.rotation.y=seat.yaw
 if(seat.bed){refreshFood();seat.cover(true);recline(g,true);g.position.set(seat.x,seat.y,seat.z+g.userData.extra)}
 return true
}
function selectSeat(seat){
 endPair()
 const player=actors[0]
 if(player.userData.seat===seat){rise(player);return}
 if(actors[1].userData.seat===seat){tip('他坐在這裡了，挑個旁邊的位置吧');return}
 walk(seat.x,seat.front,()=>{
  if(sit(player,seat))tip(seat.bed?'躺在雙人床上 · 點地板或按 WASD 起床':'坐在'+seat.label+'上 · 點地板起身')
  else tip('這個位置有人了，換個位置吧')
 })
}
import {createKitchen,at} from './kitchen.js'
let kitchen,food,onKitchen,consume
const kitchenBar=document.createElement('div')
kitchenBar.id='kitchenBar'
document.querySelector('#dock').prepend(kitchenBar)
const kitchenButtons={}
for(const k of ['coffee','meal']){
 const button=document.createElement('button')
 button.onclick=()=>food[k]?eat(k):order(k)
 kitchenBar.append(button);kitchenButtons[k]=button
}
import {setupMenu} from './menu.js'
import {recommend,findDish,crops,initialize,specialty,recipes} from './recipes.js'
let playerState,openMenu
const launch=document.createElement('button')
launch.id='menuLaunch';launch.textContent='🍽 點菜';launch.onclick=()=>openMenu()
kitchenBar.append(launch)
export function configureKitchen(state,callback,save){
 state.dishes??={meal:0,coffee:0}
 saveLife=save;initialize(state);playerState=state;food=state.food;onKitchen=callback
 openMenu=setupMenu(state,save,{notify:callback,phase:()=>phase,refresh:updateGarden,ripe,water:()=>water(shower.garden),busy:()=>foodBusy()||anyInBed(),order})
}
export function autoCook(){
 if(anyInBed()||!playerState.autoMeal||outside||washing||foodBusy()||food.meal||![0,2,4].includes(phase))return
 if(paused()||finish)return
 order('meal')
}
export function kitchenState(){
 if(visit)return "正在用浴室，稍後再點餐。"
 if(cuddling())return '兩人清醒地依偎在床上，暫停點餐。'
 if(anyInBed())return '睡眠中，起床後才能點餐。'
 if(outside)return '外出中，不能下廚。'
 if(kitchen?.busy||consume)return '廚房忙碌，不接單。'
 return ['coffee','meal'].map(k=>food[k]?food[k]+'已上桌，此類不能再點':(k==='coffee'?'飲料':'餐點')+'可接單').join('，')+'。拿手菜：'+specialty(playerState)+'。收藏：'+playerState.favorites.join('、')+'。菜單：'+recipes.map(r=>r.name).join('、')
}
export function foodBusy(){return !!(kitchen?.busy||consume||scrub||visit)}
function refreshFood(){
 refreshDishes()
 for(const k in kitchenButtons){
  const b=kitchenButtons[k]
  b.textContent=food[k]?(k==='coffee'?'☕ 喝'+food[k]:'🍽 吃飯 · '+food[k]):(k==='coffee'?'☕ 泡咖啡':'🍳 做飯')
  b.disabled=foodBusy()||washing||anyInBed()
 }
 kitchenBar.hidden=outside||washing
 document.getElementById('settings').disabled=!!(washing||visit||kitchen?.busy||consume)
 launch.disabled=!!washing||!!visit||!!scrub||anyInBed()
 launch.textContent=anyInBed()?'💤 起床後點菜':'🍽 點菜'
}
export function order(k,requested){
 const chosen=findDish(requested)
 if(chosen)k=chosen.slot
 if(visit||scrub||anyInBed()||finish||outside||washing||consume||!['coffee','meal'].includes(k)||!kitchen||kitchen.busy||food[k])return false
 endPair()
 // Furniture occupies blocked cells. Stand in the aisle before pathfinding.
 stopAutoSweep();routine.clear();rise(actors[1])
 const item=chosen||(k==='coffee'?findDish('咖啡'):recommend(playerState,k,phase))
 if(!kitchen.start(k,item.name))return false
 refreshFood()
 tip('正在準備'+item.name+'…')
 return true
}
function eat(k){
 if(visit||scrub||anyInBed()||(sweeping&&!sweeping.guest)||finish||outside||washing||kitchen.busy||consume||!food[k])return
 const stool=seats.find(s=>s.label==='吧檯椅'&&s.x===at[k])
 function begin(){
  if(actors[0].userData.seat!==stool&&!sit(actors[0],stool))return
  consume={k,time:0};refreshFood();tip(k==='coffee'?'☕ 喝咖啡中':'🍽 用餐中')
 }
 if(actors[0].userData.seat===stool)begin()
 else walk(stool.x,stool.front,begin)
}
function serve(k){
 refreshFood()
 const ingredient=findDish(food[k]).ingredient
 const fresh=gardenState.stockByName[ingredient]>0
 if(fresh){gardenState.stockByName[ingredient]--;updateGarden()}
 playerState.lastDish[k]=food[k]
 const text=(fresh?'用了冰箱裡的'+ingredient+'。':'')+food[k]+'好了，在吧檯等你。'
 tip(text);onKitchen(text)
}
function eating(dt){
 if(!consume)return
 const {k}=consume
 if(actors[0].userData.seat?.x!==at[k]){consume=null;refreshFood();return}
 consume.time+=dt
 actors[0].userData.arms[1].rotation.x=-1.6+.65*Math.sin(consume.time*6)
 if(consume.time>=3){
  const eaten=food[k]
  change(playerState,{hunger:k==='coffee'?-6:findDish(eaten).group===2?-20:-48})
  playerState.dishes[k]++;refreshDishes()
  food[k]=false;consume=null;kitchen.table(k);refreshFood()
  const text=(k==='coffee'?'喝完':'吃完')+eaten+'了。'
  tip(text);onKitchen(text)
 }
}
let shower,washing=false,leaving=[]
const endBath=document.createElement('button')
endBath.textContent='結束淋浴';endBath.id='endBath';endBath.hidden=true
document.querySelector('nav').append(endBath)
endBath.onclick=()=>shower.end()
function washMode(on){
 washing=on;cleanButton.disabled=on;refreshFood()
 endBath.hidden=!on
 for(const id of ['go','talk','settings'])document.getElementById(id).disabled=on
 routine.bubble.disabled=on
}
let visit=null
function inBathroom(x,z){return x<-1.65&&z>1}
function visitFrame(dt){
 if(outside||washing||frozen||pair||leaving.length)return
 const guest=actors[1]
 if(!visit){
  if(foodBusy()||finish||route.length||sleeping()||held.size||inBathroom(actors[0].position.x,actors[0].position.z))return
  const day=today(),mins=playerState.minutes%1440
  const key=phase===0||phase===1&&mins>=210?'morning':phase===2&&mins>=450?'lunch':phase===5?'night':null
  if(!key||playerState.visits?.[key]===day)return
  const toilet=key==='lunch'
  const result=findPath(guest.position,toilet?-5:-3.5,toilet?3.5:2.5)
  if(result.dist>.1)return
  stopAutoSweep();rise(guest);routine.clear()
  visit={key,day,mode:toilet?'toilet':'teeth',path:findPath(guest.position,toilet?-5:-3.5,toilet?3.5:2.5).steps,started:false}
  refreshFood()
 }
 const b=routine.bubble
 b.hidden=false;b.classList.remove('fade');b.disabled=true
 b.textContent=visit.mode==='teeth'?'🪥 刷牙':'🚽 如廁'
 b.setAttribute('aria-label',b.textContent)
 if(visit.path.length)return
 if(!visit.started){
  visit.started=true;shower.begin(visit.mode)
  for(const part of shower.brush)part.visible=visit.mode!=='teeth'
 }
 if(!shower.tick(dt,guest))return
 for(const part of shower.brush)part.visible=true
 playerState.visits??={}
 playerState.visits[visit.key]=visit.day
 visit=null;b.disabled=false;routine.clear();refreshFood();saveLife()
}
let bathroomMode
function startBathroom(mode){
 if(visit){tip("浴室有人，等他出來再用。");return}
 const tub=mode==='tub',toilet=mode==='toilet',teeth=mode==='teeth'
 walk(teeth?-3.5:toilet?-5:tub?-3.5:-7,teeth?2.5:3.5,()=>{
  bathroomMode=mode;shower.begin(mode)
  for(const part of shower.brush)part.visible=!teeth
  endBath.textContent=teeth?'結束刷牙':toilet?'沖水離開':tub?'結束泡澡':'結束淋浴'
  const guest=actors[1].position
  if(guest.x<-1.6&&guest.z>1){
   routine.clear();leaving=findPath(guest,-1,3).steps
  }
  washMode(true)
  tip(teeth?'🪥 刷牙中…':toilet?'🚽 如廁中，請稍候…':tub?'🛁 浴室 · 泡澡中':'🚿 浴室 · 淋浴中')
 })
 tip('前往浴室 …')
}
let gardenMessage,watering,waterState,today,gardenState,period
const crop=document.createElement('button')
crop.id='crop';crop.hidden=true;document.getElementById('gardenSlot').append(crop)
crop.onclick=()=>water(shower.garden)
export function setupPlants(state,day,garden,now,notify){gardenMessage=notify;waterState=state;today=day;gardenState=garden;period=now}
function ripe(){return gardenState.planted!=null&&period()>gardenState.planted}
function updateGarden(){
 crop.hidden=outside||!shower?.garden
 if(crop.hidden)return
 crop.disabled=washing
 const seed=gardenState.seed
 for(const fruit of shower.garden.fruit){
  fruit.visible=ripe()
  const [color,y]=({番茄:[0xf14d32,.35],草莓:[0xe7215c,.26],胡蘿蔔:[0xff8829,.52],玉米:[0xffcc24,.47]})[seed]
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
  fruit.material=mats.get(color);fruit.scale.y=y
 }
 const action=ripe()?'收'+seed:gardenState.planted!=null?'生長中':'澆水'
 crop.textContent=crops[seed]+' '+action+' · 庫存 '+gardenState.stockByName[seed]
}
function finishWater(done=false){
 if(!done){if(!sweeping?.guest)cancelSweep();cancelDishes()}
 if(!watering)return
 const {group,pot,key,angles}=watering
 scene.remove(group)
 pot.leaves.forEach((m,i)=>m.rotation.z=angles[i])
 watering=null
 if(done){
  if(pot.crop){gardenState.planted=period();updateGarden()}
  else waterState[key]=today()
  const text=pot.crop?'🌱 '+gardenState.seed+'已澆水，下一時段可收成。':'🌱 澆好水了，葉子精神多了。'
  tip(text);gardenMessage(text)
 }
}
function water(pot){
 if(outside||washing||consume||watering)return
 if(pot.crop&&gardenState.planted!=null){
  if(!ripe()){tip('🌱 正在生長，下一時段就能採收。');return}
  walk(6,4,()=>{
   if(!ripe())return
   gardenState.stockByName[gardenState.seed]++;gardenState.planted=null;updateGarden()
   const text=crops[gardenState.seed]+' 收了一份'+gardenState.seed+'，已放進冰箱。'
   tip(text);gardenMessage(text)
  });return
 }
 const key=pot.x+','+pot.z
 if(key==='5.55,-1.47'&&waterState[key]==null)waterState[key]=waterState['5.55,-0.97']
 if(waterState[key]===today()){tip('🌿 這盆今天已經澆過水了');return}
 const destinations={
  '-7,0':[-6,0], '7.25,3.8':[6,4], '-7.34,4.9':[-6,5], '-2.57,1.55':[-2.5,2.5],
  '3.34,-5.28':[3.5,-4], '5.55,-1.47':[5.5,-2.5], '-7.47,-1.04':[-6.5,-1], '2.17,4.64':[2,3.5]
 }
 const [x,z]=destinations[key]
 walk(x,z,()=>{
  const a=actors[0],group=new T.Group()
  scene.add(group)
  const yaw=Math.atan2(pot.x-x,pot.z-z)
  a.rotation.y=yaw
  group.rotation.y=yaw;group.position.set(x,0,z)
  const y=Math.max(1.02,pot.y+.36)
  mesh(0,y,.52,.42,.39,.42,0xf2ac45,cyl,group)
  mesh(0,y+.15,.52,.45,.04,.45,cream,cyl,group)
  mesh(0,y+.03,.79,.08,.43,.08,0xf2ac45,cyl,group).rotation.x=1.35
  const drops=Array.from({length:7},()=>mesh(0,0,0,.066,.11,.066,0x54cfff,sphere,group))
  watering={group,pot,key,drops,y,d:Math.hypot(pot.x-x,pot.z-z),angles:pot.leaves.map(m=>m.rotation.z),t:0}
  tip('💧 正在澆水')
 })
}
function pour(dt){
 const w=watering
 if(!w)return
 w.t+=dt
 actors[0].userData.arms.forEach(m=>m.rotation.x=-1.28)
 w.drops.forEach((m,i)=>{
  const t=(i/7+w.t*1.5)%1
  m.position.set(.06*Math.sin(i),w.y+.07-(w.y+.07-w.pot.y)*t*t,1+(w.d-1)*t)
 })
 w.pot.leaves.forEach((m,i)=>m.rotation.z=w.angles[i]+.14*Math.sin(i+6*w.t))
 if(w.t>=3)finishWater(true)
}
const washButton=document.querySelector('#washDishes')
let sink, scrub=null
const dishCount=()=>playerState.dishes.meal+playerState.dishes.coffee
function setupDishSink(){
 const plates=[],cups=[]
 const parts=shower.sinkParts
 for(let i=0;i<4;i++)plates.push(mesh(4.01,1.15+.06*i,-5,.55,.06,.46,cream,cyl))
 for(let i=0;i<2;i++)cups.push(mesh(4.43,1.23,-5.15+.3*i,.21,.23,.21,0xe87861,cyl))
 for(const part of [...parts,...plates,...cups])items.push([part,startDishes])
 const stream=mesh(4.14,1.31,-5.06,.046,.32,.046,0x9ae5fa,cyl)
 const sponge=mesh(4,1.3,-4.76,.21,.105,.13,0xffcd57)
 const foam=Array.from({length:14},()=>mesh(4,1.2,-5,.13,.13,.13,white,sphere))
 sink={plates,cups,stream,sponge,foam}
}
function refreshDishes(){
 washButton.hidden=outside
 if(outside||!sink)return
 const n=dishCount()
 washButton.textContent='🫧 洗碗 · '+n
 washButton.disabled=!n||washing||foodBusy()
 washButton.title='盤子 '+playerState.dishes.meal+' · 杯子 '+playerState.dishes.coffee
 sink.plates.forEach((m,i)=>m.visible=i<playerState.dishes.meal)
 sink.cups.forEach((m,i)=>m.visible=i<playerState.dishes.coffee)
 for(const m of [sink.sponge,sink.stream,...sink.foam])m.visible=!!scrub
}
washButton.onclick=startDishes
function startDishes(){
 if(outside||washing||scrub)return
 if(!dishCount()){tip('✨ 餐具都洗乾淨了');return}
 if(foodBusy()){tip('廚房忙碌中，稍後再洗。');return}
 walk(4,-3.5,()=>{
  scrub={t:0,total:dishCount()}
  actors[0].rotation.y=Math.PI;refreshFood()
 })
 tip('🫧 前往水槽洗碗')
}
function cancelDishes(){
 if(!scrub)return
 scrub=null;refreshFood();tip('已停止洗碗')
}
function washFrame(dt){
 if(!scrub)return
 const t=scrub.t+=dt,wave=Math.sin(t*9)
 actors[0].userData.arms[0].rotation.x=-1.6+.24*wave
 actors[0].userData.arms[1].rotation.x=-1.55
 sink.sponge.position.set(4.09+.21*wave,1.26+.05*Math.cos(t*9),-4.78)
 sink.foam.forEach((m,i)=>{
  const f=(t*.9+i*.618)%1
  m.position.set(4.14+.31*Math.sin(i*7),1.21+.49*f,-4.96+.23*Math.cos(i))
  m.scale.setScalar(.145*(1-f)+.02)
 })
 tip('🫧 洗碗中 · 還有 '+dishCount()+' 件')
 if(t<2.5)return
 scrub.t=0
 playerState.dishes[playerState.dishes.meal?'meal':'coffee']--
 if(dishCount()){refreshDishes();saveLife();return}
 const msg='🫧 洗好了 '+scrub.total+' 件餐具。'
 cancelDishes();tip(msg);gardenMessage(msg)
}
const cleanButton=document.querySelector('#clean')
let autoSweep=null,dirtySeconds=0
function stopAutoSweep(){
 if(!autoSweep)return
 if(sweeping?.guest)cancelSweep()
 autoSweep=null
 routine.clear()
}
function autoSweepFrame(dt){
 if(outside||frozen)return
 if(washing||visit||pair||foodBusy()||phase===5||anyInBed()||sweeping&&!sweeping.guest){
  stopAutoSweep();dirtySeconds=0;return
 }
 if(!autoSweep){
  if(!piles.every(p=>p.group.visible)||routine.invitation()){dirtySeconds=0;return}
  dirtySeconds+=dt
  if(dirtySeconds<18)return
  dirtySeconds=0;autoSweep={path:[],target:null}
  rise(actors[1]);routine.clear()
 }
 if(sweeping)return
 if(!autoSweep.target){
  const p=piles.find(p=>p.group.visible)
  if(!p){stopAutoSweep();return}
  const path=findPath(actors[1].position,...sweepSpot(p))
  if(path.dist>.1){stopAutoSweep();return}
  autoSweep={path:path.steps,target:p}
  const b=routine.bubble
  b.hidden=false;b.classList.remove('fade');b.textContent='🧹 我來掃'+p.name+'。';b.setAttribute('aria-label',b.textContent)
 }
 if(autoSweep.path.length)return
 actors[1].rotation.y=sweepFacing(autoSweep.target)
 broom.visible=true
 sweeping={p:autoSweep.target,t:0,guest:true,rest:[]}
}
let piles=[],sweeping=null,broom
const sweepTime=()=>playerState.minutes??180
function refreshDust(){
 if(outside)return
 let count=0
 for(const p of piles){
  p.group.visible=(playerState.cleanUntil?.[p.name]??0)<=sweepTime()
  if(p.group.visible)count++
 }
 cleanButton.textContent=count?'🧹 打掃 · '+count:'✨ 已掃淨'
 cleanButton.title='公寓清潔度 '+Math.round((1-count/piles.length)*100)+'%'
}
function setupDust(){
 piles=[['客廳',3,1.5],['廚房',4,-2.5],['玄關',5,4]].map(([name,x,z])=>{
  const group=new T.Group();group.position.set(x,.075,z);scene.add(group)
  const pile={name,x,z,group}
  for(let i=0;i<10;i++){
   mesh(Math.cos(i*2.4)*i*.035,0,Math.sin(i*2.4)*i*.029,.14+i*.007,.09,.135,i%2?0x967963:0xbba189,sphere,group)
  }
  items.push([group,()=>startSweep([pile])])
  return pile
 })
 broom=new T.Group();scene.add(broom);broom.visible=false
 mesh(0,.65,0,.06,1.18,.06,wood,cyl,broom)
 mesh(0,.17,0,.52,.13,.16,mint,cube,broom)
 for(let i=-3;i<=3;i++)mesh(i*.08,.075,0,.075,.15,.15,0xf0c577,cube,broom)
}
cleanButton.onclick=()=>startSweep(piles.filter(p=>p.group.visible))
// 中島內移後，廚房灰塵正前方被擋住，從旁邊掃。
function sweepSpot(p){
 return valid(p.x,p.z+.5)?[p.x,p.z+.5]:[p.x-.5,p.z]
}
function sweepFacing(p){
 const [x,z]=sweepSpot(p)
 return Math.atan2(p.x-x,p.z-z)
}
function startSweep(queue){
 stopAutoSweep();dirtySeconds=0
 if(outside||washing||consume||sweeping)return
 const [p,...rest]=queue
 if(!p){tip('✨ 地板已經很乾淨了');return}
 tip('🧹 前往'+p.name+'打掃')
 walk(...sweepSpot(p),()=>{
  actors[0].rotation.y=sweepFacing(p)
  broom.visible=true
  sweeping={p,rest,t:0}
 })
}
function cancelSweep(){
 if(!sweeping)return
 sweeping.p.group.scale.setScalar(1)
 broom.visible=false;sweeping=null
 if(!autoSweep)tip('打掃已暫停')
}
function sweepFrame(dt){
 if(!sweeping)return
 const {p,rest,guest}=sweeping
 if(guest&&frozen)return
 const cleaner=actors[guest?1:0]
 const t=sweeping.t+=dt,wave=Math.sin(t*8)
 const yaw=sweepFacing(p)
 broom.position.set(p.x-Math.cos(yaw)*wave*.35,.055,p.z+Math.sin(yaw)*wave*.35)
 broom.rotation.set(-.38,yaw,wave*.36,'YXZ')
 cleaner.userData.arms[0].rotation.x=-.92+wave*.25
 cleaner.userData.arms[1].rotation.x=-.86-wave*.2
 p.group.scale.setScalar(Math.max(.01,1-t/3))
 tip('🧹 '+p.name+'打掃中 · '+Math.min(100,Math.floor(t/3*100))+'%')
 if(t<3)return
 cancelSweep()
 playerState.cleanUntil??={}
 playerState.cleanUntil[p.name]=sweepTime()+720
 refreshDust()
 if(guest)autoSweep.target=null
 const msg='🧹 '+(guest?playerState.name+'把':'')+p.name+'掃乾淨了。'
 gardenMessage(msg);tip(msg)
 if(rest.length)startSweep(rest)
}
function home(){
 seats.length=0
 shower=apartment(scene,blocks,items,(seat,parts)=>{
  seats.push(seat)
    if(seat.bed&&seat.x>-5)return
  for(const m of parts)items.push([m,seat.bed?point=>{
   const beds=seats.filter(s=>s.bed)
   const wanted=beds[point.x<-5?0:1]
   selectSeat(actors[1].userData.seat===wanted?beds.find(s=>s!==wanted):wanted)
  }:()=>selectSeat(seat)])
 },()=>startBathroom('shower'),water)
 for(const part of shower.tubParts)items.push([part,()=>startBathroom('tub')])
 for(const part of shower.basinParts)items.push([part,()=>startBathroom('teeth')])
 for(const part of shower.toiletParts)items.push([part,()=>startBathroom('toilet')])
 setupDishSink()
 for(const part of shower.fridgeParts)items.push([part,()=>openMenu('冰箱')])
 for(const part of scene.children)if(part.material===lamp&&part.position.z!==-4.883)items.push([part,toggleLamp])
 setupDust()
}
function city(){
 for(const x of [-4,4])mesh(x,.02,0,1.8,.05,12,cream)
 mesh(0,.02,0,16,.05,2,cream)
 for(let i=-7;i<8;i++)mesh(i,.056,0,.42,.02,.09,wood)
 function house(x,z,c,action){
 const b=solid(x,z,4,3,2.1,c,action)
 const roof=mesh(x,2.28,z,4.36,.42,3.36,white)
 if(action)items.push([roof,action])
 for(let i=-1;i<=1;i++)mesh(x+i*1.25,1.2,z+1.51,.86,1.22,.06,i?0x42637c:wood)
 for(let i=-4;i<=4;i++)mesh(x+i*.46,1.98,z+1.8,.46,.2,.76,i%2?white:pink).rotation.x=.23
 if(b&&action==='cafe'){
 mesh(x,2.86,z,1,.85,1,white,cyl);mesh(x,3.29,z,.86,.02,.86,wood,cyl)
 mesh(x+.55,2.89,z,.49,.5,.23,white,sphere)
 }else for(let i=-1;i<2;i++)mesh(x+i,2.8,z,.85,.65,1.8,mint)
 }
 house(-5.3,-3.7,0xffc891,'home');house(5.3,-3.7,0xffadb0,'cafe')
 for(const x of [-7,-5,-2,2,5,7])tree(x,4.7)
 for(const x of [-2,2]){tree(x,-4);solid(x,2.3,1.9,.6,.5,wood)}
 blocks.push([0,-2.7,1.5,1.5])
 mesh(0,.23,-2.7,2.6,.46,2.6,white,cyl);mesh(0,.47,-2.7,2.32,.07,2.32,0x65cde5,cyl)
 mesh(0,.97,-2.7,.28,1,.28,white,cyl);mesh(0,1.54,-2.7,.68,.68,.68,0xffbe53,sphere)
}
export function load(out,hair,talk,fromCafe=false,trait=0,proactive=true){
 visit=null;routine.bubble.disabled=false;cleanButton.hidden=out;outside=out;persona=trait;active=proactive;routine.reset();routine.bubble.onclick=talk
 window.dispatchEvent(new Event('visit-reset'))
 scene?.children.filter(o=>o.isDirectionalLight).forEach(o=>o.dispose());scene=new T.Scene();items=[];blocks=[];route=[];finish=null;angle=.48;pitch=initialPitch;zoom=1;resize()
 scene.add(new T.HemisphereLight(0xfff4e5,0xf5c3aa,out?2:1.48))
 const sun=new T.DirectionalLight(0xffedce,out?2.15:1.86);sun.position.set(6,14,8);sun.castShadow=true;sun.shadow.normalBias=.035;sun.shadow.bias=-.0003
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13});sun.shadow.mapSize.set(1024,1024)
 scene.add(sun)
 ground=mesh(0,-.38,0,16,.76,12,out?0xa2d796:cream)
 mesh(0,-.89,0,15.7,.28,11.7,0x427a83)
 rain?.dispose();rain=makeRain(scene,out)
 out?city():home()
 actors=[doll(pink,0x774331),doll(0x5085b7,hair)]
 actors.forEach((a,i)=>a.position.set((out?(fromCafe?5:-5):3.5)-i,.06,out?-1:2.5))
 consume=null
 kitchen=out?null:createKitchen(scene,items,actors,findPath,food,order,eat,serve,shower.props,()=>{
  refreshFood();tip('到不了廚房，這次沒做成。')
 })
 refreshFood()
 items.push([actors[1],talk]);clock=performance.now();setTime(phase,frozen,true)
}
const valid=(x,z)=>Math.abs(x)<=7.5&&Math.abs(z)<=5.5&&!blocks.some(([a,b,w,d])=>Math.abs(a-x)<w&&Math.abs(b-z)<d)
function findPath({x:a,z:b},x,z,avoid){
 const q=[{x:Math.round(a*2)/2,z:Math.round(b*2)/2}],seen=new Set()
 let closest=q[0],dist=Infinity
 for(const n of q){
 const d=Math.hypot(n.x-x,n.z-z)
 if(d<dist){closest=n;dist=d}
 if(d<.24)break
 for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
 const u=n.x+dx,v=n.z+dz,k=u+','+v
 if(!seen.has(k)&&valid(u,v)&&(!avoid||Math.hypot(u-avoid.x,v-avoid.z)>=.96)){seen.add(k);q.push({x:u,z:v,prev:n})}
 }
 }
 const steps=[]
 for(let n=closest;n;n=n.prev)steps.unshift(n)
 return {steps,dist}
}
export function walk(x,z,cb){
 if(visit&&inBathroom(x,z)){tip("浴室使用中");return}
 endPair()
 finishWater()
 held.clear()
 rise(actors[0])
 const result=findPath(actors[0].position,x,z)
 route=result.steps;finish=result.dist<.8?cb:null
}
const held=new Set()
const dirs={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],
 KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]}
const cookView=document.querySelector('#cookView')
document.querySelector('#cookCard').onclick=()=>cookView.showModal()
const paused=()=>document.querySelector("#visitDialog").open||cookView.open||document.querySelector('#menu').open||!document.querySelector('#scene').hidden||document.querySelector('#modal').open||document.hidden
window.addEventListener('keydown',e=>{
 if(washing&&e.code==='Escape')shower.end()
 if(washing||!actors||!Object.hasOwn(dirs,e.code)||paused()||e.ctrlKey||e.metaKey||e.altKey||
    e.isComposing||e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return
 e.preventDefault()
 if(e.repeat)return
 endPair();finishWater();held.add(e.code)
 route=[];finish=null;rise(actors[0])
})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>held.clear())
document.addEventListener('visibilitychange',()=>held.clear())
function steer(dt){
 let u=0,v=0
 for(const key of held){u+=dirs[key][0];v+=dirs[key][1]}
 u=Math.sign(u);v=Math.sign(v)
 if(!u&&!v)return false
 const distance=3.8*dt/Math.hypot(u,v)
 const count=Math.max(1,Math.ceil(dt*3.8/.07))
 const dx=(u*Math.cos(angle)+v*Math.sin(angle))*distance/count
 const dz=(v*Math.cos(angle)-u*Math.sin(angle))*distance/count
 const g=actors[0],p=g.position,x=p.x,z=p.z
 for(let j=0;j<count;j++){
  if(valid(p.x+dx,p.z)&&!(visit&&inBathroom(p.x+dx,p.z)))p.x+=dx
  if(valid(p.x,p.z+dz)&&!(visit&&inBathroom(p.x,p.z+dz)))p.z+=dz
 }
 if(Math.hypot(p.x-x,p.z-z)<1e-6)return false
 g.rotation.y=Math.atan2(p.x-x,p.z-z)
 return true
}
let down
const canvas=renderer.domElement
export const visitor=visitorWorld({doll,findPath,cam,canvas,atHome:()=>!!actors&&!outside})
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 down={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,drag:false}
}
canvas.onpointermove=e=>{
 if(!down||e.pointerId!==down.id)return
 const dx=e.clientX-down.x,dy=e.clientY-down.y
 if(!down.drag&&Math.hypot(dx,dy)<6)return
 down.drag=true
 angle=down.angle-dx*.007
 pitch=T.MathUtils.clamp(down.pitch+dy*.005,.42,1.28)
 resize()
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(down?.id===e.pointerId)down=null}
export function controls(action){
 canvas.onpointerup=e=>{
 if(!down||e.pointerId!==down.id)return
 const drag=down.drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>=6
 down=null
 if(drag||washing||!document.querySelector('#scene').hidden)return
 const ray=new T.Raycaster()
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
 const hit=ray.intersectObjects(items.filter(([m])=>m.visible).map(i=>i[0]),true)[0]
 if(hit){let m=hit.object;while(m.parent!==scene)m=m.parent
 const f=items.find(i=>i[0]===m)[1];typeof f==='function'?f(hit.point):action(f);return}
 const p=ray.intersectObject(ground)[0]?.point
 if(p)walk(p.x,p.z)
 }
 canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.65,1.7);resize()}
}
let pair=null
const gestures={
 hug:{delta:{bond:2,desire:2},text:'兩人輕輕抱了抱。'},
 kiss:{delta:{bond:3,desire:8},text:'兩人靠近，輕輕親了一下。'}
}
function applyGesture(mode,done){
 const g=gestures[mode]
 change(playerState,g.delta);onKitchen(g.text);done?.(g.text)
}
export function comeCloser(){
 if(pair||washing||foodBusy()||anyInBed()||route.length||finish)return false
 const [player,guest]=actors,p=player.position
 if(!outside&&inBathroom(p.x,p.z))return false
 const x=Math.round(p.x*2)/2,z=Math.round(p.z*2)/2
 const spots=[]
 for(let dx=-1.5;dx<=1.5;dx+=.5)for(let dz=-1.5;dz<=1.5;dz+=.5){
  const u=x+dx,v=z+dz,d=Math.hypot(u-p.x,v-p.z)
  if(d<.98||d>1.65||!valid(u,v)||(!outside&&inBathroom(u,v)))continue
  spots.push({u,v,score:5*(d-1)+Math.hypot(u-guest.position.x,v-guest.position.z)})
 }
 for(const {u,v} of spots.sort((a,b)=>a.score-b.score)){
  const result=findPath(guest.position,u,v,p)
  if(result.dist>.1)continue
  routine.clear();trail=[]
  pair={mode:'company',path:result.steps,elapsed:0,ready:false}
  return true
 }
 return false
}
export function chatGesture(mode,done){
 if(foodBusy()||washing)return '等忙完再靠近吧。'
 if(cuddling()){
  if(pair.gesture)return '還靠在一起呢。'
  pair.gesture={mode,t:0}
  applyGesture(mode,done)
  return ''
 }
 if(anyInBed())return '等睡醒再來吧。'
 if(pair?.mode==='company')endPair()
 if(pair)return '等這個動作結束喔。'
 if(!outside&&inBathroom(actors[0].position.x,actors[0].position.z))return '先走出浴室再靠近吧。'
 rise(actors[0])
 if(!comeCloser())return '暫時走不過去。'
 pair.mode=mode
 pair.local=true
 pair.onGesture=done
 return ''
}
export function cuddling(){return pair?.mode==='cuddle'&&pair.ready&&actors.every(a=>a.userData.seat?.bed)}
function endPair(){
 if(!pair)return
 const {mode,origins}=pair
 if(origins)actors.forEach((g,i)=>{g.position.x=origins[i].x;g.position.z=origins[i].z})
 pair=null;route=[];routine.clear()
 if(mode==='company')return
 for(const g of actors){
  rise(g);recline(g,false);g.rotation.z=0
 }
 for(const g of actors)for(const arm of g.userData.arms)arm.rotation.y=0
 tip('點地板移動 · 點氣泡聊天')
}
document.querySelector('#agree').onclick=()=>{
 const icon=routine.invitation()
 if(!icon||washing||foodBusy()||outside)return
 if(icon==='💕')together('cuddle')
 else routine.bubble.click()
}
export function chatSleep(){
 if(outside||washing||foodBusy()||directed||watering||sweeping||leaving.length||route.length||finish)return false
 if(pair?.mode==='sleep')return true
 if(pair&&pair.mode!=='company')return false
 const bed=actors[0].userData.seat
 if(!bed?.bed)return together('sleep')
 if(sleeping())return true
 const spare=seats.find(a=>a.bed&&a!==bed)
 if(!spare)return false
 stop()
 const path=findPath(actors[1].position,Math.round(spare.x),spare.front)
 if(path.dist>.1)return false
 pair={mode:'sleep',path:path.steps,elapsed:0,ready:false,spare}
 return true
}
export function together(mode){
 if(outside||washing||foodBusy())return false
 stop()
 rise(actors[0])
 const standing=!!gestures[mode]
 // Clear rendezvous points in front of the sofa or at the foot of the bed.
 const targets=standing?[[3.5,2.5],[2.5,2.5]]:[[-4,-.5],[-6,-.5]]
 const paths=actors.map((a,i)=>findPath(a.position,...targets[i]))
 if(paths.some(p=>p.dist>.1)){tip('走不過去，換個位置再試。');return false}
 route=paths[0].steps;pair={mode,path:paths[1].steps,elapsed:0,ready:false}
 tip(standing?'正走向彼此…':'一起走到床邊…')
 return true
}
function pairFrame(dt){
 if(!pair||route.length||pair.path.length)return
 const {mode}=pair
 if(mode==='company'){
  const [player,guest]=actors
  guest.rotation.y=Math.atan2(player.position.x-guest.position.x,player.position.z-guest.position.z)
  if(!pair.ready){
   pair.ready=true
   document.dispatchEvent(new Event('companion-near'))
  }
  if(document.querySelector('#scene').hidden&&(pair.elapsed+=dt)>15)endPair()
  return
 }
 const standing=!!gestures[mode]
 if(!pair.ready){
  pair.ready=true
  if(standing)pair.origins=actors.map(g=>g.position.clone())
  if(!standing){
   const beds=seats.filter(s=>s.bed)
   if(pair.spare)sit(actors[1],pair.spare)
   else{sit(actors[0],beds[1]);sit(actors[1],beds[0])}
   if(mode==='sleep')document.dispatchEvent(new Event('together-asleep'))
  }
  const text=standing?gestures[mode].text:mode==='cuddle'?'兩人依偎在被窩裡。':'兩人蓋好被子，一起入睡。'
  if(standing)applyGesture(mode,pair.onGesture)
  else{
   change(playerState,mode==='cuddle'?{bond:5,desire:5}:{bond:2,desire:-5})
   onKitchen(text)
  }
  tip(mode==='cuddle'?'💕 兩人依偎在被窩裡 · 點愛心聊天，按 WASD 起身':text+' 點地板或按 WASD 起身')
  routine.bubble.hidden=false;routine.bubble.classList.remove('fade')
  routine.bubble.textContent=mode==='sleep'?'💤':'💕'
 }
 pair.elapsed+=dt
 const t=Math.min(1,pair.elapsed/.55)
 if(standing){
  const hug=mode==='hug'
  const lean=Math.min(t,Math.max(0,(3.2-pair.elapsed)/.65))
  actors.forEach((g,i)=>{
   recline(g,lean>.6)
   const a=pair.origins[i],b=pair.origins[1-i]
   const yaw=Math.atan2(b.x-a.x,b.z-a.z)
   const reach=(Math.hypot(b.x-a.x,b.z-a.z)-(hug?.76:.972))*lean/2
   const side=hug?.29*lean:0
   g.rotation.set(0,yaw,0)
   g.position.y=.06+(i?-.055:.11)*lean
   g.position.x=a.x+Math.sin(yaw)*reach+Math.cos(yaw)*side
   g.position.z=a.z+Math.cos(yaw)*reach-Math.sin(yaw)*side
   g.userData.arms.forEach((arm,j)=>{
    arm.rotation.x=-(hug?(i?1.26:1.68):1.22)*lean
    arm.rotation.y=hug?(j?1:-1)*lean*.55:0
   })
  })
  if(pair.elapsed>=3.2)endPair()
 }else if(mode==='cuddle'){
  const gesture=pair.gesture
  const lean=gesture?Math.sin(Math.PI*Math.min(1,(gesture.t+=dt)/2)):0
  if(gesture?.t>=2)pair.gesture=null
  actors.forEach((g,i)=>{
   g.position.x=g.userData.seat.x+(i?1:-1)*.29*t
   g.rotation.y=(i?1:-1)*(.55*t+.32*lean)
   g.position.x+=(i?1:-1)*lean*.065
   g.userData.arms[i].rotation.x=-(gesture?.mode==='hug'?1.5:.6)*lean
  })
 }
}
let directed=null,envelope
export function storyWorld(){
 return {actors:actors.map((a,i)=>({role:i?'伴侶':'玩家',x:+a.position.x.toFixed(2),z:+a.position.z.toFixed(2),
  pose:pair?.mode||a.userData.seat?.label||(i?visit?.mode||kitchen?.stage:watering?'澆水':bathroomMode&&washing?bathroomMode:null)||'站立'})),
  free:!routine.moving()&&!held.size&&!foodBusy()&&!washing&&!pair&&!sweeping&&!autoSweep&&!watering&&!route.length&&!finish&&!directed&&!anyInBed()&&!leaving.length}
}
export function invitation(visible){
 if(outside)return
 if(visible&&envelope?.parent!==scene){
  envelope=new T.Group();scene.add(envelope);envelope.position.set(5.45,.22,5.23)
  mesh(0,0,0,.83,.51,.06,cream,cube,envelope)
  for(const sign of [-1,1])mesh(sign*.19,.08,.04,.47,.034,.03,0xd59a63,cube,envelope).rotation.z=sign*.57
  mesh(0,0,.06,.16,.16,.08,0xb34f42,sphere,envelope)
  items.push([envelope,()=>tip('✉ 玄關便條「今天換你洗碗，還記得嗎？」')])
 }
 if(envelope)envelope.visible=visible
}
export function stageAction(action,args={}){
 if(!storyWorld().free)return false
 if(action==='coffee'||action==='meal'){
  if(action==='meal'&&args.dish&&findDish(args.dish)?.slot!=='meal')return false
  return order(action,action==='meal'?args.dish:undefined)
 }
 if(action==='come_closer')return comeCloser()
 if(['hug','kiss'].includes(action))return !chatGesture(action,()=>{})
 if(!['sit','walk_to'].includes(action))return false
 const seat=action==='sit'&&!outside&&seats.find(a=>!a.bed&&a.label===(args.seat||'沙發')&&a!==actors[0].userData.seat)
 if(action==='sit'&&!seat)return false
 const x=seat?seat.x:args.x,z=seat?seat.front:args.z
 if(!Number.isFinite(x)||!Number.isFinite(z)||!valid(x,z)||(!outside&&inBathroom(x,z)))return false
 routine.clear();rise(actors[1])
 const path=findPath(actors[1].position,x,z)
 if(path.dist>.3)return false
 directed={path:path.steps,seat}
 return true
}
let trail=[]
export function stop(){directed=null;stopAutoSweep();endPair();finishWater();held.clear();trail=[];route=[];finish=null;routine.clear();if(actors)rise(actors[1])}
renderer.setAnimationLoop(now=>{
 if(!actors)return
 const dt=Math.min(.1,(now-clock)/1000);clock=now
 const inChat=!document.querySelector('#scene').hidden
 if(paused()){
  held.clear()
  if(!inChat||document.hidden||!(directed||['cuddle','sleep'].includes(pair?.mode)&&!pair.ready||kitchen?.busy||pair?.onGesture||pair?.gesture||pair?.mode==='company'&&!pair.ready))return
 }
 rain.animate(now)
 const manual=held.size>0&&steer(dt)
 const lead=actors[0].position
 if(!inChat)autoSweepFrame(dt)
 const strolling=directed?directed.path:autoSweep?(frozen?[]:autoSweep.path):visit?(frozen?[]:visit.path):pair?pair.path:outside?trail:leaving.length?leaving:kitchen?.busy?kitchen.tick(dt):frozen?[]:routine.tick(dt,actors[1],lead,persona,active,valid,findPath,phase,actors[0].userData.seat?.label==='電腦椅',washing)
 if(!outside&&!pair&&!visit&&!autoSweep&&!directed){
  const companion=actors[1]
  const destination=routine.seat()
  if(!destination)rise(companion)
  else if(!companion.userData.seat){
   const free=seats.find(s=>s.label===destination&&actors[0].userData.seat!==s)
   if(free){
    if(sit(companion,free)&&free.bed&&phase===2){playerState.lastNapDay=today();saveLife()}
   }
   else routine.clear()
  }
 }
 if(outside&&(manual||route.length)&&(!trail.length||trail.at(-1).distanceTo(lead)>.22))trail.push(lead.clone())
 actors.forEach((g,i)=>{
 const path=i?strolling:route,n=path[0],p=g.position
 const moving=n&&(!i||!outside||pair||directed||path.length>4)
 if(moving){
 const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz),step=dt*(i?(pair?.local||pair?.mode==='company'?3.4:outside?4.6:1.55):3.8)
 if(d<step){p.x=n.x;p.z=n.z;path.shift()}
 else if(d){g.rotation.y=Math.atan2(dx,dz);p.x+=dx*step/d;p.z+=dz*step/d}
 }
 const pose=g.userData.seat
 const seat=pose?.bed?null:pose
 const walking=moving||(!i&&manual)
 g.userData.legs.forEach((l,j)=>l.rotation.x=seat?-1.32:walking?Math.sin(now*.019+j*Math.PI)*.64:0)
 g.userData.knees.forEach((k,j)=>k.rotation.x=g.userData.extra?(seat?1.32:walking?Math.max(0,Math.cos(now*.019+j*Math.PI))*.48:0):0)
 g.userData.arms.forEach((arm,j)=>arm.rotation.x=seat?-.49:-g.userData.legs[j].rotation.x*.75)
 p.y=pose?.bed?pose.y+.014*Math.sin(now*.002):seat?seat.y-.34-g.userData.extra:.06+Math.sin(now*.003+i)*.018
 })
 if(kitchen?.busy){
  kitchen.render(now)
  if(!washing)tip(kitchen.stage)
 }
 document.body.classList.toggle('cooking',!!kitchen?.cooking&&Number(playerState?.look)===0)
 pairFrame(dt)
 if(directed&&!directed.path.length){if(directed.seat)sit(actors[1],directed.seat);directed=null}
 eating(dt)
 pour(dt)
 if(!inChat)visitFrame(dt)
 sweepFrame(dt);washFrame(dt);updateLights()
 if(!route.length&&finish){const f=finish;finish=null;f()}
 if(washing&&!leaving.length&&shower.tick(dt,actors[0])){
  washMode(false)
  if(bathroomMode==='teeth'){
   for(const part of shower.brush)part.visible=true
   tip('🪥 漱完口了，牙齒亮晶晶！')
  }else if(bathroomMode==='toilet'){
   tip('🚽 已沖水 · 點地板或按 WASD 移動')
  }else{
   change(playerState,{dirt:-100});onKitchen(bathroomMode==='tub'?'泡完澡了。':'洗完澡了。')
   tip('洗好了 · 點地板或按 WASD 移動')
  }
 }
 visitor.frame(now,dt)
 renderer.render(scene,cam)
 const bubble=routine.bubble
 if(!bubble.hidden){
  head.copy(actors[1].position);if(sleeping()){head.z-=1.6;head.y+=.65}else head.y+=1.95+actors[1].userData.extra;head.project(cam)
  const rect=canvas.getBoundingClientRect()
  const x=rect.left+(1+head.x)*rect.width/2,y=rect.top+(1-head.y)*rect.height/2
  const pad=bubble.offsetWidth/2+8
  bubble.style.visibility=x<0||x>innerWidth||y>innerHeight||y<0?'hidden':'visible'
  bubble.style.left=Math.max(pad,Math.min(innerWidth-pad,x))+'px'
  bubble.style.top=Math.max(rect.top+bubble.offsetHeight+6,y-6)+'px'
 }
})
























