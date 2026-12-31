import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, Kisi, type Sayfa, type Tanim } from './sahne';

/**
 * Açık, Kapalı (3 yaş): dolabın kapısı yana, sandığın kapağı yukarı, perde kenara. Kapak parmağı izler; yarım bırakılırsa aradan
 * birisi görünür, kapak yavaşça geri gelir. Her birinde iki kişi sırayla saklanır: kapatıp yeniden açınca öbürü çıkar.
 */
type Yer = 'dolap' | 'sandik' | 'pencere';
type Ad = 'zipzip' | 'bulut' | 'lokum' | 'kino' | 'mila' | 'mino';
interface Kap { yer: Yer; l: number; t: number; w: number; h: number; kutu: number[]; yon: [number, number]; boy: number; kim: Ad[]; kapSes: string; acSes: string }
/** Sandık içindekilerle birlikte sağ alt köşesine doğru küçülür: açılan kapağı perdenin yanında biter (uc2_acik.py'deki SX, SY, SK). */
const SAN = { x: 2452, y: 1395, k: .85 }, sx = (x: number): number => SAN.x - (SAN.x - x) * SAN.k, sy = (y: number): number => SAN.y - (SAN.y - y) * SAN.k;
/** Pencere kutusu (karakter yalnız bunun içinde görünür), dokunulan alan, kapağın açılma yönü ve yolu. */
const KAPLAR: Kap[] = [
  { yer: 'dolap', l: 789, t: 337, w: 370, h: 895, kutu: [355, 240, 1215, 1340], yon: [-1, 0], boy: 372, kim: ['zipzip', 'bulut'], acSes: 'kayma', kapSes: 'kapi' },
  { yer: 'sandik', l: 1680, t: 0, w: 790, h: 1350, kutu: [1835, 620, 2460, 1405], yon: [0, -1], boy: 490 * SAN.k, kim: ['lokum', 'kino'], acSes: 'kapiac', kapSes: 'gum' },
  { yer: 'pencere', l: 1324, t: 378, w: 424, h: 489, kutu: [1235, 220, 1840, 905], yon: [1, 0], boy: 450, kim: ['mila', 'mino'], acSes: 'kayma', kapSes: 'kayma' },
];
/** Duruşlar, ölçek, yeri (ayak); sandıktakilerin duruş boyu: kapak inerken tepelerinden bastırır. */
const KISI: Record<Ad, { p: [string, string]; o: number; x: number; y: number; gizli?: number; boy?: [number, number] }> = {
  zipzip: { p: ['asili', 'guler'], o: 1.1, x: 974, y: 1172 }, bulut: { p: ['yer', 'yedi'], o: 1.05, x: 972, y: 1232 },
  lokum: { p: ['kisik', 'yay'], o: .95, x: 2071, y: 1267, gizli: 1445, boy: [562, 702] }, kino: { p: ['kova', 'acar'], o: .9, x: 2066, y: 1295, gizli: 1535, boy: [652, 718] },
  mila: { p: ['bakar', 'sevinir'], o: .94, x: 1523, y: 870 }, mino: { p: ['ucar', 'selam'], o: 1, x: 1523, y: 842, gizli: 1225 },
};

