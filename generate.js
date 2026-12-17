import {crossing} from './timing.js'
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
function propose(n,tier,roll){
 const route=[flag(0)]
 // Two complementary pairs keep the sum exactly 240px.
 const a=roll(11),b=roll(11),gaps=[48-a,48+a,48-b,48+b,48]
 for(let i=4;i>0;i--){const j=roll(i+1);[gaps[i],gaps[j]]=[gaps[j],gaps[i]]}
 for(let i=0;i<4;i++){
  const [x,y]=route[i]
  const w=[0,62,48,36,26,18][tier]+2*roll(7)
  // In auto mode every landing leads directly into the next jump.
  // Reserve four airborne frames for braking before touching down.
  const reach=Math.floor((crossing(gaps[i])-4)/4)
  const d=(4+roll(Math.min(3+tier,reach-3)))*9
  let dir=roll(2)?1:-1
  if(n===0n&&!i)dir=-1
  if(Math.abs(x+d*dir-160)>156-w/2)dir=-dir
  route.push([x+d*dir,y+gaps[i],w])
 }
 if(n===0n&&route[1][0]>105)return
 const last=Math.abs(route[4][0]-160)
 if(last<45||last>81)return
 route.push(flag(240))
 if(last*4/9+4>crossing(gaps[4]))return
 return {route,tier}
}

function runFrames(a,b){return Math.abs(a[0]-b[0])*4/9}

function assemble(n,part,roll){
 const {route,tier}=part
 let keys=''
 for(let i=0;i<5;i++){
  const a=route[i],b=route[i+1]
  const run=runFrames(a,b)
  const air=crossing(b[1]-a[1])
  const dir=b[0]>a[0]?1:-1
  // The low bit marks expected takeoff for leaf phases and Lean.
  for(let t=0;t<air;t++)keys+=2*((t<run?dir:0)+1)+Number(t===0)
 }
 const leaves=route.slice()
 if(n>0n&&roll(3)===0){
  const i=1+roll(4),[x,y,w]=route[i]
  for(let j=0;j<16;j++){
   const extra=[160+9*(roll(25)-12),y,w]
   if(Math.abs(extra[0]-x)<w+20)continue
   const sides=[[route[i-1],extra],[extra,route[i+1]]]
   if(sides.every(([a,b])=>{
    const run=runFrames(a,b)
    return run>=16&&run+4<=crossing(b[1]-a[1])
   })){
    leaves.push(extra);leaves.sort((a,b)=>a[1]-b[1]);break
   }
  }
 }
 const mask=kinds(n)
 const pattern=phases(leaves,keys,roll(4)).map(([k,p])=>k&&(mask&(1<<(k-1)))?[k,p]:[0,0])
 const target=keys.length
 return {leaves,keys,tier,pattern,target,deadline:budget(n,target)}
}

// Reuse this rule for validation and actual play. The route can only
// steer horizontally, even if its recorded jump markers are incorrect.
export function autoStep(g,dx){
 return g.step(dx,g.stat(4)>=0)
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
  const ev=autoStep(sim,(k>>1)-1)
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
 const route=[flag(0),[97,48,68],[142,96,68],[196,144,68],[223,192,68],flag(240)]
 const safe=assemble(n,{route,tier:1},()=>1)
 if(!accepts(sim,safe))throw Error('No verified path at section '+n)
 return {...safe,trial:0}
}
