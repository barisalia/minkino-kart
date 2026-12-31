/** Biten resim kâğıttan çıkar, kendi şakasını yapar, odada kalır. Her canlı çocuğun yaptığı üç renktedir. */
import { Bukalemun } from './bukalemun';
import { Canli, canliYukle } from './canli';
import { BUKALEMUN, KABUK, KARELER, type KareliAd } from './canli-kareleri';
import { basili, buyu, elinde, govdesi, sahneye, type Kol } from './elinde';
import { siraSayisi } from './hat';
import { Iz, izHazir, lekeCiz } from './iz';
import { YUKARI, type Kagit, type ResimAdi } from './kagit';
import { ANA_BOYALAR, IZ_YUKARI, adimla, damlaDegdi, degdi, gecit, izOlur, siradaki, sonuc, type AnaBoya, type Boya } from './boya-karistir';
import { css, kalinCiz, kalinlik, karma, type Rgb } from './kase';
import { KELEBEK, Kelebek, kelebekYukle } from './kelebek';
import type { Kino, Kulak } from './kino';
import { BOYA, boyali, kavanoz, masaOnu, rafAgzi, rafOnu, rafSonu, renkOf } from './masa';
import { Paket } from './paket';
import { Parca, ara, bekle, cikis, ekran, herKare, oynat, sagKenar, sahne, tuval, ustBosluk, yumusak, type Nokta } from './sahne';
import { efekt, efektDur, sozVar, soyle, soylenen, type Soz } from './ses';

export type Canlanan = Kelebek | Canli;
export const canlilariYukle = (a: ResimAdi) => Promise.all([a === 'kelebek' ? kelebekYukle() : canliYukle(a), a === 'bukalemun' ? undefined : izHazir()]);
/** Kâğıttaki çizimin tam üstünde duran canlı: ilk karesi çizimle aynı yerdedir. */
export function kagitta(ad: ResimAdi, r: readonly Rgb[], kagit: Kagit): Canlanan {
  const k = ad === 'kelebek' ? new Kelebek(r, 10) : ad === 'bukalemun' ? new Bukalemun() : new Canli(ad, r, 10); kagitaKoy(k, kagit); return k;
}
export function kagitaKoy(k: Canlanan, kagit: Kagit) { const y = k instanceof Kelebek ? KELEBEK : KARELER[k.ad]!.kagit, n = kagit.sahnede(y); k.koy(n.x, n.y, y.w * kagit.durus.o, 0); }

// --- odada kalanlar
/** Kelebeklerle bulutun yuvaları Kino'nun kalkan kulaklarının ulaşmadığı yerlerdedir: telefonda solda kalan duvar, tablette ipin üstü, ikisinde de kâğıdın asıldığı ip. */
type Yuva = readonly [number, number, number];
function yuvalar(): { kelebek: readonly Yuva[]; bulut: { x: number; y: number; w: number } } {
  if (ekran().sol > 120) return { kelebek: [[-96, 448, 150], [1330, 62, 132], [-92, 600, 122]], bulut: { x: -92, y: 268, w: 164 } };
  return ustBosluk() > 45 ? { kelebek: [[108, 488, 150], [1330, 62, 132], [1530, 62, 124]], bulut: { x: 342, y: -4, w: 168 } } : { kelebek: [[1530, 62, 132], [1330, 62, 132], [106, 560, 120]], bulut: { x: 112, y: 456, w: 160 } };
}
/** Bukalemunun ipteki yeri: Kino ile mandalın arası. */
const IP = { x: 955, y: 122, w: 180 };
/** Masadaki dostların bastığı çizgi: telefonda masa dardır, ön kenarından taşmasınlar. */
const masaY = () => 1006 + Math.min(49, ustBosluk());
/** Kurbağanın ve salyangozun masadaki köşesi: kâğıdın altı boş fırçaya kalır. */
const KOSE = { get kurbaga() { return 1698 + yandaki(); }, get salyangoz() { return 1552 + yandaki(); } }, yandaki = () => Math.min(90, ekran().sol * 0.5);
const kelebekler: Kelebek[] = [], digerleri = new Map<KareliAd, Canli>();
let kacinci = 0;
function eskisiGider(ad: KareliAd) {
  const k = digerleri.get(ad); if (!k) return; k.mesgul = true; digerleri.delete(ad);
  if (ad === 'salyangoz') { k.yon = -1; k.dongu(KARELER.salyangoz!.yuru); } // döner, yürüyerek gider
  void (KARELER[ad]!.zipla ? k.zipla(() => ({ x: 2300, y: k.y }), 240, 900) : k.git(ad === 'bulut' || ad === 'bukalemun' ? { x: k.x, y: -300 } : { x: 2300, y: k.y }, ad === 'salyangoz' ? 2400 : 1300)).then(() => k.sil());
}
/** Çanaklar masanın önündeyken kurbağayla salyangoz arkalarına, kâğıdın köşesine çekilir; çanaklar inince önlerine döner. */
let geride = 0;
export async function dostlarGeri(v: boolean) {
  const no = ++geride; await Promise.all((['kurbaga', 'salyangoz'] as const).map(async (ad) => {
    let k = digerleri.get(ad); for (let t = 0; t < 4000 && k?.mesgul; t += 80) { await bekle(80); k = digerleri.get(ad); } if (!k || k.mesgul || no !== geride) return;
    const y = v ? (ekran().telefon ? 868 : 916) : masaY(), ben = k; if (Math.abs(k.y - y) < 2) return; ben.mesgul = true; if (v) ben.one(7); await (KARELER[ad]!.zipla ? ben.zipla(() => ({ x: ben.x, y }), 90, 420, { cabuk: true }) : ben.git({ x: ben.x, y }, 420)); if (!v) ben.one(ad === 'kurbaga' ? 9 : 8); ben.mesgul = false;
  }));
}
/** Odadaki canlıya dokunuldu mu; dokunulduysa kendi hareketini yapar. */
export function odadakineDokun(n: { x: number; y: number }) {
  const kon = kelebekler.find((k) => k && !k.ucuyor && Math.hypot(k.x - n.x, k.y - n.y) < 90);
  if (kon) { tepki(kon); return true; }
  const can = [...digerleri.values()].find((k) => !k.mesgul && Math.hypot(k.x - n.x, k.y - (k.ad === 'bulut' ? 0 : 60) - n.y) < 105); if (!can) return false;
  tepki(can); return true;
}
/** Dokunulan ya da üstüne boya sıçrayan dost: kelebek bir tur uçar, kurbağa zıplar, bulut ıkınır, salyangoz bakınır. */
function tepki(k: Canlanan, hafif = false) {
  if (k instanceof Kelebek) { if (k.ucuyor) return; const { x, y, w } = k; k.one(14); return void k.uc([{ x: x + 90, y: y - 130 }, { x: x + 230, y: y - 40 }, { x: x + 120, y: y + 90 }, { x, y }], w, 1900).then(() => k.one(3)); }
  if (k.mesgul) return; k.mesgul = true; efekt('kagit'); const b = KARELER[k.ad]!; const { x, y } = k; void (b.zipla ? k.zipla(() => ({ x, y }), 150) : k.oynatKlip((!hafif && b.ozel) || b.bekle)).then(() => { k.mesgul = false; });
}

