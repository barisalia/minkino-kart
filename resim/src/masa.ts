import { boyaCiz } from './damla';
export { boyali } from './damla';
/** Masadakiler: iki kâse, dört kavanoz, kaşık, fırça, boşalt düğmesi. Nerede dururlar, nasıl dökülür, nasıl batırılırlar. */
import { ANA_BOYALAR, sonuc, type AnaBoya, type Boya } from './boya-karistir';
import { KASIK_BOY, Kase, KALKIK, KASE, css, klipler, rgb, type Rgb } from './kase';
import { bilgi } from './paket';
import { Parca, ara, bekle, ekran, gorsel, nokta, oynat, resim, sagKenar, sahne, tazelenince, tuval, ustBosluk, type Nokta } from './sahne';
import { efekt, efektDur } from './ses';

export const BOYA: Record<AnaBoya, Rgb> = { kirmizi: rgb('#E9352B'), sari: rgb('#FFD12E'), mavi: rgb('#1F6FE0'), beyaz: [255, 255, 255] };
const renkler = new Map<string, Rgb>(ANA_BOYALAR.map((b) => [b, BOYA[b]]));
/** Karışımın ekrandaki rengi. Aynı renk hep aynı nesnedir: kâğıt boyaları bununla ayırt eder. */
export function renkOf(b: Boya): Rgb { const s = sonuc(b); let r = renkler.get(s.id); if (!r) renkler.set(s.id, r = rgb(s.hex)); return r; }

/** Masadakilerin yerleri. Tablette de telefonda da kavanoz, yanındakine basılmadan tutulacak büyüklüktedir. */
const TABLET = { kase: [300, 733], kaseO: 0.66, raf: [150, 315, 480, 645], rafY: 946, rafO: 0.8, kasik: { x: 852, y: 962, o: 0.72 }, bosalt: { x: 811, y: 962, o: 0.86 }, firca: { y: 962, o: 0.7 }, ornek: { x: 808, y: 700, o: 1.1 } };
/** 5–6 yaşta kâselerin dibine, kavanozlarla kaşığın arasına boşalt düğmesi girer: kaşık ve fırça ona yer açar. */
/** Çanaklarla bardak masadayken (canaklar.ts) fırça küçülüp sola kayar, sağ önü onlara kalır. */
const rafSira = { x: 985, o: 0.55 }, telefonRafSira = { x: 990, o: 0.62 };
const genisSira = { kasik: { x: 1015, o: 0.64 }, firca: 1162, fircaO: 0.6 }, telefonSira = { kasik: { x: 998, o: 0.8 }, firca: 1168, fircaO: 0.78 };
/** Dar telefonda (667×375 gibi) çanaklara yer açılır: kaşık varsa o ve fırça küçülür, serbest boyamada fırça kavanozların hemen yanına yatar. */
const darRafSira = { x: 918, o: 0.5 }, darSerbestSira = { x: 702, o: 0.62 }, darKasik = { x: 800, o: 0.7 };
type Yerlesim = typeof TABLET;
function yerlesim(): Yerlesim {
  const { telefon, sol } = ekran(); if (!telefon) return TABLET; const bas = Math.max(92 - sol, -30), adim = Math.min(195, (600 - bas) / 3); // yandaki boş duvarın önüne de taşar
  return { kase: [240, 701], kaseO: 0.7, raf: [0, 1, 2, 3].map((i) => bas + i * adim), rafY: 911, rafO: 1.1, kasik: { x: 836, y: 944, o: 0.84 }, bosalt: { x: 755, y: 934, o: 0.98 }, firca: { y: 950, o: 0.84 }, ornek: { x: 808, y: 656, o: 1.12 } };
}
let yer = yerlesim();
/** 5–6 yaşta istenen rengi gösteren küçük kâğıdın masadaki yeri. */
export const ornekYeri = () => yer.ornek;
export const kaseler = [new Kase({ x: yer.kase[0], y: 848, o: yer.kaseO }), new Kase({ x: yer.kase[1], y: 848, o: yer.kaseO })] as const;
export const ALT = 760;
/** Kâse önden gelir: kavanozların önünden yükselir, üstlerinden aşar, arkalarına konur. Giderken de önlerinden iner. */
const kaseYolu = (k: Kase, p: number) => { const y = ALT * (1 - p) - Math.sin(p * Math.PI) * 330; k.el.style.zIndex = p > 0.72 ? '7' : '12'; k.koy(0, y, 0, 1 + 0.3 * (1 - p)); };
export async function kaseGelsin(k: Kase, ms = 520) { await k.bos(); await oynat(ms, (p) => kaseYolu(k, p), (p) => 1 - (1 - p) ** 2); efekt('cam'); }
export function kaseInsin(k: Kase, ms = 420) { return oynat(ms, (p) => kaseYolu(k, 1 - p), (p) => p * p); }

