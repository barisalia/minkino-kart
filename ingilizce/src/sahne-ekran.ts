/**
 * Sahne ekranı (23 Kasım 2026; Barış: "ChatGPT'nin bekleme odası gibi güzel UI'lar; Astra yapsın, sen üzerine kodla kur").
 * Ana ekran, ada haritası, oyun parkı ve ders sahnesi düz paneller yerine tek bir resimli sahnedir: oda fonu (Astra)
 * ekranı kaplar; sahnenin içindeki nesneler (kapılar, bölümler, karakterler) ayrı çizilmiş saydam parçalardır.
 * Dokunulacak nesne sahnenin bir parçasıdır: dokununca yaylanır, kareleriyle canlanır, sonra açılır.
 *
 * Ölçü: nesneler Astra'nın ekran örneğinin pikselinde (2048 × 1152, "bant"). Bant her ekranda **tamamen** görünür
 * (iPad 4:3'te ene, yatay telefonda boya sığar); bandın dışında kalan boşluğu fon doldurur: fon 2560 × 1600'dür ve bant
 * onun ortasındadır (sol üst köşesi x 256, y 224). Böylece hiçbir nesne kırpılmaz, ekranda boş şerit kalmaz.
 *
 * Karakterler: kareleri sırayla gösterilen pozlardır. `konus` kareleri verilirse karakter `.ing-kisi` olur ve ağzı
 * konuşma kaydını izler (ses.ts → agizAyarla). Göz kırpma karesi ara ara görünür. Çizim kodla esnetilmez.
 */
import { h, TEST_MODU } from '../../src/ui/dom';
import type { Kim } from './ses';
import { tik } from './ses';
import { resim, TASLAK } from './varlik';

export const BANT = { en: 2048, boy: 1152 } as const;
export const FON = { en: 2560, boy: 1600, x: 256, y: 224 } as const;

export type Kutu = readonly [x: number, y: number, en: number, boy: number];

export interface SahneNesnesi {
  id: string;
  /** kareler (assets/ingilizce/<yol>.webp); ilki duruş */
  kareler: readonly string[];
  kutu: Kutu;
  /** dokunulan yer: çizimin gerçekten göründüğü dikdörtgen (yine bant pikseli). Verilmezse kutunun tamamı; komşular üst üste binmesin */
  alan?: Kutu;
  /** gözü kapalı kare (ara ara görünür) */
  kirp?: string;
  /** konuşan karakter: kareler 0 kapalı, 1–2 açık ağız; ağız konuşma kaydını izler */
  kim?: Kim;
  /** erişilebilir ad; `tikla` verilirse nesne düğmedir */
  ad?: string;
  tikla?: () => void;
  /** boşta küçük canlılık */
  canlilik?: 'nefes' | 'sallan' | 'suzul';
  /** dokununca oynayacak kareler [kare no, ms] (açılmadan önce) */
  dokunus?: readonly (readonly [number, number])[];
  /**
   * Temas gölgesi (26 Kasım 2026, oturtma işi): tabana oturan nesnenin altında tek, yumuşak, kenarı belirgin bir elips.
   * Yeri ve eni çizimin kendisinden ölçülür (en alt opak şerit). Duvara asılı nesnede false.
   */
  golge?: false;
}

export interface Nesne {
  el: HTMLElement;
  /** çizimin kutusu: tabela ve balon buna göre yerleşir */
  tam: HTMLElement;
  kare(i: number): void;
  oyna(adimlar: readonly (readonly [number, number])[]): Promise<boolean>;
}

export interface Sahne {
  kok: HTMLElement;
  bant: HTMLElement;
  nesne(id: string): Nesne | undefined;
  /** fonun ve bütün karelerin çizimi var mı (yoksa eski ekran gösterilir; taslakta yer tutucuyla kurulur) */
  hazir: boolean;
  /** İlk görünümden sonra arka plandaki hazırlıklar başlayabilir. */
  geldi: Promise<void>;
  birak(): void;
}

const yuzde = (k: Kutu) => ({ left: `${(k[0] / BANT.en) * 100}%`, top: `${(k[1] / BANT.boy) * 100}%`, width: `${(k[2] / BANT.en) * 100}%`, height: `${(k[3] / BANT.boy) * 100}%` });
const SAHNE_DENEME = typeof location !== 'undefined' && new URLSearchParams(location.search).has('sahne');
const azHareket = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Temas gölgesi: çizimin en alt opak şeridini ölçer (tuvalin oranıyla) ve elipsi oraya, o şeridin eninde koyar. Ölçülemezse
 * (çizim yüklenmedi) gölge gizli kalır: yanlış yerde gölge olmasın.
 */
