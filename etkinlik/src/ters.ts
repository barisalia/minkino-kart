import './tuval-kisi.css';
import yerler from './ters-olcu.json';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kim Ters Yüzüyor? (3 yaş, Minik Ustalar): akvaryumda balık, kaplumbağa ve dalgıç Kino üst üste üç katta yüzer, her birinin üstünde bir şey durur.
 * Tek kural: ters dönünce üstündekiler düşer ve altta kim varsa onun üstüne konar; o da dönünce hepsi birlikte düşer, en sonunda kuma iner.
 * Çocuk arkadaşı parmağıyla döndürür ya da yalnız dokunur. Sonunda dümen bütün akvaryumu ters çevirir: baştan beri baş aşağı yüzen Lokum düz kalır, inciler başına taç olur.
 */
type Kim = 'balik' | 'kaplumbaga' | 'kino';
type Esya = 'sapka' | 'yengec' | 'yildiz';
/** Yukarıdan aşağı: düşen şey sıradakine konar. */
const KATLAR: Kim[] = ['balik', 'kaplumbaga', 'kino'], ESYALAR: Esya[] = ['sapka', 'yengec', 'yildiz'];
const YER: Record<Kim | 'lokum', [x: number, y: number, olc: number]> = { balik: [980, 470, .6], kaplumbaga: [1600, 770, .62], kino: [560, 1020, .5], lokum: [2180, 480, .48] };
const DUMEN: Nokta = [1240, 1110], SANDIK: Nokta = [1860, 1352], KUM = 1330;
/** Kino'nun yüzme döngüsü: saniyede 12 çizim. */
const YUZME: Record<Kim | 'lokum', number> = { balik: 10, kaplumbaga: 10, kino: 12, lokum: 10 };
const BOY: Record<Esya, number> = { sapka: .56, yengec: .52, yildiz: .5 };
/** Üst üste konunca bir eşyanın kapladığı yükseklik (sahne birimi). */
const KALIN: Record<Esya, number> = { sapka: 100, yengec: 150, yildiz: 158 };
/** ust: düz dururken eşyanın konduğu yer, alt: ters dururken (ikisi de gövdenin ortasına göre, çizim pikseli). */
const temas = yerler as unknown as Record<Kim | 'lokum', { ust: Nokta; alt: Nokta; h: number }>;
const yumusak = (t: number): number => t * t * (3 - 2 * t), derece = (r: number): number => r * 180 / Math.PI, donuk = (a: number): boolean => Math.abs((((a % 360) + 540) % 360) - 180) > 90;
const kim = (ad: string, l: string): Record<string, string> => Object.fromEntries(l.split(' ').map((d) => [d, ad + '-' + d]));

interface Yuzen { k: TuvalKisi; x: number; y: number; olc: number; aci: number; faz: number; yuk: Esya[]; tepki: string; dalga: number }

