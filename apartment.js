import {showerRoom} from './shower.js'
import * as T from './three.js'
import {RoundedBoxGeometry} from './rounded.js'
import {floor,oak,linen,tiles,windows,screen,shade} from './materials.js'
const cream=0xffedd6,white=0xfffaf1,walnut=0x955137,gold=0xd69752,ink=0x264454,coral=0xe87861
const sage=linen('#519e91'),rose=linen('#ed8f79'),stripe=linen('#e7b262','stripe'),bed=linen('#997bb4','quilt'),rug=linen('#f4d5ad','rug')
const ball=new T.SphereGeometry(.5,16,12),tube=new T.CylinderGeometry(.5,.5,1,32),flat=new T.PlaneGeometry(),box=new T.BoxGeometry()
const tubShape=new T.LatheGeometry([[.01,.08],[.73,.08],[.81,.12],[.9,.26],[.99,.82],[1,.91],[.98,.96],[.93,.98],[.89,.96],[.87,.91],[.82,.36],[.76,.25],[.01,.25]].map(([x,y])=>new T.Vector2(x,y)),64)
export const lamp=new T.MeshBasicMaterial({color:0xffedaa})
const shapes=new Map(),mats=new Map()
// One continuous duvet. Precompute each occupancy so the seam stays closed.
const quiltShapes=new Map()
function quiltShape(mask,cuff){
 const key=mask*2+Number(cuff)
 if(quiltShapes.has(key))return quiltShapes.get(key)
 const geo=new T.BoxGeometry(3.74,cuff ? .18:.41,cuff ? .37:2.65,56,4,cuff?6:30)
 const pos=geo.attributes.position
 const smooth=T.MathUtils.smoothstep
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const left=1-smooth(x,-.46,.46)
  const weight=(mask&1?left:0)+(mask&2?1-left:0)
  const center=Math.abs(Math.abs(x)-.86)
  const across=1-smooth(center,.32,.88)
  const depth=cuff?0:(z+1.325)/2.65
  const lift=weight*(.41+.49*across)*(1-smooth(depth,.34,.85))
  const edge= Math.max(0,Math.abs(x)-1.72)
  const pleat=.024*Math.cos(13*x+depth*4)*weight
  pos.setXYZ(i,x-Math.sign(x)*edge*.23,y+lift-edge*.6+pleat,z-weight*.19*(1-depth))
 }
 geo.computeVertexNormals()
 quiltShapes.set(key,geo)
 return geo
}
export function apartment(scene,blocks,items,seat,start,water){
 function put(x,y,z,w,h,d,c,geo=box){
 if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}))
 const m=new T.Mesh(geo,c.isMaterial?c:mats.get(c))
 m.position.set(x,y,z);m.scale.set(w,h,d)
 m.receiveShadow=m.castShadow=!m.material.isMeshBasicMaterial
 scene.add(m);return m
 }
 function soft(x,y,z,w,h,d,c,r=.08){
 const k=[w,h,d,r].join()
 if(!shapes.has(k))shapes.set(k,new RoundedBoxGeometry(w,h,d,2,r))
 return put(x,y,z,1,1,1,c,shapes.get(k))
 }
 function mat(x,z,w,d,c,y=.018){
 const m=put(x,y,z,w,d,1,c,flat);m.rotation.x=-Math.PI/2;m.castShadow=false;return m
 }
 function block(x,z,w,d,y=.035){
 blocks.push([x,z,w/2+.23,d/2+.23])
 mat(x,z,Math.min(w*1.58,2*(8-Math.abs(x))),Math.min(d*1.48,2*(6-Math.abs(z))),shade,y)
 }
 function plant(x,y,z,s){
 const first=scene.children.length
 put(x,y+.24*s,z,.56*s,.5*s,.56*s,cream,tube)
 put(x,y+.5*s,z,.51*s,.025,.51*s,walnut,tube)
 for(let i=0;i<8;i++){
 const a=i*2.4,r=i%2?.24:.14
 const m=put(x+Math.cos(a)*r*s,y+(.79+i%2*.13)*s,z+Math.sin(a)*r*s,.28*s,(.72+.16*(i%3))*s,.23*s,[0x2d7866,0x599866,0x82b96e][i%3],ball)
 m.rotation.set(.55*Math.sin(a),0,-.55*Math.cos(a))
 }
 const parts=scene.children.slice(first)
 const pot={x,z,y:y+.5*s,leaves:parts.slice(2)}
 for(const part of parts)items.push([part,()=>water(pot)])
 }
 function light(x,y,z){
 put(x,y+.04,z,.43,.08,.43,gold,tube)
 put(x,y+.34,z,.06,.6,.06,gold,tube)
 put(x,y+.69,z,.57,.4,.57,lamp,tube)
 const l=new T.PointLight(0xffb75e,2.4,2.7);l.position.set(x,y+.57,z+.16);scene.add(l)
 }
 mat(0,0,15.99,11.99,floor)
 mat(-5,3.5,5.96,4.96,tiles,.025)
 for(const [x,z,w,d,h=1.23] of [[0,-5.9,16,.2,2.7],[-7.9,0,.2,12,2.7],[-2,-4,.18,4],[-2,.87,.18,2.54],[-2,5,.18,2],[-5,1,6,.18]]){
 blocks.push([x,z,w/2+.23,d/2+.23]);put(x,h/2,z,w,h,d,cream)
 soft(x,h,z,w+.06,.1,d+.06,0xe0a47b,.035)
 put(x,.14,z,w+.045,.19,d+.045,0xc18a62)
 }
 for(const x of [-6,-3,0,3,6]){
 put(x,1.51,-5.76,2.8,1.95,.09,walnut)
 put(x,1.51,-5.7,2.64,1.8,1,windows[(x+6)/3],flat)
 put(x-.52,1.51,-5.67,.061,1.84,.06,cream)
 soft(x,.55,-5.61,2.9,.12,.39,oak)
 }
 for(const x of [-7.48,-1.56,1.42])for(let i=0;i<3;i++)
 soft(x+i*.17,1.42,-5.51,.22,2.55,.19,i%2?0xdbad8e:0xffdfb9)
 // Bedroom
 const bedStart=scene.children.length
 block(-5,-3.4,3.6,4)
 soft(-5,.34,-3.4,3.66,.46,4,oak)
 soft(-5,.94,-5.31,3.8,1.66,.27,0x976487,.13)
 soft(-5,.68,-3.36,3.58,.48,3.86,white,.21)
 const quilt=put(-5,.95,-2.64,1,1,1,bed,quiltShape(0,false))
 const cuff=put(-5,1.16,-3.77,1,1,1,0xe6cee9,quiltShape(0,true))
 let occupancy=0
 function cover(bit,on){
  occupancy=on?occupancy|bit:occupancy&~bit
  quilt.geometry=quiltShape(occupancy,false)
  cuff.geometry=quiltShape(occupancy,true)
 }
 soft(-5,1.17,-1.93,3.79,.13,.67,rose)
 for(const x of [-5.86,-4.14])soft(x,1.07,-4.61,1.53,.42,.95,white,.2).rotation.x=.18
 const bedding=scene.children.slice(bedStart)
 for(const x of [-5.86,-4.14])seat({x,z:-3.31,y:1.61,front:-.5,yaw:0,label:"雙人床",bed:true,cover:on=>cover(x<-5?1:2,on)},bedding)
 for(const x of [-7.16,-2.79]){
 block(x,-4.66,.75,.83);soft(x,.4,-4.66,.75,.76,.83,oak);light(x,.8,-4.66)
 }
 // Single bathroom, accessed from the living room.
 block(-6.88,2.05,1.54,1.6)
 const showerStart=scene.children.length
 soft(-6.88,.106,2.05,1.55,.15,1.6,white)
 put(-6.88,.19,2.05,1.39,.02,1.45,0x88c4c5)
 put(-7.53,1.29,1.68,.071,2.29,.071,gold,tube)
 put(-7.22,2.42,1.68,.68,.065,.065,gold)
 put(-6.92,2.35,1.68,.5,.09,.5,gold,tube)
 for(const y of [.26,1.89])put(-6.09,y,1.88,.05,.05,1.44,gold)
 const glass=put(-6.09,1.08,1.88,.036,1.62,1.44,0x9ad9dc)
 if(!mats.has('glass'))mats.set('glass',new T.MeshStandardMaterial({color:0x9ad9dc,transparent:true,opacity:.38,depthWrite:false}))
 glass.material=mats.get('glass');glass.castShadow=false
 const shower=showerRoom({put,soft,ball,tube,glass,items,parts:scene.children.slice(showerStart),start})
 const toiletStart=scene.children.length
 block(-4.98,1.92,.94,1.38)
 soft(-4.98,.61,1.47,.89,1.1,.4,white)
 put(-4.98,.32,2.07,.72,.55,.88,white,tube)
 put(-4.98,.63,2.07,.95,.17,1.08,white,tube)
 put(-4.98,.73,2.07,.63,.038,.77,0x94c8cc,tube)
 shower.toiletParts=scene.children.slice(toiletStart)
 const basinStart=scene.children.length
 block(-3.26,1.61,1.83,.91)
 soft(-3.26,.47,1.61,1.79,.87,.87,oak)
 soft(-3.26,.94,1.61,1.88,.11,.94,white)
 put(-3.28,1.03,1.7,.94,.17,.61,cream,tube)
 put(-3.28,1.12,1.7,.77,.017,.46,0x8cc6cc,tube)
 put(-3.28,1.21,1.34,.063,.46,.063,gold,tube)
 put(-3.28,1.43,1.46,.063,.06,.29,gold)
 put(-3.28,1.91,1.115,1.27,1.27,.09,gold,ball)
 put(-3.28,1.91,1.17,1.14,1.14,.07,0xb2dbe3,ball)
 put(-3.99,1.16,1.53,.2,.26,.2,0x58b6b2,tube)
 const brush=put(-3.99,1.42,1.53,.045,.44,.045,coral,tube)
 const bristles=soft(-3.96,1.61,1.53,.09,.13,.063,white,.02)
 shower.basinParts=scene.children.slice(basinStart)
 shower.brush=[brush,bristles]
 plant(-2.57,1,1.55,.47)
 mat(-4.99,3.32,1.91,.84,stripe,.034)
 plant(-7.34,.04,4.9,.87);block(-7.34,4.9,.51,.51)
 block(-3.5,4.6,2.42,1.5)
 const tubStart=scene.children.length
 put(-3.5,0,4.6,1.23,1,.78,white,tubShape)
 put(-3.5,.816,4.6,2.13,.055,1.34,0x75cccc,tube)
 put(-4.6,.76,4.47,.085,1.39,.085,gold,tube)
 soft(-4.42,1.44,4.47,.44,.085,.085,gold,.04)
 put(-4.23,1.38,4.47,.082,.18,.082,gold,tube)
 for(const z of [4.28,4.66])put(-4.54,1.015,z,.11,.14,.11,gold,tube)
 soft(-2.58,.945,4.6,.21,.22,.62,0x9ababa,.1)
 for(let i=0;i<32;i++){
  const a=i*2.4,r=.65+.19*Math.sin(i*7),d=.1+.12*(1+Math.sin(i*4))*.5
  put(-3.5+r*Math.cos(a),.86+.04*Math.sin(i),4.6+.58*r*Math.sin(a),d,d*.87,d,i%4?white:0xd9faff,ball)
 }
 shower.tubParts=scene.children.slice(tubStart)
 // Lounge
 put(1,.055,0,5.1,.046,4.63,rug,tube)
 block(1,-1.7,3.6,1.15,.086)
 const sofaParts=scene.children.length
 soft(1,.34,-1.7,3.7,.39,1.37,sage,.18)
 for(const x of [-.68,2.68])soft(x,.65,-1.7,.4,.87,1.4,sage,.19)
 for(const x of [.02,1,1.98]){
 soft(x,.6,-1.56,.99,.38,1.03,sage,.16)
 soft(x,1,-2.14,1.05,1.19,.4,sage,.19).rotation.x=-.14
 }
 for(const [x,c,r] of [[-.04,rose,.25],[2.03,stripe,-.28]]){
 soft(x<1?-.39:2.39,1.06,-1.81,.46,.62,.27,c,.13).rotation.set(-.21,0,r)
 }
 const parts=scene.children.slice(sofaParts)
 for(const x of [0,1,2])seat({x,z:-1.33,y:.79,front:-.5,yaw:0,label:'沙發'},parts.filter(m=>Math.round(Math.max(0,Math.min(2,m.position.x)))===x))
 block(1,.52,2,1,.089)
 for(const x of [.28,1.72])put(x,.32,.52,.14,.5,.14,walnut,tube)
 soft(1,.57,.52,2.13,.19,1.09,oak,.095)
 soft(.52,.715,.5,.58,.09,.42,ink,.025).rotation.y=.3
 put(1.46,.81,.55,.31,.3,.31,white,tube);put(1.46,.966,.55,.25,.012,.25,walnut,tube)
 // Open kitchen: all tall appliances stay against the back wall.
 block(4.21,-5.06,4.47,1.2)
 soft(4.21,.5,-5.06,4.35,.96,1.07,0x355f60)
 for(let i=0;i<5;i++){
  const x=2.49+.86*i
  soft(x,.53,-4.51,.825,.8,.079,0x76a999,.036)
  soft(x,.5,-4.46,.68,.55,.025,0x65998c,.01)
  put(x,.846,-4.423,.34,.046,.055,gold)
 }
 soft(4.21,1.01,-5.06,4.47,.15,1.2,white,.07)
 const coffeeStart=scene.children.length
 soft(2.59,1.45,-5.21,.81,.76,.61,coral)
 soft(2.59,1.39,-4.898,.61,.43,.07,ink)
 put(2.59,1.19,-4.85,.69,.06,.43,gold)
 put(2.59,1.34,-4.77,.22,.23,.22,cream,tube)
 put(2.59,1.46,-4.77,.17,.01,.17,walnut,tube)
 for(const x of [2.38,2.56,2.74])put(x,1.71,-4.883,.081,.081,.043,lamp,ball)
 const coffee=scene.children.slice(coffeeStart)
 plant(3.34,1.085,-5.28,.52)
 const sinkStart=scene.children.length
 soft(4.14,1.09,-5.02,1.03,.035,.7,0x99b9b7)
 soft(4.14,1.113,-5.02,.82,.019,.54,ink)
 put(4.14,1.34,-5.4,.075,.5,.075,gold,tube)
 soft(4.14,1.59,-5.23,.078,.085,.41,gold)
 put(4.14,1.52,-5.06,.071,.16,.071,gold,tube)
 shower.sinkParts=scene.children.slice(sinkStart)
 const stoveStart=scene.children.length
 soft(5.59,1.1,-5.05,1.25,.05,.75,ink)
 for(const x of [5.32,5.88]){
  put(x,1.134,-5.05,.43,.02,.43,0x8c9897,tube)
  put(x,1.148,-5.05,.35,.017,.35,ink,tube)
 }
 put(5.9,1.32,-5.05,.51,.32,.51,coral,tube)
 const lidStart=scene.children.length
 put(5.9,1.51,-5.05,.55,.12,.55,cream,ball)
 put(5.9,1.59,-5.05,.12,.09,.12,walnut,tube)
 const lid=scene.children.slice(lidStart)
 const fridgeStart=scene.children.length
 block(7.13,-5,1.27,1.34)
 soft(7.13,1.215,-5,1.27,2.43,1.34,0x446666,.14)
 for(const [y,h] of [[.795,1.5],[1.99,.83]]){
  soft(7.13,y,-4.33,1.24,h,.23,0xa6d6cb,.11)
  soft(6.75,y,-4.19,.066,h*.53,.09,gold)
 }
 soft(7.3,1.14,-4.2,.39,.44,.03,cream).rotation.z=.19
 put(7.31,1.32,-4.165,.11,.11,.05,coral,ball)
 const meal=scene.children.slice(stoveStart)
 shower.fridgeParts=scene.children.slice(fridgeStart)
 shower.props={coffee,meal,lid,fridge:meal.find(m=>m.position.z===-4.33)}
 // Breakfast bar, stools and suspended opal lights
 const bar=5.55
 block(bar,-1.28,2.82,1.12)
 soft(bar,.57,-1.29,2.49,1.04,.89,oak)
 for(let i=0;i<18;i++)put(4.41+i*.134,.56,-.84,.065,.91,.052,0xce9265)
 soft(bar,1.13,-1.28,2.82,.15,1.12,white)
 for(const x of [4.86,6.24]){
  block(x,-.17,.65,.65)
  const start=scene.children.length
  put(x,.106,-.17,.57,.1,.57,walnut,tube)
  put(x,.44,-.17,.12,.64,.12,gold,tube)
  put(x,.77,-.17,.72,.2,.72,sage,tube)
  seat({x,z:-.12,y:.87,front:1,yaw:Math.PI,label:'吧檯椅'},scene.children.slice(start))
  put(x,1.225,-1.14,.62,.034,.62,0xe7bf84,tube)
  put(x,1.26,-1.14,.48,.046,.48,white,tube)
  soft(x+.32,1.241,-1.13,.035,.026,.35,gold)
  put(x,2.88,-1.31,.032,.87,.032,walnut,tube)
  put(x,2.51,-1.31,.19,.16,.19,gold,tube)
  put(x,2.24,-1.31,.5,.5,.5,lamp,ball)
 }
 soft(bar,3.33,-1.31,1.78,.08,.13,walnut)
 plant(bar,1.21,-1.47,.44)
 // A framed print and two small bookshelves on the bedroom wall.
 put(-7.77,1.61,-2.52,.1,1.38,1.96,walnut)
 put(-7.7,1.61,-2.52,.06,1.24,1.8,cream)
 put(-7.66,1.74,-2.71,.04,.76,.76,coral,ball)
 for(const z of [-2.95,-2.22])put(-7.64,1.33,z,.05,.49,.92,0x549587,ball)
 block(-7.42,-1.04,.65,.99)
 for(const y of [.24,.91])soft(-7.47,y,-1.04,.71,.08,1.02,oak)
 for(let i=0;i<5;i++)put(-7.49,.54,-1.4+i*.16,.45,.52,.13,[ink,coral,gold,cream,walnut][i])
 plant(-7.47,.96,-1.04,.51)

 // Work desk and entry
 block(1,4.6,3,1)
 for(const x of [-.22,2.22])soft(x,.48,4.6,.32,.88,.92,walnut)
 soft(1,.94,4.6,3.1,.16,1.09,oak)
 put(1,1.21,4.59,.12,.45,.12,ink)
 soft(1,1.69,4.6,1.65,.99,.13,ink)
 put(1,1.69,4.525,1.52,.85,1,screen,flat).rotation.y=Math.PI
 // Desk chair faces +Z. The monitor only displays on its -Z face.
 block(1,3.36,.82,.82)
 const chairStart=scene.children.length
 put(1,.127,3.36,.64,.093,.64,ink,tube)
 put(1,.36,3.36,.124,.49,.124,gold,tube)
 soft(1,.54,3.36,.87,.12,.84,walnut)
 soft(1,.68,3.36,.86,.21,.83,sage,.1)
 for(const x of [.72,1.28])put(x,.95,2.99,.067,.78,.08,walnut)
 soft(1,1.26,2.98,.9,.58,.16,sage)
 seat({x:1,z:3.39,y:.785,front:2.5,yaw:0,label:'電腦椅'},scene.children.slice(chairStart))
 plant(2.17,1.02,4.64,.56)
 for(let i=0;i<3;i++)soft(-.15,1.075+i*.097,4.61,.56,.09,.7,[coral,white,ink][i],.02).rotation.y=i*.16
 block(-7,0,.45,.45);plant(-7,.04,0,1.43)
 const first=scene.children.length
 block(7.25,3.8,1.2,1.8)
 soft(7.25,.33,3.8,1.23,.58,1.84,oak)
 soft(7.25,.6,3.8,1.09,.09,1.67,0x653d2c)
 const garden={x:7.25,z:3.8,y:.65,crop:true,leaves:[],fruit:[]}
 for(const z of [3.28,3.8,4.32]){
  put(7.25,1,z,.065,.8,.065,0x418054,tube)
  for(const side of [-1,1]){
   const leaf=put(7.25+side*.21,1.19,z,.62,.2,.36,side===1?0x40966a:0x82bc53,ball)
   leaf.rotation.z=side*.58;garden.leaves.push(leaf)
   garden.fruit.push(put(7.25+side*.21,.99,z+.14,.33,.35,.33,0xf14d32,ball))
  }
 }
 for(const m of scene.children.slice(first+1))items.push([m,()=>water(garden)])
 shower.garden=garden
 const door=soft(5.6,.05,5.5,2.8,.07,.8,sage)
 items.push([door,'exit'])
 for(let i=-1;i<=1;i++)put(5.6+i*.17,.094,5.52-Math.abs(i)*.13,.13,.015,.13,white,tube)

 return shower
}