export function temasGolgesi(img: HTMLImageElement, kutuOran: number): HTMLElement {
  const g = h('span.ing-sh-golge', { 'aria-hidden': 'true', hidden: true });
  const olc = () => {
    try {
      const n = 96, c = document.createElement('canvas');
      c.width = c.height = n;
      const x = c.getContext('2d', { willReadFrequently: true });
      if (!x) return;
      x.drawImage(img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data;
      let alt = -1;
      for (let yy = n - 1; yy >= 0 && alt < 0; yy--) for (let xx = 0; xx < n; xx++) if (d[(yy * n + xx) * 4 + 3] > 60) { alt = yy; break; }
      if (alt < 0) return;
      let sol = n, sag = -1;
      for (let yy = Math.max(0, alt - 3); yy <= alt; yy++) for (let xx = 0; xx < n; xx++) if (d[(yy * n + xx) * 4 + 3] > 60) { sol = Math.min(sol, xx); sag = Math.max(sag, xx); }
      if (sag < sol) return;
      // tuval kutuya contain ile oturur: oranı kutununkine göre düzelt
      const oran = img.naturalWidth / Math.max(1, img.naturalHeight);
      const en = kutuOran > oran ? oran / kutuOran : 1, boy = kutuOran > oran ? 1 : kutuOran / oran;
      // contain ile ortalanır: boşluk iki yana ya da alta-üste eşit
      const ox = (1 - en) / 2, oy = (1 - boy) / 2;
      const genis = (sag - sol + 1) / n, orta = (sol + sag + 1) / 2 / n;
      g.style.setProperty('--gx', `${(ox + orta * en) * 100}%`);
      g.style.setProperty('--gw', `${Math.max(0.12, genis * 1.12) * en * 100}%`);
      g.style.setProperty('--gy', `${(oy + ((alt + 1) / n) * boy) * 100}%`);
      g.hidden = false;
    } catch { /* ölçülemedi: gölge yok */ }
  };
  if (img.complete && img.naturalWidth) requestAnimationFrame(olc); else img.addEventListener('load', () => requestAnimationFrame(olc), { once: true });
  return g;
}

/**
 * Çizimin görünen kutusu, `contain` ile oturduğu kutunun oranıyla (0–1): sol, sağ, üst, alt ve en üst noktasının yatay yeri
 * (başın üstü: istek balonu oraya bağlanır). Çizim yüklenince çözülür; ölçülemezse null.
 */
export function gorunenKutu(img: HTMLImageElement, kutuOran: number): Promise<{ sol: number; sag: number; ust: number; alt: number; tepeX: number } | null> {
  return new Promise((coz) => {
    const olc = () => {
      try {
        const n = 96, c = document.createElement('canvas');
        c.width = c.height = n;
        const x = c.getContext('2d', { willReadFrequently: true });
        if (!x) { coz(null); return; }
        x.drawImage(img, 0, 0, n, n);
        const d = x.getImageData(0, 0, n, n).data;
        let sol = n, sag = -1, ust = n, alt = -1, tepeSol = n, tepeSag = -1;
        for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) if (d[(yy * n + xx) * 4 + 3] > 60) { sol = Math.min(sol, xx); sag = Math.max(sag, xx); ust = Math.min(ust, yy); alt = Math.max(alt, yy); }
        if (sag < 0) { coz(null); return; }
        // başın üstü: en üst %12'lik şeridin ortası (kulak, boynuz tek başına çekmesin)
        for (let yy = ust; yy <= Math.min(n - 1, ust + Math.round(n * 0.12)); yy++) for (let xx = 0; xx < n; xx++) if (d[(yy * n + xx) * 4 + 3] > 60) { tepeSol = Math.min(tepeSol, xx); tepeSag = Math.max(tepeSag, xx); }
        const oran = img.naturalWidth / Math.max(1, img.naturalHeight);
        const en = kutuOran > oran ? oran / kutuOran : 1, boy = kutuOran > oran ? 1 : kutuOran / oran;
        const ox = (1 - en) / 2, oy = (1 - boy) / 2;
        const X = (v: number) => ox + (v / n) * en, Y = (v: number) => oy + (v / n) * boy;
        coz({ sol: X(sol), sag: X(sag + 1), ust: Y(ust), alt: Y(alt + 1), tepeX: X((tepeSol + tepeSag + 1) / 2) });
      } catch { coz(null); }
    };
    if (img.complete && img.naturalWidth) olc(); else img.addEventListener('load', olc, { once: true });
  });
}

