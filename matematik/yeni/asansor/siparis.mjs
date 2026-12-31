// Odalar aşağıdan yukarı dört katta bir tekrarlanır. Büyük 7'de sorulan kapının tam bir eşi vardır; onu ok ayırır.
/** @returns {{no:number,kat:number,kapali:number[],adim:number[],start:number,adres:number[],ilk?:number,plan?:number[]}} */
export function siparis(no,big,tur){
 const kat=big?10:5
 const ortak={no,kat,kapali:[],adim:[],start:1}
 switch(no){
 case 7:return {...ortak,start:big?5:1,adres:[big?[8,3,7][tur]:[4,2,3][tur]]}
 case 8:return {...ortak,adres:[big?8:3],ilk:big?[3,5,3][tur]:tur===1?2:1}
 case 9:return {...ortak,start:big?5:1,adres:big?[[9,3],[2,7],[8,2]][tur]:[4,2]}
 case 10:return {...ortak,adres:[big?9:5],kapali:big?[3,7]:[3],adim:big?[3,2,-2,-3]:[2,1,-1,-2]}
 case 11:return {...ortak,start:big?2:1,adres:big?[5,7]:[3],plan:big?[1,-2,1,1]:[1,-1]}
 case 12:return {...ortak,adres:big?[2,8,9]:[2,4],kapali:big?[3,7]:[],adim:big?[3,2,-2,-3]:[2,1,-1,-2]}
 }
}
export const uygun=(c,k)=>k>=1&&k<=c.kat&&!c.kapali.includes(k)
export function yakin(k,adres){
 return adres.filter(n=>adres.every(m=>Math.abs(n-k)<=Math.abs(m-k)))
}
export function program(c,degisen){
 let k=c.start,adres=0
 const yol=[]
 for(const [i,d] of c.plan.entries()){
  k+=i===degisen?-d:d
  if(!uygun(c,k))return {yol,tam:false}
  yol.push(k)
  if(k===c.adres[adres])adres++
 }
 return {yol,tam:adres===c.adres.length&&k===c.adres.at(-1)}
}
// Aynı katta farklı teslimatlar yapılmış olabilir. En kısa yol durumun tümünü izler.
export function rota(c,kat,kalan){
 const kuyruk=[{kat,kalan,yol:[]}],gor=new Set()
 for(const x of kuyruk){
  const kod=[x.kat,...x.kalan].join()
  if(gor.has(kod))continue
  gor.add(kod)
  if(!x.kalan.length&&(c.no!==12||x.kat===1))return x.yol
  for(const d of c.adim){
   const k=x.kat+d
   if(uygun(c,k))kuyruk.push({kat:k,kalan:x.kalan.filter(n=>n!==k),yol:[...x.yol,d]})
  }
 }
 throw Error('Ulaşılamayan teslimat')
}