/** İki kâsede aynı renk çıktı: kâseler havalanıp iki kez tokuşur, yerlerine iner. */
export async function tokustur() {
  const [a, b] = kaseler, bosluk = (b.yer.x - a.yer.x - KASE.w * a.yer.o) / 2, YOL = [[0, 0, 0], [0.28, -42, -46], [0.46, bosluk + 2, -52], [0.62, -26, -48], [0.76, bosluk + 2, -44], [1, 0, 0]] as const; let vurdu = 0;
  await oynat(980, (p) => { let i = 1; while (i < YOL.length - 1 && p > YOL[i][0]) i++; const [p0, x0, y0] = YOL[i - 1], [p1, x1, y1] = YOL[i], q = (1 - Math.cos(((p - p0) / (p1 - p0)) * Math.PI)) / 2, x = ara(x0, x1, q), y = ara(y0, y1, q); a.koy(x, y, x * 0.16); b.koy(-x, y, -x * 0.16); if ((!vurdu && p > 0.45) || (vurdu === 1 && p > 0.75)) { vurdu++; efekt('cam'); } }, (p) => p); a.koy(0, 0); b.koy(0, 0);
}

// --- yere basan eşyanın gölgesi: eşya kalkınca söner, masanın altına inince onunla iner
/** Ayakta duran eşya: altında kâseninki gibi oval gölge. */
function ovalGolge(p: Parca) {
  const g = gorsel('golge', 467, 5); p.izle = ({ x, y }) => { const o = ((167 * RAF.o) / 455) * Math.max(0, 1 - Math.max(0, RAF.y - y) / 130); g.style.transform = `translate(${x - 233.5}px,${Math.max(y, RAF.y) + 75 * RAF.o - 58.5}px) scale(${o})`; };
}
/** Yatan eşya: kendi biçiminin gölgesi, biraz sağında ve altında. */
function boyGolge(p: Parca, adlar: string[], yeri: () => { x: number; y: number; a: number; o: number }) {
  const g = document.createElement('div'); g.className = 'sessiz'; Object.assign(g.style, { width: p.w + 'px', height: p.h + 'px', zIndex: '5', filter: 'brightness(0)' }); sahne.append(g);
  for (const ad of adlar) { const i = new Image(); i.src = resim[ad]; i.alt = ''; i.style.cssText = 'position:absolute;left:0;top:0;width:100%'; g.append(i); }
  p.izle = ({ x, y, a, o }) => { const yer = yeri(); g.style.opacity = String(0.155 * Math.max(0, 1 - (Math.abs(x - yer.x) + Math.max(0, yer.y - y) + Math.abs(a - yer.a)) / 60)); g.style.transform = `translate(${x - p.w / 2 + 5}px,${y - p.h / 2 + 10}px) rotate(${a}deg) scale(${o})`; };
}

