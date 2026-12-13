import {panorama,dawn} from './skyline.js'
import {sprite} from './sprites.js'
import {modes,recruit,living} from './data.js'
import {c,gold,cream,muted,blue,red,text,label,gradient,box,diamond,button,divider,crest,switches,panel,icon,zone,path,buttons} from './ui.js'

const party=recruit(modes[1])
function fireworks(t) {
  for(const [x,y,r] of [[810,129,85],[1159,103,50],[927,60,37],[1167,326,74]]) {
    const phase=(t/2400+x*.03)%1
    c.save()
    c.globalAlpha=Math.sin(phase*Math.PI)
    for(let i=0;i<22;i++) {
      const a=i*2.4,d=(i%2?.73:1)*r*Math.sqrt(phase)
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d
      const fall=32*phase*phase
      const color=i%2?'#fffcef':'#ffd864'
      path(color,2,x+dx*.7,y+dy*.7+fall*.6,x+dx,y+dy+fall)
      diamond(x+dx,y+dy+fall,3,color)
    }
    c.restore()
  }
}
export function scene(g,t) {
  const title=g.screen==='title',victory=g.screen==='victory'
  c.drawImage(victory?dawn:panorama,0,0,1280,800)
  if(victory) fireworks(t)
  if(g.screen==='defeat') box(0,0,1280,800,'#2a1334a1')
  const shade=c.createLinearGradient(0,0,865,100)
  shade.addColorStop(0,'#090d29bb');shade.addColorStop(.5,'#18113596');shade.addColorStop(1,'#170f2a00')
  box(0,0,1280,800,shade)
  box(0,634,1280,166,gradient(634,166,'#16122e00','#090d22b3'))
  const x=417
  c.save()
  c.shadowColor='#170d2d';c.shadowBlur=12
  crest(x,110,2.3)
  for(const side of [-1,1]) {
    path(gold,1,x+side*93,111,x+side*221,111)
    diamond(x+side*224,111,4)
  }
  const word=title?'DAWNBOUND':victory?'VICTORY':'DEFEAT'
  const size=title?91:104
  for(let i=6;i>=0;i-=2) {
    const color=i ? i===2?'#b86935':'#24112d' : gradient(162,88,'#fffde8',victory||title?'#ffd380':'#ff9381')
    text(word,x,204+i,size,color,'center',800,true,title?1:6)
  }
  const subtitle=title?'TACTICS':victory?'EMBERKEEP FALLS':'THE KEEP STANDS'
  text(subtitle,x,293,title?32:21,gold,'center',700,true,title?14:5)
  for(const dir of [-1,1]) {
    path(gold,1.5,x+dir*170,293,x+dir*279,293)
    diamond(x+dir*170,293,5);diamond(x+dir*284,293,3)
  }
  c.restore()
  if(title) {
    box(x-195,359,390,135,'#111630e8','#bc9259',8)
    label('DIFFICULTY',x,382,gold,'center',13,3)
    for(const [i,mode] of modes.entries()) {
      const xx=x-180+i*122
      const over=zone('mode'+i,xx,400,116,47),selected=i===g.difficulty
      box(xx,400,116,47,selected?'#664137':over?'#374261':'#242c48',selected?gold:'#525270',5,selected?2:1)
      text(mode.name,xx+58,423,17,selected?gold:cream,'center',700,true)
    }
    text(modes[g.difficulty].hint,x,470,15,muted,'center',500)
    button('start',x-195,510,390,60,'Begin Battle',true,'atk')
  } else {
    panel(x-225,352,450,145)
    const lost=6-living(g).filter(u=>!u.enemy).length
    const slain=8-living(g).filter(u=>u.enemy).length
    text(victory?'Warlord Malric defeated':lost===6?'Your company has fallen':'Reinforcements reached the keep',x,382,19,cream,'center',700,true)
    divider(x-195,406,390)
    for(const [i,[name,value]] of [['TURNS',g.turn],['DEFEATED',slain+' / 8'],['ALLIES LOST',lost]].entries()) {
      const a=x+(i-1)*141
      text(value,a,436,25,gold,'center',700,true)
      label(name,a,472,muted,'center',12)
    }
    button('title',x-225,513,185,54,'Title Screen')
    button('start',x-28,513,253,54,'Play Again',true,'back')
  }
  for(let i=0;i<6;i++) {
    const u=(title?party:g.units)[[4,3,2,1,5,0][i]]
    const y=Math.round(Math.sin(0.0029*t+i)*2+Math.sin((39+i*48)/32)*7)
    c.globalAlpha=u.hp?1:.43
    c.drawImage(sprite(u),34+i*96,582+y,102,102)
    c.globalAlpha=1
    if(!title) label(u.hp?'LV. '+u.level:'LOST',85+i*96,703,u.hp?gold:muted,'center',12)
  }
  for(let i=0;i<100;i++){
    const x=(i*457.1+Math.sin(i+t*.0006)*16+t*.008)%1280
    const y=800-((t*(.009+i%4*.006)+i*337)%800)
    if(x>180 && x<660 && y>340 && y<586) continue
    c.globalAlpha=.5+.45*Math.sin(i+t*.003)
    diamond(x,y,1+i%3,'#ffdf71')
  }
  c.globalAlpha=1
  label(title?'ENTER   BEGIN BATTLE      •      H   FIELD GUIDE':g.mode.name.toUpperCase()+'   •   THE SIEGE OF EMBERKEEP',417,755,cream,'center',12,2)
  switches(g)
}
const guide=[
  ['Objective','Defeat Malric on the eastern throne before the turn limit.'],
  ['Move','Select a hero, then a blue tile. Allies allow passage.'],
  ['Act','Click a red target to preview an attack or a wounded ally to heal.'],
  ['Commit','Confirm the forecast, or wait to hold position. Esc undoes a move.'],
  ['Combat','Survivors counter in range. Critical hits deal double damage.'],
  ['Growth','Earn 100 XP per kill. Each level adds 4 HP, 2 ATK and 1 DEF.'],
  ['Terrain','Forests grant cover. Hills extend ranged attacks and healing.'],
  ['Recovery','Start a phase in a village for +6 HP or on the throne for +3 HP.'],
  ['Turn order','Choose allies in any order. Enemies act from left to right.'],
]
export function modal(g) {
  buttons.length=0
  box(0,0,1280,800,'#080b1bc9')
  if(g.dialog==='help'){
    panel(235,80,810,640)
    crest(387,134,1.2);crest(893,134,1.2)
    text('Field Guide',640,132,34,gold,'center',700,true)
    divider(274,176,732)
    guide.forEach(([name,line],i)=>{
      text(name,275,211+i*38,16,blue)
      text(line,407,211+i*38,16,cream,'left',500)
    })
    divider(274,546,732)
    text('WASD / Arrows   Move cursor      Enter   Select & confirm      Tab   Cycle heroes',640,575,16,cream,'center')
    text('Esc   Back      E   End turn      R   Restart      M   Sound      H   Guide',640,607,16,cream,'center')
    button('cancel',515,641,250,50,'Return',true)
  } else {
    panel(382,274,516,252)
    const restart=g.dialog==='restart'
    text(restart?'Restart battle?':'End player phase?',640,333,29,cream,'center',700,true)
    text(restart?'Progress in this battle will be lost.':'All remaining heroes will wait.',640,384,17,muted,'center')
    button('cancel',414,432,202,53,'Cancel')
    button('accept',634,432,230,53,restart?'Restart':'End Turn',true)
  }
}
