// Türkçe 1.2 · koleksiyon odası "Ceren'in sınıfı" (Barış'ın seçimi, 25 Kasım). Her biten harfin eşyası sınıfta yerini alır;
// bekleyenler yerinde soluk gölge (aynı çizim, CSS süzgeci). Odaya yeni gelen eşya masadaki yeşil yıldızlı kutudan çıkıp
// yerine uçar ve parlar; dokunulan eşya zıplar, pırıltı saçar.
// Çizimler (assets/alfabe/oda/, Paket Türkçe-K1'in parçaları) gelmeden oda görünmez; test kipinde ?oda=1 ile taslak.
import { TEST_MODU } from '../../src/ui/dom';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import TABAN from './oda-taban.json';
import { ANAHTARLIK_YERI, ESYALAR, ESYA_YERLERI, KITAPLIK_YERI, ODA_CIZIMLERI, PANO_RAF, odaDurumu, type Esya } from './oda-esyalari';
import { cerenYuzu } from './konusma-dersi';
import { cerenSevinsin, parilti, pariltiNokta } from './cila';
import { oyunSesi } from './oyun-sesi';
import './oda.css';

const dosyalar = import.meta.glob<string>('../../assets/alfabe/oda/*.webp', { eager: true, query: '?url', import: 'default' });
const cizim = (ad: string) => dosyalar['../../assets/alfabe/oda/' + ad + '.webp'];
const istek = () => (TEST_MODU && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('oda') : null);
/** Oda açık mı: bütün parçalar geldiyse (test kipinde ?oda=1/0 zorlar). */
export const odaAcik = () => { const i = istek(); return i !== null ? i === '1' : ODA_CIZIMLERI.every((a) => !!cizim(a)); };

const GORULEN = 'minkino-oda-gorulen-v1';
function gorulenler(): string[] {
  try {
    const ids: unknown = JSON.parse(dersKaydiniOku(GORULEN) ?? '[]');
    return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
  } catch { return []; }
}
function gorulduYaz(ids: string[]) { dersKaydiniYaz(GORULEN, JSON.stringify(ids)); }
/** Odaya henüz bakılmamış yeni eşya var mı (haritadaki giriş düğmesi bunu gösterir). */
export const odadaYeniVar = (biten: readonly string[]) => { const g = gorulenler(); return biten.some((id) => !g.includes(id)); };

/** kitap: okunan öykü sayısı (kitaplık); anahtar: kazanılan Hece Evleri anahtarı sayısı (anahtarlık). */
export type OdaSecenek = { biten: readonly string[]; oku: (id: string, sonra?: () => void) => void; sesVar: (id: string) => boolean; kitap?: number; anahtar?: number;
  /** Günlük sürpriz açıksa yeşil yıldızlı kutu sürpriz rafını açar (surpriz-raf.ts). */
  surprizRaf?: () => void };

/** Rafın orta gözünde kitap sırtları (en çok 6, fazlası sayıyla) ve üst gözde anahtarlar (en çok 5, fazlası sayıyla). */
function koleksiyonHTML(o: OdaSecenek): string {
  const kitap = Math.max(0, o.kitap ?? 0), anahtar = Math.max(0, o.anahtar ?? 0);
  const fazla = (n: number, sinir: number) => (n > sinir ? '<b class="oda-sayi">' + n + '</b>' : '');
  const kitaplar = kitap ? '<div class="oda-kitaplik" style="left:' + KITAPLIK_YERI.x + '%;top:' + KITAPLIK_YERI.y + '%" role="img" aria-label="Okuduğun öyküler: ' + kitap + '">' +
    Array.from({ length: Math.min(6, kitap) }, (_, i) => cizim('kitap-' + (i + 1)) ? '<img src="' + cizim('kitap-' + (i + 1)) + '" alt="" draggable="false">' : '<i></i>').join('') + fazla(kitap, 6) + '</div>' : '';
  const anahtarlar = anahtar ? '<div class="oda-anahtarlik" style="left:' + ANAHTARLIK_YERI.x + '%;top:' + ANAHTARLIK_YERI.y + '%" role="img" aria-label="Hece Evleri anahtarların: ' + anahtar + '">' +
    Array.from({ length: Math.min(5, anahtar) }, (_, i) => '<span style="--i:' + i + '">' + (cizim('anahtar') ? '<img src="' + cizim('anahtar') + '" alt="" draggable="false">' : '<i></i>') + '</span>').join('') + fazla(anahtar, 5) + '</div>' : '';
  return kitaplar + anahtarlar;
}

