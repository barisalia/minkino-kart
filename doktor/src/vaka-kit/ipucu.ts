// Minik Doktor · ipucu merdiveni (KALITE-KURALLARI 6: boş bekleme yok). Bütün vakalarda aynı davranış; çocuk dokunmadan
// geçen süreye göre: 1,2 sn sıradaki alet zıplar ve parlar · 2,4 sn aletin kendisi yapılacak hareketi gösterir · 5 sn Kino söyler.
// Çocuk başlayana dek yinelenir. Dokunuş, aşama geçişi, alet elde ya da geçiş sırasında sayaç sıfırlanır.
// Test kipinde kapalı: akış testleri süreye bağlı kalmasın. Sözler bekleme odasının klasöründe (assets/doktor/klinik/ses).
import { TEST_MODU } from '../../../src/ui/dom';
import { efekt, konus, konusuyor } from '../ses';
import { doktorEli } from './el';
import type { Nokta } from '../vaka/veri';

// 14 Aralık (Barış: "ne oynadığımı ben bile anlamıyorum"): hedef ilk 3 saniyede belli olur. 1,2 sn'de sıradaki şey zıplar, 2,4 sn'de
// yapılacak hareketi kendisi gösterir (aletin eşi yerinden kalkıp hedefine gider), 5 sn'de Kino söyler; çocuk başlayana dek yinelenir.
export const IPUCU_MS = { zipla: 1200, iz: 2400, kino: 5000, basaDon: 5800 } as const;

// Aynı oturumda sahne yeniden kurulsa da yalnız otomatik sözlerin geçmişini koru.
const otomatikBaslangiclar = new Map<string, number[]>();
function otomatikIpucu(ad: string) {
  const simdi = performance.now();
  const sonBesDakika = (otomatikBaslangiclar.get(ad) ?? []).filter(t => simdi - t < 300_000);
  if (sonBesDakika.length >= 3) return;
  // Yüklenirken başka bir söz araya girerse başlamayan ipucu hakkı tüketmesin.
  void konus(ad, () => {
    sonBesDakika.push(performance.now());
    otomatikBaslangiclar.set(ad, sonBesDakika);
  });
}
/**
 * Hedef halkaları (dokunulacak yerin parlak halkası, ör. Mino'nun çenesi, yanaklar, hastanın kolu) ancak çocuk bu kadar dokunmadan
 * bekleyince görünür (Yönetici, 26 Kasım: sürekli duran yarı saydam halka kirli görünüyor). Sahnede `vk-bosta` sınıfı; CSS'te halka
 * yalnız onun altında çizilir (vaka.css, disler.css).
 */
export const BOSTA_MS = 900;
export interface IpucuAyar {
  sahne: HTMLElement;
  olcek: () => number;
  /** ipucu hiç olmasın (kutlama, son, vaka bitti) */
  kapali: () => boolean;
  /** çocuk şu an bir şey yapıyor (alet elde, görünüm geçişi): sayaç sıfırlanır */
  mesgul: () => boolean;
  /** yakın planda mı (yoksa masada) */
  yakinda: () => boolean;
  /** sıradaki dokunulacak şeyler (alet düğmeleri, çanta, hastanın dokunma düğmesi) */
  hedefler: () => HTMLElement[];
  /** yıldız izinin varacağı yer (sahne pikseli): hastanın yüzü */
  varis: () => Nokta;
  /** Vakanın bu adımına özgü hareket gösterildiyse genel iz çizilmez. */
  ornek?: () => boolean;
  /** Aletin hastada işini yapacağı ilk yer (sahne pikseli): el aletten oraya gider. Yoksa yalnız aletin üstüne basar. */
  yol?: (dugme: HTMLElement) => readonly Nokta[];
  ziplat: (e: HTMLElement) => void;
  parilti: (p: Nokta, boy: number) => void;
  /** Kino gösterir (yakın planda "göster" pozu, masada zıplama) */
  kinoGosterir: () => void;
  /** test için: her basamak atıldığında */
  basamak?: (n: 1 | 2 | 3) => void;
}