// --- Kino silkinir: kulağındaki boya uçar, değdiği dostun boyasıyla karışır. Silkelenmeyi çocuk başlatır, boyanın kime uçacağını o seçer.
/** Dostların üç yerindeki boya, ekranda o an görünen renkleri ve kaç kez boyandıkları. */
const boyalar = new WeakMap<Canlanan, Boya[]>(), gorunen = new WeakMap<Canlanan, Rgb[]>(), vuruldu = new WeakMap<Canlanan, number>(), sonYer = new WeakMap<Canlanan, number>();
/** Damlanın düşeceği yer, denenme sırasıyla; ince gövdede, küçük göbekte değişen renk görülmez. */
const YER: Record<ResimAdi, readonly number[]> = { kelebek: [1, 0], kurbaga: [1, 0, 2], bulut: [1, 0, 2], salyangoz: [0, 2], bukalemun: [0] };
const adi = (k: Canlanan): ResimAdi => (k instanceof Kelebek ? 'kelebek' : k.ad);
/** Sol kulağın boyası duvardakilere, sağınki masadakilere uçar. */
const yani = (k: Canlanan): Kulak => (k instanceof Kelebek ? (k.x < 700 ? 0 : 1) : k.ad === 'bulut' || k.ad === 'bukalemun' ? 0 : 1);
/** Odadaki eski dostlar; `k` turun yeni canlısıdır. */
const dostlar = (k: Canlanan): Canlanan[] => [...kelebekler, ...digerleri.values()].filter((d) => d && d !== k && boyalar.has(d));
/** Çocuk seçmediyse: kulağın yanındaki, daha az boyanmış, en yakın eski dost. Yeni canlının renklerini çocuk seçti, kendiliğinden bozulmaz. */
function hedefSec(j: Kulak, k: Canlanan, kino: Kino, alinan: ReadonlySet<Canlanan>) {
  const hepsi = dostlar(k), bos = hepsi.filter((d) => !alinan.has(d)), l = bos.filter((d) => yani(d) === j), u = kino.kulakUcu(j), v = (d: Canlanan) => (vuruldu.get(d) ?? 0) * 1e4 + Math.hypot(d.x - u.x, d.y - u.y);
  return (l.length ? l : bos.length ? bos : hepsi).sort((a, b) => v(a) - v(b))[0] as Canlanan | undefined; // odada tek dost varsa iki damla da ona gider
}
/** Boya uçuşa göre döner: sivri ucu arkada kalır. */
async function damlaUcsun(d: Parca, u: Nokta, h: () => Nokta, ms: number, yay: number) {
  let ox = u.x, oy = u.y; d.koy({ ...u, a: 180 }); d.goster(true);
  await oynat(ms, (p) => { const n = h(), x = ara(u.x, n.x, p), y = ara(u.y, n.y, p) - 4 * yay * p * (1 - p); if (Math.hypot(x - ox, y - oy) > 2) d.koy({ x, y, a: (Math.atan2(ox - x, y - oy) * 180) / Math.PI }); ox = x; oy = y; }, (p) => p); d.el.remove();
}
/** Boyanın çarpıp dağıldığı kareler ve ortaları. */
const serpinti = new Paket('kino-sicra', 6), DAGILMA = [[102, 120], [141, 119], [166, 120], [178, 103]] as const, DAG_BAS = 7;
const serpintiYukle = () => Promise.all(DAGILMA.map((_, i) => serpinti.iste(DAG_BAS + i)));
async function dagilsin(yer: () => Nokta, r: Rgb, z = 15) {
  const [c, g] = tuval(serpinti.w, serpinti.h); c.className = 'sessiz'; Object.assign(c.style, { zIndex: String(z), transformOrigin: '0 0' }); sahne.append(c);
  for (const [i, [x, y]] of DAGILMA.entries()) {
    await serpinti.iste(DAG_BAS + i); const v = serpinti.al(DAG_BAS + i), n = yer(); if (!v) continue;
    g.globalCompositeOperation = 'copy'; g.drawImage(v[0], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(r); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; kalinCiz(g, v[1], kalinlik(4.6, 0.55), v[1].width, v[1].height);
    c.style.transform = `translate(${n.x}px,${n.y}px) scale(.55) translate(${-x}px,${-y}px)`; await bekle(75);
  }
  c.remove();
}
/** Kino'nun burnundan silkelediği boya kâğıdın sağındaki duvara yapışır, tur bitene kadar orada kalır; kulakları onu örtmez. */
let duvarIzi: HTMLElement | undefined, duvarSira = 0; const DUVAR = [330, 520, 230, 430];
export async function duvaraSicra(r: Rgb, n: Nokta) {
  const bos = Math.min(312, sagKenar() - 1668), sira = duvarSira++, en = 160 * Math.min(1, bos / 165), yer = { x: 1668 + bos / 2, y: DUVAR[sira % DUVAR.length] }, d = new Parca('bulut-damla', 74, 98, 14, 'Damla'); d.acik(false); d.goster(false); boyali(d, r); await Promise.all([bekle(30), izHazir()]); d.koy({ o: 0.9 });
  await damlaUcsun(d, n, () => yer, 760, 190); efekt('sicra'); await duvarTemiz(0); const c = lekeCiz(r, en, sira * 77); if (!c) return; // kâğıttaki lekelerle aynı boya, aynı çizgi
  const u = parseFloat(c.style.width) / 2, koy = (o: number) => { c.style.transform = `translate(${yer.x - u}px,${yer.y - u}px) scale(${o})`; }; c.className = 'sessiz'; Object.assign(c.style, { zIndex: '1', transformOrigin: '50% 50%' }); koy(0.5); sahne.append(c); duvarIzi = c; await oynat(260, (p) => koy(0.5 + 0.5 * Math.sin(p * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)), (p) => p);
}
/** Yeni resim gelirken duvardaki iz silinir. */
export async function duvarTemiz(ms = 420) { const c = duvarIzi; duvarIzi = undefined; if (!c) return; if (ms) await oynat(ms, (p) => { c.style.opacity = String(1 - p); }); c.remove(); }
/** Damla değen dost, işi (uçması, yürümesi) bitince kendi hareketini de yapar. */
async function sasirsin(k: Canlanan) { void buyu(k); for (let t = 0; t < 3000; t += 80) { if (!(k instanceof Kelebek ? k.ucuyor : k.mesgul)) return tepki(k, true); await bekle(80); } }
/** Boyanan yer önce damlanın rengini alır, sonra alttaki boyayla karışır. */
const gecis = new WeakMap<Canlanan, number[]>();
async function renkGecsin(k: Canlanan, yer: number, damla: Rgb, son: Rgb) {
  const r = gorunen.get(k)!, no = gecis.get(k) ?? [0, 0, 0], ben = ++no[yer]; gecis.set(k, no); const ver = (x: Rgb) => { r[yer] = x; k.boyan([...r]); }; ver(damla);
  await bekle(480); let adim = -1; await oynat(360, (p) => { const n = Math.round(p * 6); if (ben === no[yer] && n !== adim) { adim = n; ver(n === 6 ? son : karma(damla, son, n / 6)); } }, (p) => p);
}
/** Damla dosta değdi: değdiği yer iki boyanın karışımına döner. */
function degsin(k: Canlanan, damla: Boya) {
  efekt('sicra'); void dagilsin(() => govdesi(k), renkOf(damla)); const s = sonYer.get(k), y = YER[adi(k)], eski = boyalar.get(k)!, r = damlaDegdi(eski, damla, [...y.filter((x) => x !== s), ...y.filter((x) => x === s)]); vuruldu.set(k, (vuruldu.get(k) ?? 0) + 1); // her damla başka yerine
  if (r) { sonYer.set(k, r.yer); boyalar.set(k, eski.map((b, i) => (i === r.yer ? r.boya : b))); void renkGecsin(k, r.yer, renkOf(damla), renkOf(r.boya)); }
  void sasirsin(k);
}
/** Salyangozdan kopan damla, dostun bir yerini çocuğun bulduğu renge boyar; her damla başka yerine. */
async function renkVer(k: Canlanan, d: Canlanan, b: Boya) {
  const p = new Parca('bulut-damla', 74, 98, 14, 'Damla'), y = YER[adi(d)], yer = y[(y.indexOf(sonYer.get(d) ?? -1) + 1) % y.length], u = govdesi(k); p.acik(false); p.goster(false); boyali(p, renkOf(b)); p.koy({ o: 0.7 }); await Promise.all([bekle(30), serpintiYukle()]);
  await damlaUcsun(p, u, () => govdesi(d), 620, Math.max(30, Math.min(230, Math.min(u.y, govdesi(d).y) + ustBosluk() - 50))); efekt('sicra'); void dagilsin(() => govdesi(d), renkOf(b)); sonYer.set(d, yer); boyalar.set(d, boyalar.get(d)!.map((e, i) => (i === yer || d instanceof Bukalemun ? b : e))); void renkGecsin(d, yer, renkOf(b), renkOf(b)); void sasirsin(d); await bekle(250);
}
let silkinSoz = 0, davetSoz = 0;
/** Silkelenme açıkken dokunuşlar buraya gelir. */
let pencere: { dokun: (n: Nokta) => void; el?: Nokta; hedef: () => Nokta | undefined; kulak: () => readonly Kulak[]; dost: () => Nokta[] } | undefined;
export const silkinmeDokun = (n: Nokta) => pencere?.dokun(n);
/** Duran çocuğa el, boyalı kulağı gösterir; kulak sallanınca yumuşakça izler. */
export function silkinmeEl() { const p = pencere, h = p?.el && p.hedef(); if (!p?.el || !h) return; p.el = { x: ara(p.el.x, h.x, 0.07), y: ara(p.el.y, h.y, 0.07) }; return p.el; }
export const silkinmeDurumu = () => pencere && { kulak: pencere.kulak(), dost: pencere.dost(), el: pencere.el };
/**
 * Kino'nun boyalı kulakları. `ac`: bundan sonra kulağa, bir dosta ya da herhangi bir yere basmak silkeletir; dosta basılırsa boya ona uçar.
 * `sure`: çocuk basana ya da söz bitene kadar bekler. `basla`: boyalar kulaklar açıldıkça tek tek uçar. `bitti`: son damla da kondu.
 */
function silkinme(k: Canlanan, { kino, kulak }: Sahne) {
  const sira = ([0, 1] as const).filter((j) => kulak[j]) as Kulak[], kac = sira.length; if (!kac) return;
  const hedef = new Map<Kulak, Canlanan>(), alinan = new Set<Canlanan>(), isler: Promise<unknown>[] = []; let secildi = false, basladi = false, dedi = false, sabir = 3800, gecen = 0, sec = () => {}, bit = () => {};
  const secim = new Promise<void>((f) => { sec = f; }), bitti = new Promise<void>((f) => { bit = f; }); void serpintiYukle();
  // sol kulağın küçük damlaları duvardaki dostların arkasından, sağınkiler önünden düşer
  const damla = (j: Kulak, o: number, z = 14) => { const d = new Parca('bulut-damla', 74, 98, z, 'Damla'); d.acik(false); d.goster(false); boyali(d, renkOf(kulak[j]!)); d.koy({ o }); return d; };
  const damlalar = new Map(sira.map((j) => [j, { buyuk: damla(j, 0.8), kucuk: [damla(j, 0.5, j ? 14 : 2), damla(j, 0.4, j ? 14 : 2)] }]));
  const isik = (v: boolean) => { kino.isaretle(v ? [sira.includes(0), sira.includes(1)] : undefined); const l = dostlar(k); siraSayisi(l.length); l.forEach((d, i) => d.hat.yak(v, i)); }; // dokunulabilen dost kendi biçiminde beyaz ve pembe hatla, sırayla yanar
  const firlat = () => {
    const j = sira.shift(); if (j === undefined) return; const { buyuk, kucuk } = damlalar.get(j)!, u = kino.kulakUcu(j), dis = j ? 1 : -1, h = hedef.get(j) ?? hedefSec(j, k, kino, alinan), yay = (y: number, n: number) => Math.max(20, Math.min(n, Math.min(u.y, y) + ustBosluk() - 50)); // en tepede bile ekranda kalır
    efekt('sicra'); kino.kulakSil(j); kucuk.forEach((d, i) => void damlaUcsun(d, u, () => ({ x: u.x + dis * (150 + 130 * i), y: 1200 }), 900 + 140 * i, yay(u.y, 330 - 90 * i)));
    if (h) {
      alinan.add(h); isler.push(damlaUcsun(buyuk, u, () => govdesi(h), 740, yay(h instanceof Kelebek && h.ucuyor ? 110 : govdesi(h).y, (h.x > u.x) !== !!j ? 260 : 180)).then(() => degsin(h, kulak[j]!)));
      if (!dedi && silkinSoz < 2) { dedi = true; void (async () => { for (let t = 0; t < 2000 && sozVar(); t += 60) await bekle(60); if (!sozVar()) { silkinSoz++; void soyle('kulak-silkin'); } })(); }
    } else if (sira.length) isler.push(damlaUcsun(buyuk, u, () => ({ x: u.x + dis * 260, y: 1200 }), 800, yay(u.y, 180)));
    else isler.push(damlaUcsun(buyuk, u, () => kino.burun, 700, yay(kino.burun.y, 170)).then(() => { efekt('sicra'); void kino.sicra(renkOf(kulak[j]!), 6); if (!soylenen().includes('kulak-silkin')) void soyle('burnum-boyandi'); })); // odada başka dost yok: kendi boyası kendi burnuna konar
    if (!sira.length) { kino.silkinince = undefined; pencere = undefined; void Promise.all(isler).then(() => bit()); }
  };
  const dokun = (n: Nokta) => {
    const uzak = (d: Canlanan) => Math.hypot(govdesi(d).x - n.x, govdesi(d).y - n.y), d = [...dostlar(k), k].filter((x) => uzak(x) < Math.max(95, x.w * 0.32)).sort((a, b) => uzak(a) - uzak(b))[0] as Canlanan | undefined, bos = sira.filter((j) => !hedef.has(j));
    let j: Kulak | undefined; if (d) { j = bos.includes(yani(d)) ? yani(d) : bos[0] ?? sira[0]; hedef.set(j, d); void buyu(d); } else j = kino.yakinKulak(n);
    if (!basladi && j !== undefined && sira.includes(j)) { sira.splice(sira.indexOf(j), 1); if (d || dostlar(k).length) sira.unshift(j); else sira.push(j); } // odada kimse yoksa dokunduğu kulağın boyası sona kalır, burna o konar
    secildi = true; sec();
  };
  return {
    bitti, secim, hedefte: (d: Canlanan) => [...hedef.values()].includes(d), get basladi() { return basladi; },
    ac() { const p: typeof pencere = pencere = { dokun, hedef: () => (sira.length ? kino.kulakIci(sira[0]) : undefined), kulak: () => sira, dost: () => dostlar(k).map(govdesi) }; isik(true); void bekle(800).then(() => { if (!basladi && sira.length) p.el = kino.kulakIci(sira[0]); }); },
    /** "Kulağıma dokun, silkeleneyim!" yalnız ilk iki seferde söylenir. */
    davet: () => (davetSoz < 2 ? (davetSoz++, soyle('kulak-salla').then(() => bekle(1500))) : Promise.resolve()),
    async sure(soz: Promise<unknown>) { await Promise.race([secim, soz]); if (!secildi) await Promise.race([secim, this.davet()]); },
    /** `hepsi`: tek savurmada iki kulağın boyası birlikte uçar (bulutun damlası Kino'yu bir kez silkeler). */
    basla(kendi: () => void = () => void kino.silkin(kac), hepsi = false) {
      if (hepsi && sira.length) { kino.silkinince = () => { while (sira.length) firlat(); }; sabir = 3800; gecen = 0; }
      if (basladi) { if (hepsi) kendi(); return; } basladi = true; if (pencere) pencere.el = undefined; isik(false); if (!hepsi) kino.silkinince = firlat; kendi();
      void (async () => { let once = kac; while (sira.length) { await bekle(100); gecen += 100; if (sira.length < once) { once = sira.length; gecen = 0; sabir = 900; } if (gecen >= sabir) firlat(); } })(); // o kare hiç çizilmezse boya kulakta kalmaz
    },
  };
}
/** Burnuna konan canlıyı Kino'nun yüzüyle birlikte taşır. */
const burunda = (k: Canlanan, kino: Kino, alt: number) => herKare(() => k.koy(ara(k.x, kino.burun.x, 0.5), ara(k.y, kino.burun.y + alt, 0.5)));
/** Canlı burnuna konar (`yol`, `ms` sürer): Kino daha o gelirken şaşı bakar, içini çeker, hapşırır. Canlı bir saniye kadar gözlerinin altında durur, patladığı anda fırlar. */
const hapsirt = async (k: Canlanan, kino: Kino, alt: number, yol: Promise<unknown>, ms: number) => { const patladi = bekle(ms - 420).then(() => new Promise<void>((f) => void kino.hapsir(420, f))); await yol; const birak = burunda(k, kino, alt); await patladi; birak(); k.koy(kino.burun.x, kino.burun.y + alt); efekt('hapsu'); }; // başı öne inen karede de burnundadır, oradan fırlar
/** Kino'nun karşılıkları sırayla gelir, aynısı art arda olmaz: kollarını açar, şaşırır, burnu gıdıklanır, hapşırır, kolları havada sevinir. Kulakları yalnız sonuncusunda kalkar. */
const TEPKI: readonly ((k: Kino) => unknown)[] = [(k) => k.tepki('kollar'), (k) => k.tepki('sasir'), (k) => { let dur = false; void k.gidiklan(() => dur, true); void bekle(900).then(() => { dur = true; }); }, (k) => k.tepki('sasir'), (k) => k.sevin(), (k) => k.tepki('kollar'), (k) => k.hapsir(160, () => { efekt('hapsu'); void asili?.salla(1100, 3); })];
/** Sözü de döner: iki karşılıkta bir duyulur. */
const KIKIR: readonly Soz[] = ['kulak-kikir', 'bak-suna', 'cok-komik', 'vay-canina', 'bir-daha']; let tepkiNo = 0, kikirNo = 0, gulus = 0, asili: Kagit | undefined;
const kikirda = () => { if (!sozVar()) void soyle(KIKIR[kikirNo++ % KIKIR.length]); };
export function gulsun(kino: Kino) { if (!kino.mesgul) TEPKI[tepkiNo++ % TEPKI.length](kino); if (gulus++ % 2 === 0) kikirda(); }
/** Başına konunca bir an çöker. `pay`: konan canlı ekranın üstüne taşmasın diye çökük kalır. */
const coksun = (kino: Kino, pay = 0) => void kino.egil(pay + 18, 110).then(() => kino.egil(pay, 190));
const sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), uzaklik = (a: Nokta, b: Nokta) => Math.hypot(a.x - b.x, a.y - b.y);