/** Raflı zemin (Paket Türkçe-O2) gelince onu kullan: panodaki eşyalar raflara oturur. */
const RAFLI = !!cizim('zemin-rafli');
const ZEMIN = RAFLI ? 'zemin-rafli' : 'zemin';
export function odaKur(kok: HTMLElement, o: OdaSecenek): () => void {
  const taslak = ODA_CIZIMLERI.some((a) => !cizim(a));
  const g = gorulenler();
  const d = odaDurumu(o.biten);
  const yeniler = d.kazanilan.filter((e) => !g.includes(e.id));
  kok.classList.add('oda-kap');
  if (taslak) kok.classList.add('oda-taslak');
  const esyaHTML = (e: Esya, kazanildi: boolean) => {
    const p = ESYA_YERLERI.get(e.id)!, src = cizim(e.dosya);
    // Rafa ve sıraya oturan eşya: görünen alt kenarı yuvanın çizgisinde, altında temas gölgesi (alfa ölçüsü: oda-taban.json).
    // Raflı zemin geldiyse panodaki eşya da kendi sırasının rafına oturur.
    const rafli = e.yuva === 'pano' && RAFLI && PANO_RAF[p.y] !== undefined;
    const t = e.yuva !== 'pano' || rafli ? (TABAN as Record<string, number[]>)[e.dosya] : undefined;
    const otur = t ? ';--ty:' + t[5] + ';--gx0:' + t[6] + ';--gx1:' + t[7] : '';
    const y = rafli ? PANO_RAF[p.y] : p.y;
    return '<button type="button" class="oda-esya" data-id="' + e.id + '" data-durum="' + (kazanildi ? 'var' : 'bekliyor') + '" data-yuva="' + e.yuva +
      '"' + (rafli ? ' data-oturur="1"' : '') + ' style="left:' + p.x + '%;top:' + y + '%' + otur + '" aria-label="' + (kazanildi ? e.ad : e.harf + ' harfinin eşyası, seni bekliyor') + '"' + (kazanildi ? '' : ' tabindex="-1"') + '>' +
      (src ? '<img src="' + src + '" alt="" draggable="false">' : '<b>' + e.harf + '</b>') + '</button>';
  };
  // Sahne zeminin oranında (1672 × 941): iPad'de sığar, telefonda ekran genişliğinde ve kap dikey kaydırılır.
  kok.innerHTML = '<div class="oda-sahne">' +
    (cizim(ZEMIN) ? '<img class="oda-zemin" src="' + cizim(ZEMIN) + '" alt="" draggable="false">' : '<div class="oda-zemin"></div>') +
    '<div class="oda-ceren kursulu" aria-hidden="true">' + cerenYuzu('oda-ceren-yuz') + '</div>' +
    '<div class="oda-esyalar" role="list" aria-label="Sınıfa gelen eşyalar: ' + d.kazanilan.length + ' / 29">' +
    d.kazanilan.map((e) => esyaHTML(e, true)).join('') + d.bekleyen.map((e) => esyaHTML(e, false)).join('') + '</div>' +
    koleksiyonHTML(o) +
    (o.surprizRaf ? '<button type="button" class="oda-kutu oda-surpriz-ac" aria-label="Sürpriz rafım">' : '<div class="oda-kutu" aria-hidden="true">') +
    (cizim('kutu') ? '<img src="' + cizim('kutu') + '" alt="" draggable="false">' : '') + (o.surprizRaf ? '</button>' : '</div>') + '</div>';
  // Yatay telefonda oda dikey kaydırılır: açılışta Ceren'in yüzü alt kenardan kesilmesin diye kadrajı yumuşakça aşağı al.
  // İlk harflerin eşyası panonun üst sırasında: son kazanılan (yeni gelecekse ilk gelecek) eşya kadraj dışında kalmasın (23 Aralık).
  const kadraj = (id: string | undefined) => {
    const son = kok.scrollHeight - kok.clientHeight, b = kok.querySelector<HTMLElement>('.oda-esya[data-id="' + id + '"]');
    if (son <= 0) return 0;
    const ust = b ? b.getBoundingClientRect().top - kok.getBoundingClientRect().top + kok.scrollTop - 10 : son;
    return Math.max(0, Math.round(Math.min(son * 0.72, ust)));
  };
  requestAnimationFrame(() => { kok.scrollTop = kadraj((yeniler[0] ?? d.kazanilan.at(-1))?.id); });
  const zamanlar: number[] = [];
  if (o.surprizRaf) kok.querySelector<HTMLButtonElement>('.oda-surpriz-ac')!.onclick = o.surprizRaf;
  kok.querySelectorAll<HTMLButtonElement>('.oda-esya[data-durum="var"]').forEach((b) => {
    b.onclick = () => {
      const e = ESYALAR.find((x) => x.id === b.dataset.id)!;
      b.classList.remove('oda-zipla'); void b.offsetWidth; b.classList.add('oda-zipla');
      parilti(b, 6);
      const ses = 'oda-' + e.dosya;
      if (o.sesVar(ses)) o.oku(ses); else oyunSesi('parilti');
    };
  });
  // Yeni eşyalar: kutudan sırayla çıkıp yerine uçar (kutunun ortasından eşyanın yerine), parlar; Ceren sevinir.
  const kutu = kok.querySelector<HTMLElement>('.oda-kutu')!;
  yeniler.forEach((e, i) => {
    const b = kok.querySelector<HTMLElement>('.oda-esya[data-id="' + e.id + '"]');
    if (!b) return;
    b.classList.add('oda-gelecek');
    // Sıra değişince kadraj eşyadan az önce kayar; uçuş durmuş kadrajda ölçülür.
    if (i) zamanlar.push(window.setTimeout(() => {
      const y = kadraj(e.id);
      if (Math.abs(y - kok.scrollTop) > 8) kok.scrollTo({ top: y, behavior: 'smooth' });
    }, 500 + i * 900 - 420));
    zamanlar.push(window.setTimeout(() => {
      const k = kutu.getBoundingClientRect(), r = b.getBoundingClientRect();
      b.classList.remove('oda-gelecek');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && r.width) {
        const dx = k.left + k.width / 2 - (r.left + r.width / 2), dy = k.top + k.height / 2 - (r.top + r.height / 2);
        b.animate([{ translate: dx + 'px ' + dy + 'px', scale: .3 }, { translate: dx * .4 + 'px ' + (dy * .4 - 80) + 'px', scale: 1.15, offset: .55 }, { translate: '0 0', scale: 1 }],
          { duration: 820, easing: 'cubic-bezier(.3,.7,.3,1)' }).finished.then(() => {
          const s = b.getBoundingClientRect(); pariltiNokta(s.left + s.width / 2, s.top + s.height / 2, 9, Math.max(60, s.width));
        }, () => {});
      }
      oyunSesi('birles');
      if (i === yeniler.length - 1) cerenSevinsin();
    }, 500 + i * 900));
  });
  gorulduYaz([...new Set([...g, ...d.kazanilan.map((e) => e.id)])]);
  return () => zamanlar.forEach(clearTimeout);
}
