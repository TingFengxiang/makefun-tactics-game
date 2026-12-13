// Small integer raster primitives for the map, character sheets and skyline.
export function surface(w,h) {
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  const ctx=c.getContext('2d')
  ctx.imageSmoothingEnabled=false
  return ctx
}
export function brush(ctx) {
  function box(color,x,y,w=1,h=1) {
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function line(color,x,y,endX,endY,size=1) {
    const n=Math.max(1, Math.ceil(Math.max(Math.abs(endX-x),Math.abs(endY-y))))
    for(let i=0;i<=n;i++) box(color,x+(endX-x)*i/n,y+(endY-y)*i/n,size,size)
  }
  function oval(color,x,y,rx,ry=rx) {
    for(let i=-ry;i<=ry;i++) {
      const w=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)))
      box(color,x-w,y+i,w*2+1)
    }
  }
  function poly(color,...points) {
    const ys=points.filter((_,i)=>i%2)
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const cuts=[]
      for(let i=0;i<points.length;i+=2) {
        const j=(i+2)%points.length
        const a=points[i+1],b=points[j+1]
        if((a<=y && y<b)||(a>y && y>=b))
          cuts.push(points[i]+(points[j]-points[i])*(y-a)/(b-a))
      }
      cuts.sort((a,b)=>a-b)
      for(let i=0;i<cuts.length;i+=2) box(color,cuts[i],y,Math.round(cuts[i+1])-Math.round(cuts[i])+1)
    }
  }
  return {box,line,oval,poly}
}
