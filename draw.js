import {art} from './art.js'
import {font} from './font.js?v=3'
const canvas=document.querySelector('canvas')
export const c=canvas.getContext('2d',{alpha:false})
c.imageSmoothingEnabled=false
function resize(){
 canvas.style.width=''
 if(matchMedia('(any-pointer:coarse),(max-width:600px)').matches)return
 const scale=Math.floor(Math.min(innerWidth/320,innerHeight/240))
 if(scale)canvas.style.width=scale*320+'px'
}
addEventListener('resize',resize);resize()
const sprites={}
await Promise.all(Object.entries(art).map(async ([key,url])=>{
 const im=new Image();im.src=url;await im.decode();sprites[key]=im
}))
export const ink='#162941',cream='#fffce1',gold='#ffdf61',mint='#91ffdd'
export function box(x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
export function panel(x,y,w,h,bg=ink){
 box(x+2,y,w-4,h,bg);box(x,y+2,2,h-4,bg);box(x+w-2,y+2,2,h-4,bg)
}
export function pic(name,x,y,flip=false,w,h){
 const img=sprites[name]
 if(!img)return
 c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1)
 w=w||img.width;c.drawImage(img,flip?-w:0,0,w,h||img.height);c.restore()
}
const glyph=new Map()
export function text(x,y,str,color=cream,center=false,ctx=c){
 str=String(str)
 const width=ch=>ch.charCodeAt(0)<128?8:16
 if(center)x-=Array.from(str).reduce((n,ch)=>n+width(ch),0)/2
 for(const ch of str){
  const key=color+ch
  if(!glyph.has(key)){
   const cv=document.createElement('canvas');cv.width=width(ch);cv.height=16
   const g=cv.getContext('2d');g.fillStyle=color
   const rows=font.get(ch)
   if(!rows){
    g.font='16px sans-serif'
    g.textBaseline='middle'
    g.fillText(ch,0,8,cv.width)
   }else rows.forEach((row,j)=>{for(let i=0;i<16;i++)if(row>>i&1)g.fillRect(i,j,1,1)})
   glyph.set(key,cv)
  }
  ctx.drawImage(glyph.get(key),Math.round(x),Math.round(y));x+=width(ch)
 }
}
export function label(x,y,s,col=cream){text(x+1,y+1,s,ink,true);text(x,y,s,col,true)}
export function spark(x,y,r,color){box(x-r,y,2*r+1,1,color);box(x,y-r,1,2*r+1,color)}
// Chunky lettering with a low warm bevel.
const alphabet=[
 ['111111','000110','000110','000110','110110','110110','011100'],
 ['011110','110011','110011','111111','110011','110011','110011'],
 ['011110','110011','110000','110000','110000','110011','011110'],
 ['110011','110011','110110','111100','110110','110011','110011'],
 ['011111','110000','110000','011110','000011','000011','111110']
]
export function logo(t,ctx=c){
 for(const [d,r,col] of [[4,3,ink],[0,3,ink],[4,1,'#c04720'],[2,1,'#ff9935'],[0,0,null]]){
  alphabet.forEach((letter,i)=>letter.forEach((row,y)=>[...row].forEach((v,x)=>{
   if(v==='0')return
   const px=58+i*42+x*6,py=35+Math.round(Math.sin(t*.04+i*.7)*2)+y*6+d
   ctx.fillStyle=col||[cream,cream,'#fff6bd','#ffed94',gold,gold,'#ffc349'][y]
   ctx.fillRect(px-r,py-r,6+2*r,6+2*r)
  })))
 }
}
