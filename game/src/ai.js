import {land,key,living,distance} from './data.js'
import {routes,heals,canTarget,inRange,forecast,counter,pursuit} from './rules.js'

export function bestStrike(u,v,options) {
  if(!canTarget(u,v)) return null
  let best=null
  for(const p of options.values()) {
    if(!inRange(u,p,v)) continue
    const attack=forecast(u,v,p,p.path.length)
    const reply=counter(u,v,p,attack)
    const {dmg,crit,hit,heal}=attack
    const kill=!heal && dmg>=v.hp
    const risk=reply ? reply.dmg*reply.hit/100 : 0
    const score=hit/100*(Math.min(v.hp,dmg)*(1+crit/100)+(kill?40:0))
      +land(p).def*0.8-p.cost*0.12-risk*(kill?0.05:0.45)
      +(heal?dmg+(v.job==='Warlord'?6:0):0)
    if(!best || score>best.score) best={p,v,score}
  }
  return best
}

export function plan(g,u) {
  const options=routes(g,u)
  const army=living(g)
  const actions=army.map(v=>bestStrike(u,v,options)).filter(Boolean)
  if(actions.length) return actions.sort((a,b)=>b.score-a.score)[0]
  const hold={p:options.get(key(u))}
  if(!u.mov) return hold
  const goals=army.filter(v=>heals(u) ? v.enemy===u.enemy && v!==u : v.enemy!==u.enemy)
  if(heals(u) && goals.some(v=>distance(v,u)===1)) return hold
  const field=pursuit(goals)
  // Keep the palace guard in reserve until the bridges are contested.
  if(u.name==='Bram' && g.turn<4 && field.get(key(u))>5) return hold
  const cost=p=>field.get(key(p))-land(p).def*0.27+p.cost*0.02
  return {p:[...options.values()].sort((a,b)=>cost(a)-cost(b))[0]}
}
