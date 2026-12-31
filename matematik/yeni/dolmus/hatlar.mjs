// Pencereler soldan sağa 0…3. Kapının üstündeki cam 2.
export function koltuk(no,big){
 const dizi=['mino','polly','bulut','lokum']
 if(no===4)return {dizi:big?['mino',null,'bulut',null]:['mino','polly','bulut',null],
  uygun:a=>big?a.some((n,i)=>!n&&a[i+1]===null):a[2]===null,
  bekle:big?['zipzip','polly']:['zipzip'],mesaj:big?'d18':'d17'}
 if(no===5)return {dizi,uygun:a=>a[2]==='mino'&&(!big||a[1]==='lokum'),mesaj:big?'d20':'d19'}
 const yan=(a,x,y)=>Math.abs(a.indexOf(x)-a.indexOf(y))===1
 return {dizi,uygun:a=>yan(a,'mino','lokum')&&(!big||yan(a,'polly','bulut')&&[a[2],a[3]].includes('mino')&&[a[2],a[3]].includes('lokum')),mesaj:big?'d22':'d21'}
}
export function takas(a,i,j){
 const b=a.slice()
 b[i]=a[j];b[j]=a[i]
 return b
}
// Seçili cam değişebilir. Yanlış ilk seçimden sonra da en kısa yol bulunur.
export function siraBul(a,uygun,sec){
 if(uygun(a))return []
 const q=[{a,yol:[]}],gor=new Set()
 for(const x of q){
  for(let i=0;i<4;i++){
   if(!x.a[i]||(!x.yol.length&&sec!=null&&i!==sec))continue
   for(let j=0;j<4;j++){
    if(i===j)continue
    const b=takas(x.a,i,j),kod=b.join(),yol=[...x.yol,i,j]
    if(uygun(b))return yol
    if(!gor.has(kod)){gor.add(kod);q.push({a:b,yol})}
   }
  }
 }
}
export function hat(no,big){
 const sinir=[4,4]
 let ilk,uygun,mesaj,esler=[]
 switch(no){
 case 7:{
  const bekle=big?['mino','lokum','zipzip']:['mino','lokum']
  ilk={polly:0,mila:0,bulut:0,...Object.fromEntries(bekle.map(ad=>[ad,2]))}
  uygun=y=>bekle.every(ad=>y[ad]===0)
  mesaj=big?'d24':'d23'
  break
 }
 case 9:
  ilk=big?{mino:0,polly:0,bulut:0,lokum:1,mila:1,zipzip:2}:{mino:0,bulut:0,lokum:1}
  uygun=y=>y.mino===1&&(!big||y.lokum===0&&y.zipzip===0)
  mesaj=big?'d26':'d25'
  break
 case 11:
  sinir[1]=big?3:4
  ilk=big?{mino:0,zipzip:0,mila:0,lokum:1,polly:1,bulut:2}:{polly:0,mino:1,lokum:2,zipzip:2,bulut:2}
  esler=big?[['mino','lokum'],['zipzip','bulut']]:[]
  uygun=y=>esler.every(([a,b])=>y[a]===y[b])
  mesaj=big?'d28':'d27'
  break
 case 12:
  sinir[1]=3
  ilk=big?{zipzip:0,mino:0,mila:0,bulut:0,polly:1,lokum:2}:{mino:0,mila:0,polly:0,bulut:0,lokum:2}
  uygun=y=>y.lokum===0&&(!big||y.mino===0&&Object.values(y).filter(k=>k===1).length===3)
  mesaj=big?'d30':'d29'
  break
 default:throw Error('Tanımsız hat')
 }
 return {ilk,sinir,uygun,mesaj,esler}
}
export function kurallar(h){
 const durum=y=>{
  const grup=[[],[],[]]
  for(const [ad,k] of Object.entries(y))grup[k].push(ad)
  const sonuc=grup[2].length?'bekleyen':h.uygun(y)?'tam':h.esler.length?'ayri':'rota'
  return {grup,sonuc}
 }
 function tasi(y,ad,k){
  if(!(ad in y)||![0,1].includes(k)||y[ad]===k||durum(y).grup[k].length>=h.sinir[k])return y
  return {...y,[ad]:k}
 }
 function oner(yer,sec){
  const q=[{yer}],gor=new Set()
  for(const x of q){
   for(const ad of Object.keys(x.yer)){
    if(!x.adim&&sec&&ad!==sec)continue
    for(const k of [0,1]){
     const y=tasi(x.yer,ad,k)
     if(y===x.yer)continue
     const kod=Object.values(y).join('')
     if(gor.has(kod))continue
     gor.add(kod)
     const adim=x.adim||{ad,k}
     if(durum(y).sonuc==='tam')return adim
     q.push({yer:y,adim})
    }
   }
  }
 }
 return {durum,tasi,oner}
}
