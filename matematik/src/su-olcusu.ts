import './su-olcusu.css';
import './su-ordek.css';
import ordekResmi from '../../assets/hazirlik/kres/oyuncak-ordek-yavru.webp';
import anneResmi from '../../assets/hazirlik/kres/oyuncak-ordek-anne.webp';
import yenidenResmi from '../../assets/ortak/dugme/yeniden-dene.webp';
import { damlalariGoster, esitTusu, musluk, suAracCizimleri } from './su-oyuncak';
import { bekleyenEl, salla } from './bekleyen-el';
import { cevir } from '../../src/dil';
import { suAnahtari, suCevabi, suKaydi, suSayisi, suTuru, suYolu, type SuCevabi } from './su-olcusu-mantik';

const kaynak = import.meta.glob<string>('../../assets/matematik/su-olcusu/*.webp', {eager: true, import: 'default', query: '?url'});
const resim = (k: string) => kaynak['../../assets/matematik/su-olcusu/' + k + '.webp'];
export const suSimgesi = resim('simge');
export const suCizimleri = [resim('oda-uzun'), resim('hazne'), ordekResmi, ...suAracCizimleri];
type Ayar = {kok: HTMLElement; yas: number; soz: (i: number) => void; damla: () => void; sesiAc: () => void};

function blok(sinif: string) {const el = document.createElement('div'); el.className = sinif; return el;}
function gorsel(adres: string, sinif = '') {const i = new Image(); i.src = adres; i.alt = ''; i.draggable = false; i.className = sinif; return i;}
function tus(ad: string, sinif: string, eylem: () => void) {
  const b = document.createElement('button'); b.type = 'button'; b.className = sinif; b.setAttribute('aria-label', ad); b.onclick = eylem; return b;
}
function hazne(olcekli: boolean) {
  const el = blok('su-hazne'), ic = blok('su-ic'), su = blok('su-sivi');
  ic.append(su); el.append(ic, gorsel(resim('hazne')));
  if (olcekli) {
    const cetvel = blok('su-cetvel');
    for (let n = 1; n <= 4; n++) {const c = document.createElement('span'); c.textContent = String(n); c.style.bottom = n * 20 + '%'; cetvel.append(c);}
    el.append(cetvel);
  }
  return {el, su};
}

/**
 * Ördek daha dolu kapta yüzmek istiyor. Üstteki kaplar farklı genişlikte olduğu için bakarak anlaşılmaz; çocuk iki musluğu
 * açar, su eş ölçü kaplarına dolar, daha dolu olana dokunur, ördek oraya atlar ve sıradaki su gelir.
 * Eşit su yalnız 5 yaş ve üstünde sorulur; orada iki ördek vardır.
 */
