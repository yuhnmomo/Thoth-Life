import * as T from './three.js'
import {makeDoll} from './doll.js'
import {apartment,lamp} from './apartment.js'
import {dress,makeRain} from './life.js'
import {windows} from './materials.js'
import {periods} from './time.js'
import {hair} from './backup.js'
import {dish,at} from './kitchen.js'
import {findDish} from './recipes.js'

export function createRoom(root,look,send){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const canvas=renderer.domElement
 root.prepend(canvas)
 canvas.setAttribute('aria-label','公寓實況，拖曳旋轉，點地板移動')
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,8,-8,.1,100)
 const sun=new T.DirectionalLight(0xffedce,1.86),ambient=new T.HemisphereLight(0xfff4e5,0xf5c3aa,1.48)
 sun.position.set(6,14,8);scene.add(sun,ambient)
 const mats=new Map(),cube=new T.BoxGeometry(),seats=[]
 function mesh(x,y,z,w,h,d,c,geo=cube,parent=scene){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}))
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 mesh(0,-.38,0,16,.76,12,0xfff0d4)
 mesh(0,-.89,0,15.7,.28,11.7,0x427a83)
 const fixtures=apartment(scene,[],[],s=>seats.push(s),()=>{},()=>{})
 const rain=makeRain(scene,false)
 const dolls=[makeDoll(scene,mesh,0xf58c87,0x774331),null,makeDoll(scene,mesh,0x9472c3,hair[look]??0x473c57)]
 const meals={},plates=new Map(),fruitMat=new T.MeshStandardMaterial()
 let target=[],yaw=.48,pitch=.67,zoom=1,drag,prev=0,covered=-1,dirty=true
 function resize(){
  const w=root.clientWidth||1,h=root.clientHeight||1
  renderer.setSize(w,h,false)
  const span=Math.max(16,21*h/w)/zoom
  camera.left=-span*w/h/2;camera.right=-camera.left
  camera.top=span/2;camera.bottom=-span/2
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*30,30*Math.sin(pitch)+1,Math.cos(yaw)*Math.cos(pitch)*30)
  camera.lookAt(0,1,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();dirty=true
 }
 const observer=new ResizeObserver(resize);observer.observe(root);resize()
 const bound=(n,min,max)=>Math.max(min,Math.min(max,n))
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch}}
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag.yaw-(e.clientX-drag.x)*.009
  pitch=bound(drag.pitch+(e.clientY-drag.y)*.007,.25,1.48);resize()
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  const start=drag;drag=null
  if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
  const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
  if(p)send('walk',[p.x,p.z])
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=bound(zoom-e.deltaY*.001,.8,2.4);resize()}
 root.querySelector('button').onclick=()=>{yaw=.48;pitch=.67;zoom=1;resize()}
 function update(f){
  if(!f||!Array.isArray(f.poses)||f.poses.length!==3||!periods[f.phase])return
  if(!dolls[1])dolls[1]=makeDoll(scene,mesh,0x5085b7,hair[f.look]??hair[0])
  if(Number.isInteger(f.outfit)&&f.outfit>=0&&f.outfit<4)dress(dolls[1],f.outfit)
  target=f.poses
  let mask=0
  dolls.forEach((g,i)=>{
   const a=target[i]
   if(!Array.isArray(a)||a.length!==25||!a.every(Number.isFinite)){g.visible=false;return}
   const bed=seats[a[24]]?.bed
   if(bed)mask|=1<<a[24]
   for(const [eye,shine] of g.userData.eyes){eye.scale.y=bed ? .025:.155;shine.visible=!bed}
   if(!g.visible||!g.userData.received)g.position.set(...a.slice(0,3))
   g.visible=true;g.userData.received=true
   g.userData.parts??=[g,...g.userData.arms,...g.userData.legs,...g.userData.knees]
  })
  if(mask!==covered){seats.forEach((s,i)=>{if(s.bed)s.cover(!!(mask&(1<<i)))});covered=mask}
  for(const k of ['meal','coffee']){
   if(meals[k]?.name===f[k])continue
   meals[k]?.removeFromParent();meals[k]=null
   if(findDish(f[k])?.slot!==k)continue
   if(!plates.has(f[k]))plates.set(f[k],dish(f[k]))
   const m=meals[k]=plates.get(f[k]);m.name=f[k];m.position.set(at[k],1.284,-1.14);scene.add(m)
  }
  for(const m of fixtures.garden.fruit){
   m.visible=!!f.fruit
   if(f.fruit){m.material=fruitMat;fruitMat.color.setHex(f.fruit[0]);m.scale.y=f.fruit[1]}
  }
  const t=periods[f.phase]
  sun.color.setHex(t.sun);sun.intensity=t.power*(f.sky===2?.47:f.sky ? .76:1)
  ambient.intensity=1.48*[.91,1,1,.97,.82,.66][f.phase]
  ambient.color.setHex(f.phase===5?0xabc5ff:0xfff4e5)
  if(f.sky)ambient.color.lerp(new T.Color(0xa7c5e8),.35)
  for(const m of windows)m.color.setHex([0xffdbbe,0xffffff,0xffffff,0xffead0,0xffb492,0x647dc2][f.phase]).multiplyScalar(f.sky===2?.58:f.sky ? .82:1)
  lamp.color.setHex(f.light?0xffdb85:0xb3a899)
  scene.children.forEach(o=>{if(o.isPointLight)o.intensity=f.light?2.4:0})
  rain.rain.visible=f.sky===2
  root.style.background='linear-gradient('+(f.sky===2?'#819eb6':t.sky)+','+(f.phase===5?'#665c80':'#fae7d9')+')'
  root.querySelector('span').title=[f.meal,f.coffee].filter(Boolean).join('、')
  root.querySelector('span').textContent=f.time+' · '+['晴','多雲','小雨'][f.sky]+(f.light?' · 亮燈':'')
  dirty=true
 }
 renderer.setAnimationLoop(now=>{
  if(!target.length||document.hidden||now-prev<33)return
  const alpha=1-Math.exp(-Math.min(now-prev,200)/75);prev=now
  if(!dirty&&!rain.rain.visible)return
  dirty=false
  dolls.forEach((g,i)=>{
   if(!g.visible)return
   const a=target[i]
   for(let j=0;j<3;j++){
    const delta=a[j]-g.position.getComponent(j)
    if(Math.abs(delta)>.002)dirty=true
    g.position.setComponent(j,g.position.getComponent(j)+alpha*delta)
   }
   g.userData.parts.forEach((part,n)=>{
    for(let j=0;j<3;j++){
     const key='xyz'[j],delta=a[3+n*3+j]-part.rotation[key]
     const angle=Math.atan2(Math.sin(delta),Math.cos(delta))
     if(Math.abs(angle)>.003)dirty=true
     part.rotation[key]+=angle*alpha
    }
   })
  })
  rain.animate(now);renderer.render(scene,camera)
 })
 return {update,dispose(){
  observer.disconnect();renderer.setAnimationLoop(null);rain.dispose()
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  renderer.dispose();canvas.remove()
 }}
}
