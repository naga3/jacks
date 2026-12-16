// One full day per 100 metres. The endpoints share a palette and a flat tangent.
// metres, zenith, middle, horizon, sun height on screen, moon height, starlight
const keys=[
 [0,  0x489cdb,0x93ddeb,0xffefbd, 94,288,0],
 [20, 0x1866c4,0x52b9f1,0xc4f5ff, 51,288,0],
 [33, 0x4466b8,0xef9290,0xffde90,118,288,0],
 [41, 0x453975,0xd76075,0xffb956,193,288,.1],
 [50, 0x232353,0x55417c,0xca6586,287,205,.6],
 [63, 0x0c123a,0x243677,0x685890,287, 57,1],
 [74, 0x161b49,0x303876,0x7a598c,287, 85,1],
 [83, 0x382f69,0x885698,0xffad99,275,192,.47],
 [90, 0x785fa5,0xeea1ac,0xffe2a2,192,288,.06],
 [100,0x489cdb,0x93ddeb,0xffefbd, 94,288,0]
]
export function light(camera){
 const m=camera%2400/24
 const i=keys.findIndex(k=>k[0]>m),a=keys[i-1],b=keys[i]
 const f=(m-a[0])/(b[0]-a[0]),u=f*f*(3-2*f)
 const mix=(x,y)=>x+(y-x)*u
 const colors=[1,2,3].map(j=>[16,8,0].map(bit=>Math.round(mix(a[j]>>bit&255,b[j]>>bit&255))))
 return {colors,sun:mix(a[4],b[4]),moon:mix(a[5],b[5]),night:mix(a[6],b[6])}
}
// Clouds and stars belong to world-space rows, so a palette wrap never
// replaces the visible sky. Each row enters and leaves beyond the canvas.
export function hash(row,salt){
 let x=Math.imul(row^0x4a41434b,0x7feb352d)^salt
 x=Math.imul(x^(x>>>16),0x846ca68b)
 return (x^(x>>>16))>>>0
}
