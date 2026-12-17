import {generate} from './generate.js?v=auto1'
// Ten stages per day. The first day teaches the rules, then there are
// progressively harder waves separated by wide, gentle sections.
const waves=[
 [1,1,2,1,2,2,3,1,2,3],
 [1,2,3,2,3,4,2,3,3,4],
 [1,3,3,4,2,3,4,2,4,5]
]

// Keep only a few recently visited sections. Eviction never changes the
// layout, including direct starts at arbitrary BigInt heights.
export function createCourse(module){
 const sim=new WebAssembly.Instance(module).exports
 const cache=new Map()
 function section(n){
  if(cache.has(n))return cache.get(n)
  const tier=waves[n>=20n?2:Number(n/10n)][Number(n%10n)]
  const part=generate(sim,n,tier)
  if(cache.size>=8)cache.delete(cache.keys().next().value)
  cache.set(n,part)
  return part
 }
 function grow(g,n,offset){
  const {leaves,pattern}=section(n)
  for(const [i,[x,y,w]] of leaves.entries()){
   if(!y||y+offset < -g.stat(6)||y+offset===0)continue
   g.plant_dynamic(x,y+offset,w,...pattern[i])
  }
 }
 function begin(g,n){
  g.begin()
  if(n>0n)grow(g,n-1n,-240)
  grow(g,n,0)
  grow(g,n+1n,240)
  g.night(section(n).deadline)
 }
 function advance(g,n){
  g.advance()
  grow(g,n+1n,240)
  g.night(section(n).deadline)
 }
 return {section,begin,advance}
}
