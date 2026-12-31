// @ts-check
// Koordinatlar soldan, yukarıdan sıfır tabanlı. Her robot kendi halısında.
export const yon = {sol:[-1,0], yukari:[0,-1], asagi:[0,1], sag:[1,0]}
export const ad = {sol:'Sol', yukari:'Yukarı', asagi:'Aşağı', sag:'Sağ'}
const oda = (en, bas, son, esya) => ({en,bas,son,esya})
export const kucuk = [
  [oda(3,[0,2],[2,1],{'1,1':'minder','0,0':'kutu'})],
  [oda(3,[2,2],[0,1],{'1,1':'legen','2,0':'kutu'})],
  [oda(3,[0,2],[0,0],{}), oda(3,[1,2],[1,0],{})]
]
export const buyuk = [
  [oda(5,[0,2],[4,0],{'1,0':'kutu','3,1':'legen','2,2':'minder'})],
  [oda(5,[4,2],[0,1],{'2,2':'kutu','1,0':'minder','0,2':'legen'})],
  [oda(3,[0,2],[2,0],{'1,1':'kutu'}),oda(3,[0,2],[2,0],{'1,1':'minder'})]
]
// İlk piknikte öğrendiği üç işi ikinci piknikte farklı bir yoldan yapar.
export function rota(ileri){
  return ileri ? [...buyuk,
    [oda(5,[0,2],[4,0],{'1,2':'kutu','3,1':'minder'})],
    [oda(5,[4,2],[0,0],{'3,2':'kutu','2,0':'legen'})],
    [oda(3,[2,2],[0,0],{'1,2':'minder'}),oda(3,[2,2],[0,0],{'2,0':'kutu'})]
  ] : [...kucuk,
    [oda(3,[0,2],[2,0],{'1,1':'minder','1,2':'kutu'})],
    [oda(3,[2,0],[0,2],{'1,1':'legen','2,1':'kutu'})],
    [oda(3,[1,2],[0,0],{'0,1':'minder'}),oda(3,[2,2],[1,0],{})]
  ]
}
// Kayıt bozuksa robotları birbirinden ayırma veya hedefin üstünde başlatma.
export function konumGecerli(odalar,p){
  if(!Array.isArray(p)||p.length!==odalar.length)return false
  return odalar.every(({en,bas},i)=>{
    const k=p[i]
    return Array.isArray(k)&&k.length===2&&k.every(Number.isInteger)&&
      k[0]>=0&&k[0]<en&&k[1]>=0&&k[1]<3&&
      k.every((v,j)=>v-bas[j]===p[0][j]-odalar[0].bas[j])
  })&&!bitti(odalar,p)
}
export const basla = odalar => odalar.map(o=>o.bas)
export const bitti = (odalar,yer) => odalar.every((o,i)=>o.son[0]===yer[i][0] && o.son[1]===yer[i][1])
export function adim(odalar,yer,ok) {
  const [dx,dy]=yon[ok]
  const engel=[]
  const konum=odalar.map(({en,esya},i)=>{
    const [x,y]=yer[i], p=[x+dx,y+dy]
    if(p[0]<0 || p[0]>=en || p[1]<0 || p[1]>=3){
      engel.push('duvar')
      return yer[i]
    }
    engel.push(esya[p.join()] || null)
    return p
  })
  return {konum,engel}
}
// Çift robot küçük yaşta tek halıda. Biri kenara gelince ikisi de adımı yerinde yapar.
export function ilerle(odalar,yer,ok){
  const a=adim(odalar,yer,ok)
  if(a.engel.includes('duvar'))a.konum=yer
  return a
}
export function cozumler(odalar,limit=6,yer=basla(odalar)){
  const sonuc=[]
  function ara(p,yol){
    if(bitti(odalar,p)){sonuc.push(yol);return}
    if(yol.length>=limit)return
    for(const ok of Object.keys(yon)){
      const {konum,engel}=ilerle(odalar,p,ok)
      if(!engel.some(Boolean))ara(konum,[...yol,ok])
    }
  }
  ara(yer,[])
  return sonuc.sort((a,b)=>a.length-b.length)
}
// Hedefe kalan adımlar yetmiyorsa ilk düzeltilebilir ayrımı bul.
// Birden çok eşdeğer yol varsa yazılan tarife en yakın olanı koru.
export function duzelt(yollar,tarif) {
  const fark = yol => yol.reduce((n,o,i)=>n+Number(o!==tarif[i]),0)
  const enYakin=yollar.reduce((a,b)=>fark(a)<=fark(b)?a:b)
  return {sira:enYakin.findIndex((o,i)=>o!==tarif[i]),yol:enYakin}
}
