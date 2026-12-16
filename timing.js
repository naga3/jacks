export const stars=n=>n>=15?1:n>=10?2:n>=6?3:n>=3?4:5
export function crossing(gap){
 let air=22
 while(88*air-2*air*air>gap*16)air++
 return air
}
export function timing([x,y,w],[u,v,r]){
 const run=Math.abs(u-x)*4/9
 let air=crossing(v-y)
 // Crossing includes both endpoints. On exact contact height the next tick
 // can still catch the edge, even if x was just outside on the first tick.
 if(88*air-2*air*air===(v-y)*16)air++
 // Only presses while still standing count. Use the feet overlap allowance.
 const max=Math.floor(((w/2+4)*16+48)/36)
 const min=Math.max(0,Math.ceil(((Math.abs(u-x)-r/2-4)*16+48)/36)-air)
 return [min,max,air,run]
}
