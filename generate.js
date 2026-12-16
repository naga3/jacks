import {stars,timing,crossing} from './timing.js'
import {budget,kinds,phases} from './dynamics.js'

function random(n){
 let seed=0x4a41434b
 for(const c of String(n))seed=Math.imul(seed^c.charCodeAt(0),0x01000193)
 return bound=>{
  seed=(seed+0x9e3779b9)>>>0
  let v=Math.imul(seed^(seed>>>16),0x21f0aaad)
  v=Math.imul(v^(v>>>15),0x735a2d97)
  return ((v^(v>>>15))>>>0)%bound
 }
}
const flag=y=>[160,y,96]
function widthOfWindow(route){
 let width=Infinity
 for(let i=1;i<route.length;i++){
  const [lo,hi]=timing(route[i-1],route[i])
  width=Math.min(width,hi-lo+1)
 }
 return width
}
function propose(n,tier,roll){
 const route=[flag(0)]
 // Two complementary pairs keep the sum exactly 240px.
 const a=roll(11),b=roll(11),gaps=[48-a,48+a,48-b,48+b,48]
 for(let i=4;i>0;i--){const j=roll(i+1);[gaps[i],gaps[j]]=[gaps[j],gaps[i]]}
 for(let i=0;i<4;i++){
  const [x,y]=route[i]
  const w=[0,62,48,36,26,18][tier]+2*roll(7)
  const d=(5+roll(5+tier))*9
  let dir=roll(2)?1:-1
  if(n===0n&&!i)dir=-1
  if(Math.abs(x+d*dir-160)>156-w/2)dir=-dir
  route.push([x+d*dir,y+gaps[i],w])
 }
 if(n===0n&&route[1][0]>105)return
 const last=Math.abs(route[4][0]-160)
 if(last<45||last>81)return
 route.push(flag(240))
 const window=widthOfWindow(route)
 if(window<1||stars(window)!==tier)return
 return {route,window,tier}
}

function assemble(n,part,roll){
 const {route,tier,window}=part
 let keys='',first=0
 for(let i=0;i<5;i++){
  const a=route[i],b=route[i+1]
  const [lo,hi,,run]=timing(a,b)
  const air=crossing(b[1]-a[1])
  // Each run starts and ends at rest. Brake on the leaf when necessary.
  const jump=Math.min(hi,Math.max(lo,run+4-air))
  if(!i)first=jump
  const dir=b[0]>a[0]?1:-1
  for(let t=0;t<Math.max(jump+air,run+4);t++)
   keys+=2*((t<run?dir:0)+1)+Number(t===jump)
 }
 const leaves=route.slice()
 if(n>0n&&roll(3)===0){
  const i=1+roll(4),[x,y,w]=route[i]
  for(let j=0;j<16;j++){
   const extra=[160+9*(roll(25)-12),y,w]
   if(Math.abs(extra[0]-x)<w+20)continue
   if([timing(route[i-1],extra),timing(extra,route[i+1])].every(([lo,hi,,len])=>lo<=hi&&len>=16)){
    leaves.push(extra);leaves.sort((a,b)=>a[1]-b[1]);break
   }
  }
 }
 const mask=kinds(n)
 const pattern=phases(leaves,keys,roll(4)).map(([k,p])=>k&&(mask&(1<<(k-1)))?[k,p]:[0,0])
 const target=keys.length-first
 return {leaves,keys,tier,window,pattern,target,deadline:budget(n,target)}
}

// Never share a mutable physics instance with the player's simulation.
export function accepts(sim,part){
 sim.begin()
 for(let i=1;i<part.leaves.length;i++)sim.plant_dynamic(...part.leaves[i],...part.pattern[i])
 // Certify at the tightest deadline, even where the live course allows more.
 if(part.deadline && part.deadline<part.target)return false
 sim.night(part.target)
 let jumps=0
 for(let i=0;i<part.keys.length;i++){
  const k=Number(part.keys[i])
  const ev=sim.step((k>>1)-1,k&1)
  if(ev&8||Boolean(ev&32)!==(i===part.keys.length-1))return false
  if(ev&1)jumps++
 }
 return jumps===5&&sim.stat(3)===2560&&sim.actor(2)===0&&sim.actor(3)===0&&sim.actor(1)===240
}

export function generate(sim,n,tier){
 const roll=random(n)
 for(let trial=1;trial<=512;trial++){
  const candidate=propose(n,tier,roll)
  if(!candidate)continue
  const part=assemble(n,candidate,roll)
  if(accepts(sim,part))return {...part,trial}
 }
 return recovery(sim,n)
}
export function recovery(sim,n){
 // A bounded, independently replayed recovery route. Never accept on timeout.
 const route=[flag(0),[97,48,68],[142,96,68],[187,144,68],[232,192,68],flag(240)]
 const window=widthOfWindow(route)
 const safe=assemble(n,{route,window,tier:stars(window)},()=>1)
 if(!accepts(sim,safe))throw Error('No verified path at section '+n)
 return {...safe,trial:0}
}
