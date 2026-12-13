import {land,living,at} from './data.js'
import {heals,reach} from './rules.js'
import {sprite} from './sprites.js'
import {landscape} from './terrain.js'
import {panorama} from './skyline.js'
import {drawMap} from './map.js'
import {c,gold,cream,muted,blue,red,green,text,label,gradient,box,diamond,button,divider,crest,switches,panel,icon,zone,path} from './ui.js'

function portrait(u,x,y,size) {
  c.save()
  c.beginPath()
  c.roundRect(x,y,size,size,4)
  c.clip()
  box(x,y,size,size,gradient(y,size,u.enemy?'#59213d':'#1c396a',u.enemy?'#ce5946':'#328cd5'))
  for(let i=0;i<12;i++) {
    c.save();c.translate(x+size/2,y+size*.6);c.rotate(Math.PI/6*i)
    path('#ffeeb219',0,0,0,-size*.1,-size,size*.1,-size)
    c.restore()
  }
  c.translate(x+size/2,y)
  c.scale(u.enemy?-1:1,1)
  const s=size*(size>60?1.15:1.32)
  c.drawImage(sprite(u),-s/2,-size*.04,s,s)
  c.restore()
}
function header(g) {
  box(0,0,1280,70,gradient(0,70,'#242b47','#141b30'))
  box(0,69,1280,1,'#957852')
  crest(46,34,.91)
  text('DAWNBOUND',86,26,18,cream,'left',800,true)
  label('TACTICS',154,49,gold,'center',11,4)
  box(240,12,1,46,'#605368')
  const color=g.enemy?red:blue
  icon('flag',264,24,20,color)
  text(g.enemy?'Enemy Phase':'Player Phase',280,24,17,color,'left',700,true)
  label('TURN  '+String(g.turn).padStart(2,'0')+' / '+g.mode.limit,269,48,cream,'left',13,1.5)
  box(411,12,1,46,'#605368')
  label('TURN',451,26,muted,'center',11)
  label('ORDER',451,43,muted,'center',11)
  let x=489,hovered=null
  for(const side of [false,true]){
    for(const u of g.units.filter(v=>v.enemy===side)){
      const selected=g.selected===u||g.active===u,done=u.spent && (g.enemy===u.enemy || g.enemy)
      const over=u.hp>0 && !g.busy && !g.duel && zone('unit'+u.id,x,15,40,40)
      if(over) hovered={u,x:x+20}
      portrait(u,x,15,40)
      if(!u.hp) {
        box(x,15,40,40,'#0e1122dd')
        path('#a57078',2,x+13,28,x+27,42)
        path('#a57078',2,x+27,28,x+13,42)
      } else if(done) {
        box(x,15,40,40,'#091226ad')
        icon('check',x+20,36,20,green)
      }
      box(x+.5,15.5,39,39,null,!u.hp?'#454c66':selected?gold:over?cream:side?'#dd776d':'#649be5',4,selected?3:1)
      if(selected) diamond(x+20,60,4)
      x+=45
    }
    if(!side) {icon('mov',x+8,35,17,muted);x+=23}
  }
  switches(g)
  return hovered
}
const x=972,w=290,center=x+w/2
function mission(g) {
  panel(x,86,w,100)
  c.drawImage(panorama,245,60,360,165,x+3,89,w-6,94)
  const veil=c.createLinearGradient(x,0,x+w,0)
  veil.addColorStop(0,'#101730ff');veil.addColorStop(.5,'#161734db');veil.addColorStop(1,'#341d5144')
  box(x+3,89,w-6,94,veil)
  icon('flag',x+27,109,16,gold)
  label('OBJECTIVE',x+44,109)
  text('Defeat the Warlord',x+17,138,20,cream,'left',700,true)
  const count=living(g).filter(u=>u.enemy).length
  text(count+' / 8 enemies remain',x+18,165,14,'#e8c4b9')
}
function meter(x,y,w,h,value,total,color) {
  box(x,y,w,h,'#0b1022','#424860',3)
  const len=Math.round((w-4)*value/total)
  if(len>0) {
    box(x+2,y+2,len,h-4,color,null,1)
    box(x+2,y+2,len,2,'#ffffff4d')
  }
}
function description(str,x,y,width) {
  let line=''
  for(const word of str.split(' ')) {
    const next=line+' '+word
    if(next.length>width) {text(line.trim(),x,y,15,cream,'left',400);y+=19;line=''}
    line+=' '+word
  }
  text(line.trim(),x,y,15,cream,'left',400)
}
function info(g,u){
  panel(x,198,w,336)
  const color=u.enemy?red:blue
  portrait(u,x+17,216,82)
  box(x+17,216,82,82,null,color,4,1.5)
  label(u.job.toUpperCase(),x+116,226,color)
  text(u.name,x+115,255,27,cream,'left',700,true)
  text('Lv. '+u.level,x+116,285,14,gold)
  if(u.enemy) label('ENEMY',x+261,285,red,'right',11)
  else {
    text('XP',x+164,285,12,muted)
    meter(x+188,281,79,8,u.xp,100,'#bc8afa')
  }
  label('HP',x+17,322,green,'left',13,1)
  meter(x+49,315,146,14,u.hp,u.maxHP,u.hp/u.maxHP<.3?red:'#48cc92')
  text(u.hp+' / '+u.maxHP,x+271,322,15,cream,'right')
  divider(x+16,345,w-32)
  const range=u.min===reach(u)?u.min:u.min+'–'+reach(u)
  const stats=[['atk',u.atk],['def',u.def+land(u).def],['mov',u.mov],['range',range]]
  stats.forEach(([name,value],i)=>{
    const dx=x+47+i*65
    if(i) box(dx-33,361,1,51,'#40455f')
    icon(name,dx,371,21,[red,blue,green,gold][i])
    text(value,dx,397,20,cream,'center',700,true)
    label(name.toUpperCase(),dx,420,muted,'center',11,1)
  })
  box(x+13,439,w-26,82,'#10172c','#43405a',5)
  icon('star',x+34,460,18,gold)
  text(u.skill,x+51,460,17,gold,'left',700,true)
  description(u.description,x+26,484,34)
}
function terrainReadout(g) {
  const p=g.cursor||g.units[0],cell=land(p)
  panel(x,546,w,84)
  c.drawImage(landscape,p.x*36,p.y*36,36,36,x+14,559,58,58)
  box(x+14,559,58,58,null,'#aa9365',2)
  text(cell.name,x+86,568,18,cream,'left',700,true)
  label(String.fromCharCode(65+p.x)+(p.y+1),x+w-14,568,gold,'right',12)
  const cost=cell.cost
  const detail=isFinite(cost)?'Move '+cost+'    •    Def +'+cell.def:'Impassable'
  text(detail,x+86,cell.effect?590:598,14,muted)
  if(cell.effect) text(cell.effect,x+86,609,13,green)
}
function controls(g) {
  panel(x,642,w,92)
  const u=g.selected
  if(g.enemy || g.busy) {
    text(g.enemy?'Enemy acting…':'Resolving…',center,686,19,gold,'center',700,true)
    return
  }
  if(u && !u.enemy && !u.spent && g.origin){
    text(heals(u)?'Choose a wounded ally':'Choose a target or wait',center,664,15,cream,'center')
    button('cancel',x+13,683,127,38,'Undo',false,'back')
    button('wait',x+149,683,127,38,'Wait',false,'wait')
    return
  }
  if(u && (!u.spent || u.enemy)) {
    for(const [i,name] of ['Move',heals(u)?'Heal':'Attack'].entries()) {
      const a=x+22+i*93
      const col=i===0?'#238aff':heals(u)?green:'#ff5266'
      box(a,662,15,15,col+'bf',col,2)
      text(name,a+23,670,14)
    }
    if(!u.enemy) button('wait',x+203,653,73,34,'Wait')
    text(u.enemy?'Enemy threat range':'Choose a tile or target',center,708,16,muted,'center')
  } else {
    text(u?'Action spent':'Select a hero',center,674,20,cream,'center',700,true)
    text(g.ready().length+' heroes ready',center,707,15,muted,'center')
  }
}
function forecastPanel(g) {
  const {u,v,attack}=g.duel
  const lethal=!attack.heal && attack.dmg>=v.hp
  const reply=lethal && attack.hit===100 ? null : g.duel.reply
  panel(x,198,w,536)
  label(attack.heal?'HEALING':'COMBAT FORECAST',center,228,gold,'center',14,1.8)
  divider(x+17,251,w-34)
  const left=x+66,right=x+w-66
  icon(attack.heal?'heal':'atk',center,309,32,attack.heal?green:gold)
  for(const [a,unit] of [[left,u],[right,v]]) {
    portrait(unit,a-43,267,86)
    box(a-43,267,86,86,null,unit.enemy?red:blue,4,2)
    text(unit.name,a,376,19,cream,'center',700,true)
    label(unit.job.toUpperCase(),a,400,unit.enemy?red:blue,'center',11)
    const change=unit===v?(attack.heal?attack.dmg:-attack.dmg):attack.heal?Math.min(4,u.maxHP-u.hp):lethal?0:-(reply?.dmg??0)
    const after=Math.max(0,unit.hp+change)
    text(unit.hp+' → '+after,a,428,17,change<0?red:green,'center')
    meter(a-49,443,98,11,after,unit.maxHP,after?green:red)
  }
  label('HP',center,428,muted,'center',11)
  box(x+14,471,w-28,117,'#10172b','#47425c',5)
  for(const [i,[stat,title]] of [['dmg',attack.heal?'Heal':'Damage'],['hit','Hit'],['crit','Crit']].entries()) {
    const y=495+i*35
    text(title,center,y,15,muted,'center')
    for(const [a,data] of [[left,attack],[right,reply]]) {
      text(data ? data[stat]+(i?'%':''):'—',a,y,19,i===0?gold:cream,'center')
    }
  }
  let outcome=reply?'Counterattack if alive':'No counterattack'
  if(attack.heal) outcome='Sunwell  •  Self heal +'+Math.min(4,u.maxHP-u.hp)
  if(lethal) outcome=reply?'Counter only on a miss':attack.hit===100?'Lethal hit  •  No counter':'Lethal on hit'
  text(outcome,center,613,15,reply?red:green,'center')
  button('commit',x+16,638,w-32,48,attack.heal?'Confirm Heal':'Confirm Attack',true,attack.heal?'heal':'atk')
  button('cancel',x+16,693,w-32,30,'Cancel')
}
function footer(g) {
  let x=18
  for(const [key,name,w] of [['WASD','Cursor',57],['Enter','Confirm',51],['Esc','Back',39],['Tab','Cycle',39],['H','Guide',29],['R','Restart',29]]){
    box(x+.5,755.5,w,26,'#232b43','#575877',4)
    text(key,x+w/2,769,13,cream,'center',700)
    text(name,x+w+10,769,15,muted)
    x+=w+Math.ceil(c.measureText(name).width)+40
  }
  if(!g.busy && !g.duel) {
    const count=g.ready().length
    label(count+' READY',946,769,blue,'right',13)
    button('end',972,748,290,43,'End Turn   [E]',true,'mov')
  }
}
export function hud(g,t) {
  box(0,0,1280,800,'#101527')
  const hovered=header(g)
  drawMap(g,t)
  mission(g)
  if(g.duel) forecastPanel(g)
  else {
    info(g,g.active||g.selected||at(g,g.cursor??g.units[0])||g.ready()[0]||living(g)[0])
    terrainReadout(g)
    controls(g)
  }
  footer(g)
  if(hovered && !g.dialog){
    const {u,x}=hovered
    box(x-107,66,214,58,'#11182df7','#93835c',5)
    text(u.name+'  •  '+u.job,x,84,15,u.enemy?red:blue,'center')
    text('Lv. '+u.level+'    '+u.hp+' / '+u.maxHP+' HP',x,106,14,cream,'center')
  }
  if(g.message?.until>t){
    box(289,669,394,45,'#10152af5','#ab8252',6)
    text(g.message.text,486,692,17,gold,'center')
  }
  if(g.fx?.type==='banner'){
    const life=(t-g.fx.start)/g.fx.ms
    c.save()
    c.globalAlpha=Math.max(0,Math.min(1,life*6,(1-life)*5))
    box(0,328,1280,142,'#101328ef',gold)
    crest(338,398,1.5);crest(942,398,1.5)
    label('TURN  '+g.turn,640,364,gold,'center',16,4)
    text(g.enemy?'ENEMY PHASE':'PLAYER PHASE',640,416,42,g.enemy?red:blue,'center',700,true,3)
    c.restore()
  }
}
