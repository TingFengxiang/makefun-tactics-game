import {brush,surface} from './pixel.js'

const ink='#16132c', snow='#fff9de', gold='#ffbf43', sun='#fff18b'
const cache=new Map()
export function sprite(u) {
  const id=u.job+u.enemy
  if(!cache.has(id)) cache.set(id,paint(u.job,u.enemy))
  return cache.get(id)
}

function paint(job,enemy) {
  const ctx=surface(34,34)
  const {box:b,oval:o,poly:p,line:l}=brush(ctx)
  const boss=job==='Warlord', rider=job==='Cavalier', armored=job==='Knight'||boss||rider
  const archer=job==='Archer', mage=job==='Mage', nun=job==='Cleric', rogue=job==='Rogue'
  const [dark,mid,light,shine]=enemy
    ? ['#621c42','#c62b46','#ff5745','#ffab69']
    : ['#242566','#2357bf','#249fff','#8cffff']
  const [shade,steel,silver,glint]=enemy
    ? ['#382344','#634562','#a5747a','#ffcd97']
    : ['#353665','#7485b3','#c4dcf3','#fffdf0']
  const [hem,cloth,fold,trim]=nun ? ['#685385','#bbb4dd','#fff5d9','#ffffff']
    : enemy ? [dark,mid,light,shine]
    : archer ? ['#0e4559','#167677','#38c693','#a6f788']
    : mage ? ['#432979','#8642c2','#bd72fc','#fdb8ff']
    : rogue ? ['#242344','#3a3e69','#566197','#adb6f2'] : [dark,mid,light,shine]
  // Cloak and boots
  p(dark,12,15,20,17,16,27,3,28,6,25,3,25)
  p(mid,12,16,15,20,10,25,4,26,7,24,5,24)
  l(light,5,24,10,21)
  if(!rider) {
    b(ink,9,23,13,6)
    b(ink,9,28,6,3);b(ink,18,28,6,3)
    b(steel,10,27,4,2);b(steel,18,27,4,2)
    b(armored?silver:gold,10,27,3);b(armored?silver:gold,18,27,3)
    b(ink,15,28,2,3)
    if(nun||mage) {
      p(hem,11,20,20,20,24,29,7,29)
      p(cloth,12,20,19,20,21,28,9,28)
      p(fold,13,22,16,21,14,28,11,28)
      b(gold,8,28,15)
    }
  }
  b(ink,10,17,12,9)
  b(armored?steel:cloth,11,18,10,7)
  b(armored?silver:fold,15,20,5,3)
  b('#652f37',11,23,10,2); b(gold,16,23,3,2);b(sun,17,23)
  // Hand and weapon behind head
  b(ink,21,19,5,5); b(steel,22,19,3,4); b(glint,22,19,2,2)
  if(archer) {
    b('#693746',7,11,3,11)
    for(let i=0;i<3;i++) {
      l('#efa24c',10+i,16,3+i*2,10-i)
      b(snow,2+i*2,9-i,2,3)
    }
    l(snow,24,11,24,27)
    for(const [x,y,X,Y] of [[24,10,28,14],[28,14,29,20],[29,20,28,24],[28,24,24,28]]) {
      l('#802539',x,y,X,Y,2)
      l(gold,x,y,X,Y)
    }
    b(sun,28,14,1,4);b(gold,28,19,3,2)
    b(snow,19,19,13);b(snow,30,18,1,3)
  } else if(mage||nun) {
    b('#5a2942',25,14,3,16);b(gold,25,14,1,15)
    o('#812f49',26,13,4,4);o(gold,26,12,4,4);o(sun,26,11,3,3)
    if(nun) {
      b('#fffadb',25,6,3,10);b(snow,22,9,9,3)
      b(gold,26,8,1,6);b(gold,24,10,5)
      b(light,26,10)
    } else {
      o(dark,26,12,3,3);o(light,26,11,2,3);b(snow,25,9,2,3);b(shine,27,12)
      b(gold,22,9,1,4);b(gold,30,9,1,4)
    }
  } else if(rider) {
    l('#592b39',17,27,29,5,2);l(gold,17,27,29,5)
    p(silver,26,9,31,2,30,10);l(snow,27,8,31,2)
    p(mid,28,8,19,5,24,10)
  } else {
    const top=rogue?14:boss?6:8
    p(steel,23,19,26,top+2,30,top,29,top+4,25,20)
    l(snow,24,18,29,top+1);l(silver,25,18,29,top+3)
    l(gold,21,17,27,20,2);l(sun,21,17,27,20)
  }
  // Head
  ctx.save()
  if(rider) {ctx.translate(-4,-2)}
  if(armored) {
    if(!boss) {
      p(dark,15,9,15,3,9,2,5,4,2,11,6,9,6,11,10,7,14,8)
      p(mid,14,7,14,3,9,2,5,4,3,10,9,6)
      b(light,7,3,6,2);b(shine,8,3,4)
      b(gold,13,5,5,3)
    }
    o(ink,15,13,9,7)
    o(steel,15,12,8,6)
    o(silver,14,11,7,5)
    b(glint,11,7,5,2);b(glint,9,9,3,2)
    b(shade,8,14,14,4)
    b(ink,13,12,11,4); b(ink,15,15,7,3)
    b(enemy?'#ff7744':'#3aceff',15,13,3,2)
    b(enemy?'#ff7744':'#3aceff',21,13,2,2)
    b(snow,16,13,2);b(snow,21,13)
    b(silver,10,11,14); b(steel,10,12,3,5)
    b(glint,11,12,1,4);b(silver,14,16,2,2);b(steel,16,17,6,2)
    for(let i=0;i<3;i++) b(shade,16+2*i,16,1,2)
    b(gold,18,7,2,9);b(sun,18,7,1,7)
    if(boss) {
      p('#b45b29',7,13,3,9,3,3,7,7,11,9,16,9,18,3,21,9,24,8,26,3,26,10,23,12)
      p(gold,8,11,4,8,3,3,8,8,12,9,16,9,18,2,21,9,25,6,26,3,25,9,23,11)
      b(sun,9,9,15);b(light,17,8,3,3);b(sun,18,8)
    }
  } else {
    const hair=archer?'#ad412e':nun?'#b56037':mage?'#57327c':'#9591be'
    o(hem,15,12,9,8); o(cloth,15,11,9,7);o(fold,14,10,7,6)
    b(trim,12,5,5);b(trim,9,7,3)
    o(hair,16,14,7,6)
    b('#e99161',13,12,10,6);b('#ffcf8c',14,13,9,4);b('#ffcf8c',15,17,7)
    b(ink,16,13,2,3);b(ink,21,13,2,3);b(snow,16,13);b(snow,21,13)
    b('#f0805d',14,16,2)
    for(let i=0;i<3;i++) {
      p(hair,11+3*i,10,17+3*i,10,13+3*i,14)
      b(archer?'#f58036':nun?gold:'#dec3ff',13+3*i,11,2)
    }
    b(hair,10,12,3,9);b(archer?'#ff913d':gold,11,13,1,5)
    p(cloth,7,8,12,10,10,17,6,20)
    l(fold,10,10,8,16,2)
    if(rogue) {
      b(ink,13,15,10,4);b(mid,12,17,10,2);b(light,13,17,6)
      l(silver,7,23,2,18,2);l(snow,7,23,2,18)
    }
    if(mage) {
      p(hem,3,12,9,7,12,2,18,2,21,8,26,11,20,12)
      p(cloth,5,11,10,7,12,2,18,2,14,4,22,10)
      l(fold,10,7,13,3,2);b(gold,10,8,11,2)
      b(hem,4,10,21,2);b(fold,4,10,19)
      b(sun,16,7,3,3);b(shine,17,8)
    } else if(nun) {
      b(gold,16,5,2,6);b(gold,14,7,6,2)
    } else {
      l(gold,8,10,16,8);l(gold,16,8,22,10)
      b(sun,15,7,3,3);b(light,16,8)
    }
  }
  b(dark,10,19,11,2);b(light,12,19,7);b(gold,17,19,2,2)
  ctx.restore()
  if(rider) {
    // Bay charger
    for(const x of [6,11,20,25]) {b(ink,x,25,3,6);b('#ae5d39',x,26,2,3)}
    o('#6c3038',15,24,11,4)
    p('#b05132',17,27,20,16,24,12,29,17,29,20,24,20,24,26)
    p('#e1934a',21,24,23,15,28,17,28,19,24,19)
    b(ink,24,16,2,2);b(snow,25,16);b('#ffce85',27,18,3,2)
    l(gold,22,19,27,19);b(ink,20,14,3,7)
    b(mid,8,21,10,6);b(light,9,21,8,3);b(gold,9,26,9)
    b(ink,11,20,4,5);b(silver,12,21,3,2)
  } else if(armored) {
    p(ink,4,19,10,16,16,19,15,25,10,30,5,26)
    p(boss?gold:silver,5,19,10,17,15,19,14,25,10,29,6,25)
    p(mid,6,20,10,18,14,20,13,25,10,27,7,25)
    b(light,7,20,3,4);b(sun,9,19,2,7);b(sun,7,21,6,2)
    b(glint,6,19,2)
  } else {
    o(hem,10,22,3,3);o(fold,10,21,3,2);b(trim,9,20,3)
    b(gold,9,23,4);b('#ffc080',11,24,2,2)
  }
  const outline=surface(34,34)
  for(const [x,y] of [[-1,0],[1,0],[0,1],[0,-1]]) outline.drawImage(ctx.canvas,x,y)
  outline.globalCompositeOperation='source-in'
  outline.fillStyle=ink
  outline.fillRect(0,0,34,34)
  outline.globalCompositeOperation='source-over'
  outline.drawImage(ctx.canvas,0,0)
  return outline.canvas
}
