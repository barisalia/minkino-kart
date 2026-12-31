import './once.css';
import './tuval-kisi.css';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Önce Sonra (3 yaş, Minik Ustalar): Mila'nın kuru kumdan kalesi dökülür, bayrağı yerde kalır. Çocuk kum, su ve kale kalıbını istediği sırayla ortaya götürür; altı sıranın altı ayrı sonucu vardır.
 * Bayrak ayakta duran kaleye dikilir; üç denemede kale çıkmadıysa Mila onu ortada ne varsa ona diker. Oyun bittikten sonra da tırmıkla yeniden denenir, kale çıkınca bayrak oraya geçer.
 * Neden ekranda görünür: kuru kum açık sarıdır ve akar, ıslanınca koyulaşır ve tutar, suya düşen kum çamur olur, kuru kum kaygan kalıba tutunmaz ama ıslak kalıba yapışır.
 * Yanlış, soru, sayı yoktur. Kale çıkınca aynı üç iş küçük, sözsüz bir geri bakışta sırasıyla gösterilir. Tırmık her şeyi düzler, yeni sıra denenir.
 */
type Alet = 'kum' | 'su' | 'kalip';
const ALETLER: Alet[] = ['kum', 'su', 'kalip'], HARF: Record<Alet, string> = { kum: 'K', su: 'S', kalip: 'B' };
const ORTA = 1360, TABAN = 1110, RAF = 1415, O = .7;
/** Aletin havuzun ön kenarındaki yeri ve oradaki boyu. */
const YUVA: Record<Alet | 'tirmik', [x: number, olc: number]> = { kum: [850, .62], su: [1370, .68], kalip: [1890, .34], tirmik: [1360, .66] };
/** Alet çalışırken durduğu yer: alt ortasının ortaya göre yeri, boyu. */
const IS: Record<Alet | 'tirmik', [dx: number, y: number, olc: number]> = { kum: [150, 560, .8], su: [250, 520, .85], kalip: [0, TABAN - 330, O], tirmik: [0, TABAN - 60, .85] };
/** Kurbağanın oturduğu yer (çizimden): yüzen kalıbın orta kulesi, kum adacığının düzü. */
const KAYIK: Nokta = [ORTA + 95, TABAN - 370], ADA: Nokta = [ORTA + 14, TABAN - 164];
/** Bayrak: direğinin dibi, eğimi ve kalenin önünde mi arkasında mı durduğu. Kulede direk mazgal boşluğunun arkasına girer, dibi görünmez. */
type Dik = [x: number, y: number, aci: number, z: number];
const ARKA = 994, ONDE = 1018, KENAR: Dik = [868, 1128, -7, ARKA], KULE: Dik = [ORTA + 51, 632, 0, ARKA];
/** Kuru kale 10 çizimde dökülür (saniyede 12); bayrak her çizimde mazgalın o anki yerine iner. İlk yarıda direk kulenin arkasında, sonra kumun önünde. */
const INIS: Dik[] = [[ORTA + 51, 632, 0, ARKA], [ORTA + 51, 641, 1, ARKA], [ORTA + 51, 655, 3, ARKA], [ORTA + 51, 703, 5, ARKA], [ORTA + 48, 800, 9, ARKA], [ORTA + 25, 880, 14, ARKA], [ORTA + 45, 950, 21, ONDE], [ORTA + 70, 985, 28, ONDE], [ORTA + 96, 1003, 34, ONDE], [ORTA + 120, 1020, 40, ONDE]];
const KARE = 1000 / 12;
/** Kale çıkmayan sıralarda bayrağın dikildiği yer: Zıpzıp'ın kum saçı, çamur, adacık, pembe kalıp, dondurma. */
const BASKA: Record<string, Dik> = { KBS: [ORTA + 6, 800, 6, ONDE], SKB: [ORTA + 60, 1040, 10, ONDE], SBK: [ORTA + 120, 985, 5, ONDE], BKS: KULE, BSK: [ORTA + 10, 440, 4, ONDE] };
const yumusak = (t: number): number => t * t * (3 - 2 * t), geriden = (t: number): number => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
/** Astra'nın hareket kareleri: `once`0, `once`1 … */
const dizi = (once: string, n: number): string[] => Array.from({ length: n }, (_, i) => once + i), PELTE = dizi('pelte-sal', 8), SILK = dizi('silk', 10), KUM = dizi('duser', 8), SU = dizi('damla', 8);
const kim = (ad: string, l: string): Record<string, string> => Object.fromEntries(l.split(' ').map((d) => [d, ad + '-' + d]));

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ardindan, simdi } = sozSirasi(s);
  const [ow, oh] = s.olcu('on'); s.koy('on', (2720 - ow) / 2, 1190, 1, 1200).style.height = oh + 'px';
  const mila = new TuvalKisi(s, kim('mila', 'bekler sasar sevinir kulah'), 'bekler', .6).koy(610, 1125, 1125), bulut = new TuvalKisi(s, kim('bulut', 'bekler kahkaha tadar boo sasar0 sasar1 sasar2 sasar3 sasar4 sasar5 sasar6 sasar7'), 'sasar0', .6).koy(2120, 1125, 1125);
  /** Gökteki iki bulut; geri bakış şeridine yer açmak için gizlenirler. */
  const gok = [[890, 263], [1660, 243]].map(([x, y]) => { const [w, h] = s.olcu('gok-bulut'); return s.koy('gok-bulut', x - w / 2, y - h / 2, 1, 10); });
  // ── ortadaki iş: kum, su, çamur, kale hep aynı tuvalde; ıslaklık ve kuleler üstüne gelir ──
  const orta = new TuvalKisi(s, { ...Object.fromEntries(['kum-0', 'kum-1', 'kum-2', 'kum-islak', ...INIS.map((_, i) => 'dagilir-' + i), 'golcuk', 'camur-0', 'camur-1', 'camur-2', 'kale', 'pelte', ...PELTE, 'pelte-devrik', 'pelte-yassi', 'ada-0', 'ada-1', 'ortulu-0', 'ortulu-1', 'kalip'].map((a) => [a, a])) }, 'dagilir-0', O).koy(ORTA, TABAN, 1000);
  const ust = new TuvalKisi(s, { islak: 'kum-islak', kulah: 'kulah', serit: 'serit' }, 'islak', O).koy(ORTA, TABAN, 1010), akis = new TuvalKisi(s, Object.fromEntries([...KUM, ...SU].map((a) => [a, a])), KUM[0], O).koy(ORTA, TABAN, 1020);
  const kuyu = document.createElement('div'); kuyu.className = 'once-kuyu'; Object.assign(kuyu.style, { left: ORTA + 'px', top: TABAN + 'px', zIndex: '995' }); s.sahne.append(kuyu); const zipzip = new TuvalKisi(s, kim('zipzip', 'saskin islak ' + SILK.join(' ')), 'saskin', .62).koy(0, 0); kuyu.append(zipzip.el);
  const ek = (ad: string, olc: number, z: number): HTMLImageElement => { const r = s.resim(ad, s.sahne), [w, h] = s.olcu(ad); r.className = 'once-ek'; Object.assign(r.style, { left: -w * olc / 2 + 'px', top: -h * olc + 'px', width: w * olc + 'px', height: h * olc + 'px', zIndex: String(z), opacity: '.0015', transformOrigin: '50% 100%' }); return r; };
  const kurbaga = ek('kurbaga/kurbaga', .34, 1015), ucar = ek('kurbaga/kurbaga-zipla', .34, 1015), bayrak = ek('kayak/bayrak-kirmizi', .92, ARKA), kapida = ek('salyangoz-kapi', .42, 1016);
  const goster = (r: HTMLElement, x: number, y: number, olc = 1, aci = 0, ayna = 1): void => { r.style.opacity = '1'; r.style.transform = `translate(${x}px,${y}px) rotate(${aci}deg) scale(${olc * ayna},${olc})`; }, sakla = (...l: HTMLElement[]): void => { for (const r of l) r.style.opacity = '.0015'; };
  // Bayrağın tutma yeri direğinin dibidir: soldan yüzde 5.
  { const bw = parseFloat(bayrak.style.width); bayrak.style.left = -.05 * bw + 'px'; bayrak.style.transformOrigin = '5% 100%'; }
  let direk: Dik = INIS[0], bayrakta = 'kuru';
  const dikili = (q: Dik): void => { direk = q; bayrak.style.zIndex = String(q[3]); goster(bayrak, q[0], q[1], 1, q[2]); };
  /** Bayrak yeni yerine gider; tepe: yolun ortasında ne kadar yükselir. Kaleye yukarıdan iner, direği arkasına girer. */
  const bayrakGit = async (q: Dik, ms: number, tepe = 0): Promise<void> => { const [x, y, a] = direk; await kareler(s, ms, (t) => { const u = yumusak(t); dikili([x + (q[0] - x) * u, y + (q[1] - y) * u - tepe * 4 * t * (1 - t), a + (q[2] - a) * u + (tepe ? 12 * Math.sin(t * Math.PI * 2) : 0), t < .55 ? Math.max(direk[3], q[3]) : q[3]]); }); dikili(q); };
  /** Dikilince titrer. */
  const titre = (ms = 420): Promise<void> => { const q = direk; return kareler(s, ms, (t) => goster(bayrak, q[0], q[1], 1, q[2] + 9 * Math.sin(t * Math.PI * 5) * (1 - t))); };
  /** Hareket kareleri sırayla, saniyede 12 çizim; `is` her yeni karede çalışır. */
  const oynat = (k: TuvalKisi, l: string[], is: (i: number) => void = () => {}): Promise<void> => { let n = -1; return kareler(s, l.length * KARE, (t) => { const i = Math.min(l.length - 1, Math.floor(t * l.length)); if (i !== n) { n = i; k.poz(l[i]); is(i); } }); };
  /** Çöküp yaylanır. */
  const yay = (k: TuvalKisi, ms = 320, guc = .1): Promise<void> => kareler(s, ms, (t) => { const a = Math.exp(-t * 3.5) * Math.cos(t * 12) * (1 - t); k.bas(guc * a, -guc * a); }).then(() => k.duz());
  const poz = (k: TuvalKisi, d: string, guc = .05): void => { if (k.simdi !== d) { k.poz(d); void yay(k, 300, guc); } };
  const zipla = async (k: TuvalKisi, d: string, n = 2): Promise<void> => { k.poz(d); for (let i = 0; i < n; i++) { await kareler(s, 330, (t) => { const y = 4 * t * (1 - t); k.bas(-.02 * y, .03 * y, 0, -70 * y); }); } await yay(k, 220, .05); };

  /** Kale sapasağlamdan yığına dökülür; bayrak üstündeyse onunla iner. */
  const dagit = async (bayrakla = false): Promise<void> => {
    const son = INIS.length - 1; let k = 0; await kareler(s, son * KARE, (t) => {
      const v = Math.min(son, t * son + .001), i = Math.floor(v); if (i > k) { k = i; orta.poz('dagilir-' + i); }
      if (bayrakla) { const j = Math.min(son, i + 1), u = v - i, a = INIS[i], b = INIS[j]; dikili([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3]]); }
    }); orta.poz('dagilir-' + son); if (bayrakla) dikili(INIS[son]);
  };
  /** Bulut'un ağzı açılır, elleri yanaklarına gider; son çizimde kalır. */
  const bulutSasar = (): Promise<void> => oynat(bulut, dizi('sasar', 8));

  // ── aletler ──
  /** Aletlerin dibi. Geniş telefonda ekranın altına yaklaşır: parlayan alet yüzde on büyür, hattı da taşar; ikisi de ekranda kalsın diye raf yukarı çıkar. */
  const rafi = (): number => Math.min(RAF, Math.round(s.gor.y1) - 40); let raf = RAF;
  /** Oyun bitince sağ alttaki sayfa kıvrımı kalıbı örtmesin diye üç alet biraz sola gelir. */
  const yuvaX = (a: Alet | 'tirmik'): number => YUVA[a][0] - (s.bitti && a !== 'tirmik' ? 130 : 0);
  interface Esya { kap: HTMLElement; hal: HTMLImageElement[]; x: number; y: number; olc: number }
  const esya = Object.fromEntries((['kum', 'su', 'kalip', 'tirmik'] as const).map((a) => {
    const kap = document.createElement('div'); kap.className = 'once-alet'; s.sahne.append(kap); const adlar = a === 'kum' ? ['kurek-0', 'kurek-1'] : a === 'su' ? ['sulama'] : a === 'kalip' ? ['kalip'] : ['tirmik'];
    const hal = adlar.map((ad, i) => { const r = s.resim(ad, kap), [w, h] = s.olcu(ad); Object.assign(r.style, { width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px', opacity: i ? '.0015' : '1' }); return r; }); return [a, { kap, hal, x: yuvaX(a), y: raf, olc: YUVA[a][1] }];
  })) as unknown as Record<Alet | 'tirmik', Esya>;
  const tasi = (a: Alet | 'tirmik', x: number, y: number, olc = esya[a].olc, aci = 0): void => { const q = esya[a]; Object.assign(q, { x, y, olc }); q.kap.style.transform = `translate(${x}px,${y}px) scale(${olc}) rotate(${aci}deg)`; };
  const one = (a: Alet | 'tirmik', z = 1300): void => { esya[a].kap.style.zIndex = String(z); }, gor = (a: Alet | 'tirmik', v: boolean): void => { esya[a].kap.style.visibility = v ? 'visible' : 'hidden'; };
  const git = async (a: Alet | 'tirmik', x: number, y: number, olc: number, ms: number, aci0 = 0, aci1 = 0, tepe = 0): Promise<void> => { const q = esya[a], x0 = q.x, y0 = q.y, o0 = q.olc; await kareler(s, ms, (t) => { const u = yumusak(t); tasi(a, x0 + (x - x0) * u, y0 + (y - y0) * u - tepe * 4 * t * (1 - t), o0 + (olc - o0) * u, aci0 + (aci1 - aci0) * u); }); };
  const yuvaya = async (a: Alet, aci = 0, ms = 380): Promise<void> => { await git(a, yuvaX(a), raf, YUVA[a][1], ms, aci, 0, 40); one(a); efekt('birak', 1.1, .6); };
  const kurek = (dolu: boolean): void => { esya.kum.hal[0].style.opacity = dolu ? '1' : '.0015'; esya.kum.hal[1].style.opacity = dolu ? '.0015' : '1'; };

  // ── durum ──
  let sira = '', mesgul = true, sonuc = false, yigin = true, deneme = 0, bosta = 0, tirmikDedi = false; const denenen = new Set<string>();
  const kalan = (): Alet[] => ALETLER.filter((a) => !sira.includes(HARF[a]));
  const yaz = (): void => { Object.assign(s.sahne.dataset, { once: s.bitti ? 'bitti' : sonuc ? 'sonuc' : 'sec', sira, mesgul: mesgul ? '1' : '0', deneme: String(deneme), denenen: [...denenen].join('+'), bayrak: bayrakta }); };

  /** Kum ya da su akarken: akan kareler döner, `is` ilerlemeyi (0-1) alır. */
  async function akit(l: string[], ms: number, ust0: number, is: (t: number) => void): Promise<void> { akis.koy(ORTA, ust0, 1020); let n = -1; await kareler(s, ms, (t) => { const i = Math.floor(t * ms / KARE) % l.length; if (i !== n) { n = i; akis.poz(l[i]); } is(t); }); akis.poz(''); }
  async function kumDok(once: string): Promise<void> {
    await git('kum', ORTA + IS.kum[0], IS.kum[1], IS.kum[2], 260); await git('kum', ORTA + IS.kum[0] - 20, IS.kum[1] - 20, IS.kum[2], 220, 0, -38); kurek(false); efekt('kum-dok', 1, .9); let k = 0; const adim = (n: number, is: () => void): void => { if (n > k) { k = n; is(); } };
    const dip = once === 'B' || once === 'BS' ? TABAN - 330 : TABAN - 20;
    await akit(KUM, 1150, dip, (t) => {
      if (once === '') { if (t > .12) adim(1, () => { orta.poz('kum-0'); void yay(orta, 220, .08); }); if (t > .45) adim(2, () => { orta.poz('kum-1'); void yay(orta, 220, .06); }); if (t > .78) adim(3, () => { orta.poz('kum-2'); void yay(orta, 260, .05); }); }
      else if (once === 'S') { if (t > .15) adim(1, () => { orta.poz('camur-0'); efekt('su', .8, .5); void yay(orta, 220, .08); }); if (t > .5) adim(2, () => { orta.poz('camur-1'); efekt('vicik', 1.1, .7); void yay(orta, 220, .08); }); if (t > .85) adim(3, () => { orta.poz('camur-2'); efekt('vicik', .9, .8); void yay(orta, 300, .08); }); }
      else if (once === 'B') { if (t > .45) adim(1, () => { orta.poz('ortulu-0'); void yay(orta, 260, .06); }); }
      else if (once === 'BS') { if (t > .4) adim(1, () => { ust.poz('kulah'); void yay(ust, 380, .12); efekt('yapis', .8, .8); }); }
      else if (t > .5) adim(1, () => { orta.poz('ada-1'); efekt('su', .6, .9); s.sars([[0, 10], [-4, -6]], 220); void yay(orta, 420, .12); goster(kurbaga, ...ADA); });
    }); void yuvaya('kum', -38);
    if (once === 'S') await kareler(s, 500, (t) => { const a = Math.sin(t * Math.PI * 4) * (1 - t); orta.bas(.02 * a, -.04 * a); }); orta.duz();
  }
  async function suDok(once: string): Promise<void> {
    await git('su', ORTA + IS.su[0], IS.su[1], IS.su[2], 260); await git('su', ORTA + IS.su[0], IS.su[1], IS.su[2], 200, 0, -26); efekt('musluk', 1.2, .8); if (once === 'K') { ust.poz('islak'); ust.el.style.clipPath = ''; } if (once === 'B') ust.poz('serit'); if (once === '') orta.poz('golcuk'); let k = 0; const [, ih] = s.olcu(once === 'B' ? 'serit' : 'kum-islak');
    const ac = (t: number): void => { ust.el.style.clipPath = `polygon(-900px -1200px,900px -1200px,900px ${-ih * O * (1 - t)}px,-900px ${-ih * O * (1 - t)}px)`; }; if (once === 'K' || once === 'B') ac(0);
    await akit(SU, 1250, once === '' ? TABAN - 30 : TABAN - 300, (t) => {
      const u = Math.min(1, t * 1.15); if (once === 'K' || once === 'B') ac(u); else if (once === '') { const g = .25 + .75 * yumusak(u); orta.bas(g - 1, g - 1); }
      else if (once === 'KB') { if (t > .3 && !k) { k = 1; zipzip.poz('islak'); efekt('su', 1.1, .8); void yay(zipzip, 420, .12); } } else if (once === 'BK') { if (t > .35 && k < 1) { k = 1; orta.poz('ortulu-1'); efekt('kum-akar', 1.2, .7); void yay(orta, 260, .04); } if (t > .8 && k < 2) { k = 2; orta.poz('kalip'); efekt('tik', 1.3, .6); void yay(orta, 300, .06); } }
    }); ust.el.style.clipPath = ''; if (once === '') orta.duz(); if (once === 'K') { orta.poz('kum-islak'); ust.poz(''); } void yuvaya('su', -26);
  }
  async function kalipKoy(once: string): Promise<void> {
    await git('kalip', ORTA, once === '' || once === 'S' ? TABAN - 330 : TABAN - 420, O, 320); one('kalip', 1012); await kareler(s, 190, (t) => tasi('kalip', ORTA, (once === '' || once === 'S' ? TABAN - 330 : TABAN - 420) + (once === '' || once === 'S' ? 330 : 420) * t * t)); s.sars([[0, 12], [-4, -7]], 220);
    if (once === '') { efekt('kalip-bas', 1, 1); orta.poz('kalip'); gor('kalip', false); await yay(orta, 380, .08); return; }
    if (once === 'S') {
      efekt('su', .8, 1); orta.poz('ada-0'); gor('kalip', false); void yay(orta, 500, .1); await s.bekle(380); void de('on-yuzer'); efekt('kurbaga', 1, .8);
      await kareler(s, 520, (t) => goster(ucar, KAYIK[0] + 560 * (1 - t), TABAN + (KAYIK[1] - TABAN) * t - 900 * t * (1 - t))); sakla(ucar); goster(kurbaga, ...KAYIK); efekt('hop', 1.2, .6); await kareler(s, 900, (t) => { const a = Math.sin(t * Math.PI * 3) * (1 - t); orta.bas(0, 0, 3 * a, 10 * a); goster(kurbaga, KAYIK[0] - 20 * a, KAYIK[1] + 10 * a); }); orta.duz(); return;
    }
    // Doldurup bastırır, sonra kaldırır; kalkan kalıbın altından ne çıktığı kumun ıslaklığına bağlıdır.
    efekt('kalip-bas', .9, 1); orta.poz(once === 'K' ? 'dagilir-0' : once === 'KS' ? 'kale' : 'pelte'); await kareler(s, 420, (t) => { const a = Math.sin(t * Math.PI * 2); tasi('kalip', ORTA, TABAN + (a > 0 ? 8 * a : 0)); }); efekt(once === 'K' ? 'kum-akar' : 'kalip-kalk', 1, 1); one('kalip', 1300);
    const kalk = git('kalip', ORTA, TABAN - 760, O, 420).then(() => yuvaya('kalip', 0, 420));
    if (once === 'K') { await s.bekle(150); poz(mila, 'sasar'); void bulutSasar(); await dagit(); void de('on-dagildi'); await s.bekle(500); efekt('sok', 1.1); zipzip.koy(0, 0); zipzip.poz('saskin'); await kareler(s, 420, (t) => zipzip.bas(0, 0, 0, 440 * (1 - geriden(t)) - 55)); zipzip.koy(0, -55); zipzip.duz(); void de('on-zipzip'); poz(bulut, 'kahkaha'); await yay(zipzip, 300, .06); }
    else if (once === 'SK') { await oynat(orta, [...PELTE, ...PELTE], (i) => { if (i % 4 === 0) efekt('boing', .8 + .04 * i, .45); }); orta.poz('pelte'); }
    await kalk;
  }

  // ── altı sonuç ──
  async function geriBak(): Promise<void> {
    // Sözsüz: aynı üç iş, yapıldığı sırayla. Her adımda solda alet, sağında çıkan şey; adımlar eşit aralıklı, hiçbiri birbirine değmez.
    const l: [string, string, number, number][] = [['kurek-0', 'kum-2', .32, .22], ['sulama', 'kum-islak', .33, .22], ['kalip', 'kale', .19, .19]], hepsi: HTMLImageElement[] = [], Y = 358; await kareler(s, 220, (t) => { for (const b of gok) b.style.opacity = String(1 - t); });
    for (let i = 0; i < 3; i++) {
      const ayna = i < 2 ? -1 : 1, /* ağzı sonuca baksın */ [alet, hal, o, h0] = l[i], x = ORTA + (i - 1) * 525, a = ek(alet, o, 1400), h = ek(hal, h0, 1390); hepsi.push(a, h); await Promise.all([a, h].map((r) => s.cozKisa(r))); efekt('hop', 1 + .15 * i, .5); await kareler(s, 240, (t) => goster(a, x - 112, Y, geriden(t), 0, ayna));
      await kareler(s, 420, (t) => { const v = Math.sin(t * Math.PI); goster(a, x - 112 + (i < 2 ? 0 : 10 * v), Y - 14 * v, 1, i < 2 ? 20 * v : 0, ayna); if (t > .45) goster(h, x + 112, Y, geriden((t - .45) / .55)); }); goster(h, x + 112, Y); await s.bekle(160);
    }
    await s.bekle(900); await kareler(s, 260, (t) => { for (const r of hepsi) r.style.opacity = String(1 - t); }); hepsi.forEach((r) => r.remove()); void kareler(s, 400, (t) => { for (const b of gok) b.style.opacity = String(t); });
  }
  async function bitti(): Promise<void> {
    if (sira === 'KSB') { void de('on-kale'); efekt('yasasin', 1, .7); void yay(orta, 420, .05); void zipla(mila, 'sevinir', 3); poz(bulut, 'kahkaha'); bayrakta = 'kale'; await bayrakGit(KULE, 700, 330); efekt('tik', 1.2, .6); void titre(); void yay(orta, 300, .03); await s.bekle(260); efekt('hop', 1.3, .5); await kareler(s, 380, (t) => goster(kapida, ORTA, TABAN - 6, geriden(t))); await s.bekle(700); if (!s.bitti) await geriBak(); /* sonra gökte düğmeler durur */ }
    else if (sira === 'KBS') { void de('on-sac'); await oynat(zipzip, SILK, (i) => { if (i % 4 === 0) efekt('kum-dok', 1.5, .4); }); zipzip.poz('islak'); await yay(zipzip, 320, .08); efekt('gul2'); void zipla(mila, 'sevinir'); await s.bekle(1000); }
    else if (sira === 'SKB') {
      void de('on-pasta'); const [x0, y0] = bulut.yer; for (const x of [x0 - 190, x0 - 380]) { const xa = bulut.x; await kareler(s, 280, (t) => bulut.koy(xa + (x - xa) * t, y0 - 280 * t * (1 - t))); efekt('hop', 1, .5); } await s.bekle(420); poz(bulut, 'tadar'); efekt('ham', 1.1); await s.bekle(760); void de('on-boo'); bulut.poz('boo'); poz(mila, 'sasar'); await kareler(s, 620, (t) => bulut.bas(0, 0, 3 * Math.sin(t * Math.PI * 8) * (1 - t)));
      bulut.duz(); orta.poz('pelte-devrik'); efekt('vicik', .8, 1); await yay(orta, 340, .08); orta.poz('pelte-yassi'); efekt('vicik', .6, 1); s.sars([[0, 10], [-4, -6]], 220); await yay(orta, 420, .1); void zipla(mila, 'sevinir'); poz(bulut, 'kahkaha'); efekt('gul1'); await s.bekle(700); const xa = bulut.x; await kareler(s, 420, (t) => bulut.koy(xa + (x0 - xa) * t, y0 - 360 * t * (1 - t)));
    } else if (sira === 'SBK') { void de('on-batti'); efekt('kurbaga', .9); poz(mila, 'sasar'); await kareler(s, 1100, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 3)); goster(kurbaga, ADA[0], ADA[1] - 60 * a); }); poz(bulut, 'kahkaha'); efekt('gul1'); await s.bekle(700); }
    else if (sira === 'BKS') { void de('on-temiz'); void zipla(mila, 'sevinir'); await s.bekle(350); efekt('tik', 1.3, .5); await kareler(s, 420, (t) => goster(kapida, ORTA, TABAN - 6, geriden(t))); poz(bulut, 'kahkaha'); await kareler(s, 900, (t) => goster(kapida, ORTA, TABAN - 6, 1 + .04 * Math.sin(t * Math.PI * 4), 4 * Math.sin(t * Math.PI * 2))); }
    else { void de('on-dondurma'); poz(mila, 'kulah', .08); await s.bekle(500); void zipla(bulut, 'kahkaha'); for (let i = 0; i < 2; i++) await yay(ust, 420, .06); await s.bekle(600); }
  }
  /** Yerdeki eski kum yığını düzlenir, bayrak Mila'nın yanına saplanır; bu sırada alet ortaya gelmektedir. */
  async function yiginiDuzle(): Promise<void> { yigin = false; bayrakta = 'kenar'; void bayrakGit(KENAR, 420, 120); await kareler(s, 230, (t) => orta.bas(.2 * t, -t * t)); orta.poz(''); orta.duz(); }
  /** Kale çıkmadı: Mila bayrağı ortada ne varsa ona diker. */
  async function neVarsaDik(): Promise<void> {
    const q = BASKA[sira]; if (!q || bayrakta === 'kale') return; bayrakta = sira; yaz(); void zipla(mila, 'sevinir', 2); efekt('hop', 1.2, .6); await bayrakGit(q, 700, 300); efekt(sira === 'SKB' ? 'vicik' : 'tik', 1.2, .7); void titre(520); void yay(sira === 'KBS' ? zipzip : orta, 380, .06); if (sira === 'BSK') void yay(ust, 380, .06); poz(bulut, 'kahkaha'); await s.bekle(520);
    if (sira === 'SKB') { await bayrakGit([q[0] + 6, q[1] + 26, 34, ONDE], 900); efekt('vicik', .8, .5); } // çamura yavaşça gömülür
  }
  async function yap(a: Alet): Promise<void> {
    mesgul = true; if (yigin) void yiginiDuzle(); s.sirayla([]); s.el.querySelector('.el')?.remove(); one(a, 1400); const once = sira; sira += HARF[a]; yaz(); if (mila.simdi !== 'bekler') mila.poz('bekler'); if (bulut.simdi !== 'bekler') bulut.poz('bekler'); const an = sira; void (simdi() ? ardindan(`on-${a}${sira.length}`, () => sira === an && !sonuc) : yeni(`on-${a}${sira.length}`)); // başlamış söz yarıda kesilmez
    await (a === 'kum' ? kumDok(once) : a === 'su' ? suDok(once) : kalipKoy(once)); if (once === 'B' && a === 'su') void de('on-selale');
    if (sira.length < 3) { mesgul = false; bosta = performance.now(); yaz(); s.cagir(); return; }
    await bitti(); deneme++; denenen.add(sira); sonuc = true; for (const q of ALETLER) gor(q, false); gor('tirmik', true); one('tirmik'); efekt('hop', 1.2, .6); await kareler(s, 320, (t) => tasi('tirmik', YUVA.tirmik[0], raf, YUVA.tirmik[1] * geriden(t))); mesgul = false; bosta = performance.now(); yaz();
    if (s.bitti) { mesgul = true; await neVarsaDik(); mesgul = false; bosta = performance.now(); yaz(); return; } if (deneme >= 3) { await son(); return; } if (!tirmikDedi) { tirmikDedi = true; void de('on-tirmik'); } s.soru = 'on-tirmik'; s.cagir();
  }
  const aletlerGel = async (): Promise<void> => { for (const a of ALETLER) { tasi(a, yuvaX(a), raf, 0); gor(a, true); one(a); efekt('hop', 1.3, .4); await kareler(s, 170, (t) => tasi(a, yuvaX(a), raf, YUVA[a][1] * geriden(t))); } };
  /** Açılış: sapasağlam kuru kale dökülür, bayrak onunla iner; Mila ile Bulut şaşırır, aletler çıkar. */
  async function dokul(): Promise<void> {
    await Promise.race([s.hazir(), s.bekle(1500)]); await s.bekle(850); if (!s.yasiyor) return; efekt('kum-akar', 1, 1); void de('on-dagildi'); s.sonra(170, () => { poz(mila, 'sasar'); void bulutSasar(); });
    await dagit(true); bayrakta = 'yigin'; yaz(); void titre(700); void yay(orta, 260, .04); await s.bekle(620); await aletlerGel();
  }
  /** Tırmık soldan sağa geçer, arkasında kum dümdüz kalır; aletler geri gelir. */
  async function duzle(): Promise<void> {
    mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); yaz(); one('tirmik', 1400); await git('tirmik', ORTA - 520, TABAN + 10, .85, 280, 0, -45); efekt('tirmik', 1, 1); const hz = zipzip.simdi !== '' && sira.startsWith('KB');
    if (hz) { void kareler(s, 380, (t) => zipzip.bas(0, 0, 0, 440 * t * t)).then(() => zipzip.poz('')); } sakla(kapida); if (bayrakta !== 'kenar') { bayrakta = 'kenar'; void bayrakGit(KENAR, 520, 160); } const kb = kurbaga.style.opacity === '1'; if (kb) { sakla(kurbaga); efekt('kurbaga', 1.1, .6); void kareler(s, 560, (t) => goster(ucar, ADA[0] + 1250 * t, ADA[1] + (TABAN - ADA[1]) * t - 1100 * t * (1 - t))).then(() => sakla(ucar)); }
    await kareler(s, 760, (t) => { const u = yumusak(t); tasi('tirmik', ORTA - 520 + 1040 * u, TABAN + 10 - 26 * Math.abs(Math.sin(t * Math.PI * 3)), .85, -45); orta.bas(.25 * u, -u); ust.bas(.25 * u, -u); }); orta.poz(''); ust.poz(''); orta.duz(); ust.duz(); if (!hz) zipzip.poz('');
    await kareler(s, 260, (t) => tasi('tirmik', esya.tirmik.x, TABAN + 10 + 500 * t * t, .85, -45)); gor('tirmik', false); sira = ''; sonuc = false; kurek(true); mila.poz('bekler'); bulut.poz('bekler');
    await aletlerGel(); mesgul = false; bosta = performance.now(); s.soru = 'on-basla'; yaz(); s.cagir();
  }
  async function son(): Promise<void> { if (s.bitti) return; mesgul = true; s.soru = ''; yaz(); if (bayrakta !== 'kale') await neVarsaDik(); void de('on-bitti'); efekt('yasasin', 1, .7); void zipla(bulut, 'kahkaha', 3); await zipla(mila, 'sevinir', 3); s.tamamla(); mesgul = false; yaz(); }

  // ── parmak ──
  let parmak = -1, tutulan: Alet | 'tirmik' | null = null, tx = 0, ty = 0, bx = 0, by = 0, yol = 0;
  const secilir = (): (Alet | 'tirmik')[] => sonuc ? ['tirmik'] : kalan();
  const bul = (x: number, y: number): Alet | 'tirmik' | null => secilir().map((a): [Alet | 'tirmik', number] => [a, Math.hypot(x - yuvaX(a), (y - raf + 140) * .9)]).filter(([, d]) => d < 250).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
  /** Ortaya varınca iş başlar; bırakmayı beklemez. */
  const basla = (a: Alet | 'tirmik'): void => { if (a === 'tirmik') void duzle(); else void yap(a); };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || mesgul || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), yiginda = yigin && Math.abs(x - ORTA) < 520 && y > TABAN - 330 && y < TABAN - 10, a = yiginda ? null : bul(x, y); s.sonIs = bosta = performance.now();
    if (!a) { const k = yiginda || y > 1190 ? null : Math.abs(x - mila.x) < 260 ? mila : Math.abs(x - bulut.x) < 260 ? bulut : null; if (k) { const once = k.simdi; efekt(k === mila ? 'gul2' : 'gul1', 1.1, .7); void zipla(k, k === mila ? 'sevinir' : 'kahkaha', 1).then(() => { if (!mesgul) k.poz(once); }); } else { if (yiginda) { efekt('kum-dok', 1.4, .5); void yay(orta, 360, .1); void titre(); } s.cagir(); } return; } // yıkılan kaleye basınca kum hoplar, aletler parlar
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); s.sirayla([]); parmak = e.pointerId; tutulan = a; tx = x - esya[a].x; ty = y - esya[a].y; bx = x; by = y; yol = 0; one(a, 1400); efekt('al'); tasi(a, esya[a].x, esya[a].y - 20, YUVA[a][1] * 1.06);
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || !tutulan) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), a = tutulan; yol = Math.max(yol, Math.hypot(x - bx, y - by)); tasi(a, x - tx, y - ty - 20, YUVA[a][1] * 1.06);
    if (Math.abs(x - ORTA) < 420 && y < TABAN - 40 && yol > 120) { parmak = -1; tutulan = null; basla(a); }
  });
  const kalk = (e: PointerEvent): void => { if (e.pointerId !== parmak || !tutulan) return; const a = tutulan; parmak = -1; tutulan = null; bosta = performance.now(); if (yol < 40) { basla(a); return; } mesgul = true; void git(a, yuvaX(a), raf, YUVA[a][1], 260, 0, 0, 40).then(() => { one(a); efekt('birak', 1.1, .6); mesgul = false; yaz(); s.cagir(); }); };
  birakmayiDinle(s.el, kalk);

  s.cagir = () => { if (!mesgul && !tutulan && !s.bitti) s.sirayla(secilir().map((a) => esya[a].hal[a === 'kum' && sira.includes('K') ? 1 : 0])); };
  s.elYolu = () => { if (mesgul || tutulan || s.bitti) return null; const a = secilir()[0]; return [[yuvaX(a), raf - 130], [ORTA, TABAN - 260]]; };
  s.yerlesince = () => { for (const k of [mila, bulut, orta, ust, akis, zipzip]) k.ciz(); raf = rafi(); if (!tutulan) for (const a of [...ALETLER, 'tirmik'] as const) if (esya[a].y > 1300) tasi(a, esya[a].x, raf); };
  dikili(INIS[0]); orta.poz('dagilir-0'); mila.poz('bekler'); bulut.poz('sasar0'); for (const a of ALETLER) { tasi(a, yuvaX(a), raf, YUVA[a][1]); one(a); gor(a, false); } gor('tirmik', false); kurek(true); yaz();
  // Sonuç göründükten sonra tırmığa uzanılmazsa oyun mutlu biter: yeniden denemek isteğe bağlıdır.
  let n = 0; s.her(1600, () => { if (mesgul || tutulan) return; if (sonuc && !s.bitti && !konusuyor() && performance.now() - bosta > 5500) { void son(); return; } const k = n++ % 2 ? bulut : mila; if (s.bitti) { const l = secilir(), a = l[n % l.length], x = yuvaX(a), o = YUVA[a][1]; void kareler(s, 460, (t) => { if (!mesgul && !tutulan) tasi(a, x, raf - 34 * Math.sin(t * Math.PI), o, 6 * Math.sin(t * Math.PI * 2)); }); } else if (bulut.simdi) void kareler(s, 700, (t) => { if (!mesgul) k.bas(0, .014 * Math.sin(t * Math.PI), .8 * Math.sin(t * Math.PI * 2)); }); });
  return async () => { s.soru = 'on-basla'; await dokul(); mesgul = false; bosta = performance.now(); yaz(); s.cagir(); s.dokundu = false; void s.elOnce(700); await de('on-basla'); bosta = performance.now(); if (!s.dokundu) s.cagir(); };
}
export const onceSonra: Tanim = { ad: 'Önce Sonra', klasor: 'once', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
