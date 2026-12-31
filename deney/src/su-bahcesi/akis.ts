import type { YasKumesi } from '../deney-mantik';

export type Yon = -1 | 0 | 1;
export type Oluk = { x: number; y: number; yari: number; aci: number; hedef: number };
export type Damla = { x: number; y: number; v: number; oluk: number; son: number; cark: number };
export type Duzen = {
  bulut: number; sinir: [number, number]; oluklar: Oluk[]; saksilar: number[];
  carklar: number[]; gereken: number;
};
export const TOPRAK = 507;
export const EGIM = .234;
export const aralik = (x: number, alt: number, ust: number) => Math.min(ust, Math.max(alt, x));
const oluk = (x: number, y: number, yari: number, yon: Yon): Oluk => ({x,y,yari,aci: yon * EGIM, hedef: yon * EGIM});
export const turlar = {
  minik: ['bulut', 'ikiz', 'kaydir', 'salla', 'degirmen'],
  dort: ['bulut', 'salla', 'kaydir', 'degirmen', 'irmak', 'bahce'],
  bes: ['ikiz', 'degirmen', 'irmak', 'yol', 'bahce', 'selale'],
} as const;
type Tur = (typeof turlar)[YasKumesi][number] | 'serbest';
export function kur(tur: Tur, yas: YasKumesi): Duzen {
  const d: Duzen = {bulut: 553, sinir:[224,908], oluklar:[], saksilar:[], carklar:[], gereken: yas === 'minik' ? 12 : yas === 'dort' ? 17 : 22};
  switch(tur) {
    case 'bulut': d.saksilar = [352,798]; d.carklar=[399,751]; break;
    case 'ikiz': d.saksilar = [302,563,824]; d.carklar=[349,610,777]; d.bulut=430; break;
    case 'kaydir':
      d.bulut = 557; d.oluklar = [oluk(382,288,122,-1),oluk(742,288,122,1)];
      d.saksilar=[262,862]; break;
    case 'salla':
    case 'degirmen':
      d.oluklar = [oluk(560,247,236,0)]; d.sinir=[402,718];
      d.saksilar=[329,791];
      if(tur==='degirmen') d.carklar=[380,740];
      break;
    case 'irmak':
      d.oluklar=[oluk(350,238,115,0),oluk(770,238,115,0)];
      d.saksilar=[238,462,658,882]; d.carklar=[286,834]; break;
    case 'yol':
      d.oluklar=[oluk(560,193,208,1),oluk(355,320,118,0)];
      d.sinir=[415,705];d.saksilar=[240,470,765];d.carklar=[714]; break;
    case 'bahce':
      d.bulut=560; d.oluklar=[oluk(350,234,115,1),oluk(770,234,115,-1)];
      d.saksilar=[238,462,658,882];d.carklar=[286,414,706,834];break;
    case 'selale':
    case 'serbest':
      d.oluklar=[oluk(560,192,208,0),oluk(355,322,118,0),oluk(765,322,118,0)];
      if (tur !== 'serbest') d.sinir=[419,701];
      d.saksilar=[240,470,650,880];break;
  }
  return d;
}
// Tek koordinat sistemi. Oluk görselindeki su yatağı, yıldız milinin yaklaşık %4 üstünde.
export const yuzey = (o: Oluk, x: number) => o.y + (x - o.x) * Math.tan(o.aci) - .091 * o.yari / Math.cos(o.aci);
const uc = (o: Oluk, yon: number) => o.x + o.yari * (yon * Math.cos(o.aci) + .091 * Math.sin(o.aci));
export function eg(o: Oluk, yon: Yon) { o.hedef = yon * EGIM; }
export function yeni(x: number): Damla { return {x, y: 87, v: 45, oluk:-1, son:-1, cark:-1}; }
// Küçük adımla düşüş. Bir oluğun üst kenarını kesen su, eğim değişince de yüzeyde kalır.
// Damla çıkıştan sonra düşer ve aynı oluğa geri dönmez. Yatayda yön uydurulmaz.
export function ilerlet(p: Damla, d: Duzen, dt: number): number {
  if (p.oluk >= 0) {
    const o = d.oluklar[p.oluk];
    const a = Math.abs(o.aci) < .012 ? 0 : o.aci;
    p.v += (5450 * Math.sin(a) - (a ? 2.2 : 16) * p.v) * dt;
    p.x += p.v * dt;
    const sol = uc(o,-1), sag = uc(o,1);
    if (p.x < sol || p.x > sag) {
      p.x = aralik(p.x,sol,sag); p.v = 65; p.son=p.oluk; p.oluk=-1;
    }
    p.y = yuzey(o,p.x);
    return -1;
  }
  const once = p.y;
  p.v = Math.min(800,p.v + 1450 * dt);
  p.y += p.v * dt;
  for (const [i,o] of d.oluklar.entries()) {
    if (i <= p.son || p.x < uc(o,-1) || p.x > uc(o,1)) continue;
    const y = yuzey(o,p.x);
    if (once <= y + 5 && p.y >= y) { p.y = y; p.v = 0; p.oluk=i; return -1; }
  }
  if (once < 337 && p.y >= 337) p.cark=d.carklar.findIndex(x => Math.abs(p.x-x)<66);
  if (p.y < TOPRAK) return -1;
  return d.saksilar.findIndex(x=>Math.abs(p.x-x)<69);
}

// Boşta kalınca yalnız bir sonraki hareketi göster; mevcut açıları ve sulanmış saksıları hesaba kat.
export function ipucu(d: Duzen, dolu: number[]): {oluk:number; x:number} | null {
  const acik = (i: number) => dolu[i]<d.gereken;
  if (!dolu.some((_,i)=>acik(i))) return null;
  const ikili = d.oluklar.length>1 && d.oluklar[0].y===d.oluklar[1].y;
  const sirali = d.oluklar.length>1 && !ikili;
  let i = dolu.findIndex((_,i)=>acik(i));
  const yakin = (x:number)=>Math.abs(d.bulut-x);
  if(!d.oluklar.length) {
    d.saksilar.forEach((x,j)=>{if(acik(j)&&yakin(x)<yakin(d.saksilar[i]))i=j;});
    return yakin(d.saksilar[i]) < 43 ? null : {oluk:-1,x:d.saksilar[i]};
  }
  if(ikili){
    const yakinOluk=yakin(d.oluklar[0].x)<yakin(d.oluklar[1].x)?0:1;
    const boy=d.saksilar.length/2;
    for(let j=yakinOluk*boy;j<(yakinOluk+1)*boy;j++)if(acik(j)){i=j;break;}
  }
  const ilk=ikili?Math.floor(i/(d.saksilar.length/2)):0;
  const o=d.oluklar[ilk];
  if(yakin(o.x)>o.yari-32)return {oluk:-1,x:o.x};
  const hedef=d.saksilar[i], alt=hedef<560?1:2;
  const yardim=(n:number)=>{
    const m=d.oluklar[n], yon=Math.sign(hedef-m.x);
    return m.hedef*yon>.07 ? null : {oluk:n,x:m.x+yon*m.yari*.76};
  };
  return yardim(ilk) ?? (sirali && d.oluklar[alt]?yardim(alt):null);
}
