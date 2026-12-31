/**
 * Noktaları birleştir (4 yaş): gerçek bir nokta birleştirme oyunu.
 * - Numaralı noktalar çizgi çizgi gelir; sıradaki nokta parlar, parmak ipucu yolu gösterir.
 * - Çocuk parmağını sürükler; sıradaki noktaya varınca çizgi "yapışır", nota çalar ve sayı söylenir (Bir, İki…).
 * - Çizgi, çocuğun el hareketiyle şablonun karışımıdır: onun çizgisi ama düzgün.
 * - Parmak kalkarsa yarım kalan parça geri çekilir, kaldığı noktadan devam edilir.
 */
import { efekt, konus } from '../../src/audio/ses';
import { elCizimi } from './yol-eli';
import type { Cizgi, Tuval } from '../../src/ui/tuval';
import { yolD } from './canlandir';
import { noktaDizisi, ornekle, uzunluk } from './puan';
import type { Nokta, Resim } from './resimler';
import bosResim from '../../assets/ortak/dugme/ilerleme-bos.webp';
import doluResim from '../../assets/ortak/dugme/ilerleme-dolu.webp';
import halkaResim from '../../assets/sef/isaret/bas.webp';
import { hatResmi, kesikYol } from './kesik-yol';

const NS = 'http://www.w3.org/2000/svg';
const sv = <K extends keyof SVGElementTagNameMap>(ad: K, a: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, ad);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  return e;
};
// Noktalar her adımda yeniden kurulur; resimler önceden çözülür ki boş görünmesin.
const hazirResimler = typeof Image === 'undefined' ? [] : [bosResim, doluResim, halkaResim, hatResmi].map((src) => Object.assign(new Image(), { src }));
for (const i of hazirResimler) void i.decode().catch(() => undefined);
/** Merkezi (x, y) olan kare çizim. */
export const daireResmi = (href: string, r: number, sinif: string, x = 0, y = 0) =>
  sv('image', { href, x: x - r, y: y - r, width: 2 * r, height: 2 * r, class: sinif });
const SAYILAR = ['Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On'];
/** Noktaya "vardı" sayılma yarıçapı ve başlarken noktaya dokunma yarıçapı */
const VARIS = 0.06;
const DOKUNMA = 0.085;

interface Seritler {
  noktalar: Nokta[];
  /** yoğun şablon yolu ve her noktanın bu yoldaki yeri */
  yol: Nokta[];
  yer: number[];
  kapali: boolean;
}

function hazirla(r: Resim): Seritler[] {
  return r.cizgiler.map((c) => {
    const noktalar = noktaDizisi(c);
    const yol = ornekle(c.n, 0.004);
    const yer: number[] = [];
    let bas = 0;
    for (const p of noktalar) {
      let en = bas;
      let enU = Infinity;
      for (let i = bas; i < yol.length; i++) {
        const u = Math.hypot(yol[i][0] - p[0], yol[i][1] - p[1]);
        if (u < enU) {
          enU = u;
          en = i;
        }
      }
      yer.push(en);
      bas = en;
    }
    return { noktalar, yol, yer, kapali: !!c.kapali && noktalar.length > 2 };
  });
}

/** Şablon parçası ile çocuğun yolunu karıştırır (%60 şablon): hem düzgün hem onun çizgisi. */
function karistir(sablon: Nokta[], cocuk: Nokta[]): Nokta[] {
  const L = Math.max(0.01, uzunluk(sablon));
  const m = Math.max(6, Math.round(L / 0.008));
  const es = (n: Nokta[]) => {
    const u = uzunluk(n);
    if (n.length < 2 || u === 0) return Array.from({ length: m + 1 }, () => n[0]);
    const o = ornekle(n, u / m);
    while (o.length < m + 1) o.push(n[n.length - 1]);
    return o.slice(0, m + 1);
  };
  const a = es(sablon);
  const b = es(cocuk.length > 1 ? cocuk : sablon);
  return a.map((p, i): Nokta => (i === 0 || i === m ? p : [p[0] * 0.6 + b[i][0] * 0.4, p[1] * 0.6 + b[i][1] * 0.4]));
}

