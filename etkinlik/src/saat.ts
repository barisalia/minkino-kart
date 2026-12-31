import { acilisHareketi } from './acilis-hareket';
import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, firlat, golgeKoy, Kisi, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kurmalı Saat: çocuk akrebi çevirir, gün kendi eliyle değişir. Lokum'un üstündeki kılık ne istediğini söyler;
 * yanlış saatte tabağıyla parka, pijamasıyla mutfağa gider. İkinci bölümde uzun kol döner: her tam tur bir saattir,
 * fırındaki kek ve yuvadaki yumurta o saatler kadar büyür; fazla dönerse kek yanar, civciv tavuk olur.
 */
type Yer = 'fon' | 'mutfak' | 'park' | 'gece';
type Istek = 'uyan' | 'yemek' | 'oyun' | 'uyku';
/** Kadranın ortası ve rakamların çemberi (sahne ölçüsünde), saatin durduğu yer. */
const CX = 755, ALT = 1445, CY = ALT - 474, R = 302, ZEMIN = 1455, LX = 1500;
/** Kolun halkasının ortası, çizimin altından boyunun şu kadarı yukarıda. */
const HALKA: Record<string, number> = { akrep: .142, yelkovan: .105 };
const GUN: { is: Istek; saat: number; oldu: string; yanlis: string; resim: string | null }[] = [
  { is: 'uyan', saat: 7, oldu: 'st-oldu1', yanlis: 'st-yatak', resim: null },
  { is: 'yemek', saat: 12, oldu: 'st-oldu2', yanlis: 'st-ac', resim: null },
  { is: 'oyun', saat: 3, oldu: 'st-oldu3', yanlis: 'st-top', resim: 'salincak-lokum' }, // rakam ilk yanlışta görünür
  { is: 'uyku', saat: 8, oldu: 'st-oldu4', yanlis: 'st-esne', resim: 'yatak-bos' },
];
/** İkinci bölüm: kaç tam tur gerekir, geçen saate göre görünen çizim. */
const PISEN = [
  { yer: 'mutfak' as Yer, bas: 2, tur: 2, adim: ['kek-cig', 'kek-cig', 'kek', 'kek-yanik'], soru: 'st-5', az: 'st-az1', cok: 'st-yandi', oldu: 'st-oldu5' },
  { yer: 'park' as Yer, bas: 4, tur: 3, adim: ['yumurta', 'yumurta', 'yumurta-catlak', 'civciv', 'tavuk'], soru: 'st-6', az: 'st-az2', cok: 'st-tavuk', oldu: 'st-oldu6' },
];
const yeri = (h: number): Yer => (h === 6 || h === 7 ? 'fon' : h >= 8 && h <= 10 ? 'gece' : h === 11 || h === 12 || h === 1 ? 'mutfak' : 'park');
/** Yanlış saatte söylenen: başka bir yere gidildiyse oradaki şaşkınlık. Yer doğruysa yalnız iş yeniden söylenir; parkta "park nerede" denmez. */
export const yanlisSoz = (i: number, h: number): string => (yeri(h) !== yeri(GUN[i].saat) || GUN[i].is === 'yemek' ? GUN[i].yanlis : 'st-' + (i + 1));
const mod = (a: number, b: number): number => ((a % b) + b) % b;

