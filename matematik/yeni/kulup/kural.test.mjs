import test from 'node:test'
import assert from 'node:assert/strict'
import {es,uyar,lamba,kacaklar,kacakIpucu,denemeSonrasi,cozumler,yuru,oner,kayitOku,ilerle} from './kural.mjs'

function perm(l){
  return l.length?l.flatMap(x=>perm(l.filter(a=>a!==x)).map(r=>[x,...r])):[[]]
}
const kurallar=[]
for(const [i,sec] of ['kms','aot','B'].entries())for(const v of sec){
  kurallar.push(x=>x[i]===v,x=>x[i]!==v)
}
function kanit(dizi,yanit,hata=0){
  const adet=kurallar.filter(k=>dizi.filter(x=>k(x)!==yanit(x)).length===hata).length
  assert.equal(adet,1,'Olası tek koşul '+dizi.join(' '))
}
for(let n=1;n<=12;n++)for(let e=0;e<=(n<=3?0:n===10||n===11?3:2);e++){
  const b=es(n,e)
  test('Bölüm '+n+' eş '+e,()=>{
    const d=[...b.goster,...b.dene]
    if(n===6){
      assert.equal(d.length,0)
      kanit([...b.ic,...b.dis],x=>b.ic.includes(x),1)
      assert.ok(b.ic.includes(kacaklar(b)[0]))
    }
    else if(n<7)kanit(d,x=>uyar(n,x))
    else if(n<=9)for(const i of [0,1])kanit(d,x=>lamba(n,x)[i])
    if(b.tur==='kilik'){
      const sec=b.sec.filter(x=>uyar(n,x))
      assert.deepEqual(sec,[b.dogru])
      assert.ok(b.sec.every(x=>['st','sa','so','kt','ko','mK','kK','sK','omuz'].includes(x)))
      if(n===4)assert.equal(b.sec.length,3)
      if(n===8){
        assert.equal(b.sec.length,5)
        assert.deepEqual(b.dene.filter(x=>uyar(n,x)),['st','stB'])
      }
    }
    if(n===7){
      assert.ok(d.every(x=>!uyar(n,x)))
      const a=b.sec.flatMap(x=>[x,x+'B'])
      assert.equal(a.length,8);assert.deepEqual(a.filter(x=>uyar(n,x)),['kKB'])
    }
    if(b.tur==='kacak'){
      const k=kacaklar(b)
      assert.equal(k.length,n===6?1:n===5?2:3)
      assert.equal(new Set([...b.ic,...b.dis]).size,b.ic.length+b.dis.length)
      for(const s of perm(k)){
        const p=new Set(b.ic)
        s.forEach(x=>p.has(x)?p.delete(x):p.add(x))
        assert.ok([...b.ic,...b.dis].every(x=>p.has(x)===uyar(n,x)))
      }
      const N=b.ic.length+b.dis.length
      const ihtimal=Array.from({length:k.length},(_,i)=>(k.length+1-i)/(N-i)).reduce((a,c)=>a*c)
      assert.ok(ihtimal<=(n===6?.25:.201))
    }
    if(n<10)return
    const tum=perm(b.sec)
    const cozum=tum.filter(s=>!yuru(b,s).kayan)
    assert.deepEqual(cozumler(b),cozum)
    assert.equal(cozum.length,b.kisa?(n===10?2:1):[12,1,2][n-10])
    if(!b.kisa)assert.equal(Math.round(100*(1-(1-cozum.length/tum.length)**2)),[19,8,3][n-10])
    if(n===12){
      assert.equal(tum.filter(s=>yuru(b,s).gecen.length===5).length,3)
      assert.ok(cozum.every(s=>s.at(-1)==='st'))
    }
    // Kısmi dizinin her boşluk deseninden izin verilen tek dokunuşlarla çık.
    const durum=new Set()
    for(const s of tum)for(let mask=0;mask<2**s.length;mask++){
      const a=s.map((x,i)=>mask&(1<<i)?x:null)
      if(durum.has(a.join()))continue
      durum.add(a.join())
      for(let j=0;j<=2*s.length;j++){
        const x=oner(b,a)
        if(x==='kol')break
        const i=a.indexOf(x)
        if(i!==-1)a[i]=null
        else a[a.indexOf(null)]=x
      }
      assert.ok(cozum.some(s=>s.join()===a.join()),'çıkmaz '+a)
    }
  })
}
test('Finalde iki zafer ve yalnız Kino’yu dışarıda bırakan üç sıra',()=>{
  const b=es(12)
  assert.deepEqual(cozumler(b).map(x=>x.join(' ')),['kt ko mo mt st','ko mo mt kt st'])
  for(const s of ['kt st mt mo ko','ko kt st mt mo','ko mo mt st kt'])assert.equal(yuru(b,s.split(' ')).kayan,'sa')
})
test('Bozuk kayıt yaşa döner, geçerli eş yaşla değişmez',()=>{
  for(const raw of [null,'{','{}','{"kulup":{"bolum":12,"es":1}}','{"kulup":{"bolum":0,"es":3}}','{"kulup":{"bolum":-2,"es":0}}']){
    assert.equal(kayitOku(raw,true).bolum,3)
    assert.equal(kayitOku(raw,false).bolum,0)
  }
  for(const yas of [true,false])assert.deepEqual(kayitOku('{"kulup":{"bolum":6,"es":1}}',yas),{bolum:6,es:1})
})
test('Geçişler, kısa görev ve karışık dönüş',()=>{
  for(const n of [1,2,3])assert.equal(ilerle(es(n),4,0).bolum,n)
  for(const n of [4,5,6,7,8,9]){
    const izin=[5,6,9].includes(n)?1:0
    assert.equal(ilerle(es(n),izin,0).bolum,n)
    assert.equal(ilerle(es(n),izin+1,0).es,1)
    assert.equal(ilerle(es(n,1),izin+1,0).es,2)
    assert.equal(ilerle(es(n,2),izin+1,0).bolum,n)
  }
  for(const n of [10,11]){
    assert.equal(ilerle(es(n),1,2).bolum,n)
    assert.equal(ilerle(es(n,2),4,5).es,3)
    assert.equal(ilerle(es(n,3),4,5).bolum,n)
  }
  for(const sayac of [0,1])assert.deepEqual(ilerle(es(12,sayac),3,4),{bolum:11,es:sayac+1})
  const final=es(12,2)
  assert.equal(final.sec.length,5)
  assert.ok(ilerle(final,3,4).bolum!==11)
  assert.deepEqual(ilerle({...final,donus:[9,7]},3,4),{bolum:9,es:1,tur:[7]})
  let k=ilerle(es(12),0,1)
  for(let j=0;j<6;j++){
    const tur=[]
    for(let i=0;i<6;i++){
      tur.push(k.bolum);assert.ok(k.es)
      k=ilerle({...es(k.bolum+1,k.es),donus:k.tur},0,1)
    }
    assert.deepEqual(tur.sort((a,b)=>a-b),[6,7,8,9,10,11])
  }
})