/** Canlı kaçınca kâğıt bomboş asılı kalır ve arkasından sallanır; sahnenin sonunda yukarı çekilir. */
const kagitGitsin = (kagit: Kagit) => kagit.git({ ...YUKARI }, 520);
/** `renk`: canlının üç rengi, `karisik`: bulutun damlasının boyası. */
export interface Sahne { kagit: Kagit; kino: Kino; renk: readonly Rgb[]; karisik: Boya; /** Canlının üç yerindeki boya. */ boya: readonly Boya[]; /** Kino'nun kulaklarındaki boya. */ kulak: readonly (Boya | undefined)[]; /** Üç rengi de çocuk buldu: iz ve odadaki dostlar o renklere boyanır. */ yeni: boolean }
type Silkinme = ReturnType<typeof silkinme>;
/** Canlının sahnesi: `gir` kendi şakasıyla başlar, sonra çocuk oynar (`git`, `kendi`), `eve` odadaki yerine gider. */
interface Perde { gir: (sil: Silkinme) => Promise<unknown>; soz: Soz; davet: Soz; git: Kol['git']; kendi: Kol['kendi']; /** Odadaki dosta dokunulunca. */ dosta?: (d: Canlanan) => Promise<unknown>; /** Odadaki yerine gider; `salyangoz`da yerine varınca çözülür. */ eve: (sil: Silkinme) => unknown; /** Bıraktığı boya: masadaki, kâğıt kalkmadan silinir. */ iz?: Iz; /** Kulaklar şakanın içinde silkelendi. */ silkindi?: boolean }
/** `yerinde`: canlı masadaki yolundan çekildi, fırçayla kaşık gelebilir. */
export async function cikar(k: Canlanan, s: Sahne): Promise<{ yerinde: Promise<unknown> }> {
  const { kagit, kino } = s, sil = silkinme(k, s); boyalar.set(k, [...s.boya]); gorunen.set(k, [...s.renk]); asili = kagit; k.goster(true); k.one(14); kagit.ac(false); efekt('canlan'); sahneye(k); if (!(k instanceof Bukalemun)) { kagit.goster(false); void kagit.salla(1500, 3.2); void kino.sevin(); }
  for (const o of kelebekler) if (o && !o.ucuyor) { o.cirp(24); void bekle(1500).then(() => { if (!o.ucuyor) o.cirp(0); }); } // odadakiler sevinir
  if (!(k instanceof Kelebek)) { eskisiGider(k.ad); digerleri.set(k.ad, k); k.mesgul = true; } if (!(k instanceof Bukalemun)) void soyle(k instanceof Kelebek ? 'canlandi' : (`canlandi-${k.ad}` as Soz));
  const p = k instanceof Kelebek ? kelebek(k, s) : k instanceof Bukalemun ? bukalemun(k, s) : k.ad === 'kurbaga' ? kurbaga(k, s) : k.ad === 'bulut' ? bulut(k, s) : salyangoz(k, s); await p.gir(sil);
  const soz = p.soz && soyle(p.soz).then(() => bekle(150)); if (sil && !p.silkindi) { sil.ac(); await sil.sure(soz); sil.basla(); await sil.bitti; await bekle(350); } // önce boyalı kulaklar çağırır, sonra canlı: aynı anda tek yer
  await elinde(k, { git: p.git, kendi: p.kendi, dost: (n) => dostaDokun(n, k, p.dosta) }, p.davet, sil && !p.silkindi ? 2600 : 0); const yerinde = Promise.resolve(p.eve(sil)); await p.iz?.sil(); await kagitGitsin(kagit); void bekle(2600).then(() => k.odada()); return { yerinde }; // odada: yerine varınca
}
/** Oyun sürerken odadaki eski dosta dokunuldu. */
function dostaDokun(n: Nokta, k: Canlanan, f?: Perde['dosta']) { const d = dostlar(k).find((x) => uzaklik(govdesi(x), n) < Math.max(80, x.w * 0.42)); if (!d) return false; d.hat.bas(); void buyu(d); if (f) void f(d); else tepki(d); return true; }

