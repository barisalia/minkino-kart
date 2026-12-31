import type { Yas } from '../plan';
import { ABC, abcPlani, kayitliOrnek, type AbcHarf } from './abc-veri';

const SIRA = 'minkino-ingilizce-abc-v1';
const ADET = 3;
const MOD = 2147483647;

export function abcOturumu(yas: Yas) {
  const anahtar = 'minkino-ingilizce-abc-ara-v1-' + yas;
  let bas = 0;
  let ara: Record<string,unknown> = {};
  try {
    const sonraki = JSON.parse(localStorage.getItem(SIRA) ?? '{}')?.sonraki;
    if (Number.isSafeInteger(sonraki) && sonraki >= 0) bas = sonraki % ABC.length;
    const kayit = JSON.parse(localStorage.getItem(anahtar) ?? '{}');
    if (kayit?.bas === bas) ara = kayit;
  } catch { /* Depo yoksa aynı sayfada oynanır. */ }

  function tamsayi(x: unknown, son: number) {
    return typeof x === 'number' && Number.isSafeInteger(x) && x >= 0 && x <= son ? x : 0;
  }
  // Seçenekleri kayıttan yüklemeyiz. Aynı karıştırmayla onaylı listeden yeniden kurarız.
  const tohum = tamsayi(ara.tohum, MOD-1) || 1 + Math.floor(Math.random() * (MOD-1));
  let n = tohum;
  const rnd = () => (n = n * 48271 % MOD) / MOD;
  const turlar = abcPlani(yas, bas, ADET, rnd);
  const parcalar = turlar.map(t => {
    if (yas !== '2-3') return abcPlani('5+',ABC.findIndex(x=>x.id===t.harf),1,rnd)[0].eslestir!;
    const diger = ['a','m','o'].find(id=>id!==t.harf)!;
    return rnd()<.5 ? [t.harf,diger] : [diger,t.harf];
  });
  const sira = rnd()<.5 ? [1,0,2] : [0,2,1];
  const evreler = (['tanit','bul','eslestir'] as const).slice(0,yas==='2-3'?1:yas==='4'?2:3);
  const toplam = ADET * (evreler.length + 1);
  let adim = tamsayi(ara.adim, toplam-1);
  let hata = tamsayi(ara.hata, 2);
  const secimler = new Map<string,AbcHarf>();
  if (ara.sozler && typeof ara.sozler === 'object') {
    for (const {harf} of turlar) {
      const soz = (ara.sozler as Record<string,unknown>)[harf];
      const k = kayitliOrnek(harf,soz);
      if (k && k.soz===soz) secimler.set(harf,k);
    }
  }
  let bagaj = typeof ara.bagaj==='string' ? secimler.get(ara.bagaj) : undefined;
  let teslim = ara.teslim===true;
  function yaz() {
    if (adim===toplam) return;
    const sozler=Object.fromEntries([...secimler].map(([id,k])=>[id,k.soz]));
    try { localStorage.setItem(anahtar,JSON.stringify({bas,tohum,adim,hata,sozler,bagaj:bagaj?.id,teslim})); }
    catch { /* Bellekteki seçimler kalır. */ }
  }
  return {
    bas,turlar,parcalar,sira,evreler,secimler,
    get adim(){return adim;},
    get hata(){return hata;},
    get bagaj(){return bagaj;},
    ayir(k: AbcHarf, kendiSecti=true) {
      secimler.set(k.id,k);
      if (kendiSecti || (!bagaj && !teslim)) bagaj=k;
      yaz();
    },
    treneVer() {
      const yuk = bagaj;
      bagaj=undefined;
      teslim=true;
      yaz();
      return yuk;
    },
    yanlis() { hata=Math.min(2,hata+1); yaz(); },
    dogru() {
      hata=0;
      adim++;
      if (adim<toplam) { yaz(); return; }
      try {
        localStorage.setItem(SIRA, JSON.stringify({sonraki:(bas+ADET)%ABC.length}));
        localStorage.removeItem(anahtar);
      } catch { /* Geçici oturum */ }
    },
  };
}
