import * as T from './three.js'
// Fixed seed keeps grain and the skyline identical on each visit.
let seed=317
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function paint(w,h,draw,relief=0,lit=false){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 draw(c)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 if(lit)return new T.MeshBasicMaterial({map})
 return new T.MeshStandardMaterial({map,roughness:.82,...(relief?{bumpMap:map,bumpScale:relief}:{})})
}
function grain(c,w,h,n){
 for(let i=0;i<n;i++){
 c.fillStyle=rand()<.5?'#41203b1a':'#fff9dd30'
 c.fillRect(rand()*w,rand()*h,2,1)
 }
}
function boards(c,w,h,count){
 c.fillStyle='#885d49';c.fillRect(0,0,w,h)
 const dy=h/count
 for(let j=0;j<count;j++){
 for(let x=-Math.round(rand()*w*.29);x<w;){
 const size=Math.round(w*(.19+rand()*.18)),y=j*dy
 c.save();c.beginPath();c.rect(x,y,size-1.6,dy-1.7);c.clip()
 c.fillStyle='hsl('+(25+rand()*7)+' 49% '+(65+rand()*12)+'%)';c.fillRect(x,y,size,dy)
 for(let k=0;k<26;k++){
 c.strokeStyle=k%3?'#94492c21':'#fffbd357';c.lineWidth=rand()*2
 const v=y+rand()*dy
 c.beginPath();c.moveTo(x,v);c.bezierCurveTo(x+size*.45,v+rand()*9,x+size*.65,v-rand()*12,x+size,v);c.stroke()
 }
 c.restore();x+=size
 }
 }
 grain(c,w,h,45000)
}
export const floor=paint(1536,1152,c=>boards(c,1536,1152,23),.012)
export const oak=paint(512,256,c=>boards(c,512,256,4),.008)
export function linen(color,pattern){
 return paint(512,512,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,512)
 if(pattern==='quilt'){
 for(let j=0;j<8;j++)for(let i=0;i<9;i++){
 c.save();c.translate(i*64+(j%2)*32,j*64);c.rotate(i+j)
 for(let k=0;k<5;k++){c.rotate(1.257);c.fillStyle='#fff4e7bb';c.beginPath();c.ellipse(0,9,4,8,0,0,7);c.fill()}
 c.restore()
 }
 }else if(pattern==='rug'){
 for(const [r,col,l] of [[245,'#fff4da',9],[231,'#fff4da',3],[217,'#e5a789',9],[174,'#fcf2d7',3]]){
 c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(256,256,r,0,7);c.stroke()
 }
 c.translate(256,256)
 for(let i=0;i<36;i++){
 c.rotate(Math.PI/18);c.fillStyle=i%2?'#e7a381':'#fff7dc';c.beginPath();c.ellipse(0,194,6,11,.5,0,7);c.fill()
 }
 c.resetTransform()
 }else if(pattern){
 c.fillStyle='#fff4e5a0';for(let i=0;i<512;i+=48)c.fillRect(i,0,12,512)
 }
 for(let i=0;i<512;i+=4){
 c.fillStyle='#fff7df22';c.fillRect(i,0,1,512);c.fillStyle='#59333c17';c.fillRect(0,i,512,1)
 }
 grain(c,512,512,23000)
 },.018)
}
export const tiles=paint(512,512,c=>{
 c.fillStyle='#fff9eb';c.fillRect(0,0,512,512)
 for(let i=0;i<8;i++)for(let j=0;j<10;j++){
 c.fillStyle=(i+j)%2?'#85bdb6':'#c8e2db';c.fillRect(i*64,j*51.2,61,48)
 }
},.014)
const panorama=paint(2048,300,c=>{
 const g=c.createLinearGradient(0,0,0,300)
 g.addColorStop(0,'#77bde2');g.addColorStop(.62,'#ffdebc');g.addColorStop(1,'#f4a783')
 c.fillStyle=g;c.fillRect(0,0,2048,300)
 c.fillStyle='#fff5ce';c.beginPath();c.arc(1030,76,43,0,7);c.fill()
 for(const color of ['#a09fc2','#506f98']){
 for(let i=0;i<2048;i+=36){
 const y=(color==='#506f98'?160:90)+rand()*110
 c.fillStyle=color;c.fillRect(i,y,34,300);c.fillRect(i+16,y-26,3,27)
 c.fillStyle='#ffedb1';for(let j=y+9;j<300;j+=15)if(rand()>.3)c.fillRect(i+6,j,18,4)
 }
 }
},0,true)
export const windows=Array.from({length:5},(_,i)=>{
 const map=panorama.map.clone()
 map.repeat.x=.19;map.offset.x=i*.2;map.needsUpdate=true
 return new T.MeshBasicMaterial({map})
})
export const screen=paint(384,216,c=>{
 c.fillStyle='#224552';c.fillRect(0,0,384,216)
 c.fillStyle='#ffbc87';c.beginPath();c.arc(260,90,55,0,7);c.fill()
 for(let i=0;i<3;i++){
 c.fillStyle=['#90cfc4','#56999f','#356776'][i]
 c.beginPath();c.moveTo(0,216)
 for(let x=0;x<=384;x++)c.lineTo(x,120+i*29+24*Math.sin(x*.016+i*2))
 c.lineTo(384,216);c.fill()
 }
},0,true)
export const shade=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,'#271324a0');g.addColorStop(.64,'#30142555');g.addColorStop(1,'#30142500')
 c.fillStyle=g;c.fillRect(0,0,128,128)
},0,true)
shade.transparent=true;shade.depthWrite=false