function kur(s: Sayfa): () => Promise<void> {
  interface Hal { p: number; acik: boolean; cikti: boolean; no: number; tur: number; har: number; kat: HTMLElement }
  const hal = {} as Record<Yer, Hal>, kisi = {} as Record<Ad, Kisi>, gorulen = new Set<Ad>();
  let tut: { k: Kap; id: number; x: number; y: number; p0: number; yol: number; ses: boolean } | null = null, sonda = false, bosuna = 0, kapatti = false, yarimSoz = -9e9;
  const kim = (k: Kap): Ad => k.kim[hal[k.yer].no % 2];
  for (const k of KAPLAR) {
    const d = document.createElement('div'); d.className = 'dunya'; d.dataset.kap = k.yer; Object.assign(d.style, { left: k.l + 'px', top: k.t + 'px', width: k.w + 'px', height: k.h + 'px', overflow: 'hidden', pointerEvents: 'none', zIndex: k.yer === 'pencere' ? '80' : '110' }); if (k.yer === 'sandik') Object.assign(d.style, { transformOrigin: `${SAN.x - k.l}px ${SAN.y - k.t}px`, transform: `scale(${SAN.k})` }); s.sahne.append(d);
    hal[k.yer] = { p: 0, acik: false, cikti: false, no: 0, tur: 0, har: 0, kat: d };
    for (const a of k.kim) { const q = KISI[a]; kisi[a] = new Kisi(s, a, [...q.p], q.o); d.append(kisi[a].el); }
  }
  kisi.zipzip.el.style.transformOrigin = '0 -744px'; kisi.zipzip.el.querySelectorAll('img').forEach((r) => { r.style.animation = 'none'; });
  const kapi = s.koy('kapi', 782, 326, 1, 130), ic = s.koy('kapak-ic', sx(1772), sy(634), SAN.k, 100), on = s.koy('sandik-on', sx(1723), sy(1072), SAN.k, 120), kapak = s.koy('kapak', sx(1711), sy(938), SAN.k, 130); void on;
  ic.style.transformOrigin = kapak.style.transformOrigin = '50% 100%';
  const perde = (['perde', 'perde-yari', 'perde-tam'] as const).map((a) => { const r = s.koy(a, 0, 260, .9, 90); r.style.transformOrigin = '0 0'; return r; });
  const perdeSu = (): HTMLImageElement => perde.find((r) => r.style.opacity === '1')!;

  /** Kapağı p kadar (0 kapalı, 1 açık) açar; arkasındakini de ona göre koyar. */
  function yerles(k: Kap, p: number): void {
    const h = hal[k.yer], a = kim(k), q = KISI[a], c = kisi[a]; h.p = p; let x = q.x, y = q.y;
    if (k.yer === 'dolap') kapi.style.transform = `translateX(${-372 * p}px)`;
    else if (k.yer === 'sandik') {
      const agiz = 1124 - 490 * p, onde = Math.max(0, 1 - 1.25 * p), iceri = Math.max(0, (994 - agiz + 41 * onde + 45 * Math.min(1, 6 * onde)) / 360);
      kapak.style.transform = `translateY(${-490 * SAN.k * p}px) scale(${1 - .18 * p},${onde})`; kapak.style.visibility = onde > .02 ? 'visible' : 'hidden';
      ic.style.transform = `scaleY(${iceri})`; ic.style.visibility = iceri > .02 ? 'visible' : 'hidden';
      if (a === 'lokum') c.poz(h.cikti && p > .75 ? 'yay' : 'kisik');
      y = Math.max(h.cikti ? q.y : q.gizli!, agiz + 16 + q.boy![c.simdi === q.p[0] ? 0 : 1] - 900 * Math.max(0, p - .65));
    } else {
      const sol = 1265 + 450 * p, sag = 1832 + 33 * p, w = sag - sol, i = w > 400 ? 0 : w > 225 ? 1 : 2;
      perde.forEach((r, j) => { r.style.opacity = i === j ? '1' : '0'; }); Object.assign(perde[i].style, { left: sol + 'px', transform: `scale(${w / parseFloat(perde[i].style.width)},.965)` });
      if (a === 'mino' && !h.cikti) x = q.gizli!;
    }
    c.koy(x - k.l, y - k.t, 1);
  }
  /** Sıradakini kapalı kapağın arkasına yerleştirir. */
  function hazirla(k: Kap): void { const h = hal[k.yer]; h.cikti = false; for (const a of k.kim) { kisi[a].el.getAnimations().forEach((n) => n.cancel()); kisi[a].poz(KISI[a].p[0]); if (a !== kim(k)) kisi[a].gizle(); } h.kat.dataset.kim = kim(k); yerles(k, 0); }
  /** Kapak kendi gider: açılınca, kapanınca ya da yarımdan dönerken. Parmak yeniden tutarsa bırakır. */
  async function gecis(k: Kap, hedef: number, ms: number): Promise<boolean> { const h = hal[k.yer], n = ++h.har, p0 = h.p; await kareler(s, ms, (t) => { if (h.har === n) yerles(k, p0 + (hedef - p0) * (1 - (1 - t) ** 2)); }); return h.har === n; }

  const oynat = (a: Ad, kare: Keyframe[], ms: number): Animation => kisi[a].el.animate(kare, { duration: ms, easing: 'ease-in-out' });
  const hopla = (a: Ad, y = 70): void => { oynat(a, [{ translate: '0 0' }, { translate: `0 ${-y}px`, offset: .3 }, { translate: '0 0', offset: .55 }, { translate: `0 ${-y * .5}px`, offset: .76 }, { translate: '0 0' }], 760); };
  /** Saklananın ikinci hâli; açıkken dokununca yeniden yapar. */
  function sevin(a: Ad): void {
    if (a !== 'lokum') kisi[a].poz(KISI[a].p[1]);
    if (a === 'zipzip') { efekt('gul1'); oynat(a, [0, 9, -9, 7, -6, 3, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 1700); }
    else if (a === 'bulut') { efekt('gegir'); oynat(a, [{ transform: 'none' }, { transform: 'scale(1.06,.93)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], 620); }
    else if (a === 'lokum') { efekt('boing'); oynat(a, [{ transform: 'none' }, { transform: 'scale(1.05,.72)' }, { transform: 'scale(.95,1.08) rotate(4deg)' }, { transform: 'scale(1.03,.9) rotate(-4deg)' }, { transform: 'scale(.98,1.03)' }, { transform: 'none' }], 1300); }
    else if (a === 'kino') { efekt('gul2'); hopla(a, 60); }
    else if (a === 'mila') { efekt('gul2', 1.12); hopla(a, 34); }
    else { efekt('hop'); oynat(a, [{ translate: '0 0' }, { translate: '0 -36px' }, { translate: '0 14px' }, { translate: '0 0' }], 1100); }
  }
  /** Açılınca olan: önce ne olduğunu gösterir, sonra şakası çıkar. */
  async function cikar(k: Kap): Promise<void> {
    const h = hal[k.yer], n = ++h.tur, a = kim(k), ok = (): boolean => h.tur === n && s.yasiyor, y0 = kisi[a].y;
    h.acik = true; h.kat.dataset.hal = 'acik'; h.cikti = true; gorulen.add(a); yerles(k, 1); bosuna = 0;
    const fark = y0 - kisi[a].y; if (k.yer === 'sandik') { efekt(a === 'lokum' ? 'boing' : 'hop'); oynat(a, [{ translate: `0 ${fark}px` }, { translate: '0 -46px', offset: .5 }, { translate: '0 18px', offset: .75 }, { translate: '0 0' }], 520); }
    if (a === 'mino') { efekt('ruzgar'); void oynat(a, [{ translate: '-420px 60px' }, { translate: '420px -60px' }], 900); }
    if (a === 'zipzip') oynat(a, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], 900);
    await s.anlat(`ac-${k.yer}-acik`); if (!ok()) return;
    if (a === 'mino') { oynat(a, [{ translate: '-420px 90px' }, { translate: '30px -20px', offset: .8 }, { translate: '0 0' }], 800); await s.bekle(620); if (!ok()) return; }
    if (a === 'zipzip' || a === 'kino' || a === 'bulut') {
      if (a === 'kino') oynat(a, [0, -3, 3, -3, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 1500);
      if (a === 'bulut') { efekt('ham'); oynat(a, [0, 1, 0, 1, 0, 1, 0].map((r) => ({ transform: r ? 'scale(1.02,.97)' : 'none' })), 1500); }
      await s.anlat('ac-' + a); if (!ok()) return; sevin(a); if (a === 'kino') await s.anlat('ac-kino2'); else await s.bekle(1100);
    } else { if (a === 'mila') { efekt('hop', 1.2, .6); oynat(a, [0, -3, 3, -3, 3, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 900); await s.bekle(900); if (!ok()) return; sevin(a); await s.bekle(900); } else { sevin(a); await s.anlat('ac-' + a); } }
    if (!ok() || await sonaBak()) return;
    s.cagir(); if (!kapatti && !tut) { const z = s.anlat('ac-kapat', true), [x, y] = tutma(k, 1); void s.elGoster(s.ekranda(x, y), s.ekranda(x - k.yon[0] * k.boy, y - k.yon[1] * k.boy)); await z; }
  }
  /** Elin tuttuğu yer: kapağın p kadar açık hâlinde. */
  const tutma = (k: Kap, p: number): [number, number] => k.yer === 'dolap' ? [855 - 372 * p, 800] : k.yer === 'sandik' ? [sx(2071), sy(1095 - 440 * p)] : [1315 + 450 * p, 640];
  async function kapandi(k: Kap): Promise<void> {
    const h = hal[k.yer], ilk = !kapatti; h.tur++; h.acik = false; h.kat.dataset.hal = 'kapali'; kapatti = true; h.no++; hazirla(k); efekt(k.kapSes);
    await s.anlat(`ac-${k.yer}-kapali`); if (await sonaBak() || !s.yasiyor || tut || h.acik) return; s.cagir(); if (ilk) await s.anlat('ac-tekrar', true);
  }
  /** Altısı da görülünce üç kapak birden açılır, içeridekiler birlikte sevinir. Oda açık kalır, oyun sürer. */
  async function sonaBak(): Promise<boolean> {
    if (gorulen.size < 6 || sonda) return false; sonda = true; s.bitti = true; s.sirayla([]);
    await Promise.all(KAPLAR.map(async (k, i) => { const h = hal[k.yer]; h.tur++; if (h.acik) return; await s.bekle(i * 160); efekt(k.acSes); await gecis(k, 1, 420); h.acik = true; h.kat.dataset.hal = 'acik'; h.cikti = true; yerles(k, 1); }));
    efekt('yasasin'); const z = s.anlat('ac-bitti'); KAPLAR.forEach((k, i) => s.sonra(i * 260, () => sevin(kim(k)))); await s.bekle(1500); s.tamamla(); await z; return true;
  }

  const kapaklar = (): HTMLElement[] => KAPLAR.filter((k) => !tut && k.kim.some((a) => !gorulen.has(a))).map((k) => k.yer === 'dolap' ? kapi : k.yer === 'pencere' ? perdeSu() : hal.sandik.acik ? ic : kapak);
  s.cagir = () => { if (!tut && !s.bitti) s.sirayla(kapaklar()); };
  const nokta = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || tut || (sonda && document.body.dataset.durum !== 'bitti') || !s.pencere.contains(e.target as Node)) return; const [x, y] = nokta(e), k = [...KAPLAR].reverse().find(({ kutu: [a, b, c, d] }) => x > a && x < c && y > b && y < d); if (!k) return;
    if (!parmakYakala(e)) return; const h = hal[k.yer]; h.har++; tut = { k, id: e.pointerId, x, y, p0: h.p, yol: 0, ses: false }; s.el.querySelector('.el')?.remove(); efekt('tik');
  });
  s.el.addEventListener('pointermove', (e) => {
    if (!tut || e.pointerId !== tut.id) return; s.sonIs = performance.now(); const { k } = tut, [x, y] = nokta(e), d = (x - tut.x) * k.yon[0] + (y - tut.y) * k.yon[1]; tut.yol = Math.max(tut.yol, Math.abs(d));
    if (tut.yol < 14) return; if (!tut.ses) { tut.ses = true; efekt(k.acSes); } yerles(k, Math.min(1, Math.max(0, tut.p0 + d / k.boy)));
  });
  const birak = (e: PointerEvent): void => {
    if (!tut || e.pointerId !== tut.id) return; const { k, yol } = tut, h = hal[k.yer], p = h.p; tut = null;
    if (yol < 14) { // dokunup çekti
      if (h.acik) { if (p > .9) sevin(kim(k)); void gecis(k, 1, 200); return; }
      void gecis(k, .24, 260).then((ok) => { if (ok) return gecis(k, 0, 700); }); if (++bosuna > 1) { bosuna = 0; const [a, b] = tutma(k, 0); void s.elGoster(s.ekranda(a, b), s.ekranda(a + k.yon[0] * k.boy, b + k.yon[1] * k.boy)); if (!s.bitti) void s.anlat('ac-1', true); } return;
    }
    if (h.acik) { if (p < .6) void gecis(k, 0, 90 + 260 * p).then((ok) => { if (ok) void kapandi(k); }); else void gecis(k, 1, 260); return; }
    if (p > .5) { void gecis(k, 1, 90 + 260 * (1 - p)).then((ok) => { if (ok) void cikar(k); }); return; }
    // Yarım kaldı: aradaki görünür, kapak ağır ağır geri gelir.
    void gecis(k, 0, 500 + 1300 * p); if (!s.bitti && p > .12 && performance.now() - yarimSoz > 6000) { yarimSoz = performance.now(); void s.anlat('ac-yarim'); }
  };
  birakmayiDinle(s.el, birak);
  KAPLAR.forEach(hazirla);
  /** Arkasında görülmemiş biri olan kapak: kapalıysa açılır, açıksa önce kapanır. */
  s.elYolu = () => {
    if (tut || s.bitti) return null; const kalan = KAPLAR.filter((k) => k.kim.some((a) => !gorulen.has(a))), k = kalan.find((q) => !hal[q.yer].acik) ?? kalan[0]; if (!k) return null;
    const a = hal[k.yer].acik, [x, y] = tutma(k, a ? 1 : 0), d = a ? -k.boy : k.boy; return [[x, y], [x + k.yon[0] * d, y + k.yon[1] * d]];
  };
  return () => s.giris('ac-basla', 'ac-1');
}
export const acik: Tanim = { ad: 'Açık, Kapalı', klasor: 'acik', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
