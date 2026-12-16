import {line} from './visit-chat.js'
import {visitor,roomFrame} from './world.js'
import {$,peer,describe,decode,copy,cleanName} from './visit-link.js'
const modal=$('visitDialog'),status=$('visitStatus'),badge=$('visitBadge')
let session
function end(message='邀請已關閉'){
 const s=session;session=null
 if(s){
  clearTimeout(s.timer);clearInterval(s.watch);s.bus?.close();s.pc.close()
 }
 $('visitChat').hidden=true;$('hostLog').replaceChildren();$('hostWords').value=''
 visitor.leave()
 badge.hidden=true;$('inviteSetup').hidden=false;$('invitePending').hidden=true
 $('endVisit').hidden=true;$('allowVisit').disabled=false
 $('visitURL').value=$('visitAnswer').value=''
 status.textContent=message
}
function stop(s,msg){if(s===session)end(msg)}
$('visitMenu').onclick=()=>modal.showModal()
$('closeVisit').onclick=()=>modal.close()
$('endVisit').onclick=()=>end()
badge.onclick=()=>end()
copy('copyVisit','visitURL')
$('localVisit').onclick=()=>{
 if(session&&!session.name&&$('visitURL').value)
  window.open($('visitURL').value,'_blank','popup,noopener,noreferrer,width=1080,height=720')
}
$('startVisit').onclick=async()=>{
 if(!visitor.atHome()){status.textContent='請先回到公寓。';return}
 const remote=$('visitRemote').checked
 let s
 try{
  const pc=peer(remote),key=crypto.randomUUID()
  s=session={pc,key,channel:pc.createDataChannel('visit')}
  const ch=s.channel
  $('inviteSetup').hidden=true;$('endVisit').hidden=false
  status.textContent='準備邀請中…'
  badge.hidden=false;badge.textContent='取消邀請 ×'
  s.timer=setTimeout(()=>stop(s,'邀請已過期，請重新邀請。'),300000)
  ch.onclose=()=>stop(s,'訪客已離開。')
  pc.onconnectionstatechange=()=>{if(['failed','disconnected'].includes(pc.connectionState))stop(s,'已斷線，請重新邀請。')}
  ch.onopen=()=>{
   if(s!==session||!s.name||!visitor.join(s.name,s.look)){stop(s,'邀請已失效。');return}
   clearTimeout(s.timer);s.bus?.close()
   $('invitePending').hidden=true;$('visitAnswer').value=$('visitURL').value=''
   badge.textContent='結束訪問 · '+s.name+' ×'
   status.textContent=s.name+' 已到訪。離開公寓或重新整理會斷線。'
   modal.close()
   $('visitChat').hidden=false;$('visitChat').open=true
   let last='',ping=Date.now(),count=0,windowStart=Date.now()
   function sync(){
    if(s!==session||ch.readyState!=='open')return
    if(Date.now()-ping>90000){end('訪客連線逾時。');return}
    if(ch.bufferedAmount>32768)return
    const data=JSON.stringify({...visitor.status(),room:roomFrame()})
    if(data!==last){ch.send(data);last=data}
   }
   ch.onmessage=({data})=>{
    if(s!==session||typeof data!=='string'||data.length>512)return
    if(Date.now()-windowStart>1000){windowStart=Date.now();count=0}
    if(++count>12){end('訪客操作過於頻繁，已中斷。');return}
    if(data==='ping'){ping=Date.now();ch.send('pong');return}
    try{
     const {action,value}=JSON.parse(data)
     if(action==='leave'){end('訪客已離開。');return}
     if(action==='move'&&typeof value!=='string')return
     const ok=visitor.act(action,value)
     if(ok&&action==='say'){
      line($('hostLog'),s.name,value)
      if(!$('visitChat').open)$('visitChat').querySelector('summary').textContent='訪客聊天 · 新訊息'
     }
     ch.send(JSON.stringify({ok}));sync()
    }catch{}
   }
   s.watch=setInterval(sync,200);sync()
  }
  const code=await describe(pc,'offer')
  if(session!==s)return
  const url=new URL('guest.html',location.href)
  url.hash=[key,+remote,code].join('.')
  $('visitURL').value=url.href;$('copyVisit').textContent='複製邀請連結'
  $('invitePending').hidden=false;status.textContent='五分鐘內有效，限一位。請確認回覆碼來自你邀請的人。'
  if('BroadcastChannel' in window){
   s.bus=new BroadcastChannel('visit-'+key)
   s.bus.onmessage=e=>{
    if(session===s&&!s.name&&typeof e.data==='string'&&e.data.length<25000){
     $('visitAnswer').value=e.data;preview()
    }
   }
  }
 }catch{if(s)stop(s,'連線初始化失敗，請檢查網路或瀏覽器。');else status.textContent='此瀏覽器無法建立訪問。'}
}
function parse(){
 const [key,encoded,code,look]=$('visitAnswer').value.trim().split('.')
 if(!session||key!==session.key)throw Error()
 const name=cleanName(decodeURIComponent(encoded))
 if(!name)throw Error()
 return {name,look:/^[0-7]$/.test(look)?Number(look):undefined,desc:decode(code,'answer')}
}
function preview(){
 try{status.textContent=parse().name+' 要求進入。請向對方核對身分後再允許。'}
 catch{status.textContent='請貼上這次邀請的完整回覆碼。'}
}
$('visitAnswer').oninput=preview
$('allowVisit').onclick=async()=>{
 const s=session
 if(!s||s.name)return
 try{
  const {name,desc,look}=parse();s.look=look
  s.name=name;$('allowVisit').disabled=true
  status.textContent='連線中…'
  clearTimeout(s.timer);s.timer=setTimeout(()=>stop(s,'連線逾時，請換網路後重新邀請。'),30000)
  await s.pc.setRemoteDescription(desc)
 }catch{if(s.name)stop(s,'配對失敗，請重新邀請。');else preview()}
}
window.addEventListener('pagehide',()=>end())
window.addEventListener('visit-reset',()=>{if(session)end('已離開公寓，邀請已關閉。')})

$('visitChat').ontoggle=()=>{if($('visitChat').open)$('visitChat').querySelector('summary').textContent='訪客聊天'}
$('hostSpeak').onsubmit=e=>{
 e.preventDefault()
 const input=$('hostWords'),msg=input.value.trim(),ch=session?.channel
 if(!msg||msg.length>80||ch?.readyState!=='open')return
 ch.send(JSON.stringify({hostText:msg}));line($('hostLog'),'我',msg);input.value=''
}
