import {surface,brush} from './pixel.js'
import {tile,cells,cols,rows,randomSource} from './data.js'

export const size=36
const w=cols*size,h=rows*size
const ctx=surface(w,h)
const {box:b,oval:o,poly:p,line:l}=brush(ctx)
const rand=randomSource(88)
const n=max=>Math.floor(rand()*max)
const pick=arr=>arr[n(arr.length)]
const water=(x,y)=>['~','='].includes(tile({x:Math.floor(x/size),y:Math.floor(y/size)}))

function grass() {
  for(const {x,y} of cells) {
    b(pick(['#94c451','#a5cd57','#97c950','#a3c852']),x*size,y*size,size,size)
  }
  for(let i=0;i<3300;i++) {
    const x=n(w),y=n(h)
    b(pick(['#ffea6c35','#498b4426','#4570351b','#e8ed863b']),x,y,2+n(10),1+n(4))
  }
  // Winding trade road, with worn edges and patches of cobbles.
  const road=surface(w,h), draw=brush(road)
  const roads=[
    [-1,4,1,4,3,4,4,3,5,2,7,2,9,2,11,4,13,4],
    [2,4,3,5,4,6,7,6,9,4,11,4],
    [8,6,10,6,11,7,13,7],
  ]
  for(const points of roads) {
    for(let i=0;i<points.length-2;i+=2) {
      const [x,y,a,c]=points.slice(i,i+4)
      for(let j=0;j<=60;j++) {
        const u=18+36*(x+(a-x)*j/60),v=18+36*(y+(c-y)*j/60)
        draw.oval('#c5c15b',u,v,9+n(4),7+n(3))
      }
    }
  }
  for(const points of roads) {
    for(let i=0;i<points.length-2;i+=2) {
      const [x,y,a,c]=points.slice(i,i+4)
      for(let j=0;j<=110;j++) {
        const u=18+36*(x+(a-x)*j/110),v=18+36*(y+(c-y)*j/110)
        draw.oval('#e6bd70',u,v,6+n(4),5+n(3))
        draw.box(pick(['#ffdc88','#d69d5c','#f5d07f']),u+n(13)-6,v+n(12)-6,2+n(4))
      }
    }
  }
  ctx.drawImage(road.canvas,0,0)
  const pixels=road.getImageData(0,0,w,h).data
  for(let i=0;i<1800;i++) {
    const x=n(w),y=n(h)
    if(pixels[(y*w+x)*4+3]) continue
    const c=pick(['#629f42','#cde85c','#7bb044','#f2ea71'])
    b(c,x,y,3);b(c,x+1,y-1,1,n(2)?1:2)
    if(n(10)===1) {
      b('#4e903e',x,y+1,4)
      b(pick(['#fff9b5','#ffaf41','#ff7855']),x,y-1,2,2)
      b('#fffadd',x+3,y)
    }
  }
  for(let i=0;i<95;i++) {
    const x=n(w),y=n(h)
    b('#678650',x,y,5,2);b('#aaae7a',x,y,4);b('#faf3b9',x+1,y-1,2)
  }
}
function river() {
  for(let y=0;y<h;y++) {
    for(let x=0;x<w;x++) {
      if(!water(x,y)) continue
      let edge=8
      for(let i=1;i<8;i++) {
        if(!water(x-i,y)||!water(x+i,y)||(y>=i&&!water(x,y-i))||(y+i<h&&!water(x,y+i))) {edge=i;break}
      }
      b(['','#56745a','#b38c57','#765545','#255e76','#41c8ca','#28b9cb','#26abc6','#218ec0'][edge],x,y)
    }
  }
  for(let i=0;i<1100;i++) {
    const x=n(w),y=n(h)
    if(!water(x,y)) continue
    if(!water(x-3,y)||!water(x+3,y)) {
      b(pick(['#43764e','#83ae47','#b1d642','#a0805d']),x-1,y,3,2)
    } else {
      b(pick(['#2680b3','#4cd5d5','#52cbdc','#2476b6','#abeedd']),x-2,y,3+n(4),1)
    }
  }
}
function bridge() {
  b('#18516e',-3,10,42,23)
  for(let i=0;i<10;i++){
    const x=-2+i*4
    b('#683b38',x,8,4,22)
    b(i%2?'#c17138':'#d38846',x,8,3,20)
    b('#ffc766',x,10,1,16);b('#f8b863',x,12+n(8),3)
  }
  for(const y of [6,26]){
    b('#613439',-3,y,42,4);b('#eda554',-3,y,42,2)
    for(const x of [-2,16,34]){
      b('#593641',x,y-2,5,7);b('#b35932',x+1,y-1,3,3)
      b('#ffe18a',x,y-2,5,2)
    }
  }
}
function tree(x,y,r,autumn) {
  const [base,sh,mid,lit,hi]=autumn
    ? ['#704032','#b05625','#e58c20','#ffc741','#ffec78']
    : ['#174842','#22623e','#3b903d','#74b934','#b8d842']
  o('#587b36',x,y,r,2)
  b('#582e2c',x-2,y-10,5,10); b('#bc6631',x-1,y-9,2,8)
  const cy=y-r-4
  o(base,x,cy+1,r+1,r+1)
  for(const [dx,dy,s] of [[-0.6,0.3,.55],[.55,.25,.58],[.3,-.42,.65],[-.25,-.48,.63],[-.1,.1,.68]]){
    const a=x+Math.round(dx*r),z=cy+Math.round(dy*r),k=Math.round(s*r)
    o(base,a,z+1,k+1,k)
    o(sh,a,z,k,k)
    o(mid,a-1,z-1,k-1,k-1)
    o(lit,a-2,z-2,k-2,k-2)
    b(hi,a-3,z-k+1,3)
    for(let i=0;i<7;i++) b(pick([sh,lit,mid]),a+n(k*2)-k,z+n(k),2)
  }
}
function forest() {
  o('#5c953c',18,22,17,11)
  tree(24,24,8,n(3)===1);tree(10,28,8,n(4)===1);tree(21,33,7,false)
}
function hill() {
  for(const [x,y,r] of [[23,22,11],[11,27,10],[24,30,7]]){
    o('#618440',x,y,r+1,3)
    p('#594d4b',x-r,y,x-4,y-r*1.6,x+2,y-r*1.7,x+r,y-4,x+r,y+1)
    p('#907862',x-r+1,y,x-3,y-r*1.6,x+3,y-r*1.5,x+r,y-3,x+4,y-5,x+6,y)
    p('#c59e71',x-r+1,y-2,x-3,y-r*1.6,x+2,y-r*1.6,x,y-r,x+2,y-5,x-3,y-8,x-5,y-3)
    p('#ffe2a0',x-r+3,y-r*.7,x-4,y-r*1.6,x+1,y-r*1.7,x+3,y-r*1.2,x-1,y-r*1.4,x-4,y-r)
    b('#98b246',x-r,y-2,5,2)
    b('#d0d456',x-r,y-3,3)
  }
}
function flag(x,y,blue=false) {
  b('#473349',x,y,1,14);b('#ffe481',x-1,y-1,3,2)
  p(blue?'#21418f':'#951f43',x+1,y+1,x+11,y+2,x+8,y+5,x+12,y+8,x+1,y+7)
  b(blue?'#4398ff':'#ff543c',x+1,y+1,6,5);b('#ffdb6f',x+3,y+2,2,3)
}
function tower(x,y,w,h) {
  b('#483e52',x,y,w,h)
  for(let i=1;i<h-1;i+=4) {
    for(let j=1;j<w-1;j+=4) {
      b(j>w*.6?'#817682':pick(['#b7a69a','#cab8a2','#ead2a8']),x+j,y+i,3,3)
    }
  }
  b('#605062',x-1,y,w+2,4);b('#fce5b3',x-1,y,w+2,2)
  for(let i=0;i<w;i+=5) {
    b('#615263',x+i-1,y-4,4,5);b('#ead4b2',x+i-1,y-4,3,4)
  }
  b('#413047',x+w/2-1,y+6,2,6)
}
function fort() {
  b('#736070',0,0,36,36)
  for(let y=0;y<36;y+=6) for(let x=0;x<36;x+=9) b('#bcaaa1',x,y,8,5)
  b('#892a42',8,0,20,36);b('#feba4c',9,0,2,36);b('#feba4c',25,0,2,36)
  tower(1,1,8,27);tower(27,1,8,27)
  for(const x of [1,31]) {
    b('#543042',x-1,-17,6,19)
    b('#d63932',x,-16,4,16)
    b('#ffbd43',x-2,-18,8,2)
    b('#ffdc72',x+1,-13,2,8);b('#ffdc72',x,-11,4,2)
    b('#ffc654',x,-2,4)
  }
}
function village() {
  o('#72883c',18,23,17,10)
  for(const [x,y] of [[15,6],[2,13]]){
    b('#63353a',x,y+7,17,12);b('#ffda92',x+1,y+8,15,9)
    b('#8c4930',x+6,y+11,5,8);b('#583143',x+7,y+12,3,7)
    b('#784546',x+12,y,3,8)
    p('#7c3745',x-2,y+10,x+8,y-2,x+18,y+10)
    p('#e25031',x-1,y+8,x+8,y-1,x+16,y+8)
    l('#ffaa41',x,y+7,x+8,y-1,2)
  }
  b('#216950',21,20,13,13);b('#54c66c',22,21,11,11)
  b('white',26,22,3,9);b('white',23,25,9,3)
}
grass()
river()
for(const cell of cells) {
  ctx.save()
  ctx.translate(cell.x*size,cell.y*size)
  switch(tile(cell)) {
    case 'f': forest();break
    case 'h': hill(); break
    case '=': bridge();break
    case 'v': village();break
    case '#': tower(2,12,32,21);tower(7,7,22,23);flag(16,-6);break
    case 't': fort();break
    case 'd': b('#b49b80',0,4,36,28);b('#993748',0,10,36,16);break
  }
  ctx.restore()
}
export const landscape=ctx.canvas
