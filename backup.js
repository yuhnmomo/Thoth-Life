import {findDish,crops} from './recipes.js'
export const savePrefix='thoth-life-save-'
export const validKey=k=>k==='thoth-life-v1'||/^thoth-life-save-[0-9a-f-]{36}$/.test(k)
export const hair=[0xd99e53,0x27324a,0xad6f53,0x653a31,0x343444,0xaaa2c9,0xca8a47,0x805038]
const tripKey=id=>'thoth-life-trips-'+id
export function trips(id){return JSON.parse(localStorage.getItem(tripKey(id))||'[]')}
export function remember(id,alias){
 if(!validKey(id)||!localStorage.getItem(id))return
 const list=trips(id)
 list.unshift({at:new Date().toISOString(),alias:alias.trim().slice(0,24)||'朋友的公寓'})
 localStorage.setItem(tripKey(id),JSON.stringify(list.slice(0,50)))
}
const format='Thoth-Life'
const limit=12*1024*1024
function check(ok){if(!ok)throw Error('存檔內容不完整或格式錯誤。')}
const str=(v,n=100)=>typeof v==='string'&&v.length<=n
const num=(v,max=1e10)=>Number.isFinite(v)&&v>=0&&v<=max
const index=(v,n)=>Number.isInteger(v)&&num(v,n)
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const map=(v,test)=>obj(v)&&Object.values(v).every(test)
function validate(s){
 check(obj(s)&&str(s.name,18)&&s.name.trim()&&index(s.look,7)&&index(s.trait,7)&&num(s.energy,100))
 check(num(s.minutes??180)&&[1,2,4,8].includes(s.speed??1))
 check(['auto',0,1,2,3,'0','1','2','3'].includes(s.outfit??'auto'))
 for(const k of ['active','paused','autoMeal'])check(s[k]===undefined||typeof s[k]==='boolean')
 if(s.stats)check(['hunger','dirt','bond'].every(k=>num(s.stats[k],100)))
 for(const log of [s.log,s.worldFeed??[]])check(Array.isArray(log)&&log.every(e=>obj(e)&&['system','user','assistant'].includes(e.role)&&str(e.text,8000)&&str(e.at)&&str(e.place)&&str(e.speaker??'')))
 for(const k of ['visits','watered','cleanUntil'])check(map(s[k]??{},v=>num(v)))
 if(s.dishes)check(index(s.dishes.meal,1e7)&&index(s.dishes.coffee,1e7))
 if(s.daily)check(num(s.daily.day)&&map(s.daily.done,v=>str(v)))
 check(Array.isArray(s.jokeHistory??[])&&(s.jokeHistory??[]).length<=1000&&(s.jokeHistory??[]).every(i=>index(i,10000)))
 check(map(s.eventHistory??{},l=>Array.isArray(l)&&l.every(i=>index(i,1e6))))
 const g=s.garden
 if(g)check(obj(g)&&Object.hasOwn(crops,g.seed??'番茄')&&num(g.planted??0)&&num(g.stock??0)&&map(g.stockByName??{},v=>num(v)))
 check(Array.isArray(s.favorites??[])&&(s.favorites??[]).every(v=>findDish(v)))
 for(const slots of [s.food,s.lastDish])if(slots!==undefined)check(obj(slots)&&['coffee','meal'].every(k=>!slots[k]||findDish(slots[k])?.slot===k))
}
export function download(id,state,memo,portrait){
 const blob=new Blob([JSON.stringify({format,version:1,state,memo,portrait,trips:trips(id)})],{type:'application/json'})
 if(blob.size>limit)throw Error('備份超過 12 MB。')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download='Thoth-Life-'+state.name.replace(/[^\p{L}\p{N}_-]/gu,'_')+'-'+Date.now()+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export async function readBackup(file){
 if(file.size>limit)throw Error('請選擇 12 MB 以內的存檔。')
 let data
 try{data=JSON.parse(await file.text(),(k,v)=>{
  check(!['__proto__','constructor','prototype'].includes(k))
  return v
 })}catch{throw Error('無法讀取這份 JSON 存檔。')}
 if(data?.format!==format||data.version!==1)throw Error('請選擇公開版 Thoth Life 匯出的第 1 版存檔。')
 validate(data.state)
 // Only restore public game fields. Never import private prompts or runtime sessions.
 const fields='name look trait energy minutes speed paused active autoMeal outfit stats log worldFeed visits watered cleanUntil dishes daily eventHistory jokeHistory garden favorites food lastDish lastNapDay'.split(' ')
 data.state=Object.fromEntries(fields.filter(k=>Object.hasOwn(data.state,k)).map(k=>[k,data.state[k]]))
 check(str(data.memo,600)&&Array.isArray(data.trips)&&data.trips.length<=50&&data.trips.every(t=>obj(t)&&str(t.alias,24)&&str(t.at,32)&&Number.isFinite(Date.parse(t.at))))
 if(data.portrait!==null){
  check(str(data.portrait,3000000)&&/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(data.portrait))
  const image=new Image();image.src=data.portrait;await image.decode()
  check(image.naturalWidth===512&&image.naturalHeight===512)
 }
 return data
}
export function restore(data){
 const id=savePrefix+crypto.randomUUID()
 const entries=[[tripKey(id),JSON.stringify(data.trips)],['thoth-life-note-'+id,data.memo],['thoth-life-portrait-'+id,data.portrait],[id,JSON.stringify(data.state)]]
 check(entries.every(([k])=>localStorage.getItem(k)===null))
 const written=[]
 try{
  for(const [k,v] of entries)if(v){localStorage.setItem(k,v);written.push(k)}
 }catch{
  for(const k of written)localStorage.removeItem(k)
  throw Error('瀏覽器空間不足，匯入已取消。原存檔保持不變。')
 }
 return id
}
