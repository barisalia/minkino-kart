import './sessiz.css';
import { efekt, konusuyor } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, Kisi, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Şşşt, Pamuk Uyuyor (3 yaş, Tatlı Adımlar): Kino gece kurabiyeye gider. Ayağına ne giyeceğini, yere ne serileceğini çocuk seçer; Kino'yu parmağıyla yürütür.
 * Ses parmağın hızıyla artar, durunca kesilir. Pamuk'un tepkisi dört türlüdür: horlar · sırtüstü döner · tek gözünü açar, Kino donar · lambaya zıplar.
 * Sabah aynı eşyalarla iş tersine döner: bu kez en gürültülü olan aranır. Yanlış seçim yoktur, her birinin kendi sonucu vardır.
 */
type Ayak = 'terlik' | 'palet' | 'cizme';
type Yer = 'hali' | 'yaprak';
type Esya = Ayak | Yer;
const X0 = 600, X1 = 1270, Y = 1412, OLC = 1.094, YATAK: [number, number] = [2060, 1262], LAMBA: [number, number] = [2250, 1130], ADIM = 95;
const RAF: Record<Ayak, [string, number, number]> = { terlik: ['kirk/terlik', 455, 200], palet: ['kirk/palet', 662, 215], cizme: ['cizme', 860, 175] };
const SES: Record<Ayak, [string, number]> = { terlik: ['adim-terlik', .5], palet: ['adim-palet', 1], cizme: ['adim-zil', 1] };

