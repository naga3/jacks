import {capturePeak,saveCard} from './score.js'
import {createCourse} from './course.js'
import {light,hash} from './sky.js'
import {c,box,panel,ink,cream,gold,mint,text,label,pic,logo,spark} from './draw.js'
import {input} from './input.js'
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
const store='jacks-1'
const emptyRecord=()=>({base:'0',best:'0',score:'0',mute:false})
let record=emptyRecord()
try{Object.assign(record,JSON.parse(localStorage.getItem(store)))}catch{}
function save(){try{localStorage.setItem(store,JSON.stringify(record))}catch{}}
let best=BigInt(record.best)
// Older saves shared the highest flag with score attack. A practice flag
// cannot be higher than the height reached in practice.
if(BigInt(record.base)*240n>best&&BigInt(record.score)>best)record.base=String(best/240n)
const highestFlag=()=>BigInt(record.base)
const cappedFlag=n=>n>highestFlag()?highestFlag():n
let base=highestFlag()
let attack=false,peak=0n,newRecord=false
const playTime=()=>[Math.floor(tick/3600),Math.floor(tick/60)%60].map(v=>String(v).padStart(2,'0')).join(':')
let mode='title',start=base,t=0,tick=0,camera=0,showControls=false
let leafPulse=0,particles=[],rings=[],wait=0,notice='',menu=0,steps=0
const pretty=(n,max=10)=>{const s=n.toString();return s.length<=max?s:s.slice(0,2)+'…'+s.slice(-max+4)}
const altitude=(pixels,max=10)=>{
 const h=pixels<0n?0n:pixels
 return pretty(h/24n,max)+'.'+h%24n*10n/24n+'m'
}
const flag=()=>pretty(base*10n)+'m'
let bot=null
function botPlan(){
 bot.keys=course.section(base).keys
 bot.frame=bot.phase=0
 bot.key=2
}
let heightFocused=false,heightDir=0,repeatAt=0
function selectHeight(dir,pressed){
 if(!dir){heightDir=0;return}
 const first=pressed||dir!==heightDir
 if(!first&&t<repeatAt)return
 heightDir=dir
 repeatAt=t+(first?24:6)
 // Keep the saved 10m flag until the first step to a neighbouring 100m mark.
 if(dir<0?base===0n:base>=highestFlag())return
 base=dir>0?cappedFlag((base/10n+1n)*10n):(base-1n)/10n*10n
 sound('move')
}
function jumpTo(){
 if(!highestFlag())return
 const str=prompt('出発する高さ（0〜'+highestFlag()*10n+'m）。10m単位で切り下げます',String(base*10n))
 if(str!==null&&/^\d+$/.test(str.trim()))base=cappedFlag(BigInt(str.trim())/10n)
}
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(mode==='title'&&e.code==='KeyR'){openErase();return}
 if(e.code==='KeyB'){
  if(bot){title();return}
  if(mode==='title'&&!attack){
   unlock();bot={speed:1};begin()
  }
 }
 if(bot&&mode==='play'){
  if(e.code==='KeyV')bot.speed=bot.speed===4?1:4
  if(e.code==='KeyN'){bot.speed=0;bot.single=true}
 }
 if(mode==='title'&&!attack&&e.code==='KeyG')jumpTo()
})
const footLine=S(5),limit=footLine+S(6)
const yPos=h=>footLine+camera-h
const sound=kind=>{if(!record.mute)cue(kind)}
function music(){
 if(mode==='play'&&!record.mute)track.play().catch(()=>{})
 else track.pause()
}
function toggle(){record.mute=!record.mute;music();save()}
function pause(){
 if(mode==='play'&&!wait){mode='pause';menu=0;save();music()}
}
function resume(){mode='play';music()}
function reset(){
 g.reset()
 if(bot)botPlan()
 camera=S(1);particles=[];rings=[];wait=steps=0
}
function begin(){
 heightDir=0
 if(attack)base=0n
 peak=0n;newRecord=false
 start=base;showControls=base===0n;tick=0;course.begin(g,base);readLeaves()
 reset();resume();sound('move')
 if(attack)capture()
}
function title(){
 heightFocused=false
 attack=false;mode='title';base=bot?start:highestFlag();bot=null;camera=0;particles=[];rings=[];music()
}
const eraseMenu=['キャンセル','初期化する']
let eraseFailed=false
function openErase(){
 mode='erase';menu=0;eraseFailed=false
}
function closeErase(){
 if(menu===1){
  const fresh={...emptyRecord(),mute:record.mute}
  try{localStorage.setItem(store,JSON.stringify(fresh))}
  catch{eraseFailed=true;menu=0;return}
  record=fresh
  best=base=start=peak=0n
  heightFocused=attack=newRecord=false
 }
 mode='title';heightDir=0
}
const practiceMenu=['つづける','タイトルに戻る']
const attackMenu=['つづける','0mからやり直す','タイトルに戻る']
const resultMenu=['もう一度挑戦','Xでシェア','画像を保存','タイトルに戻る']
const options=()=>mode==='result'?resultMenu:attack?attackMenu:practiceMenu
const pauseTop=()=>attack?15:51
const pauseMenuTop=()=>pauseTop()+66
function capture(){
 world(true)
 capturePeak(A(0))
}
function finish(){
 mode='result';menu=0;music()
 // Only flag an improvement when the displayed tenth of a metre changes.
 newRecord=peak*10n/24n>BigInt(record.score)*10n/24n
 if(newRecord){record.score=String(peak);save();sound('exit')}
}
function share(){
 const url=new URL('https://twitter.com/intent/tweet')
 // Keep local and preview URLs out of posts.
 if(location.protocol==='https:'&&location.hostname.endsWith('.github.io')){
  url.searchParams.set('url',new URL('./',location.href).href)
 }
 url.searchParams.set('text',[
  '🌱 JACKS スコアアタック',
  '一度も落ちずに '+altitude(peak)+' まで登りました！',
  'プレイ時間 '+playTime(),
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
 if(attack&&menu===1)begin()
 else resume()
}
function tap(x,y){
 if(mode==='erase'){
  if(x>=40&&x<280&&y>=122&&y<176&&(y-122)%29<25){
   menu=Math.floor((y-122)/29);closeErase()
  }
  return
 }
 if(mode==='title'){
  if(!mobile&&y<28&&x>274)toggle()
  else if(!attack&&x>=54&&x<=266&&y>=116&&y<158){
   if(x<112)return 'lower'
   if(x>208)return 'higher'
   jumpTo()
  }
  else if(y>=220&&x>=240)openErase()
  else if(y>=190&&y<220){attack=x>=160;begin()}
 }else if(mode==='pause'||mode==='result'){
  const top=mode==='pause'?pauseMenuTop():98
  const i=Math.floor((y-top)/29)
  if(x>=40&&x<280&&i>=0&&i<options().length){menu=i;confirm()}
 }
 else if(!mobile&&y<32){if(x>274)toggle();else pause()}
}
const {read,display}=input(unlock,pause,tap)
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
 const ok=i.jump||i.ok||i.use
 if(mode==='erase'){
  if(i.pause){menu=0;closeErase()}
  else if(ok)closeErase()
  else if(i.up||i.down||i.left||i.right){menu=1-menu;sound('move')}
  return
 }
 if(mode==='title'){
  const canChooseHeight=!attack&&highestFlag()>0n
  if(canChooseHeight&&(i.up||i.down||i.heightShortcut)){
   const next=i.heightShortcut||i.up
   if(next!==heightFocused){heightFocused=next;sound('move')}
  }
  // The phone's mode buttons always select a mode, even after tapping a height arrow.
  const direction=i.select||(!heightFocused?Number(i.right)-Number(i.left):0)
  if(direction){
   const next=direction>0
   if(heightFocused||attack!==next)sound('move')
   attack=next; heightFocused=false
  }
  selectHeight(heightFocused?i.height:0,i.heightPressed)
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
 if(i.log&&!wait&&!attack){reset();return}
 if(bot){
  if(!bot.speed&&!bot.single)return
  bot.single=false
  if(++bot.phase<bot.speed)return
  bot.phase=0
  if(bot.frame===bot.keys.length)botPlan()
  bot.key=Number(bot.keys[bot.frame++])
  i={x:(bot.key>>1)-1,jump:bot.key&1}
 }

 animate()
 if(wait){
  if(!--wait){if(attack)finish();else reset()}
  return
 }
 tick++
 const ev=g.step(i.x,i.jump||i.up),x=A(0),y=A(1)
 camera=S(1)
 if(S(4)>=0)steps+=Math.abs(A(2))
 const h=base*240n+BigInt(y)
 if(attack&&h>peak){peak=h;capture()}
 if(!bot&&!attack&&h>best){best=h;record.best=String(h)}
 if(ev&1){sound('jump');burst(x,y-4,5,cream)}
 if(ev&2){leafPulse=12;sound('land');burst(x,y,6,mint)}
 if(ev&8){
  sound('fall');wait=attack?36:60;showControls=false
  const retry=flag()+' から再開'
  notice=attack?(ev&64?'夜にのまれた':'落下！'):(ev&64?'夜にのまれた   ':'')+retry
 }
 if(ev&32){
  // Keep every visible object at the same screen pixel across the seam.
  base++
  camera-=240
  for(const p of [...particles,...rings])p.y-=240
  course.advance(g,base);readLeaves()
  if(!bot&&!attack&&base>highestFlag())record.base=String(base)
  sound(base%10n===0n?'exit':'beacon')
  burst(x,y-240,base%10n===0n?38:20,gold)
 }
 if(!bot&&(ev&(2|8|32)))save()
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
 const standing=S(4)>=0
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
  text(268,8,['←','-','→'][bot.key>>1]+(bot.key&1?'Z':' '),gold)
  if(!S(9)){panel(24,217,272,21);text(160,219,'V 速度   N コマ送り   B 終了',cream,true)}
 }else{
 if(attack){panel(114,5,66,22);text(115,8,'一発勝負',gold)}
 panel(184,5,132,22)
 text(mobile?250:188,8,'BEST '+altitude(attack?BigInt(record.score):best,5),gold,mobile)
 }
 if(!mobile)text(295,8,record.mute?'×':'♪')
 const hint=wait?notice:standing&&A(1)===0&&base===0n&&showControls?(mobile?'左になぞってジャンプ':'←  →  移動     Z  ジャンプ'):''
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
 c.save();c.scale(2,2);text(80,16,altitude(peak),gold,true);c.restore()
 text(160,59,newRecord?'★ NEW RECORD ★':'BEST  '+altitude(BigInt(record.score)),newRecord?mint:cream,true)
 text(160,77,'PLAY TIME  '+playTime(),cream,true)
 drawMenu(resultMenu,98)
 text(160,213,mobile?'タップで選択':'↑↓ 選択    Z 決定',cream,true)
}
function draw(){
 if(mobile)display(mode,record.mute)
 if(mode==='erase'){
  sky(0);vine(0)
  panel(14,42,292,151,'#13273bf7')
  text(160,54,eraseFailed?'初期化できませんでした':'データを初期化しますか？',gold,true)
  text(160,79,'到達した旗と両モードの記録を',cream,true)
  text(160,98,'消します。元に戻せません。',cream,true)
  drawMenu(eraseMenu,122)
  return
 }
 if(mode==='title'){
  sky(0);vine(0)
  platform(160,181,122,false)
  const phase=t%130, bob=Math.max(0,phase*(44-phase)/32)
  body(160,181-Math.round(bob),0,bob>0?22-phase:0,1)
  logo(t)
  if(attack){
   panel(26,95,268,22,'#123146ed')
   text(160,98,'一度落ちたらゲームオーバー',gold,true)
  }
  const heightColor=heightFocused?ink:cream
  panel(61,125,198,24,heightFocused?gold:ink)
  text(160,129,attack?'0m から一発勝負':flag()+' から',heightColor,true)
  if(!attack&&base>0n)text(84,129,'◀',heightColor,true)
  if(!attack&&base<highestFlag())text(236,129,'▶',heightColor,true)
  for(const [i,name] of ['通常プレイ','スコアアタック'].entries()){
   const selected=attack===Boolean(i)
   const active=selected&&!heightFocused
   panel(8+i*154,193,150,25,active?gold:ink)
   text(83+i*154,197,name,active?ink:selected?mint:cream,true)
  }
  label(160,7,(attack?'SCORE BEST ':'BEST ')+altitude(attack?BigInt(record.score):best))
  panel(5,220,mobile?232:75,20,'#162941ce')
  panel(240,220,75,20,'#162941ce')
  text(277,222,mobile?'初期化':'R 初期化',cream,true)
  text(mobile?121:43,222,mobile?'モードをタップして開始':'Z 開始',cream,true)
  if(!mobile){panel(285,5,29,23);text(291,8,record.mute?'×':'♪')}
  return
 }
 world()
 if(mode==='result'){result();return}
 if(mode==='pause'){
  const top=pauseTop()
  panel(23,top,274,attack?195:138,'#13273bf7')
  text(160,top+13,'休憩  '+flag()+' 地点',gold,true)
  text(160,top+37,'登った高さ '+altitude((base-start)*240n+BigInt(S(2))),mint,true)
  drawMenu(options(),pauseMenuTop())
  if(attack)text(160,182,'一発勝負  '+playTime(),cream,true)
 }
}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(100,now-last);last=now
 while(acc>=1000/60){update(read());acc-=1000/60}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
