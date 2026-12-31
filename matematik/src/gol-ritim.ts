import type { Grup } from './muzikli-domino-mantik';

export const oyuncular = ['kurbaga','ordek','baykus'] as const;
export type Solist = typeof oyuncular[number];
export type Vurus = { ses: Solist; ara: number };
export type Parti = {
  tur: number;
  dizi: Vurus[];
  asama: 'yaz' | 'bul' | 'taklit' | 'konser';
  dogru: number;
  eksik: number;
};
export const boy = (grup:Grup) => grup==='minik' ? 3 : grup==='dort' ? 4 : 5;
export const yeniParti = (tur=0):Parti => ({tur, dizi:[], asama:'yaz',dogru:0,eksik:-1});

// Dokunuş aralıklarını koru, düşünmek veya oyuna dönmek için verilen molayı kaydetme.
export function zaman(ms:number) {
  if (!Number.isFinite(ms) || ms>1450) return 560;
  return Math.max(280,Math.min(840,Math.round(ms/70)*70));
}

export function minonunSirasi(grup:Grup,tur:number):Parti {
  const ornekler=[
    [0,1,0,2,0], [2,2,1,0,1], [1,0,2,2,0],
    [0,0,2,1,2], [1,2,1,0,0], [2,1,0,2,1],
  ];
  const notalar=ornekler[tur%ornekler.length].slice(0,boy(grup));
  const dizi=notalar.map((n,i)=>({ses:oyuncular[n],ara:grup==='minik'?770:[630,420,700,420,560][i]}));
  return {...yeniParti(tur),asama:'taklit',dizi};
}

export function ekle(p:Parti,grup:Grup,ses:Solist,ms:number):Parti {
  if(p.asama!=='yaz')return p;
  const dizi=p.dizi.concat({ses,ara:p.dizi.length?zaman(ms):560});
  if(dizi.length<boy(grup))return {...p,dizi};
  // Sorulan ses gerçekten çocuğun bestelediği ezgiden geliyor.
  const eksik=grup==='minik'?dizi.length-1:(p.tur+1)%dizi.length;
  return {...p,dizi,asama:'bul',eksik};
}

export function beklenen(p:Parti) {
  return p.asama==='taklit'?p.dogru:p.asama==='bul'?p.eksik:-1;
}
export function yanitla(p:Parti,ses:Solist):Parti {
  const n=beklenen(p);
  if(n<0||p.dizi[n]?.ses!==ses)return p;
  if(p.asama==='taklit' && n+1<p.dizi.length) return {...p,dogru:n+1};
  return {...p,asama:'konser',eksik:-1,dogru:p.dizi.length};
}

export function partiOku(ham:string|null,grup:Grup):Parti {
  try {
    const p=JSON.parse(ham??'null');
    if (!p||!Number.isSafeInteger(p.tur)||p.tur<0||p.tur>1e8||!Array.isArray(p.dizi)||
        p.dizi.length>boy(grup)||!p.dizi.every((v:Vurus)=>v&&oyuncular.includes(v.ses)&&
          Number.isInteger(v.ara)&&v.ara>=280&&v.ara<=840))return yeniParti();
    const dizi:Vurus[]=p.dizi.map(({ses,ara}:Vurus)=>({ses,ara}));
    const kayit={...yeniParti(p.tur),dizi};
    const n=dizi.length;
    if(n<boy(grup))return kayit;
    if(p.asama==='bul'&&Number.isInteger(p.eksik)&&p.eksik>=0&&p.eksik<n)return {...kayit,asama:'bul',eksik:p.eksik};
    if(p.asama==='taklit'&&Number.isInteger(p.dogru)&&p.dogru>=0&&p.dogru<n)return {...kayit,asama:'taklit',dogru:p.dogru};
    if(p.asama==='konser')return {...kayit,asama:'konser',dogru:n};
  } catch { /* Geçersiz kayıt yalnızca göl partisini sıfırlar. */ }
  return yeniParti();
}

// İlk vuruştan itibaren gerçek zamanları kullan. Hızlı ezgide komşu vuruşları ayır.
// Küçüklerin dokunuşunu daha uzun bekle. Arada çalınan sesler de her zaman duyulur.
export function eslikVurusu(an:number,son:number,sira:number,dizi:readonly Vurus[],grup:Grup){
  if(sira<0||sira>=dizi.length||!Number.isFinite(an-son))return -1;
  const fark=an-son, sonraki=dizi[sira+1]?.ara;
  const pay=grup==='minik'?350:grup==='dort'?285:235;
  if (fark<0)return -1;
  const erken=sonraki?Math.min(140,sonraki*.34):0;
  if(sonraki&&fark>=sonraki-erken&&fark<sonraki+pay)return sira+1;
  return fark<=pay?sira:-1;
}