function kur(s: Sayfa): () => Promise<void> {
  let ayak: Ayak | null = null, yer: Yer | null = null, gece = true, mesgul = true, yuruduMu = false;
  let hedef = X0, hizSinir = 760, v = 0, yol = 0, sag = false, yuruyor = false, durgun = 0, g = 0, olay = false, uyanik = false, oldu = false;
  const alttan = (ad: string, x: number, alt: number, en: number, z: number): HTMLImageElement => { const r = s.resim(ad, s.sahne), [w, h] = s.olcu(ad), b = en * h / w; r.classList.add('aksam'); Object.assign(r.style, { left: x - en / 2 + 'px', top: alt - b + 'px', width: en + 'px', height: b + 'px', zIndex: String(z) }); return r; };

  // ── oda ──
  const karanlik = s.koy('fon-gece', 0, 0, 1, 5); karanlik.className = 'gece-ev';
  const gunduz = alttan('pencere-gunduz', 1230, 700, 428, 10), ay = alttan('pencere-gece', 1230, 700, 428, 11); gunduz.classList.remove('aksam'); ay.className = 'gok-ay'; alttan('cerceve', 1610, 590, 298, 10);
  alttan('makine/raf', 660, 690, 640, 10);
  const raf = {} as Record<Ayak, HTMLImageElement>; for (const a of Object.keys(RAF) as Ayak[]) raf[a] = alttan(RAF[a][0], RAF[a][1], 571, RAF[a][2], 12);
  const ruloGolge = golgeKoy(s, 960, 1194, 230, 1100, .2), sepetGolge = golgeKoy(s, 1210, 1194, 200, 1100, .2); golgeKoy(s, 1570, 1284, 400, 1100, .13); golgeKoy(s, 2060, 1298, 640, 1100, .14);
  const rulo = alttan('kilim/rulo', 960, 1200, 230, 1190), sepet = alttan('sepet', 1210, 1200, 215, 1190);
  // Kino yürürken serilmeyen eşya dolabın arkasına kayar, bacaklarının arkasında durmaz; durunca geri gelir.
  for (const [r, x] of [[rulo, 960], [ruloGolge, 960], [sepet, 1210], [sepetGolge, 1210]] as const) { r.classList.add('kenar'); r.style.setProperty('--kay', 1570 - x + 'px'); }
  const lamba = [alttan('lamba-kapali', LAMBA[0], 1190, 340, 1180), alttan('lamba-acik', LAMBA[0], 1190, 340, 1180)]; lamba[1].classList.remove('aksam'); 
  alttan('yatak', 2060, 1310, 640, 1300); alttan('dolap', 1570, 1290, 388, 1290); const kavanoz = alttan('hirsiz/kavanoz-dolu', 1668, 1000, 185, 1291);
  const serili = { hali: alttan('hali', 930, 1452, 800, 1000), yaprak: alttan('yaprak', 930, 1456, 800, 1000) }; for (const r of Object.values(serili)) { r.style.visibility = 'hidden'; r.style.transformOrigin = '50% 100%'; }
  const k = new Kisi(s, '', ['yalin', 'terlik-a', 'terlik-b', 'palet-a', 'palet-b', 'cizme-a', 'cizme-b', 'yer'], OLC).golgeli(330, -20, 10, .16); k.koy(X0, Y); k.el.classList.add('aksam');
  const p = new Kisi(s, 'pamuk', ['uyur', 'kulak', 'tekgoz', 'sirtustu', 'uyandi'], 1); p.koy(...YATAK, 1310); p.el.classList.add('aksam');
  const tepede = new Kisi(s, 'pamuk', ['lambada'], 1); tepede.koy(...LAMBA, 1350); tepede.koy(...YATAK, 1290); tepede.poz(''); tepede.el.classList.add('lambada');

  // İlk kez görünürken takılmasın diye görünmeyen duruşlar da hep çizilidir (sessiz.css); yanan lambanın çizimi de öyle bekler.
  lamba[1].style.opacity = '.005';

  const kenara = (a: boolean): void => { if (a) s.sahne.dataset.yolda = '1'; else delete s.sahne.dataset.yolda; };
  const hal = (m: boolean): void => { mesgul = m; s.sahne.dataset.sessiz = m ? 'mesgul' : 'hazir'; };
  const dun = (d: 'gece' | 'isik'): void => { s.sahne.dataset.dun = d; };
  const kino = (): HTMLImageElement => k.poz(ayak ? `${ayak}-b` : 'yalin'), belirt = (e: HTMLElement): Animation => e.animate([{ scale: '1.06 .93' }, { scale: '.97 1.04' }, { scale: '1' }], { duration: 280 });
  const yasi = (): HTMLImageElement => k.poz(k.simdi);
  /** Pamuk'un duruşu; değişince küçük bir kıpırtıyla değişir. */
  const pamuk = (d: string): void => { if (p.simdi === d) return; belirt(p.poz(d)); s.sahne.dataset.pamuk = d; };
  const isik = (a: boolean): void => { efekt('tik', a ? 1.15 : .8); lamba[0].style.opacity = a ? '0' : '1'; lamba[1].style.opacity = a ? '1' : '.005'; if (gece) dun(a ? 'isik' : 'gece'); };
  /** 0: ikisi de sessiz · 1: yalnız yer gürültülü · 2: yalnız ayak gürültülü · 3: ikisi de. */
  const tur = (): number => (ayak === 'terlik' ? 0 : 2) + (yer === 'yaprak' ? 1 : 0);

  async function sonraki(): Promise<void> {
    hal(false); if (tt.tutulan || s.bitti) return; s.cagir();
    if (!ayak) await s.anlat('ss-1', true); else if (!yer) await s.anlat('ss-2', true); else if (!yuruduMu) await s.anlat('ss-yuru', true);
  }
  /** Yolun ortasında eşya değişince Kino baştan başlar; her seçimin tepkisi bütün yolda duyulur. */
  const basa = async (): Promise<void> => { if (k.x > X0 + 40) { yerlesik(); await kos(X0); } g = 0; };
  async function giy(a: Ayak): Promise<void> {
    if (ayak) { raf[ayak].style.visibility = ''; belir(raf[ayak]); } raf[a].style.visibility = 'hidden'; ayak = a; oldu = false; hal(true); belirt(kino()); efekt(SES[a][0]); s.sonra(230, () => efekt(SES[a][0], 1.08)); await Promise.all([s.anlat('ss-' + a), basa()]); await sonraki();
  }
  async function ser(a: Yer): Promise<void> {
    if (yer === a) { efekt('birak'); salla(serili[a], 1, 300); s.cagir(); return; }
    const eski = yer; yer = a; oldu = false; hal(true); if (eski) serili[eski].style.visibility = 'hidden'; rulo.style.visibility = ruloGolge.style.visibility = a === 'hali' ? 'hidden' : ''; if (eski === 'hali') belir(rulo);
    const r = serili[a]; r.style.visibility = ''; efekt(a === 'hali' ? 'kayma' : 'adim-yaprak'); if (a === 'yaprak') s.sonra(170, () => efekt('adim-yaprak', 1.15));
    r.style.transformOrigin = '0 100%'; await s.biter(r.animate([{ transform: 'scaleX(.02)' }, { transform: 'scaleX(1.03)', offset: .8 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })); r.style.transformOrigin = '50% 100%'; await basa(); await sonraki();
  }

  // ── yürüyüş ve gürültü ──
  function adim(): void {
    if (!ayak || !yer) return; sag = !sag; const kuv = .35 + .65 * Math.min(1, v / 600), [ad, y] = SES[ayak];
    k.poz(`${ayak}-${sag ? 'a' : 'b'}`).animate([{ transform: 'translateY(-16px) rotate(1.2deg)' }, { transform: 'none' }], { duration: 150, easing: 'ease-in' });
    efekt(ad, sag ? 1 : 1.07, y * kuv * (yer === 'hali' ? .6 : .8)); if (yer === 'yaprak') { efekt('adim-yaprak', sag ? 1 : 1.12, kuv); serili.yaprak.animate([{ transform: 'none' }, { transform: 'scale(1.006,1.09)' }, { transform: 'none' }], { duration: 170 }); }
  }
  const dur = (): void => { hedef = k.x; v = 0; yuruyor = false; k.el.style.translate = ''; };
  function kare(dt: number): void {
    if (mesgul) { v = 0; yuruyor = false; } else if (ayak && yer && hedef > k.x + .5) {
      const d = Math.min(hedef - k.x, hizSinir * dt); k.x += d; k.el.style.translate = `${k.x - basX}px 0`; yol += d; v += (d / dt - v) * Math.min(1, dt * 9); yuruyor = true; durgun = 0; yuruduMu = true; kenara(true);
      if (yol >= ADIM) { yol -= ADIM; adim(); } if (k.x >= X1 - 1) { yerlesik(); void vardi(); return; }
    } else { v += (0 - v) * Math.min(1, dt * 9); durgun += dt; if (yuruyor && durgun > .13) { yuruyor = false; yol = ADIM * .6; kino(); } } // parmak iki kare arasında beklerse yürüyüş kesilmez
    if (!yuruyor && s.sahne.dataset.yolda && (k.x < X0 + 60 || (durgun > .9 && !mesgul))) kenara(false);
    const t = tur(), kat = [.35, .95, .95, 1.15][t], ust = [.3, .8, .8, 1.05][t], art = v / 420 * 1.5 * kat;
    g = Math.max(0, g > ust ? g - .6 * dt : Math.min(ust, g + (art - .6) * dt)); if (olay || uyanik) return;
    if (p.simdi === 'uyur' && g > .24) pamuk('kulak'); else if (p.simdi === 'kulak' && g < .12) pamuk('uyur');
    if (mesgul || oldu) return; if (t === 3 && g >= 1) { yerlesik(); void zipla(); } else if (t === 1 && g >= .72) void ruya(); else if (t === 2 && g >= .72) { yerlesik(); void don(); }
  }
  let basX = X0;
  /** Kayan yeri asıl yerine yazar. */
  const yerlesik = (): void => { const x = k.x; k.koy(x, Y); basX = x; dur(); };
  const kos = async (x: number): Promise<void> => { efekt('kos', 1.15); for (let i = 1; i <= 4; i++) { k.poz(ayak ? `${ayak}-${i % 2 ? 'a' : 'b'}` : 'yalin'); await k.git([k.x + (x - k.x) / (5 - i), Y], 130, Y - 60); } k.sira(Y); kino(); basX = k.x; dur(); };

  async function ruya(): Promise<void> { olay = oldu = true; pamuk('sirtustu'); efekt('boing', 1.3); s.sonra(300, () => efekt('mirilti')); if (gece) void s.anlat('ss-ruya'); await s.bekle(gece ? 4200 : 2200); if (!uyanik) { pamuk('uyur'); olay = false; g = 0; } }
  async function don(): Promise<void> {
    olay = oldu = true; if (!gece) { pamuk('tekgoz'); efekt('miyav', 1.2); await s.bekle(1300); pamuk('uyur'); efekt('mirilti'); olay = false; g = 0; return; }
    hal(true); pamuk('tekgoz'); efekt('miyav', 1.2); k.poz(`${ayak}-a`); k.el.querySelectorAll('img').forEach((r) => { r.style.animationPlayState = 'paused'; }); const soz = s.anlat('ss-don'); await s.bekle(500); void s.biter(yasi().animate([{ rotate: '0deg' }, { rotate: '2.5deg' }, { rotate: '-2.5deg' }, { rotate: '2deg' }, { rotate: '0deg' }], { duration: 1300 })); await soz; await s.bekle(250);
    pamuk('uyur'); efekt('mirilti'); k.el.querySelectorAll('img').forEach((r) => { r.style.animationPlayState = ''; }); kino(); g = 0; olay = false; hal(false); s.cagir(); await s.anlat('ss-oh');
  }
  /** İkisi de gürültülü: Pamuk tüylerini kabartıp lambaya sarılır. */
  async function zipla(): Promise<void> {
    olay = oldu = uyanik = true; hal(true); p.gizle(); tepede.koy(YATAK[0], YATAK[1], 1350); tepede.poz('lambada'); s.sahne.dataset.pamuk = 'lambada'; efekt('miyav', 1.35); efekt('boing'); await tepede.git(LAMBA, 420, 760, .8); isik(true); salla(lamba[1], 2, 500);
    if (gece) { void kos(X0); await s.anlat('ss-lamba'); await s.bekle(500); } else { yasi(); await s.bekle(1100); efekt('gul2'); await s.bekle(700); }
    efekt('kayma'); await tepede.git([LAMBA[0], LAMBA[1] + 90], 380); tepede.poz(''); p.koy(...YATAK, 1310); g = 0; uyanik = false; isik(false);
    if (!gece) { pamuk('uyandi'); efekt('pof'); await son(); return; }
    pamuk('uyur'); efekt('mirilti'); olay = oldu = false; hal(false); s.cagir(); await s.anlat('ss-ogren', true);
  }
  /** Dolabın arkasına zıplar, kavanozdan kurabiye alır. */
  async function dolaba(): Promise<void> { s.sonra(230, () => k.sira(1285)); await k.git([1440, 1262], 460, 1010); k.yere('yer', false); }
  async function vardi(): Promise<void> {
    hal(true); s.sirayla([]); if (!gece) { await s.bekle(250); while (olay) await s.bekle(100); void kos(X0); await s.anlat('ss-gurultu', true); oldu = false; hal(false); s.cagir(); return; }
    await dolaba(); salla(kavanoz, 5, 360); efekt('ham'); s.sonra(520, () => efekt('ham', 1.1)); await s.anlat('ss-ham'); while (olay) await s.bekle(100);
    // Sabah: perde aynı, gök değişir.
    gece = false; s.sahne.dataset.kalkti = '1'; dun('isik'); efekt('horoz'); pamuk('uyur'); await s.bekle(700); s.sonra(200, () => k.sira(Y)); await k.git([X1, Y], 420, 1040); k.yere(ayak ? `${ayak}-b` : 'yalin'); await kos(X0); g = 0; oldu = false; hal(false); s.cagir(); await s.anlat('ss-sabah', true);
  }
  async function son(): Promise<void> {
    s.bitti = true; s.sirayla([]); const soz = s.anlat('ss-gunaydin'); await k.zipla(120); await kos(X1); await dolaba(); salla(kavanoz, 5, 360); efekt('ham'); await soz; efekt('yasasin'); p.poz('uyandi').animate([{ transform: 'none' }, { transform: 'scale(1.03,.95)' }, { transform: 'translateY(-50px)' }, { transform: 'none' }], { duration: 520 });
    const b = s.anlat('ss-bitti'); await s.bekle(900); s.tamamla(); await b;
  }

  s.cagir = () => {
    if (s.bitti || mesgul || tt.tutulan || yuruyor) return; const r = (Object.keys(raf) as Ayak[]).filter((a) => a !== ayak).map((a) => raf[a]);
    s.sirayla(!ayak ? r : !yer ? [rulo, sepet] : [yasi(), ...(k.x < X0 + 60 && (yuruduMu || !gece) ? r : [])]);
  };
  // Kino'yu parmak yürütür: parmağı izler, hızı parmağın hızıdır. Yalnız dokunulursa iki adım atar.
  let parmak: { id: number; pay: number; x: number; gitti: boolean } | null = null;
  const nokta = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || s.bitti || mesgul || tt.tutulan || parmak || !s.pencere.contains(e.target as Node)) return; const [x, y] = nokta(e); if (Math.abs(x - k.x) > 235 || y < 730 || y > 1500) return;
    e.stopImmediatePropagation(); s.el.querySelector('.el')?.remove();
    if (!ayak || !yer) { salla(yasi(), 4, 380); efekt('boing', 1.2); void (ayak ? s.anlat('ss-2', true) : s.anlat('ss-usudu')); s.cagir(); return; }
    if (!parmakYakala(e)) return; parmak = { id: e.pointerId, pay: k.x - x, x, gitti: false }; hizSinir = 760;
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== parmak?.id) return; const x = nokta(e)[0]; if (Math.abs(x - parmak.x) > 24) parmak.gitti = true; if (parmak.gitti && !mesgul) hedef = Math.max(k.x, Math.min(X1, x + parmak.pay)); });
  const kalkti = (e: PointerEvent): void => { if (e.pointerId !== parmak?.id) return; if (!parmak.gitti && !mesgul) { hizSinir = 420; hedef = Math.min(X1, k.x + ADIM * 2); } parmak = null; s.sonIs = performance.now(); };
  birakmayiDinle(s.el, kalkti);

  const kendinde = (x: number, y: number): boolean => Math.abs(x - k.x) < 280 && y > 640, yerde = (x: number, y: number): boolean => y > 1130 && x > 420 && x < 1760;
  let isikli: HTMLElement | null = null; const parlat = (e: HTMLElement | null): void => { if (e === isikli) return; isikli?.classList.remove('parlak'); isikli = e; e?.classList.add('parlak'); };
  const ayakMi = (a: string): a is Ayak => a in RAF;
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (mesgul || yuruyor) return null; for (const a of Object.keys(RAF) as Ayak[]) if (a !== ayak && Math.abs(x - RAF[a][1]) < 104 && y > 350 && y < 700) return a;
      if (tt.tutulan && ayakMi(tt.tutulan) && kendinde(x, y)) return null; if (y > 900 && y < 1290 && !s.sahne.dataset.yolda) { if (Math.abs(x - 960) < 130 && yer !== 'hali') return 'hali'; if (Math.abs(x - 1210) < 122) return 'yaprak'; } return null;
    },
    cizim: (a) => { const e = a as Esya; return ayakMi(e) ? { ad: RAF[e][0], en: RAF[e][2] * 1.15 * s.oran, kaynak: raf[e] } : e === 'hali' ? { ad: 'kilim/rulo', en: 250 * s.oran, kaynak: rulo } : { ad: 'sepet', en: 230 * s.oran, kaynak: sepet }; },
    tut: (a) => { if (ayakMi(a)) s.sirayla([yasi()]); },
    ust: (a, x, y) => parlat(a && ayakMi(a) && kendinde(x, y) ? yasi() : null),
    birak: (a, x, y, u: Ucan) => { if (!(ayakMi(a) ? kendinde(x, y) : yerde(x, y))) { void u.don().then(() => s.cagir()); return; } if (ayakMi(a)) { u.kaldir(); void giy(a); } else { const e = a as Yer; void ser(e); u.kaldir(); } },
    bos: (_, x, y) => { if (mesgul) return; if (x > 1740 && y > 850 && y < 1330) { g = Math.min(.5, g + .4); if (p.simdi === 'uyur') pamuk('kulak'); efekt('mirilti', 1.15); } else if (Math.abs(x - 1650) < 150 && y > 680 && y < 1010) { salla(kavanoz, 4); efekt('boing', 1.4); } },
  });

  kino(); p.poz('uyur'); s.sahne.dataset.pamuk = 'uyur'; dun('gece'); hal(true);
  s.her(4300, () => { if (s.basladi && !s.bitti && !uyanik && !konusuyor()) efekt('mirilti', 1, .55); });
  s.elYolu = () => (mesgul || yuruyor || parmak ? null : !ayak ? [[RAF.palet[1], 480], [X0, 1100]] : !yer ? [[960, 1120], [930, 1400]] : [[k.x, 1100], [Math.min(X1, k.x + 520), 1100]]);
  let once = 0; const don_ = (n: number): void => { if (!s.yasiyor) return; if (once) kare(Math.min(.05, Math.max(.001, (n - once) / 1000))); once = n; requestAnimationFrame(don_); }; requestAnimationFrame(don_);
  return async () => {
    hal(false); await s.giris('ss-basla', 'ss-1');
  };
}
export const sessiz: Tanim = { ad: 'Şşşt, Pamuk Uyuyor', klasor: 'sessiz', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .45, bitisUst: true, tekrarAlt: true, kur };
