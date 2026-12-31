import './gol-koprusu.css';
import { cevir } from '../../src/dil';
import { golResmi } from './gol-konseri';
import { oyuncular, type Solist } from './gol-ritim';
import { bekleyenEl, salla } from './bekleyen-el';
import { tasimaKur } from './tasima';
import type { Grup } from './muzikli-domino-mantik';
import tasResmi from '../../assets/matematik/muzikli-domino/tas.webp';
import pirpirUyanik from '../../assets/macera-ates/ates-0.webp';
import pirpirMutlu from '../../assets/macera-ates/ates-4.webp';

export const kopruCizimleri = [golResmi('gol'), tasResmi, golResmi('yaprak'), golResmi('kurbaga-0'), pirpirUyanik];
const tr = cevir;
export type Tas = readonly [number, number];
export type KopruKaydi = {tur: number; yolcu: number; adim: number};
export const kopruAnahtari = (grup: Grup) => 'minkino-gol-koprusu-v1-' + grup;
export const kopruBoyu = (grup: Grup) => grup === 'minik' ? 4 : 5;
const enCok: Record<Grup, number> = {minik: 3, dort: 5, buyuk: 6};
const benekler = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

export function kopruKaydi(ham: string | null, grup: Grup): KopruKaydi {
  try {
    const k = JSON.parse(ham ?? 'null') as KopruKaydi | null;
    if (k && [k.tur, k.yolcu, k.adim].every(Number.isInteger) && k.tur >= 0 && k.yolcu >= 0 && k.yolcu < 3 && k.adim >= 0 && k.adim < kopruBoyu(grup) - 1) return {tur: k.tur, yolcu: k.yolcu, adim: k.adim};
  } catch { /* İlk köprüden başla. */ }
  return {tur: 0, yolcu: 0, adim: 0};
}
/** Her yolcunun köprüsü: yan yana duran iki yüz hep aynı sayı, art arda gelen sayılar farklı. */
export function kopruDizisi(grup: Grup, tur: number, yolcu: number): number[] {
  let t = tur * 7919 + yolcu * 104729 + (grup === 'minik' ? 11 : grup === 'dort' ? 29 : 47);
  const sonraki = () => {t = (t * 1103515245 + 12345) % 2147483648; return Math.floor(t / 65536);};
  const dizi = [1 + sonraki() % enCok[grup]];
  while (dizi.length <= kopruBoyu(grup)) {
    const n = 1 + sonraki() % enCok[grup];
    if (n !== dizi[dizi.length - 1]) dizi.push(n);
  }
  return dizi;
}
/** Tek doğru taş var. Öteki taşların hiçbir yüzünde aranan sayı yok. */
export function kopruSecenekleri(grup: Grup, tur: number, yolcu: number, adim: number): {taslar: Tas[]; dogru: number} {
  const dizi = kopruDizisi(grup, tur, yolcu), aranan = dizi[adim + 1], sonu = dizi[adim + 2];
  const diger = Array.from({length: enCok[grup]}, (_, i) => i + 1).filter(n => n !== aranan).sort((a, b) => Math.abs(a - aranan) - Math.abs(b - aranan) || a - b);
  const ters = grup !== 'minik' && (tur + yolcu + adim) % 2 === 1;
  const taslar: Tas[] = [ters ? [sonu, aranan] : [aranan, sonu], [diger[0], diger[1 % diger.length]]];
  if (grup !== 'minik') taslar.push([diger[2], diger[3 % diger.length]]);
  const kay = (tur + yolcu * 2 + adim) % taslar.length;
  const sirali = taslar.slice(kay).concat(taslar.slice(0, kay));
  return {taslar: sirali, dogru: sirali.indexOf(taslar[0])};
}

function blok(sinif: string) {const el = document.createElement('div'); el.className = sinif; return el;}
function gorsel(adres: string, sinif = '') {const i = new Image(); i.src = adres; i.alt = ''; i.draggable = false; i.className = sinif; return i;}
function yuz(n: number) {
  const el = document.createElement('span'); el.className = 'kp-yuz'; el.dataset.sayi = String(n);
  for (const i of benekler[n]) {const b = document.createElement('i'); b.style.gridArea = (1 + Math.floor(i / 3)) + '/' + (1 + i % 3); el.append(b);}
  return el;
}
type Ayar = {kok: HTMLElement; grup: Grup; sesiAc: () => void; soyle: (id: number) => void; nota: (midi: number) => void; bitti: () => void};

/**
 * Göl köprüsü. Kurbağa, ördek ve baykuş sırayla karşıdaki Pırpır'a gitmek istiyor. Yan yana gelen iki yüzde aynı sayıda
 * benek olunca taş köprüye eklenir ve yolcu bir taş ilerler. Üçü de varınca Pırpır'ın eve dönüş yolu başlar.
 */
