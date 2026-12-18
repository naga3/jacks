import {capturePeak,saveCard} from './score.js?v=auto1'
import {autoStep} from './generate.js?v=auto1'
import {createCourse} from './course.js?v=auto1'
import {light,hash} from './sky.js'
import {c,box,panel,ink,cream,gold,mint,text,pic,logo,spark} from './draw.js'
import {input} from './input.js?v=5'
import {cue,unlock} from './audio.js'

const {instance,module}=await WebAssembly.instantiate(await (await fetch('./jacks.wasm')).arrayBuffer())
const course=createCourse(module)
const g=instance.exports,S=g.stat,A=g.actor
let leaves=[]
function readLeaves(){
 leaves=Array.from({length:S(0)},(_,i)=>[0,1,2,3].map(k=>g.leaf(i,k)))
}
const mobile=matchMedia('(any-pointer:coarse),(max-width:600px)').matches
const track=new Audio('rejected-peta.mp3');track.loop=true;track.volume=.6
let language='ja',muted=false
const tr=(ja,en)=>language==='en'?en:ja
function applyLanguage(){
 document.documentElement.lang=language
 c.canvas.setAttribute('aria-label',tr('自動ジャンプ。左右で移動','Auto jump. Steer left or right.'))
}
function chooseLanguage(lang){
 if(language===lang)return
 language=lang
 applyLanguage();sound('move')
}
applyLanguage()
let base=0n,peak=0n
const playTime=()=>[Math.floor(tick/3600),Math.floor(tick/60)%60].map(v=>String(v).padStart(2,'0')).join(':')
let mode='title',t=0,tick=0,camera=0
let leafPulse=0,particles=[],rings=[],wait=0,notice='',menu=0,steps=0
const pretty=(n,max=10)=>{const s=n.toString();return s.length<=max?s:s.slice(0,2)+'…'+s.slice(-max+4)}
const altitude=(pixels,max=10)=>{
 const h=pixels<0n?0n:pixels
 return pretty(h/24n,max)+'.'+h%24n*10n/24n+'m'
}
let bot=null
function botPlan(){
 bot.keys=course.section(base).keys
 bot.frame=bot.phase=0
 bot.key=2
}
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='KeyB'){
  if(bot){title();return}
  if(mode==='title'){
   unlock();bot={speed:1};begin()
  }
 }
 if(bot&&mode==='play'){
  if(e.code==='KeyV')bot.speed=bot.speed===4?1:4
  if(e.code==='KeyN'){bot.speed=0;bot.single=true}
 }
})
const footLine=S(5),limit=footLine+S(6)
const yPos=h=>footLine+camera-h
const sound=kind=>{if(!muted)cue(kind)}
function music(){
 if(mode==='play'&&!muted)track.play().catch(()=>{})
 else track.pause()
}
function toggle(){muted=!muted;music()}
function pause(){
 if(mode==='play'&&!wait){mode='pause';menu=0;music()}
}
function resume(){mode='play';music()}
function begin(){
 base=peak=0n
 tick=wait=steps=leafPulse=camera=0
 particles=[];rings=[]
 course.begin(g,base);readLeaves()
 if(bot)botPlan()
 resume();sound('move')
}
function title(){
 mode='title';base=0n;bot=null;camera=0;particles=[];rings=[];music()
}
const pauseMenu=['つづける','最初からやり直す','タイトルに戻る']
const resultMenu=['もう一度挑戦','Xでシェア','画像を保存','タイトルに戻る']
function options(){
 if(mode==='result')return tr(resultMenu,['Try again','Share on X','Save image','Back to title'])
 return tr(pauseMenu,['Resume','Restart','Back to title'])
}
const menuTop=()=>mode==='pause'?81:98
function capture(){
 world(true)
 capturePeak(A(0))
}
function finish(){
 mode='result';menu=0;music()
}
function share(){
 const url=new URL('https://twitter.com/intent/tweet')
 // Keep local and preview URLs out of posts.
 if(location.protocol==='https:'&&location.hostname.endsWith('.github.io')){
  url.searchParams.set('url',new URL('./',location.href).href)
 }
 url.searchParams.set('text',[
  '🌱 JACKS',
  tr('一度も落ちずに '+altitude(peak)+' まで登りました！','I climbed '+altitude(peak)+' without falling!'),
  tr('プレイ時間 ','Time ')+playTime(),
  '#JACKS'
 ].join('\n'))
 window.open(url.href,'_blank','noopener,noreferrer')
}
function confirm(){
 if(menu===options().length-1){title();return}
 if(mode==='result'){
  if(menu===1)share()
  else if(menu===2)saveCard(altitude(peak),playTime())
  else begin()
  return
 }
 if(menu===1)begin()
 else resume()
}
function tap(x,y){
 if(mode==='title'){
  if(!mobile&&y<28&&x>274)toggle()
  else if(y>=216&&x>=75&&x<245)chooseLanguage(x<160?'ja':'en')
  else if(y<216)begin()
 }else if(mode==='pause'||mode==='result'){
  const top=menuTop()
  const i=Math.floor((y-top)/29)
  if(x>=40&&x<280&&i>=0&&i<options().length){menu=i;confirm()}
 }
 else if(!mobile&&y<32){if(x>274)toggle();else pause()}
}
const {read,display}=input(unlock,pause,tap,tr)
function burst(x,y,n,col){
 for(let i=0;i<n;i++){
  const a=i*2.399+t, v=.45+(i*7%13)*.1
  particles.push({x,y,dx:Math.cos(a)*v,dy:.6+Math.sin(a)*v,age:0,col})
 }
 rings.push({x,y,col,age:0})
}
function animate(){
 particles=particles.filter(p=>{p.x+=p.dx;p.y+=p.dy;p.dx*=.95;p.dy-=.063;return ++p.age<30})
 rings=rings.filter(p=>++p.age<14)
 if(leafPulse)leafPulse--
}
function update(i){
 t++
 if(i.mute)toggle()
 const ok=i.ok||i.use
 if(mode==='title'){
  if(i.left||i.right)chooseLanguage(i.right?'en':'ja')
  if(ok)begin()
  return
 }
 if(mode==='pause'||mode==='result'){
  if(i.up||i.down||i.left||i.right){const n=options().length;menu=(menu+(i.up||i.left?n-1:1))%n;sound('move')}
  if(ok)confirm()
  else if(i.pause){if(mode==='result')title();else resume()}
  return
 }
 if(i.pause){pause();return}
 if(bot){
  if(!bot.speed&&!bot.single)return
  bot.single=false
  if(++bot.phase<bot.speed)return
  bot.phase=0
  if(bot.frame===bot.keys.length)botPlan()
  bot.key=Number(bot.keys[bot.frame++])
  i={x:(bot.key>>1)-1}
 }

 animate()
 if(wait){
  if(!--wait)finish()
  return
 }
 tick++
 const ev=autoStep(g,i.x),x=A(0),y=A(1)
 camera=S(1)
 if(S(4)>=0)steps+=Math.abs(A(2))
 const h=base*240n+BigInt(y)
 if(!bot&&h>peak){peak=h;capture()}
 if(ev&1){if(A(2)||A(1))sound('jump');burst(x,y-4,5,cream)}
 if(ev&2){leafPulse=12;burst(x,y,6,mint)}
 if(ev&8){
  sound('fall');wait=36
  notice=ev&64?tr('夜にのまれた','Night caught you'):tr('落下！','You fell!')
 }
 if(ev&32){
  // Keep every visible object at the same screen pixel across the seam.
  base++
  camera-=240
  for(const p of [...particles,...rings])p.y-=240
  course.advance(g,base);readLeaves()
  sound(base%10n===0n?'exit':'beacon')
  burst(x,y-240,base%10n===0n?38:20,gold)
 }
}
function orb(x,y,moon){
 if(y>275)return
 y=Math.round(y)
 for(const r of [34,25,18]){
  c.fillStyle=moon?'#b8dbff14':'#fff58529'
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 // Pixel-aligned crescent or full sun.
 for(let j=-13;j<=13;j++){
  const half=Math.round(Math.sqrt(169-j*j))
  const edge=moon&&Math.abs(j+4)<=12?Math.min(half+1,6-Math.round(Math.sqrt(144-(j+4)**2))):half+1
  if(edge>-half)box(x-half,y+j,edge+half,1,moon?'#e1f6ff':cream)
 }
}
function sky(local,origin=base){
 // Period of the palette, star and cloud hash inputs. Even at arbitrary
 // decimal altitudes the pixel calculations stay within safe integer range.
 const period=430n*4294967296n
 const reduced=origin%period
 const height=Number(origin>0n&&reduced===0n?period:reduced)*240+local

 const {colors,sun,moon,night}=light(height)
 const grad=c.createLinearGradient(0,0,0,240)
 colors.forEach((rgb,j)=>grad.addColorStop(j/2,'rgb('+rgb.join(',')+')'))
 box(0,0,320,240,grad)
 const offset=Math.floor(height*.085)
 if(night>0)for(let i=Math.floor(offset/4)-60;i<=Math.floor(offset/4);i++){
  const n=hash(i,291),x=n%320,y=offset-i*4
  if(Math.hypot(x-68,y-moon)<17)continue
  const twinkle=Math.sin(t*.045+(n%31))
  c.globalAlpha=night*(.65+twinkle*.3)
  spark(x,y,twinkle>.65&&n%3===0?1:0,'#ffefc8')
 }
 c.globalAlpha=1
 orb(254,sun,false);orb(68,moon,true)
 const drift=Math.floor(height*.32),row=Math.floor(drift/43)
 for(let i=row-5;i<=row+1;i++){
  const n=hash(i,7987),w=50+15*(n%3)
  const x=((n%423+t*(.026+.009*(n%4)))%423)-95
  const y=drift-i*43+(n>>8&7)
  const distance=(cx,cy)=>Math.hypot(Math.max(0,Math.abs(x+w/2-cx)-w/2),y+w*.2-cy)
  const fade=Math.min(1,.14+Math.min(distance(254,sun),distance(68,moon))/54)
  c.globalAlpha=(.46+.1*(n%4))*(1-.79*night)*fade
  pic('cloud',x,y,n&1,w,w*.4)
 }
 c.globalAlpha=1
 if(origin<4n&&height<500){
  const y=136+Math.floor(height*.23)
  c.globalAlpha=.86;pic('village',0,y);c.globalAlpha=1
  if(y+80<240)box(0,y+80,320,240-y-80,'#94cc5a')
 }
}
function vine(cam){
 for(let y=cam%96-96;y<240;y+=96)pic('vine',132,y)
}
const leafSprites=['leaf','leafMove','leafFall','leafFade']
function platform(x,y,w,cp,kind=0){
 if(y<-25||y>limit)return
 if(y>=240){
  // Show the span of a reachable ledge just below the viewport.
  box(x-w/2,238,w,2,ink)
  box(x-w/2+1,239,w-2,1,cp?gold:mint)
  return
 }
 const r=x>160
 c.strokeStyle='#236746';c.lineWidth=6;c.beginPath();c.moveTo(160,y+37);c.quadraticCurveTo(159,y+16,x,y+5);c.stroke()
 c.strokeStyle='#7ebc42';c.lineWidth=2;c.stroke()
 pic(leafSprites[kind],x-w/2,y-2,r,w,16)
 if(cp){
  const pole=x+(r?1:-1)*(w/2-9)
  box(pole-1,y-26,3,26,ink);box(pole,y-25,1,25,'#fff9ae')
  for(let j=0;j<7;j++)box(pole+1,y-25+j,15-Math.abs(4-j)*2,1,j<6?'#ff5545':'#bd2937')
  spark(pole,y-26,2,gold)
 }
}
function body(x,y,vx,vy,face){
 const pose=vy>0?'jump':vy<0?'fall':vx?('run'+(1+(Math.floor(steps/155)&1))):'idle'
 pic(pose,x-12,y-24,face<0)
}
function special(i,y,w,kind){
 if(y < -25 || y > limit)return
 const x=g.leaf(i,0),phase=g.leaf(i,4),age=g.leaf(i,5),solid=g.leaf(i,6)
 if(solid){
  if(kind===3&&phase>=60)c.globalAlpha=[.86,.74,.60,.46][Math.floor((phase-60)/5)]
  platform(x,y,w,false,kind)
  c.globalAlpha=1
 }
 if(y>=240)return
 if(kind===2&&solid&&age>=0){
  // Shed more fragments as the leaf gets closer to breaking.
  for(let j=0;j<6;j++){
   const f=age-[0,11,21,29,35,40][j]
   if(f<0||f>=17)continue
   const u=x+Math.round((j%2?1:-1)*(w*(.36-.05*j)+3*Math.sin(f*.4)))
   const v=y+6+Math.floor(f*f/14)
   box(u,v,4,2,'#b9582e');box(u+1,v-1,2,2,'#f7b93a')
  }
 }
 if(kind===3){
  // A few motes mark the empty space, without drawing a landing edge.
  for(let j=0;j<(solid?2:4);j++){
   const f=(phase+17*j)%40
   const u=x+Math.round(w*[.35,-.31,.12,-.1][j])
   const v=y-1-Math.floor(f/6)+(solid?0:[5,2,0,8][j])
   const r=f<5?2:f<17?1:0
   spark(u,v,r+1,'#7a48b0');spark(u,v,r,cream)
  }
 }
}
// The bright edge is the exact collision height. Stars trail below it.
function night(){
 const y=yPos(S(7))
 if(!S(8)||y>250)return
 for(let j=3;j>0;j--)box(0,y-3*j,320,3,'#6436ad'+['','87','51','24'][j])
 box(0,y,320,240,'#151432ed')
 box(0,y,320,1,'#ffd5fe')
 box(0,y+1,320,2,'#884ae6')
 for(let j=0;j<32;j++){
  const x=(hash(j,56)%320+Math.floor(tick/2))%320
  const h=2+Math.floor(2*Math.cos(tick*.11+j))
  box(x,y+3,5+j%8,h,'#5d3bba')
  if(j%4===0)spark(x,y,1,'#fff4cc')
 }
 for(let j=0;j<62;j++){
  const x=hash(j,994)%320,dy=(j*13+Math.floor(tick/3))%75
  spark(x,y+dy+3,j%7?0:1,j%3?'#8169d4':'#ffcdff')
 }
}
function world(clean=false){
 sky(camera);vine(camera+Number(base%2n)*240)
 for(const [i,[x,h,w,kind]] of leaves.entries()){
  const screenY=yPos(h)
  if(kind){special(i,screenY,w,kind);continue}
  const pulse=screenY<236&&S(4)>=0&&h===A(1)?Math.round(2*Math.sin(leafPulse*.52)):0
  platform(x,screenY+pulse,w,h%240===0)
 }
 night()
 const px=A(0),py=yPos(A(1))
 if(!wait&&mode!=='result')body(px,py,A(2),A(3),A(4))
 for(const p of rings){
  c.strokeStyle=p.col;c.lineWidth=1;c.globalAlpha=1-p.age/14
  c.beginPath();c.ellipse(p.x,yPos(p.y),3+p.age*1.6,1+p.age*.4,0,0,7);c.stroke()
 }
 for(const p of particles){
  c.globalAlpha=Math.min(1,(30-p.age)/18)
  spark(p.x,yPos(p.y),p.age<7?1:0,p.col)
 }
 c.globalAlpha=1
 if(clean||mode==='pause'||mode==='result')return

 panel(4,5,106,22);text(mobile?57:8,8,(mobile?'':'Ⅱ ')+altitude(base*240n+BigInt(A(1)),6),cream,mobile)
 if(bot){
  panel(114,5,176,22)
  text(118,8,'BOT '+(bot.speed===1?'1x ':bot.speed?'1/4':'  |')+' '+String(bot.frame).padStart(3)+'/'+bot.keys.length+'F',mint)
  text(268,8,['←','-','→'][bot.key>>1],gold)
  if(!S(9)){panel(24,217,272,21);text(160,219,tr('V 速度   N コマ送り   B 終了','V Speed   N Step   B Exit'),cream,true)}
 }
 if(!mobile){
  panel(287,5,28,22)
  text(293,8,muted?'×':'♪')
 }
 let hint=wait?notice:''
 if(!wait&&base===0n&&S(2)===0){
  hint=mobile?tr('画面の左右を押して移動','Hold left or right to move'):tr('← → で移動','← →  Move')
 }
 if(!bot&&hint){
  const top=py>=212?32:214;panel(8,top,304,23,'#102339eb');text(160,top+3,hint,wait?gold:cream,true)
 }
}
function drawMenu(items,top){
 items.forEach((msg,j)=>{
  panel(40,top+j*29,240,25,j===menu?mint:'#28445d')
  text(160,top+4+j*29,msg,j===menu?ink:cream,true)
 })
}
function result(){
 panel(20,9,280,222,'#13273bf7')
 text(160,13,'G A M E   O V E R',cream,true)
 box(44,32,232,1,'#43617b')
 c.save();c.scale(2,2);text(80,20,altitude(peak),gold,true);c.restore()
 text(160,76,'PLAY TIME  '+playTime(),cream,true)
 drawMenu(options(),menuTop())
 text(160,213,mobile?tr('タップで選択','Tap to select'):tr('↑↓ 選択    Z 決定','↑↓ Select    Z Confirm'),cream,true)
}
function draw(){
 if(mobile)display(mode,muted)
 if(mode==='title'){
  sky(0);vine(0)
  platform(160,181,122,false)
  const phase=t%130, bob=Math.max(0,phase*(44-phase)/32)
  body(160,181-Math.round(bob),0,bob>0?22-phase:0,1)
  logo(t)
  panel(75,190,170,25,gold)
  text(160,194,mobile?tr('タップで開始','Tap to start'):tr('Z で開始','Z  Start'),ink,true)
  for(const [i,name] of ['日本語','English'].entries()){
   const selected=(language==='en')===Boolean(i)
   panel(75+i*86,217,84,22,selected?mint:ink)
   text(117+i*86,220,name,selected?ink:cream,true)
  }
  if(!mobile){panel(285,5,29,23);text(291,8,muted?'×':'♪')}
  return
 }
 world()
 if(mode==='result'){result();return}
 if(mode==='pause'){
  panel(23,15,274,195,'#13273bf7')
  text(160,28,tr('休憩','Paused'),gold,true)
  text(160,52,tr('最高地点 ','Peak ')+altitude(peak),mint,true)
  drawMenu(options(),menuTop())
  text(160,182,'PLAY TIME  '+playTime(),cream,true)
 }
}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(100,now-last);last=now
 while(acc>=1000/60){update(read());acc-=1000/60}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
