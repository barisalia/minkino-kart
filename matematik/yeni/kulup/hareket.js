// Poz değişimi 90 ms, yol ise ekranın her yenilemesinde örneklenir.
// Geç yüklenen kare ya da arka plandan dönüş hareketin kalanını yutmasın.
export function kareler(adet,fn){
  return new Promise(resolve=>{
    let once,gecen=0
    const tick=t=>{
      if(once!==undefined)gecen+=Math.min(80,t-once)
      once=t
      const u=Math.min(1,gecen/(adet*90))
      fn(Math.min(adet-1,Math.floor(gecen/90)),u*u*(3-2*u))
      if(u===1)resolve()
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

// Sıra numaraları 12 pozluk asıl oyuncak takımlarına aittir.
// Üç türde aynı kare numarası aynı duruşu anlatmıyor.
export const hareketler={
  a:{firla:[1,2,3,0,4,7],kay:[6,5,8,9,10,11],cam:[5,2,7,4,8,9,10,11]},
  o:{firla:[7,0,1,2,3,8],kay:[4,9,5,6,10,11],cam:[7,1,2,3,8,4,9,11]},
  t:{firla:[0,1,2,3,4,7],kay:[5,6,8,9,10,11],cam:[0,1,2,3,8,9,10,11]}
}
// Kırmızı arabanın dik açılarını yalnız sıçrama ve kayışta kullan.
// Ön yükleme 12 karenin tamamını yine dosya sırasıyla alır.
const duzYol=[0,1,8,4,6,9,7,11]
export const adim=(kok,n=8)=>Array.from({length:n},(_,i)=>
  kok+'-'+(kok==='ko'&&n<=duzYol.length?duzYol[i]:i))
export const selam=['selam-0','selam-ara-0','selam-1','selam-ara-1','selam-ara-2','selam-2','selam-ara-3','selam-3']
export const yuvarlan=['kino1-0','kino1-1','kino1-2','kino1-3','kino3-3','kino3-2','kino3-1','kino3-0']
export const omuzAdim=['lokum-omuz-1','lokum-yuru-0','lokum-omuz-0','lokum-yuru-2','lokum-omuz-3','lokum-yuru-1','lokum-omuz-2','lokum-yuru-3']
export const kayis=['kino2-1','kino2-2','kino2-3','kino1-0','kino1-1','kino1-2','kino1-3','kino3-3','kino3-2','kino3-1','kino3-0']
