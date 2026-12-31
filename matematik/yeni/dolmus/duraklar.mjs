// Cam başına bir koltuk. İnen yolcu aynı durakta yeniden binmez.
export function rota(buyuk,tur){
 const [ilk,inen,binen,sonraki,katilan]=buyuk
  ? [
    [['bulut','mila','lokum','polly'],2,['mino','zipzip'],['polly'],['lokum','mila','bulut']],
    [['mila','bulut','lokum','zipzip'],2,['mino','polly'],['lokum'],['zipzip','bulut','mila']],
    [['zipzip','mila','polly','lokum'],2,['bulut','mino'],['polly'],['lokum','zipzip','mila']]
   ][tur]
  // Küçüklerin aktarma durağında Lokum ile Mino bir arada bulunmaz; "birlikte gitsin" şartı yalnız büyüklerdedir.
  : [
    [['bulut','mila','lokum'],1,['mino'],['zipzip','polly'],[]],
    [['zipzip','lokum','mila'],1,['bulut'],['mila','polly'],[]],
    [['mila','polly','bulut'],1,['zipzip'],['bulut','mino'],[]]
   ][tur]
 const ikinci=ilk.slice(0,-inen).concat(binen)
 const ucuncu=ikinci.slice(inen).concat(sonraki)
 return [
  {ic:ilk, inen:ilk.slice(-inen), binen},
  {ic:ikinci, inen:ikinci.slice(0,inen), binen:sonraki},
  {ic:ucuncu, inen:[], binen:katilan}
 ]
}

// 0 solda, 1 sağda, 2 kaldırımda. Koltuklar eşdeğer, tek bir dizilim dayatılmaz.
export function durum(yer){
 const grup=[[],[],[]]
 for(const [ad,k] of Object.entries(yer))grup[k].push(ad)
 const [sol,sag,yol]=grup
 const sonuc=yol.length?'bekleyen':sol.length!==sag.length?'denge':
  ('lokum' in yer&&'mino' in yer&&yer.lokum!==yer.mino?'ayri':'tam')
 return {grup,sonuc}
}
export function tasi(yer,ad,k){
 if(!Object.hasOwn(yer,ad)||![0,1].includes(k)||yer[ad]===k||durum(yer).grup[k].length>=4)return yer
 return {...yer,[ad]:k}
}
// Her iki yönü de dene. En az yer değişimiyle ulaşılabilen düzenin ilk geçerli adımını öner.
export function oner(yer,secili){
 const adlar=Object.keys(yer)
 let enAz=Infinity,hamle
 for(let m=0;m<2**adlar.length;m++){
  const hedef=Object.fromEntries(adlar.map((ad,i)=>[ad,(m>>i)&1]))
  if(durum(hedef).sonuc!=='tam')continue
  const fark=adlar.filter(ad=>yer[ad]!==hedef[ad])
  if(fark.length>=enAz)continue
  const ad=secili||fark.find(a=>yer[a]===2&&tasi(yer,a,hedef[a])!==yer)||fark.find(a=>tasi(yer,a,hedef[a])!==yer)
  if(!ad||tasi(yer,ad,hedef[ad])===yer)continue
  hamle={ad,k:hedef[ad]}
  enAz=fark.length
 }
 return hamle
}
// İngilizce akış. in: dolmuşta bekleyenler, on: binecekler, off: inecekler, keep: son durakta içeride kalacaklar.
export const ingilizce={
 kucuk:{
  turlar:[
   [{on:2},{on:1},{keep:0}],
   [{on:3},{on:1},{keep:0}],
   [{on:2},{on:2},{keep:0}]
  ],
  kadro:[
   ['mila','lokum','zipzip','bulut'],
   ['zipzip','lokum','bulut','mino'],
   ['bulut','mila','lokum','polly']
  ]
 },
 buyuk:{
  turlar:[
   [{in:3,on:2},{off:3,on:1},{keep:1}],
   [{in:2,on:3},{off:2,on:1},{keep:2}],
   [{in:3,on:3},{off:3,on:0},{keep:1}]
  ],
  kadro:[
   ['mila','zipzip','bulut','mino','lokum','polly'],
   ['polly','mila','zipzip','bulut','lokum','mino'],
   ['mino','lokum','polly','mila','bulut','zipzip']
  ]
 }
}
