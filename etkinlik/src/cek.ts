import './cek.css';
import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { parmakYakala, birakmayiDinle, kareler, Kisi, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Çek Çek! (2 yaş, Başlangıç): topraktan çıkan üç tutam. Çocuk tutamı parmağıyla yukarı çeker, Mila onunla birlikte asılır; dokunursa Mila kendi çeker.
 * Küçük havuç tek çekişte çıkar. Kocaman ilk çekişte çıkmaz: Kino gelip Mila'nın beline sarılır, birlikte çekerler. Üçüncü tutam Zıpzıp'ın kuyruğudur.
 * Çekmenin direnci: yaprak hep Mila'nın elindedir, el uzaklaştıkça uzar; toprak kabarır, bırakınca geri yaylanır. Sıra çocuğundur, hangisiyle başlasa oyun aynı biter.
 */
type Tur = 'kucuk' | 'kocaman' | 'kuyruk';
type Poz = 'tutar' | 'ara' | 'asilir' | 'var';
/** Mila'nın bastığı çizgi ve toprağın taban çizgisi. */
const ZEMIN = 1330, TABAN = 1265;
/** Mila'nın iki yumruğunun ortası, ayaklarının ortasına göre (çizimden, sahne birimi). */
const EL: Record<Poz, Nokta> = { tutar: [275, -201], ara: [240, -261], asilir: [201, -325], var: [229, -321] };
/** Kino'nun ayakları Mila'nınkinden ne kadar solda: kolu beline bu uzaklıkta oturur. */
const KINO = -446;
/**
 * x: tutamın yeri · toprak: tümseğin boyu · yaprak: tutamın boyu · tepe: dururken sapın dibi tabandan ne kadar yukarıda · tut: elin tuttuğu yer, sapın dibinden (uzama buna göre) ·
 * cekis: her çekişte ne kadar yükselir [başta, sonda] · poz: her çekişte Mila'nın sırayla aldığı duruşlar.
 */
interface Yer { x: number; toprak: number; tepe: number; yaprak: number; tut: number; cekis: Nokta[]; poz: Poz[][] }
const YER: Record<Tur, Yer> = {
  kucuk: { x: 2230, toprak: .8, tepe: 46, yaprak: 1.35, tut: 98, cekis: [[0, 100]], poz: [['tutar', 'ara']] },
  kocaman: { x: 1620, toprak: 1, tepe: 55, yaprak: 1, tut: 140, cekis: [[0, 85], [40, 180], [125, 240]], poz: [['tutar', 'ara', 'asilir', 'var'], ['asilir', 'var'], ['asilir', 'var']] },
  kuyruk: { x: 960, toprak: .9, tepe: 28, yaprak: 1.3, tut: 160, cekis: [[0, 22], [8, 36]], poz: [['tutar', 'ara', 'asilir'], ['tutar', 'ara', 'asilir']] },
};
type Toprak = 'duz' | 'kabarik' | 'acik';
interface Tutam { kap: HTMLElement; ic: HTMLElement; havuc: HTMLImageElement | null; yaprak: HTMLImageElement; toprak: Record<Toprak, HTMLImageElement>; kafa: HTMLImageElement | null; cik: number; kez: number }
/** Mila beklerken tutamın bu kadar solunda durur: elleri tutamı kapatmaz. Çocuk basınca yanaşıp tutar. */
const UZAK = 105;
const TURLER: Tur[] = ['kucuk', 'kocaman', 'kuyruk'];
/** Parmağın bir çekişte aldığı yol (sahne birimi); Mila kendi çekerken geçen süre. */
const YOL = 300, KENDI = 720;
/** Kocaman havuç çıkınca kendi çukuruna dik saplanır: tepesi tabandan bu kadar yukarıda. */
const SAPLI = 640;
/** Sırası gelen tutamın önünü kapatmasınlar diye Zıpzıp ile Kino'nun beklediği yer. */
const BEKLE: Record<Tur, { zipzip: number; kino: number }> = { kucuk: { zipzip: 600, kino: 1130 }, kocaman: { zipzip: 2130, kino: 0 }, kuyruk: { zipzip: 0, kino: 2010 } };
const sinirla = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)), yumusak = (t: number): number => t * t * (3 - 2 * t);

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ardindan, simdi } = sozSirasi(s);
  /** Çekişin sonucu: istek sözünü (tut, çek) söndürür, birinin sevincini ya da şaşkınlığını kesmez, bitmesini bekler. */
  const sonuc = (ad: string): Promise<void> => (/^$|basla|tut|birlikte|birdaha/.test(simdi()) ? yeni(ad) : ardindan(ad));
  const mila = new Kisi(s, 'mila', ['tutar', 'ara', 'asilir', 'var', 'duser', 'oturur'], 1).golgeli(420, 0, 0, .16);
  const kino = new Kisi(s, 'kino', ['sarilir', 'asilir', 'oturur'], 1).golgeli(420, 0, 0, .16), kol = new Kisi(s, 'kino', ['sarilir-kol', 'asilir-kol'], 1), yuruyen = new Kisi(s, 'file/kino', ['dur', ...Array.from({ length: 8 }, (_, i) => 'y' + i)], .92).golgeli(330, 0, 0, .16);
  kol.el.classList.add('cek-kol'); const zipzip = new Kisi(s, 'zipzip', ['firlar', 'guler'], .92).golgeli(400, 0, 0, .16), hepsi = new Kisi(s, 'yer', ['1', '2'], 1).golgeli(1380, 0, 0, .08);

  // ── tutamlar: toprağın arkasında kalan her şey tek kutudadır ──
  const tutam = Object.fromEntries(TURLER.map((t) => {
    const q = YER[t], kap = document.createElement('div'), ic = document.createElement('div'); kap.className = 'cek-yer'; Object.assign(kap.style, { left: q.x + 'px', top: TABAN + 'px', zIndex: String(TABAN - 10) }); s.sahne.append(kap);
    const kafa = t === 'kuyruk' ? s.resim('zipzip-kafa', kap) : null; if (kafa) { const [w, h] = s.olcu('zipzip-kafa'); Object.assign(kafa.style, { left: -w * .46 + 'px', top: '0', width: w * .92 + 'px', height: h * .92 + 'px' }); }
    // ic: sapın dibi; havuç altına, yaprak üstüne gelir.
    kap.append(ic); const havuc = t === 'kuyruk' ? null : s.resim('havuc-' + t, ic); if (havuc) { const [w, h] = s.olcu('havuc-' + t); Object.assign(havuc.style, { left: -w / 2 + 'px', top: t === 'kucuk' ? '-24px' : '-12px', width: w + 'px', height: h + 'px' }); }
    const [w, h] = s.olcu('yaprak-' + t).map((v) => v * q.yaprak), yaprak = s.resim('yaprak-' + t, ic); Object.assign(yaprak.style, { left: -w / 2 + 'px', top: -h + 'px', width: w + 'px', height: h + 'px', transformOrigin: '50% 100%' });
    const [tw, th] = s.olcu('toprak-duz'), o = q.toprak, toprak = Object.fromEntries(['duz', 'kabarik', 'acik'].map((d) => { const r = s.koy('toprak-' + d, q.x - tw * o / 2, TABAN - th * o, o, TABAN); r.style.transformOrigin = '50% 100%'; r.style.opacity = d === 'duz' ? '1' : '.0015'; return [d, r]; })) as Record<Toprak, HTMLImageElement>;
    return [t, { kap, ic, havuc, yaprak, toprak, kafa, cik: 0, kez: 0 }];
  })) as unknown as Record<Tur, Tutam>;
  const toprakYap = (t: Tur, d: Toprak, kabar = 0): void => { for (const [k, r] of Object.entries(tutam[t].toprak)) { const o = k === d ? '1' : '.0015'; if (r.style.opacity !== o) r.style.opacity = o; } tutam[t].toprak[d].style.transform = `scale(${1 - .03 * kabar},${1 + .16 * kabar})`; };
  /** Sapın dibi: kocaman havuç çekildikçe yükselir. egim: çekildiği yana yatar. */
  const kokKoy = (t: Tur, egim = 0): void => { const q = tutam[t]; q.ic.style.transform = `translateY(${-(YER[t].tepe + q.cik)}px) rotate(${egim}deg)`; };
  const yaprakKoy = (t: Tur, aci: number, uza: number): void => { tutam[t].yaprak.style.transform = `rotate(${aci}deg) scale(${1 / Math.sqrt(uza)},${uza})`; };

  // ── durum ──
  let aktif: Tur = 'kucuk', c = 0, ez = 0, bagli = false, ikili = false, mesgul = true, zVar = false, kVar = false; const oldu = new Set<Tur>();
  const kalan = (): Tur[] => TURLER.filter((t) => !oldu.has(t));
  /** Başlanan tutam bitmeden öbürüne geçilmez: Kino yarı yolda kalmaz. */
  const secilir = (): Tur[] => tutam[aktif].kez > 0 && !oldu.has(aktif) ? [aktif] : kalan();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { cek: s.bitti ? 'bitti' : oldu.size === 3 ? 'son' : 'sec', aktif, mesgul: mesgul ? '1' : '0', oldu: [...oldu].join('+'), kez: String(tutam[aktif].kez), poz: mila.simdi }); };

  /** Çekişin bir anı (c: 0 durur, 1 en gergin). Duruş, eğilme, yaprak, toprak hep c'den çıkar; el ile yaprak hiç ayrılmaz. */
  function gerdir(): void {
    if (!bagli) return; const t = aktif, q = YER[t], k = tutam[t], n = Math.min(k.kez, q.cekis.length - 1), pozlar = q.poz[n], yer = sinirla(c, 0, 1) * (pozlar.length - 1), i = Math.round(yer), p = pozlar[i], kalanYol = yer - i;
    if (mila.simdi !== p) mila.poz(p); const [hx, hy] = EL[p], komsu = EL[pozlar[sinirla(i + (kalanYol < 0 ? -1 : 1), 0, pozlar.length - 1)]];
    // İki duruşun arasını eğilme doldurur: ayaklar yerinde kalır.
    const g = Math.abs(kalanYol), tit = c > .75 ? Math.sin(performance.now() / 21) * 3 * (c - .75) * 4 : 0, dx = (komsu[0] - hx) * g * .8 - 16 * sinirla(c, -.3, 1) + tit, boy = sinirla(1 + (komsu[1] / hy - 1) * g * .45, .95, 1.06) - (c < 0 ? .06 * c : 0) - .24 * ez;
    const bicim = `skewX(${Math.atan(dx / (hy * boy)) * 180 / Math.PI}deg) scale(${1 + .07 * ez},${boy})`; mila.el.style.transform = bicim;
    if (ikili) { const kp = p === 'var' ? 'asilir' : 'sarilir'; if (kino.simdi !== kp) { kino.poz(kp); kol.poz(kp + '-kol'); } kino.el.style.transform = kol.el.style.transform = bicim; }
    const [a, b] = q.cekis[n]; k.cik = a + (b - a) * c; const elX = mila.x + hx + dx, elY = mila.y + hy * boy, vx = elX - q.x, vy = elY - (TABAN - q.tepe - k.cik), d = Math.hypot(vx, vy);
    const aci = vy < 0 ? Math.atan2(vx, -vy) * 180 / Math.PI * Math.min(1, -vy / 90) : 0, egim = k.havuc && t === 'kocaman' ? aci * .18 : 0;
    kokKoy(t, egim); yaprakKoy(t, aci - egim, sinirla(d / q.tut, ez ? .5 : .92, 2.2)); toprakYap(t, c > .3 || n > 0 ? 'kabarik' : 'duz', Math.max(0, c) + (tit ? Math.abs(tit) * .06 : 0));
  }
  /** Geri yaylanma: c sönerek sıfıra iner. */
  const birak = (ms = 620): Promise<void> => { const c0 = c; return kareler(s, ms, (t) => { c = c0 * Math.exp(-t * 5) * Math.cos(t * 15) * (1 - t); gerdir(); }).then(() => { c = 0; gerdir(); }); };

  // ── parmak ──
  let parmak = -1, y0 = 0, x0 = 0, cek = 0, bastir = 0, enBastir = 0, kendi = -1, bosa = 0, son = 0, surer = false;
  /** Parmak ya da Mila çektiği sürece her karede işler; en gergin ana varınca çekiş olur. */
  function dongu(): void {
    if (surer) return; surer = true; son = performance.now();
    const adim = (an: number): void => {
      if (!s.yasiyor) return; const dt = sinirla(an - son, 0, 50); son = an; // karenin saati dokunuştan önce olabilir
      if (mesgul || (parmak < 0 && kendi < 0)) { surer = false; return; }
      if (kendi >= 0) { kendi = Math.min(1, kendi + dt / KENDI); c = Math.max(c, yumusak(kendi)); } else { const k = 1 - Math.exp(-dt / 55); c += (sinirla(cek, 0, 1.04) - c) * k; ez += (bastir - ez) * k; }
      gerdir(); if (c >= .97) { surer = false; kendi = -1; parmak = -1; c = 1; ez = 0; void cekildi(); return; }
      requestAnimationFrame(adim);
    }; requestAnimationFrame(adim);
  }
  /** Mila kendi çeker: çocuk yalnız dokunduysa ya da çekişi yarıda bıraktıysa. */
  const kendiCek = (): void => { kendi = c < .02 ? 0 : sinirla(.5 - Math.sin(Math.asin(1 - 2 * sinirla(c, 0, 1)) / 3), 0, 1); efekt('ip', 1.1, .7); dongu(); };
  const bul = (x: number, y: number): Tur | null => { const l = secilir().filter((t) => Math.abs(x - YER[t].x) < 260 && y > TABAN - (t === 'kocaman' ? 560 : 430) && y < TABAN + 150); return l.sort((a, b) => Math.abs(x - YER[a].x) - Math.abs(x - YER[b].x))[0] ?? null; };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
    if (s.bitti) { if (!mesgul && y > 560) void yine(); return; } if (mesgul || kendi >= 0) return; const t = bul(x, y); if (!t) return;
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); s.sirayla([]); parmak = e.pointerId; x0 = x; y0 = y; cek = bastir = enBastir = 0; efekt('al');
    if (t === aktif && bagli) { dongu(); return; }
    // Mila tutamı tutar (başka tutamsa önce oraya zıplar); parmak hâlâ basılıysa birlikte çekerler, kalktıysa Mila çeker.
    void (async () => { if (t !== aktif) await gel(t); await yanas(); if (parmak >= 0) dongu(); else kendiCek(); })();
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== parmak) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); const yan = Math.abs(x - x0), yukari = y0 - y;
    // Yukarı ve yana çekilir. Toprağa doğru itiş çekme değildir: yaprak ezilir, Mila çömelir.
    bastir = -yukari > 24 && -yukari > yan ? sinirla((-yukari - 24) / 200, 0, 1) : 0; if (bastir > enBastir) { if (enBastir < .3 && bastir >= .3) efekt('lastik', .8, .6); enBastir = bastir; } cek = bastir ? 0 : Math.max(yukari, Math.hypot(yan, Math.max(0, yukari)) * .75) / YOL; });
  const kalk = (e: PointerEvent): void => {
    if (e.pointerId !== parmak) return; parmak = -1; s.sonIs = performance.now(); if (mesgul) return;
    if (enBastir > .12 && cek < .4) { void yaylan(); return; }
    // Dokunuş ya da yarıyı geçen çekiş tamamlanır; kısa çekiş geri yaylanır, ikincisini Mila tamamlar.
    if (cek < .1 || cek > .4 || ++bosa > 1) { bosa = 0; kendiCek(); return; } efekt('lastik', 1.1, .8); void (async () => { mesgul = true; await birak(); mesgul = false; yaz(); s.cagir(); })();
  }; birakmayiDinle(s.el, kalk);

  /** Ezilen yaprak "boing" diye geri kalkar, Mila zıplar gibi doğrulur. */
  async function yaylan(): Promise<void> { mesgul = true; const e0 = Math.max(.35, ez), c0 = c; efekt('boing', 1.2, .8); await kareler(s, 560, (t) => { c = c0 * (1 - t); ez = e0 * Math.exp(-t * 4) * Math.cos(t * 14) * (1 - t); gerdir(); }); c = ez = 0; gerdir(); mesgul = false; yaz(); s.cagir(); }

  // ── yürüyüş ve bekleme yerleri ──
  /** Olduğu yerden zıplayarak gider: iki zıplayıştan çoğu olmaz. */
  async function sicra(k: Kisi, d: string, x: number, y: number): Promise<void> { const n = Math.abs(x - k.x) > 760 ? 2 : 1, a = k.x, b = k.y; k.el.style.transform = ''; k.poz(d); for (let i = 1; i <= n; i++) { efekt('hop', 1.15, .7); await k.git([a + (x - a) * i / n, b + (y - b) * i / n], 330, Math.min(b, y) - 130); k.yere(d, false); } k.sira(y); }
  /** Zıpzıp ile Kino sırası gelen tutamın önünden çekilir. */
  async function acil(t: Tur): Promise<void> {
    const is: Promise<void>[] = []; if (zVar && Math.abs(zipzip.x - BEKLE[t].zipzip) > 60) is.push(sicra(zipzip, 'firlar', BEKLE[t].zipzip, 1140).then(() => { zipzip.yere('guler', false); }));
    if (kVar && Math.abs(yuruyen.x - BEKLE[t].kino) > 60) { if (kino.el.style.visibility !== 'hidden') { kino.gizle(); yuruyen.poz('dur'); yuruyen.koy(kino.x, kino.y); } is.push(sicra(yuruyen, 'dur', BEKLE[t].kino, 1160)); } await Promise.all(is);
  }
  async function gel(t: Tur): Promise<void> {
    mesgul = true; bagli = false; const once = aktif; aktif = t; yaz(); if (once !== t && !oldu.has(once)) { tutam[once].cik = 0; kokKoy(once); yaprakKoy(once, 0, 1); toprakYap(once, 'duz'); }
    await Promise.all([acil(t), sicra(mila, 'tutar', YER[t].x - EL.tutar[0] - UZAK, ZEMIN)]); c = 0; mesgul = false; yaz();
  }
  /** Bir adımda yanaşıp tutamı tutar; ya da bırakıp geri çekilir. */
  async function yanas(geri = false): Promise<void> {
    mesgul = true; bagli = false; mila.poz('tutar'); mila.el.style.transform = ''; const a = mila.x, b = YER[aktif].x - EL.tutar[0] - (geri ? UZAK : 0);
    await kareler(s, geri ? 200 : 130, (t) => { mila.koy(a + (b - a) * yumusak(t), ZEMIN); mila.el.style.transform = `scale(1,${1 - .05 * Math.sin(t * Math.PI)})`; }); mila.el.style.transform = ''; c = 0; if (!geri) { bagli = true; gerdir(); mesgul = false; }
  }
  /** Geriye uçar, popo üstü oturur. */
  async function dusur(geri: number, guc: number): Promise<void> { bagli = false; mila.el.style.transform = ''; mila.poz('duser'); await mila.git([mila.x - geri, ZEMIN], 330, ZEMIN - 60 * guc); mila.yere('oturur', false); efekt('pof', 1, .8); if (guc > 1) s.sars([[0, 14], [-6, -9], [3, 5]], 280); }
  /** Çıkan şey topraktan fırlar: çukur açılır, topaklar savrulur. */
  const acilir = (t: Tur): void => { toprakYap(t, 'acik'); tutam[t].toprak.acik.animate([{ transform: 'scale(1.1,.7)' }, { transform: 'scale(.96,1.14)', offset: .4 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };

  // ── çekişin sonucu ──
  async function cekildi(): Promise<void> {
    mesgul = true; bosa = 0; const t = aktif, k = tutam[t]; yaz(); s.el.querySelector('.el')?.remove();
    if (t === 'kucuk') await kucukCikar(); else if (t === 'kocaman') { if (k.kez === 0) { await yardimGelir(); return; } if (k.kez === 1) { await birAz(); return; } await kocamanCikar(); } else { if (k.kez === 0) { await gidiklanir(); return; } await zipzipCikar(); }
    oldu.add(t); yaz(); if (oldu.size === 3) { await bitir(); return; }
    await gel(kalan()[0]); s.soru = 'cek-tut'; s.cagir(); void de('cek-tut');
  }
  const sira = (soz: string): void => { mesgul = false; yaz(); s.soru = soz; s.cagir(); };
  async function kucukCikar(): Promise<void> {
    const k = tutam.kucuk, cik0 = k.cik; k.kez++; acilir('kucuk'); k.kap.classList.add('cikti'); efekt('sok', 1.3); efekt('hop', 1.3, .6); const dus = dusur(175, .8); void sonuc('cek-cikti');
    // "Pıt": yükselip döner, çukurun önüne düşer (yaprağıyla birlikte tabletin ekranında kalır).
    k.kap.style.zIndex = String(ZEMIN + 5); yaprakKoy('kucuk', 0, 1); const y1 = -(YER.kucuk.tepe + cik0);
    await kareler(s, 760, (t) => { k.ic.style.transform = `translate(${-62 * t}px,${y1 + (28 - y1) * t - 1500 * t * (1 - t)}px) rotate(${440 * t}deg)`; }); efekt('birak', 1.2); await dus; await s.bekle(1100);
  }
  async function yardimGelir(): Promise<void> {
    // Tek başına çıkmaz: yaprak lastik gibi geri çeker, Mila savrulur.
    efekt('gicir', .9, .7); await kareler(s, 380, () => { c = 1; gerdir(); }); efekt('boing', .9); void sonuc('cek-olmadi'); await birak(820); await s.bekle(1000);
    const x1 = mila.x + KINO; void de('cek-geldim'); yuruyen.koy(-320, ZEMIN, ZEMIN - 4); let adim = -1;
    await kareler(s, 1250, (t) => { const i = Math.floor(t * 1250 / 83) % 8; if (i !== adim) { adim = i; yuruyen.poz('y' + i); if (i % 4 === 1) efekt('kos', 1.1, .5); } yuruyen.koy(-320 + (x1 + 320) * t, ZEMIN, ZEMIN - 4); });
    yuruyen.gizle(); tutam.kocaman.kez = 1; ikili = true; kVar = true; kino.koy(x1, ZEMIN, ZEMIN - 4); kol.koy(x1, ZEMIN, ZEMIN + 4); c = 0; gerdir(); efekt('lap', 1.1, .7); await kareler(s, 300, (t) => { c = -.16 * Math.sin(t * Math.PI); gerdir(); }); c = 0; gerdir(); void de('cek-birlikte'); sira('cek-birlikte');
  }
  async function birAz(): Promise<void> { efekt('gicir', 1, .8); efekt('sok', .7, .6); await kareler(s, 260, () => { c = 1; gerdir(); }); tutam.kocaman.kez = 2; const a = tutam.kocaman.cik, [b, son1] = YER.kocaman.cekis[2], c0 = (a - b) / (son1 - b); await kareler(s, 420, (t) => { c = c0 * (1 - yumusak(t)); gerdir(); }); c = 0; gerdir(); void de('cek-birdaha'); sira('cek-birdaha'); }
  async function kocamanCikar(): Promise<void> {
    const k = tutam.kocaman, cik0 = k.cik; await kareler(s, 260, () => { c = 1; gerdir(); }); k.kez++; ikili = false; acilir('kocaman'); efekt('sok', .7); efekt('firla', .8, .8); kol.gizle(); kino.el.style.transform = '';
    const kx = kino.x; kino.poz('oturur'); const dk = kino.git([kx - 130, ZEMIN], 330, ZEMIN - 80).then(() => { kino.yere('oturur', false); }), dus = dusur(70, 1.5); yaprakKoy('kocaman', 0, 1);
    // Göğe fırlar, dönerek iner, kendi çukuruna saplanır; toprak yine önündedir.
    const y1 = -(YER.kocaman.tepe + cik0); await kareler(s, 1050, (t) => { k.ic.style.transform = `translateY(${y1 + (-SAPLI - y1) * t - 4300 * t * (1 - t)}px) rotate(${360 * yumusak(t)}deg)`; });
    efekt('gum-tahta', .8, .8); s.sars([[0, 16], [-5, -10], [3, 5]], 300); toprakYap('kocaman', 'acik', .3); void de('cek-oldu'); await Promise.all([dk, dus, kareler(s, 700, (t) => { const a = Math.exp(-t * 4) * Math.cos(t * 22) * (1 - t); k.ic.style.transform = `translateY(${-SAPLI + 24 * a}px) rotate(${5 * a}deg)`; yaprakKoy('kocaman', -7 * a, 1 + .06 * a); })]);
    efekt('gul1'); await s.bekle(1300);
  }
  async function gidiklanir(): Promise<void> {
    // Toprağın altından kıkırdama: tümsek titrer, kuyruk ucu kıvrılır.
    efekt('boing', 1.3, .7); await birak(420); tutam.kuyruk.kez = 1; void sonuc('cek-gidik'); bagli = false; const g = tutam.kuyruk;
    await kareler(s, 2200, (t) => { const a = Math.sin(t * 2200 / 45) * (1 - t * .6); toprakYap('kuyruk', 'kabarik', .25 + .5 * Math.abs(a)); g.yaprak.style.transform = `rotate(${9 * a}deg) scale(1,${1.12 + .05 * a})`; }); g.cik = 0; kokKoy('kuyruk'); yaprakKoy('kuyruk', 0, 1); await yanas(true); void de('cek-birdaha'); sira('cek-birdaha');
  }
  async function zipzipCikar(): Promise<void> {
    const g = tutam.kuyruk, kafa = g.kafa!, [, kh] = s.olcu('zipzip-kafa'), ust = kh * .92; g.kez++; const dus = dusur(55, 1); yaprakKoy('kuyruk', 0, 1);
    // Kafa, düşen Mila'nın önünde kalır; toprak yine kafanın önündedir.
    g.kap.style.zIndex = String(ZEMIN + 3); for (const r of Object.values(g.toprak)) r.style.zIndex = String(ZEMIN + 6); efekt('sok', 1.1); void sonuc('cek-aa');
    // Önce kafası çıkar, kıkırdar; kuyruğu yanından iner.
    await kareler(s, 420, (t) => { const u = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; kafa.style.transform = `translateY(${-ust * u}px)`; g.cik = 36 * (1 - t) - 330 * t; kokKoy('kuyruk'); toprakYap('kuyruk', 'kabarik', .4 * (1 - t)); }); g.ic.style.opacity = '.0015'; efekt('gul2');
    await kareler(s, 950, (t) => { const a = Math.sin(t * Math.PI * 8); kafa.style.transform = `translateY(${-ust - 9 * Math.abs(a)}px) rotate(${1.8 * a}deg)`; }); await dus;
    // Sonra bütün gövdesiyle fırlar.
    acilir('kuyruk'); kafa.style.opacity = '.0015'; for (const r of Object.values(g.toprak)) r.style.zIndex = String(TABAN); efekt('firla', 1.1, .8); void de('cek-kuyruk'); zipzip.poz('firlar'); zipzip.koy(YER.kuyruk.x, TABAN - 40, TABAN + 20); await zipzip.git([YER.kuyruk.x + 190, ZEMIN - 60], 780, 860); zipzip.yere('guler'); zVar = true; efekt('gul1');
    await kareler(s, 1300, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 5)); zipzip.el.style.transform = `scale(${1 - .012 * a},${1 + .035 * a})`; }); zipzip.el.style.transform = '';
  }

  // ── son: kocaman havucu üçü birden yer ──
  async function isir(n: number): Promise<void> { for (let i = 0; i < n; i++) { hepsi.poz('1'); efekt('ham', 1 - i * .06); await kareler(s, 330, (t) => { const a = Math.sin(t * Math.PI); hepsi.el.style.transform = `scale(${1 + .012 * a},${1 - .035 * a})`; }); hepsi.poz('2'); await kareler(s, 900, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 4)); hepsi.el.style.transform = `scale(${1 - .006 * a},${1 + .016 * a})`; }); } hepsi.el.style.transform = ''; }
  async function bitir(): Promise<void> {
    s.soru = ''; yaz(); const k = tutam.kocaman; efekt('firla', 1, .7); await kareler(s, 380, (t) => { k.ic.style.transform = `translateY(${-SAPLI - 1500 * t * t}px)`; });
    for (const q of [mila, kino, kol, yuruyen, zipzip]) q.gizle(); for (const t of TURLER) { tutam[t].kap.style.visibility = 'hidden'; for (const r of Object.values(tutam[t].toprak)) r.style.visibility = 'hidden'; } // boş çukur havucun yapraklarına değiyordu
    hepsi.poz('1'); hepsi.koy(1360, 1395, 1500); efekt('pof', .9); s.sars([[0, 12], [-5, -8], [3, 4]], 260); await kareler(s, 420, (t) => { const a = Math.exp(-t * 4) * Math.cos(t * 13) * (1 - t); hepsi.el.style.transform = `scale(${1 + .04 * a},${1 - .12 * a})`; });
    void de('cek-bitti'); s.sonra(900, () => efekt('yasasin', 1, .7)); await isir(3); s.tamamla(); mesgul = false; yaz();
  }
  /** Oyun bitince de dokunan bir ısırık daha aldırır. */
  async function yine(): Promise<void> { mesgul = true; yaz(); await isir(1); mesgul = false; yaz(); }

  s.cagir = () => { if (!mesgul && !s.bitti && parmak < 0 && kendi < 0) s.sirayla(secilir().map((t) => tutam[t].yaprak)); };
  s.elYolu = () => { if (mesgul || s.bitti || parmak >= 0 || kendi >= 0) return null; const t = secilir()[0], x = YER[t].x, y = TABAN - YER[t].tepe - 70; return [[x, y], [x, y - YOL]]; };
  for (const t of TURLER) { kokKoy(t); yaprakKoy(t, 0, 1); toprakYap(t, 'duz'); } mila.poz('tutar'); mila.koy(YER.kucuk.x - EL.tutar[0] - UZAK, ZEMIN); yaz();
  // Beklerken Mila tutamı yoklar, öbür tutamlar kıpırdanır.
  let n = 0; s.her(1500, () => { if (mesgul || s.bitti || parmak >= 0 || kendi >= 0) return; const l = secilir(), t = l[n++ % l.length]; void kareler(s, 460, (u) => { if (mesgul || parmak >= 0 || kendi >= 0) return; const a = Math.sin(u * Math.PI * 2) * (1 - u); if (t === aktif && bagli) { c = .1 * Math.sin(u * Math.PI); gerdir(); if (u >= 1) { c = 0; gerdir(); } } else { yaprakKoy(t, 7 * a, 1 + .05 * a); toprakYap(t, tutam[t].kez ? 'kabarik' : 'duz', .3 * Math.abs(a)); if (t === aktif) mila.el.style.transform = `scale(${1 + .012 * a},${1 - .03 * a})`; } }); });
  return async () => { mesgul = false; yaz(); await s.giris('cek-basla', 'cek-tut'); };
}
export const cekCek: Tanim = { ad: 'Çek Çek!', klasor: 'cek', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
