import {c,logo,text,cream,ink,gold,mint} from './draw.js'

// Keep just the latest highest frame, without the HUD or result overlay.
const shot=document.createElement('canvas')
shot.width=240;shot.height=210
export function capturePeak(x){
 const left=Math.max(0,Math.min(80,x-120))
 shot.getContext('2d').drawImage(c.canvas,left,22,240,210,0,0,240,210)
}
export function saveCard(height,time){
 const card=document.createElement('canvas')
 card.width=1200;card.height=630
 const ctx=card.getContext('2d')
 ctx.imageSmoothingEnabled=false
 ctx.scale(3,3)
 ctx.fillStyle=ink;ctx.fillRect(0,0,400,210)
 ctx.drawImage(shot,160,0)
 ctx.fillStyle=mint;ctx.fillRect(159,0,1,210)
 ctx.save()
 ctx.translate(-26,2);ctx.scale(2/3,2/3)
 logo(0,ctx);ctx.restore()
 text(80,60,'SCORE ATTACK',mint,true,ctx)
 ctx.save()
 ctx.translate(80,87)
 const scale=height.length<=6?3:2
 ctx.scale(scale,scale)
 text(0,0,height,gold,true,ctx)
 ctx.restore()
 ctx.fillStyle='#43617b';ctx.fillRect(20,149,120,1)
 text(80,166,'TIME  '+time,cream,true,ctx)
 const link=document.createElement('a')
 link.href=card.toDataURL('image/png')
 link.download='JACKS-'+height+'.png'
 link.click()
}