export function suOlcusu({kok, yas, soz, damla, sesiAc}: Ayar) {
  const yol = suYolu(yas), anahtar = suAnahtari(yol);
  let ham: string | null = null;
  try {ham = localStorage.getItem(anahtar);} catch { /* Depolama kapalıyken devam et. */ }
  const kayit = suKaydi(yol, ham);
  const turlar = Array.from({length: suSayisi(yol)}, (_, i) => i).filter(i => yol === 'bes' || suCevabi(suTuru(yol, i)) !== 'esit');
  let sira = Math.max(0, turlar.findIndex(t => t >= kayit.tur));
  const basla = (s: number) => {sira = s; kayit.tur = turlar[s]; kayit.olculen = 0; kayit.bitti = false;};
  if (kayit.bitti || kayit.tur !== turlar[sira]) basla(kayit.bitti ? (sira + 1) % turlar.length : sira);
  const sakla = () => {try {
    localStorage.setItem(anahtar, JSON.stringify({tur: kayit.tur, olculen: kayit.olculen, bitti: kayit.bitti, bitirilen: kayit.bitirilen}));
  } catch { /* Bellekte devam et. */ }};

  kok.style.backgroundImage = 'none';
  const sahne = blok('su-masasi'), bas = blok('su-bas'), baslik = document.createElement('h1'), noktalar = blok('su-noktalar');
  baslik.setAttribute('aria-live', 'polite');
  for (const _ of turlar) noktalar.append(document.createElement('i'));
  bas.append(baslik, noktalar);
  const kaplar = blok('su-kaplar'), ordekYeri = blok('su-bekleyenler');
  sahne.append(bas, kaplar, ordekYeri);
  kok.append(blok('su-yanlar'), gorsel(resim('oda-uzun'), 'su-oda'), sahne);

  let kapali = false, durak = false, bitti = false, frame = 0;
  let akis: {gecen: number; son: number; ciz: (oran: number) => void; bitir: () => void} | undefined;
  const saatler = new Set<number>();
  const sonra = (ms: number, yap: () => void) => {
    const s = window.setTimeout(() => {saatler.delete(s); if (kapali) return; if (durak) {sonra(250, yap); return;} yap();}, ms);
    saatler.add(s);
  };
  function ak(zaman: number) {
    if (!akis || kapali || durak) return;
    if (akis.son) akis.gecen += Math.min(90, zaman - akis.son);
    akis.son = zaman;
    const oran = Math.min(1, akis.gecen / (matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1250));
    akis.ciz(oran);
    if (oran < 1) frame = requestAnimationFrame(ak);
    else {const son = akis.bitir; akis = undefined; son();}
  }
  const dogruKap = () => {
    const c = suCevabi(suTuru(yol, kayit.tur));
    return c === 'esit' ? kaplar.querySelector('.su-simit') : kaplar.children[c === 'sol' ? 0 : kaplar.children.length - 1].querySelector(':scope > .su-hazne');
  };
  const el = bekleyenEl(sahne, () => {
    if (akis) return null;
    if (bitti) return {nereden: sahne.querySelector('.su-yeniden')};
    if (kayit.bitti) return null;
    if (kayit.olculen !== 3) return {nereden: kaplar.querySelector('.su-aktar:enabled .su-oluk')};
    return {nereden: dogruKap()};
  });

  function ciz() {
    const t = suTuru(yol, kayit.tur);
    kaplar.replaceChildren(); sahne.querySelector('.su-yeniden')?.remove();
    sahne.classList.toggle('su-soruyor', kayit.olculen === 3 && !kayit.bitti);
    baslik.textContent = kayit.bitti ? cevir('Ördek yüzüyor!', 'The duck is swimming!')
      : kayit.olculen === 3 ? cevir('Daha çok su hangisinde?', 'Which one has more water?')
      : kayit.olculen ? cevir('Öteki musluğu da aç', 'Now open the other tap')
      : cevir('Ördek yüzecek. Musluğu aç!', 'The duck wants to swim. Open the tap!');
    [...noktalar.children].forEach((n, i) => {n.className = i < sira + Number(kayit.bitti) ? 'bitti' : i === sira ? 'simdi' : '';});
    for (const i of [0, 1]) {
      const yan = i === 0 ? cevir('Sol', 'Left') : cevir('Sağ', 'Right'), miktar = t[i], genislik = t[i + 2], olculdu = !!(kayit.olculen & (1 << i));
      const ist = blok('su-istasyon'), ust = hazne(false), olcu = hazne(true), iz = blok('su-iz');
      const ac = tus(yan + cevir(' musluğu aç', ' tap: open'), 'su-aktar', () => {
        if (durak || kapali || akis || olculdu || ac.disabled) return;
        sesiAc(); damla();
        ist.classList.add('su-akiyor');
        kaplar.querySelectorAll('button').forEach(b => {b.disabled = true;});
        akis = {gecen: 0, son: 0, ciz: oran => {
          ust.su.style.height = (1 - oran) * miktar * 20 / genislik + '%';
          olcu.su.style.height = oran * miktar * 20 + '%';
          iz.style.height = Math.max(0, olcu.su.getBoundingClientRect().top - iz.getBoundingClientRect().top) + 'px';
        }, bitir: () => {
          kayit.olculen |= 1 << i; sakla(); ciz(); el.yeniden();
          soz(31 + miktar);
        }};
        akis.ciz(0); frame = requestAnimationFrame(ak);
      });
      ac.disabled = olculdu;
      ac.style.width = 36 * genislik + '%'; ac.style.marginInline = 'auto'; ust.el.style.width = '100%';
      ust.su.style.height = olculdu ? '0%' : miktar * 20 / genislik + '%';
      olcu.su.style.height = olculdu ? miktar * 20 + '%' : '0%';
      ac.append(ust.el, musluk()); ist.append(ac, iz, olcu.el); kaplar.append(ist);
      if (!olculdu) olcu.el.append(tus(yan + cevir(' kabı doldur', ' cup: fill'), 'su-kabi-sec', () => ac.click()));
      else if (kayit.olculen === 3 && !kayit.bitti)
        olcu.el.append(tus(yan + cevir(' kap', ' cup'), 'su-kabi-sec su-cevap', () => sec(i === 0 ? 'sol' : 'sag', olcu.el)));
    }
    if (kayit.olculen === 3 && !kayit.bitti && yol === 'bes') {
      const b = tus(cevir('Eşit', 'Equal'), 'su-cevap', () => sec('esit', b));
      esitTusu(b); kaplar.children[0].after(b);
    }
    if (!kayit.bitti) ordekYeri.replaceChildren(gorsel(ordekResmi, 'su-bekleyen'));
  }
  function sec(cevap: SuCevabi, oge: HTMLElement) {
    if (durak || kapali || kayit.bitti || akis) return;
    sesiAc();
    const t = suTuru(yol, kayit.tur), dogru = suCevabi(t);
    if (cevap !== dogru) {
      // Yanlış kap sallanır, iki kabın damlaları sayılır, el dolu kabı gösterir.
      salla(oge); salla(ordekYeri.firstElementChild);
      damlalariGoster(kaplar, [t[0], t[1]]);
      sonra(1500, () => {if (!kayit.bitti) el.simdi();});
      return;
    }
    const once = ordekYeri.firstElementChild!.getBoundingClientRect();
    kayit.bitti = true; kayit.bitirilen = Math.max(kayit.bitirilen, kayit.tur + 1); sakla(); ciz();
    ordekYeri.replaceChildren();
    const sular = [...kaplar.querySelectorAll<HTMLElement>('.su-istasyon > .su-hazne .su-sivi')];
    const yuzulen = dogru === 'esit' ? [0, 1] : [dogru === 'sol' ? 0 : 1];
    yuzulen.forEach((i, n) => {
      const y = blok('su-yuzucu'); y.append(gorsel(n ? anneResmi : ordekResmi)); sular[i].append(y);
      const son = y.getBoundingClientRect();
      const x = once.left + once.width / 2 - son.left - son.width / 2, dik = once.top + once.height / 2 - son.top - son.height / 2;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) y.animate([
        {transform: 'translate(' + x + 'px,' + dik + 'px) scale(' + once.width / son.width + ')'},
        {transform: 'translate(' + x * .4 + 'px,' + (Math.min(dik, 0) - son.height * 1.5) + 'px) scale(1.2)', offset: .5},
        {transform: 'none', offset: .8}, {transform: 'translateY(-12%)', offset: .9}, {transform: 'none'},
      ], {duration: 900, easing: 'ease-in-out'});
    });
    sonra(500, damla);
    soz(358);
    sonra(3000, () => {
      if (sira + 1 < turlar.length) {basla(sira + 1); sakla(); ciz(); el.yeniden(); return;}
      bitti = true; bitir();
    });
  }
  function bitir() {
    baslik.textContent = cevir('Ördek çok eğlendi!', 'The duck had so much fun!');
    soz(359);
    const b = tus(cevir('Baştan oyna', 'Play again'), 'su-yeniden', () => {if (durak || kapali) return; bitti = false; basla(0); sakla(); ciz(); el.yeniden();});
    b.append(gorsel(yenidenResmi)); sahne.append(b); el.yeniden();
  }
  ciz(); soz(55);
  return {
    ipucu() {if (!durak && !kapali) {soz(55); el.simdi();}},
    duraklat(b: boolean) {
      durak = b; el.duraklat(b); sahne.classList.toggle('su-duraklatildi', b); cancelAnimationFrame(frame);
      if (akis) {akis.son = 0; if (!b) frame = requestAnimationFrame(ak);}
    },
    kapat() {kapali = true; el.kapat(); for (const s of saatler) clearTimeout(s); cancelAnimationFrame(frame); akis = undefined; sahne.remove();},
  };
}
