// Pencere, ses ve zamanlayıcıdan bağımsız bölüm kuralları. Karo numaraları 1'den başlar.
// Her takımda sırasıyla kutular, raf, hazır oluklar var. Aynı boydaki parçalar ayrı yuvalar.
const plan = [
  ['basla',1, [[3],[2,3,4]], [[2],[1,2,3]]],
  ['ekle',2, [[4],[1,3,3,1]], [[4],[2,3,1,2]]],
  ['araba',2, [[1],[],[1,2]], [[2],[],[2,2]]],
  ['ikiyuva',2, [[5],[4,3,3,1]], [[5],[2,4,3,4]]],
  ['ucyol',3, [[6],[6,2,4,3,3,2]], [[4],[4,1,3,2,2,3]]],
  ['bolustur',3, [[6,5],[4,2,3,3,1]], [[5,6],[3,2,4,1,2]]],
  ['ikikutu',2, [[2,5],[3,2,1,4]], [[1,4],[3,1,4,2]]],
  ['uckutu',3, [[1,4,5],[],[2,1,3]], [[2,3,5],[],[1,3,2]],
    [[3,4,6],[],[1,1,3]], [[1,3,6],[],[2,2,1]]],
  ['kur3',3, [[1,3,6],[3,2,1,4]], [[2,3,6],[1,3,2,4]]],
  ['izle',3, [[1,3,4],[],[2,3,1]], [[1,2,5],[],[3,1,2]],
    [[2,3,6],[],[1,3,1]], [[1,4,6],[],[2,1,2]]],
  ['deneme',3, [[2,4,6],[2,2,1,3],[2,4]], [[1,3,6],[1,2,3,4],[3,3]]],
  ['gormeden',3, [[4,6,1],[4,1,2,1,2]], [[2,6,3],[2,1,4,2,1]]],
]
export const takimSayisi = no => plan[no-1].length-2
export function kur(no, takim=0) {
  const [soz, sinir, ...secimler] = plan[no-1]
  const [kutu,raf,sabit=[]] = secimler[takim % secimler.length]
  return { no,takim,soz,sinir,raf,sabit,kutu:[...kutu],kullanilan:[],sira:0,
    takili:sabit.map((_,i)=>-1-i), deneme:no===11, degisti:false,
    sabitYol:[3,8,10].includes(no), adet:no===5?3:no===6?2:1 }
}
export const boy = (d,i)=>i<0?d.sabit[-1-i]:d.raf[i]
export function agizlar(d,yol=d.takili) {
  let toplam=0
  const noktalar=yol.map(i=>toplam+=boy(d,i))
  return d.no<7?noktalar.slice(-1):noktalar
}
export const hedef = d=>d.no===6?[d.kutu[d.sira]]:d.kutu
export const uygun = (a,b)=>a.length===b.length && a.every(x=>b.includes(x))
export const hareketli = (d,i)=>d.sabitYol || (d.no===12 && i===2)
export const kalan = d=>d.raf.map((_,i)=>i).filter(i=>!d.kullanilan.includes(i)&&!d.takili.includes(i))
export function cekebilir(d){
  if(d.deneme)return true
  if(!d.degisti)return false
  if(d.no===5||d.no===6)return d.takili.length>0
  if(d.no===12&&d.takili.length===2)return true
  return d.takili.length===d.sinir
}
export function tasi(d,i,x){
  if(!hareketli(d,i)||!Number.isInteger(x)||x<1||x>6||d.kutu.includes(x))return false
  d.kutu[i]=x
  return d.degisti=true
}
export function tak(d,i){
  if(d.deneme||d.takili.length>=d.sinir||!kalan(d).includes(i))return false
  d.takili.push(i)
  return d.degisti=true
}
export function cikar(d,i,acik=false){
  if(d.deneme||d.sabitYol||!d.takili.length||i<0||i>=d.takili.length)return false
  if(d.no>=11&&!acik&&i!==d.takili.length-1)return false
  const [eksi]=d.takili.splice(i,1)
  if(d.no===11&&eksi>=0)d.kullanilan.push(eksi)
  return d.degisti=true
}
// Kapalı perdede yalnız son parçaya ulaşılır. Açıkta doğrudan dokunulanı al.
export function sok(d,i,acik){
  const kopya={...d,takili:[...d.takili],kullanilan:[...d.kullanilan]}
  if(!cikar(kopya,i,acik))return null
  let donus='raf'
  if(d.no===11){
    donus='kino'
    if(!cozumler(kopya).length){
      // Zorunlu hazır parça rafta yok. Kino onu yerine koyar.
      if(d.takili[i]<0)return 'koru'
      // Gereken bir raf parçasını kalıcı tüketmek çıkmaza sokardı.
      kopya.kullanilan.pop()
      donus='raf'
    }
  }
  Object.assign(d,kopya)
  return donus
}
export function perdeEtkin(d){
  if(d.no<11||d.deneme||!d.takili.length)return false
  return sok({...d},d.takili.length-1,false)!=='koru'
}
export function kutuResmi(d,i){
  const renk=['kirmizi','mavi','sari'][d.no===5?d.sira:d.no===6?1-i:i]
  if(d.no===12&&!hareketli(d,i))return 'sabit-'+renk
  if(d.no<=5)return renk==='kirmizi'?'kutu':renk
  return renk+'-k'
}
// Oluklar yalnız 11'de baştan takılıyken tüketilebilir. Çıkınca Kino alır.
export function yollar(d) {
  if(d.sabitYol)return [d.takili]
  const sonuc=[]
  function ara(yol){
    const a=agizlar(d,yol)
    if(d.no===12 ? a.length===3 && d.kutu.slice(0,2).every(x=>a.includes(x)) && a[2]<=6 :
      uygun(a,hedef(d))) sonuc.push(yol)
    if(yol.length===d.sinir||a.at(-1)>=6)return
    for(let i=0;i<d.raf.length;i++){
      if(!d.kullanilan.includes(i)&&!yol.includes(i))ara([...yol,i])
    }
  }
  const hazir=d.takili.filter(i=>i<0)
  for(let i=hazir.length;i>=0;i--)ara(hazir.slice(0,i))
  return sonuc
}
export function doyur(d){
  d.kullanilan.push(...d.takili)
  d.takili=[]
  d.degisti=false
  d.sira++
}
export function cozumler(d){
  return yollar(d).filter(yol=>{
    if(d.sira+1===d.adet)return true
    const sonra={...d,takili:[...yol],kullanilan:[...d.kullanilan]}
    doyur(sonra)
    return cozumler(sonra).length>0
  })
}
export function sonuc(d){
  if(d.deneme)return 'deneme'
  const a=agizlar(d)
  if(uygun(a,hedef(d)))return 'tam'
  const fark=a.at(-1)-hedef(d)[0]
  if(d.no===3)return fark>0?'sag':'sol'
  if(d.no<=6){
    if(fark>0)return d.no<=2?'peruk':'tencere'
    if(d.no===5&&d.sira===1)return 'yerden'
    return fark===-1?'bir':fark===-2?'iki':'degis'
  }
  // Perde açıldığında görünen mısırla söz birbirini tutmalı.
  if(d.no===11&&a.at(-1)<=6)return 'bos'
  if(d.no===12&&a.includes(d.kutu[2]))return 'bos'
  return ['kapti','daldi','bos','tilki','tasti','sapka'][d.no-7]
}
export function oner(d){
  if(d.deneme)return {is:'cek'}
  const yollar=cozumler(d)
  if(!yollar.length)return null
  const ortak=y=>y.findIndex((v,i)=>d.takili[i]!==v)
  const puan=y=>ortak(y)<0?y.length:ortak(y)
  const yol=yollar.sort((a,b)=>puan(b)-puan(a))[0]
  const n=puan(yol)
  if(d.takili.length>n)return {is:'cikar',i:d.takili.length-1}
  if(n<yol.length)return {is:'tak',i:yol[n]}
  const a=agizlar(d)
  const i=d.kutu.findIndex((x,j)=>hareketli(d,j)&&!a.includes(x))
  if(i>=0)return {is:'tasi',i,x:a.find(x=>!d.kutu.includes(x))}
  return {is:'cek'}
}
export function kayitOku(veri,buyuk){
  const ilk={no:buyuk?4:1,takim:0,lambalar:Array(12).fill(false)}
  try{
    const k=JSON.parse(veri)
    if(k.buyuk!==buyuk||!Number.isInteger(k.no)||k.no<1||k.no>12||
      !Number.isSafeInteger(k.takim)||k.takim<0||k.lambalar?.length!==12||
      !k.lambalar.every(v=>typeof v==='boolean'))return ilk
    const eksik=k.lambalar.findIndex((v,i)=>!v&&i>=(buyuk?3:0)&&(k.dondu===true||i<k.no-1))
    if(eksik>=0)k.no=eksik+1
    return k
  }catch{return ilk}
}