// --- kavanozlar
const RAF = { x: yer.raf, y: yer.rafY, o: yer.rafO }, DOLAP = 420;
export const rafYeri = (b: AnaBoya): Nokta => ({ x: RAF.x[ANA_BOYALAR.indexOf(b)], y: RAF.y });
/** Kavanozun ağzı: fırça da bukalemunun dili de buradan girer. */
export const rafAgzi = (b: AnaBoya): Nokta => ({ x: rafYeri(b).x, y: RAF.y - 72 * RAF.o });
/** Kavanozların bastığı çizgi ve son kavanozun sağ kenarı. */
export const rafOnu = () => RAF.y + 75 * RAF.o, rafSonu = () => RAF.x[3] + 73 * RAF.o;
/** Masanın ön kenarındaki çizgi. */
export const masaOnu = () => 1022 + ustBosluk();
/** Kavanoza dokunuldu ya da bir kâsenin üstüne sürüklendi. */
export const kavanozda: { bas: (b: AnaBoya) => void; birak: (b: AnaBoya, kase: 0 | 1) => void; tutulur: () => boolean } = { bas: () => {}, birak: () => {}, tutulur: () => false };
const yarimlar = new Set<AnaBoya>();
export const kavanoz = new Map<AnaBoya, Parca>(ANA_BOYALAR.map((b) => {
  const p = new Parca('kavanoz-' + b, 145, 176, 8, { kirmizi: 'Kırmızı boya', sari: 'Sarı boya', mavi: 'Mavi boya', beyaz: 'Beyaz boya' }[b], 'hat-kavanoz', 14, (ic) => {
    const y = new Image(); y.src = resim['yarim-' + b]; y.alt = ''; y.style.cssText = 'position:absolute;left:0;top:0;width:100%;visibility:hidden'; ic.append(y);
  });
  ovalGolge(p); p.koy({ ...rafYeri(b), y: RAF.y + DOLAP, o: RAF.o }); p.el.dataset.boya = b;
  let t: { id: number; n: Nokta; x: number; y: number; oynadi: boolean } | undefined;
  p.el.addEventListener('pointerdown', (e) => { if (t || !kavanozda.tutulur()) return kavanozda.bas(b); hazirla(b); const n = nokta(e); t = { id: e.pointerId, n, x: p.durus.x, y: p.durus.y, oynadi: false }; p.el.setPointerCapture(e.pointerId); });
  p.el.addEventListener('pointermove', (e) => {
    if (!t || t.id !== e.pointerId) return; const n = nokta(e), dx = n.x - t.n.x, dy = n.y - t.n.y; if (!t.oynadi && Math.hypot(dx, dy) < 26) return;
    t.oynadi = true; p.el.style.zIndex = '12'; p.koy({ x: t.x + dx, y: t.y + dy });
  });
  const birak = (e: PointerEvent) => {
    if (!t || t.id !== e.pointerId) return; const { oynadi } = t; t = undefined; if (!oynadi) { if (e.type === 'pointerup') kavanozda.bas(b); return; }
    const n = { x: p.durus.x, y: p.durus.y + 40 }, i = kaseler.findIndex((k) => k.icinde(n, 70)); if (i >= 0) return kavanozda.birak(b, i as 0 | 1);
    void rafaDon(b);
  };
  p.el.addEventListener('pointerup', birak); p.el.addEventListener('pointercancel', birak);
  p.el.addEventListener('lostpointercapture', (e) => { if (t?.id !== e.pointerId) return; const { oynadi } = t; t = undefined; if (oynadi) void rafaDon(b); }); // öbür el karıştırmaya başlayınca kavanoz havada kalmaz
  return [b, p];
}));
export const rafaDon = (b: AnaBoya, ms = 460) => { const p = kavanoz.get(b)!; return p.git({ ...rafYeri(b), a: 0, o: RAF.o }, ms, 60).then(() => { p.el.style.zIndex = '8'; }); };
/** Dökülen kavanoz rafa yarım döner, az sonra masanın altından dolusu gelir. Çocuk beklemez: bu sırada basılan kavanoz hemen dolu sayılır. */
function dolu(b: AnaBoya, v: boolean) { const [tam, yarim] = kavanoz.get(b)!.ic.children as unknown as HTMLElement[]; tam.style.visibility = v ? '' : 'hidden'; yarim.style.visibility = v ? 'hidden' : ''; yarimlar[v ? 'delete' : 'add'](b); }
const dolum = new Map<AnaBoya, number>(), dolumNo = (b: AnaBoya) => { const n = (dolum.get(b) ?? 0) + 1; dolum.set(b, n); return n; };
function hazirla(b: AnaBoya) { dolumNo(b); dolu(b, true); const p = kavanoz.get(b)!; if (p.durus.y > RAF.y) p.koy({ y: RAF.y }); }
async function doldur(b: AnaBoya) {
  const p = kavanoz.get(b)!, n = dolumNo(b), git = (a: number, h: number, ms: number) => oynat(ms, (q) => { if (n === dolum.get(b)) p.koy({ y: ara(a, h, q) }); });
  await bekle(700); await git(RAF.y, RAF.y + DOLAP, 280); if (n !== dolum.get(b)) return; dolu(b, true); await git(RAF.y + DOLAP, RAF.y, 360);
}
/** Tur başında kavanozlar masanın altından gelir, tur sonunda iner. */
export function rafGelsin() { return Promise.all(ANA_BOYALAR.map(async (b, i) => { await bekle(i * 60); hazirla(b); const p = kavanoz.get(b)!; p.koy({ ...rafYeri(b), y: RAF.y + DOLAP, o: RAF.o, a: 0 }); await p.git({ y: RAF.y }, 420); })); }
export function rafInsin() { kavanoz.forEach((p, b) => { dolumNo(b); void p.git({ y: RAF.y + DOLAP }, 380); }); }
/** Seçilebilen kaplar sırayla yanar, göz gezer: kavanozlar adıyla, kâseler numarasıyla. */
export function parlat(...l: (AnaBoya | 0 | 1)[]) {
  const sira = (b: AnaBoya | 0 | 1) => (l.length > 1 ? l.indexOf(b) : -1); sahne.style.setProperty('--kac', String(Math.max(4, l.length)));
  kavanoz.forEach((p, b) => p.parla(l.includes(b), sira(b))); for (const i of [0, 1] as const) kaseler[i].parla(l.includes(i), sira(i));
}