/** Sahnede kullanılacak bütün çizimler var mı (fon + kareler) */
export function sahneCizimleriVar(fon: string, nesneler: readonly SahneNesnesi[]): boolean {
  return [fon, ...nesneler.flatMap((n) => [...n.kareler, ...(n.kirp ? [n.kirp] : [])])].every((y) => !!resim(y));
}

/**
 * `once`: önce yalnız ilk bakışta görünen çizimler indirilir; hareket ve göz kırpma kareleri (konuşanın ağız kareleri değil) sahne
 * gelince (ya da dokunulunca) istenir. 26 Aralık: ana ekranda gizli kareler görünen çizimlerle yarışıyor, sınıf 5 sn'de geliyordu.
 */
export function sahneKur(sinif: string, fon: string, nesneler: readonly SahneNesnesi[], once = false,
  yukleme?: { ilkKare(id: string): HTMLImageElement | undefined; sirala(): Promise<void> }): Sahne {
  const zamanlar = new Set<number>();
  let acik = true;
  const sonra = (fn: () => void, ms: number) => { const z = window.setTimeout(() => { zamanlar.delete(z); if (acik) fn(); }, ms); zamanlar.add(z); };
  const bekle = (ms: number) => new Promise<void>((r) => sonra(r, TEST_MODU ? Math.min(ms, 15) : ms));

  const fonEl = h('div.ing-sh-fon');
  const fonAdresi = resim(fon);
  if (fonAdresi) fonEl.style.backgroundImage = `url("${fonAdresi}")`; else fonEl.classList.add('ing-sh-fonsuz');
  const bant = h('div.ing-sh-bant', {}, fonEl);
  const kok = h(`section.ing-sh.${sinif}`, {}, bant);
  const elemanlar = new Map<string, Nesne>();
  const bekleyen = new Map<HTMLImageElement, string>();
  const indir = (img: Element | null | undefined) => { const a = img instanceof HTMLImageElement ? bekleyen.get(img) : undefined; if (a) { bekleyen.delete(img as HTMLImageElement); (img as HTMLImageElement).src = a; } };
  const cizim = (adres: string, sonraya: boolean) => {
    const img = h('img.ing-sh-resim', { alt: '', draggable: 'false' });
    if (sonraya && once && !TEST_MODU) bekleyen.set(img, adres); else img.src = adres;
    return img;
  };
  const cizildi = (e: Element) => !(e instanceof HTMLImageElement) || (!bekleyen.has(e) && e.complete && e.naturalWidth > 0);

  for (const n of nesneler) {
    const ic = h('span.ing-sh-ic');
    if (n.canlilik) ic.classList.add(`ing-sh-${n.canlilik}`);
    ic.style.setProperty('--gecikme', `${-((n.kutu[0] * 7 + n.kutu[1] * 3) % 2400)}ms`);
    const kareler = n.kareler.map((yol, i) => {
      const adres = resim(yol);
      const durus = i === 0 ? yukleme?.ilkKare(n.id) : undefined;
      const img = durus ?? (adres ? cizim(adres, i > (n.kim ? 2 : 0)) : h('span.ing-sh-yok', {}, yol.split('/').pop() ?? ''));
      if (n.kim && i < 3) img.dataset.kare = `konus-${i}`;
      img.hidden = i > 0;
      ic.append(img);
      return img;
    });
    let kirpEl: HTMLElement | null = null;
    if (n.kirp && resim(n.kirp)) { kirpEl = cizim(resim(n.kirp)!, true); kirpEl.hidden = true; ic.append(kirpEl); }
    if (n.kim) {
      // ağzı konuşmayı izler: ses.ts bu öğedeki konus-N karelerini açıp kapatır
      ic.classList.add('ing-kisi', 'ing-sh-kisi');
      ic.dataset.kim = n.kim;
      ic.dataset.agiz = '0';
      ic.dataset.agizSayisi = String(Math.min(3, kareler.length));
    }
    const tam = h('span.ing-sh-tam', {}, ic);
    const el = n.tikla
      ? h('button.ing-sh-nesne.ing-sh-dugme', { type: 'button', 'aria-label': n.ad ?? n.id, 'data-nesne': n.id }, tam)
      : h('span.ing-sh-nesne', { 'aria-hidden': 'true', 'data-nesne': n.id }, tam);
    Object.assign(el.style, yuzde(n.alan ?? n.kutu));
    // dokunulacakların beyaz ve pembe hattı sırayla parlar (stil.css ing-sh-hat)
    if (n.tikla) el.style.setProperty('--sira', String([...elemanlar.values()].filter((e) => e.el.tagName === 'BUTTON').length));
    if (n.alan) {
      const [ax, ay, aen, aboy] = n.alan, [kx, ky, ken, kboy] = n.kutu;
      Object.assign(tam.style, { left: `${((kx - ax) / aen) * 100}%`, top: `${((ky - ay) / aboy) * 100}%`, width: `${(ken / aen) * 100}%`, height: `${(kboy / aboy) * 100}%` });
    }
    // temas gölgesi nesnenin içinde ilk katman (resmin altında kalır; nesne yürürse onunla gider)
    const ilk = kareler[0];
    if (n.golge !== false && ilk instanceof HTMLImageElement) tam.prepend(temasGolgesi(ilk, n.kutu[2] / n.kutu[3]));

    let simdi = 0, oyunNo = 0;
    // henüz inmemiş kareye geçilmez (karakter bir an yok olmasın): kare istenir, duruş kalır
    const kare = (i: number) => { if (kareler[i] && !cizildi(kareler[i])) { indir(kareler[i]); return; } simdi = i; kareler.forEach((k, j) => { k.hidden = j !== i; }); if (kirpEl) kirpEl.hidden = true; };
    const oyna = async (adimlar: readonly (readonly [number, number])[]) => {
      const no = ++oyunNo;
      for (const [i, ms] of adimlar) {
        if (no !== oyunNo || !acik) return false;
        kare(i);
        await bekle(ms);
      }
      return no === oyunNo;
    };
    // göz kırpma: duruş karesindeyken ve konuşmuyorken
    if (kirpEl && !TEST_MODU && !azHareket()) {
      const kirp = () => {
        if (simdi === 0 && ic.dataset.agiz !== '1' && ic.dataset.agiz !== '2' && kareler[0] && !kareler[0].hidden && cizildi(kirpEl!)) {
          kareler[0].hidden = true; kirpEl!.hidden = false;
          sonra(() => { if (simdi === 0) { kirpEl!.hidden = true; kareler[0].hidden = false; } }, 130);
        }
        sonra(kirp, 2200 + Math.random() * 3200);
      };
      sonra(kirp, 800 + Math.random() * 2400);
    }
    if (n.tikla) {
      const tikla = n.tikla, dokunus = n.dokunus;
      el.addEventListener('click', async () => {
        tik.sec();
        el.classList.remove('ing-sh-basildi'); void el.offsetWidth; el.classList.add('ing-sh-basildi');
        // dokunuşa anında karşılık: kareler oynar (sandık açılır, minder çöker), sonra bölüm açılır
        if (dokunus?.length) { if (!await oyna(dokunus)) return; } else await bekle(220);
        if (acik) tikla();
      });
    }
    bant.append(el);
    elemanlar.set(n.id, { el, tam, kare, oyna });
  }

  const gorunen = [...bant.querySelectorAll<HTMLImageElement>('img.ing-sh-resim')].filter((i) => !i.hidden && i.src);
  if (fonAdresi) { const f = new Image(); f.src = fonAdresi; gorunen.push(f); }
  const ilk = Promise.all(gorunen.map(i => i.decode().catch(() => undefined)));
  const geldi = (async () => {
    if (yukleme && !TEST_MODU) {
      // Yavaş ağda zaman aşımı ilk kare demek değildir. Sınıf ve perde ayrı ayrı hazır olsun.
      await ilk;
      if (!acik) return;
      await Promise.all([...kok.querySelectorAll('img[src]')].filter(i => i.getClientRects().length)
        .map(i => (i as HTMLImageElement).decode().catch(() => undefined)));
      while (acik && document.getElementById('gecis-perde')) await bekle(50);
      await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      if (acik) await yukleme.sirala();
    } else {
      await Promise.race([ilk, bekle(5000)]);
    }
  })();
  if (bekleyen.size) void geldi.then(async () => {
    for (const img of bekleyen.keys()) {
      if (!acik) return;
      img.fetchPriority = 'low';
      indir(img);
      await img.decode().catch(() => undefined);
    }
  });

  return {
    kok, bant, geldi,
    nesne: (id) => elemanlar.get(id),
    // taslakta yalnız ?sahne ile yer tutucuyla açılır (öbür taslak denemeleri eski ekranı görsün)
    hazir: (TASLAK && SAHNE_DENEME) || sahneCizimleriVar(fon, nesneler),
    birak() { acik = false; zamanlar.forEach((z) => clearTimeout(z)); zamanlar.clear(); },
  };
}
