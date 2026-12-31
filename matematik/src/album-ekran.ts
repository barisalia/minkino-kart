// Matematik · Ödül albümü ekranı (album.ts'in görünümü). Sayı Treni'nde peronda duran küçük kitaba dokununca açılır: açık albüm,
// dört sekme (sayı, şekil, ölçü, fener), solda sayfanın çıkartma yuvaları, sağda o sayfanın süsü (dolunca renkli, dolmadan soluk).
// Yeni kazanılan çıkartmalar kitaptan uçarak yuvasına yapışır; sayfa yeni dolduysa Ceren süsün trene geldiğini söyler.
// Çizimler Astra'dan (assets/matematik/album/*.webp, Paket Matematik-Albüm); gelene kadar uygulamada kitap görünmez, test kipinde
// (?test=1&tren=1) yer tutucularla açılır. Kodla çizim yok: yer tutucu yalnız çizimin adını taşıyan çerçeve.
import { KOSELER, type Kose } from './sayi-treni';
import { ALBUM_CIZIMLERI, cikartmaAdi, type albumDurumu } from './album';

const resimler = import.meta.glob<string>('../../assets/matematik/album/*.webp', { eager: true, query: '?url', import: 'default' });
import kapatDugmesi from '../../assets/ortak/dugme/kapat.webp?url';
export const albumCizim = (ad: string) => resimler['../../assets/matematik/album/' + ad + '.webp'] as string | undefined;
export const albumHazir = () => ALBUM_CIZIMLERI.every((a) => !!albumCizim(a));

/** Ceren'in albüm sözleri (sozler.json'daki metinler; kayıtlar ses-N.mp3). */
export const ALBUM_SOZ = {
  ac: 'Albümüne bak! Bitirdiğin her tur bir çıkartma.',
  yeni: 'Yeni çıkartmaların geldi! Yerlerine yapışıyorlar.',
  bos: 'Bu sayfa boş. Bir tur bitir, ilk çıkartma gelsin.',
  sus: {
    sayi: 'Sayı sayfası doldu! Trene bayraklar geldi.',
    sekil: 'Şekil sayfası doldu! Trene balonlar geldi.',
    olcu: 'Ölçü sayfası doldu! İstasyonun ışıkları yandı.',
    fener: 'Fener sayfası doldu! Vagonlar boyandı.',
  } as Record<Kose, string>,
} as const;

function resim(ad: string, sinif: string) {
  const el = document.createElement('div');
  el.className = 'al-oge ' + sinif;
  const u = albumCizim(ad);
  if (u) el.innerHTML = '<img src="' + u + '" alt="" draggable="false">';
  else { el.classList.add('al-cizimsiz'); el.dataset.ad = ad; }
  return el;
}

export interface AlbumAyari {
  durum: ReturnType<typeof albumDurumu>;
  adlar: Record<Kose, string>;
  soyle: (m: string) => void;
  /** Kitabın ekrandaki yeri: albüm oradan açılır, kapanınca oraya döner. */
  kitap?: HTMLElement;
  kapandi: () => void;
}