/** Kavanoz havalanırken çocuğa yaklaşıp büyür, devrilip dökülür, rafa yarım döner; altındaki kâse de onu karşılamak için büyür. `once`: kâsede bekleyen boya. */
export async function dokul(b: AnaBoya, k: Kase, once: Boya) {
  const p = kavanoz.get(b)!, ad = once.length ? 'dok2' : 'dok1', klip = klipler[ad], { bas, son, birak } = bilgi.dokme[ad], KAT = ekran().telefon ? 1.2 : 1.1, yeri = (d: { x: number; y: number; a: number }) => ({ ...k.sahnede(d, KAT), a: d.a, o: k.yer.o * KAT });
  for (let i = 0; i < 8; i++) void klip.iste(i);
  hazirla(b); p.el.style.zIndex = '12'; const { x, y, o } = p.durus, h = yeri(bas);
  await oynat(330, (q) => { p.koy({ x: ara(x, h.x, q), y: ara(y, h.y, q) - Math.sin(q * Math.PI) * 90, a: ara(0, h.a, q), o: ara(o, h.o, q) + Math.sin(q * Math.PI) * 0.16 }); k.koy(0, 0, 0, ara(1, KAT, q)); }); const yeni = BOYA[b], eski = once.length ? renkOf(once) : yeni;
  await k.dok(klip, once.length ? [eski, yeni, yeni] : [yeni, yeni, yeni], () => p.goster(false), { i: birak, f: () => { dolu(b, false); p.koy(yeri(son)); p.goster(true); void rafaDon(b, 380).then(() => doldur(b)); void oynat(180, (q) => k.koy(0, 0, 0, ara(KAT, 1, q))); } }, 34);
  k.ciz(klip, klip.uzunluk - 1, true); klip.birak();
}

