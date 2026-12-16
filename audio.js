let ctx
export function unlock(){
  if(!ctx && window.AudioContext)ctx=new AudioContext()
  if(ctx?.state==='suspended')ctx.resume()
}
export function cue(kind){
  if(!ctx)return
  const melody={jump:[420],wing:[660,880],time:[1320,880,554,1108],move:[520],land:[105],shard:[880,1320],beacon:[440,660,880],fall:[220,165,110],exit:[440,554,660,880,1320]}[kind]
  melody.forEach((hz,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain()
    const t=ctx.currentTime+i*.073, len=kind==='land'?.056:kind==='jump'?.11:.24
    o.type=kind==='jump'?'sine':'triangle'
    o.frequency.setValueAtTime(hz,t)
    o.frequency.exponentialRampToValueAtTime(hz*(kind==='jump'?1.9:kind==='land'?.4:1),t+len*.73)
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(kind==='land'?.1:.062,t+.006)
    g.gain.exponentialRampToValueAtTime(.0001,t+len)
    o.connect(g).connect(ctx.destination)
    o.start(t);o.stop(t+len)
  })
}
