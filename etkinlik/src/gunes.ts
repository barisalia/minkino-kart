import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Güneş Sende: çocuk güneşi gökte gezdirir, günü kendi getirir. Güneş doğarken horoz öter, tepedeyken çamaşır kurur,
 * batınca ay ile yıldızlar çıkar, baykuş uyanır. İkinci gün istekler karışık gelir, yalnız resimle sorulur.
 */
type Is = 'horoz' | 'camasir' | 'baykus';
/** Güneşin o iş için durması gereken yer (0 doğu ufku, 1 batı ufku). */
const ARALIK: Record<Is, [number, number]> = { horoz: [.045, .27], camasir: [.36, .64], baykus: [1.03, 1.2] }, SIRA: Is[] = ['horoz', 'camasir', 'baykus', 'camasir', 'horoz'];
const X0 = 720, X1 = 2000, UFUK = 1000, YUK = 575, T0 = .005, SAFAK = .04, GECE = .022, T1 = 1.1;
/** Güneş bırakılınca ne olur: oldu ya da söylenecek yanlış. Ufkun iki yanı da gecedir, baykuş ikisinde de uyanır. */
export const sonuc = (is: Is, t: number): 'oldu' | string => {
  const [a, b] = ARALIK[is]; if ((t >= a && t <= b) || (is === 'baykus' && t <= GECE)) return 'oldu';
  return is === 'horoz' ? (t < a ? 'gu-karanlik' : 'gu-gec') : is === 'camasir' ? (t > 1 || t < SAFAK ? 'gu-gece' : 'gu-islak') : 'gu-parlak';
};
const yol = (t: number): Nokta => [X0 + (X1 - X0) * t, UFUK - Math.sin(Math.PI * t) * YUK];

