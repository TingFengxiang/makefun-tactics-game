import {cols,rows,tile,land,key,distance,cells,living} from './data.js'

function neighbors({x,y}) {
  return [{x:x+1,y},{x:x-1,y},{x,y:y+1},{x,y:y-1}]
    .filter(p=>p.x>=0 && p.x<cols && p.y>=0 && p.y<rows)
}

// Weighted breadth-first search. Revisit a cell when a cheaper path opens.
// Allies allow passage, but cannot share a destination.
export function routes(g,u) {
  const occupied = new Map(living(g).filter(v=>v!==u).map(v=>[key(v),v]))
  const queue = [{x:u.x,y:u.y,cost:0,path:[]}]
  const best = new Map([[key(u),queue[0]]])
  for(const step of queue) {
    for(const p of neighbors(step)) {
      const block = occupied.get(key(p))
      if(block && block.enemy!==u.enemy) continue
      const cost = step.cost+land(p).cost
      if(cost>u.mov || cost>=(best.get(key(p))?.cost ?? Infinity)) continue
      const next = {...p,cost,path:[...step.path,p]}
      best.set(key(p),next)
      queue.push(next)
    }
  }
  for(const id of occupied.keys()) best.delete(id)
  return best
}

export const reach = (u,p=u) => u.max + Number(u.max>1 && tile(p)==='h')
export const inRange = (u,p,v) => distance(p,v)>=u.min && distance(p,v)<=reach(u,p)
export function coverage(u,moves) {
  const area = new Set()
  for(const p of moves.values()) {
    for(const v of cells) if(inRange(u,p,v) && isFinite(land(v).cost)) area.add(key(v))
  }
  return area
}
export const heals = u => u.job==='Cleric'
export function canTarget(u,v) {
  if(!v || u===v || v.hp<=0) return false
  return heals(u) ? v.enemy===u.enemy && v.hp<v.maxHP : v.enemy!==u.enemy
}
export function forecast(u,v,p=u,steps=0) {
  if(heals(u)) return {heal:true,dmg:Math.min(u.atk,v.maxHP-v.hp),hit:100,crit:0}
  const hill = tile(p)==='h', woods = tile(v)==='f'
  const hit = Math.min(100,u.hit+(hill?10:0)-(woods?10:0))
  let power=u.atk, crit=u.crit, guard=v.def+land(v).def
  if(v.job==='Knight' && v.hp>v.maxHP/2) guard+=3
  if(u.job==='Mage') guard=0
  if(u.job==='Rogue' && v.hp<v.maxHP) crit+=18
  if(u.job==='Cavalier' && steps>=3) power+=4
  if(u.job==='Warlord' && u.hp<=u.maxHP/2) power+=4
  if(u.job==='Archer' && distance(p,v)===reach(u,p)) crit+=15
  return {dmg:Math.max(1,power-guard),hit,crit}
}
// Predict retaliation after a normal hit (including the Warlord's Last stand).
export function counter(u,v,p=u,attack=forecast(u,v,p)) {
  if(heals(u)||heals(v)||!inRange(v,v,p)) return null
  const hp=v.hp>attack.dmg ? v.hp-attack.dmg : v.hp
  return forecast({...v,hp},{...u,x:p.x,y:p.y})
}
export function gainXP(u,amount) {
  if(u.enemy) return false
  u.xp+=amount
  if(u.xp<100) return false
  u.xp-=100
  u.level++
  u.atk+=2
  u.def++
  u.maxHP+=4
  u.hp+=4
  return true
}

// Reverse distance field to pursue around river bends and ramparts.
export function pursuit(goals) {
  const queue=goals.map(p=>({...p,cost:0}))
  const costs=new Map(queue.map(p=>[key(p),0]))
  for(const step of queue) {
    for(const p of neighbors(step)) {
      const cost=step.cost+land(step).cost
      if(cost>=(costs.get(key(p))??Infinity) || !isFinite(land(p).cost)) continue
      costs.set(key(p),cost)
      queue.push({...p,cost})
    }
  }
  return costs
}
