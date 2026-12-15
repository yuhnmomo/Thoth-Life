import * as T from './three.js'
const frosted=new T.MeshStandardMaterial({color:0xb6ecf1,transparent:true,opacity:.36,depthWrite:false})
const mist=new T.MeshBasicMaterial({color:0xf4ffff,transparent:true,opacity:.32,depthWrite:false})
const spray=new T.MeshBasicMaterial({color:0xc7f6ff,transparent:true,opacity:.88})
export function showerRoom({put,soft,ball,tube,glass,items,parts,start}){
 for(const m of parts)items.push([m,start])
 // Sliding bathroom door and enclosure
 const door=[
  soft(-1.8,1.12,4.98,.13,2.24,1.92,0x497d78),
  soft(-1.72,1.16,4.98,.04,1.92,1.68,0xb4dfd9),
  soft(-1.67,1.08,4.31,.08,.5,.07,0xc48d55),
  soft(-1.91,1.08,4.31,.08,.5,.07,0xc48d55)
 ]
 const origins=door.map(m=>m.position.z)
 const pane=put(-6.94,1.2,2.83,1.6,2.14,.04,0xffffff)
 pane.material=glass.material=frosted;pane.castShadow=false
 items.push([pane,start])
 const drops=Array.from({length:22},(_,i)=>{
  const a=i*2.4,r=.19*Math.sqrt((i+1)/22)
  const m=put(0,0,0,.022,.23,.022,0xffffff,tube)
  m.material=spray;m.castShadow=false
  return {m,dx:r*Math.cos(a),dz:r*Math.sin(a)}
 })
 const clouds=Array.from({length:10},(_,i)=>{
  const m=put(-6.92+.43*Math.cos(i*2.4),0,2.29+.4*Math.sin(i*2.4),.8,.54,.8,0xffffff,ball)
  m.material=mist;m.castShadow=false
  return m
 })
 let height=0,tub=false,toilet=false,teeth=false
 const brush=soft(0,0,0,.47,.05,.052,0xf18987,.02)
 const head=soft(0,0,0,.14,.079,.075,0xfffaf2,.02)
 const tap=put(-3.28,1.27,1.58,.035,.28,.035,0xa4e6ef,tube)
 const foam=Array.from({length:5},()=>put(0,0,0,.055,.055,.055,0xffffff,ball))
 const bubbles=Array.from({length:14},(_,i)=>{
  const a=2.4*i
  const m=put(-3.45+.72*Math.cos(a),.92,4.6+.33*Math.sin(a),.16,.16,.16,0xe4ffff,ball)
  m.castShadow=false
  return m
 })
 const flush=Array.from({length:10},()=>put(-5,.76,2,.08,.08,.08,0xe6ffff,ball))
 function draw(amount,time){
  const brushing=teeth&&amount>.85&&!closing
  brush.visible=head.visible=brushing
  tap.visible=teeth&&closing&&amount>.1
  const dx=Math.sin(time*16)*.07
  brush.position.set(-3.68+dx,1.15+height,2.05)
  head.position.set(-3.5+dx,1.17+height,2.04)
  foam.forEach((m,i)=>{
   m.visible=brushing
   m.position.set(-3.5+.08*Math.cos(i),1.16+height+.03*Math.sin(i*5+time*4),2)
  })
  flush.forEach((m,i)=>{
   m.visible=toilet&&closing&&amount<.85
   m.position.set(-4.98+.24*amount*Math.sin(i+time*14),.76+.1*Math.sin(time*6+i)**2,2.07+.3*amount*Math.cos(i+time*14))
  })
  bubbles.forEach((m,i)=>{
   const f=(time*.57+i*.618)%1
   m.visible=tub&&amount>.7
   m.position.y=.88+.85*f
   m.scale.setScalar(.15*(1-f)+.025)
  })
  door.forEach((m,i)=>m.position.z=origins[i]-1.91*amount)
  pane.visible=!teeth&&!toilet&&!tub&&amount>0
  pane.scale.x=1.6*amount;pane.position.x=-6.13-.8*amount
  frosted.opacity=.36+(tub||teeth||toilet?0:.57*amount)
  drops.forEach(({m,dx,dz},i)=>{
   const f=(time*1.42+i*.317)%1
   m.visible=!teeth&&!toilet&&!tub&&amount>.96
   m.position.set(-6.92+dx*(1+f),2.22-f*1.91,1.68+dz*(1+f)+.57*f)
  })
  clouds.forEach((m,i)=>{
   const f=(time*.34+i*.1)%1
   m.visible=!teeth&&!toilet&&amount>.8
   m.position.set((tub?-3.5:-6.92)+.43*Math.cos(i*2.4),.82+(tub?1.12:1.91)*f,(tub?4.6:2.29)+.4*Math.sin(i*2.4))
   const size=(tub?.26:.5)+(tub?.28:.57)*Math.sin(f*Math.PI);m.scale.set(size,size*.64,size)
  })
 }
 let elapsed=0,closing=false
 draw(0,0)
 return {
  begin(mode){teeth=mode==='teeth';tub=mode==='tub';toilet=mode==='toilet';elapsed=0;closing=false},
  end(){if(!closing){elapsed=.8-Math.min(.8,elapsed);closing=true}},
  tick(dt,player){
   height=player.userData.extra
   elapsed+=dt
   if(!closing&&elapsed>=(teeth||toilet?6.8:12.8)){elapsed=0;closing=true}
   const duration=.8
   const amount=closing?1-Math.min(elapsed/duration,1):Math.min(elapsed/duration,1)
   const a=amount*amount*(3-2*amount)
   if(teeth){
    player.position.set(-3.5,.06,2.5)
    player.rotation.y=Math.PI
    player.userData.arms[1].rotation.x=-(2.24+.19*Math.sin(elapsed*16))*a
   }else if(toilet){
    player.position.set(-5,.06+.32*a,3.5-1.35*a)
    player.rotation.y=0
    player.userData.legs.forEach(l=>l.rotation.x=-1.32*a)
    player.userData.knees.forEach(k=>k.rotation.x=height?1.32*a:0)
    player.userData.arms.forEach(l=>l.rotation.x=-.58*a)
   }else if(tub){
    player.position.set(-3.5+.38*a,.06+.08*a+.99*Math.sin(a*Math.PI),3.5+1.1*a)
    player.rotation.y=-1.57*a
    player.rotation.x=-.17*a
    player.userData.legs.forEach(l=>l.rotation.x=-1.2*a)
    player.userData.arms.forEach(l=>l.rotation.x=-.75*a)
   }else{
   player.position.set(-7+.08*a,.06+.13*a,3.5-1.42*a)
   player.rotation.y=Math.PI
   }
   draw(a,elapsed)
   if(closing&&amount===0){elapsed=0;closing=false;return true}
   return false
  }
 }
}

