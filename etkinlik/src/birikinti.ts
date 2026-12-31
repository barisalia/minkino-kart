import './birikinti.css';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { dokun, kareler, Kisi, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Hop, Su Birikintisi! (2 yaş, Başlangıç): çocuk bir birikintiye dokunur, çizmeli Zıpzıp oraya zıplar; su birikintinin boyu kadar sıçrar.
 * Bulut şemsiyesiyle övünür: küçükten burnuna bir damla gelir, ortadan ayakları ıslanır, kocaman dalga şemsiyeyi ters çevirip başından aşağı boşalır. Sıra çocuğundur; kocamanla başlasa da şaka işler.
 * Üçü de bir kez olunca Lokum koşup gelir, Bulut şemsiyeyi bırakır; çocuk dokununca üçü el ele kocamana atlar.
 */
type Boy = 'kucuk' | 'orta' | 'kocaman';
/** Zıpzıp'ın her duruşunda gövdesinin ortası, bastığı noktadan ne kadar uzakta (çizimden ölçüldü, sahne birimi). Havadayken ayağı değil gövdesi yay çizer. */
const O = 588 / 880, GOVDE: Record<string, Nokta> = { durur: [3, -513], comelir: [-27, -406], havalanir: [0, -469], tepede: [-12, -372], iner: [-105, -460], basar: [-19, -341] };
/** Birikintinin ortası (Zıpzıp oraya basar), suyun taban çizgisinin ondan ne kadar önde olduğu, karelerin sırası (en yüksek an iki kare durur), her karenin boyu ve iniş gücü. on ile olc değişirse `birikinti_kes.py` de değişir: suyun alt çizgisi birikintinin içinde orada silinir. */
const YER: Nokta = [790, 1035], SU: Record<Boy, { x: number; y: number; on: number; kare: number[]; olc: number[]; guc: number }> = {
  kucuk: { x: 460, y: 1130, on: 20, kare: [0, 1, 2, 2, 3, 4], olc: [1, 1, 1, 1, .7], guc: .5 }, orta: { x: 712, y: 1306, on: 30, kare: [0, 1, 2, 2, 3, 4, 5], olc: [1, 1, 1, 1, 1, .74], guc: .8 }, kocaman: { x: 1650, y: 1225, on: 95, kare: [0, 1, 2, 3, 3, 4, 5, 6, 7], olc: [1.1, 1.15, 1.35, 1.35, 1.35, 1.15, 1, .92], guc: 1.15 },
}, BOYLAR = Object.keys(SU) as Boy[];
/** Su saniyede 12 kare oynar; hareket ise ekranın hızında akar. */
const HALKA: Record<Boy, number> = { kucuk: 24, orta: 40, kocaman: 60 }, KARE = 1000 / 12, COMEL = 300, KALK = 240;
/** Bulut'un durduğu yer (şemsiyesi tablette de ekrana sığar), burnu ve ayakları. */
const BULUT: Nokta = [2000, 1140], BURUN: Nokta = [1976, 571], AYAK: Nokta[] = [[1930, 1108], [2010, 1128], [1970, 1078]];
/** Zıpzıp'ın bastığı yerin birikintinin ortasından uzaklığı: kocamanda solda durur, Bulut'un başından boşalan su kulağına gelmez. */
const BASAR: Record<Boy, number> = { kucuk: 0, orta: 0, kocaman: -110 };
/** El ele üçlünün durduğu ve atladığı yer; Lokum, Zıpzıp ve Bulut'un ayakları ortadan ne kadar uzakta (dururken ve suda). */
const UCLU: Nokta = [1035, 1035], SUDA: Nokta = [1675, 1225], UCU = [-505, -23, 455], UCUSUDA = [-464, -5, 462];
const SES: Record<Boy, string> = { kucuk: 'hop-sip', orta: 'hop-sap', kocaman: 'hop-slap' };

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ustune } = sozSirasi(s);
  const golcuk = Object.fromEntries(BOYLAR.map((b) => { const [w, h] = s.olcu('golcuk-' + b), r = s.koy('golcuk-' + b, SU[b].x - w / 2, SU[b].y - h / 2, 1, 10); r.style.transformOrigin = '50% 50%'; return [b, r]; })) as Record<Boy, HTMLImageElement>;
  const z = new Kisi(s, 'zipzip', Object.keys(GOVDE), 1).golgeli(330, 0, 0, .2);
  const su = Object.fromEntries(BOYLAR.map((b) => { const l = SU[b].olc, k = new Kisi(s, b, l.map((_, i) => String(i)), Object.fromEntries(l.entries())); k.el.classList.add('birikinti-su'); return [b, k]; })) as Record<Boy, Kisi>;
  /** Çizmelerin önünden geçen su: Zıpzıp suyun içinde durur. Boyu birikintiye göre. Küçük ve ortada sıçrayan suyun da önündedir; çizmenin çevresinde çizgiler üst üste binmez. */
  const cizmeSu = s.koy('cizme-su', 0, 0, 1, 0), DAR: Record<Boy, number> = { kucuk: .63, orta: .9, kocaman: 1 }; cizmeSu.style.opacity = '.0015';
  const batir = (b: Boy): void => { const [w, h] = s.olcu('cizme-su'), o = DAR[b], q = SU[b]; Object.assign(cizmeSu.style, { left: q.x + BASAR[b] - w * o / 2 + 'px', top: q.y - h * o * .62 + 'px', width: w * o + 'px', height: h * o + 'px', zIndex: String(q.y + (b === 'kocaman' ? 10 : 45)), opacity: '1' }); };
  const bl = new Kisi(s, 'bulut', ['ovunur', 'damla', 'ayak', 'dolar', 'doner', 'bosalir', 'saskin', 'kahkaha', 'comelir', 'havada'], 1).golgeli(330, 0, 0, .2);
  const damla = AYAK.map(() => { const r = s.koy('damla', 0, 0, 1, 1300); r.style.opacity = '.0015'; return r; });
  const lokum = new Kisi(s, 'lokum', ['0', '1', '2', '3'], 1).golgeli(260, 0, 0, .2), uclu = new Kisi(s, 'uclu', ['1', '2', '3'], 1), dalga = new Kisi(s, 'dalga', ['0', '1', '2', '3', '4', '5', '6'], 1), oldu = new Set<Boy>(); dalga.el.classList.add('birikinti-su');
  for (const dx of UCU) { const r = s.resim('ortak/golge'); r.className = 'yer-golge'; Object.assign(r.style, { width: '290px', height: '58px', left: dx - 145 + 'px', bottom: '-29px' }); uclu.el.prepend(r); }
  const semsiyeR = s.koy('semsiye', 1908, 890, 1, 1121); semsiyeR.style.opacity = '.0015'; let devam: (() => void) | null = null;
  /** Neresi ıslak: ıslaklık birikir, kurumaz. sirilsiklam olunca şemsiye artık terstir. */
  const islak = { burun: false, ayak: false, sirilsiklam: false }; let olay = 0;
  let mesgul = true, kez = 0; const yaz = (): void => { Object.assign(s.sahne.dataset, { birikinti: s.bitti ? 'bitti' : devam ? 'uclu' : oldu.size === 3 && mesgul ? 'son' : 'sec', oldu: [...oldu].join('+'), mesgul: mesgul ? '1' : '0', kez: String(kez), poz: z.simdi, bulut: bl.simdi }); };
  /** yon: baktığı taraf; en, boy: basılıp uzama. Bastığı nokta yerinde kalır. */
  let yon = 1; const bicim = (en = 1, boy = 1, aci = 0): void => { z.el.style.transform = `rotate(${aci}deg) scale(${yon * en},${boy})`; };
  /** Gövdesinin ortası verilen noktada olacak biçimde koyar. */
  const govdeyle = (d: string, gx: number, gy: number, sira: number): void => { const [dx, dy] = GOVDE[d]; if (z.simdi !== d) z.poz(d); z.koy(gx - dx * O * yon, gy - dy * O, sira); };
  const yumusak = (t: number): number => t * t * (3 - 2 * t);

  /** Su kendi karelerini oynar; son halka çizmelerin arkasında, çevrelerinden yayılıp solar. */
  async function sicra(b: Boy): Promise<void> {
    const q = SU[b], k = su[b], n = q.kare.length; k.poz('0'); k.koy(q.x, q.y + q.on, q.y + 40); k.el.style.opacity = '1';
    await kareler(s, KARE * (n + 3), (t) => { const ms = t * KARE * (n + 3), i = Math.min(n - 1, Math.floor(ms / KARE)), no = String(q.kare[i]); if (k.simdi !== no) { k.poz(no); if (i === n - 1) { k.koy(q.x, q.y + HALKA[b], q.y - 20); } } const a = Math.exp(-ms / 260) * Math.sin(ms / 70) * (b === 'kucuk' ? 0 : q.guc); golcuk[b].style.transform = `scale(${1 + .035 * a},${1 - .07 * a})`; k.el.style.opacity = String(Math.min(1, Math.max(0, (KARE * (n + 3) - ms) / (KARE * 2.5)))); });
    k.gizle(); golcuk[b].style.transform = '';
  }
  let buyuk = false;
  /** Üçü birden basınca: su iki yandan başlarının üstüne kabarır, birikinti büyük kalır. Kareleri ve büyümesi `birikinti_kes.py`deki DALGA ile aynıdır. */
  async function sonDalga(): Promise<void> {
    const kare = [0, 1, 2, 3, 3, 3, 4, 5, 6], n = kare.length, sure = KARE * (n + 1), buyur = buyuk ? [1.12, 1.12, 1.12] : [1.05, 1.1, 1.12]; dalga.poz('0'); dalga.koy(SU.kocaman.x, SU.kocaman.y + 75, SUDA[1] + 20); dalga.el.style.opacity = '1'; buyuk = true;
    await kareler(s, sure, (t) => { const ms = t * sure, i = Math.min(n - 1, Math.floor(ms / KARE)), no = String(kare[i]); golcuk.kocaman.style.transform = `scale(${buyur[Math.min(i, 2)]})`; if (dalga.simdi !== no) dalga.poz(no); dalga.el.style.opacity = String(Math.min(1, Math.max(0, (sure - ms) / (KARE * 1.5)))); });
    dalga.gizle();
  }
  /** Dalga şemsiyeyi uçurur; döne döne soldaki boş yere iner. */
  async function semsiyeUcar(): Promise<void> {
    const [x1, y1] = [-1570, -92]; semsiyeR.style.zIndex = String(SUDA[1] + 25); semsiyeR.style.transformOrigin = '50% 60%'; efekt('firla', 1.1, .6);
    await kareler(s, 1000, (t) => { semsiyeR.style.transform = `translate(${x1 * t}px,${y1 * t - 2350 * t * (1 - t)}px) rotate(${-360 * t}deg)`; }); efekt('birak', 1, .8);
    await kareler(s, 420, (t) => { semsiyeR.style.transform = `translate(${x1}px,${y1}px) rotate(${7 * Math.sin(t * 12) * (1 - t)}deg)`; });
  }
  const bulutBicim = (en = 1, boy = 1, aci = 0, x = 0): void => { bl.el.style.transform = `translateX(${x}px) rotate(${aci}deg) scale(${en},${boy})`; };
  /** Sönen yay: basılıp uzar, yerine oturur. */
  const yay = (ms: number, guc: number): Promise<void> => kareler(s, ms, (t) => { const a = guc * Math.exp(-t * 4) * Math.cos(t * 12) * (1 - t); bulutBicim(1 + a * .6, 1 - a); });
  const bulutPoz = (d: string): void => { bl.poz(d); yaz(); };
  /** Damla birikintiden yay çizip Bulut'a uçar; ucu geldiği yöne bakar. */
  async function damlaUcur(i: number, b: Boy, [x1, y1]: Nokta, tepe: number, ms: number): Promise<void> {
    const r = damla[i], [w, h] = s.olcu('damla'), x0 = SU[b].x + 90, y0 = SU[b].y - 150, yer = (t: number): Nokta => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - tepe * 4 * t * (1 - t)];
    await kareler(s, ms, (t) => { const [x, y] = yer(t), [nx, ny] = yer(t + .01); Object.assign(r.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', opacity: '1', transform: `rotate(${Math.atan2(ny - y, nx - x) * 180 / Math.PI - 90}deg) scale(1.25)` }); }); r.style.opacity = '.0015';
  }
  /** Sırılsıklamken gelen her su onu yeniden güldürür. */
  async function gulsun(no: number): Promise<void> { bulutPoz('saskin'); await yay(420, .07); if (no !== olay) return; bulutPoz('kahkaha'); efekt('gul2'); await yay(600, .09); bulutBicim(); }
  async function azIslan(b: 'kucuk' | 'orta'): Promise<void> {
    const no = ++olay; await s.bekle(KARE * 2);
    if (b === 'kucuk') { await damlaUcur(0, b, BURUN, 330, 700); efekt('damla', 1.2); islak.burun = true; if (!islak.sirilsiklam && no === olay) void de('hop-burnum'); }
    else { await Promise.all(AYAK.map(async (n, i) => { await s.bekle(i * 80); await damlaUcur(i, b, n, 420 - i * 90, 620); efekt('damla', 1 - i * .12); })); islak.ayak = true; if (!islak.sirilsiklam && no === olay) void de(islak.burun ? 'hop-ayagimda' : 'hop-ayagim'); }
    if (no !== olay) return; if (islak.sirilsiklam) { await gulsun(no); return; }
    bulutPoz(b === 'kucuk' ? 'damla' : 'ayak'); await yay(520, .08); bulutBicim();
    if (b === 'orta') { await s.bekle(1300); if (no === olay) bulutPoz(islak.burun ? 'damla' : 'ovunur'); }
  }
  /** Su Bulut'un başından boşalırken Zıpzıp geri çekilir, büzülür, sonra yavaşça doğrulur. */
  const irkil = (): Promise<void> => kareler(s, 900, (t) => { const ms = t * 900, a = ms < 110 ? yumusak(ms / 110) : ms < 560 ? 1 : 1 - yumusak((ms - 560) / 340), tit = ms > 110 && ms < 560 ? Math.sin(ms / 24) * .7 : 0; bicim(1 + .035 * a, 1 - .085 * a, -5.5 * a * yon + tit); });
  /** Su dolu şemsiyenin ağırlığıyla Bulut bu kadar basılır: şemsiyenin ucu üstteki düğmelere değmez. */
  const AGIR = .055;
  /** Şaka: dalga tepedeyken şemsiye dolar, ters döner, dolu dolu bekler, başından aşağı boşalır. Kahkaha başlarken biter. */
  async function semsiye(): Promise<void> {
    const no = ++olay; await s.bekle(KARE * 3); if (no !== olay) return;
    if (islak.sirilsiklam) { bulutPoz('saskin'); await kareler(s, 650, (t) => bulutBicim(1, 1, 4 * Math.sin(t * Math.PI), 16 * Math.sin(t * Math.PI))); bulutBicim(); return; }
    bulutPoz('dolar'); efekt('hisir'); await kareler(s, KARE * 2, (t) => bulutBicim(1, 1, 1.2 * t));
    bulutPoz('doner'); efekt('firla'); await kareler(s, 500, (t) => { const a = Math.exp(-t * 7) * Math.cos(t * 16), agir = Math.max(0, t - .4); bulutBicim(1 + .05 * a, 1 - .09 * a * (a < 0 ? .3 : 1) - AGIR * Math.min(1, t * 5), Math.sin(t * 46) * .9 * agir); });
    bulutPoz('bosalir'); void irkil(); efekt('su', .7); efekt('lap', .8, .7); islak.sirilsiklam = islak.burun = islak.ayak = true; s.sonra(450, () => void de('hop-islandim')); await kareler(s, 760, (t) => { const a = Math.exp(-t * 4) * Math.cos(t * 12); bulutBicim(1 + .06 * a, 1 - AGIR - .1 * a * (a < 0 ? .3 : 1), Math.sin(t * 60) * .5 * (1 - t)); });
    bulutPoz('saskin'); efekt('damla', .8); await yay(720, .05); bulutBicim();
  }
  const dogrul = async (): Promise<void> => { await kareler(s, 260, (t) => { if (t < .25) { bicim(1 - .03 * t * 4, 1 + .06 * t * 4); return; } if (z.simdi !== 'durur') z.poz('durur'); const u = (t - .25) / .75, a = Math.cos(u * 5) * (1 - u); bicim(1 + .05 * a, 1 - .09 * a); }); bicim(); yaz(); };
  /** Yaylanıp verilen noktaya uçar; gövdesi yay çizer. */
  async function ucur(x0: number, y0: number, x1: number, y1: number): Promise<void> {
    // Yaylanır: önce ayakta basılır, sonra çömelir ve bir an bekler.
    await kareler(s, COMEL, (t) => { const ms = t * COMEL; if (ms < 70) { const a = ms / 70; bicim(1 + .05 * a, 1 - .1 * a); return; } if (z.simdi !== 'comelir') z.poz('comelir'); const a = yumusak(Math.min(1, (ms - 70) / 130)); bicim(.96 + .08 * a, 1.08 - .13 * a); });
    efekt('hop', 1.1); cizmeSu.style.opacity = '.0015'; z.el.classList.add('birikinti-islak');
    const g = (d: string, x: number, y: number): Nokta => [x + GOVDE[d][0] * O * yon, y + GOVDE[d][1] * O], [ax, ay] = g('comelir', x0, y0), [bx, by] = g('iner', x1, y1), tepe = Math.min(ay, by) - 195, yuk = ay - tepe, dus = by - tepe, c = Math.sqrt(yuk) / (Math.sqrt(yuk) + Math.sqrt(dus)), ms = KALK + Math.sqrt(dus) * 16;
    await kareler(s, ms, (t) => { const x = ax + (bx - ax) * t, y = t < c ? ay - yuk * (1 - (1 - t / c) ** 2) : tepe + dus * ((t - c) / (1 - c)) ** 2; const d = t < c * .62 ? 'havalanir' : t < c + (1 - c) * .45 ? 'tepede' : 'iner'; govdeyle(d, x, y, 1100); const u = d === 'havalanir' ? .06 * (1 - t / (c * .62)) : d === 'iner' ? .05 * t : 0; bicim(1 - u * .7, 1 + u); });
  }
  async function zipla(b: Boy): Promise<void> {
    mesgul = true; s.sirayla([]); kez++; yaz(); void yeni('hop-' + b); const q = SU[b], x0 = z.x, y0 = z.y, x1 = q.x + BASAR[b], y1 = q.y; yon = x1 >= x0 ? 1 : -1;
    await ucur(x0, y0, x1, y1);
    // Çizmesi suya değdiği an su kalkar; Zıpzıp basılır, sonra doğrulur.
    z.poz('basar'); z.koy(x1, y1, y1); batir(b); ustune(SES[b]); efekt(b === 'kucuk' ? 'damla' : 'su', b === 'kocaman' ? .8 : 1.1); if (b === 'kocaman') { efekt('pof', .8, .6); s.sars([[0, 15], [-7, -10], [4, 6]], 270); } yaz(); const bitti = sicra(b), saka = b === 'kocaman' ? semsiye() : null; if (b !== 'kocaman') void azIslan(b);
    await kareler(s, 520, (t) => { const a = Math.exp(-t * 4.2) * Math.cos(t * 13); bicim(1 + .11 * a * q.guc, 1 - .2 * a * q.guc); });
    // Kocamanda doğrulup Bulut'a bakar; ikisi birlikte güler.
    if (saka) { await dogrul(); await saka; bulutPoz('kahkaha'); efekt('gul2'); z.poz('basar'); yaz(); void (async () => { const no = olay; await kareler(s, 1100, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 4)); if (no === olay) bulutBicim(1 - .015 * a, 1 + .035 * a, Math.sin(t * Math.PI * 4) * 1.4); }); if (no === olay) bulutBicim(); })(); }
    efekt('gul1');
    await kareler(s, 420, (t) => { const a = Math.abs(Math.sin(t * Math.PI * 3)); bicim(1 - .015 * a, 1 + .035 * a, Math.sin(t * Math.PI * 3) * 1.6); });
    await dogrul(); await bitti;
    oldu.add(b); if (oldu.size === 3) { await son(); return; }
    mesgul = false; yaz(); s.cagir();
  }

  /** Çocuk Zıpzıp'a ya da Bulut'a dokunursa sevinip zıplar; oyunun sırası değişmez. */
  let tepkide = false, soruldu = false;
  async function tepki(kim: 'zipzip' | 'bulut'): Promise<void> {
    if (tepkide) return; tepkide = true; const no = olay; efekt('hop', kim === 'zipzip' ? 1.2 : 1, .8); if (kim === 'zipzip' && !konusuyor()) ustune('hop-hop'); else efekt(kim === 'zipzip' ? 'gul1' : 'gul2', 1, .8);
    await kareler(s, 620, (t) => { if (mesgul || (kim === 'bulut' && no !== olay)) return; const h = t < .7 ? Math.abs(Math.sin(t / .7 * Math.PI)) : 0, a = t < .7 ? -.04 * h : .09 * Math.sin((t - .7) / .3 * Math.PI), y = -(kim === 'zipzip' ? 45 : 30) * h; if (kim === 'zipzip') { bicim(1 + a, 1 - a); z.el.style.transform = `translateY(${y}px) ` + z.el.style.transform; } else { bulutBicim(1 + a, 1 - a); bl.el.style.transform = `translateY(${y}px) ` + bl.el.style.transform; } });
    if (!mesgul) { if (kim === 'zipzip') bicim(); else if (no === olay) bulutBicim(); } tepkide = false;
    // Açılış sözünü bu dokunuş yarıda bırakmış olabilir: ne yapılacağı yine sorulur.
    if (!kez && !soruldu) { soruldu = true; s.sonra(700, () => { if (!kez && !mesgul && !konusuyor()) void s.anlat(s.soru); }); }
  }

  // ── son: üçü el ele ──
  /** Dar ekranda son dalganın sağ kolu dışarıda kalıyordu: atlayışla birlikte bakış sağa kayar, dalga inince geri döner. */
  const kaydir = (pay: number): void => { const { x0, x1, y0 } = s.gor, o = s.oran; s.sahne.style.transform = `translate(${-(x0 + Math.max(0, 2715 - x1) * pay) * o}px,${-y0 * o}px) scale(${o})`; };
  const uc = (en = 1, boy = 1): void => { uclu.el.style.transform = `scale(${en},${boy})`; };
  /** Üçlünün önündeki su: ayakları suyun içindedir. Havadayken görünmez. */
  const onSu = UCUSUDA.map((dx, i) => { const [w, h] = s.olcu('cizme-su'), o = [.66, .8, .6][i], r = s.koy('cizme-su', SUDA[0] + dx - w * o / 2, SUDA[1] - h * o * .62, o, SUDA[1] + 61); r.style.opacity = '.0015'; return r; });
  /** Üçü el ele, bulundukları yerden kocamana atlar; en büyük su ve en büyük sarsıntı buradadır. */
  async function birlikte(soz: string | null): Promise<void> {
    const x0 = uclu.x, y0 = uclu.y, [vx, vy] = SUDA, tepe = Math.max(Math.min(y0, vy) - 305, s.gor.y0 + 690), yuk = y0 - tepe, dus = vy - tepe, c = Math.sqrt(yuk) / (Math.sqrt(yuk) + Math.sqrt(dus)); efekt('hop', .9); void yeni('hop-hop');
    await kareler(s, 260, (t) => { const a = Math.sin(t * Math.PI / 2); uc(1 + .03 * a, 1 - .11 * a); }); for (const r of onSu) r.style.opacity = '.0015'; uclu.poz('2'); uclu.el.classList.add('birikinti-islak'); efekt('ruzgar', 1.2, .5);
    await kareler(s, 760, (t) => { const y = t < c ? y0 - yuk * (1 - (1 - t / c) ** 2) : tepe + dus * ((t - c) / (1 - c)) ** 2, u = t < c ? .05 * (1 - t / c) : .03 * t; uclu.koy(x0 + (vx - x0) * t, y, 1400); uc(1 - u * .6, 1 + u); kaydir(yumusak(t)); });
    uclu.poz('3'); uclu.koy(vx, vy, vy + 60); for (const r of onSu) r.style.opacity = '1'; ustune('hop-slap'); efekt('su', .7); efekt('pof', .7, .8); efekt('lap', .7, .8); s.sars([[0, 20], [-9, -13], [6, 8], [-3, -4]], 380);
    const su3 = sonDalga().then(() => kareler(s, 700, (t) => kaydir(1 - yumusak(t)))); if (soz) s.sonra(1130, () => void de(soz)); await kareler(s, 560, (t) => { const a = Math.exp(-t * 4) * Math.cos(t * 13); uc(1 + .05 * a, 1 - .16 * a); }); efekt('gul1'); efekt('gul2', 1, .8); if (soz) { s.sonra(500, () => efekt('yasasin', 1, .7)); }
    await kareler(s, soz ? 1900 : 700, (t) => { const a = Math.abs(Math.sin(t * Math.PI * (soz ? 5 : 2))); uc(1 - .012 * a, 1 + .035 * a); }); uc(); await su3;
  }
  async function son(): Promise<void> {
    olay++; s.soru = ''; yaz(); await s.bekle(150);
    // Lokum koşarak gelir; o sırada Zıpzıp ile Bulut yanına zıplar.
    void de('hop-bekleyin'); const [ux, uy] = UCLU, kos = kareler(s, 1500, (t) => { const no = String(Math.floor(t * 1500 / KARE) % 4); if (lokum.simdi !== no) { lokum.poz(no); if (no === '1' || no === '3') efekt('kos', 1.2, .5); } lokum.koy(-300 + (ux + UCU[0] + 300) * t, uy, uy + 2); });
    await s.bekle(420); const tilki = (async () => { yon = ux + UCU[1] >= z.x ? 1 : -1; await ucur(z.x, z.y, ux + UCU[1], uy); z.el.classList.remove('birikinti-islak'); z.poz('basar'); z.koy(ux + UCU[1], uy, uy); bicim(1.05, .92); efekt('in', 1, .7); })();
    const keci = (async () => {
      bulutBicim(); bulutPoz('saskin'); await s.bekle(120); bulutPoz('comelir'); semsiyeR.style.opacity = '1'; efekt('birak', 1, .8); semsiyeR.animate([{ transform: 'translateY(-60px) rotate(9deg)' }, { transform: 'none', offset: .45 }, { transform: 'translateY(-10px) rotate(-3deg)', offset: .7 }, { transform: 'none' }], { duration: 420 });
      await kareler(s, 260, (t) => { const a = yumusak(Math.min(1, t * 1.6)); bulutBicim(.97 + .06 * a, 1.05 - .1 * a); }); bulutBicim(); bulutPoz('havada'); efekt('hop', .9, .8); await bl.git([ux + UCU[2], uy], 640, 730); bulutPoz('comelir'); efekt('in', .9, .7);
    })();
    await Promise.all([kos, tilki, keci]); cizmeSu.style.opacity = '.0015'; for (const k of [lokum, z, bl]) k.gizle();
    uclu.poz('1'); uclu.koy(ux, uy, 1100); efekt('pof', 1.2, .6);
    await kareler(s, 380, (t) => { const a = Math.exp(-t * 4) * Math.cos(t * 13) * (1 - t); uc(1 + .03 * a, 1 - .09 * a); }); uc();
    // Son atlayışı çocuk başlatır; dokunmazsa kendileri atlar.
    s.soru = 'hop-hep'; await new Promise<void>((r) => { const bit = (): void => { if (!devam) return; devam = null; mesgul = true; s.sirayla([]); s.soru = ''; yaz(); r(); }; devam = bit; mesgul = false; yaz(); s.cagir(); void de('hop-hep').then(() => { s.sonra(2500, bit); }); });
    s.sonra(1130, () => void semsiyeUcar()); await birlikte('hop-bitti'); s.tamamla(); mesgul = false; yaz();
  }

  /** Oyun bitince de dokunan güler: üçü olduğu yerde yine zıplar. */
  async function yine(): Promise<void> { mesgul = true; yaz(); await birlikte(null); mesgul = false; yaz(); }

  s.cagir = () => { if (!mesgul && !s.bitti) s.sirayla(devam ? [golcuk.kocaman] : Object.values(golcuk)); };
  s.elYolu = () => (mesgul || s.bitti ? null : devam ? [[SU.kocaman.x, SU.kocaman.y]] : (() => { const b = BOYLAR.find((k) => !oldu.has(k)) ?? 'orta'; return [[SU[b].x, SU[b].y]]; })());
  dokun(s, (x, y) => { s.el.querySelector('.el')?.remove(); if (mesgul) return; if (devam) { efekt('al'); devam(); return; }
    // Küçük birikintinin dokunma yeri çiziminden geniştir.
    const b = BOYLAR.find((k) => Math.abs(x - SU[k].x) < Math.max(170, s.olcu('golcuk-' + k)[0] / 2 + 20) && Math.abs(y - SU[k].y) < Math.max(140, s.olcu('golcuk-' + k)[1] / 2 + 40)); if (b) { void zipla(b); return; }
    if (Math.abs(x - z.x) < 190 && y > z.y - 800 && y < z.y + 20) void tepki('zipzip'); else if (Math.abs(x - bl.x) < 230 && y > bl.y - 800 && y < bl.y + 20) void tepki('bulut'); });
  // `dokun` bitmiş sayfada çalışmaz; üçlüye dokunuş burada dinlenir. İleri ve tekrar düğmeleri yukarıdadır, onlara karışmaz.
  s.el.addEventListener('pointerdown', (e) => { if (!e.isPrimary || !s.bitti || mesgul || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); if (y > 540 && x > 950) void yine(); });
  z.poz('durur'); z.koy(...YER); bl.poz('ovunur'); bl.koy(...BULUT); yaz();
  // Beklerken Zıpzıp ile Bulut kıpırdanır.
  let n = 0; s.her(1700, () => { if (mesgul || s.bitti) return; if (devam) { void kareler(s, 420, (t) => { const a = Math.sin(t * Math.PI); if (devam) uclu.el.style.transform = `scale(${1 + .012 * a},${1 - .035 * a})`; }); return; } if (n++ % 2) { const no = olay; void kareler(s, 420, (t) => { const a = Math.sin(t * Math.PI * 2) * (1 - t); if (no === olay) bulutBicim(1 + .02 * a, 1 - .035 * a); }); } else void kareler(s, 420, (t) => { const a = Math.sin(t * Math.PI * 2) * (1 - t); if (!mesgul) bicim(1 + .025 * a, 1 - .045 * a); }); });
  return async () => { mesgul = false; yaz(); s.soru = 'hop-nereye'; s.cagir(); await s.anlat('hop-basla'); if (s.dokundu || !s.basladi) return; void yay(520, .07); await s.giris('hop-kuru', 'hop-nereye'); };
}
export const birikinti: Tanim = { ad: 'Hop, Su Birikintisi!', klasor: 'birikinti', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