export function ipucuMerdiveni(a: IpucuAyar): { etkilesti: () => void; kare: (an: number) => void } {
  let son = performance.now(), basamak = 0, tur = 0;
  const M = IPUCU_MS;
  const etkilesti = () => { son = performance.now(); basamak = 0; tur = 0; };
  a.sahne.addEventListener('pointerdown', etkilesti, { capture: true });
  const calisan = () => a.hedefler().filter(h => !h.hidden && h.isConnected && h.getClientRects().length > 0);
  const el = doktorEli(a.sahne, a.olcek, () => {
    if (a.kapali() || a.mesgul()) return null;
    const h = calisan();
    // "Hangi alet?" sorusunda el cevabı hemen vermez: soru doğru aleti gösterene kadar bekler
    if (!h.length || h.filter(x => x.classList.contains('vk-soru-secenek')).length > 1) return null;
    return { dugme: h[0], varis: a.yol?.(h[0])[0] };
  });
  const merkez = (e: Element): Nokta => {
    const r = e.getBoundingClientRect(), s = a.sahne.getBoundingClientRect(), S = a.olcek();
    return { x: (r.left + r.width / 2 - s.left) / S, y: (r.top + r.height / 2 - s.top) / S };
  };
  let bosta = false;
  const bostaYaz = (v: boolean) => { if (v !== bosta) { bosta = v; a.sahne.classList.toggle('vk-bosta', v); } };
  function kare(an: number) {
    if (TEST_MODU || a.kapali()) { bostaYaz(false); el.duraklat(true); return; }
    const dur = a.mesgul() || document.hidden;
    el.duraklat(dur);
    if (dur) { son = an; basamak = 0; bostaYaz(false); return; }
    bostaYaz(an - son >= BOSTA_MS);
    const bos = an - son;
    if (bos > M.basaDon) { son = an - M.zipla; basamak = 0; tur++; return; }
    // İpucu zamanı gelmeden her animasyon karesinde hedef listesi kurma.
    if (basamak === 3 || bos <= (basamak === 0 ? M.zipla : basamak === 1 ? M.iz : M.kino)) return;
    const hedefler = a.hedefler().filter(h => !h.hidden && h.isConnected);
    if (!hedefler.length) return;
    if (bos > M.zipla && basamak < 1) {
      basamak = 1; a.basamak?.(1);
      for (const h of hedefler) { a.ziplat(h); a.parilti(merkez(h), 150); }
      efekt('e-cin', 0.22, 1.4);
    } else if (basamak < 2) {
      basamak = 2; a.basamak?.(2);
      // aletin soluk eşi bir kez gezer; sonra yolu yalnız el gösterir (aynı anda iki işaret olmaz)
      if (tur > 0) return;
      if (a.ornek?.()) return;
      const b = merkez(hedefler[0]), v = a.varis();
      for (let i = 0; i <= 4; i++) setTimeout(() => { if (basamak === 2 && a.sahne.isConnected && !a.mesgul() && !a.kapali()) a.parilti({ x: b.x + (v.x - b.x) * (i / 4), y: b.y + (v.y - b.y) * (i / 4) }, 120 + i * 12); }, i * 110);
      a.ziplat(hedefler[0]);
    } else {
      basamak = 3; a.basamak?.(3);
      hedefler.forEach(a.ziplat);
      a.kinoGosterir();
      // söz her turda değil: ilk turda ve sonra her üç turda bir (hareket ise her turda gösterilir)
      if (tur % 3 === 0 && !konusuyor()) otomatikIpucu(a.yakinda() ? 'kl-ipucu-2' : Math.random() < 0.5 ? 'kl-ipucu-1' : 'kl-ipucu-3');
    }
  }
  return { etkilesti, kare };
}
