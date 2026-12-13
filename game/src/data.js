// The two approaches to Emberkeep share a river, but have different cover.
export const board = [
  'ff..h.~~..hff',
  '.f...f~.hf..f',
  'h.....=....h.',
  '...f..~.f.#..',
  '.v...~~...dt.',
  '...h.~..h.#..',
  'f....=...f..h',
  '.f..f~.f...vf',
  'hh..~~..ff..f',
]
export const cols = board[0].length, rows = board.length
export const terrain = {
  '.': {name:'Plains', cost:1, def:0},
  d: {name:'Court', cost:1, def:0},
  f: {name:'Forest', cost:2, def:2, effect:'+10 evade'},
  h: {name:'Hills', cost:2, def:1, effect:'+1 ranged reach, +10 hit'},
  '~': {name:'River', cost:Infinity},
  '=': {name:'Bridge', cost:1, def:0},
  '#': {name:'Rampart', cost:Infinity},
  v: {name:'Village', cost:1, def:1, effect:'+6 HP each phase'},
  t: {name:'Throne', cost:1, def:2, effect:'+3 HP each phase'},
}
export const modes = [
  {name:'Story', limit:20, hp:-4, power:-2, hint:'Weaker foes  •  20 turns'},
  {name:'Normal', limit:16, hp:0, power:0, hint:'Standard forces  •  16 turns'},
  {name:'Veteran', limit:12, hp:3, power:1, hint:'Stronger foes  •  12 turns'},
]
const classes = {
  Knight: [35,13,7,4,1,1,92,6,'Bulwark','Blocks 3 extra damage while above half HP.'],
  Archer: [24,12,3,4,2,3,92,12,'Deadeye','Gains 15 crit at maximum range.'],
  Mage: [20,12,2,4,1,2,98,8,'Starfire','Magic ignores armor and terrain defense.'],
  Cleric: [23,14,3,4,1,2,100,0,'Sunwell','Heals an ally and restores 4 HP to self.'],
  Cavalier: [30,12,5,6,1,1,90,8,'Charge','Deals +4 damage after moving 3 or more tiles.'],
  Rogue: [23,11,3,5,1,1,96,32,'Ambush','Gains 18 crit against wounded enemies.'],
  Warlord: [42,15,6,0,1,2,92,10,'Last stand','Gains 4 attack at half HP or below.'],
}
const roster = [
  ['Rowan','Knight',3,4], ['Lyra','Archer',2,3], ['Iris','Mage',2,5],
  ['Mira','Cleric',1,4], ['Finn','Cavalier',2,1], ['Ash','Rogue',2,7],
  ['Rook','Knight',7,2], ['Vex','Rogue',7,6], ['Hawk','Archer',9,1],
  ['Garr','Cavalier',10,7], ['Hex','Mage',9,5], ['Bram','Knight',10,4],
  ['Eris','Cleric',12,3], ['Malric','Warlord',11,4],
]
export function recruit(mode) {
  return roster.map(([name,job,x,y],id) => {
    const [hp,atk,def,mov,min,max,hit,crit,skill,description] = classes[job]
    const enemy = id >= 6
    const maxHP = hp + (enemy ? mode.hp - (job==='Warlord'?0:6) : 0)
    return {id,name,job,x,y,enemy,maxHP,hp:maxHP,atk:atk+(enemy ? mode.power-1 : 0),
      def,mov,min,max,hit,crit,skill,description,level:1,xp:0,spent:false}
  })
}
export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed / 4294967296
  }
}
export const tile = p => board[p.y]?.[p.x]
export const land = p => terrain[tile(p)]
export const key = p => p.y*cols+p.x
export const distance = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
export const cells = board.flatMap((row,y)=>[...row].map((_,x)=>({x,y})))
export const living = g => g.units.filter(u=>u.hp>0)
export const at = (g,p) => living(g).find(u=>distance(u,p)===0)