export function golKoprusu({kok, grup, sesiAc, soyle, nota, bitti}: Ayar) {
  const anahtar = kopruAnahtari(grup), boy = kopruBoyu(grup);
  let k = kopruKaydi(null, grup);
  try {k = kopruKaydi(localStorage.getItem(anahtar), grup);} catch { /* Bellekte oynanır. */ }
  const sakla = () => {try {localStorage.setItem(anahtar, JSON.stringify(k));} catch { /* Bellekte devam et. */ }};
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  kok.style.backgroundImage = 'none';
  const fon = gorsel(golResmi('gol'), 'tam-fon'), sahne = blok('kp-sahne'), baslik = document.createElement('h1');
  baslik.setAttribute('aria-live', 'polite');
  const taslar = blok('kp-kopru'), tepsi = blok('kp-tepsi'), kiyi = blok('kp-kiyi');
  const pirpir = gorsel(pirpirUyanik, 'kp-pirpir'), isik = blok('kp-isik');
  const en = boy === 4 ? 17 : 14, sol = (100 - en * boy) / 2;
  sahne.style.setProperty('--kp-en', en + 'cqw'); sahne.style.setProperty('--kp-sol', sol + 'cqw');
  sahne.append(baslik, kiyi, gorsel(golResmi('yaprak'), 'kp-ada kp-ada-sol'), gorsel(golResmi('yaprak'), 'kp-ada kp-ada-sag'), isik, pirpir, taslar, tepsi);
  kok.append(fon, sahne);

  let kapali = false, durak = false, mesgul = false, yuva: HTMLElement | undefined, yolcu: HTMLElement | undefined, kareSaati = 0;
  const saatler = new Set<number>();
  const sonra = (ms: number, yap: () => void) => {
    const s = window.setTimeout(() => {saatler.delete(s); if (kapali) return; if (durak) {sonra(250, yap); return;} yap();}, ms);
    saatler.add(s);
  };
  const ad = (s: Solist) => s === 'kurbaga' ? tr('Kurbağa', 'The frog') : s === 'ordek' ? tr('Ördek', 'The duck') : tr('Baykuş', 'The owl');
  const dogruTas = () => tepsi.querySelector('[data-dogru]');
  const el = bekleyenEl(sahne, () => mesgul ? null : {nereden: dogruTas(), nereye: yuva});

  function hayvan(s: Solist, sinif: string) {
    const h = blok(sinif); h.dataset.hayvan = s;
    for (let i = 0; i < 4; i++) h.append(gorsel(golResmi(s + '-' + i), i ? '' : 'acik'));
    return h;
  }
  function poz(h: HTMLElement | undefined, n: number) {if (h) [...h.children].forEach((c, i) => c.classList.toggle('acik', i === n));}
  /** Yolcunun durduğu yer: 0 sol nilüfer, 1…boy taşların ortası, boy + 1 Pırpır'ın yanı. */
  const yer = (n: number) => n === 0 ? sol - 6.5 : n > boy ? 100 - sol + 6 : sol + en * (n - .5);
  function zipla(n: number, varinca?: () => void) {
    if (!yolcu) return;
    const once = parseFloat(yolcu.style.left), hedef = yer(n);
    yolcu.style.left = hedef + '%';
    poz(yolcu, 2);
    clearTimeout(kareSaati);
    if (!sakin) yolcu.animate([
      {left: once + '%', translate: '-50% 0'}, {left: (once + hedef) / 2 + '%', translate: '-50% -55%', offset: .5},
      {left: hedef + '%', translate: '-50% 0', offset: .86}, {left: hedef + '%', translate: '-50% -5%', offset: .93}, {left: hedef + '%', translate: '-50% 0'},
    ], {duration: 620, easing: 'ease-in-out'});
    kareSaati = window.setTimeout(() => {if (kapali) return; poz(yolcu, 0); varinca?.();}, sakin ? 200 : 640);
  }
  function tasKur(t: Tas) {const d = blok('kp-tas'); d.append(yuz(t[0]), yuz(t[1])); return d;}
  function kopruCiz() {
    const dizi = kopruDizisi(grup, k.tur, k.yolcu);
    taslar.replaceChildren();
    for (let i = 0; i <= k.adim; i++) taslar.append(tasKur([dizi[i], dizi[i + 1]]));
    yuva = undefined;
    if (k.adim < boy - 1) {
      taslar.lastElementChild!.lastElementChild!.classList.add('kp-aranan');
      yuva = blok('kp-yuva');
      // Küçüklerde boş yerin içinde de aranan benekler görünür.
      const iz = yuz(grup === 'buyuk' ? 0 : dizi[k.adim + 1]); iz.classList.add('kp-iz');
      yuva.append(iz); taslar.append(yuva);
    }
  }
  function tepsiCiz() {
    tepsi.replaceChildren();
    const s = kopruSecenekleri(grup, k.tur, k.yolcu, k.adim);
    s.taslar.forEach((t, i) => {
      const kap = blok('kp-aday'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', t[0] + tr(' ve ', ' and ') + t[1]);
      if (i === s.dogru) b.dataset.dogru = '';
      b.append(tasKur(t));
      b.onclick = () => sec(b, i === s.dogru, t, b.getBoundingClientRect());
      // Taş köprünün yakınına bırakılınca da sayılır.
      tasimaKur(b, () => {
        const r = taslar.getBoundingClientRect(), pay = r.height * .7;
        return new DOMRect(r.left - pay, r.top - pay, r.width + pay * 2, r.height + pay * 2);
      }, konum => sec(b, i === s.dogru, t, konum), {etkin: () => !mesgul && !durak && !kapali});
      kap.append(gorsel(golResmi('yaprak')), b); tepsi.append(kap);
    });
  }
  function sec(b: HTMLElement, dogru: boolean, t: Tas, r: DOMRect) {
    if (mesgul || durak || kapali || !yuva) return;
    sesiAc();
    const aranan = taslar.querySelector('.kp-aranan')!;
    if (!dogru) {
      salla(b); salla(aranan); nota(48);
      sonra(700, () => el.simdi());
      return;
    }
    mesgul = true; el.yeniden();
    const dizi = kopruDizisi(grup, k.tur, k.yolcu);
    const tas = tasKur([dizi[k.adim + 1], dizi[k.adim + 2]]), ters = t[0] !== dizi[k.adim + 1];
    yuva.replaceWith(tas); b.style.visibility = 'hidden';
    const z = tas.getBoundingClientRect();
    if (!sakin) tas.animate([
      {transform: `translate(${r.left - z.left}px,${r.top - z.top}px) rotate(${ters ? 180 : 0}deg)`}, {transform: 'none'},
    ], {duration: 380, easing: 'ease-out'});
    tas.firstElementChild!.classList.add('kp-esit'); aranan.classList.replace('kp-aranan', 'kp-esit');
    soyle(31 + dizi[k.adim + 1]); nota([60, 62, 64, 67, 69][k.adim]);
    k.adim++;
    sonra(430, () => zipla(k.adim + 1, () => {
      if (k.adim < boy - 1) {sakla(); mesgul = false; kopruCiz(); tepsiCiz(); el.yeniden(); return;}
      tepsi.replaceChildren();
      zipla(boy + 1, kavustu);
    }));
  }
  function kavustu() {
    const s = oyuncular[k.yolcu];
    baslik.textContent = ad(s) + tr(' Pırpır’a ulaştı!', ' reached Firefly!');
    pirpir.src = pirpirMutlu; isik.classList.add('acik'); poz(yolcu, 3);
    soyle(358); nota(72);
    if (!sakin) {
      pirpir.animate([{translate: '0 0'}, {translate: '0 -38%'}, {translate: '0 0'}], {duration: 560, iterations: 3, easing: 'ease-in-out'});
      yolcu?.animate([{scale: '1'}, {scale: '1.08 .94'}, {scale: '1'}], {duration: 560, iterations: 3, easing: 'ease-in-out'});
    }
    k = k.yolcu < 2 ? {tur: k.tur, yolcu: k.yolcu + 1, adim: 0} : {tur: k.tur + 1, yolcu: 0, adim: 0};
    sakla();
    sonra(2600, () => {
      if (!k.yolcu) {bitti(); return;}
      basla();
    });
  }
  function basla() {
    mesgul = false;
    pirpir.src = pirpirUyanik; isik.classList.toggle('acik', k.yolcu > 0);
    baslik.textContent = ad(oyuncular[k.yolcu]) + tr(' Pırpır’a gidecek. Aynı benekleri bul!', ' is going to Firefly. Match the dots!');
    yolcu?.remove();
    yolcu = hayvan(oyuncular[k.yolcu], 'kp-yolcu'); yolcu.style.left = yer(k.adim ? k.adim + 1 : 0) + '%';
    // Sıra bekleyenler solda, Pırpır'a varanlar sağda durur. İlerleme böyle görünür.
    kiyi.replaceChildren(...oyuncular.map((s, i) => {
      const h = hayvan(s, 'kp-arkadas'); h.hidden = i === k.yolcu; h.style.left = (i < k.yolcu ? 80 - i * 9 : 4.5 + (2 - i) * 7.5) + '%'; return h;
    }));
    sahne.append(yolcu);
    kopruCiz(); tepsiCiz(); el.yeniden();
    // İlk taş hazır durur, yolcu hemen üstüne çıkar: taşların neye yaradığı ilk saniyede görünür.
    if (!k.adim) {mesgul = true; sonra(900, () => zipla(1, () => {mesgul = false; el.yeniden();}));}
  }
  basla(); soyle(55);
  return {
    ipucu() {if (!durak && !kapali) {soyle(55); el.simdi();}},
    duraklat(b: boolean) {durak = b; el.duraklat(b); sahne.classList.toggle('kp-dur', b);},
    kapat() {kapali = true; el.kapat(); clearTimeout(kareSaati); for (const s of saatler) clearTimeout(s); fon.remove(); sahne.remove();},
  };
}
