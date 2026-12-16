import {crossing} from './timing.js'
// Each leaf has its own phase relative to first contact with the lower flag.
// Reserve a stable interval around the earliest crossing by the certified run.
// The preceding run can spend up to 16 more ticks braking after flag contact.
export function phases(leaves,keys,id){
 const rows=[...new Set(leaves.map(b=>b[1]))]
 const jumps=[...keys.matchAll(/[135]/g)]
 const solo=rows.slice(1,-1).filter(h=>leaves.filter(b=>b[1]===h).length===1)
 const offset=id%solo.length
 return leaves.map(([,h])=>{
  if(!solo.includes(h))return [0,0]
  const kind=(solo.indexOf(h)+offset)%solo.length+1
  if(kind>3)return [0,0]
  const i=rows.indexOf(h)-1
  const arrival=jumps[i].index+crossing(h-rows[i])
  return [kind,(240-arrival+(kind===3?24:0))%120]
 })
}
export function kinds(n){
 if(n<10n)return 0
 if(n<30n)return 1
 if(n<50n)return n%2n?1:2
 if(n<70n)return n%2n?2:4
 if(n<100n)return [3,5,6][Number(n%3n)]
 return [7,3,5,6,7][Number(n%5n)]
}

// The clock runs from the first takeoff through the first contact with the
// next flag. Exclude both the starting run-up and braking after the finish.
export function budget(n,target){
 if(n<100n)return 0
 const extra=Math.max(0,1000-Number(n))/900
 return target+Math.ceil(target*extra**2)
}
