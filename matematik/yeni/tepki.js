// Her oyun yalnız kendi iki hareketini bellekte tutar.
const calisan = new WeakMap()

export function durdur(oyuncu) {
 cancelAnimationFrame(calisan.get(oyuncu))
 calisan.delete(oyuncu)
}

export function hareket(klasor, ad) {
 const kareler = Array.from({length:10}, (_, i) => {
  const img = new Image()
  img.src = klasor + 'tepki/' + ad + '-' + i + '.webp'
  img.decode().catch(() => {}) // Henüz yüklenmediyse son sağlam poz ekranda kalır.
  return img
 })
 return (oyuncu, temas) => {
  durdur(oyuncu)
  const hedefler = oyuncu instanceof HTMLImageElement ? [oyuncu] : oyuncu.querySelectorAll('img')
  const baslangic = performance.now()
  let son = -1
  function goster(simdi) {
   if(!oyuncu.isConnected)return
   const i = Math.min(9, Math.floor(Math.max(0, simdi-baslangic)*12/1000))
   if(i!==son && kareler[i].naturalWidth) {
    for(const img of hedefler)img.src=kareler[i].src
    temas?.(i)
    son=i
   }
   if(i<9)calisan.set(oyuncu, requestAnimationFrame(goster))
   else calisan.delete(oyuncu)
  }
  goster(baslangic)
 }
}