export function albumAc(kok: HTMLElement, a: AlbumAyari) {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ekran = document.createElement('div');
  ekran.className = 'al-ekran';
  ekran.setAttribute('role', 'dialog');
  ekran.setAttribute('aria-label', 'Çıkartma albümü');
  const kitap = resim('album-acik', 'al-kitap');
  ekran.append(kitap);
  const sekmeler = document.createElement('div');
  sekmeler.className = 'al-sekmeler';
  const sol = document.createElement('div');
  sol.className = 'al-sol';
  const sag = document.createElement('div');
  sag.className = 'al-sag';
  kitap.append(sekmeler, sol, sag);
  const kapat = document.createElement('button');
  kapat.type = 'button';
  kapat.className = 'al-kapat';
  kapat.setAttribute('aria-label', 'Albümü kapat');
  kapat.innerHTML = '<img src="' + kapatDugmesi + '" alt="" draggable="false">';
  ekran.append(kapat);

  // İlk açılan sayfa: yeni çıkartması olan ilk sayfa; yoksa en dolu sayfa.
  const s = a.durum.sayfalar;
  let acik: Kose = KOSELER.find((k) => s[k].yeni.length) ?? KOSELER.reduce((m, k) => (s[k].dolu > s[m].dolu ? k : m), KOSELER[0]);
  const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, az ? 0 : ms));
  let oturum = 0;
  const yapisti = new Set<Kose>();

  function sayfaKur(k: Kose) {
    const benim = ++oturum;
    acik = k;
    ekran.dataset.sayfa = k;
    for (const b of sekmeler.querySelectorAll<HTMLButtonElement>('.al-sekme')) b.classList.toggle('secili', b.dataset.kose === k);
    const p = s[k];
    sol.replaceChildren();
    sol.style.setProperty('--sutun', String(p.yuva > 12 ? 5 : 4));
    const yeni = yapisti.has(k) ? [] : p.yeni;
    const yuvalar: HTMLElement[] = [];
    for (let i = 0; i < p.yuva; i++) {
      const y = resim('album-yuva', 'al-yuva');
      y.dataset.i = String(i);
      if (i < p.dolu && !yeni.includes(i)) { y.append(resim(cikartmaAdi(k, i), 'al-cikartma')); y.classList.add('dolu'); }
      sol.append(y);
      yuvalar.push(y);
    }
    sag.replaceChildren(resim('sus-' + p.sus, 'al-sus' + (p.tam ? ' tam' : '')));
    sag.dataset.tam = p.tam ? '1' : '0';
    if (!p.dolu) a.soyle(ALBUM_SOZ.bos);
    // Yeni çıkartmalar kitabın ortasından sırayla uçar, yuvasına yapışır.
    if (yeni.length) void (async () => {
      a.soyle(ALBUM_SOZ.yeni);
      await bekle(500);
      for (const i of yeni) {
        if (benim !== oturum) return;
        const c = resim(cikartmaAdi(k, i), 'al-cikartma al-ucan');
        yuvalar[i].append(c);
        yuvalar[i].classList.add('dolu', 'yapisti');
        await bekle(260);
      }
      yapisti.add(k);
      if (p.susYeni && benim === oturum) { await bekle(400); sag.firstElementChild?.classList.add('al-geldi'); a.soyle(ALBUM_SOZ.sus[k]); }
    })();
    else if (p.susYeni && !yapisti.has(k)) { yapisti.add(k); sag.firstElementChild?.classList.add('al-geldi'); a.soyle(ALBUM_SOZ.sus[k]); }
  }
  for (const k of KOSELER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'al-sekme';
    b.dataset.kose = k;
    b.setAttribute('aria-label', a.adlar[k] + ', ' + s[k].dolu + ' çıkartma');
    b.append(resim('album-sekme-' + k, 'al-sekme-resim'));
    if (s[k].yeni.length) b.classList.add('yeni');
    b.addEventListener('click', () => { b.classList.remove('yeni'); sayfaKur(k); });
    sekmeler.append(b);
  }
  const bitir = () => { oturum++; ekran.classList.add('kapaniyor'); setTimeout(() => { ekran.remove(); a.kapandi(); }, az ? 0 : 260); };
  kapat.addEventListener('click', bitir);
  // Sayfanın en üstünde (tren ekranının ev, ses ve Anne Baba düğmelerinin de üstünde); kapanınca kalkar.
  (kok.ownerDocument.body ?? kok).append(ekran);
  requestAnimationFrame(() => ekran.classList.add('acik'));
  if (!a.durum.yeniToplam) a.soyle(ALBUM_SOZ.ac);
  sayfaKur(acik);
  return { kapat: bitir, sayfa: () => acik, ac: (k: Kose) => sayfaKur(k) };
}
