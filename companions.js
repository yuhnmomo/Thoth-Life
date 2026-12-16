import {validKey,savePrefix as prefix,download,readBackup,restore} from './backup.js'
const original='thoth-life-v1'
const active='thoth-life-active-id'
const selected=sessionStorage.getItem(active)||localStorage.getItem(active)
// A tab keeps its own immutable key, including during pagehide after switching.
export const key=validKey(selected)&&localStorage.getItem(selected)!==null?selected:original
sessionStorage.setItem(active,key)
function fresh(name='Thoth',look=0,trait=0){
 return {name,look,trait,energy:90,log:[],active:true}
}
export const state=JSON.parse(localStorage.getItem(key)||'null')||fresh()
const $=id=>document.getElementById(id)
const noteKey=id=>'thoth-life-note-'+id
const note=id=>localStorage.getItem(noteKey(id))||''

const portraitKey=id=>'thoth-life-portrait-'+id
export const customPortrait=id=>localStorage.getItem(portraitKey(id))
export function setupCompanions({save,avatar,traits,looks,showName}){
 const modal=$('modal'),root=$('content')
 function error(text){
  $('companionError').textContent=text
  $('companionError').scrollIntoView({block:'nearest'})
 }
 function switchTo(id){
  try{
   if(!validKey(id)||!localStorage.getItem(id))return error('找不到這份存檔，請重新開啟角色清單。')
   save()
   localStorage.setItem(active,id)
   sessionStorage.setItem(active,id)
   location.reload()
  }catch{error('無法儲存目前的進度，請檢查瀏覽器儲存空間。')}
 }
 function editor(id){
  const creating=!id
  root.innerHTML='<div class="roster"><h2>'+(creating?'新增 Thoth':'編輯備註')+'</h2><div id="profileFields"></div><label>私人備註<textarea id="profileNote" rows="4" maxlength="600" placeholder="例如：週末的咖啡店故事，喜歡叫我小雨"></textarea></label><small>只有你看得到，不會提供給聊天模型。</small><p id="companionError" role="alert"></p><div class="profileActions"><button id="listBack">返回</button><button class="primary" id="storeProfile">'+(creating?'建立並切換':'儲存備註')+'</button></div></div>'
  const fields=$('profileFields')
  if(creating){
   fields.innerHTML='<label>名字<input id="newName" maxlength="18" autocomplete="off" placeholder="替這隻 Thoth 取名"></label><div class="lookChoice"><img id="newPortrait" alt=""><label>外貌<select id="newLook"></select></label></div><label>人格<select id="newTrait"></select></label>'
   for(const [field,options] of [['newLook',looks],['newTrait',traits]]){
    options.forEach((text,i)=>$(field).add(new Option(text,i)))
   }
   $('newLook').onchange=()=>$('newPortrait').src=avatar($('newLook').value)
   $('newLook').onchange()
   $('newName').focus()
  }else{
   fields.textContent=JSON.parse(localStorage.getItem(id)).name
   $('profileNote').value=note(id)
   $('profileNote').focus()
  }
  $('listBack').onclick=list
  $('storeProfile').onclick=()=>{
   const memo=$('profileNote').value.trim()
   try{
    if(!creating){localStorage.setItem(noteKey(id),memo);list();return}
    const name=$('newName').value.trim()
    if(!name){$('newName').focus();return error('請先輸入角色名字。')}
    const next=prefix+crypto.randomUUID()
    const data=fresh(name,+$('newLook').value,+$('newTrait').value)
    save()
    localStorage.setItem(noteKey(next),memo)
    try{localStorage.setItem(next,JSON.stringify(data))}
    catch(e){localStorage.removeItem(noteKey(next));throw e}
    $('storeProfile').disabled=true
    switchTo(next)
   }catch{error('儲存失敗，請檢查瀏覽器儲存空間。')}
  }
  modal.scrollTop=0
 }
 function portraitEditor(id,data){
  root.innerHTML='<div class="roster"><h2>更換頭像</h2><strong id="editWho"></strong><div id="cropFace"><img alt="目前頭像"><canvas width="512" height="512" hidden></canvas></div><input type="file" id="chooseFace" accept="image/png,image/jpeg,image/webp"><label>縮放<input type="range" min="1" max="4" step="0.01" value="1" disabled id="faceZoom"></label><small>選擇 JPG、PNG 或 WebP，拖曳圖片調整位置。只儲存在本機，不影響 3D 外貌。</small><p id="companionError" role="alert"></p><div class="profileActions"><button id="listBack">返回</button><button id="defaultFace">還原預設</button><button id="applyFace" class="primary" disabled>套用頭像</button></div></div>'
  $('editWho').textContent=data.name
  const file=$('chooseFace'),zoom=$('faceZoom'),apply=$('applyFace')
  const canvas=root.querySelector('canvas'),img=root.querySelector('img')
  img.src=customPortrait(id)||avatar(data.look)
  const ctx=canvas.getContext('2d')
  let source,dx=0,dy=0,drag,version=0
  function draw(){
   if(!source)return
   const scale=512*Number(zoom.value)/Math.min(source.naturalWidth,source.naturalHeight)
   const w=source.naturalWidth*scale,h=source.naturalHeight*scale
   dx=Math.max((512-w)/2,Math.min((w-512)/2,dx))
   dy=Math.max((512-h)/2,Math.min((h-512)/2,dy))
   ctx.clearRect(0,0,512,512)
   ctx.drawImage(source,(512-w)/2+dx,(512-h)/2+dy,w,h)
  }
  file.onchange=async()=>{
   const f=file.files[0]
   if(!f)return
   const n=++version
   apply.disabled=zoom.disabled=true
   img.hidden=false;canvas.hidden=true
   const url=URL.createObjectURL(f)
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error()
    const loaded=new Image();loaded.src=url;await loaded.decode()
    if(n!==version||!canvas.isConnected)return
    source=loaded;dx=dy=0;zoom.value=1;draw()
    img.hidden=true;canvas.hidden=false
    apply.disabled=zoom.disabled=false;$('companionError').textContent=''
   }catch{if(n===version&&canvas.isConnected)error('無法讀取圖片，請選擇 JPG、PNG 或 WebP。')}
   finally{URL.revokeObjectURL(url)}
  }
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,dx,dy}
  }
  canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return
   const ratio=512/canvas.getBoundingClientRect().width
   dx=drag.dx+(e.clientX-drag.x)*ratio;dy=drag.dy+(e.clientY-drag.y)*ratio;draw()
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null
  zoom.oninput=draw
  function storeFace(value){
   try{
    if(value)localStorage.setItem(portraitKey(id),value)
    else localStorage.removeItem(portraitKey(id))
   }catch{return error('瀏覽器空間不足，原頭像已保留。')}
   if(id===key)showName()
   list()
  }
  apply.onclick=()=>storeFace(canvas.toDataURL('image/webp',.88))
  $('defaultFace').onclick=()=>storeFace(null)
  $('listBack').onclick=list
  modal.scrollTop=0
 }
 function list(){
  root.innerHTML='<div class="roster"><h2>我的 Thoth</h2><small>進度會自動儲存在這個瀏覽器。換裝置前可逐一備份。切換後會重新進入公寓。</small><p id="companionError" role="alert"></p><button class="primary" id="newCompanion">＋ 新增 Thoth</button><div id="companions"></div></div>'
  $('newCompanion').onclick=()=>editor(null)
  $('newCompanion').insertAdjacentHTML('afterend','<button id="loadBackup">匯入 JSON 存檔</button><input hidden type="file" id="backupFile" accept=".json,application/json"><small>每份備份含一位角色的對話、備註、頭像和生活進度，請妥善保管。匯入會新增角色。</small>')
  const input=$('backupFile')
  $('loadBackup').onclick=()=>input.click()
  input.onchange=async()=>{
   const file=input.files[0];input.value=''
   if(!file)return
   $('loadBackup').disabled=true
   try{
    const data=await readBackup(file)
    if(!input.isConnected||!modal.open)return
    const s=data.state
    root.innerHTML='<div class="roster"><h2>確認匯入</h2><img width="84" alt="角色頭像"><p id="importPreview"></p><small>另存為新角色，原角色和進度不會被取代。</small><p role="alert" id="companionError"></p><button id="listBack">取消</button> <button class="primary" id="restoreBackup">匯入為新角色</button></div>'
    root.querySelector('img').src=data.portrait||avatar(s.look)
    $('importPreview').textContent=s.name+' · '+traits[s.trait]+' · 第 '+(Math.floor((s.minutes??180)/1440)+1)+' 天 · '+s.log.length+' 則對話 · '+data.trips.length+' 次拜訪'
    $('listBack').onclick=list
    $('restoreBackup').onclick=()=>{
     try{
      const id=restore(data);list()
      const added=Array.from(root.querySelectorAll('.companionCard')).find(c=>c.dataset.saveId===id)
      if(added){$('companions').prepend(added);added.querySelector('strong').prepend('已匯入 · ')}
     }catch(e){error(e.message)}
    }
    modal.scrollTop=0
   }catch(e){if(input.isConnected)error(e.message)}
   finally{if(input.isConnected)$('loadBackup').disabled=false}
  }
  const ids=[key,...Object.keys(localStorage).filter(id=>id!==key&&validKey(id)).sort()]
  for(const id of ids){
   let data
   try{data=id===key?state:JSON.parse(localStorage.getItem(id))}catch{error('有一份存檔無法讀取，已保留原始資料。');continue}
   if(!data)continue
   const card=document.createElement('div')
   card.className='companionCard'+(id===key?' current':'')
   card.innerHTML='<img alt=""><div><strong></strong><small></small></div><div class="memo"></div><div class="profileActions"><button class="editFace">換頭像</button><button class="editMemo">編輯備註</button><button class="switchTo">切換</button></div>'
   card.querySelector('img').src=customPortrait(id)||avatar(data.look)
   card.querySelector('.editFace').onclick=()=>portraitEditor(id,data)
   card.querySelector('strong').textContent=data.name
   card.querySelector('small').textContent=looks[data.look]+' · '+traits[data.trait]+' · 第 '+(Math.floor((data.minutes??180)/1440)+1)+' 天'
   card.querySelector('.memo').textContent=note(id)||'尚未填寫備註'
   const code=document.createElement('small')
   code.textContent='角色 ID · '+id;code.style.overflowWrap='anywhere';code.style.gridColumn='1/-1'
   card.querySelector('.memo').before(code)
   card.querySelector('.editMemo').onclick=()=>editor(id)
   card.dataset.saveId=id
   const backup=document.createElement('button')
   backup.className='backup';backup.textContent='匯出存檔'
   backup.onclick=()=>{
    try{download(id,id===key?state:JSON.parse(localStorage.getItem(id)),note(id),customPortrait(id))}
    catch{error('無法匯出，請確認存檔完整且小於 12 MB。')}
   }
   card.querySelector('.profileActions').prepend(backup)
   const btn=card.querySelector('.switchTo')
   if(id===key){btn.disabled=true;btn.textContent='使用中'}
   else btn.onclick=()=>switchTo(id)
   $('companions').append(card)
  }
  modal.scrollTop=0
 }
 function open(){
  list()
  modal.showModal()
 }
 $('manageCompanions').onclick=open
 $('avatarButton').onclick=open
}
