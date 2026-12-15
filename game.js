import {key,state as s,setupCompanions,customPortrait} from './companions.js'
import {setupFeed} from './world-feed.js'
import {setupStats,chatDesire} from './stats.js'
import {showHistory,appendMessage} from './chat.js'
import {readTime,gameClock} from './time.js'
import {life,showPlan} from './life.js'
import {comeCloser,chatGesture,cuddling,anyInBed,refreshLook,together,autoCook,setupPlants,foodBusy,configureKitchen,sleeping,setTime,currentLine,load,controls,walk,stop,turn} from './world.js'
const $=id=>document.getElementById(id)
const looks='貴族公子 知性菁英 魅力偶像 成熟守護者 孤傲之狼 中性妖豔 元氣犬系 腹黑年下'.split(' ')
const traits='傲嬌 陽光 腹黑 病嬌 忠犬 冰山 慵懶 霸道'.split(' ')

const drawStats=setupStats(s)
s.food??={coffee:false,meal:false}
s.watered??={}
s.garden??={stock:0,planted:null}
const save=()=>{drawStats();localStorage.setItem(key,JSON.stringify(s))}
const worldMessage=setupFeed(s,save)
configureKitchen(s,text=>worldMessage(text),save)
setupPlants(s.watered,()=>readTime(s.minutes).day,s.garden,()=>readTime(s.minutes).next,worldMessage)
const pic=i=>'Thoth0'+(+i+1)+'.png'
const avatar=i=>Number(i)===0?'avatar-p.png':pic(i)
const portrait=()=>customPortrait(key)||avatar(s.look)
const name=()=>s.name
function showName(){
 document.getElementById('partnerPic').src=portrait()
 $('rename').textContent=s.name==='Thoth'?'Thoth':s.name
 $('talk').textContent='和'+s.name+'聊天'
 $('talk').title=$('talk').textContent
}
showName()
let out=false,cafe=false,busy=false,recent='',last=Date.now()
const place=()=>cuddling()?'臥室 · 親密依偎':cafe?'漂浮貓咪咖啡廳':out?'伊甸城・星光大道':'私人頂層公寓'
function note(text,role='system',speaker,mood){
 if(role==='system')return worldMessage(text,place())
 const entry={text,role,place:place(),at:readTime(s.minutes).label}
 if(role==='assistant'){entry.speaker=s.name;entry.photo=avatar(s.look)}
 if(speaker&&speaker!==s.name){entry.speaker=speaker;entry.supporting=true}
 if(mood)entry.mood=mood
 s.log.push(entry);appendMessage(entry)
 save()
}
function displayDesire(){
 $('chatDesire').textContent='♡ 情慾值 '+Math.round(s.stats.desire)
}
function status(){
 displayDesire()
 const l=life(s,out)
 $('today').textContent=l.weather+' · '+l.clothes+' ›'
 drawStats();$('charge').textContent='⚡ '+s.energy+'%'+(out?'':sleeping()?' 睡眠快充':' 充電中')}