// --- kaşık
export const KASIK = { ...yer.kasik, a: -72 };
export const kasik = new Parca('kasik', 95, 321, 8, 'Kaşık', 'hat-kasik'); boyGolge(kasik, ['kasik'], () => KASIK); kasik.koy({ ...KASIK, y: KASIK.y + DOLAP }); kasik.el.dataset.parca = 'kasik';
/** Kaşığın sırtı: kâseye girerken yarı yolda döner, boyanın içinde bu yüzü görünür. */
const arka = new Parca('kasik-arka', 121, KASIK_BOY, 8, ''); arka.el.tabIndex = -1; arka.acik(false); arka.goster(false);
/** Masadan (0) kâsenin üstüne (1). `d`: kaşığın klipteki duruşu. */
export function kasikUcur(k: Kase, p: number, d: { x: number; y: number; a: number }) {
  const s = k.sahnede({ x: d.x, y: d.y - KALKIK }), b = KASIK_BOY / 321, x = ara(KASIK.x, s.x, p), y = ara(KASIK.y, s.y, p) - Math.sin(p * Math.PI) * 70, a = ara(KASIK.a, d.a, p), o = ara(KASIK.o, k.yer.o * b, p), don = Math.max(0.28, Math.abs(Math.cos(p * Math.PI)));
  kasik.koy({ x, y, a, o }); arka.koy({ x, y, a, o: o / b }); kasik.ic.style.transform = arka.ic.style.transform = `scaleX(${don})`; kasik.goster(p < 0.5); arka.goster(p >= 0.5);
}
export const arkaGizle = () => arka.goster(false);
export const kasikGelsin = () => { kasik.goster(true); return kasik.git(KASIK, 460); };
export const kasikInsin = () => kasik.git({ y: KASIK.y + DOLAP }, 380);