/** Parmak ipucu: bir el simgesi verilen yol boyunca kayar (yol tek noktaysa oraya dokunur). */
export function parmakIpucu(kagit: HTMLElement, kilavuz?: SVGGElement) {
  const el = document.createElement('div');
  el.className = 'cc-el';
  el.append(elCizimi());
  el.hidden = true;
  kagit.append(el);
  let raf = 0;
  return {
    goster(yol: Nokta[]) {
      cancelAnimationFrame(raf);
      if (!yol.length) return;
      if (kilavuz && yol.length > 2) kilavuz.replaceChildren(...kesikYol(yol));
      el.hidden = false;
      const t0 = performance.now();
      // uzun yolda parmak acele etmez: gözle izlenebilir hızda gider
      const sure = Math.max(1700, uzunluk(yol) * 2400);
      const adim = (t: number) => {
        const u = (Math.max(0, t - t0) / sure) % 1.4;
        const k = Math.min(1, u);
        const p = yol[Math.min(yol.length - 1, Math.floor(k * (yol.length - 1)))];
        el.style.left = `${p[0] * 100}%`;
        el.style.top = `${p[1] * 100}%`;
        el.classList.toggle('basiyor', yol.length > 2 ? u < 1 : u % 0.75 < 0.35);
        raf = requestAnimationFrame(adim);
      };
      raf = requestAnimationFrame(adim);
    },
    gizle() {
      cancelAnimationFrame(raf);
      el.hidden = true;
      kilavuz?.replaceChildren();
    },
  };
}

export interface NoktaOyunu {
  geriAl(): void;
  temizle(): void;
  kapat(): void;
  /** Yanlış başlangıç sayısı */
  readonly hata: number;
}

/**
 * "Tamamla" ile dönülünce kaldığı yerden: önceki oturumda biten çizgiler sırayla ilk şekillerdir
 * (oyun şekilleri sırayla çizdirir), yani oyun bitenlerin sayısı kadar şekil ileriden başlar.
 */
export function devamBasi(seritSayisi: number, devam: readonly Cizgi[] | undefined): { s: number; bitenler: Cizgi[] } {
  const bitenler = (devam ?? []).filter((c) => !c.silgi).slice(0, seritSayisi).map((c) => ({ ...c, noktalar: [...c.noktalar] }));
  return { s: bitenler.length, bitenler };
}