test('Tek yer iki kez dolmaz. Her deneme sırası beş kılıklı karara çıkar',()=>{
  for(let e=0;e<3;e++){
    const b=es(8,e)
    for(const permutasyon of perm(b.dene)){
      let kalan=b.dene, dolu=0
      for(const kod of permutasyon){
        if(!kalan.includes(kod))continue
        const sonraki=denemeSonrasi(8,kalan,kod)
        kalan=sonraki.kalan
        if(sonraki.doldu)dolu++
        if(dolu)assert.ok(!kalan.some(x=>uyar(8,x)))
        assert.ok(dolu<=1)
      }
      assert.equal(kalan.length,0)
      assert.equal(dolu,1)
      assert.equal(b.sec.length,5)
      assert.deepEqual(b.sec.filter(x=>uyar(8,x)),['st'])
    }
  }
})
test('Çime yönlendirme yalnız dışarıdaki son kaçakta bir kez yapılır',()=>{
  for(const no of [5,6,9])for(let e=0;e<3;e++){
    const b=es(no,e)
    for(const s of perm(kacaklar(b))){
      const geri=new Set(s)
      for(const x of s){
        geri.delete(x)
        assert.equal(kacakIpucu(b,geri),geri.size===0?null:geri.size===1&&b.dis.includes(s.at(-1))?'e04':'b03')
      }
    }
  }
})
