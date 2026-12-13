import {Battle,sound} from './battle.js'
import {rows,cols} from './data.js'
import {X,Y,W,H,S} from './map.js'
import {hud} from './hud.js'
import {scene,modal} from './menu.js'
import {buttons,mouse,canvas,inside} from './ui.js'

const g=new Battle()
window.__game=g

function command(id) {
  if(id==='sound') {
    g.mute=!g.mute
    sound(g,'pick')
    return
  }
  if(g.busy) return
  if(id==='help') {g.dialog=g.dialog?null:'help';return}
  if(id==='cancel') {g.cancel();return}
  if(g.dialog) {
    if(id==='accept') {
      const kind=g.dialog
      g.dialog=null
      if(kind==='restart') g.start()
      if(kind==='end') g.phase(true)
    }
    return
  }
  if(id==='start') {g.start();return}
  if(id==='title') {g.screen='title';return}
  if(id.startsWith('mode')){
    g.difficulty=Number(id.at(-1))
    sound(g,'pick')
    return
  }
  if(g.screen!=='battle') return
  if(id==='restart') g.dialog='restart'
  if(id==='commit') g.commit()
  if(g.duel) return
  if(id.startsWith('unit')) g.choose(g.units[Number(id.slice(4))])
  if(id==='end') g.dialog='end'
  if(id==='wait') g.commit()
}

function pointer(e) {
  const r=canvas.getBoundingClientRect()
  mouse.x=(e.clientX-r.left)*1280/r.width
  mouse.y=(e.clientY-r.top)*800/r.height
}
const hovered=()=>buttons.find(b=>inside(mouse,b.x,b.y,b.w,b.h))
const onMap=()=>!g.dialog && g.screen==='battle' && inside(mouse,X,Y,W,H)
const square=()=>({x:Math.floor((mouse.x-X)/S),y:Math.floor((mouse.y-Y)/S)})
canvas.addEventListener('pointermove',e=>{
  pointer(e)
  if(onMap()&&!g.busy&&!g.duel) g.focus(square())
})
canvas.addEventListener('pointerdown',e=>{
  pointer(e)
  if(e.button===2) return command('cancel')
  if(e.button!==0) return
  const button=hovered()
  if(button) command(button.id)
  else if(onMap()) g.choose(square())
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())

const dirs={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}
const arrows={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey) return
  const raw=e.key.toLowerCase(),k=arrows[raw]||raw
  e.preventDefault()
  if(e.repeat&&!dirs[k]) return
  if(k==='m') return command('sound')
  if(g.busy) return
  if(k==='h'||k==='?') return command('help')
  if(g.dialog) {
    if(k==='escape'||g.dialog==='help'&&k==='enter') command('cancel')
    else if(k==='enter') command('accept')
    return
  }
  if(g.screen!=='battle'){
    if(k==='enter'||k===' '||k==='r') command('start')
    if(k==='escape') command('title')
    if(dirs[k] && g.screen==='title') command('mode'+((g.difficulty+3+dirs[k][0]+dirs[k][1])%3))
    return
  }
  if(k==='escape') command('cancel')
  if(k==='r') command('restart')
  if(k==='e') command('end')
  if(g.duel) {
    if(k==='enter'||k===' ') command('commit')
    return
  }
  if(k==='tab') g.cycle(e.shiftKey)
  if(k==='enter'||k===' ') g.choose(g.cursor)
  if(dirs[k]){
    const [dx,dy]=dirs[k]
    g.focus({x:Math.max(0,Math.min(cols-1,g.cursor.x+dx)),y:Math.max(0,Math.min(rows-1,g.cursor.y+dy))})
  }
})

function draw() {
  buttons.length=0
  const t=performance.now()
  if(g.screen==='battle') hud(g,t)
  else scene(g,t)
  if(g.dialog) modal(g)
  canvas.style.cursor=hovered()||onMap()?'pointer':'default'
  requestAnimationFrame(draw)
}
draw()