function kur(s: Sayfa): () => Promise<void> {
  const gok = s.sahne.firstElementChild as HTMLImageElement, kat = (ad: string, z: number): HTMLImageElement => { const r = s.resim(ad, s.sahne); Object.assign(r.style, { left: '0', top: '0', width: '2720px', height: '1156px', zIndex: String(z), opacity: '0' }); return r; };
  const kizil = kat('safak', 1), gece = kat('gece', 2), on = s.resim('on', s.sahne); Object.assign(on.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '20', pointerEvents: 'none' }); void gok;
  const yildiz = [[640, 420], [900, 290], [1180, 440], [1400, 270], [1620, 460], [1060, 620], [760, 690], [1480, 660]].map(([x, y], i) => { const w = 62 + i % 3 * 16, r = s.koy('yildiz', x - w / 2, y - w / 2, w / s.olcu('yildiz')[0], 5); r.style.opacity = '0'; return r; });
  const orta = (ad: string, w: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: '0', top: '0', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); const r = s.resim(ad, e), [a, b] = s.olcu(ad), h = b * w / a; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h / 2 + 'px' }); return e; };
  const gunes = orta('gunes', 330, 10), ay = orta('ay', 215, 9), yuz = gunes.firstElementChild as HTMLImageElement;
  const grup = (x: number, y: number, z: number, l: [string, number, number?][]): { el: HTMLDivElement; poz: (a: string) => void; simdi: () => string } => {
    const el = document.createElement('div'); Object.assign(el.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(el); const k: Record<string, HTMLImageElement> = {}; let son = l[0][0];
    for (const [a, h, orta = .5] of l) { const r = k[a] = s.resim(a, el), [w, b] = s.olcu(a), o = h / b; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h + 'px', left: -w * o * orta + 'px', top: -h + 'px', opacity: a === son ? '1' : '0' }); } return { el, poz: (a) => { if (a === son) return; son = a; for (const q in k) k[q].style.opacity = q === a ? '1' : '0'; }, simdi: () => son };
  };
  const horoz = grup(800, 1400, 60, [['horoz-uyur', 281, .437], ['horoz-oter', 370, .36], ['horoz-durur', 370, .36]]), ip = grup(1400, 1410, 50, [['camasir-islak', 450], ['camasir-kuru', 450]]), baykus = grup(1790, 652, 40, [['baykus-uyur', 270], ['baykus-uyanik', 271], ['baykus-kizgin', 268]]); golgeKoy(s, 800, 1392, 330, 48); for (const x of [1025, 1775]) golgeKoy(s, x, 1408, 120, 48);
  // İstek panosu: yalnız ikinci günde görünür.
  const pano = document.createElement('div'); Object.assign(pano.style, { left: '1880px', top: '1165px', width: '270px', height: '270px', zIndex: '90', visibility: 'hidden' }); s.sahne.append(pano); const tahta = s.resim('boru/pano', pano), pr = s.resim('horoz-oter', pano); Object.assign(tahta.style, { position: 'absolute', left: '0', top: '0', width: '270px', height: '270px' });
  let n = 0, t = T0, mesgul = true, yanlis = 0, isaretci = -1, dx = 0, gun = 0, gezdi = 0;
  const RESIM: Record<Is, string> = { horoz: 'horoz-oter', camasir: 'camasir-kuru', baykus: 'baykus-uyanik' };
  /** Horoz öter, sesi bitince gagasını kapatıp sakin durur. */
  let otus = 0;
  const ot = (): void => { const k = ++otus; horoz.poz('horoz-oter'); s.sonra(1300, () => { if (k === otus && horoz.simdi() === 'horoz-oter') horoz.poz('horoz-durur'); }); };
  /** Güneşin yerine göre göğün rengi, ay, yıldızlar ve herkesin hâli. */
  function ciz(): void {
    const [x, y] = yol(t), a = Math.sin(Math.PI * Math.max(0, Math.min(1, t))), disarda = t < SAFAK || t > 1, g = disarda ? Math.min(1, (t < SAFAK ? (SAFAK - t) / .03 : (t - 1) / .06)) : Math.max(0, 1 - a / .25) * .15, kz = disarda ? Math.max(0, 1 - g) : Math.max(0, Math.min(1, (.62 - a) / .12));
    gunes.style.transform = `translate(${x}px,${y}px)`; gunes.style.visibility = t > 1 && g >= 1 ? 'hidden' : ''; gece.style.opacity = String(g); kizil.style.opacity = String(kz); const par = 1 - g * .52; on.style.filter = `brightness(${par}) saturate(${1 + kz * .25})`; for (const q of [horoz.el, ip.el, baykus.el]) q.style.filter = `brightness(${1 - g * .25})`;
    const ayT = t > 1 ? Math.min(1, (t - 1) / .08) : t < SAFAK ? 1 : 0; ay.style.transform = t > 1 ? `translate(${X0 + 60}px,${UFUK + 160 - ayT * 720}px)` : `translate(${X1 - 160}px,${UFUK - 60 + (t < SAFAK ? 0 : 260)}px)`; yildiz.forEach((r, i) => { r.style.opacity = String(Math.max(0, Math.min(1, g * 1.6 - .5 - i * .03))); });
    const uyur = t < SAFAK || t > 1; if (uyur) horoz.poz('horoz-uyur'); else if (horoz.simdi() === 'horoz-uyur') { if (s.basladi) { efekt('horoz'); salla(horoz.el, 7); ot(); } else horoz.poz('horoz-durur'); }
    const b = t > 1.01 || (SIRA[n] === 'baykus' && t <= GECE) ? 'baykus-uyanik' : SIRA[n] === 'baykus' && t > .12 && t < .97 && isaretci !== -1 ? 'baykus-kizgin' : baykus.simdi() === 'baykus-kizgin' && t <= 1.01 && isaretci !== -1 ? 'baykus-kizgin' : 'baykus-uyur'; if (b !== baykus.simdi()) { baykus.poz(b); if (b === 'baykus-uyanik' && s.basladi) { efekt('kanat'); salla(baykus.el, 5); } else if (b === 'baykus-kizgin') efekt('tukur'); }
  }
  const kaydir = async (hedef: number, ms: number): Promise<void> => { const bas = t, t0 = performance.now(); while (performance.now() - t0 < ms) { const k = (performance.now() - t0) / ms; t = bas + (hedef - bas) * k * k * (3 - 2 * k); ciz(); await s.bekle(16); } t = hedef; ciz(); };
  const sor = (): string => 'gu-' + (n + 1);
  function panoKoy(): void { const a = RESIM[SIRA[n]], [w, h] = s.olcu(a), o = 205 / Math.max(w, h); pr.src = `../assets/etkinlik/gunes/${a}.webp`; Object.assign(pr.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: (270 - w * o) / 2 + 'px', top: (270 - h * o) / 2 + 'px' }); pano.style.visibility = 'visible'; belir(pano, 320); }
  async function oldu(): Promise<void> {
    mesgul = true; yanlis = 0; const i = SIRA[n]; pano.style.visibility = 'hidden'; const soz = s.anlat('gu-oldu' + (n + 1)); if (i === 'camasir') { efekt('ruzgar'); ip.poz('camasir-kuru'); void s.biter(ip.el.animate([{ transform: 'skewX(0deg)' }, { transform: 'skewX(7deg)' }, { transform: 'skewX(-6deg)' }, { transform: 'skewX(0deg)' }], { duration: 900 })); } else if (i === 'horoz') { efekt('horoz', 1.1); ot(); void s.biter(horoz.el.animate([{ transform: 'none' }, { transform: 'translateY(-70px)' }, { transform: 'none' }], { duration: 420 })); } else { efekt('baykus'); void s.biter(baykus.el.animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 420 })); }
    const yer: Record<Is, Nokta> = { horoz: [620, 1000], camasir: [1400, 900], baykus: [1590, 420] }; s.tikSahne(...yer[i], 150).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' }); s.sonra(260, () => efekt('yasasin', 1.15)); await Promise.all([soz, s.bekle(1250)]); n++;
    if (n === SIRA.length) { s.bitti = true; const b = s.anlat('gu-bitti'); salla(horoz.el, 8); salla(ip.el, 3); void s.biter(yuz.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 900 })); await s.bekle(1000); s.tamamla(); await b; return; }
    if (n === 3) { // gece biter, ikinci gün başlar: çamaşır yine ıslanır
      gun = 1; if (t > SAFAK) await kaydir(1.16, 200); t = -.16; ciz(); efekt('su', .8); ip.poz('camasir-islak'); salla(ip.el, 3); await kaydir(T0, 420);
    }
    if (gun) panoKoy(); if (n === 4) { await kaydir(1.16, 800); t = -.16; ciz(); await kaydir(T0, 420); } mesgul = false; s.cagir(); await s.anlat(sor(), true);
  }
  async function bak(): Promise<void> {
    const i = SIRA[n], [a, b] = ARALIK[i], ad = sonuc(i, t); if (ad === 'oldu') { await oldu(); return; }
    yanlis++; mesgul = true; if (i === 'camasir') { efekt('su', 1.2); salla(ip.el, 3); } else if (i === 'baykus') { baykus.poz('baykus-kizgin'); efekt('tukur'); salla(baykus.el, 6); } else salla(horoz.el, 5); s.sonra(220, () => efekt('gul1')); await Promise.race([s.anlat(ad), s.bekle(1900)]);
    if (t > 1) { await kaydir(1.16, 200); t = -.16; ciz(); await kaydir(T0, 400); } mesgul = false; s.soru = sor(); s.cagir(); if (yanlis >= 2 && isaretci === -1) void s.elGoster(s.ekranda(...yol(t)), s.ekranda(...yol((a + b) / 2)));
  }
  const { el } = s, yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const [x, y] = yerde(e), [gx, gy] = yol(t);
    if (Math.hypot(x - gx, y - Math.min(gy, UFUK - 30)) < 250) { if (!parmakYakala(e)) return; isaretci = e.pointerId; dx = gx - x; gezdi = 0; el.querySelector('.el')?.remove(); gunes.classList.remove('sira'); efekt('al'); yuz.style.scale = '1.12'; return; }
    if (Math.hypot(x - 800, y - 1270) < 200) { efekt('horoz', .7); if (horoz.simdi() !== 'horoz-uyur') ot(); salla(horoz.el, 6); } else if (Math.abs(x - 1400) < 420 && y > 950) { efekt('lap'); salla(ip.el, 2); } else if (Math.hypot(x - 1790, y - 510) < 190) { efekt('kanat'); salla(baykus.el, 6); } else { efekt('al'); s.cagir(); }
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci) return; const t0 = t; t = Math.max(T0, Math.min(T1, (yerde(e)[0] + dx - X0) / (X1 - X0))); gezdi += Math.abs(t - t0); ciz(); });
  const birak = (e: PointerEvent): void => { if (e.pointerId !== isaretci) return; isaretci = -1; yuz.style.scale = ''; s.sonIs = performance.now(); efekt('birak'); /* yalnız dokunup bırakan yanılmış sayılmaz */ if (t < SAFAK && gezdi < .012) { s.cagir(); return; } void bak(); };
  birakmayiDinle(el, birak);
  s.elIlk = () => (mesgul || isaretci !== -1 ? null : [yol(t), yol(t + .22)]);
  s.cagir = () => { if (!mesgul && isaretci === -1) { s.sirayla([gunes]); } };
  ciz(); if (horoz.simdi() !== 'horoz-uyur') horoz.poz('horoz-uyur');
  return async () => { efekt('horul', 1.3); mesgul = false; s.cagir(); await s.anlat('gu-basla'); if (n === 0 && !mesgul && isaretci === -1) await s.anlat('gu-1', true); else if (n === 0) s.soru = 'gu-1'; };
}
export const gunes: Tanim = { ad: 'Güneş Sende', klasor: 'gunes', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, yan: .72, kur };