export function noktaOyunu(o: {
  r: Resim;
  kagit: HTMLElement;
  ust: SVGSVGElement;
  tuval: Tuval;
  bitti: (hata: number) => void;
  /** "Tamamla": önceki oturumda biten çizgiler ve yanlış başlangıç sayısı */
  devam?: Cizgi[];
  hata?: number;
}): NoktaOyunu {
  const { r, kagit, ust, tuval } = o;
  const seritler = hazirla(r);
  tuval.el.style.pointerEvents = 'none';
  const katman = sv('g', { class: 'cc-noktalar' });
  const canli = sv('path', { class: 'cc-nokta-canli', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const kilavuz = sv('g', { class: 'cc-nokta-kilavuz' });
  ust.append(kilavuz, canli, katman);
  const ipucu = parmakIpucu(kagit, kilavuz);
  const adimlar = document.createElement('div');
  adimlar.className = 'cc-adimlar';
  kagit.append(adimlar);

  const bas0 = devamBasi(seritler.length, o.devam);
  let s = bas0.s; // hangi çizgi
  let hedef = 0; // sıradaki nokta (0: başlangıç noktasına dokunulmalı)
  let toplam: Nokta[] = []; // bu çizginin yapışmış kısmı
  let yolParca: Nokta[] = []; // son noktadan beri parmağın izi
  let ciziyor = false;
  /** Çizen parmak (ikinci parmak / avuç yok sayılır) */
  let parmak: number | null = null;
  let bitenler: Cizgi[] = bas0.bitenler;
  let hata = o.hata ?? 0;
  let kapandi = false;
  let bosta: number | undefined, bitis: number | undefined;
  /** Yanlış yere basan çocuğa parmak beklemeden yolu gösterir */
  let yanlis = false;

  const sayiHedef = () => {
    const sr = seritler[s];
    return sr.kapali && hedef === sr.noktalar.length ? 0 : hedef;
  };
  const bittiMi = () => {
    const sr = seritler[s];
    return hedef >= sr.noktalar.length + (sr.kapali ? 1 : 0);
  };

  function adimlariCiz() {
    adimlar.replaceChildren(
      ...seritler.map((_, i) => {
        const d = document.createElement('i');
        if (i < s) d.className = 'bitti';
        else if (i === s) d.className = 'simdi';
        return d;
      }),
    );
  }

  function ciz() {
    katman.replaceChildren();
    const sr = seritler[s];
    if (!sr) return;
    const tek = sr.noktalar.length === 1;
    const siradaki = hedef === 0 ? 0 : bittiMi() ? -1 : sayiHedef();
    sr.noktalar.forEach(([x, y], i) => {
      const vardi = hedef > 0 && i < hedef && !(sr.kapali && i === 0 && hedef === sr.noktalar.length);
      const sinif = ['cc-nokta', vardi ? 'yandi' : '', i === siradaki ? 'siradaki' : '', i === 0 ? 'ilk' : '', tek ? 'tek' : ''].filter(Boolean).join(' ');
      const g = sv('g', { class: sinif, transform: `translate(${x} ${y})`, 'data-i': i });
      if (i === siradaki) g.append(daireResmi(halkaResim, 0.064, 'cc-nokta-halka'));
      g.append(daireResmi(vardi || tek ? doluResim : bosResim, tek ? 0.048 : 0.044, 'cc-nokta-daire'));
      if (!vardi && !tek) {
        const t = sv('text', { y: 0.016 });
        t.textContent = String(i + 1);
        g.append(t);
      }
      katman.append(g);
    });
    canli.setAttribute('d', toplam.length ? yolD([...toplam, ...yolParca.slice(1)]) : '');
    canli.setAttribute('stroke', tuval.renk);
    canli.setAttribute('stroke-width', String(tuval.kalinlik));
    adimlariCiz();
  }

  // --- ipucu: bir süre bir şey olmazsa parmak yolu gösterir
  const ipucuGizle = () => ipucu.gizle();
  function bostaKur() {
    clearTimeout(bosta);
    ipucuGizle();
    bosta = window.setTimeout(ipucuGoster, yanlis ? 450 : 3200);
    yanlis = false;
  }
  function ipucuGoster() {
    if (kapandi || ciziyor) return;
    const sr = seritler[s];
    if (!sr) return;
    if (sr.noktalar.length === 1) return ipucu.goster([sr.noktalar[0]]);
    // kaldığı noktadan çizginin sonuna kadar: çocuk parmağını kaldırmadan bitirebilir
    const bas = Math.max(0, hedef - 1);
    ipucu.goster(sr.kapali ? sr.yol.slice(sr.yer[bas]) : sr.yol.slice(sr.yer[bas], sr.yer[sr.yer.length - 1] + 1));
  }

  function konum(e: PointerEvent): Nokta {
    const b = tuval.el.getBoundingClientRect();
    return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
  }
  const yakin = (a: Nokta, b: Nokta, r: number) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;

  function salla(i: number) {
    const g = katman.querySelector<SVGGElement>(`[data-i="${i}"]`);
    g?.classList.remove('salla');
    void g?.getBoundingClientRect();
    g?.classList.add('salla');
  }

  function soyle(i: number) {
    efekt.nota(i);
    if (i < SAYILAR.length) void konus(`${SAYILAR[i]}!`);
  }

  function cizgiBitti(n: Nokta[]) {
    bitenler.push({ renk: tuval.renk, kalinlik: tuval.kalinlik, silgi: false, noktalar: n });
    tuval.yukle(bitenler);
    toplam = [];
    yolParca = [];
    ciziyor = false;
    s++;
    hedef = 0;
    efekt.eslesti();
    kagit.classList.remove('parla');
    void kagit.offsetWidth;
    kagit.classList.add('parla');
    ciz();
    if (s >= seritler.length) {
      clearTimeout(bosta);
      clearTimeout(bitis);
      bitis = window.setTimeout(() => !kapandi && o.bitti(hata), 700);
    } else bostaKur();
  }

  function bas(e: PointerEvent) {
    if (kapandi || s >= seritler.length) return;
    e.preventDefault();
    // bir parmak çizerken ikinci dokunuş (parmak, avuç) ne çizer ne yanlış sayılır
    if (ciziyor) return;
    bostaKur();
    const p = konum(e);
    const sr = seritler[s];
    if (sr.noktalar.length === 1) {
      // tek nokta (göz gibi): dokununca küçük şekil kendiliğinden çizilir
      if (yakin(p, sr.noktalar[0], DOKUNMA)) {
        soyle(0);
        cizgiBitti(ornekle(r.cizgiler[s].n, 0.006));
      } else {
        hata++;
        salla(0);
        efekt.dokunma();
        yanlis = true;
        bostaKur();
      }
      return;
    }
    const baslangic = hedef === 0 ? sr.noktalar[0] : (toplam[toplam.length - 1] ?? sr.noktalar[0]);
    // sürüklemeden sıradaki sayıya dokunan çocuk: çizgi kendiliğinden oraya uzanır
    if (hedef > 0 && yakin(p, sr.noktalar[sayiHedef()], DOKUNMA) && !yakin(p, baslangic, Math.hypot(p[0] - sr.noktalar[sayiHedef()][0], p[1] - sr.noktalar[sayiHedef()][1]))) {
      const i = sayiHedef();
      const onceki = hedef - 1;
      toplam.push(...(i === 0 ? sr.yol.slice(sr.yer[onceki]) : sr.yol.slice(sr.yer[onceki], sr.yer[i] + 1)).slice(1));
      yolParca = [];
      if (i === 0) efekt.nota(sr.noktalar.length);
      else soyle(hedef);
      hedef++;
      if (bittiMi()) cizgiBitti(toplam);
      else ciz();
      return;
    }
    if (!yakin(p, baslangic, DOKUNMA)) {
      hata++;
      salla(hedef === 0 ? 0 : hedef - 1);
      efekt.dokunma();
      yanlis = true;
      bostaKur();
      return;
    }
    kagit.setPointerCapture?.(e.pointerId);
    ciziyor = true;
    parmak = e.pointerId;
    if (hedef === 0) {
      hedef = 1;
      toplam = [sr.noktalar[0]];
      soyle(0);
    }
    yolParca = [toplam[toplam.length - 1]];
    ciz();
  }

  function surukle(e: PointerEvent) {
    if (!ciziyor || e.pointerId !== parmak) return;
    const sr = seritler[s];
    if (!sr || hedef <= 0) return;
    const olaylar = e.getCoalescedEvents?.() ?? [e];
    for (const ev of olaylar) {
      const p = konum(ev);
      yolParca.push(p);
      const i = sayiHedef();
      if (!yakin(p, sr.noktalar[i], VARIS)) continue;
      // vardı: şablon parçası + çocuğun izi → yapıştır
      const bas = hedef - 1;
      const parca = i === 0 ? sr.yol.slice(sr.yer[bas]) : sr.yol.slice(sr.yer[bas], sr.yer[i] + 1);
      toplam.push(...karistir(parca, yolParca).slice(1));
      yolParca = [toplam[toplam.length - 1]];
      if (i === 0) efekt.nota(sr.noktalar.length);
      else soyle(hedef);
      hedef++;
      if (bittiMi()) {
        cizgiBitti(toplam);
        return;
      }
    }
    ciz();
  }

  function birak(e: PointerEvent) {
    if (!ciziyor || e.pointerId !== parmak) return;
    ciziyor = false;
    // yarım kalan kısım geri çekilir
    yolParca = [];
    ciz();
    bostaKur();
  }

  kagit.addEventListener('pointerdown', bas);
  kagit.addEventListener('pointermove', surukle);
  kagit.addEventListener('pointerup', birak);
  kagit.addEventListener('pointercancel', birak);
  kagit.addEventListener('lostpointercapture', birak);
  ciz();
  bostaKur();

  return {
    get hata() {
      return hata;
    },
    geriAl() {
      clearTimeout(bitis);
      ciziyor = false;
      if (toplam.length > 1 || hedef > 0) {
        hedef = 0;
        toplam = [];
        yolParca = [];
      } else if (bitenler.length) {
        bitenler.pop();
        tuval.yukle(bitenler);
        s = Math.max(0, s - 1);
        hedef = 0;
      }
      ciz();
      bostaKur();
    },
    temizle() {
      clearTimeout(bitis);
      ciziyor = false;
      bitenler = [];
      tuval.yukle([]);
      s = 0;
      hedef = 0;
      toplam = [];
      yolParca = [];
      ciz();
      bostaKur();
    },
    kapat() {
      kapandi = true;
      clearTimeout(bosta);
      clearTimeout(bitis);
      ipucuGizle();
      kagit.removeEventListener('pointerdown', bas);
      kagit.removeEventListener('pointermove', surukle);
      kagit.removeEventListener('pointerup', birak);
      kagit.removeEventListener('pointercancel', birak);
      kagit.removeEventListener('lostpointercapture', birak);
    },
  };
}
