export const $=id=>document.getElementById(id)
export function peer(remote){
 return new RTCPeerConnection({iceServers:remote?[{urls:'stun:stun.l.google.com:19302'}]:[]})
}
export async function describe(pc,type){
 await pc.setLocalDescription(type==='offer'?await pc.createOffer():await pc.createAnswer())
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
  const finish=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()}
  const timer=setTimeout(finish,6000)
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')finish()}
 })
 const sdp=pc.localDescription?.sdp
 if(!sdp?.includes('a=candidate:'))throw Error('沒有網路候選位址')
 return btoa(sdp)
}
export function decode(code,type){
 if(!code||code.length>24000)throw Error('代碼長度不符')
 const sdp=atob(code)
 if(!/^m=application /m.test(sdp)||/^m=(?!application )/m.test(sdp))throw Error('只接受資料連線')
 return {type,sdp}
}
export function copy(button,field){
 $(button).onclick=async()=>{
  $(field).select()
  try{await navigator.clipboard.writeText($(field).value);$(button).textContent='已複製 ✓'}
  catch{$(button).textContent='請按 Ctrl+C 複製'}
 }
}
export function cleanName(value){
 return typeof value==='string'?value.replace(/[\p{C}]/gu,'').trim().slice(0,18):''
}
export const labels={floor:'客廳地板',couch:'沙發座位',bar:'吧檯座位',entry:'玄關',plant:'盆栽',sofa:'沙發旁',coffee:'咖啡角',desk:'書桌旁',window:'窗邊'}
