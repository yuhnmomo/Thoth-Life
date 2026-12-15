import {findDish} from './recipes.js'
const donut=new T.TorusGeometry(.17,.087,10,24)
import * as T from 'three'
const ball=new T.SphereGeometry(.5,14,10),cyl=new T.CylinderGeometry(.5,.5,1,20)
const ring=new T.TorusGeometry(.095,.026,8,18),box=new T.BoxGeometry()
const vapor=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.48,depthWrite:false})
const mats=new Map()
function part(parent,x,y,z,w,h,d,color,geometry=ball){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
 const m=new T.Mesh(geometry,mats.get(color))
 m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
}
const title={coffee:'咖啡',meal:'番茄蛋包飯'}
const at={coffee:4.86,meal:6.24}
const stages={
 coffee:[[2.5,-3.5,3.6,'☕ 萃取咖啡'],[5,-2.5,1,'☕ 送上咖啡']],
 meal:[[7,-3.5,1.6,'🥕 拿取食材'],[4,-3.5,2,'🥕 洗菜備料'],[6,-3.5,4,'🍳 翻炒中'],[6,-2.5,1,'🍽️ 上菜']]
}
export function dish(name){
 const g=new T.Group()
 const orb=(x,y,z,w,h,d,color)=>part(g,x,y,z,w,h,d,color)
 const disc=(y,w,h,c)=>part(g,0,y,0,w,h,w,c,cyl)
 const slab=(y,w,h,d,c)=>part(g,0,y,0,w,h,d,c,box)
 const gold=0xfac748,red=0xe64b39,white=0xfff5dd,brown=0x924320,green=0x5ca746
 const berries=()=>{for(const x of [-.13,.04,.15])orb(x,.38,x*.46,.12,.14,.123,red)}
 const flakes=(y,c)=>{for(let i=0;i<9;i++)orb(.16*Math.cos(i*2.4),y,.16*Math.sin(i*2.4),.05,.048,.05,c)}
 disc(.024,.66,.052,white)
 if(findDish(name).slot==='coffee'){
  const [cup,liquid]=({咖啡:[0xf59b83,0x65372a],可可:[0x54a9bf,0x803622],果汁:[0xffba4e,0xff745a],熱牛奶:[0x92b8df,white],奶茶:[0xb380ad,0xd9a068]})[name]
  disc(.207,.34,.316,cup);disc(.37,.3,.012,liquid)
  if(name==='果汁'||name==='奶茶'){
   part(g,.05,.46,0,.035,.25,.035,red,cyl).rotation.z=-.3
   if(name==='奶茶')flakes(.085,0x452b21)
   else orb(-.14,.39,0,.14,.17,.07,red)
  }else{
   part(g,.176,.22,0,1,1,1,cup,ring)
   if(name==='可可')for(const x of [-.055,.052])part(g,x,.4,0,.088,.08,.084,white,box)
   if(name==='咖啡')orb(0,.38,0,.13,.01,.1,white)
  }
 }else if(name==='番茄蛋包飯'){
  orb(0,.121,0,.58,.235,.42,gold)
  for(let i=-1;i<=1;i++)orb(i*.115,.235,0,.054,.024,.26,red).rotation.y=.36
  for(let i=0;i<3;i++)orb(-.18+i*.085,.127,-.2,.126,.138,.155,green)
 }else if(name==='煎蛋吐司'){
  slab(.1,.45,.1,.44,brown);slab(.16,.41,.03,.4,0xffcc7a)
  orb(0,.19,0,.39,.068,.32,white);orb(0,.24,0,.16,.13,.16,gold)
 }else if(name==='三明治'||name==='草莓蛋糕'){
  const cake=name==='草莓蛋糕'
  ;[gold,cake?white:green,red,white,gold].forEach((c,i)=>slab(.09+i*.052,.43,.055,.4,c))
  if(cake)berries()
 }else if(name==='鬆餅'){
  for(let j=0;j<3;j++)disc(.1+j*.085,.46,.09,0xd58831)
  slab(.34,.16,.05,.13,0xffea85)
 }else if(name==='可頌'){
  for(let i=-2;i<=2;i++)orb(.11*i,.157,.04*i*i,.18,.22-.04*Math.abs(i),.36-.09*Math.abs(i),i%2?0xc4742b:0xf9ac47)
 }else if(name==='布丁'){
  disc(.175,.36,.25,0xf8d56b);disc(.31,.36,.03,brown);orb(0,.365,0,.13,.12,.13,red)
 }else if(name==='甜甜圈'){
  for(const [y,c] of [[.133,0xc67930],[.18,0xfa94ae]])part(g,0,y,0,1,1,1,c,donut).rotation.x=Math.PI/2
  flakes(.26,white)
 }else if(name==='餅乾'){
  for(let i=-1;i<=1;i++){
   const x=i*.165,z=i===0?-.129:.09
   part(g,x,.105,z,.255,.09,.255,0xcc8943,cyl)
   for(let j=-1;j<=1;j++)orb(x+j*.057,.156,z+.047*Math.cos(j*3),.05,.04,.05,brown)
  }
 }else if(name==='牛排'||name==='鮭魚排'){
  const fish=name==='鮭魚排'
  orb(0,.146,0,.57,.2,.34,fish?0xff8f63:brown)
  for(let i=-2;i<=2;i++)orb(i*.081,.24-.009*i*i,0,.028,.025,.248,fish?white:0x572412).rotation.y=.33
  for(const x of [-.15,0,.15])orb(x,.127,-.2,.13,.14,.13,x?green:gold)
 }else if(name==='飯糰'){
  for(const x of [-.134,.134]){
   orb(x,.19,0,.275,.303,.28,white);part(g,x,.14,.115,.12,.16,.065,0x1d3937,box)
  }
 }else if(name==='拉麵'||name==='火鍋'){
  disc(.19,.54,.275,name==='火鍋'?0x373953:0xe76f56);disc(.33,.48,.03,brown)
  flakes(.363,green);orb(.075,.37,0,.21,.054,.19,white);orb(.075,.404,0,.1,.03,.1,gold)
  if(name==='火鍋')for(const x of [-.29,.29])part(g,x,.27,0,.14,.06,.15,0x373953,box)
  else for(const x of [-.14,-.09])part(g,x,.495,0,.02,.4,.02,brown,cyl).rotation.z=.4
 }else{
  orb(0,.14,0,.53,.22,.49,({咖哩飯:white,炒飯:0xf9bc62,義大利麵:gold,燉飯:0xffdd96})[name])
  if(name==='咖哩飯'||name==='義大利麵')orb(.055,.235,0,.35,.1,.31,name==='咖哩飯'?0xb86422:red)
  flakes(.235,name==='燉飯'?red:green)
 }
 return g
}
export function createKitchen(scene,items,actors,path,ready,onOrder,onEat,onServe,props,failed){
 const meals={coffee:new T.Group(),meal:new T.Group()}
 const steam=Array.from({length:6},()=>{const m=new T.Mesh(ball,vapor);scene.add(m);return m})
 const stream=part(scene,2.59,1.56,-4.766,.038,.205,.038,0x583023,cyl)
 const spoon=part(scene,5.9,1.89,-5.05,.068,.95,.07,0xe1aa75,cyl)
 const board=part(scene,4,1.17,-4.7,.69,.1,.44,0xc48954,box)
 const veg=part(scene,4,1.3,-4.67,.41,.17,.22,0xf68e3c)
 const pan=part(scene,5.9,1.487,-5.05,.48,.055,.48,0xffb247,cyl)
 const tray=part(scene,0,0,0,.8,.062,.68,0x8a503f,cyl)
 const hide=()=>{for(const m of [...steam,stream,spoon,board,veg,pan,tray])m.visible=false}
 hide()
 let job=null
 function build(k,name){
  const g=meals[k]
  g.clear();g.add(dish(name))
 }
 function table(k){
  const g=meals[k];g.visible=!!ready[k];g.position.set(at[k],1.284,-1.14)
 }
 for(const k of Object.keys(meals)){
  scene.add(meals[k]);if(ready[k])build(k,ready[k]);table(k)
  items.push([meals[k],()=>{if(ready[k])onEat(k)}])
  for(const m of props[k])items.push([m,()=>onOrder(k)])
 }
 function next(){
  const step=job.steps[++job.i]
  if(!step){
   const k=job.kind,jobName=job.name
   job=null;hide();props.lid.forEach(m=>m.visible=true);ready[k]=jobName;table(k);onServe(k)
   return
  }
  const [x,z]=step
  const result=path(actors[1].position,x,z)
  if(result.dist>.05){cancel();return}
  job.route=result.steps;job.elapsed=0
 }
 function cancel(){
  const k=job.kind,jobName=job.name
  job=null;hide();table(k);props.lid.forEach(m=>m.visible=true)
  props.fridge.position.z=-4.33;failed()
 }
 function arrived(){
  const [x,z]=job.steps[job.i],a=actors[1]
  return !a.userData.seat&&Math.hypot(a.position.x-x,a.position.z-z)<.05
 }
 function tick(dt){
  if(!job)return []
  if(job.route.length)return job.route
  if(!arrived()){cancel();return []}
  const a=actors[1],steps=job.steps,last=job.i===steps.length-1
  a.rotation.y=last?0:Math.PI
  job.elapsed+=dt
  if(job.elapsed>=steps[job.i][2])next()
  return job?.route||[]
 }
 function render(now){
  if(!job)return
  const a=actors[1],k=job.kind,carrying=job.i===job.steps.length-1
  const working=!job.route.length&&arrived(),coffee=k==='coffee'
  const cold=['草莓蛋糕','飯糰','甜甜圈','三明治','餅乾','布丁','果汁','奶茶'].includes(job.name)
  const cook=!coffee&&job.i===2&&working&&!cold,brew=coffee&&!carrying&&working
  const chop=!coffee&&(job.i===1||(job.i===2&&cold))&&working
  stream.visible=brew;spoon.visible=pan.visible=cook
  board.visible=veg.visible=chop
  props.lid.forEach(m=>m.visible=!cook)
  props.fridge.position.z=-4.33+(!coffee&&job.i===0&&working ? .25 :0)
  spoon.rotation.z=Math.sin(now*.009)*.37
  veg.position.x=4+.12*Math.sin(now*.01)
  if(working||carrying)a.userData.arms.forEach((arm,i)=>arm.rotation.x=carrying?-1.21:-1.05+.42*Math.sin(now*.009+i*2))
  tray.visible=carrying
  if(carrying){
   const g=meals[k];g.visible=true
   tray.position.set(a.position.x+.49*Math.sin(a.rotation.y),1.10,a.position.z+.49*Math.cos(a.rotation.y))
   g.position.copy(tray.position);g.position.y+=.035
  }
  steam.forEach((m,i)=>{
   m.visible=!cold&&(cook||brew||carrying)
   const f=(now*.00076+i/6)%1
   const center=carrying?tray.position:brew?stream.position:pan.position
   m.position.set(center.x+.1*Math.sin(i+f*5),center.y+.14+f*.63+(carrying ? .23 :0),center.z+.04*Math.cos(i))
   m.scale.setScalar(.04+.116*Math.sin(f*Math.PI))
  })
 }
 return {tick,render,table,
  get cooking(){return pan.visible&&!!job&&job.i===2},
  get busy(){return !!job},
  get stage(){
   if(!job)return ''
   if(job.route.length)return (job.kind==='coffee'?['前往咖啡機','端咖啡到吧檯']:['前往冰箱','走向水槽','走向爐台','端飯到吧檯'])[job.i]
   if(job.i===job.steps.length-1)return '送上'+job.name
   if(job.kind==='coffee'||job.i===2)return findDish(job.name).verb+'中'
   return job.steps[job.i][3]
  },
  start(kind,name){if(job||ready[kind]||findDish(name)?.slot!==kind)return false;build(kind,name);const steps=stages[kind].map(row=>row.slice())
   if(['草莓蛋糕','飯糰','甜甜圈','三明治','餅乾','布丁'].includes(name))steps[2][0]=4
   job={kind,name,i:-1,steps};next();return !!job}}
}
export {title,at}



