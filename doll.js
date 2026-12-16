import * as T from './three.js'
const cream=0xfff0d4,pink=0xf58c87,ink=0x335064,white=0xfffaf0
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,20,14),cyl=new T.CylinderGeometry(.5,.5,1,32)
export function makeDoll(scene,mesh,c,hair){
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
