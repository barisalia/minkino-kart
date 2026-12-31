// Arayüz bölüm numaralarını 1–12, ortak kayıt bölümleri 0–11 olarak tutar.
export const renkler = { k:'kırmızı', m:'mavi', s:'sarı' }
export const turler = { a:'ayıcık', o:'araba', t:'top' }
export function ad(kod) {
  if (kod==='omuz') return "Lokum’un omuzları"
  if (kod==='yok') return 'Kovasız'
  if (kod==='yer') return 'Yerde'
  if (kod[1]==='K') return renkler[kod[0]]+' kovalı Kino'
  return (kod[2]?'büyük ':'')+renkler[kod[0]]+' '+turler[kod[1]]
}
const dizi = s=>s?s.split(' '):[]
const tanim = (goster,dene,sec,dogru,soz,ek={})=>({
  goster:dizi(goster),dene:dizi(dene),sec:dizi(sec),dogru,soz,ic:[],dis:[],...ek
})
export const bolumler=[
  tanim('mt ka','ma kt st mo','st so sa','st','r04'),
  tanim('kt mo','ka mt ko st','kK mK sK','kK','r01'),
  tanim('maB kt','ma ktB soB mo','mK sa omuz','omuz','r07'),
  tanim('mo ka st','sa so kt mt','st so ko','ko','r10'),
  tanim('kt ma','mt so sa ka','','st','r11',{ic:dizi('stB moB saB'),dis:dizi('koB kaB maB')}),
  tanim('','','','st','r12',{ic:dizi('ka mt sa kt mo'),dis:dizi('ko so koB')}),
  tanim('ka maB mo','ko stB mt','yok kK mK sK','kK','r13'),
  tanim('kt mo','ka sa so mt st stB','st kt so sa ko','st','r14'),
  tanim('sa ko so','ka st mt maB saB','','','r15',{ic:dizi('kaB sa mo'),dis:dizi('ma st ko')}),
  tanim('sa so mt mo','','kK kt ko ma st','','r16',{son:'m',kisa:dizi('kt ko st')}),
  tanim('ko so kt','','st kt mt ma','','r17',{son:'so',kisa:dizi('st mt ma')}),
  tanim('','','kt ko mt mo st','sa','r17',{son:'ka'})
].map((b,i)=>({...b,no:i+1,tur:i>=9?'sira':[5,6,9].includes(i+1)?'kacak':i===6?'kur':'kilik'}))