function kur(s: Sayfa): () => Promise<void> {
  YER.kino[1] = 1020; // finalde yükselir, yeniden açılınca yerine döner
  const { de, yeni, ardindan, simdi } = sozSirasi(s);
  const yap = (ad: Kim | 'lokum', durus: string, ilk: string, z: number, faz: number): Yuzen => {
    const [x, y, olc] = YER[ad], k = new TuvalKisi(s, kim(ad, durus), ilk, olc); k.koy(0, 0, z); k.el.style.transformOrigin = `0 ${-temas[ad].h * olc}px`; return { k, x, y, olc, aci: ad === 'lokum' ? 180 : 0, faz, yuk: [], tepki: '', dalga: 1 };
  };
  const yuzme = (k: Kim | 'lokum', h = 'y'): string => Array.from({ length: YUZME[k] }, (_, i) => h + i).join(' '), D = ' sasar ters guler carpilir', yuzen: Record<Kim | 'lokum', Yuzen> = { balik: yap('balik', yuzme('balik') + ' sasar ters', 'y0', 520, 0), kaplumbaga: yap('kaplumbaga', yuzme('kaplumbaga') + D, 'y0', 530, 1.9), kino: yap('kino', yuzme('kino') + D, 'y0', 540, 3.6), lokum: yap('lokum', yuzme('lokum', 'l') + ' duz tacli', 'l0', 510, 5) };
  yuzen.balik.yuk = ['sapka']; yuzen.kaplumbaga.yuk = ['yengec']; yuzen.kino.yuk = ['yildiz'];
  const esya: Record<Esya, TuvalKisi> = { sapka: new TuvalKisi(s, { dur: 'sapka' }, 'dur', BOY.sapka), yengec: new TuvalKisi(s, { dur: 'yengec-oturur', duser: 'yengec-duser' }, 'dur', BOY.yengec), yildiz: new TuvalKisi(s, { dur: 'yildiz' }, 'dur', BOY.yildiz) };
  const sandik = new TuvalKisi(s, { kapali: 'sandik-kapali', acik: 'sandik-acik' }, 'kapali', .62).koy(...SANDIK, 505), dumen = new TuvalKisi(s, { dur: 'dumen' }, 'dur', .5), tac = new TuvalKisi(s, { dur: 'tac' }, 'dur', .5);
  const dh = s.olcu('dumen')[1] * .5; dumen.koy(DUMEN[0], DUMEN[1] + dh / 2, 560); dumen.el.style.transformOrigin = `0 ${-dh / 2}px`; dumen.el.style.visibility = 'hidden'; tac.el.style.visibility = 'hidden';
  for (const [ad, x, o, z] of [['yosun', 180, .7, 480], ['mercan-mor', 2300, .62, 482], ['mercan-boru', 60, .62, 484], ['yosun', 2540, .62, 481]] as [string, number, number, number][]) { const [w, h] = s.olcu(ad), r = s.koy(ad, x - w * o / 2, KUM + 20 - h * o, o, z); r.style.transformOrigin = '50% 100%'; if (ad === 'yosun') r.animate([{ transform: 'skewX(-3deg)' }, { transform: 'skewX(3deg)' }], { duration: 2600 + x % 400, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); }

  // ── durum ──
  let mesgul = true, donme = 0, bosta = 0, dumenVar = false, dondu = false, dumenAci = 0, sirada: Kim | null = null, kez = 0; const cevrilen = new Set<Kim>(), yerde: Esya[] = [], ucan = new Set<Esya>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { ters: s.bitti ? 'bitti' : dondu ? 'son' : 'sec', mesgul: mesgul ? '1' : '0', kez: String(kez), dumen: dumenVar ? '1' : '0', balik: yuzen.balik.yuk.join('+'), kaplumbaga: yuzen.kaplumbaga.yuk.join('+'), kino: yuzen.kino.yuk.join('+'), yerde: yerde.join('+'), tersler: KATLAR.filter((k) => donuk(yuzen[k].aci)).join('+') }); };
  const tersMi = (q: Yuzen): boolean => donuk(q.aci);
  /** Yüzenin üstündeki n. eşyanın bastığı yer. */
  function tepe(ad: Kim, n: number): Nokta {
    const q = yuzen[ad], t = temas[ad], [dx, dy] = tersMi(q) ? [-t.alt[0], -t.alt[1]] : t.ust; let y = q.y + dy * q.olc; for (let i = 0; i < n; i++) y -= KALIN[q.yuk[i]]; return [q.x + dx * q.olc, y];
  }
  /** Her karede: yüzenler salınır, üstlerindekiler onlarla gider. Dönmüş akvaryumda aynı döngü sürer. */
  function dongu(t: number): void {
    if (!s.yasiyor) return; for (const [ad, q] of Object.entries(yuzen)) {
      const [x0, y0] = YER[ad as Kim], f = t / 1000 + q.faz; q.x = x0 + 22 * Math.sin(f * .8) * q.dalga; q.y = y0 + 14 * Math.sin(f * 1.7) * q.dalga; const ters = tersMi(q);
      const d = q.tepki || (ters && ad !== 'lokum' ? 'ters' : (ad === 'lokum' ? 'l' : 'y') + Math.floor(f * 12) % YUZME[ad as Kim]); q.k.poz(d);
      const h = temas[ad as Kim].h * q.olc; q.k.koy(q.x, q.y + h); q.k.el.style.transform = `rotate(${q.aci + 2.2 * Math.sin(f * 1.3) * q.dalga}deg)`;
      if (ad !== 'lokum') q.yuk.forEach((e, n) => { if (!ucan.has(e)) { const [x, y] = tepe(ad as Kim, n); esya[e].koy(x, y, 600 + n); } });
    } requestAnimationFrame(dongu);
  }
  /** Üstüne bir şey konunca: basılır, bakar, sonra yüzmeyi sürdürür. */
  async function konuldu(ad: Kim): Promise<void> { const q = yuzen[ad], ters = tersMi(q); if (ad !== 'balik' && !ters) q.tepki = 'carpilir'; await kareler(s, 220, (t) => { q.y += 0; q.k.el.style.scale = `${1 + .05 * Math.sin(t * Math.PI)} ${1 - .07 * Math.sin(t * Math.PI)}`; }); q.k.el.style.scale = ''; if (!ters) { q.tepki = 'sasar'; await s.bekle(620); } q.tepki = ''; }

  // ── düşme ──
  /** Suda salınarak iner. nereye her karede yeniden sorulur: konacağı arkadaş da yüzüyor. */
  async function dus(e: Esya, nereye: () => Nokta, ms: number): Promise<void> {
    const k = esya[e], [x0, y0] = k.yer; ucan.add(e); if (e === 'yengec') k.poz('duser'); k.koy(x0, y0, 700);
    await kareler(s, ms, (t) => { const [x, y] = nereye(), u = t * t * (1.6 - .6 * t), v = yumusak(t); k.koy(x0 + (x - x0) * v + 46 * Math.sin(t * Math.PI * 3) * (1 - t), y0 + (y - y0) * u); k.el.style.transform = `rotate(${16 * Math.sin(t * Math.PI * 3) * (1 - t)}deg)`; }); k.el.style.transform = ''; if (e === 'yengec') k.poz('dur');
  }
  const KUMDA: Record<Esya, number> = { sapka: 860, yengec: 1600, yildiz: 345 };
  async function dok(ad: Kim): Promise<void> {
    const q = yuzen[ad], l = [...q.yuk]; if (!l.length) return; for (const e of l) ucan.add(e); q.yuk = []; const alt = KATLAR[KATLAR.indexOf(ad) + 1] as Kim | undefined; efekt('blup', 1, .8); yaz();
    await Promise.all(l.map(async (e, i) => {
      await s.bekle(i * 170); if (!alt) { await dus(e, () => [KUMDA[e], KUM + 8], 900); ucan.delete(e); yerde.push(e); esya[e].koy(KUMDA[e], KUM + 8, 560); efekt('pof', 1.2, .6); return; }
      const once = yuzen[alt].yuk.length; void once; await dus(e, () => tepe(alt, yuzen[alt].yuk.length), 780); yuzen[alt].yuk.push(e); ucan.delete(e); efekt('hop', 1.3 - .12 * yuzen[alt].yuk.length, .7);
    })); yaz();
    if (!alt) { if (!konusuyor()) void de('te-dustu'); return; } const u = yuzen[alt]; void konuldu(alt);
    if (u.yuk.length >= 3) void de('te-yigin'); else if (l.includes('sapka')) void de(alt === 'kino' ? 'te-sapka-kino' : 'te-sapka-kap'); else if (alt === 'kino' && l.includes('yengec')) void de('te-yengec-kino'); if (alt === 'kino' && kez < 3) void de('te-kino-ne'); await s.bekle(420);
  }
  /** Döndürmeyi tamamlar. Yarıyı geçtiği an üstündekiler düşer. */
  async function cevir(ad: Kim, hedef: number, ms = 420): Promise<void> {
    mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); const q = yuzen[ad], a0 = q.aci, once = basAci; let dusus: Promise<void> | null = null; efekt('su-don', 1.05, .8); const degisti = donuk(hedef) !== donuk(once);
    await kareler(s, ms, (t) => { const u = yumusak(t); q.aci = a0 + (hedef - a0) * u; if (degisti && !dusus && donuk(q.aci) !== donuk(once)) dusus = dok(ad); }); q.aci = ((hedef % 360) + 360) % 360;
    await kareler(s, 260, (t) => { q.k.el.style.rotate = `${7 * Math.sin(t * Math.PI * 2) * (1 - t)}deg`; }); q.k.el.style.rotate = ''; if (!degisti) { mesgul = false; yaz(); s.cagir(); return; }
    kez++; cevrilen.add(ad); yaz(); if (tersMi(q)) { if (ad === 'kino' && kez < 6) void ardindan('te-kino-ters', () => tersMi(q) && !dondu); else if (!konusuyor()) void de('te-ters'); efekt('blup', 1.3, .5); } else if (!konusuyor()) void de('te-duz'); await dusus; if (!s.yasiyor) return;
    mesgul = false; bosta = performance.now(); if (!dumenVar && (cevrilen.size === 3 || kez >= 6)) await dumenGel(); yaz(); s.cagir(); if (sirada) { const n = sirada; sirada = null; basAci = yuzen[n].aci; void cevir(n, yuzen[n].aci + 180); }
  }
  /** İnciler dümenle birlikte hazırlanır, sandık açılınca beklenmez. */
  const inciler: HTMLImageElement[] = []; const inciHazirla = (): void => { if (!inciler.length) for (let i = 0; i < 12; i++) { const r = s.koy('inci', 0, 0, .5, 720 + i); r.style.opacity = '.0015'; void s.coz(r); inciler.push(r); } };
  async function dumenGel(): Promise<void> { mesgul = true; dumenVar = true; inciHazirla(); yaz(); dumen.el.style.visibility = 'visible'; efekt('dumen-don', 1, .7); await kareler(s, 520, (t) => { const u = 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; dumen.el.style.transform = `rotate(${-120 * (1 - t)}deg) scale(${u})`; }); dumen.el.style.transform = ''; void de('te-dumen'); s.soru = 'te-dumen'; mesgul = false; bosta = performance.now(); }

  // ── bütün akvaryum döner ──
  /** Sahneyi ekranın ortası çevresinde döndürür; dönerken yakınlaşır, köşelerden dışarısı görünmez. */
  function sahneDon(a: number): void { donme = a; const w = s.pencere.offsetWidth, h = s.pencere.offsetHeight, r = a * Math.PI / 180, k = Math.abs(Math.cos(r)) + Math.max(w / h, h / w) * Math.abs(Math.sin(r)) /* dönen dikdörtgen ekranı her açıda örter */, c = Math.cos(r) * k, n = Math.sin(r) * k; Object.assign(s.sahne.style, a ? { rotate: a + 'deg', scale: String(k), translate: `${w / 2 - (c * w - n * h) / 2}px ${h / 2 - (n * w + c * h) / 2}px` } : { rotate: '', scale: '', translate: '' }); }
  async function tankDon(): Promise<void> {
    mesgul = true; dondu = true; s.soru = ''; s.sirayla([]); s.el.querySelector('.el')?.remove(); yaz(); void (simdi() && simdi() !== 'te-dumen' ? ardindan('te-hepsi') : yeni('te-hepsi')); efekt('su-don', .7, 1); const d0 = dumenAci; const hepsi = KATLAR.flatMap((k) => yuzen[k].yuk); let dustu: Promise<unknown> | null = null; const dip = s.gor.y0 + 6;
    await kareler(s, 1500, (t) => { const u = yumusak(t); sahneDon(180 * u); dumen.el.style.transform = `rotate(${d0 + 260 * u}deg)`; if (!dustu && u > .55) dustu = doker(dip, hepsi); }); sahneDon(180); dumen.el.style.transform = ''; await dustu;
    // Baştan beri ters yüzen Lokum şimdi düzdür. Sandık tavanda açılır, inciler başına iner.
    yuzen.lokum.tepki = 'duz'; void de('te-lokum-duz'); efekt('gul2', 1.1, .7); await s.bekle(700); efekt('sandik-ac', 1, .9); sandik.poz('acik'); await kareler(s, 260, (t) => { sandik.el.style.transform = `rotate(${3 * Math.sin(t * Math.PI * 4) * (1 - t)}deg)`; }); sandik.el.style.transform = ''; efekt('inciler', 1, 1);
    const [iw, ih] = s.olcu('inci'), o = .5, bas = (): Nokta => { const q = yuzen.lokum, y = temas.lokum.ust; return [q.x - y[0] * q.olc, q.y - y[1] * q.olc]; }, inci = inciler;
    await Promise.all(inci.map(async (r, i) => { await s.cozKisa(r); await s.bekle(i * 70); const x0 = SANDIK[0] - 140 + (i * 83) % 280, y0 = SANDIK[1] - 240, k = (i - 5.5) * 18; r.style.opacity = '1'; await kareler(s, 760, (t) => { const [bx, by] = bas(), u = t * t; r.style.transform = `translate(${x0 + (bx + k - x0) * yumusak(t) - iw * o / 2}px,${y0 + (by - y0) * u - ih * o / 2}px)`; }); r.style.opacity = '0'; efekt('tik', 1.1 + .04 * i, .25); }));
    inci.forEach((r) => r.remove()); tac.el.style.visibility = 'visible'; taciTut(bas); efekt('yasasin', 1.05, .7); yuzen.lokum.tepki = 'tacli'; void de('te-tac'); await s.bekle(900);
    // Baş aşağı kalanlar birer birer kendini düzeltir.
    const ky = YER.kino[1]; void kareler(s, 900, (t) => { YER.kino[1] = ky - 170 * yumusak(t); });
    for (const k of KATLAR) if (!tersMi(yuzen[k])) { const q = yuzen[k], a0 = q.aci; efekt('su-don', 1.2, .5); await kareler(s, 420, (t) => { q.aci = a0 + 180 * yumusak(t); }); q.aci = 180; } dipte = true; void de('te-bitti'); await s.bekle(500); s.tamamla(); mesgul = false; yaz();
  }
  let dipte = false;
  function taciTut(bas: () => Nokta): void { const f = (): void => { if (!s.yasiyor) return; const [x, y] = bas(); tac.koy(x, y - 14, 730); tac.el.style.transform = 'rotate(180deg)'; requestAnimationFrame(f); }; f(); }
  /** Akvaryum dönünce boşta olan her şey yeni dibe düşer. */
  /** Yeni dipte durdukları yer: balığın iki yanı. */
  const DIPTE: Record<Esya, number> = { sapka: 1420, yengec: 1720, yildiz: 640 };
  async function doker(dip: number, hepsi: Esya[]): Promise<void> {
    for (const e of [...hepsi, ...yerde]) ucan.add(e); for (const k of KATLAR) yuzen[k].yuk = []; efekt('blup', .8, .9); const l = [...hepsi, ...yerde.filter((e) => !hepsi.includes(e))];
    await Promise.all(l.map(async (e, i) => { await s.bekle(i * 120); const k = esya[e], [x0, y0] = k.yer, x1 = DIPTE[e]; if (e === 'yengec') k.poz('duser'); k.el.style.zIndex = '700'; await kareler(s, 950, (t) => { k.koy(x0 + (x1 - x0) * yumusak(t) + 40 * Math.sin(t * 9) * (1 - t), y0 + (dip - y0) * t * t); k.el.style.transform = `rotate(${180 * yumusak(t) + 14 * Math.sin(t * 9) * (1 - t)}deg)`; }); k.el.style.transform = 'rotate(180deg)'; if (e === 'yengec') k.poz('dur'); efekt('pof', 1.1, .6); }));
  }

  // ── parmak ──
  let parmak = -1, tutulan: Kim | 'dumen' | null = null, basAci = 0, a0 = 0, topla = 0, son = 0, yol = 0, bx = 0, by = 0;
  const merkez = (t: Kim | 'dumen'): Nokta => t === 'dumen' ? DUMEN : [yuzen[t].x, yuzen[t].y], fark = (a: number, b: number): number => ((a - b + 540) % 360) - 180;
  const secilir = (): (Kim | 'dumen')[] => dumenVar ? ['dumen', ...KATLAR] : KATLAR;
  const nokta = (e: PointerEvent): Nokta => { const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); return donme ? [s.gor.x0 + s.gor.x1 - x, s.gor.y0 + s.gor.y1 - y] : [x, y]; };
  const EN: Record<Kim | 'dumen', [number, number]> = { balik: [250, 230], kaplumbaga: [350, 200], kino: [230, 340], dumen: [250, 250] };
  const bul = (x: number, y: number): Kim | 'dumen' | null => secilir().map((k): [Kim | 'dumen', number] => { const [mx, my] = merkez(k), [w, h] = EN[k]; return [k, Math.max(Math.abs(x - mx) / w, Math.abs(y - my + (k === 'dumen' ? 0 : 30)) / h)]; }).filter(([, d]) => d < 1).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
  // El gösterirken altındaki arkadaş da elle birlikte biraz döner ve geri gelir.
  let sallanan: Kim | null = null; const elBitir = (): void => { if (sallanan) { yuzen[sallanan].aci = 0; sallanan = null; } };
  function salla(): void { const k = KATLAR.find((q) => !cevrilen.has(q)); if (!k || yuzen[k].aci) return; sallanan = k; void kareler(s, 3000, (t) => { if (sallanan !== k) return; const u = (t * 2) % 1; yuzen[k].aci = u < .8 ? -38 * yumusak(Math.min(1, Math.max(0, (u - .2) / .6))) : -38 * (1 - yumusak((u - .8) / .2)); if (t >= 1) elBitir(); }); }
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; const [x, y] = nokta(e); s.sonIs = bosta = performance.now(); if (s.bitti) { if (!mesgul) void yine(x, y); return; }
    elBitir(); const k = bul(x, y); if (!k && !mesgul && !dondu && Math.abs(x - SANDIK[0]) < 300 && y > SANDIK[1] - 420) { efekt('tangir', 1.2, .6); void kareler(s, 420, (t) => { sandik.el.style.transform = `rotate(${4 * Math.sin(t * Math.PI * 5) * (1 - t)}deg)`; }).then(() => { sandik.el.style.transform = ''; s.cagir(); }); return; } // kilitli sandık tıngırdar
    if (!k) { if (!mesgul && Math.hypot(x - yuzen.lokum.x, y - yuzen.lokum.y) < 260) { efekt('gul2', 1.2, .7); if (!konusuyor()) void de('te-lokum-boyle'); const q = yuzen.lokum; void kareler(s, 700, (t) => { q.k.el.style.rotate = `${10 * Math.sin(t * Math.PI * 4) * (1 - t)}deg`; }).then(() => { q.k.el.style.rotate = ''; }); } return; }
    if (mesgul) { if (k !== 'dumen') { sirada = k; efekt('al'); } return; } if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); s.sirayla([]);
    parmak = e.pointerId; tutulan = k; const [mx, my] = merkez(k); son = derece(Math.atan2(y - my, x - mx)); topla = 0; yol = 0; bx = x; by = y; basAci = a0 = k === 'dumen' ? dumenAci : yuzen[k].aci; if (k !== 'dumen') yuzen[k].dalga = .3; efekt('al');
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || !tutulan) return; const [x, y] = nokta(e), k = tutulan, [mx, my] = merkez(k); yol = Math.max(yol, Math.hypot(x - bx, y - by)); const r = Math.hypot(x - mx, y - my), a = derece(Math.atan2(y - my, x - mx));
    // Ortaya çok yakın parmakta açı savrulur; düz bir itiş de en az yana kaydığı kadar döndürür.
    if (r > 50) topla += Math.max(-40, Math.min(40, fark(a, son))); son = a;
    if (k === 'dumen') { dumenAci = a0 + topla; dumen.el.style.transform = `rotate(${dumenAci}deg)`; if (Math.abs(topla) > 100) { birakti(); void tankDon(); } return; }
    yuzen[k].aci = a0 + topla; if (Math.abs(topla) > 112) { birakti(); void cevir(k, a0 + 180 * Math.sign(topla), 300); }
  });
  const birakti = (): void => { if (tutulan && tutulan !== 'dumen') yuzen[tutulan].dalga = 1; parmak = -1; tutulan = null; };
  const kalk = (e: PointerEvent): void => {
    if (e.pointerId !== parmak || !tutulan) return; const k = tutulan, yon = Math.sign(topla) || 1; birakti(); bosta = performance.now();
    if (k === 'dumen') { if (yol < 40 || Math.abs(topla) > 35) { void tankDon(); return; } const d = dumenAci; void kareler(s, 260, (t) => { dumenAci = d + (a0 - d) * yumusak(t); dumen.el.style.transform = `rotate(${dumenAci}deg)`; }).then(() => s.cagir()); return; }
    // Dokunuş ya da yarıyı bulan döndürüş tamamlanır; azı geri gelir.
    void cevir(k, yol < 40 || Math.abs(topla) > 60 ? a0 + 180 * yon : a0);
  }; birakmayiDinle(s.el, kalk);
  /** Bitince dokunulan arkadaş bir tur döner. */
  async function yine(x: number, y: number): Promise<void> { const k = [...KATLAR, 'lokum' as const].map((a): [Kim | 'lokum', number] => [a, Math.hypot(x - yuzen[a].x, y - yuzen[a].y)]).sort((a, b) => a[1] - b[1])[0]; if (k[1] > 320) return; mesgul = true; yaz(); const q = yuzen[k[0]], a = q.aci; efekt('su-don', 1.2, .7); if (k[0] !== 'lokum') await kareler(s, 620, (t) => { q.aci = a + 360 * yumusak(t); }); else await kareler(s, 500, (t) => { q.k.el.style.rotate = `${8 * Math.sin(t * Math.PI * 4) * (1 - t)}deg`; }); q.aci = a; q.k.el.style.rotate = ''; efekt('gul1', 1.1, .6); mesgul = false; yaz(); }

  s.cagir = () => { if (!mesgul && !tutulan && !s.bitti && !dondu) s.sirayla((dumenVar ? [dumen.el] : KATLAR.map((k) => yuzen[k].k.el)).map((e) => e.querySelector('canvas') as unknown as HTMLElement)); };
  s.elYolu = () => { if (mesgul || tutulan || s.bitti || dondu) return null; const k = dumenVar ? 'dumen' : KATLAR.find((q) => !cevrilen.has(q)) ?? 'balik', [x, y] = merkez(k); return [[x + 150, y - 60], [x - 150, y - 60]]; };
  s.yerlesince = () => { for (const q of [...Object.values(yuzen).map((y) => y.k), ...Object.values(esya), sandik, dumen, tac]) q.ciz(); if (donme) sahneDon(donme); };
  sandik.poz('kapali'); dumen.poz('dur'); tac.poz('dur'); for (const e of ESYALAR) esya[e].poz('dur'); requestAnimationFrame(dongu); yaz();
  s.her(1500, () => { if (!mesgul && !tutulan && !s.bitti && dumenVar && !dondu && !konusuyor() && performance.now() - bosta > 9000) void tankDon(); if (!dipte && !mesgul && Math.random() < .5) efekt('blup', 1.2 + Math.random() * .4, .22); });
  return async () => { mesgul = false; yaz(); s.soru = 'te-basla'; s.cagir(); void s.elOnce(900, salla); await s.anlat('te-basla'); bosta = performance.now(); if (!s.dokundu) { s.cagir(); } };
}
export const kimTers: Tanim = { ad: 'Kim Ters Yüzüyor?', klasor: 'ters', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