function kur(s: Sayfa): () => Promise<void> {
  // ── dört yer üst üste durur, saat değiştikçe biri açılır ──
  const kat = Object.fromEntries((['gece', 'mutfak', 'park'] as const).map((ad) => { const r = s.resim(ad, s.sahne); Object.assign(r.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '1', opacity: '0', transition: 'opacity .22s' }); return [ad, r]; })) as Record<string, HTMLImageElement>;
  /** Ayağıyla yere konan eşya; x ortası, y ayağı. */
  const golge = new Map<HTMLElement, HTMLElement>();
  const dur = (ad: string, x: number, y: number, z: number, olc = 1, en = 0): HTMLImageElement => { const [w, h] = s.olcu(ad), r = s.koy(ad, x - w * olc / 2, y - h * olc, olc, z); Object.assign(r.style, { transformOrigin: '50% 100%', visibility: 'hidden' }); if (en) { const g = golgeKoy(s, x, y, en, z - 1); Object.assign(g.style, { height: '84px', top: y - 58 + 'px', visibility: 'hidden' }); golge.set(r, g); } return r; };
  const ac = (r: HTMLElement, v: boolean): void => { for (const e of [r, golge.get(r)]) if (e) e.style.visibility = v ? 'visible' : 'hidden'; };
  const yatak = dur('yatak-bos', 2040, 1392, 20, 1, 850), masa = dur('masa', 2090, 1392, 20, 1, 540), uyur = dur('yatak-uyur', 2040, 1392, 30, 1, 850), kalk = dur('yatak-kalk', 2040, 1392, 30, 1, 850), yer = dur('lokum-yer', 1950, 1420, 30, 1, 520);
  // salıncak: direk yerde durur, oturak direğe asılıdır ve oradan sallanır
  const SX = 1965, SY = 1395, cerceve = dur('salincak', SX, SY, 18, 1, 1040), [, ch] = s.olcu('salincak'), asili = (ad: string): HTMLImageElement => { const [w] = s.olcu(ad), r = s.koy(ad, SX - w / 2, SY - ch + 58, 1, 17); Object.assign(r.style, { transformOrigin: '50% 0', visibility: 'hidden' }); return r; };
  const oturak = asili('oturak'), sallanan = asili('salincak-lokum');
  const lokum = new Kisi(s, 'lokum', ['tabak', 'tabak2', 'top', 'top2', 'pijama', 'pijama2', 'kek', 'is'], 1); lokum.golgeli(330); lokum.poz('tabak');
  // ── fırın ve yuva ──
  const FX = 2080, firin = dur('firin', FX, 1412, 20, 1, 590), [, fh] = s.olcu('firin'), FY = 1412 - fh * .473 - 6, pisen: Record<string, HTMLImageElement> = {};
  for (const ad of ['kek-cig', 'kek', 'kek-yanik']) pisen[ad] = dur(ad, FX, FY, 22, .55);
  for (const ad of ['yumurta', 'yumurta-catlak', 'civciv', 'tavuk']) pisen[ad] = dur(ad, 2060, 1410, 22, 1, 430);
  // ── saat ──
  Object.assign(golgeKoy(s, CX, ALT, 700, 49).style, { height: '90px', top: ALT - 62 + 'px' });
  const [sw, sh] = s.olcu('saat'), govde = document.createElement('div'); Object.assign(govde.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '50', transformOrigin: `${CX}px ${ALT}px` }); s.sahne.append(govde);
  const parca = (ad: string, x: number, y: number, z: number, olc = 1): HTMLImageElement => { const [w, h] = s.olcu(ad), r = s.resim(ad, govde); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x + 'px', top: y + 'px', width: w * olc + 'px', height: h * olc + 'px', zIndex: String(z) }); return r; };
  parca('saat', CX - sw / 2, ALT - sh, 1);
  const kol = (ad: string, z: number, olc: number): HTMLImageElement => { const [w, h] = s.olcu(ad).map((v) => v * olc), r = parca(ad, CX - w / 2, CY - h * (1 - HALKA[ad]), z, olc); r.style.transformOrigin = `50% ${(1 - HALKA[ad]) * 100}%`; return r; };
  const yelkovan = kol('yelkovan', 2, .88), akrep = kol('akrep', 3, .82);
  // ── istek balonu: rakam ya da istenen şeyin resmi; ikinci bölümde küçük saatler ──
  const [bw, bh] = s.olcu('balon'), BX = 1650, BY = 490, balon = document.createElement('div'); Object.assign(balon.style, { left: BX - bw / 2 + 'px', top: BY - bh / 2 + 'px', width: bw + 'px', height: bh + 'px', zIndex: '60', visibility: 'hidden' }); s.sahne.append(balon);
  const icine = (ad: string, x: number, y: number, h: number): HTMLImageElement => { const r = s.resim(ad, balon), [a, b] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: a * h / b + 'px', height: h + 'px', left: x - a * h / b / 2 + 'px', top: y - h / 2 + 'px' }); return r; };
  Object.assign(s.resim('balon', balon).style, { position: 'absolute', left: '0', top: '0', width: bw + 'px', height: bh + 'px' });
  const rakam = Object.fromEntries([7, 12, 3, 8].map((n) => [n, icine('r' + n, bw * .5, bh * .42, bh * .5)])) as Record<number, HTMLImageElement>;
  const istek = Object.fromEntries(['salincak-lokum', 'yatak-bos'].map((a) => [a, icine(a, bw * .5, bh * .42, a === 'yatak-bos' ? bh * .42 : bh * .62)])) as Record<string, HTMLImageElement>;
  const minik = [0, 1, 2].map(() => icine('saat', 0, bh * .42, bh * .42)); [...Object.values(rakam), ...Object.values(istek), ...minik].forEach((r) => ac(r, false));
  const isaret = Object.fromEntries([7, 12, 3, 8].map((n) => { const a = n * Math.PI / 6, h = 128, r = parca('r' + n, CX + Math.sin(a) * R - h / 2, CY - Math.cos(a) * R - h / 2, 4, h / s.olcu('r' + n)[1]); ac(r, false); return [n, r]; })) as Record<number, HTMLImageElement>;

  let n = 0, mesgul = true, yanlis = 0, isaretci = -1, once = 0, sonSaat = 10;
  /** Akrebin açısı (derece); ikinci bölümde yelkovanın toplam dönüşü. */
  let aci = 300, tur = 0; const ikinci = (): (typeof PISEN)[number] | undefined => PISEN[n - GUN.length];
  const saatNe = (): number => mod(Math.round(aci / 30), 12) || 12;
  function ciz(): void { akrep.style.transform = `rotate(${aci}deg)`; yelkovan.style.transform = `rotate(${ikinci() ? tur * 360 : 0}deg)`; }
  const don = async (hedef: number, ms: number): Promise<void> => { const b = aci, t0 = performance.now(); while (performance.now() - t0 < ms) { const k = (performance.now() - t0) / ms; aci = b + (hedef - b) * k * k * (3 - 2 * k); ciz(); await s.bekle(16); } aci = hedef; ciz(); };
  const cinla = (): void => { efekt('zil'); void s.biter(govde.animate([0, 1, -1, 1, -1, .6, -.6, 0].map((k, i) => ({ transform: `translateY(${i % 2 ? -26 : 0}px) rotate(${k * 3}deg)` })), { duration: 720 })); };

  // ── sahne: yer saatten, kılık istekten gelir ──
  let simdiYer: Yer | null = null;
  const pozu = (sasar = false): string => { const i = GUN[n]?.is; return (i === 'yemek' ? 'tabak' : i === 'oyun' ? 'top' : i === 'uyku' ? 'pijama' : n === GUN.length ? 'tabak' : 'top') + (sasar ? '2' : ''); };
  function kilik(sasar = false): void {
    const u = GUN[n]?.is === 'uyan'; ac(uyur, u); lokum.poz(pozu(sasar)); lokum.koy(LX, ZEMIN, 40); if (u) lokum.gizle();
  }
  function yereGit(y: Yer, hop = true): void {
    if (y === simdiYer) return; simdiYer = y; for (const k in kat) kat[k].style.opacity = k === y ? '1' : '0';
    const u = GUN[n]?.is === 'uyan', ik = !!ikinci(); ac(yatak, !u && (y === 'fon' || y === 'gece')); ac(masa, !u && !ik && y === 'mutfak'); ac(cerceve, !u && !ik && y === 'park'); ac(oturak, !u && !ik && y === 'park'); ac(firin, ik && y === 'mutfak');
    if (!hop) return; for (const r of [yatak, masa, cerceve]) if (r.style.visibility === 'visible') belir(r, 240);
    (u ? uyur : lokum.el).animate([{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'none' }], { duration: 260 });
  }
  /** Balon içindekilerle birlikte kapanır. */
  const balonSil = (): void => { [balon, ...Object.values(rakam), ...Object.values(istek), ...minik].forEach((r) => ac(r, false)); };
  function balonKoy(sayi: boolean): void {
    balonSil(); const g = GUN[n], p = ikinci();
    if (g) { if (g.resim && !sayi) ac(istek[g.resim], true); else ac(rakam[g.saat], true); }
    if (p) minik.forEach((r, i) => { ac(r, i < p.tur); r.style.left = bw * (p.tur === 2 ? .33 + .34 * i : .23 + .27 * i) - r.offsetWidth / 2 + 'px'; r.style.scale = '.8'; r.style.filter = 'brightness(.72) saturate(.25)'; });
    tik?.remove(); tik = null; ac(balon, true); belir(balon, 320);
  }
  const gecen = (): number => Math.max(0, Math.floor(tur + .04));
  let gorunen = '', yananlar = 0, tik: HTMLElement | null = null;
  /** Geçen saat kadar pişer, kabarır, çatlar. */
  function pisir(): void {
    const p = ikinci(); if (!p) return; const g = gecen(), ad = p.adim[Math.min(g, p.adim.length - 1)];
    if (ad !== gorunen) { for (const k in pisen) ac(pisen[k], false); ac(pisen[ad], true); if (gorunen) { efekt(ad === 'kek-yanik' ? 'gum' : ad === 'tavuk' ? 'tavuk' : 'pof'); belir(pisen[ad], 300); } gorunen = ad; }
    if (ad === 'kek-cig') pisen[ad].style.transform = `scale(1,${1 + Math.min(1.9, tur) * .32})`; else if (ad === 'yumurta') pisen[ad].style.transform = `rotate(${Math.sin(tur * 25) * 5 * Math.min(1, tur)}deg)`;
    if (g !== yananlar) { if (g > yananlar && g <= p.tur) { const r = minik[g - 1]; efekt('zil', 1.5); r.style.filter = ''; r.style.scale = '1'; belir(r, 260); } minik.forEach((r, i) => { const v = i < g; r.style.filter = v ? '' : 'brightness(.72) saturate(.25)'; r.style.scale = v ? '1' : '.8'; }); yananlar = g; }
  }

  const soru = (): string => (n < GUN.length ? 'st-' + (n + 1) : PISEN[n - GUN.length]?.soru ?? '');
  const hopla = async (r: HTMLElement, h = 60, kac = 1): Promise<void> => s.biter(r.animate([{ transform: 'none' }, { transform: `translateY(-${h}px) scale(.97,1.05)` }, { transform: 'scale(1.05,.95)', offset: .85 }, { transform: 'none' }], { duration: 400, iterations: kac }));
  const tikKoy = (x: number, y: number): void => { tik = s.tikSahne(x, y, 160); void tik.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); };
  /** Saat tuttu: Lokum istediğini yapar. */
  async function oldu(): Promise<void> {
    mesgul = true; yanlis = 0; const g = GUN[n]; balonSil(); cinla(); const soz = s.anlat(g.oldu); tikKoy(BX, BY); lokum.gizle(); Object.values(isaret).forEach((r) => ac(r, false));
    if (g.is === 'uyan') { ac(uyur, false); ac(kalk, true); efekt('horoz'); await hopla(kalk, 50, 3); }
    else if (g.is === 'yemek') { ac(masa, false); ac(yer, true); for (let i = 0; i < 4; i++) { efekt('ham', 1 + i * .06); await s.biter(yer.animate([{ transform: 'none' }, { transform: 'scale(1.03,.96)' }, { transform: 'none' }], { duration: 330 })); } }
    else if (g.is === 'oyun') { ac(oturak, false); ac(sallanan, true); s.sonra(300, () => efekt('gul2')); efekt('ruzgar'); await s.biter(sallanan.animate([0, 10, 0, -10, 0].map((a) => ({ transform: `rotate(${a}deg)`, easing: 'ease-in-out' })), { duration: 1300, iterations: 2 })); }
    else { ac(yatak, false); ac(uyur, true); efekt('horul'); await s.biter(uyur.animate([{ transform: 'none' }, { transform: 'scale(1.02,.97)' }, { transform: 'none' }], { duration: 900, iterations: 2, easing: 'ease-in-out' })); }
    await soz; [kalk, yer, sallanan, uyur].forEach((r) => ac(r, false)); n++;
    if (n < GUN.length) { simdiYer = null; kilik(); yereGit(yeri(saatNe()), false); lokum.yere(pozu()); efekt('hop'); }
    else await sonraki();
    balonKoy(false); mesgul = false; s.cagir(); await s.anlat(soru(), true);
  }
  /** İkinci bölümün sahnesi: saat başlangıca gelir, fırın ya da yuva kurulur. */
  async function sonraki(): Promise<void> {
    const p = ikinci(); if (!p) return; tur = 0; yananlar = 0; gorunen = ''; yanlis = 0; for (const k in pisen) ac(pisen[k], false);
    simdiYer = null; lokum.poz(pozu()); lokum.koy(LX, ZEMIN, 40); yereGit(p.yer); efekt('sayfa');
    const h = p.bas * 30; await don(aci + mod(h - aci + 180, 360) - 180, 520); aci = h; ciz(); pisir(); if (p.yer === 'park') belir(pisen.yumurta, 300); balonKoy(false);
  }
  async function bak(): Promise<void> {
    const p = ikinci(); if (p) { await pistiMi(p); return; }
    const g = GUN[n], h = saatNe(); mesgul = true; sonSaat = h; await don(Math.round(aci / 30) * 30, 110); aci = mod(aci, 360); ciz(); efekt('tik'); yereGit(yeri(h));
    if (h === g.saat) { await oldu(); return; }
    // Yanlış saat: Lokum kılığıyla yanlış yerde kalır, çocuk hem saati hem yeri duyar.
    yanlis++; efekt('zil', .6); salla(govde, 2, 420); await s.anlat('st-s' + h); if (yeri(h) !== yeri(g.saat)) { kilik(true); if (g.is === 'uyan') { efekt('horul', 1.2); salla(uyur, 3); } else { efekt(g.is === 'yemek' ? 'gegir' : 'boing', 1.2); void lokum.zipla(70); } s.sonra(420, () => efekt('gul1')); }
    if (yanlis === 1 && g.resim) balonKoy(true);
    await Promise.all([s.anlat(yanlisSoz(n, h)), s.bekle(1300)]); kilik(); mesgul = false; s.cagir(); s.soru = soru();
    if (yanlis >= 2) { const r = isaret[g.saat]; ac(r, true); salla(r, 12, 900); s.sonra(2600, () => { if (n < GUN.length) ac(r, false); }); }
    if (yanlis >= 3 && isaretci === -1) void s.elGoster(s.ekranda(...uc(aci)), s.ekranda(...uc(g.saat * 30)));
  }
  async function pistiMi(p: (typeof PISEN)[number]): Promise<void> {
    mesgul = true; const hedefTur = Math.round(tur), t0 = tur; for (let i = 1; i <= 6; i++) { tur = t0 + (hedefTur - t0) * i / 6; aci = (p.bas + tur) * 30; ciz(); await s.bekle(16); } pisir(); const g = gecen();
    if (g === p.tur) {
      n++; yanlis = 0; balonSil(); cinla(); tikKoy(BX, BY); const son = !ikinci(), soz = s.anlat(p.oldu), r = pisen[gorunen];
      if (p.yer === 'mutfak') { efekt('yasasin'); await firlat(s, r, LX - FX, 60, 420, 260, 0, 1.9); ac(r, false); r.getAnimations().forEach((a) => a.cancel()); lokum.yere('kek'); for (let i = 0; i < 3; i++) { efekt('ham', 1 + i * .08); await lokum.zipla(34); } }
      else { efekt('kus', 1.2); void lokum.zipla(110); await hopla(r, 70, 3); efekt('gul2'); }
      if (son) { s.bitti = true; await soz; const b = s.anlat('st-bitti'); cinla(); void lokum.zipla(120); await hopla(r, 80, 2); s.tamamla(); await b; return; }
      await soz; await sonraki(); mesgul = false; s.cagir(); await s.anlat(soru(), true); return;
    }
    if (g < p.tur) { if (g) await s.anlat(p.az); else { efekt('al'); void s.anlat('st-az2'); if (isaretci === -1) void cevirGoster(); } mesgul = false; s.soru = p.soru; s.cagir(); if (!g || p.tur - g > 1) { yanlis++; if (g && yanlis >= 2 && isaretci === -1) void cevirGoster(); } return; }
    yanlis++; const soz = s.anlat(p.cok); if (p.yer === 'mutfak') { salla(firin, 4); await s.bekle(420); efekt('pof'); lokum.yere('is'); } else { lokum.yere('top2'); void hopla(pisen.tavuk, 50, 2); } s.sonra(500, () => efekt('gul1')); await Promise.all([soz, s.bekle(1500)]);
    // Zaman geri sarılır.
    efekt('geri'); const b = tur; for (let i = 1; i <= 34; i++) { tur = b * (1 - i / 34); aci = (p.bas + tur) * 30; ciz(); pisir(); await s.bekle(16); } tur = 0; ciz(); pisir(); lokum.poz(pozu()); mesgul = false; s.cagir(); await s.anlat(p.soru, true);
    if (yanlis >= 2 && isaretci === -1 && !mesgul) void cevirGoster();
  }
  const uc = (a: number, r = 215): Nokta => [CX + Math.sin(a * Math.PI / 180) * r, CY - Math.cos(a * Math.PI / 180) * r];
  /** El, uzun kolun dönüşünü iki yarım yayla gösterir. */
  const cevirGoster = async (): Promise<void> => { await s.elGoster(s.ekranda(...uc(tur * 360, 300)), s.ekranda(...uc(tur * 360 + 110, 300))); };

  // ── kolu çevirme ──
  const { el } = s, yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), acisi = ([x, y]: Nokta): number => Math.atan2(x - CX, CY - y) * 180 / Math.PI;
  function cek(a: number): void {
    const p = ikinci(), fark = mod(a - once + 180, 360) - 180; once = a;
    if (p) { const e = gecen(); tur = Math.max(0, Math.min(p.adim.length - .75, tur + fark / 360)); aci = (p.bas + tur) * 30; if (Math.floor(tur * 8) !== Math.floor((tur - fark / 360) * 8)) efekt('tik', 1.5); if (gecen() !== e) cinlaKisa(); ciz(); pisir(); return; }
    // Akrep parmağı izler, saat başında hafifçe tutunur.
    const yakin = Math.round(a / 30) * 30, d = a - yakin; aci = Math.abs(d) < 6 ? yakin : a; ciz(); const h = saatNe(); if (h !== sonSaat) { sonSaat = h; efekt('tik', .9 + h * .03); yereGit(yeri(h)); }
  }
  const cinlaKisa = (): void => { salla(govde, 1.5, 200); };
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const q = yerde(e), u = Math.hypot(q[0] - CX, q[1] - CY);
    if (u < 470) { if (!parmakYakala(e)) return; isaretci = e.pointerId; el.querySelector('.el')?.remove(); akrep.classList.remove('sira'); yelkovan.classList.remove('sira'); efekt('al'); const a = acisi(q); if (ikinci()) once = a; else if (u > 60) cek(a); return; }
    if (lokum.el.style.visibility === 'visible' && Math.abs(q[0] - lokum.x) < 230 && q[1] > ZEMIN - 620) { efekt('gul1'); void lokum.zipla(60); } else if (uyur.style.visibility === 'visible' && q[0] > 1600 && q[1] > ZEMIN - 700) { efekt('horul', 1.2); salla(uyur, 2); } else { efekt('al'); s.cagir(); }
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci) return; const q = yerde(e); s.sonIs = performance.now(); if (Math.hypot(q[0] - CX, q[1] - CY) > 45) cek(acisi(q)); });
  const birak = (e: PointerEvent): void => { if (e.pointerId !== isaretci) return; isaretci = -1; s.sonIs = performance.now(); efekt('birak'); void bak(); };
  birakmayiDinle(el, birak);
  s.cagir = () => { if (!mesgul && isaretci === -1) s.sirayla([ikinci() ? yelkovan : akrep]); };
  if (import.meta.env.DEV) (window as unknown as { __saat: unknown }).__saat = () => ({ n, mesgul, tur, saat: saatNe(), hedef: GUN[n]?.saat ?? 0, donus: ikinci()?.tur ?? 0, merkez: [CX, CY], bitti: s.bitti });
  ciz(); kilik(); yereGit('gece', false);
  s.elIlk = () => (mesgul || isaretci !== -1 ? null : [uc(aci), uc(aci - 40)]);
  return async () => {
    efekt('horul', 1.1); balonKoy(false); mesgul = false; s.cagir();
    // Lokum horlar: nefes aldıkça yorgan şişer, ponpon burnuna konar, nefes verince uçar. Dokununca durur.
    void acilisHareketi(s, { ad: 'horla', adet: 28, yerler: [{ duran: uyur, ana: s.sahne, x: 2040, y: 1396.9, z: 30 }], tut: { 0: 4, 1: 2, 2: 2, 3: 2, 13: 8, 14: 2, 15: 2, 27: 7 }, is: (k) => { if (k === 17) efekt('horul', 1.15, .5); else if (k === 13) efekt('boing', 1.6, .3); } });
    await s.anlat('st-basla'); if (n === 0 && !mesgul && isaretci === -1) await s.anlat('st-1', true); else if (n === 0) s.soru = 'st-1';
    if (n === 0 && !mesgul && isaretci === -1 && !yanlis && !s.elGosterildi) void s.elGoster(s.ekranda(...uc(aci)), s.ekranda(...uc(aci - 40)));
  };
}
export const saat: Tanim = { ad: 'Kurmalı Saat', klasor: 'saat', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .95, yan: .55, kur };
