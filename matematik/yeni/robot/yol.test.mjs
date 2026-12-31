import test from 'node:test'
import assert from 'node:assert/strict'
import {basla, buyuk, kucuk, ilerle, bitti, yon, cozumler, duzelt} from './yol.mjs'
const adlar=Object.keys(yon)
const say=(dizi,n,f)=>{
  if(dizi.length===n)return f(dizi)
  for(const ok of adlar)say([...dizi,ok],n,f)
}
for(const [i,d] of buyuk.entries())test('5–6 yaş · durak '+(i+1)+' · bütün 4–6 oklu tarifler',()=>{
  const yollar=cozumler(d)
  assert.equal(yollar[0].length,6-i)
  assert.ok(yollar.filter(y=>y.length===6-i).length>=2)
  let basarili=0
  for(let n=4;n<=6;n++)say([],n,tarif=>{
    let p=basla(d)
    for(const ok of tarif){
      const {engel,konum}=ilerle(d,p,ok)
      if(engel.some(Boolean))break
      p=konum
      if(bitti(d,p)){basarili++;return}
    }
    const {sira,yol}=duzelt(yollar,tarif)
    assert.ok(sira>=0&&sira<=n&&sira<6)
    const kopya=tarif.slice()
    kopya[sira]=yol[sira]
    assert.equal(kopya.filter((o,j)=>o!==tarif[j]).length,1)
    assert.deepEqual(kopya.slice(0,sira+1),yol.slice(0,sira+1))
  })
  assert.ok(basarili>=2)
})
test('İkinci ok dışında şerit korunur',()=>{
  const d=buyuk[0],yol=['sag','sag','sag','yukari','sag','sag']
  const p=ilerle(d,basla(d),'sag')
  const carpti=ilerle(d,p.konum,'sag')
  assert.deepEqual(carpti,{konum:[[2,2]],engel:['minder']})
  yol[1]='yukari'
  assert.ok(cozumler(d).some(y=>y.join()===yol.join()))
})
for(const [i,d] of kucuk.entries())test('2–4 yaş · durak '+(i+1)+' · yanlış konumdan devam',()=>{
  const yol=cozumler(d,3)[0]
  assert.ok(yol.length>=2&&yol.length<=3)
  assert.ok(yol.filter((o,j)=>j&&o!==yol[j-1]).length<=1)
  const gorulen=new Set(),bekleyen=[basla(d)]
  while(bekleyen.length){
    const p=bekleyen.pop()
    if(gorulen.has(p.join()))continue
    gorulen.add(p.join())
    const olasi=cozumler(d,4,p)
    assert.ok(olasi.length,p.join())
    for(const ok of adlar){
      const {engel,konum}=ilerle(d,p,ok)
      if(engel.includes('duvar'))assert.deepEqual(konum,p)
      else for(const [j,[x,y]] of p.entries())assert.deepEqual(konum[j],[x+yon[ok][0],y+yon[ok][1]])
      bekleyen.push(konum)
    }
  }
  assert.equal(gorulen.size,i===2?6:9)
})
test('İki robot ayrı köşelerden aynı komutlarla iki yoldan hedefine varır',()=>{
  const d=buyuk[2]
  assert.deepEqual(cozumler(d,4),[['yukari','yukari','sag','sag'],['sag','sag','yukari','yukari']])
})