// --- fırça
const FW = 110, FH = 463, ucTuval = tuval(170, 715), ucGorsel = new Image(); ucGorsel.src = resim['firca-b'];
export const firca = new Parca('firca-s', FW, FH, 13, 'Fırça', 'hat-firca', 15, (ic) => { ucTuval[0].style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; ic.prepend(ucTuval[0]); });
firca.el.dataset.parca = 'firca'; firca.goster(false);
/** Kabın ağzı: fırçanın bu çizginin altında kalanı görünmez. `w`: yarı eni, `h`: ön kenarın sarkması. */
interface Agiz { x: number; y: number; w: number; h: number }
/** Fırçanın durduğu yer; `agiz` varsa ucu o kabın içindedir. */
export interface FircaEvi extends Nokta { a: number; o: number; agiz?: Agiz }
/** Fırçanın batırıldığı kap. Boyalı fırça orada bekler: ucu boyada, sapı kenara yaslı. */
export type Kap = AnaBoya | 0 | 1 | `c${0 | 1 | 2 | 3}` | 'su';
/** Çanakların ve bardağın içinde fırçanın durduğu yer. */
export const ekKap = new Map<Kap, () => FircaEvi>();
export function kapEvi(k: Kap): FircaEvi {
  const ek = ekKap.get(k); if (ek) return ek();
  if (typeof k === 'string') { const { x } = rafYeri(k as AnaBoya), y = RAF.y - 60 * RAF.o; return { x: x + 6 * RAF.o, y: y + 46 * RAF.o, a: -17, o: 0.9 * RAF.o, agiz: { x, y, w: 52 * RAF.o, h: 13 * RAF.o } }; }
  const c = kaseler[k as 0 | 1], yon = k ? 1 : -1, n = c.sahnede({ x: KASE.x - yon * 40, y: 712 }); return { x: n.x + c.kayma.x, y: n.y + 24, a: 41 * yon, o: 0.8, agiz: { x: n.x + c.kayma.x + yon * 18, y: n.y, w: 60, h: 8 } };
}
/** Boş fırça masada, kâğıdın altında yatar. */
export const FYAT: FircaEvi = { x: 1030, y: yer.firca.y, a: 92, o: yer.firca.o };
export const KIL: Rgb = [214, 152, 90]; // boyasız fırçanın ucu, kendi kıllarının rengi
export let uc: Nokta = { x: FYAT.x, y: FYAT.y };
const fircaMerkezi = (n: Nokta, a: number, o: number) => { const r = (a * Math.PI) / 180, d = (FH / 2 - 14) * o; return { x: n.x + Math.sin(r) * d, y: n.y - Math.cos(r) * d, a, o }; };
/** Fırçayı ucundan yerleştirir; bir kabın içindeyse ağzın altında kalanı kesilir. */
export function fircaUcu(n: Nokta, a = firca.durus.a, o = 1, agiz?: Agiz) {
  uc = n; const m = fircaMerkezi(n, a, o); firca.koy(m); if (!agiz) { firca.el.style.clipPath = ''; return; }
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), yerel = (x: number, y: number) => { const dx = (x - m.x) / o, dy = (y - m.y) / o; return `${(dx * c + dy * s + FW / 2).toFixed(1)}px ${(dy * c - dx * s + FH / 2).toFixed(1)}px`; };
  firca.el.style.clipPath = `polygon(${[yerel(agiz.x - 900, agiz.y - 1400), yerel(agiz.x + 900, agiz.y - 1400), yerel(agiz.x + 900, agiz.y), ...[1, 0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75, -1].map((u) => yerel(agiz.x + u * agiz.w, agiz.y + agiz.h * (1 - u * u))), yerel(agiz.x - 900, agiz.y)].join()})`;
}
/** 5–6 yaş: sırada boşalt düğmesi de var. */
let bosaltli = false; export function siraKur(v: boolean) { bosaltli = v; boyGolge(firca, ['firca-s', 'firca-b'], () => fircaMerkezi(FYAT, FYAT.a, FYAT.o)); masaYerlestir(); }
/** Çanaklar bu turda masada mı: fırçanın yeri ona göre değişir. */
let rafli = false, kasiksiz = false; export function rafaYer(v: boolean, serbest = false) { rafli = v; kasiksiz = serbest; masaYerlestir(); }
/** Çanaklar dar telefonun masasında, kaşığın yanında mı. */
export const darRaf = () => rafli && ekran().telefon && sagKenar() < 2080, kasikliDar = () => darRaf() && !kasiksiz;
let ucRengi = KIL; tazelenince(() => fircaRengi(ucRengi));
export function fircaRengi(r: Rgb) { ucRengi = r; const [, g] = ucTuval; g.globalCompositeOperation = 'copy'; g.drawImage(ucGorsel, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(r); g.fillRect(0, 0, 170, 715); }
export async function fircaGelsin() { firca.goster(true); await oynat(560, (p) => fircaUcu({ x: FYAT.x, y: ara(FYAT.y + DOLAP, FYAT.y, p) - Math.sin(p * Math.PI) * 120 }, FYAT.a + 26 * (1 - p), FYAT.o * (1 + 0.35 * (1 - p))), (p) => 1 - (1 - p) ** 2); }
export const fircaInsin = () => firca.git({ y: 1620 }, 420).then(() => firca.goster(false));
function fircaGit(h: FircaEvi, ms: number, yay = 0) { const b = { ...uc }, { a, o } = firca.durus; return oynat(ms, (p) => fircaUcu({ x: ara(b.x, h.x, p), y: ara(b.y, h.y, p) - Math.sin(p * Math.PI) * yay }, ara(a, h.a, p), ara(o, h.o, p))); }
/** Fırça kabın ağzından girer, boyayı alır; ucu içeride kalır. */
export async function batir(k: Kap, r: Rgb) {
  if (typeof k === 'string' && !ekKap.has(k)) hazirla(k as AnaBoya); const { y, a, o, agiz } = kapEvi(k), g = agiz!, dik = a * 0.35; await fircaGit({ x: g.x, y: g.y - 70, a: dik, o }, 300, 60);
  efekt('dok'); await oynat(170, (p) => fircaUcu({ x: g.x, y: ara(g.y - 70, y + 22, p) }, dik, o, g)); fircaRengi(r); void bekle(300).then(() => efektDur('dok')); await bekle(80);
}

// --- boşalt düğmesi (5–6 yaş)
export const BOSALT = { ...yer.bosalt };
export const bosalt = new Parca('bosalt', 148, 148, 10, 'Kâseyi boşalt', 'hat-bosalt'); bosalt.el.id = 'bosalt'; bosalt.koy({ ...BOSALT, o: 0.01 }); bosalt.goster(false);
let bosaltVar = false, dokulen: Rgb | undefined; const DOKULEN = [132, 208, 68] as const;
/** Düğmedeki kâseden akan boya `r` rengine döner: çizimin yalnız yeşili değişir, çizgisi ve camı kalır. */
function bosaltRengi(r: Rgb) {
  if (dokulen === r) return; dokulen = r; const i = new Image(); i.src = resim.bosalt; void i.decode().then(() => {
    if (dokulen !== r) return; const { naturalWidth: w, naturalHeight: h } = i, [c, g] = tuval(w, h, true); g.drawImage(i, 0, 0); const v = g.getImageData(0, 0, w, h), d = v.data;
    for (let n = 0; n < d.length; n += 4) { const q = Math.min(1, (d[n + 1] - d[n + 2]) / 140); if (q > 0.02) for (let k = 0; k < 3; k++) d[n + k] += q * (r[k] - DOKULEN[k]); } g.putImageData(v, 0, 0); c.style.width = '100%'; bosalt.ic.replaceChildren(c);
  });
}
/** `k`: boşalacak kâse; düğme onun içinden çıkıp yerine konar, içindeki boya (`r`) onunkidir. */
export function bosaltAcik(v: boolean, parla = false, k?: Kase, r?: Rgb) {
  bosalt.parla(v && parla); if (r) bosaltRengi(r); if (v === bosaltVar) return; bosaltVar = v; bosalt.acik(v);
  if (v) { if (k) bosalt.koy({ ...k.sahnede({ x: KASE.x, y: 700 }), o: 0.2 }); bosalt.goster(true); void bosalt.git(BOSALT, 420, 60); } else void bosalt.git({ o: 0.01 }, 180).then(() => { if (!bosaltVar) bosalt.goster(false); });
}

/** Ekran dönünce ya da boyu değişince masadakiler yeni yerlerine geçer. */
export function masaYerlestir() {
  yer = yerlesim(); const eskiY = RAF.y; Object.assign(RAF, { x: yer.raf, y: yer.rafY, o: yer.rafO }); kaseler.forEach((k, i) => { k.yer = { ...k.yer, x: yer.kase[i], o: yer.kaseO }; const { x, y, a, b } = k.kayma; k.koy(x, y, a, b); });
  kavanoz.forEach((p, b) => { if (Math.abs(p.durus.y - eskiY) < 1) p.koy({ ...rafYeri(b), o: RAF.o }); });
  const kasikta = Math.abs(kasik.durus.y - KASIK.y) < 1, yatiyor = Math.hypot(uc.x - FYAT.x, uc.y - FYAT.y) < 1; const dar = bosaltli ? (ekran().telefon ? telefonSira : genisSira) : undefined; Object.assign(KASIK, yer.kasik, dar?.kasik, kasikliDar() ? darKasik : undefined); Object.assign(BOSALT, yer.bosalt); Object.assign(FYAT, yer.firca, rafli ? (darRaf() ? (kasiksiz ? darSerbestSira : darRafSira) : ekran().telefon ? telefonRafSira : rafSira) : dar ? { x: dar.firca, o: dar.fircaO } : { x: 1030 });
  if (kasikta) kasik.koy(KASIK); if (yatiyor) fircaUcu({ x: FYAT.x, y: FYAT.y }, FYAT.a, FYAT.o); bosalt.koy({ x: BOSALT.x, y: BOSALT.y, o: bosaltVar ? BOSALT.o : 0.01 });
}

export const el = gorsel('el', 150, 60); el.id = 'el';

const damlaResmi = new Image(); damlaResmi.src = resim['bulut-damla'];
/** Kâsedeki boyalar, her biri kendi renginde küçük bir damla. */
export function tarifYaz(k: Kase, l: Boya) { k.damlalar(l.map((b) => { const [c, g] = tuval(240, 318); boyaCiz(g, damlaResmi, BOYA[b]); return c; }), ekran().telefon ? 776 : 832); } // telefonda kavanozlar kâsenin altını örter
