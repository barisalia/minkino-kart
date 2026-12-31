import './kay.css';
import { efekt } from './ses';
import { dokun, kareler, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kaydıraktan Kim Kayar? (2 yaş, Başlangıç): çocuk birine dokunur, o merdiveni çıkar; bir daha dokunur, o iner. Aynı kaydıraktan herkes başka iner.
 * Üçü inince fil gelir ve ortada sıkışır; arkasından gelen karpuz onu top havuzuna uçurur. Yanlış yoktur, tepede bekleyen bir süre sonra kendi kayar.
 */
type Kim = 'kino' | 'mila' | 'top' | 'fil' | 'karpuz'; type Evre = 'bas' | 'sec' | 'cik' | 'tepe' | 'kay' | 'sikisti' | 'karpuz' | 'son';
/** Oluğun orta çizgisi (kayanın bastığı yer), merdivenin altı ve üstü, havuzdaki yerler. Çizimden ölçülür. */
const YOL: Nokta[] = [[870, 655], [1000, 735], [1150, 851], [1290, 965], [1430, 1057], [1570, 1126], [1710, 1165]], ALT: Nokta = [605, 1265], UST: Nokta = [760, 635], OLUK: Nokta = [758, 552];
/** Bekleyenlerin durduğu çimen. Yatay telefonda sahne altından ve üstünden kesilir: ikisine de pay kalsın diye 1410. */
const YERDE = 1410;
const HX = 2010, HY = 1350, OTUR: Partial<Record<Kim, Nokta>> = { kino: [1820, HY], mila: [2200, HY] }, YER: Partial<Record<Kim, Nokta>> = { kino: [770, YERDE], mila: [1115, YERDE], top: [1440, YERDE], fil: [960, YERDE], karpuz: [960, YERDE] };
const CANLI: Kim[] = ['kino', 'mila', 'fil'], SIKISMA = .5, BOY = 1.17, FIL = 1.1, TEPE = 442, TAVAN = 300, RENK = ['kirmizi', 'sari', 'yesil', 'mor'], KAC = 28;
/** Yolun u noktasındaki yeri ve eğimi (0: tepe, 1: uç). */
function yolda(u: number): [number, number, number] {
  const n = YOL.length - 1, al = (v: number): Nokta => { const f = Math.min(n - .0001, Math.max(0, v * n)), i = Math.floor(f), t = f - i, p = [i - 1, i, i + 1, i + 2].map((j) => YOL[Math.min(n, Math.max(0, j))]); return [0, 1].map((e) => .5 * (2 * p[1][e] + (p[2][e] - p[0][e]) * t + (2 * p[0][e] - 5 * p[1][e] + 4 * p[2][e] - p[3][e]) * t * t + (3 * p[1][e] - p[0][e] - 3 * p[2][e] + p[3][e]) * t ** 3)) as Nokta; };
  const [x, y] = al(u), a = al(u - .05), b = al(u + .05); return [x, y, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI];
}

function kur(s: Sayfa): () => Promise<void> {
  const kaydirak = s.koy('kaydirak', 0, 0, 1, 900), oluk = s.koy('oluk', ...OLUK, 1, 901), korkuluk = s.koy('korkuluk', 0, 0, 1, 960);
  const [hw] = s.olcu('havuz-arka'), [ow, oh] = s.olcu('havuz-on'), [yw, yh] = s.olcu('yigin'); s.koy('havuz-arka', HX - hw / 2, 1181, 1, 890); s.koy('havuz-on', HX - ow / 2, 1400 - oh, 1, 1200); const yigin = s.koy('yigin', HX - yw / 2, 1350 - yh, 1, 1150); yigin.style.transformOrigin = '50% 100%';
  const kisi: Record<Kim, Kisi> = {
    kino: new Kisi(s, 'kino', ['bekler', 'tirman0', 'tirman1', 'tepede', 'kayar', 'sevinir'], BOY).golgeli(300, 0, 2, .2), mila: new Kisi(s, 'mila', ['bekler', 'tirman0', 'tirman1', 'tepede', 'kayar', 'sevinir'], BOY).golgeli(300, 0, 2, .2),
    fil: new Kisi(s, 'fil', ['bekler', 'tirman0', 'tirman1', 'tepede', 'sikisti', 'kayar', 'sevinir'], FIL).golgeli(460, 0, 2, .2), top: new Kisi(s, '', ['top'], 1).golgeli(200, 0, 0, .2), karpuz: new Kisi(s, '', ['karpuz'], 1).golgeli(240, 0, 0, .2),
  };
  const toplar = Array.from({ length: KAC }, (_, i) => { const ad = 'top-' + RENK[i % 4], r = s.resim(ad, s.sahne), [w, h] = s.olcu(ad); r.className = 'kay-top'; Object.assign(r.style, { width: w + 'px', height: h + 'px', opacity: '.0015', zIndex: '1140' }); return { r, w, h, dolu: false }; });
  let evre: Evre = 'bas', binen: Kim | null = null, mesgul = false, sayac = 0, sikis = 0, cikan = 0, kuyruk = 0, sira: Promise<void> = Promise.resolve(); const bekleyen: Kim[] = ['kino', 'mila', 'top'], havuzda: Kim[] = [];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { kay: evre, binen: binen ?? '', bekleyen: bekleyen.join('+'), havuz: havuzda.join('+'), mesgul: mesgul ? '1' : '0', sayac: String(sayac) }); };
  const cizim = (k: Kim): HTMLElement => kisi[k].poz(kisi[k].simdi), canli = (k: Kim): boolean => CANLI.includes(k), don = (k: Kim, a: number): void => { const r = cizim(k); r.style.transformOrigin = '50% 50%'; r.style.transform = `rotate(${a}deg)`; };
  /** Tepedeki aşağı doğru eğilip kıpırdanır, oluk parlar: "şimdi kaydır". */
  const heves = (k: Kim): void => { const r = cizim(k); r.animate([{ transform: 'none' }, { transform: 'translateX(14px) rotate(10deg)', offset: .25 }, { transform: 'translateX(8px) rotate(5deg)', offset: .45 }, { transform: 'translateX(16px) rotate(11deg)', offset: .65 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); oluk.classList.remove('kay-parla'); void oluk.offsetWidth; oluk.classList.add('kay-parla'); };
  /** Sözler üst üste binmez; ikiden çok söz birikirse yenisi söylenmez. */
  const soz = (ad: string): Promise<void> => { if (kuyruk > 1) return sira; kuyruk++; return (sira = sira.then(() => s.anlat(ad)).then(() => { kuyruk--; })); };
  const bas = (e: HTMLElement, g = 1, ms = 380): void => { e.animate([{ scale: '1' }, { scale: `${1 + .07 * g} ${1 - .1 * g}` }, { scale: `${1 - .04 * g} ${1 + .06 * g}` }, { scale: '1' }], { duration: ms }); };
  const sars = (g: number): void => { s.sars([[0, g], [0, -g * .5]], 240); };

  // ── havuz ──
  /** Yığından toplar fışkırır; dis kadarı çime düşüp orada kalır. */
  async function sacil(n: number, guc: number, dis = 0): Promise<void> {
    bas(yigin, 1.6, 420); const l = toplar.filter((t) => !t.dolu).slice(0, n).map((t, i) => { t.dolu = true; const x0 = HX + (Math.random() - .5) * 520, disari = i < dis, x1 = disari ? 1000 + (i / dis) * 640 + Math.random() * 50 : Math.min(2290, Math.max(1730, x0 + (Math.random() - .5) * 420)), y1 = disari ? YERDE - 50 + (i % 3) * 34 : 1230; return { t, x0, x1, y1, tepe: Math.max(TAVAN, 1180 - guc * (.45 + Math.random() * .55)), ms: 560 + guc * (.55 + Math.random() * .4), don: (Math.random() - .5) * 720, disari }; });
    const en = Math.max(...l.map((q) => q.ms)); await kareler(s, en, (z) => { for (const q of l) { const t = Math.min(1, z * en / q.ms), a = 1230 - q.tepe, b = q.y1 - q.tepe, c = Math.sqrt(a) / (Math.sqrt(a) + Math.sqrt(b)), y = t < c ? 1230 - a * (1 - (1 - t / c) ** 2) : q.tepe + b * ((t - c) / (1 - c)) ** 2; q.t.r.style.opacity = t < 1 || q.disari ? '1' : '.0015'; if (q.disari && t > c) q.t.r.style.zIndex = '1420'; q.t.r.style.transform = `translate(${q.x0 + (q.x1 - q.x0) * t - q.t.w / 2}px,${y - q.t.h}px) rotate(${q.don * t}deg)`; } });
    for (const q of l) if (!q.disari) q.t.dolu = false;
  }
  function hoplat(h: number, bu?: Kim): void { havuzda.filter((k) => k !== bu).forEach((k, i) => s.sonra(40 + i * 70, () => { if (evre === 'son' && k !== 'top') return; if (canli(k)) void kisi[k].git([kisi[k].x, HY], 460, HY - h); else void kisi[k].git([HX, 1215], 520, 1215 - h * 1.3); })); }
  /** Canlı olan toplara dalar, kaybolur, kolları havada fırlar. */
  async function dal(k: Kim): Promise<void> {
    const q = kisi[k], yer = OTUR[k]!; q.sira(1100); await q.git([yer[0], HY + 130], 430, Math.min(q.y, 1160) - 190); q.gizle(); efekt('pof', 1, 1); efekt('kup', 1.4, .5); void sacil(9, 520); hoplat(90, k); await s.bekle(620);
    q.poz('sevinir'); q.koy(yer[0], HY, 1100); efekt('hop', 1.1); efekt(k === 'kino' ? 'gul1' : 'gul2'); void sacil(5, 420); await q.git([yer[0], HY], 560, HY - 230); q.yere('sevinir', false);
  }

  // ── çıkış ──
  async function cik(k: Kim): Promise<void> {
    mesgul = true; evre = 'cik'; binen = k; sayac++; s.sirayla([]); s.soru = ''; const i = bekleyen.indexOf(k); if (i >= 0) bekleyen.splice(i, 1); yaz(); const q = kisi[k], agir = k === 'fil' || k === 'karpuz'; void soz('kyd-' + k); if (cikan++ < 3 || agir) void soz('kyd-yukari');
    q.sira(1460); efekt('hop'); await q.git([ALT[0], ALT[1] + 60], 380 + Math.abs(q.x - ALT[0]) * .35, 1240); q.el.classList.add('kay-havada'); q.sira(970); const n = 5;
    for (let j = 1; j <= n; j++) { const t = j / n, yer: Nokta = [ALT[0] + (UST[0] - ALT[0]) * t, ALT[1] + (UST[1] - ALT[1]) * t]; if (canli(k)) q.poz(j % 2 ? 'tirman0' : 'tirman1'); else don(k, j * 72); if (agir) { efekt('gicir', 1 - j * .05, .7); efekt('gum', 1.1, .5); salla(kaydirak, 1.2, 260); salla(korkuluk, 1.2, 260); } else efekt('tik', .9 + j * .13, .8); await q.git(yer, agir ? 330 : 215, canli(k) ? undefined : yer[1] - 70); }
    if (!canli(k)) don(k, 0); efekt('hop', 1.2, .6); q.sira(950); await q.git([YOL[0][0], YOL[0][1]], 260, YOL[0][1] - 80); if (canli(k)) q.yere('tepede', false); else bas(cizim(k), .8);
    evre = 'tepe'; mesgul = false; yaz(); s.cagir(); const no = sayac; void soz('kyd-kaydir').then(() => { if (sayac === no) s.soru = 'kyd-kaydir'; });
    // Tepede kıpırdanır; dokunulmazsa bir süre sonra kendi kayar.
    await s.bekle(350); for (let i = 0; s.yasiyor && sayac === no; i++) { if (i > 4 && !mesgul) { void in_(); break; } heves(k); await s.bekle(1250); }
  }
  /** Kaydırakta u0'dan u1'e. */
  async function kay(k: Kim, u0: number, u1: number, ms: number, hiz: (t: number) => number, ek?: (t: number, u: number) => void): Promise<void> {
    const q = kisi[k]; await kareler(s, ms, (t) => { const u = u0 + (u1 - u0) * hiz(t), [x, y, a] = yolda(u); q.koy(x, y, 950); if (canli(k)) q.el.style.transform = `rotate(${a * .8}deg)`; ek?.(t, u); });
  }
  const dik = (k: Kim): void => { kisi[k].el.style.transform = ''; };

  // ── iniş: herkesin kendi hâli ──
  async function in_(): Promise<void> {
    const k = binen!; oluk.classList.remove('kay-parla'); mesgul = true; evre = 'kay'; sayac++; s.sirayla([]); s.soru = ''; yaz(); void soz('kyd-asagi'); const q = kisi[k];
    if (k === 'kino') { q.poz('kayar'); efekt('kayma', 1.2); await kay(k, 0, 1, 820, (t) => t ** 1.7); dik(k); havuzda.push(k); await dal(k); }
    else if (k === 'mila') {
      // Önce ağır ağır; ortada durup bakar, sonra bırakır kendini.
      q.poz('tepede'); efekt('surt', 1.3, .6); await kay(k, 0, .4, 1050, (t) => t * (2 - t)); await s.bekle(420); salla(cizim(k), 2, 300); await s.bekle(330); q.poz('kayar'); efekt('kayma', 1.4); await kay(k, .4, 1, 620, (t) => t ** 1.6); dik(k); havuzda.push(k); await dal(k);
    } else if (k === 'top') {
      let son = 0; await kay(k, 0, 1, 1500, (t) => t, (t, u) => { const f = t * 5, y = yolda(u)[1]; q.koy(q.x, y - Math.abs(Math.sin(f * Math.PI)) * 120, 950); don(k, t * 720); if (Math.floor(f) > son) { son = Math.floor(f); efekt('boing', .9 + son * .1, .7); } }); q.sira(1145);
      for (const b of havuzda.slice()) { await q.git([kisi[b].x, HY - 436], 420, 520); efekt('boing', 1.4); void soz('kyd-hop'); void kisi[b].git([kisi[b].x, HY], 420, HY - 50); efekt(b === 'kino' ? 'gul1' : 'gul2', 1.1, .6); }
      await q.git([HX, 1215], 520, 560); don(k, 0); havuzda.push(k); efekt('pof', 1.2, .7); void sacil(7, 380); hoplat(60, k); await s.bekle(500);
    } else if (k === 'fil') { await filIner(); return; } else { await carpis(); return; }
    binen = null; mesgul = false; if (bekleyen.length) { evre = 'sec'; yaz(); s.cagir(); s.soru = 'kyd-kim'; } else await filGelir();
  }

  async function filGelir(): Promise<void> {
    mesgul = true; yaz(); const f = kisi.fil; f.poz('bekler'); f.koy(-300, YERDE, 1440); for (let i = 0; i < 2; i++) { efekt('gum', .8, .7); sars(7); hoplat(30); await s.bekle(330); } void soz('kyd-geldi');
    for (let i = 1; i <= 4; i++) { await f.git([-300 + 315 * i, YERDE], 330, YERDE - 50, 1, i % 2 ? 3 : -3); efekt('gum', .85, 1); sars(9); hoplat(34); } f.yere('bekler', false); efekt('fil'); bekleyen.push('fil'); evre = 'sec'; mesgul = false; yaz(); s.cagir(); s.soru = 'kyd-kim';
  }
  async function filIner(): Promise<void> {
    const f = kisi.fil; efekt('kayma', .8); await kay('fil', 0, SIKISMA, 760, (t) => t ** 1.5); f.poz('sikisti'); efekt('lastik', .7, 1); efekt('gicir', .8, .8); salla(kaydirak, 2, 420); salla(korkuluk, 2, 420); bas(cizim('fil'), 1.4); await s.bekle(300); void soz('kyd-sikisti'); sikis = SIKISMA; await s.bekle(500); efekt('gul1', 1, .6); hoplat(50); binen = null; evre = 'sikisti'; mesgul = false; yaz(); await s.bekle(900);
    const p = kisi.karpuz; p.poz('karpuz'); p.koy(-160, YERDE, 1440); efekt('devril', .7, .5); void soz('kyd-karpuzgeldi'); await kareler(s, 1500, (t) => { const u = 1 - (1 - t) ** 2; p.koy(-160 + 1120 * u, YERDE, 1440); don('karpuz', -360 * 1.6 + 576 * u); }); don('karpuz', 0); bas(cizim('karpuz'), .8); efekt('kup', .7); bekleyen.push('karpuz'); evre = 'karpuz'; yaz(); s.cagir(); s.soru = 'kyd-karpuzgeldi';
  }
  /** Sıkışan file dokununca bir parmak kayar. */
  async function virt(): Promise<void> { if (mesgul) return; const no = sayac; mesgul = true; yaz(); const u = Math.min(.64, sikis + .045); efekt('lastik', 1 + Math.random() * .4, .9); if (u > sikis) await kay('fil', sikis, u, 260, (t) => t * (2 - t)); sikis = u; bas(cizim('fil'), 1.1, 420); efekt('gul2', 1.1, .5); hoplat(40); if (sayac === no) { mesgul = false; yaz(); s.cagir(); } }

  async function carpis(): Promise<void> {
    evre = 'son'; yaz(); s.bitti = true; const f = kisi.fil, p = kisi.karpuz, once = sikis - .2; efekt('devril', .8, .9); await kay('karpuz', 0, once, 820, (t) => t * t, (t) => don('karpuz', 620 * t * t)); efekt('gum', .8, 1); efekt('patlak', 1, .8); sars(16); bas(cizim('karpuz'), 1.8); bas(cizim('fil'), 1.6); await s.bekle(170);
    f.poz('kayar'); efekt('fil', 1.2); efekt('kayma', .9); await kay('fil', sikis, 1, 420, (t) => t ** 1.3, (t) => { const [x, y] = yolda(once + (1 - once) * t ** 1.3); p.koy(x - 60, y, 949); don('karpuz', 620 + 420 * t); });
    dik('fil'); f.sira(1105); p.sira(1300); efekt('firla'); void p.git([1390, YERDE], 1500, 560).then(async () => { p.sira(1440); efekt('kup', .7); await p.git([1250, YERDE], 520, YERDE - 110); }); void kareler(s, 2000, (t) => don('karpuz', 1040 - 1040 * t * (2 - t))); await f.git([HX, HY + 20], 720, 700, 1, 12);
    // Koca fil düşünce havuzda ne varsa havaya fırlar.
    f.yere('sevinir', false); efekt('gum', .7, 1); efekt('pof', .8, 1); sars(22); void soz('kyd-havada'); void sacil(KAC, 880, 7); efekt('yasasin', 1, .8);
    const { kino, mila, top } = kisi; for (const q of [p, top]) q.el.classList.remove('kay-havada'); top.sira(1440); void top.git([1640, YERDE + 5], 1350, 420).then(() => efekt('boing')); mila.sira(1108); void mila.git([2250, HY], 1250, 700).then(() => mila.yere('sevinir', false)); kino.sira(1110); await kino.git([HX, HY - TEPE], 1200, 690); kino.yere('sevinir', false); efekt('boing', 1.2); bas(cizim('fil'), 1.2); efekt('gul1'); void sacil(8, 300);
    await s.bekle(500); const b = soz('kyd-bitti'); for (let i = 0; i < 3; i++) { bas(cizim('fil'), .5, 420); void mila.git([2250, HY], 420, HY - 70); efekt('hop', 1 + i * .1, .5); await kino.git([HX, HY - TEPE], 430, HY - TEPE - 75); } await b; s.tamamla();
  }

  // ── dokunma ──
  s.cagir = () => { if (s.bitti || mesgul) return; s.sirayla(evre === 'sec' ? bekleyen.map(cizim) : evre === 'karpuz' ? [cizim('karpuz')] : []); };
  s.elYolu = () => { if (s.bitti || mesgul) return null; if (evre === 'tepe') return [[YOL[0][0], 520]]; const k = evre === 'sec' || evre === 'karpuz' ? bekleyen[0] : null; return k ? [[kisi[k].x, 1280]] : null; };
  dokun(s, (x, y) => {
    s.el.querySelector('.el')?.remove(); if (s.bitti) return; const ust = x < 1750 && y < 1230 && y > 240;
    if (!mesgul && evre === 'tepe' && (ust || (binen === 'karpuz' && y < 1230))) { if (binen === 'karpuz' && x > 1050) { void virt(); return; } void in_(); return; }
    if (!mesgul && (evre === 'sikisti' || evre === 'karpuz') && Math.abs(x - kisi.fil.x) < 260 && y < 1160 && y > 520) { void virt(); return; }
    const k = bekleyen.find((a) => Math.abs(x - kisi[a].x) < (a === 'fil' ? 270 : 165) && y > (a === 'fil' ? 920 : 1000)); if (k) { if (!mesgul && (evre === 'sec' || evre === 'karpuz')) void cik(k); else { efekt('hop', 1.3, .4); bas(cizim(k), .8); } return; }
    if (x > 1660 && y > 850) { efekt('pof', 1.3, .5); void sacil(4, 320); hoplat(60); return; }
    if (y < 1230 && x < 1750 && x > 480) { efekt('kup', 1.5, .5); salla(korkuluk, 1, 240); salla(kaydirak, 1, 240); }
  });

  let n = 0; s.her(2100, () => { if (s.bitti || mesgul) return; const l = havuzda.filter(canli); if (evre === 'karpuz') { bas(cizim('fil'), .7, 520); efekt('lastik', 1.5, .35); } if (bekleyen.length && n++ % 2) { const k = bekleyen[n % bekleyen.length]; bas(cizim(k), .4, 520); } else if (l.length) bas(cizim(l[n % l.length]), .5, 520); });
  for (const k of bekleyen) { kisi[k].poz(canli(k) ? 'bekler' : k); kisi[k].koy(...YER[k]!); } yaz();
  return async () => { evre = 'sec'; yaz(); await s.giris('kyd-basla', 'kyd-kim'); };
}
export const kimKayar: Tanim = { ad: 'Kaydıraktan Kim Kayar?', klasor: 'kay', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .66, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
