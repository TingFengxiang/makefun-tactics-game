import {surface,brush} from './pixel.js'
import {randomSource} from './data.js'

// Painted once at half resolution. The keep also appears on the objective card.
const ctx=surface(640,400)
const {box:b,oval:o,poly:p,line:l}=brush(ctx)
const rng=randomSource(870)
const n=v=>Math.floor(rng()*v)
function sky() {
  const gradient=ctx.createLinearGradient(0,0,0,320)
  for(const [t,c] of [[0,'#232363'],[.24,'#724f99'],[.44,'#d46387'],[.61,'#ff9c61'],[.76,'#ffda78'],[1,'#fa7781']]) gradient.addColorStop(t,c)
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,640,400)
  for(let i=0;i<360;i++) b('#ffeaff88',n(640),n(133))
  const glow=ctx.createRadialGradient(418,178,20,418,178,175)
  glow.addColorStop(0,'#ffdf6b'); glow.addColorStop(1,'#ffaa4400')
  ctx.fillStyle=glow;ctx.fillRect(0,0,640,400)
  o('#fff1a3',418,178,48)
  o('#fffacb',418,175,45)
  for(let i=0;i<46;i++) {
    const x=n(760)-60,y=16+n(200),r=3+n(17)
    if(Math.abs(x-417)<60 && y>95) continue
    const colors=y<100?['#fa868c','#af5c8c','#694483']:['#ffcf72','#ff8d67','#ed6872']
    for(let j=0;j<10;j++){
      const xx=x+n(100)-50,yy=y-n(r),s=2+n(r)
      o(colors[0],xx,yy,s*2,s)
      o(colors[1],xx-1,yy-2,s*2,s)
      o(colors[2],xx-3,yy-3,s*2,s-1)
    }
    b(colors[0],x-75,y,120,2);b(colors[1],x-95,y+3,98)
  }
  for(let i=0;i<85;i++){
    const y=114+n(116)
    b(i%2?'#fff2aa99':'#ff735570',n(620),y,8+n(80),1+n(2))
  }
  // Distant ridges
  for(let k=0;k<3;k++) {
    const col=['#db6981','#a95180','#643e76'][k]
    const light=['#ffac7c','#e37a82','#a65280'][k]
    for(let x=-50;x<710;x+=36+n(55)) {
      const y=185+24*k+n(32)-Math.min(56,Math.abs(x-414)*.38)
      const r=56+n(62)
      p(col,x-r,y+r*.86,x-13,y+12,x,y,x+8,y+11,x+20,y+16,x+r,y+r,x+r,340,x-r,340)
      p(light,x-15,y+14,x,y,x+8,y+10,x+24,y+20,x+45,y+46,x+15,y+26,x+17,y+32,x+3,y+12,x-4,y+18,x-1,y+8)
      for(let i=0;i<30;i++) b(light,x+n(47),y+38+n(32),n(18))
    }
  }
  for(let i=0;i<10;i++){
    const x=335+n(100),y=107+n(63),s=1+n(4)
    l('#592e54',x-s-1,y-s,x,y);l('#592e54',x,y,x+s+2,y-s+1)
  }
}
function spire(x,y,r,height,flag=false) {
  const edge='#342955',wall='#724268',lit='#e47971'
  b(edge,x-r,y,r*2,height)
  b(wall,x-r,y,r,height)
  b(lit,x-r,y,2,height)
  for(let i=0;i<height-9;i+=15) {
    for(let j=0;j<r;j+=5) {
      b(edge,x-r+3+j,y+5+i,3,7)
      if(n(3)) b('#ffbe60',x-r+3+j,y+6+i,1,5)
      b('#ff914b',x+3+j,y+6+i,1,4)
    }
  }
  for(const i of [0,height-4]){
    b(edge,x-r-2,y+i,r*2+4,4);b('#ab5669',x-r-1,y+i,r+2,2)
    b('#ffb065',x-r-2,y+i,3,2)
  }
  const tip=y-r*3-3
  p(edge,x-r-4,y,x-4,y-r-4,x,tip,x+5,y-r-3,x+r+4,y)
  p('#a9365c',x-r-3,y-2,x-4,y-r-4,x,tip,x-1,y-3)
  l('#ff9962',x-r-3,y-2,x-4,y-r-5);l('#ff9962',x-4,y-r-5,x,tip)
  b(edge,x,tip-6,1,9);b('#ffdb72',x-1,tip-8,3,3)
  if(flag) {
    b(edge,x,tip-16,1,16)
    p('#ab2149',x+1,tip-16,x+13,tip-17,x+25,tip-14,x+37,tip-16,x+30,tip-11,x+34,tip-7,x+17,tip-6,x+8,tip-9,x+1,tip-7)
    p('#fa4145',x+1,tip-16,x+13,tip-17,x+24,tip-14,x+34,tip-16,x+26,tip-12,x+15,tip-12,x+7,tip-14,x+1,tip-13)
    b('#ffc54e',x+4,tip-14,3,4)
  }
}
function pine(x,y,r,color,lit) {
  b(color,x-r*.045,y-r,r*.09+1,r)
  for(let i=0;i<18;i++){
    const a=y-r+r*i*.046,s=(i+4)*r*.009
    p(color,x,a-r*.12,x-s-n(3),a+s*.6,x,a+s*.28,x+s+n(3),a+s*.5)
    if(lit) l(lit,x,a-r*.1,x-s,a+s*.6)
  }
}
function castle() {
  b('#613961',480,158,85,68)
  spire(554,138,10,76,true);spire(486,136,8,74)
  spire(534,121,8,76);spire(514,95,14,100,true)
  spire(498,123,6,69);spire(523,139,8,64)
  spire(470,163,8,57,true)
  for(let i=0;i<15;i++) spire(481+n(87),164+n(25),4+n(5),48)
  b('#392959',448,195,140,43)
  for(let x=447;x<590;x+=6) b('#392959',x,190,4,7)
  b('#bd5967',447,195,130,2)
  for(const x of [453,480,503,545,573]) spire(x,181+n(23),6+n(3),38)
  for(let x=430;x<620;x+=4) {
    const y=215+Math.abs(506-x)*.31+n(8)
    b('#322552',x,y,7,120)
    b('#62305b',x,y,2,4+n(50))
    if(n(2)) b('#a04460',x,y,1,n(24))
    if(n(3)) pine(x,y+4,6+n(27),'#27214c','#95405a')
  }
}
function water() {
  b('#884674',0,278,640,122)
  for(let i=0;i<2300;i++){
    const x=190+n(365),y=278+n(122)
    b(Math.abs(x-401)<n(50)+(y-278)*.5 ? ['#ffbc69','#ff7c69','#ffe281'][n(3)] : ['#cd627b','#5a3e78','#ae5381'][n(3)],x,y,2+n(26))
  }
  for(let j=0;j<2;j++) {
    const c=j?'#1b1b3c':'#36265b'
    for(let x=0;x<665;x+=2){
      const y=298+j*41-Math.abs(x-390)*.31+Math.sin(x/24)*10
      if(x>342-j*4 && x<460-j*9) continue
      b(c,x,y,3,180)
      if(n(3)) pine(x,y+7,7+n(37),c)
    }
  }
}
function cliff() {
  for(let i=0;i<60;i++){
    const x=n(125),r=35+n(115)
    pine(i%2?x-65:662-x,341+n(54),r+Math.abs(x-125)*.65,'#131634')
  }
  pine(618,330,248,'#11152e')
  pine(3,272,239,'#11152e')
  for(let x=0;x<380;x+=3){
    const y=340+Math.sin(x/32)*4+Math.max(0,(x-317)*.73)+n(3)
    b('#13132b',x,y,5,100)
    b('#4c2850',x,y,4,n(12))
    b('#aa3c50',x,y,4,n(6))
    b('#ff9146',x,y,4,1+n(2))
    for(let j=0;j<4;j++) {
      const s=n(11)
      l('#c24848',x,y,x+3,y-s)
      b('#ffc459',x+3,y-s,1,2)
    }
  }
  for(let i=0;i<560;i++){
    const x=n(650),y=350+n(55)
    if(x>318 && x<505) continue
    b('#391f44',x,y,2,380-y+15)
    if(n(2)) b(['#ee504a','#ffb246','#7e3351'][n(3)],x,y,2,2)
  }
}
sky()
castle()
water()
cliff()
export const panorama=ctx.canvas

// Dawn over the liberated keep. Preserve the pixel values of the silhouettes
// and change the sky, masonry and water to a cool morning palette.
function daybreak() {
  const day=surface(640,400)
  const frame=ctx.getImageData(0,0,640,400)
  const pixels=frame.data
  const shades=[
    [0,9,14,28],[28,14,30,53],[53,21,56,80],[82,30,97,126],
    [115,47,148,172],[150,105,197,215],[188,255,203,134],
    [219,255,239,163],[255,255,255,236],
  ]
  for(let i=0;i<pixels.length;i+=4){
    const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]]
    const value=r*.34+g*.49+b*.17
    let index=1
    while(shades[index][0]<value) index++
    const a=shades[index-1],z=shades[index]
    for(let j=0;j<3;j++) {
      pixels[i+j]=a[j+1]+(z[j+1]-a[j+1])*(value-a[0])/(z[0]-a[0])
    }
    if(g>110 && r>230 && b<106) {
      pixels[i]=255;pixels[i+1]=224;pixels[i+2]=137
    }
    if(r>135 && g<70){
      pixels[i]=41;pixels[i+1]=109;pixels[i+2]=235
    }
  }
  day.putImageData(frame,0,0)
  return day.canvas
}
export const dawn=daybreak()
