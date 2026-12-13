export const canvas=document.querySelector('canvas')
export const c=canvas.getContext('2d')
c.imageSmoothingEnabled=false
export const gold='#ffda87',cream='#fff5dc',muted='#abb7ce',blue='#78dcff',red='#ff837c',green='#78e3a4'
export const mouse={x:-1,y:-1}
export const buttons=[]
export const inside=(point,x,y,w,h)=>point.x>=x && point.y>=y && point.x<x+w && point.y<y+h
export function zone(id,x,y,w,h) {
  buttons.push({id,x,y,w,h})
  return inside(mouse,x,y,w,h)
}
export function gradient(y,h,a,b) {
  const fill=c.createLinearGradient(0,y,0,y+h)
  fill.addColorStop(0,a)
  fill.addColorStop(1,b)
  return fill
}
export function box(x,y,w,h,color,border,r=0,width=1) {
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  if(color){c.fillStyle=color;c.fill()}
  if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
}
export function path(color,width,...pts) {
  c.beginPath()
  c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1])
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  else {c.fillStyle=color;c.fill()}
}
export function text(value,x,y,size,color=cream,align='left',weight=600,serif=false,spacing=0) {
  c.font=weight+' '+size+'px '+(serif?'"Georgia","Noto Serif",serif':'Arial,sans-serif')
  c.fillStyle=color
  c.textAlign=align
  c.letterSpacing=spacing+'px'
  c.textBaseline='middle'
  c.fillText(value,x,y+.5)
  c.letterSpacing='0px'
}
export function label(value,x,y,color=gold,align='left',size=12,tracking=1.7) {
  text(value,x,y,size,color,align,700,false,tracking)
}
export function diamond(x,y,s,color=gold) {
  path(color,0,x,y-s,x+s,y,x,y+s,x-s,y)
}
export function divider(x,y,w,color='#62566a') {
  box(x,y,w,1,color)
  diamond(x+w/2,y+.5,3,color)
}
export function panel(x,y,w,h) {
  box(x,y,w,h,gradient(y,h,'#242c47','#181f35'),'#101325',7,3)
  box(x+.5,y+.5,w-1,h-1,null,'#84704f',6)
  box(x+4.5,y+4.5,w-9,h-9,null,'#ffffff12',3)
}
export function corners(x,y,w,h,s,color,width=3) {
  for(const i of [0,1]) for(const j of [0,1]) {
    const a=x+w*i,b=y+h*j
    path(color,width,a,b+(j?-s:s),a,b,a+(i?-s:s),b)
  }
}
export function crest(x,y,k=1) {
  c.save();c.translate(x,y);c.scale(k,k)
  for(const dir of [-1,1]) {
    c.save();c.scale(dir,1)
    for(let i=0;i<3;i++){
      const dx=14-i*2,dy=-6+i*6
      path(gold,0,dx,dy,36-i*5,dy-6,30-i*5,dy+1,dx,dy+4)
    }
    c.restore()
  }
  for(let i=0;i<8;i++){
    c.rotate(Math.PI/4)
    path(i%2?gold:'#f5ac4f',0,-4,-7,0,i%2?-22:-16,4,-7)
  }
  diamond(0,0,12,'#f7ac4a');diamond(0,0,9,'#22223f');diamond(0,0,6,'#ffeb94')
  c.restore()
}
const icons={
  atk:'M4 20L9 15M5 12L12 19M9 14L18 3L22 2L21 7L11 16',
  def:'M12 2L21 6L20 14Q18 20 12 22Q5 19 4 14L3 6Z M12 6V18',
  mov:'M3 6L10 12L3 18M12 6L19 12L12 18',
  range:'M12 4A8 8 0 1 1 11.99 4M12 1V7M12 17V23M1 12H7M17 12H23M11 12H13',
  flag:'M5 22V3Q10 0 14 4Q18 6 22 3V14Q17 17 13 14Q9 11 5 14',
  sound:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16M19 5Q25 12 19 19',
  mute:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15M22 9L16 15',
  star:'M12 1L15 9L22 12L15 15L12 23L9 15L2 12L9 9Z',
  heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
  wait:'M5 2H19M5 22H19M7 3V7L17 17V21M17 3V7L7 17V21',
  crown:'M4 17L2 5L8 10L12 2L16 10L22 5L20 17Z M5 21H19',
  back:'M10 4L3 11L10 18M3 11H15Q21 11 21 19',
  arrow:'M4 12H20M14 6L20 12L14 18',
  check:'M2 11L9 18L22 5',
  heal:'M9 2H15V9H22V15H15V22H9V15H2V9H9Z',
}
const paths=Object.fromEntries(Object.entries(icons).map(([id,d])=>[id,new Path2D(d)]))
export function icon(type,x,y,s=20,color=gold) {
  c.save()
  c.translate(x-s/2,y-s/2);c.scale(s/24,s/24)
  c.lineCap='round';c.lineJoin='round';c.lineWidth=2.2;c.strokeStyle=color
  c.stroke(paths[type])
  c.restore()
}
export function button(id,x,y,w,h,title,primary=false,symbol=null) {
  const over=zone(id,x,y,w,h)
  const a=primary?(over?'#ffefa7':'#ffe69b'):(over?'#435472':'#303d5b')
  const b=primary?(over?'#ffbd51':'#edaa48'):'#1e2841'
  const col=primary?'#352038':over?gold:cream
  box(x,y+3,w,h,'#0d1022',null,5)
  box(x+.5,y+.5,w-1,h-1,gradient(y,h,a,b),over?'#fff1b9':primary?'#fff2b7':'#85795f',5)
  if(primary) {
    box(x+4.5,y+4.5,w-9,h-9,null,'#91431e66',2)
    for(const dx of [13,w-13]) diamond(x+dx,y+h/2,3.5,'#aa6027')
  }
  const size=h>=54?21:h>=42?17:14
  text(title,x+w/2+(symbol?13:0),y+h/2,size,col,'center',700,primary)
  if(symbol) icon(symbol,x+w/2-c.measureText(title).width/2-10,y+h/2,size+2,col)
}
export function switches(g) {
  for(const [id,x] of [['sound',1163],['help',1217]]) {
    const over=zone(id,x,16,44,42)
    box(x+.5,16.5,43,41,over?'#444665':'#171e34d9',over?gold:'#746584',6)
    if(id==='help') text('?',x+22,37,22,gold,'center',700,true)
    else icon(g.mute?'mute':'sound',x+22,37)
  }
}