export function lamba(no,x) {
  if(no===7)return [x[0]==='k',x[2]==='B']
  if(no===8)return [x[0]==='s',x[1]==='t']
  if(no===9)return [x[1]==='a',x[0]!=='s']
  return []
}
export function uyar(no,x,son='') {
  switch(no){
    case 1:return x[1]==='t'
    case 2:return x[0]==='k'
    case 3:return x[2]==='B'||x==='omuz'
    case 4:return x[0]!=='s'
    case 5:return x[1]!=='a'
    case 6:return x[1]!=='o'
    case 7:case 8:case 9:return lamba(no,x).every(Boolean)
    case 10:return x[0]!==son[0]
    case 11:case 12:return x[0]===son[0]||x[1]===son[1]
    default:return false
  }
}
// Eşlerde sözün söylediği özellik, çizilmiş kılıklar ve son sarı top sabit.
// Çoklu eşlerde diğer özellikleri iki farklı biçimde değiştir.
export function es(no,sayac=0) {
  const b=bolumler[no-1]
  const kisa=(no===10||no===11)&&sayac===3
  const tur=sayac===0?0:sayac%2?1:2
  const renk=['','ms','ms','km','km','km','ks','ms','km','km','ms','km','km'][no]
  const tip=['','ao','ao','ot','ot','to','ta','ao','ao','to','at','to',''][no]
  function degis(c,p){return c&&p?.includes(c)?p[1-p.indexOf(c)]:c}
  function cevir(x){
    if(!x||!tur||x==='omuz'||x==='yok'||(no===12&&tur===2))return x
    const r=(tur===1||!tip||no===11)?degis(x[0],renk):x[0]
    return r+(tur===2||no===4?degis(x[1]||'',tip):x[1]||'')+x.slice(2)
  }
  // Aynı renk kuralı değişmesin. 11'in sesli tanıtımı her seferinde ka ile açılır.
  const ornek=x=>no===11?x:cevir(x)
  const kiyafet=x=>no===4&&tur===1?x[0]+degis(x[1],'ot'):no===10||no===11||no===12?cevir(x):x
  const cevrilen={...b,sayac,kisa,goster:b.goster.map(ornek),dene:b.dene.map(cevir),
    ic:b.ic.map(cevir),dis:b.dis.map(cevir),son:cevir(b.son),
    sec:(kisa?b.kisa:b.sec).map(kiyafet),dogru:no===12?b.dogru:kiyafet(b.dogru)}
  return cevrilen
}
export function kacaklar(b){
  return [...b.ic.filter(x=>!uyar(b.no,x)),...b.dis.filter(x=>uyar(b.no,x))]
}
// Tek yer dolunca aynı yeri isteyen iki boy top da deneme sırasından çıkar.
// Bu adım kılık seçimi değildir ve bölümü bitiremez.
export function denemeSonrasi(no,kalan,kod){
  const doldu=no===8&&uyar(no,kod)
  return {doldu,kalan:kalan.filter(x=>x!==kod&&(!doldu||!uyar(no,x)))}
}
export function kacakIpucu(b,beklenen){
  if(!beklenen.size)return null
  return beklenen.size===1&&b.dis.includes([...beklenen][0])?'e04':'b03'
}
export function yuru(b,sira){
  const tum=b.no===12?[...sira,b.dogru]:sira
  let son=b.son
  const gecen=[]
  for(const x of tum){
    if(!uyar(b.no,x,son))return {gecen,son,kayan:x}
    gecen.push(x);son=x
  }
  return {gecen,son,kayan:null}
}
export function cozumler(b){
  const bulunan=[]
  function ara(s,kalan){
    if(!kalan.length){if(!yuru(b,s).kayan)bulunan.push(s);return}
    for(const x of kalan)if(uyar(b.no,x,s.at(-1)||b.son))ara([...s,x],kalan.filter(k=>k!==x))
  }
  ara([],b.sec)
  return bulunan
}
// Önce olabildiğince çok erken doğru yeri koru, ardından tek çıkartma/ekleme öner.
export function oner(b,sira){
  const puan=coz=>coz.reduce((p,x,i)=>p+(sira[i]===x?2**(coz.length-i):0),0)
  const sec=cozumler(b).sort((a,c)=>puan(c)-puan(a))[0]
  const ilk=sec.findIndex((x,i)=>sira[i]!==x)
  if(ilk<0)return 'kol'
  const gereken=sec[ilk]
  if(sira[ilk])return sira[ilk]
  return gereken
}
export function karistir(liste,rastgele=Math.random){
  const a=liste.slice()
  for(let j=a.length-1;j>0;j--){const k=Math.floor(rastgele()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
  return a
}
export function kayitOku(raw,buyuk){
  const ilk={bolum:buyuk?3:0,es:0}
  try{
    const {bolum,es}=JSON.parse(raw).kulup
    if(!Number.isInteger(bolum)||bolum<0||bolum>11||!Number.isInteger(es)||es<0||es>(bolum<3?0:bolum<9?2:bolum<11?3:2))return ilk
    const tur=JSON.parse(raw).kulup.tur
    if(bolum>=6&&Array.isArray(tur)&&tur.length<=5&&new Set(tur).size===tur.length&&tur.every(n=>Number.isInteger(n)&&n>=6&&n<=11&&n!==bolum))return {bolum,es,tur}
    return {bolum,es}
  }catch{return ilk}
}
export function ilerle(b,hata,cekis,rastgele=Math.random){
  const no=b.no
  const basardi=no<=3||b.kisa||(b.tur==='sira'?cekis<=2:hata<=(b.tur==='kacak'?1:0))
  // Finalde kısa dizi yok. İkinci eşin tam dizisi de çözülünce tura gir.
  if(!basardi&&(no===10||no===11||b.sayac<2)){
    return {bolum:no-1,es:b.sayac+1,...(b.donus?{tur:b.donus}:{})}
  }
  if(no===12||b.donus){
    const tur=b.donus?.length?b.donus.slice():karistir([6,7,8,9,10,11],rastgele)
    if(tur[0]===no-1)tur.push(tur.shift())
    return {bolum:tur.shift(),es:1,tur}
  }
  return {bolum:no,es:0}
}
