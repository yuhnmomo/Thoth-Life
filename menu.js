import {recipes,groups,crops,specialty} from './recipes.js'
import {periods} from './time.js'
export function setupMenu(s,save,api){
 const dialog=document.createElement('dialog')
 dialog.id='menu'
 document.body.append(dialog)
 const g=s.garden
 let page='菜單',filter=-1
 function render(){
  dialog.replaceChildren()
  function element(parent,tag,text,cls=''){
   const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
  }
  function button(parent,text,fn,cls=''){
   const b=element(parent,'button',text,cls);b.onclick=fn;return b
  }
  const head=element(dialog,'div','','menu-head')
  element(head,'strong',page==='冰箱'?'冰箱庫存':page==='補貨'?'📱 伊甸生鮮':s.name+' 的廚房')
  button(head,'關閉',()=>dialog.close())
  const nav=element(dialog,'div','','menu-tabs')
  for(const tab of ['菜單','菜圃','冰箱','補貨'])button(nav,tab,()=>{page=tab;render()},page===tab?'chosen':'')
  const body=element(dialog,'div','','menu-body')
  const saveAndDraw=()=>{save();api.refresh();render()}
  if(page==='冰箱'){
   const total=Object.values(g.stockByName).reduce((a,b)=>a+b,0)
   element(body,'p','新鮮蔬果 · 共 '+total+' 份')
   const grid=element(body,'div','','fridge-grid')
   for(const [name,icon] of Object.entries(crops)){
    const n=g.stockByName[name]
    const card=element(grid,'div','',n?'stock':'stock empty')
    element(card,'span',icon)
    element(card,'b',name+' × '+n)
    element(card,'small',recipes.filter(r=>r.ingredient===name).slice(0,2).map(r=>r.name).join('、'))
    button(card,'補一份',()=>{g.stockByName[name]++;api.notify(icon+' '+name+'已補貨，冰箱共 '+g.stockByName[name]+' 份。');api.refresh();render()})
   }
   element(body,'p','採收與免費補貨會增加庫存。料理上桌扣一份，缺貨時改用常備食材。')
   return
  }
  if(page==='補貨'){
   element(body,'p','遊戲內免費補貨，點一下送一份進冰箱。')
   for(const [name,icon] of Object.entries(crops)){
    const line=element(body,'div','','dish')
    element(line,'span',icon+' '+name+'　× '+g.stockByName[name])
    button(line,'補一份',()=>{g.stockByName[name]++;api.notify(icon+' '+name+'已補貨，冰箱共 '+g.stockByName[name]+' 份。');api.refresh();render()},'chosen')
   }
   return
  }
  if(page==='菜圃'){
   element(body,'p',g.planted==null?'挑一種蔬果，再按澆水。下一時段即可採收。':'本期種的是'+g.seed+'，收成後可換種。')
   for(const [name,icon] of Object.entries(crops)){
    const b=button(body,icon+' '+name,()=>{g.seed=name;saveAndDraw()},name===g.seed?'chosen':'')
    b.disabled=g.planted!=null
   }
   button(body,g.planted==null?'開始澆水':api.ripe()?'收成':'生長中',()=>{dialog.close();api.water()},'chosen garden-action').disabled=g.planted!=null&&!api.ripe()
   return
  }
  const phase=api.phase()
  element(body,'p',periods[phase].name+' · 拿手料理是'+specialty(s)+'。按 ♡ 收藏，讓他更常挑到你愛吃的。')
  const suggest=element(body,'div','','menu-tabs')
  for(const [slot,t] of [['meal','幫我配餐'],['coffee','幫我選飲料']]){
   button(suggest,s.food[slot]?s.food[slot]+'已上桌':t,()=>{dialog.close();api.order(slot)},'chosen').disabled=!!s.food[slot]||api.busy()
  }
  const auto=element(body,'label','','meal-auto')
  const check=element(auto,'input','');check.type='checkbox';check.checked=!!s.autoMeal
  check.onchange=()=>{s.autoMeal=check.checked;save()}
  auto.append('清晨、中午、晚上換時段時自動備餐')
  const tabs=element(body,'div','','menu-tabs')
  ;[...groups,'♥'].forEach((t,i)=>button(tabs,t,()=>{filter=i;render()},filter===i?'chosen':''))
  const list=recipes.filter(r=>filter===6?s.favorites.includes(r.name):r.group===filter)
  if(!list.length)element(body,'p','還沒收藏料理，點菜名旁的愛心試試。')
  for(const r of list){
   const line=element(body,'div','','dish')
   const liked=s.favorites.includes(r.name)
   const heart=button(line,liked?'♥':'♡',()=>{
    s.favorites=liked?s.favorites.filter(n=>n!==r.name):[...s.favorites,r.name];saveAndDraw()
   },'heart')
   heart.setAttribute('aria-label','收藏'+r.name);heart.setAttribute('aria-pressed',liked)
   const info=element(line,'div',r.icon+' '+r.name)
   const n=g.stockByName[r.ingredient]
   element(info,'small',r.ingredient?(n?'冰箱 '+r.ingredient+' × '+n:'常備食材 · 可加'+r.ingredient):'常備食材')
   const order=button(line,s.food[r.slot]?'已上桌':'點餐',()=>{dialog.close();api.order(r.slot,r.name)},'chosen')
   order.disabled=!!s.food[r.slot]||api.busy()
   order.dataset.recipe=r.name
  }
 }
 return function open(tab='菜單'){
  page=tab;filter=Math.max(0,api.phase()-1)
  render();dialog.showModal();dialog.scrollTop=0
 }
}
