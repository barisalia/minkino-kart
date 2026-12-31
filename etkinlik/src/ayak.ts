import './ayak.css';
import { efekt } from './ses';
import { kareler, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kimin Ayakkabısı? (2 yaş, Başlangıç): kocaman çizme ile minicik patik Arda'ya ya da Lokum'a giydirilir. Ters giydirmek yanlış değil, oyunun şakasıdır.
 * Her ters eş ilk iki seferde başka biter, sonra kısa oynar. İki şakayı görmeden giydiren çocukta ayakkabılar bir kez ters kişiye uçar; aynı iş ikinci kez yaptırılmaz.
 * Ayakkabıya dokunmak yeter: önce ters kişiye, sonra sahibine gider.
 */
type Kim = 'arda' | 'lokum'; type Ne = 'cizme' | 'patik';
const KIMLER: Kim[] = ['arda', 'lokum'], NELER: Ne[] = ['cizme', 'patik'], SAHIP: Record<Ne, Kim> = { cizme: 'arda', patik: 'lokum' }, OBUR: Record<Kim, Kim> = { arda: 'lokum', lokum: 'arda' };
const EV: Record<Kim, Nokta> = { arda: [790, 1310], lokum: [1950, 1310] }, YER: Record<Ne, Nokta> = { cizme: [1250, 1430], patik: [1570, 1430] };
/** Ayakkabının giyildiği ayağın, kişinin bastığı noktaya göre yeri. */
const AYAK: Record<Kim, Nokta> = { arda: [-108, 8], lokum: [-78, 6] }, BURUN: Nokta = [0, -416], TAVAN = 385;

function kur(s: Sayfa): () => Promise<void> {
  const kisi: Record<Kim, Kisi> = { arda: new Kisi(s, 'arda', ['bekler', 'cizme0', 'cizme1', 'balerin0', 'balerin1', 'ceker', 'burun'], 1).golgeli(450, 0, 5, .2), lokum: new Kisi(s, 'lokum', ['bekler', 'patik0', 'patik1', 'icinde0', 'icinde1', 'ters', 'cee'], 1).golgeli(420, 0, 6, .2) };
  const esya: Record<Ne, Kisi> = { cizme: new Kisi(s, '', ['cizme'], 1).golgeli(350, 0, 2, .2), patik: new Kisi(s, '', ['patik'], 1).golgeli(165, 0, 3, .2) };
  const giyen: Record<Kim, Ne | null> = { arda: null, lokum: null }, yerde = new Set<Ne>(NELER), mesgul = new Set<Kim>(), gor = { arda: 0, lokum: 0 };
  let asama: 'ilk' | 'uctu' | 'tekrar' | 'son' = 'ilk', sayac = 0, sira: Promise<void> = Promise.resolve();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { ayak: asama, arda: giyen.arda ?? '', lokum: giyen.lokum ?? '', yerde: [...yerde].join('+'), mesgul: String(mesgul.size), sayac: String(sayac) }); };
  const cizim = (k: Kisi): HTMLElement => k.poz(k.simdi), soz = (ad: string): Promise<void> => (sira = sira.then(() => s.anlat(ad)));
  const bas = (e: HTMLElement, g = 1, ms = 380): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .07 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .06 * g})` }, { transform: 'none' }], { duration: ms });

  /** Ayakkabı döne döne uçar. */
  async function uc(a: Ne, [x1, y1]: Nokta, ms: number, tepe: number, don = 360): Promise<void> {
    const e = esya[a], [x0, y0] = [e.x, e.y], r = cizim(e); e.sira(1500); e.el.classList.add('ayak-ucar'); r.style.transformOrigin = '50% 50%';
    await kareler(s, ms, (t) => { e.koy(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - tepe * 4 * t * (1 - t), 1500); r.style.transform = `rotate(${don * t}deg)`; }); r.style.transform = ''; r.style.transformOrigin = ''; e.el.classList.remove('ayak-ucar');
  }
  const ayakta = (k: Kim): Nokta => [kisi[k].x + AYAK[k][0], kisi[k].y + AYAK[k][1]];
  async function geri(a: Ne, bas0: Nokta): Promise<void> { esya[a].koy(...bas0); await uc(a, YER[a], 480, 240, -360); esya[a].koy(...YER[a]); esya[a].yere(a, false); efekt(a === 'cizme' ? 'gum' : 'adim-terlik', 1, .7); yerde.add(a); }

  // ── oldu ──
  /** GÜM, pıt: çizmeli ayak yeri sarsar, Lokum hoplar. */
  async function gumPit(n: number, ziplat = true): Promise<void> {
    for (let i = 0; i < n; i++) { const r = kisi.arda.poz(i % 2 ? 'cizme1' : 'cizme0'); if (i % 2) efekt('adim-terlik', 1.3, .7); else { efekt('gum', .85, 1); if (ziplat && !mesgul.has('lokum')) void kisi.lokum.zipla(70); s.sars([[0, 9]], 170); } bas(r, i % 2 ? .3 : 1, 300); await s.bekle(i % 2 ? 300 : 420); }
    kisi.arda.poz('cizme0');
  }
  async function tikTik(n: number): Promise<void> { for (let i = 0; i < n; i++) { const r = kisi.lokum.poz(i % 2 ? 'patik1' : 'patik0'); efekt('kup', 1.7 + (i % 3) * .12, .7); bas(r, .5, 190); await s.bekle(i % 4 === 3 ? 330 : 190); } kisi.lokum.poz('patik0'); }

  // ── ters: her birinin iki ayrı hâli ve kısa hâli ──
  async function balerin(kisa: boolean): Promise<void> {
    const a = kisi.arda; efekt('lastik', 1.2, .6); for (let i = 0; i < (kisa ? 2 : 7); i++) { const r = a.poz(i % 2 ? 'balerin1' : 'balerin0'); efekt('tik', 1.1 + (i % 4) * .14, .35); r.animate([{ transform: 'translateY(0) scaleX(.6)' }, { transform: 'translateY(-34px) scaleX(1)', offset: .45 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' }); await s.bekle(450); }
  }
  async function burnuna(): Promise<void> {
    const a = kisi.arda, r = a.poz('ceker'); for (let i = 0; i < 3; i++) { efekt('lastik', .9 + i * .18, .8); r.animate([{ transform: 'none' }, { transform: `rotate(${-3 - i * 2}deg) scale(1.03,.96)` }, { transform: 'none' }], { duration: 420 }); await s.bekle(440); }
    efekt('firla', 1.2); esya.patik.koy(...ayakta('arda')); a.poz('bekler'); bas(cizim(a), 1); await uc('patik', [a.x + 40, TAVAN], 380, 0, 720); efekt('kup', 1.3); await uc('patik', [a.x + BURUN[0], a.y + BURUN[1]], 420, 20, -360); esya.patik.gizle(); efekt('boing'); bas(a.poz('burun'), 1.3); await soz('km-burun'); await s.bekle(350); efekt('hapsu', .8); salla(a.poz('burun'), 5, 380); await s.bekle(260);
  }
  async function icinde(kisa: boolean): Promise<void> {
    const l = kisi.lokum; efekt('pof', .9); bas(l.poz('icinde0'), 1.4); await s.bekle(kisa ? 260 : 620); const yol: number[] = kisa ? [0] : [-230, -460, -230, 0];
    for (const [i, dx] of yol.entries()) { l.poz('icinde1'); efekt('hop', .9 + i * .08); await l.git([EV.lokum[0] + dx, EV.lokum[1] + (dx ? 30 : 0)], 430, EV.lokum[1] - 190); l.sira(l.y); l.yere('icinde0', false); efekt('adim-palet', .8, .8); if (!mesgul.has('arda') && kisi.arda.simdi === 'bekler') bas(cizim(kisi.arda), .4); await s.bekle(150); }
  }
  async function tersDustu(): Promise<void> {
    const l = kisi.lokum; efekt('pof', .8); const r = l.poz('ters'); bas(r, 1.4); const k = soz('km-nerede'); for (let i = 0; i < 4; i++) { efekt('adim-terlik', 1.4, .4); salla(r, 4, 380); await s.bekle(400); } await k; efekt('firla', 1.3, .7); bas(l.poz('cee'), 1.5, 460); await soz('km-cee'); efekt('gul1'); await s.bekle(380);
  }

  /** Ayakkabı kişiye varır ve sonucu oynar. kisaca: görülmüş şaka uzatılmaz. */
  async function ver(k: Kim, a: Ne, kisaca = false): Promise<void> {
    if (giyen[k]) k = OBUR[k]; // Ayağında ayakkabısı olan almaz: öbürüne sıçrar.
    mesgul.add(k); yerde.delete(a); sayac++; s.sirayla([]); yaz(); efekt('hop', a === 'cizme' ? .8 : 1.3); await uc(a, ayakta(k), 420, 200); esya[a].gizle();
    if (SAHIP[a] === k) {
      giyen[k] = a; yaz(); const r = kisi[k].poz(a + '0'); efekt('yapis', a === 'cizme' ? .8 : 1.2); bas(r, 1.2); const z = soz(a === 'cizme' ? 'km-kocaman' : 'km-minicik').then(() => soz('km-oldu')); await s.bekle(330); await (a === 'cizme' ? gumPit(6) : tikTik(10)); await z;
    } else {
      const n = kisaca ? 9 : gor[k]; gor[k]++; const kisa = n > 1;
      if (k === 'arda') { if (n === 1) await burnuna(); else { if (!kisa) void soz('km-minicik'); await balerin(kisa); } } else if (n === 1) await tersDustu(); else { if (!kisa) void soz('km-kocaman'); await icinde(kisa); }
      const nerede: Nokta = k === 'arda' && n === 1 ? [kisi.arda.x + BURUN[0], kisi.arda.y + BURUN[1]] : ayakta(k); kisi[k].poz('bekler'); bas(cizim(kisi[k]), .7); if (asama === 'uctu' || !kisaca) await geri(a, nerede); else esya[a].koy(...nerede);
    }
    mesgul.delete(k); yaz();
  }
  async function verildi(k: Kim, a: Ne): Promise<void> {
    if (asama === 'tekrar') {
      // Son giydirme: ters verilirse kısa şakadan sonra sahibine kendi gider; öbür ayakkabı da kendi giyilir.
      asama = 'son'; yaz(); const b = NELER.find((q) => q !== a)!, is = async (): Promise<void> => { if (SAHIP[a] !== k) await ver(k, a, true); await ver(SAHIP[a], a); }; await is(); await ver(SAHIP[b], b); await son(); return;
    }
    await ver(k, a); if (mesgul.size) return; if (!KIMLER.every((q) => giyen[q])) { s.cagir(); return; }
    if (gor.arda && gor.lokum) { asama = 'son'; yaz(); await son(); } else await ucur();
  }
  /** Ayakkabılar havada yer değiştirip ters kişiye düşer. */
  async function ucur(): Promise<void> {
    asama = 'uctu'; s.sirayla([]); s.soru = ''; yaz(); void soz('km-uctu'); efekt('firla'); for (const q of KIMLER) { const a = giyen[q]!; giyen[q] = null; esya[a].koy(...ayakta(q)); kisi[q].poz('bekler'); void kisi[q].zipla(120); } yaz();
    await Promise.all(NELER.map((a) => uc(a, [(EV.arda[0] + EV.lokum[0]) / 2 + (a === 'cizme' ? 120 : -120), 570], 560, 40, 540))); await Promise.all(NELER.map((a) => ver(OBUR[SAHIP[a]], a, gor[OBUR[SAHIP[a]]] > 0)));
    asama = 'tekrar'; yaz(); s.cagir(); await soz('km-birdaha'); if (asama === 'tekrar') s.soru = 'km-kimin';
  }
  async function son(): Promise<void> {
    s.bitti = true; s.sirayla([]); yaz(); await sira; efekt('yasasin'); const b = s.anlat('km-bitti'); mesgul.add('lokum'); await Promise.all([gumPit(8, false), tikTik(13)]); await b; s.tamamla();
  }

  // ── dokunma ──
  const acik = (): boolean => !s.bitti && (asama === 'ilk' || asama === 'tekrar');
  /** Dokununca: önce şakası görülmemiş ters kişi, sonra sahibi. */
  const kime = (a: Ne): Kim => { const t = OBUR[SAHIP[a]]; return asama === 'ilk' && !gor[t] && !giyen[t] && !mesgul.has(t) ? t : SAHIP[a]; };
  const kimde = (x: number, y: number): Kim | null => y < 340 ? null : x < 1370 ? 'arda' : 'lokum';
  s.cagir = () => { if (!acik() || tt.tutulan) return; s.sirayla([...yerde].map((a) => cizim(esya[a]))); };
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => acik() ? NELER.find((a) => yerde.has(a) && Math.abs(x - YER[a][0]) < 160 && y > 1140) ?? null : null,
    cizim: (ad) => ({ ad, en: s.olcu(ad)[0] * 1.1 * s.oran, kaynak: cizim(esya[ad as Ne]), kalk: .6 }),
    tut: () => { s.sirayla([]); },
    ust: (ad, x, y) => { const k = ad && y < 1330 ? kimde(x, y) : null; for (const q of KIMLER) kisi[q].el.classList.toggle('ayak-parlak', q === k && !giyen[q] && !mesgul.has(q)); },
    birak: (ad, x, y, u) => { const a = ad as Ne, k = y < 1330 ? kimde(x, y) : null; if (!k || !acik() || mesgul.has(k)) { void u.don().then(() => s.cagir()); return; } u.kaldir(); esya[a].koy(x, Math.min(y + 60, YER[a][1])); void verildi(k, a); },
    bos: (_, x, y) => { const k = kimde(x, y); if (!k || !acik() || mesgul.has(k) || Math.abs(x - EV[k][0]) > 380) { s.cagir(); return; } if (giyen[k]) { if (k === 'arda') void gumPit(2); else void tikTik(4); } else { bas(cizim(kisi[k]), 1); efekt(k === 'arda' ? 'gul-baba' : 'gul1', 1, .6); s.cagir(); } },
  });
  // Kısa dokunuş: ayakkabı havada beklemez, kendisi gider.
  s.el.addEventListener('pointerup', () => { const a = tt.tutulan as Ne | null, u = tt['u']; if (!a || !u) return; tt['birakildi'](); u.kaldir(); cizim(esya[a]).classList.remove('tutuldu'); const k = kime(a); if (acik() && !mesgul.has(k)) void verildi(k, a); else s.cagir(); });

  let n = 0; s.her(2000, () => { if (!acik()) return; const a = NELER[n++ % 2]; if (yerde.has(a) && !tt.tutulan) void esya[a].zipla(a === 'patik' ? 70 : 40, a); const k = KIMLER[n % 2]; if (!mesgul.has(k) && kisi[k].simdi === 'bekler') bas(cizim(kisi[k]), .35, 520); });
  s.elYolu = () => { const a = acik() ? NELER.find((q) => yerde.has(q)) : undefined; if (!a) return null; const k = SAHIP[a]; // El sahibini gösterir; ters giydirmeyi çocuk kendi bulur.
    return mesgul.has(k) ? null : [[YER[a][0], YER[a][1] - 90], [EV[k][0], EV[k][1] - 260]]; };
  for (const k of KIMLER) { kisi[k].koy(...EV[k]); kisi[k].poz('bekler'); } for (const a of NELER) { esya[a].koy(...YER[a]); esya[a].poz(a); } yaz();
  return () => s.giris('km-basla', 'km-kimin');
}
export const ayakkabi: Tanim = { ad: 'Kimin Ayakkabısı?', klasor: 'ayak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