/** Kâğıda dönünce kelebeğin konduğu yer. */
const KAGITTA = { x: 1324, y: 440 };
function kelebek(k: Kelebek, { kino, kagit, renk }: Sahne): Perde {
  const iz = new Iz(kagit, 'baski'); let konus = 0, egik = 0;
  /** Kâğıda konar, hafifçe yana yatar; ıslak kanatlarının izi tam altında kalır, uçunca görünür. */
  const egilsin = () => oynat(170, (p) => k.koy(k.x, k.y, k.w, egik * p)), bassin = async () => { egik = [-9, 12, 4, -14][konus++ % 4]; await egilsin(); iz.bas(k.baski(), k, k.w, egik); };
  const BURUN = 26, burna = () => ({ x: kino.burun.x, y: kino.burun.y + BURUN }), sure = (h: Nokta) => sinirla(uzaklik(k, h) * 1.05, 420, 1050); let kacinci_ = 0;
  /** Hapşırık savurur: döne döne kâğıda gider. */
  const savrul = async (yol: Promise<unknown>, ms: number) => { await hapsirt(k, kino, BURUN, yol, ms); await k.uc([{ x: 900, y: 70 - Math.min(20, ustBosluk()) }, { x: 1230, y: 640 }, KAGITTA], 330, 1300, undefined, 3, cikis); await bassin(); void kagit.salla(900, 2); };
  return {
    soz: 'burun', davet: 'elinde-kelebek', iz,
    async gir() {
      k.cirp(24); const n = { x: k.x, y: k.y }, w = k.w; await oynat(620, (p) => k.koy(n.x, n.y - 46 * p - Math.sin(p * Math.PI * 2) * 10, w * (1 + 0.05 * Math.sin(p * Math.PI)))); // kâğıttan kopar, arkasında bembeyaz kâğıt kalır
      // uçuşu üst kanatların rengine göre değişir: sıcak renk hızlı ve taklalı, soğuk renk geniş dalgalı, açık renk tüy gibi
      const [r, , b] = renk[0], acik = Math.min(...renk[0]) > 110, sicak = r > b, son = burna(), yol = acik ? [{ x: 1500, y: 170 }, { x: 1180, y: 330 }, { x: 960, y: 130 }, son] : sicak ? [{ x: 1600, y: 330 }, { x: 1240, y: 130 }, { x: 900, y: 420 }, son] : [{ x: 1690, y: 480 }, { x: 1320, y: 130 }, { x: 960, y: 620 }, son];
      const ms = acik ? 2500 : sicak ? 1900 : 2300; await savrul(k.uc(yol, 112, ms, burna, sicak && !acik ? 2 : 0), ms);
    },
    async git({ n, ad, boya }) {
      const w = ad === 'kino' ? 160 : ad === 'kavanoz' ? 150 : ad === 'duvar' ? 200 : ad === 'masa' ? 250 : 310, hedef = () => { if (ad === 'kino') return { x: kino.tepe.x, y: kino.tepe.y - 14 }; if (boya) return { x: rafAgzi(boya).x, y: rafAgzi(boya).y - 44 }; const h = basili() ?? n; return { x: sinirla(h.x, 40, 1880), y: sinirla(h.y, 70, 1000) }; }, h = hedef();
      await k.uc([{ x: (k.x + h.x) / 2 + (h.y > k.y ? 90 : -90), y: Math.max(80, Math.min(k.y, h.y) - 90) }, h], w, sure(h), hedef, kacinci_++ % 3 === 2 ? 1 : 0);
      if (ad !== 'kino' && !boya && basili()) await k.izle(basili, w); if (ad === 'kino') coksun(kino); else if (boya) { efekt('cam'); void kavanoz.get(boya)!.salla(); } else if (ad === 'kagit') { await bassin(); void kagit.salla(900, 2.2); } gulsun(kino);
    },
    async kendi(kac) {
      const { x, y, w, a } = k; if (kac % 3 === 0) { await k.uc([{ x: x + 170, y: Math.max(90, y - 130) }, { x: x - 20, y: Math.max(70, y - 250) }, { x: x - 170, y: Math.max(90, y - 110) }, { x, y }], w, 1050, undefined, 2); if (a) await egilsin(); return gulsun(kino); } // takla atar, izinin tam üstüne döner
      if (kac % 3 === 1) { const ms = sure(kino.burun) + 200; await savrul(k.uc([{ x: ara(x, 673, 0.5), y: 120 }, burna()], 112, ms, burna), ms); return kikirda(); }
      gulsun(kino); await k.uc([{ x: 960, y: 330 }, { x: 640, y: 560 }, { x: 330, y: 300 }, { x: 600, y: 80 }, { x: 930, y: 260 }, kino.tepe], 140, 1700, () => ({ x: kino.tepe.x, y: kino.tepe.y - 14 })); coksun(kino); // Kino'nun başında döner
    },
    eve(sil) {
      const YUVA = yuvalar().kelebek; let i = kelebekler.length < YUVA.length ? kelebekler.length : kacinci % YUVA.length; if (kelebekler[i] && sil?.hedefte(kelebekler[i])) i = (i + 1) % YUVA.length; const y = YUVA[i], eski = kelebekler[i]; kacinci++; kelebekler[i] = k; // boya bekleyen dost odada kalır
      if (eski) void eski.uc([{ x: eski.x + 200, y: 100 }, { x: 500, y: -260 }], eski.w, 1800).then(() => eski.sil());
      void k.uc([{ x: ara(k.x, y[0], 0.4), y: 110 }, { x: y[0], y: y[1] }], y[2], 1500).then(() => k.one(3));
    },
  };
}
/** Canlıdan akan boyalar: çocuğun renklerini yaptığı boyaların kendisi. Üst üste gelince yine karışır, yeni renk çıkar; beyaz kâğıtta görünmeyen beyaz akmaz. */
const akan = (b: readonly Boya[]): Boya[] => { const l = [...new Set(b.flat())].filter((x) => x !== 'beyaz').map((x): Boya => [x]); return l.length > 1 ? l : [...l, ...b].slice(0, 3); };
/** Zıplayacağı yer çocuğun dokunduğu yerdir: masa, kavanozun üstü, kâğıt, Kino'nun başı; kendisine dokununca bir kez de Kino'nun burnu. */
function kurbaga(k: Canli, { kino, kagit, boya: boyasi }: Sahne): Perde {
  const iz = new Iz(kagit, 'leke'), boyalari = akan(boyasi); let no = 0;
  /** Masada kavanozların önüne değil, en yakınının kapağına konar. */
  const kap = (x: number): AnaBoya | undefined => (x < rafSonu() + 90 ? [...ANA_BOYALAR].sort((a, b) => Math.abs(rafAgzi(a).x - x) - Math.abs(rafAgzi(b).x - x))[0] : undefined);
  const BURUN = 92, W = 150, BAS = 172, /** Kâğıdın yanında, Kino'yla arasında boş kalan yer. */ YANI = 905; let birak: (() => void) | undefined; const kalk = () => { birak?.(); if (birak) void kino.egil(0, 260); birak = undefined; }, masaya = (x: number, y = 985) => { const h = { x: sinirla(x, 110, 1810), y, w: ara(270, 340, (y - 890) / 100) }; return () => h; };
  const burna = async () => { kalk(); await hapsirt(k, kino, BURUN, new Promise<void>((kondu) => void k.zipla(() => ({ x: kino.burun.x, y: kino.burun.y + BURUN, w: W, havada: true }), 230, 620, { cabuk: true, kondu })), 790); await k.zipla(masaya(1230), 300, 780, { firla: true, kondu: () => efekt('kagit') }); };
  const basina = async () => { kalk(); const pay = Math.max(0, 40 - ustBosluk()), h = () => ({ x: kino.tepe.x, y: kino.tepe.y + 22 }); await k.zipla(() => ({ ...h(), w: BAS, havada: true }), 190, 620, { cabuk: true, kondu: () => { birak = herKare(() => { const n = h(); k.koy(n.x, n.y); }); efekt('kagit'); coksun(kino, pay); } }); };
  return {
    soz: 'son-kurbaga', davet: 'elinde-kurbaga', iz,
    async gir() { k.zemin = 985; k.yerde = 0; k.golgeli(true); await bekle(420); const dolu = digerleri.has('salyangoz'); await k.zipla(masaya(dolu ? 1210 : 1330), 170, 600, { kondu: () => efekt('kagit') }); await burna(); }, // salyangozun önüne konmaz
    async git({ n, ad, boya: b }) {
      const boya = b ?? (ad === 'masa' || ad === 'duvar' ? kap(n.x) : undefined), uzak = Math.abs(n.x - k.x), ms = sinirla(380 + uzak * 0.3, 420, 720), yay = Math.min(130 + uzak * 0.1, Math.max(50, (k.y + n.y) / 2 - 190 + ustBosluk())); // ekranın üstünden çıkmaz
      if (ad === 'kino') await basina(); else if (boya) { kalk(); const p = kavanoz.get(boya)!; await k.zipla(() => ({ x: rafAgzi(boya).x, y: rafAgzi(boya).y + 14, w: 170, havada: true }), yay, ms, { cabuk: true, kondu: () => { efekt('cam'); void p.salla(); } }); }
      else if (ad === 'kagit') { kalk(); const h = { x: sinirla(n.x, 1140, 1505), y: sinirla(n.y + 130, 470, 830), w: 320, havada: true }; await k.zipla(() => h, yay, ms, { cabuk: true, kondu: () => { efekt('sicra'); iz.damla({ x: sinirla(h.x, 1175, 1475), y: Math.min(h.y - 40, 715) }, boyalari[no++ % boyalari.length], 330); void kagit.salla(1300, 3.4); } }); await k.git({ x: h.x, y: h.y + 50 }, 420); await k.zipla(masaya(YANI), 150, 520, { firla: true, kondu: () => efekt('kagit') }); } // kâğıda yapışır, biraz kayar, yanına atlar: lekesi açıkta kalır
      else { kalk(); await k.zipla(masaya(n.x, ad === 'masa' ? sinirla(n.y + 30, 890, 1005) : 985), yay, ms, { cabuk: true, kondu: () => efekt('kagit') }); } gulsun(kino);
    },
    async kendi(kac) { if (kac % 3 === 1) { await burna(); return kikirda(); } if (kac % 3 === 2) { await basina(); return gulsun(kino); } const havada = !k.yerde, h = { x: k.x, y: k.y, havada }; birak?.(); await k.zipla(() => h, Math.min(330, h.y - 230 + ustBosluk()), 760, { cabuk: true, kondu: () => efekt('kagit') }); if (birak) await basina(); gulsun(kino); }, // olduğu yerde çok yükseğe
    eve() { kalk(); void k.zipla(() => ({ x: KOSE.kurbaga, y: masaY(), w: 158 }), 240, 800, { kondu: () => { efekt('kagit'); k.one(9); k.mesgul = false; } }); },
  };
}
/** Damlasını dokunulan yere bırakır: kâğıt, masa, Kino'nun burnu ya da kulağı o renge boyanır; her damla başka boyadır, üst üste gelen iki damla karışır. */
function bulut(k: Canli, s: Sahne): Perde {
  const { kagit, kino, karisik } = s, boyalari = akan(s.boya), iz = new Iz(kagit, 'masali'), W = 260; let no = 0;
  const tepe = (w: number) => 0.448 * w - Math.min(40, ustBosluk()); // yukarı fırlayınca ekrandan taşmayan en yüksek yeri
  /** Damla bulutun altından kopar, `h`ye düşer. */
  const dussun = async (x: number, h: () => Nokta, b: Boya, degdi: (n: Nokta) => void) => { const d = new Parca('bulut-damla', 74, 98, 15, 'Damla'), alt = k.y + 58; d.acik(false); boyali(d, renkOf(b)); d.koy({ x, y: alt, o: 0.3 }); await oynat(150, (p) => d.koy({ o: ara(0.3, 1, p), y: ara(alt + 10, alt + 46, p) })); const y = alt + 46; await oynat(sinirla((h().y - y) * 0.75, 90, 420), (p) => { const n = h(); d.koy({ x: ara(x, n.x, p), y: ara(y, n.y, p) }); }, (p) => p * p); d.el.remove(); degdi(h()); };
  const bosalt = (hizli: boolean, f: () => Promise<unknown>) => new Promise<void>((t) => void k.oynatKlip(hizli ? [40, 73, 24] : [34, 73, 15], { i: 58, f: () => { efekt('sicra'); void f().then(() => t()); } })); // 58: yukarı fırladığı kare
  const boya = () => boyalari[no++ % boyalari.length];
  const yere = (n: Nokta, b: Boya) => { const kagitta_ = n.x > 960 && n.x < 1680 && n.y < 889, y = kagitta_ ? { x: sinirla(n.x, 1085, 1560), y: sinirla(n.y, Math.max(300, k.y + 150), 735) } : { x: sinirla(n.x, 120, 1800), y: sinirla(n.y, 880, masaOnu() - 56) }; return dussun(y.x, () => y, b, () => { efekt('sicra'); iz.damla(y, b, kagitta_ ? 270 : 230, !kagitta_); void dagilsin(() => y, renkOf(b), kagitta_ ? 5 : 1); if (kagitta_) void kagit.salla(900, 2); }); };
  const gel = (x: number, y: number, w = W) => k.git({ x: sinirla(x, 120, 1800), y: Math.max(tepe(w), y), w }, sinirla(uzaklik(k, { x, y }) * 0.9, 220, 700), yumusak, 8);
  return {
    soz: 'son-bulut', davet: 'elinde-bulut', silkindi: true, iz,
    // Kino'nun üstüne süzülür, ıkınır, burnuna kocaman bir damla bırakır; damla iki renginin karışımıdır
    async gir(sil) {
      await bekle(420); void k.git({ x: 1290, y: 318, w: 420 }, 800, yumusak, 14); await bekle(700);
      if (sil) { sil.ac(); void sil.secim.then(() => sil.basla()); void bekle(500).then(async () => { for (let t = 0; t < 2000 && sozVar() && !sil.basladi; t += 60) await bekle(60); if (!sozVar() && !sil.basladi) void sil.davet(); }); } // damla düşmeden önce Kino sakindir, çocuk o arada silkeletebilir
      for (let t = 0; t < 2600 && kino.mesgul; t += 60) await bekle(60); // sevinirken havaya kalkan kulakları buluta değmesin
      const y = Math.max(48, tepe(W)), egik = Math.max(0, 0.448 * W - 40 - ustBosluk()); void bekle(300).then(() => kino.egil(egik, 800)); await k.git({ x: 668, y, w: W }, 1250, yumusak, 14); // yer yoksa Kino masanın arkasına çömelir
      await bosalt(false, () => dussun(668, () => ({ x: kino.burun.x, y: kino.burun.y - 6 }), karisik, () => { efekt('sicra'); void kino.sicra(renkOf(karisik), 6); sil?.basla(() => {}, true); })); await sil?.bitti;
      while (soylenen().includes('kulak-silkin')) await bekle(60); void bekle(200).then(() => kino.egil(0, 700)); void k.git({ x: 1324, y: 304, w: 330 }, 900, yumusak, 12);
    },
    async git({ n, ad, boya: b }) {
      const r = boya(); if (ad === 'kino') {
        const j = kino.kulakta(n), h = () => (j === undefined ? { x: kino.burun.x, y: kino.burun.y - 6 } : kino.kulakIci(j)), pay = Math.max(0, tepe(W) + 24 - (h().y - 200)); if (pay) void kino.egil(Math.min(90, pay), 300); await gel(h().x, h().y - 230);
        await bosalt(true, () => dussun(h().x, h, r, () => { efekt('sicra'); if (j === undefined) void kino.sicra(renkOf(r), 6); else { kino.kulagaSur(j, renkOf(r), h()); gulsun(kino); } if (j !== undefined) kikirda(); else if (!sozVar()) void soyle('burnum-boyandi'); })); return void kino.egil(0, 400);
      }
      if (b) { const a = rafAgzi(b); await gel(a.x, a.y - 330); await bosalt(true, () => dussun(a.x, () => a, r, () => { efekt('dok'); void kavanoz.get(b)!.salla(); void dagilsin(() => ({ x: a.x, y: a.y - 20 }), renkOf(r)); })); return gulsun(kino); }
      await gel(n.x, Math.min(n.y - 250, 470)); await bosalt(true, () => yere(n, r)); gulsun(kino);
    },
    async kendi(kac) {
      if (kac % 3 === 1) return this.git({ n: { x: kino.burun.x, y: kino.burun.y }, ad: 'kino' }); if (kac % 3 === 2) { const { x, y, w } = k; await k.git({ x, y: y + 20, w: w * 1.22 }, 170); await k.git({ x, y: Math.max(tepe(w), y - 50), w: w * 0.9 }, 170); await k.git({ x, y, w }, 260); return gulsun(kino); } // kabarıp iner
      const x = k.x > 940 ? sinirla(k.x, 1230, 1420) : sinirla(k.x, 330, 800); await gel(x, x > 940 ? 298 : 190, 320); await bosalt(true, () => Promise.all([-125, 0, 125].map((d, i) => bekle(i * 110).then(() => yere({ x: x + d, y: [610, 700, 560][i] }, boya()))))); gulsun(kino); // üç damla birden
    },
    eve() { void kino.egil(0, 300); void k.git(yuvalar().bulut, 1500, yumusak, 12).then(() => { k.one(3); k.mesgul = false; }); },
  };
}
/** Kino'nun burnunu yalar; sonra çocuk hangi kavanoza dokunursa onu yalar, renk değiştirir. Kendisine dokununca hapşırır, kıkırdar, kaybolur. */
function bukalemun(k: Bukalemun, { kino, boya: [arka] }: Sahne): Perde {
  let ic: Boya = arka; const boyandi = (b: Boya) => { ic = b; boyalar.set(k, [b, b, b]); gorunen.set(k, [renkOf(b), renkOf(b), renkOf(b)]); };
  const burnunu = async () => { let dur = false; k.yon = 1; await k.yala(() => kino.burun, () => { efekt('sicra'); void kino.gidiklan(() => dur, true); }); void bekle(700).then(() => { dur = true; }); };
  return {
    soz: 'son-bukalemun', davet: 'elinde-bukalemun', gir: async () => { await bekle(150); await burnunu(); },
    async git({ n, ad, boya: b }) {
      if (ad === 'kino') { await burnunu(); return kikirda(); }
      if (b) { const a = rafAgzi(b), y = degdi(ic, [b])!, yeni: Boya = sonuc(y).id === 'camur' || renkOf(y) === renkOf(ic) ? [b] : y; k.yon = 1; await k.yala(() => a, () => { efekt('dok'); void kavanoz.get(b)!.salla(); }, BOYA[b]); await k.renklen(BOYA[b], renkOf(yeni)); boyandi(yeni); return gulsun(kino); }
      const x = sinirla(n.x, 1190, 1460), y = sinirla(n.y + k.w * 0.25, 470, 850); k.yon = x > k.x + 6 ? -1 : 1; const [i, j] = KARELER.bukalemun!.yuru!; k.dongu([i, j, 26]); await k.git({ x, y }, sinirla(uzaklik(k, { x, y }) * 2.4, 350, 900), (p) => p); k.dongu(); gulsun(kino); // kâğıtta gezer
    },
    async kendi(kac) {
      if (kac % 3 === 0 && renkOf(ic) !== renkOf(['beyaz'])) { const [h, patla, son] = BUKALEMUN.hapsir; await k.oynatKlip([h + 11, son, 22], { i: patla, f: () => { const r = renkOf(ic); efekt('hapsu'); void k.bosal(renkOf(['beyaz'])); boyandi(['beyaz']); void burnaUcsun(r, k.agiz, kino); } }); return; }
      if (kac % 3 === 1 || kac % 3 === 0) { const [a, z] = KARELER.bukalemun!.ozel!; gulsun(kino); return k.oynatKlip([a, z, 20]); }
      await oynat(260, (p) => k.gizle(p)); await bekle(260); if (!sozVar()) void soyle('goruyorum'); await k.git({ x: k.x + (k.x > 1324 ? -90 : 90), y: k.y }, 420); await oynat(260, (p) => k.gizle(1 - p)); gulsun(kino); // kaybolur, başka yerde çıkar
    },
    eve() { k.yon = 1; k.dongu(KARELER.bukalemun!.yuru); void k.git(IP, 1300, yumusak).then(() => { k.dongu(); k.one(3); k.mesgul = false; }); },
  };
}
/** Parmağın gösterdiği yere yürür (yolu boya-karistir/yuruyus.ts), arkasında boya bırakır; masadan kâğıda da tırmanır, kavanozların önündeki kenardan geçer. Her dokunuş yeni bir boya, üst üste gelen yollar karışır. */
function salyangoz(k: Canli, { kagit, kino, boya, yeni }: Sahne): Perde {
  const iz = new Iz(kagit, 'yol', !yeni, (n) => izOlur(n, masasi())), boyalari = yeni ? boya : akan(boya), HIZ = 0.46, YURU = [37, 57, 24] as const, masasi = () => ({ rafSonu: rafSonu(), rafOnu: rafOnu(), on: masaOnu() }); let no = 0;
  async function yuru(hedef: () => Nokta | undefined, w0 = 290) {
    let son = hedef()!, vx = 0, vy = 0; k.dongu(YURU);
    await new Promise<void>((f) => { const d = herKare((_, dt) => {
      const canli_ = hedef(); son = canli_ ?? son; const m = masasi(), h = siradaki(k, son, m), dx = h.x - k.x, dy = h.y - k.y, u = Math.hypot(dx, dy); if (u < 12 && !canli_ && !h.ara) { d(); return f(); }
      const q = Math.min(1, dt / 110), ist = u < 12 && !h.ara ? 0 : Math.min(1, u / 60 + 0.25); vx = ara(vx, (dx / (u || 1)) * ist, q); vy = ara(vy, (dy / (u || 1)) * ist, q); const { x, y } = adimla(k, k.x + vx * HIZ * dt, k.y + vy * HIZ * dt, m), hizi = Math.hypot(vx, vy), ustte = y < 900;
      if (Math.abs(vx) > 0.12) { const yon = vx < 0 ? 1 : -1; k.yon = Math.abs(k.yon - yon) < 0.1 ? yon : k.yon + Math.sign(yon - k.yon) * Math.min(Math.abs(yon - k.yon), dt / 75); }
      const bak = k.yon < 0 ? -1 : 1; k.yerde = ara(k.yerde, ustte ? 0 : 1, 0.12); k.koy(x, y, ara(k.w, ustte ? 225 : w0, 0.05), ara(k.a, hizi > 0.1 ? (-Math.asin(vy / hizi) * 180 * bak * 0.55) / Math.PI : 0, 0.1)); iz.uzat({ x, y: y - IZ_YUKARI });
    }); });
    k.dongu(); k.yon = k.yon < 0 ? -1 : 1; void oynat(180, ((a) => (p: number) => k.koy(k.x, k.y, k.w, a * (1 - p)))(k.a));
  }
  let verilen = 0; const ver = (d: Canlanan) => renkVer(k, d, boya[verilen++ % boya.length]);
  return {
    soz: yeni && dostlar(k).length ? 'dostlara' : 'son-salyangoz', davet: 'elinde-salyangoz', iz, dosta: yeni ? ver : undefined,
    async gir() { const y = Math.min(masaY(), gecit(masasi()).alt); await bekle(420); k.zemin = y; k.yerde = 0; k.golgeli(true, 1); /* boyanın altında */ void oynat(800, (p) => { k.yerde = p; }); await k.git({ x: 1500, y, w: 310 }, 800); k.zemin = undefined; efekt('kagit'); for (const x of yeni ? [1335, 1170, 1005] : [1010]) { iz.basla(boyalari[no++ % boyalari.length]); let b = true; await yuru(() => { const v = b; b = false; return v ? { x, y: y - 16 } : undefined; }); iz.dur(); } if (yeni) await Promise.all(dostlar(k).map((d, i) => bekle(i * 170).then(() => ver(d)))); }, // odadakiler de yeni renklerden alır
    async git({ n, boya: b }) { iz.basla(boyalari[no++ % boyalari.length]); let ilk = true; efekt('firca', true); await yuru(() => { const h = basili() ?? (ilk ? n : undefined); ilk = false; return h; }); iz.dur(); efektDur('firca'); if (b) { efekt('cam'); void kavanoz.get(b)!.salla(); } gulsun(kino); },
    async kendi() { gulsun(kino); efekt('kagit'); const { x, y, w } = k; for (const [i, ms] of KABUK) { k.kare(i); if (ms > 600) await oynat(ms, (p) => k.koy(x, y, w, Math.sin(p * Math.PI * 6) * 5 * (1 - p)), (p) => p); else await bekle(ms); } k.koy(x, y, w, 0); k.dongu(); }, // kabuğuna kaçar, iki gözüyle bakar
    eve() { const y = masaY(), ustte = k.y < 890; k.one(8); return (async () => { if (ustte) { k.zemin = y; void oynat(500, (p) => { k.yerde = p; }); await k.git({ x: KOSE.salyangoz - 60, y, w: 190, a: 0 }, 620); k.zemin = undefined; } k.dongu(YURU); k.yon = k.x > KOSE.salyangoz ? 1 : -1; await k.git({ x: KOSE.salyangoz, y, w: 160, a: 0 }, sinirla(Math.abs(k.x - KOSE.salyangoz) * 1.9, 300, 2200), (p) => p); k.yon = 1; k.dongu(); k.yerde = 1; k.mesgul = false; })(); }, // kurbağanın arkasından geçer
  };
}
/** Hapşırıktan çıkan boya yaydan Kino'nun burnuna uçar. */
async function burnaUcsun(r: Rgb, n: Nokta, kino: Kino) { const d = new Parca('bulut-damla', 74, 98, 15, 'Damla'); d.acik(false); d.goster(false); boyali(d, r); d.koy({ o: 0.85 }); await damlaUcsun(d, n, () => kino.burun, 460, 120); efekt('sicra'); void kino.sicra(r, 6); if (!sozVar()) void soyle('burnum-boyandi'); }

