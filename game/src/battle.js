import {modes,recruit,randomSource,key,tile,at,living,distance} from './data.js'
import {routes,coverage,inRange,heals,canTarget,forecast,counter,gainXP} from './rules.js'
import {plan,bestStrike} from './ai.js'

const tunes={
  pick:[523,784], undo:[440,330], hit:[148,78], crit:[278,185,98], heal:[523,659,784],
  victory:[392,523,659,784,1047], defeat:[392,370,294,196], player:[392,523,784], enemy:[294,220,147],
}
let audio
export function sound(g,cue) {
  if(g.mute || g.fast || !window.AudioContext) return
  audio??=new AudioContext()
  if(audio.state==='suspended') audio.resume()
  tunes[cue].forEach((freq,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.082
    osc.type='triangle'
    osc.frequency.value=freq
    gain.gain.setValueAtTime(.09,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.24)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t+.26)
  })
}
export class Battle {
  constructor(){
    this.screen='title'
    this.difficulty=1
    this.mute=false
    this.fast=false
    this.busy=false
    this.dialog=null
  }
  async start() {
    this.mode=modes[this.difficulty]
    this.units=recruit(this.mode)
    this.roll=randomSource(731)
    this.screen='battle'
    this.turn=1
    this.dialog=null
    this.message=null
    this.floats=[]
    this.busy=true
    await this.phase(false)
  }
  async animate(type,ms,props={}) {
    this.fx={type,ms,start:performance.now(),...props}
    if(!this.fast) await new Promise(resolve=>setTimeout(resolve,ms))
    this.fx=null
  }
  note(text) {
    this.message={text,until:performance.now()+1700}
  }
  pop(u,text,color,offset=0) {
    this.floats.push({x:u.x,y:u.y,text,color,offset,start:performance.now()})
  }
  focus(p) {
    this.cursor={x:p.x,y:p.y}
  }
  clear() {
    this.selected=null
    this.origin=null
    this.duel=null
    this.moves=new Map()
    this.range=new Set()
    this.message=null
  }
  select(u) {
    this.clear()
    this.focus(u)
    this.selected=u
    if(!u.spent || u.enemy) {
      this.moves=routes(this,u)
      this.range=coverage(u,this.moves)
    }
  }
  ready() {
    return living(this).filter(u=>!u.enemy&&!u.spent)
  }
  cycle(back=false) {
    if(this.duel || this.origin) return
    const list=this.ready()
    if(!list.length) return
    const index=list.indexOf(this.selected)
    this.select(list[index<0?0:(index+(back?-1:1)+list.length)%list.length])
    sound(this,'pick')
  }
  cancel() {
    sound(this,'undo')
    if(this.dialog) {this.dialog=null;return}
    if(this.duel) {
      this.duel=null
      this.focus(this.selected)
    } else if(this.origin) {
      this.focus(this.origin)
      this.selected.x=this.origin.x
      this.selected.y=this.origin.y
      this.select(this.selected)
    } else this.clear()
  }
  preview(v) {
    const u=this.selected
    this.focus(v)
    const attack=forecast(u,v,u,this.origin?.steps)
    this.duel={u,v,attack,reply:counter(u,v,u,attack)}
    sound(this,'pick')
  }
  async move(u,p) {
    if(!p.path.length) return
    await this.animate('move',p.path.length*108,{unit:u,path:[{x:u.x,y:u.y},...p.path]})
    u.x=p.x
    u.y=p.y
  }
  async position(p) {
    this.busy=true
    const u=this.selected
    this.origin={x:u.x,y:u.y,steps:p.path.length}
    this.moves.clear()
    this.range.clear()
    await this.move(u,p)
    this.range=coverage(u,[u])
    this.focus(u)
    this.busy=false
  }
  async choose(p) {
    if(this.busy||this.dialog||this.screen!=='battle') return
    if(this.duel) {
      if(distance(p,this.duel.v)===0) await this.commit()
      return
    }
    const v=at(this,p),u=this.selected
    this.focus(p)
    if(u && !u.enemy && !u.spent) {
      if(canTarget(u,v)) {
        if(this.origin) {
          if(inRange(u,u,v)) this.preview(v)
          else this.note('Out of range  •  Esc to undo move')
          return
        }
        const action=bestStrike(u,v,this.moves)
        if(action) {
          if(action.p.cost) await this.position(action.p)
          this.preview(v)
          return
        }
      }
      if(v===u) {
        if(this.origin) await this.commit()
        else await this.position(this.moves.get(key(p)))
        return
      }
      if(this.origin) {
        this.note('Choose a target, wait or undo')
        return
      }
      if(this.moves.has(key(p))) {
        await this.position(this.moves.get(key(p)))
        return
      }
    }
    if(v){this.select(v);sound(this,'pick')}
    else if(!u || u.enemy || u.spent) this.clear()
    else this.note('Choose a blue tile to move')
  }
  async strike(u,v,steps=0) {
    const stats=forecast(u,v,u,steps)
    const {heal,dmg,hit,crit}=stats
    await this.animate('attack',210,{unit:u,target:v,heal})
    const missed=this.roll()*100>=hit, critical=!missed && this.roll()*100<crit
    const amount=critical?dmg*2:dmg
    if(missed) {
      this.pop(v,'MISS','#ffffff')
      sound(this,'undo')
    } else if(heal) {
      v.hp+=amount
      const self=Math.min(4,u.maxHP-u.hp)
      u.hp+=self
      if(self) this.pop(u,'+'+self,'#69ffbc')
      this.pop(v,'+'+amount,'#69ffbc')
      sound(this,'heal')
    } else {
      v.hp=Math.max(0,v.hp-amount)
      this.pop(v,(critical?'CRIT!  ':'')+'−'+amount,critical?'#ffdf68':'#fff2e0')
      sound(this,critical?'crit':'hit')
    }
    await this.animate('impact',440,{unit:v,heal,missed,critical,magic:u.job==='Mage'})
    return missed?0:!v.hp?100:heal?35:25
  }
  async resolve(u,v,steps) {
    const xp=await this.strike(u,v,steps)
    const retaliation=v.hp && !heals(u) && !heals(v) && inRange(v,v,u)
    const replyXP=retaliation ? await this.strike(v,u) : 0
    for(const [unit,amount] of [[u,xp],[v,replyXP]]) {
      if(unit.hp && gainXP(unit,amount)) this.pop(unit,'LEVEL UP!','#ffdb59',24)
    }
    if(!this.units.some(a=>a.hp && a.job==='Warlord')) return this.finish(true)
    if(!living(this).some(a=>!a.enemy)) return this.finish(false)
    return false
  }
  async finish(victory) {
    await this.animate('pause',450)
    this.screen=victory?'victory':'defeat'
    this.busy=false
    this.clear()
    sound(this,this.screen)
    return true
  }
  async commit() {
    const u=this.selected
    if(!u||u.spent||u.enemy||this.busy) return
    this.busy=true
    const v=this.duel?.v,steps=this.origin?.steps??0
    this.clear()
    this.active=u
    if(v && await this.resolve(u,v,steps)) return
    u.spent=true
    this.active=null
    if(!this.ready().length) await this.phase(true)
    else {
      this.busy=false
      this.select(this.ready()[0])
    }
  }
  async phase(enemy) {
    this.clear()
    this.active=null
    this.busy=true
    this.enemy=enemy
    const members=living(this).filter(u=>u.enemy===enemy)
    if(enemy) for(const u of this.ready()) u.spent=true
    for(const u of members) u.spent=false
    sound(this,enemy?'enemy':'player')
    await this.animate('banner',880)
    for(const u of members) {
      const amount=Math.min(u.maxHP-u.hp,tile(u)==='t'?3:tile(u)==='v'?6:0)
      if(amount) {
        this.pop(u,'+'+amount,'#7bffa6')
        u.hp+=amount
      }
    }
    if(!enemy) {
      this.select(this.ready()[0])
      this.busy=false
      return
    }
    for(const u of members) {
      if(!u.hp) continue
      this.active=u
      const {p,v}=plan(this,u)
      this.focus(p)
      await this.animate('think',210)
      await this.move(u,p)
      if(v && await this.resolve(u,v,p.path.length)) return
      u.spent=true
    }
    if(this.turn>=this.mode.limit) return this.finish(false)
    this.turn++
    await this.phase(false)
  }
}