function map(city,fromCafe=false){
 stop();out=city;cafe=false;last=Date.now()
 load(out,[0xd99e53,0x27324a,0xad6f53,0x653a31,0x343444,0xaaa2c9,0xca8a47,0x805038][s.look],()=>chat(false),fromCafe,s.trait,s.active)
 $('place').textContent=place();$('go').textContent=out?'去咖啡廳':'出門散步'
 $('home').hidden=!out
 $('tip').textContent=out?'WASD／方向鍵移動 · 左側是家，右側是咖啡廳':'WASD／方向鍵移動 · 拖曳轉視角 · 點椅子坐下'
 status()
}
function travel(action){
 if(!out&&foodBusy()){document.getElementById('tip').textContent='餐點還在準備或享用中，稍等一下。';return}
 const [x,z]={home:[-5,-1.5],exit:[5.5,4.5],cafe:[5,-1.5]}[action]
 $('tip').textContent='一起走過去 …'
 walk(x,z,()=>{if(action==='cafe')chat(true);else {map(action==='exit');note(out?'一起從公寓出門。':'兩人回到公寓。')}})
}
controls(travel)
$('go').before(Object.assign(document.createElement('button'),{id:'home',textContent:'回家',onclick:()=>travel('home')}))
$('turn').onclick=turn;$('go').onclick=()=>travel(out?'cafe':'exit')
$('talk').onclick=()=>chat(false)
const daily=[
 ['窗邊的薄荷長出新葉了。要不要幫它取個名字？','我把沙發靠窗的位置留給你了。','剛烤好的麵包有點燙，先坐下來陪我一會兒？'],
 ['剛才噴泉的水霧裡有道彩虹。你看見了嗎？','要走慢一點嗎？今天沒有非去不可的地方。','你聽，列車開過去的聲音跟海浪有點像。'],
 ['窗邊那隻貓剛才一直盯著我們。你想坐牠旁邊嗎？','菜單上有一杯叫雲朵的拿鐵。要一起試試嗎？','今天的甜點是檸檬塔。我去拿兩支叉子？']
]
function pick(){
 const pool=daily[cafe?2:out?1:0].filter(t=>t!==recent)
 return recent=pool[Math.floor(Math.random()*pool.length)]
}
function offersCompany(text){
 return text.split(/[，。！？!?；\n]/).some(part=>
  !/(不用|不要|不想|不會|不能|沒辦法|無法|不必|別|晚點|下次|如果|假如|明天|等我|不陪|不需要)/.test(part)&&
  /陪(?:我|你|妳)?(?:一下|一會|一陣|一點|陪|著)|(?:我|讓我|想|來|過去|在這裡)陪[你妳]|[走跑]到[你妳]身(?:邊|旁)|我(?:現在|這就|馬上)?過去找[你妳]/.test(part))
}
function say(t){$('line').textContent='';note(t,'assistant');if(!out&&offersCompany(t)&&comeCloser())gestureStatus('正在走過來…')}
document.addEventListener('companion-near',()=>gestureStatus('♡ 陪在你身邊'))
let recentGesture='',gestureTimer
function gestureStatus(text){
 clearTimeout(gestureTimer)
 $('gestureStatus').textContent=text
 gestureTimer=setTimeout(()=>$('gestureStatus').textContent='',4000)
}
for(const button of $('chatGestures').querySelectorAll('button')){
 button.onclick=()=>{
  if(busy)return
  const mode=button.dataset.gesture
  gestureStatus('正在靠近…')
  const error=chatGesture(mode,text=>{
   displayDesire()
   recentGesture=text
   gestureStatus(mode==='hug'?'♡ 抱了抱你':'♡ 輕輕親了你')
  })
  if(error)gestureStatus(error)
 }
}
function chat(inCafe,quiet=false){
 gestureStatus('')
 const eventLines=!out&&currentLine()
 const greeting=eventLines?.[1];if(!quiet&&!anyInBed())stop();cafe=inCafe
 $('scene').hidden=false;$('scene').classList.toggle('cafe',cafe)
 displayDesire()
$('location').textContent=place();$('speaker').textContent=name()+'　·　'+traits[s.trait]
 const cuddle=cuddling()
 $('portrait').src=portrait();$('back').textContent=cafe?'走出咖啡廳':'回到地圖'
 $('choices').replaceChildren()
 const options=cuddle?[['抱緊我一點','好，這樣暖一點了嗎？'],['陪我說說話','你想先聽窗外那隻橘貓的故事，還是我今天的糗事？'],['現在在想什麼？','在想怎麼把這一刻留久一點。']]:[['靠近他','他挪近了些，把手心朝上攤開，等你把手放上去。'],['安靜坐一會','「好。」他陪你聽了一會兒遠處的風聲。'],['換個話題',null]]
 const localChoice=!quiet&&!cuddle&&eventLines?.length===4?eventLines.slice(2):null
 if(localChoice)options.unshift(localChoice)
 for(const [label,reply] of options){
 const b=document.createElement('button');b.textContent=label
 b.onclick=()=>{
  if(busy)return
  $('choices').querySelector('[data-daily]')?.remove()
  chatDesire(s,label);displayDesire();note(label,'user');say(reply||pick())
 }
 if(localChoice&&label===localChoice[0])b.dataset.daily='true'
 $('choices').append(b)
 }
 showHistory(s.log,s.summary)
 if(cuddle)say('被子分你一半。今天過得好嗎？')
 else say(greeting||pick())
}
$('clearChat').onclick=()=>$('clearConfirm').showModal()
$('clearCancel').onclick=()=>$('clearConfirm').close()
$('confirmDelete').onclick=()=>{s.log=[];save();showHistory(s.log);$('clearConfirm').close()}
$('back').onclick=()=>{
 if(busy)return
 $('scene').hidden=true;last=Date.now()
 if(cafe){cafe=false;note('離開咖啡廳，回到街上。')}
 $('tip').textContent=out?'點小屋回家，或繼續散步':'點地板移動 · 拖曳轉視角'
}
const modal=$('modal'),content=$('content')
setupCompanions({save,avatar,traits,looks,showName})
$('rename').onclick=()=>{
 content.innerHTML=`<h2>替他取名</h2>
 <label>他的名字<input id="hisName" maxlength="18" autocomplete="off" placeholder="輸入伴侶名字"></label>
 <p>他會用這個名字和你聊天。</p>
 <button id="saveName">儲存名字</button>`
 const field=$('hisName')
 field.value=s.name==='Thoth'?'':s.name
 const ideas=document.createElement('div')
 ideas.className='nameIdeas'
 for(const value of ['顧時安','陸景澄','季言川','沈知珩','黎予白','裴星野']){
  const b=document.createElement('button')
  b.textContent=value
  b.onclick=()=>{field.value=value;field.oninput();field.focus()}
  ideas.append(b)
 }
 field.parentElement.after(ideas)
 field.oninput=()=>$('saveName').disabled=!field.value.trim()
 field.oninput()
 $('saveName').onclick=()=>{
  if(!field.value.trim())return
  s.name=field.value.trim();save();showName();modal.close()
 }
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('saveName').click()}
 modal.showModal();field.focus();field.select()
}
$('close').onclick=()=>modal.close()
function plan(){
 showPlan(content,s,out,value=>{s.outfit=value;refreshLook();status();save()})
}
$('today').onclick=()=>{
 content.innerHTML='<h2>今日計畫</h2>'
 plan();modal.showModal();modal.scrollTop=0
}
$('book').onclick=()=>{
 content.innerHTML='<h2>回憶手帳</h2>'
 plan()
 if(!s.log.length)content.append('和他說說話，留下第一段回憶。')
 for(const l of [...s.log].reverse()){
 const p=document.createElement('p')
 p.textContent=l.at+' · '+l.place+'\n'+(l.role==='user'?'我：':l.role==='assistant'?(l.speaker||s.name)+'：':'')+l.text
 content.append(p)
 }
 modal.showModal();modal.scrollTop=0
}
const functionsMenu=$('functions')
document.addEventListener('click',event=>{
 if(!functionsMenu.querySelector('summary').contains(event.target))functionsMenu.open=false
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&functionsMenu.open){
  functionsMenu.open=false
  functionsMenu.querySelector('summary').focus()
 }
})
$('settings').onclick=()=>{
 content.innerHTML='<h2>訂製伴侶</h2><img id="preview"><label>伴侶名字<input id="nickname" maxlength="18"></label>'
 $('nickname').value=s.name
 for(const [field,title,list] of [['look','外貌',looks],['trait','人格',traits]]){
 const label=document.createElement('label');label.textContent=title
 const sel=document.createElement('select');sel.id=field
 list.forEach((t,i)=>sel.add(new Option(t,i)));sel.value=s[field];label.append(sel);content.append(label)
 }
 content.insertAdjacentHTML('beforeend','<p><input type="checkbox" id="active"> 主動搭話</p><small>進度只存在這個瀏覽器，清除網站資料會移除存檔。</small><button id="save">儲存設定</button>')
 $('active').checked=s.active
 $('look').onchange=()=>$('preview').src=pic($('look').value)
 $('look').onchange()
 $('save').onclick=()=>{
 Object.assign(s,{look:+$('look').value,trait:+$('trait').value,name:$('nickname').value.trim()||'Thoth',active:$('active').checked})
 save();showName();modal.close();map(out)
 }
 modal.showModal()
}
const togetherButton=document.createElement('button')
togetherButton.id='together';togetherButton.textContent='♡ 互動'
document.querySelector('#talk').after(togetherButton)
togetherButton.onclick=()=>{
 content.innerHTML='<h2>兩人時光</h2><div id="pairList"><button data-mode="kiss">親親</button><button data-mode="sleep">一起睡</button><button data-mode="cuddle">親密依偎</button></div>'
 for(const b of content.querySelectorAll('[data-mode]')){
  b.disabled=out||foodBusy()||document.querySelector('#go').disabled
  b.onclick=()=>{modal.close();together(b.dataset.mode)}
 }
 if(out||foodBusy()||document.querySelector('#go').disabled)content.insertAdjacentHTML('beforeend','<p>回到公寓、結束目前活動後就能互動。</p>')
 modal.showModal()
}
map(false)
let lastPeriod=readTime(s.minutes??180).phase
gameClock(s,save,()=>out,(phase,paused)=>{setTime(phase,paused);status();if(lastPeriod!==phase&&!paused)autoCook();lastPeriod=phase},sleeping)
document.addEventListener('pointerdown',()=>last=Date.now())
setInterval(()=>{
 if(document.hidden)return
 if(s.paused)return
 if(out&&s.active&&!modal.open&&$('scene').hidden&&Date.now()-last>=55000){
 const t=pick();$('tip').textContent=name()+'：'+t;note(t,'assistant');last=Date.now()
 }
},15000)