/** Yalnız geliştirmede: odayı dostlarla doldurur, yerleşim ve silkelenme buradan denetlenir. */
if (import.meta.env.DEV) Object.assign(window, { __yuva: async () => {
  const T: Boya = ['kirmizi', 'sari'], Y: Boya = ['sari', 'mavi'], P: Boya = ['kirmizi', 'beyaz'], M: Boya = ['kirmizi', 'mavi'], G: Boya = ['mavi', 'beyaz'], r: Boya[][] = [[T, Y, P], [M, ['sari'], Y], [G, T, ['sari', 'beyaz']]], tanit = (k: Canlanan, b: Boya[]) => { boyalar.set(k, b); gorunen.set(k, b.map(renkOf)); }; await kelebekYukle();
  yuvalar().kelebek.forEach(([x, y, w], i) => { const k = new Kelebek(r[i].map(renkOf), 3); k.koy(x, y, w, 0); kelebekler[i] = k; tanit(k, r[i]); });
  for (const [i, [ad, x, y, w]] of ([['bulut', yuvalar().bulut.x, yuvalar().bulut.y, yuvalar().bulut.w], ['kurbaga', KOSE.kurbaga, masaY(), 158], ['salyangoz', KOSE.salyangoz, masaY(), 160]] as const).entries()) { await canliYukle(ad); const k = new Canli(ad, r[i].map(renkOf), ad === 'bulut' ? 3 : ad === 'salyangoz' ? 8 : 9); k.koy(x, y, w, 0); k.golgeli(ad !== 'bulut'); digerleri.set(ad, k); tanit(k, r[i]); }
} });
