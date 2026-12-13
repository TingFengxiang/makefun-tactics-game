import {landscape} from './terrain.js'
import {sprite} from './sprites.js'
import {cells,cols,rows,tile,at,key,living} from './data.js'
import {heals} from './rules.js'
import {bestStrike} from './ai.js'
import {c,box,text,cream,gold,red,blue,green,diamond,icon,path,corners} from './ui.js'

export const X=18,Y=86,S=72,W=S*cols,H=S*rows
const cx=p=>p.x*S+S/2,cy=p=>p.y*S+S/2
const rim='#ffdf5a'
function rangeTiles(g) {
  const u=g.selected
  if(!u || g.duel) return
  const healing=heals(u)
  const allies=new Set(living(g).filter(v=>v.enemy===u.enemy).map(key))
  const type=p=>{
    if(g.moves.has(key(p))) return 1
    if(!g.range.has(key(p))) return 0
    if(!healing && allies.has(key(p))) return g.origin?0:1
    return 2
  }
  for(const p of cells) {
    const group=type(p)
    if(!group) continue
    const x=p.x*S,y=p.y*S
    const move=group===1
    const color=move?'#75eaff':healing?'#96ffbb':'#ff9181'
    const fill=move?'#007bffa6':healing?'#00c58485':'#ff194d99'
    box(x,y,S,S,fill)
    box(x+1.5,y+1.5,S-3,S-3,null,move?'#8debffaa':healing?'#acffb8b3':'#ffa179ce')
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      if((p.x+dx>=0 && p.x+dx<cols) && type({x:p.x+dx,y:p.y+dy})===group) continue
      const a=x+35+33*dx,b=y+35+33*dy
      box(dx?a:x,dy?b:y,dx?3:S,dy?3:S,color)
    }
  }
}
function route(g) {
  if(!g.selected || g.duel || g.origin || !g.cursor || g.selected.enemy) return
  const target=at(g,g.cursor)
  const next=target ? bestStrike(g.selected,target,g.moves)?.p : g.moves.get(key(g.cursor))
  if(!next?.path.length) return
  const points=[g.selected,...next.path].flatMap(p=>[cx(p),cy(p)])
  c.lineJoin='round';c.lineCap='round'
  path('#132950bb',10,...points)
  path('#fff9c4',5,...points)
  c.lineJoin='miter';c.lineCap='butt'
  const [x,y]=points.slice(-2)
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(y-points.at(-3),x-points.at(-4)))
  path('#16366e',0,15,0,-9,-15,-5,0,-9,15)
  path('#fff9c4',0,10,0,-6,-10,-3,0,-6,10)
  c.restore()
}
function soldier(g,u,t,ratio) {
  const fx=g.fx,acting=fx?.unit===u
  const selected=g.selected===u||g.active===u
  const target=g.duel?.v===u
  let x=cx(u), y=cy(u)
  const idle=Math.round(Math.sin(.0036*t+u.id*3)*1.25)
  if(acting && fx.type==='move') {
    const step=ratio*(fx.path.length-1)
    const i=Math.min(Math.floor(step),fx.path.length-2),a=fx.path[i],b=fx.path[i+1]
    x=cx(a)+(cx(b)-cx(a))*(step-i)
    y=cy(a)+(cy(b)-cy(a))*(step-i)-Math.abs(Math.sin(step*Math.PI))*5
  }
  if(acting && fx.type==='attack') {
    const a=Math.atan2(fx.target.y-u.y,fx.target.x-u.x),d=Math.sin(ratio*Math.PI)*24
    x+=d*Math.cos(a);y+=d*Math.sin(a)
    if(fx.heal || u.max>1) {
      const px=x+(cx(fx.target)-x)*ratio,py=y+(cy(fx.target)-y)*ratio
      diamond(px,py,12,fx.heal?green:u.job==='Mage'?'#cd74ff':gold);diamond(px,py,7,cream)
    }
  }
  if(acting && fx.type==='impact' && !fx.heal) x+=Math.sin(ratio*23)*(1-ratio)*8
  x=Math.round(x);y=Math.round(y)
  if(selected || target) {
    box(x-35,y-35,70,70,target?'#f8334666':'#ffca4766')
    corners(x-33,y-33,66,66,17,'#322340',7)
    corners(x-33,y-33,66,66,17,target?red:rim,4)
  }
  const done=u.spent && (u.enemy===g.enemy || g.enemy)
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.ellipse(0,20,28,9,0,0,2*Math.PI)
  c.fillStyle='#10133194';c.fill()
  if(done) c.globalAlpha=.64
  if(u.enemy) c.scale(-1,1)
  if(acting && fx.type==='impact') {
    if(!fx.missed && ratio<.4) c.filter='brightness(2.6)'
    if(!u.hp) c.globalAlpha=1-ratio
  }
  c.drawImage(sprite(u),-34,-40+idle,68,68)
  c.restore()
  if(!u.hp) return
  const width=46
  box(x-25,y+23,50,9,'#15162b','#15162b',3)
  box(x-23,y+25,width,5,'#4f3442')
  const hp=Math.ceil(width*u.hp/u.maxHP)
  box(x-23,y+25,hp,5,u.enemy?'#fc4149':'#269fff')
  box(x-23,y+25,hp,2,u.enemy?'#ff9c7a':'#85f9ff')
  if(u.job==='Warlord'){
    diamond(x,y-45,15,'#521b35')
    icon('crown',x,y-46,19,gold)
  } else if(selected && !g.duel && y>45) {
    path('#34223b',0,x-12,y-49+idle,x+12,y-49+idle,x,y-36+idle)
    path(rim,0,x-9,y-48+idle,x+9,y-48+idle,x,y-39+idle)
  }
  if(done) {
    box(x+16,y+14,17,17,'#111832',null,5)
    icon('check',x+24,y+22,13,green)
  }
  if(g.selected && !g.duel && g.range.has(key(u)) && u!==g.selected &&
     (heals(g.selected)?u.enemy===g.selected.enemy && u.hp<u.maxHP:u.enemy!==g.selected.enemy)) {
    const heal=heals(g.selected)
    box(x-33,y-32,23,23,heal?'#186a56':'#952138',cream,12)
    icon(heal?'heal':'range',x-21,y-20,16,cream)
  }
}
function impact(fx,ratio) {
  if(fx?.type!=='impact'||fx.missed) return
  const color=fx.heal?green:fx.magic?'#ee8aff':fx.critical?gold:cream
  const x=cx(fx.unit),y=cy(fx.unit)
  c.save()
  c.globalAlpha=1-ratio
  for(let i=0;i<15;i++) {
    const radius=(32+i%4*11)*Math.sqrt(ratio)
    const a=i*2.4
    const dx=Math.cos(a)*radius,dy=Math.sin(a)*radius
    if(fx.heal) icon('heal',x+dx*.55,y+dy*.45-ratio*25,9,color)
    else {
      path(color,3,x+dx*.5,y+dy*.5,x+dx,y+dy)
      diamond(x+dx,y+dy,3,cream)
    }
  }
  c.restore()
}
function aim({u,v,attack},t) {
  const color=attack.heal?green:'#fff3ac'
  const x=cx(u),y=cy(u),dx=cx(v)-x,dy=cy(v)-y
  const bend=y>68 && cy(v)>68 ? -1 : 1
  const lift=Math.abs(dx)>S ? 58*bend : 0
  const arc=f=>[x+dx*f,y+dy*f+4*lift*f*(1-f)]
  const points=[]
  for(let i=0;i<=20;i++) points.push(...arc(i/20))
  c.save()
  path('#2818339c',6,...points)
  c.setLineDash([7,5])
  c.lineDashOffset=-t*.04
  path(color,3,...points)
  c.restore()
  const [a,b]=arc(.5)
  diamond(a,b,17,'#2a1932')
  diamond(a,b,15,attack.heal?'#186a56':'#982640')
  icon(attack.heal?'heal':'atk',a,b,17,cream)
}
export function drawMap(g,t) {
  box(X-5,Y-5,W+10,H+10,'#171727','#a48a55',3)
  c.save()
  c.translate(X,Y)
  c.beginPath();c.rect(0,0,W,H);c.clip()
  c.drawImage(landscape,0,0,W,H)
  for(const p of cells) {
    const x=p.x*S,y=p.y*S
    if(tile(p)==='~') {
      for(let i=0;i<7;i++){
        const time=t*.0016+i*11+key(p)
        box(x+18+(i*19)%38+6*Math.sin(time),y+5+(i*23)%60,5+4*Math.cos(time),2,'#a2fffaac')
      }
    }
    box(x+.5,y+.5,S-1,S-1,null,'#20263b50')
    box(x+1.5,y+1.5,S-3,S-3,null,'#fffee132')
  }
  rangeTiles(g)
  route(g)
  if(g.cursor && !g.busy && !g.duel && (!g.selected || key(g.cursor)!==key(g.selected))) {
    const x=g.cursor.x*S,y=g.cursor.y*S
    box(x+2,y+2,S-4,S-4,'#fffee827','#fffdea',0,2)
    corners(x+4,y+4,S-8,S-8,13,'white',4)
  }
  if(g.duel) {
    box(0,0,W,H,'#12153433')
    aim(g.duel,t)
  }
  const ratio=g.fx?Math.min(1,(t-g.fx.start)/g.fx.ms):0
  const army=living(g)
  const top=g.fx?.unit||g.selected
  for(const u of army) if(u!==top) soldier(g,u,t,ratio)
  if(army.includes(top)||g.fx?.type==='impact') soldier(g,top,t,ratio)
  impact(g.fx,ratio)
  c.restore()
  corners(X-4,Y-4,W+8,H+8,18,gold,3)
  g.floats=g.floats.filter(f=>t-f.start<940)
  for(const f of g.floats) {
    const life=(t-f.start)/940
    c.save()
    c.globalAlpha=Math.min(1,(1-life)*3)
    c.shadowColor='#11112a';c.shadowBlur=4
    for(let i=0;i<4;i++) text(f.text,X+cx(f),Math.max(88,Y+cy(f)-27-45*life-f.offset),25,f.color,'center',900)
    c.restore()
  }
}
