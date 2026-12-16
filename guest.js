import {line} from './visit-chat.js'
import {validKey,remember} from './backup.js'
import {$,peer,describe,decode,copy,cleanName,labels} from './visit-link.js'
const [key,remote,code]=location.hash.slice(1).split('.')
history.replaceState(null,'',location.pathname)
const status=$('guestStatus')
let pc,bus,channel,timer,heartbeat,view,latest,loading=false,closed=false,popTimer
function renderRoom(room,look){
 if(closed||!room)return
 latest=room
 if(view){view.update(room);return}
 if(loading)return
 loading=true
 import('./guest-room.js').then(({createRoom})=>{
  if(closed)return
  document.body.classList.add('connected');$('roomView').hidden=false
  view=createRoom($('roomView'),look,send);view.update(latest)
 }).catch(e=>{
  console.error(e);view?.dispose();view=null
  document.body.classList.remove('connected');$('roomView').hidden=true
  $('roomHelp').textContent='無法顯示 3D，仍可用按鈕移動及聊天。'
 })
}
function message(who,text){
 if(typeof text!=='string'||text.length>80)return
 line($('guestLog'),who,text)
 $('guestPop').textContent=who+' · '+text;$('guestPop').hidden=false
 clearTimeout(popTimer);popTimer=setTimeout(()=>$('guestPop').hidden=true,7000)
}
const profiles=new Map(),picker=$('travelAs')
for(const id of Object.keys(localStorage).filter(validKey)){
 try{
  const {name,look,minutes}=JSON.parse(localStorage.getItem(id))
  if(!cleanName(name)||!Number.isInteger(look)||look<0||look>7)continue
  profiles.set(id,{name,look})
  picker.add(new Option(name+' · 第 '+(Math.floor((minutes??180)/1440)+1)+' 天',id))
 }catch{}
}
picker.onchange=()=>{
 const chosen=profiles.get(picker.value)
 $('guestName').value=chosen?.name||'訪客'
 $('guestName').readOnly=!!chosen
 $('tripNote').hidden=!chosen
}
function close(message){
 closed=true;view?.dispose();view=null;latest=null;clearTimeout(popTimer)
 $('guestLog').replaceChildren();$('words').value='';$('guestPop').textContent=''
 document.body.classList.remove('connected');$('roomView').hidden=true
 clearTimeout(timer);clearInterval(heartbeat);bus?.close()
 if(channel)channel.onclose=null
 if(pc)pc.onconnectionstatechange=null
 pc?.close()
 $('knock').hidden=$('replyBox').hidden=$('pad').hidden=true
 $('replyCode').value=''
 status.textContent=message
}
if(!key||!code||!['0','1'].includes(remote))close('需要房主的新邀請連結。')
else if(remote==='1')status.textContent+=' 跨網路模式使用 Google STUN 尋找連線位址。'
copy('copyAnswer','replyCode')
$('ring').onclick=async()=>{
 const id=picker.value,profile=profiles.get(id)
 const name=cleanName($('guestName').value)
 if(!name)return
 $('knock').hidden=true;status.textContent='正在準備回覆碼…'
 try{
  pc=peer(remote==='1')
  pc.onconnectionstatechange=()=>{if(['failed','disconnected'].includes(pc.connectionState))close('已斷線，請房主重新邀請。')}
  pc.ondatachannel=({channel:ch})=>{
   channel=ch
   ch.onclose=()=>close('訪問已結束。')
   ch.onmessage=({data})=>{
    if(typeof data!=='string'||data.length>4096)return
    clearTimeout(timer);timer=setTimeout(()=>close('房主連線逾時。'),90000)
    if(data==='pong')return
    try{
     const state=JSON.parse(data)
     if(state.room)renderRoom(state.room,profile?.look)
     if('hostText' in state)message('房主',state.hostText)
     else if('ok' in state)status.textContent=state.ok?'房主已收到動作。':'暫時無法執行。'
     else if(Object.hasOwn(labels,state.destination))$('where').textContent=(state.moving?'前往':'位置 · ')+labels[state.destination]
    }catch{}
   }
   const ready=()=>{
    if(heartbeat)return
    bus?.close();clearTimeout(timer)
    $('replyBox').hidden=true;$('replyCode').value='';$('pad').hidden=false
    status.textContent=name+' 已進入公寓。房主開著遊戲畫面時小人才會移動。'
    if(profile){
     try{remember(id,$('hostAlias').value)}
     catch{status.textContent+=' 手帳空間不足，未能記錄本次拜訪。'}
    }
    heartbeat=setInterval(()=>{if(ch.readyState==='open')ch.send('ping')},12000)
   }
   ch.onopen=ready;if(ch.readyState==='open')ready()
  }
  await pc.setRemoteDescription(decode(code,'offer'))
  const reply=[key,encodeURIComponent(name).replaceAll('.','%2E'),await describe(pc,'answer'),profile?.look??''].join('.')
  $('replyCode').value=reply;$('replyBox').hidden=false
  status.textContent='請把回覆碼交給房主，等待允許。相同瀏覽器會自動帶入。'
  if('BroadcastChannel' in window){bus=new BroadcastChannel('visit-'+key);bus.postMessage(reply)}
  timer=setTimeout(()=>close('未能連線，請索取新邀請。'),300000)
 }catch{close('邀請無效或無法連線，請索取新邀請。')}
}
function send(action,value){
 if(channel?.readyState==='open'){
  channel.send(JSON.stringify({action,value}))
  if(action==='say')message('我',value)
 }
}
for(const [id,label] of Object.entries(labels)){
 if(id==='floor')continue
 const seat=id==='bar'?'吧檯椅':id==='couch'?'沙發':null
 const b=document.createElement('button');b.textContent=seat?'坐'+seat:label;b.id='to-'+id
 b.onclick=()=>seat?send('sit',seat):send('move',id);$('stops').append(b)
}
$('speak').onsubmit=e=>{e.preventDefault();if(!$('words').value.trim())return;send('say',$('words').value.trim());$('words').value=''}
$('wave').onclick=()=>send('wave')
$('leave').onclick=()=>{send('leave');close('你已離開公寓。')}
function dismiss(){
 send('leave')
 close('訪問已結束。若視窗仍開著，請直接關閉這個分頁。')
 window.close()
}
$('closeGuest').onclick=dismiss
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing)dismiss()
})
window.addEventListener('pagehide',()=>close('訪問結束。'))
