/** Canlanan resim çocuğun elinde: nereye dokunursa canlı oraya gider, kendisine dokunursa her seferinde başka bir şey yapar. Kimse dokunmazsa kısa sürede kendi kapanır. */
import { ANA_BOYALAR, type AnaBoya } from './boya-karistir';
import type { Canli } from './canli';
import type { Kelebek } from './kelebek';
import { kavanoz } from './masa';
import { herKare, oynat, type Nokta } from './sahne';
import { efekt, konusuyor, sozVar, soyle, type Soz } from './ses';

/** Dokunulan yer. `kagit`: asılı kâğıdın üstü, `duvar`: kalan her yer. */
export interface Yer { n: Nokta; ad: 'kino' | 'kavanoz' | 'kagit' | 'masa' | 'duvar'; boya?: AnaBoya }
/** Canlının çocuğa verdiği karşılıklar; iş bitince çözülür. `dost`: odadaki eski dosta dokunulduysa o kıpırdar, true döner. */
export interface Kol { git: (y: Yer) => Promise<unknown>; kendi: (kac: number) => Promise<unknown>; dost: (n: Nokta) => boolean }

/** Hiç dokunulmazsa, birkaç dokunuştan sonra ve artık doyunca ne kadar beklenir (ms). `EN_GEC`ten sonra ilk durakta, `SON`dan sonra süren iş bitince kapanır. */
const BEKLER = [7200, 5200, 4600, 3000], EN_GEC = 12500, SON = 17000;
let parmak: { n: Nokta; id: number } | undefined, sira: Nokta | undefined, sahnedeki: Kelebek | Canli | undefined, eli: Nokta | undefined, isi: Soz | undefined;
const davetSayisi = new Map<Soz, number>();
/** Basılı parmağın yeri: kelebek ve salyangoz onu izler. */
export const basili = () => parmak?.n;
/** Şaşırdı ya da dokunuldu: bir an büyüyüp küçülür. */
export const buyu = (k: Kelebek | Canli) => oynat(260, (p) => { k.kat = 1 + 0.13 * Math.sin(p * Math.PI); k.koy(k.x, k.y); }, (p) => p);
/** Canlının dokunulan ortası: kurbağa, salyangoz ve bukalemunun yer noktası ayağındadır. */
export const govdesi = (k: Kelebek | Canli): Nokta => ({ x: k.x, y: k.y - ('uc' in k || k.ad === 'bulut' ? 0 : k.w * 0.38) });
const ustunde = (k: Kelebek | Canli, n: Nokta) => { const g = govdesi(k); return Math.hypot(g.x - n.x, g.y - n.y) < Math.max(100, k.w * 0.4); };
/** Canlı sahneye çıkıyor: bundan sonra her dokunuş onundur. İşi varken dokunulan yer sırasını bekler, canlı hemen bir kıpırdar. */
export function sahneye(k: Kelebek | Canli | undefined) { sahnedeki = k; sira = eli = undefined; }
export function parmakBas(n: Nokta, id: number) { parmak = { n, id }; if (!sahnedeki) return; sira = n; efekt('kagit'); if (ustunde(sahnedeki, n)) sahnedeki.hat.bas(); void buyu(sahnedeki); }
export function parmakSur(n: Nokta, id: number) { if (parmak?.id === id) parmak.n = n; }
export function parmakKalk(id: number) { if (parmak?.id === id) parmak = undefined; }
/** Duran çocuğa el canlıyı gösterir; "yeniden dinle" düğmesi ne yapılacağını söyler. */
export const elindeEl = () => eli, elindeSoz = () => isi;

function yeri(n: Nokta): Yer {
  const boya = ANA_BOYALAR.find((b) => { const { x, y, o } = kavanoz.get(b)!.durus; return Math.abs(n.x - x) < 82 * o && Math.abs(n.y - y) < 104 * o; }); if (boya) return { n, ad: 'kavanoz', boya };
  if (n.x > 975 && n.x < 1668 && n.y > 60 && n.y < 889) return { n, ad: 'kagit' }; if (n.y > 790) return { n, ad: 'masa' };
  return { n, ad: n.x > 270 && n.x < 930 && n.y > 40 ? 'kino' : 'duvar' };
}
/** Çocuk oynar; duran çocukta ya da yeterince oynanınca çözülür. `davet`: ne yapılacağı, bu resim için en çok iki kez söylenir. `bos`: daha önce geçen bekleyiş. */
export function elinde(k: Kelebek | Canli, kol: Kol, davet: Soz, bos = 0) {
  return new Promise<void>((bitti) => {
    let gecen = 0, sayi = 0, kendine = 0, is = false, cagirdi = false; k.hat.yak(true); isi = davet;
    const birak = herKare((_, dt) => {
      gecen += dt; if (is) return; const n = gecen < SON ? sira : undefined;
      if (n) {
        sira = eli = undefined; is = true; sayi++; k.hat.yak(false);
        const p = ustunde(k, n) ? kol.kendi(kendine++) : kol.dost(n) ? Promise.resolve() : kol.git(yeri(n)); void p.catch(console.error).then(() => { is = false; bos = 0; if (!sira) k.hat.yak(true); }); return;
      }
      if (!sayi && !cagirdi && !sozVar()) { cagirdi = true; const c = davetSayisi.get(davet) ?? 0; if (c < 2) { davetSayisi.set(davet, c + 1); void soyle(davet); } }
      if (parmak) bos = 0; bos += dt; eli = !sayi && bos > 2400 && !konusuyor() ? govdesi(k) : undefined;
      if (gecen < SON && bos < (gecen > EN_GEC && sayi > 2 ? 1300 : BEKLER[Math.min(3, sayi)])) return;
      birak(); k.hat.yak(false); sahneye(undefined); isi = undefined; bitti();
    });
  });
}
