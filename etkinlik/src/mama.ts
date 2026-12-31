import { efekt } from './ses';
import { belir, golgeKoy, Kisi, kutu, salla, Tutucu, uzaklik, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';
import olcu from './olcu.json';

/**
 * Gaga mı Diş mi: Bulut garson, misafirler masada. Her yemeği yalnız ağzı ona uyan yiyebilir: uzun gaga dar sürahiye girer, kemirici diş cevizi kırar…
 * Uymayan yemek misafirin başına iş açar. Son turda tabaklar karışmıştır; bir tabak başka misafirin önüne bırakılınca ikisi yer değişir.
 */
type Misafir = 'leylek' | 'duru' | 'inek' | 'zurafa' | 'kelebek' | 'kurbaga';
type Yemek = 'surahi' | 'ceviz' | 'ot' | 'dal' | 'cicek' | 'fanus';
const YER: Record<Misafir, Yemek> = { leylek: 'surahi', duru: 'ceviz', inek: 'ot', zurafa: 'dal', kelebek: 'cicek', kurbaga: 'fanus' };
const BOS: Partial<Record<Yemek, string>> = { surahi: 'surahi-bos', dal: 'dal-bos', fanus: 'tabak' };
const TUR: { kim: Misafir[]; yemek: Yemek[]; karisik?: boolean }[] = [
  { kim: ['leylek', 'duru', 'inek'], yemek: ['ot', 'surahi', 'ceviz'] }, { kim: ['zurafa', 'kelebek', 'kurbaga'], yemek: ['fanus', 'dal', 'cicek'] },
  { kim: ['inek', 'kurbaga', 'leylek'], yemek: ['surahi', 'ot', 'fanus'], karisik: true },
];
const MISAFIRLER = Object.keys(YER) as Misafir[], YEMEKLER = Object.values(YER);
/** X: üç sandalye. MY: tabakların masada durduğu çizgi. SY: servis sırasının üstü. */
const X = [1040, 1590, 2140], MY = 962, SY = 1412, SX = [1200, 1590, 1980], BULUT: Nokta = [545, 1435], ARKA = 1010;
/** Uzun yemekler misafirin yüzünü kapatmasın diye yanına konur. */
const YANA: Partial<Record<Yemek, number>> = { surahi: -175, dal: 200, cicek: 185 }, onu = (f: Yemek, i: number): number => X[i] + (YANA[f] ?? 0);

function kur(s: Sayfa): () => Promise<void> {
  const genis = (ad: string, x: number, y: number, en: number, z: number): HTMLImageElement => { const o = en / s.olcu(ad)[0]; return s.koy(ad, x - en / 2, y, o, z); };
  const etek = 895 + s.olcu('masa')[1] * 1680 / s.olcu('masa')[0]; Object.assign(golgeKoy(s, X[1], etek, 1660, 199).style, { top: etek - 62 + 'px', height: '92px' }); genis('masa', X[1], 895, 1680, 200); genis('servis', X[1], SY - 14, 1300, 240);
  // Misafirler masanın arkasındaki bu pencerenin içinde durur; eğilince masanın ardında kaybolurlar.
  const arka = document.createElement('div'); Object.assign(arka.style, { left: '0', top: '0', width: '2720px', height: ARKA + 'px', overflow: 'hidden', zIndex: '100' }); s.sahne.append(arka);
  const kisi = {} as Record<Misafir, Kisi>;
  for (const m of MISAFIRLER) { const k = kisi[m] = new Kisi(s, m, ['bekler', 'yer', 'sasir'], 1); k.el.style.position = 'absolute'; k.el.classList.add('hedef'); arka.append(k.el); k.poz('bekler'); }
  const bulut = new Kisi(s, 'bulut', ['bekler', 'sasir', 'sevinir'], 1); bulut.poz('bekler'); bulut.koy(...BULUT, 300); bulut.golgeli(360);
  const r = {} as Record<Yemek, HTMLImageElement>, yer = {} as Record<Yemek, Nokta>, simdi = {} as Record<Yemek, string>;
  /** Yemeğin çizimini değiştirir (dolu, boş); alt ortası yerinde kalır. */
  const ciz = (f: Yemek, ad: string): void => { const [w, h] = s.olcu(ad), [x, y] = yer[f]; simdi[f] = ad; r[f].src = `../assets/etkinlik/mama/${ad}.webp`; Object.assign(r[f].style, { width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h + 'px' }); };
  const koy = (f: Yemek, x: number, y: number, z: number): void => { yer[f] = [x, y]; r[f].style.zIndex = String(z); ciz(f, simdi[f]); };
  for (const f of YEMEKLER) { r[f] = s.koy(f, 0, 0, 1, 400); r[f].classList.add('masada'); r[f].style.visibility = 'hidden'; simdi[f] = f; yer[f] = [0, 0]; } for (const a of Object.values(BOS)) s.resim(a);
  const sinek = s.koy('sinek', 0, 0, 1, 600), [sw, sh] = s.olcu('sinek'); sinek.style.visibility = 'hidden';

  let n = 0, mesgul = true, yanlis = 0, tuttu = 0, doydu: boolean[] = [], onunde: Yemek[] = [];
  const kim = (i: number): Misafir => TUR[n].kim[i], boy = (m: Misafir): number => s.olcu(m + '-bekler')[1];
  const yaz = (): void => { s.el.dataset.oyun = JSON.stringify({ n, mesgul, kim: TUR[n]?.kim, doydu, onunde, yer: Object.fromEntries(YEMEKLER.filter((f) => r[f].style.visibility !== 'hidden').map((f) => [f, [yer[f][0], yer[f][1] - s.olcu(f)[1] / 2]])) }); };
  const serbest = (a: boolean): void => { mesgul = !a; yaz(); };
  const kalan = (): Yemek[] => TUR[n].yemek.filter((f) => !doydu[TUR[n].kim.findIndex((m) => YER[m] === f)]);
  /** Yemek yay çizerek yeni yerine gider. */
  async function sek(f: Yemek, x: number, y: number, z: number, ms: number, yay: number, aci = 0): Promise<void> {
    const [x0, y0] = yer[f], kare: Keyframe[] = []; koy(f, x, y, z); for (let i = 0; i <= 16; i++) { const t = i / 16; kare.push({ transform: `translate(${(x0 - x) * (1 - t)}px,${(y0 - y) * (1 - t) - yay * 4 * t * (1 - t)}px) rotate(${aci * t}deg)` }); } await s.biter(r[f].animate(kare, { duration: ms }));
  }
  const oynat = (k: Kisi, kare: Keyframe[], ms: number, kez = 1): Promise<void> => s.biter(k.el.animate(kare, { duration: ms, iterations: kez }));
  /** Sinek, misafirin başının çevresinde döner. */
  async function don(x: number, y: number, tur: number, ms: number): Promise<void> {
    Object.assign(sinek.style, { visibility: 'visible', left: x - sw / 2 + 'px', top: y - sh / 2 + 'px' }); const kare: Keyframe[] = [], K = 24;
    for (let i = 0; i <= K; i++) { const t = i / K, a = t * tur * 2 * Math.PI + Math.PI / 2, g = Math.sin(t * Math.PI); kare.push({ transform: `translate(${Math.cos(a) * 230 * g}px,${(1 - t) * 260 + Math.sin(a) * 90 * g}px) scaleX(${Math.sin(a) > 0 ? 1 : -1})` }); } await s.biter(sinek.animate(kare, { duration: ms }));
  }

  async function ye(i: number): Promise<void> {
    const m = kim(i), k = kisi[m], f = YER[m], x = X[i]; doydu[i] = true; yaz(); void s.anlat('mm-d-' + m); k.poz('bekler');
    if (m === 'leylek') { s.sonra(120, () => efekt('su', 1.4)); s.sonra(430, () => efekt('su', 1.6)); await oynat(k, [{ transform: 'none' }, { transform: 'translate(56px,64px) rotate(-10deg)' }, { transform: 'none' }], 310, 2); ciz(f, 'surahi-bos'); salla(r[f], 6); }
    if (m === 'duru') { for (let q = 0; q < 3; q++) { efekt('tik', .8 + q * .15); await oynat(k, [{ transform: 'none' }, { transform: `translateY(26px) rotate(${q % 2 ? 4 : -4}deg)` }, { transform: 'none' }], 170); } r[f].style.visibility = 'hidden'; efekt('pof', 1.6); }
    if (m === 'inek') { efekt('hisir'); void oynat(k, [{ transform: 'none' }, { transform: 'translateY(50px)' }, { transform: 'none' }], 420); await s.biter(r[f].animate([{ transform: 'none' }, { transform: 'translateY(-30px) scale(.9)' }, { transform: 'translateY(-150px) scale(.1)' }], { duration: 420, easing: 'ease-in' })); r[f].style.visibility = 'hidden'; }
    if (m === 'zurafa') { efekt('hisir', 1.2); await oynat(k, [{ transform: 'none' }, { transform: 'translateY(-34px) rotate(3deg)' }, { transform: 'none' }], 380); ciz(f, 'dal-bos'); salla(r[f], 5); }
    if (m === 'kelebek') { k.yere('yer', false); efekt('ip', 1.5); salla(r[f], 5, 600); await oynat(k, [{ transform: 'none' }, { transform: 'translateY(20px) scale(1.03,.96)' }, { transform: 'none' }], 260, 2); }
    if (m === 'kurbaga') { ciz(f, 'tabak'); efekt('kanat', 1.8); const d = ARKA - s.olcu('kurbaga-yer')[1] + 30; void s.bekle(560).then(() => { k.yere('yer', false); efekt('lap', 1.4); }); await don(x, d, 1, 700); await s.biter(sinek.animate([{ transform: 'none' }, { transform: 'translateY(230px) scale(.4)' }], { duration: 170, easing: 'ease-in' })); sinek.style.visibility = 'hidden'; k.poz('bekler'); efekt('ham'); await oynat(k, [{ transform: 'none' }, { transform: 'scale(1.1,.9)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], 300); }
    else { k.yere('yer', false); efekt('ham', m === 'inek' ? .8 : 1.1); void oynat(k, [{ transform: 'none' }, { transform: 'scale(1.03,.96)' }, { transform: 'none' }], 190, 4); }
    s.tikSahne(x + 185, ARKA - boy(m) + 70, 130); yaz();
  }

  /** Ağzı uymayınca: her yemeğin kendi şakası. */
  async function aksilik(i: number, f: Yemek): Promise<void> {
    const m = kim(i), k = kisi[m], e = r[f], x = X[i], yuzY = ARKA - boy(m) * .56, [, h] = s.olcu(f), soz = s.anlat('mm-y-' + f); k.poz('sasir');
    if (f === 'surahi') { // burnu dar ağza sıkışır
      const dy = yuzY - (yer[f][1] - h / 2); efekt('lap'); const a = `translate(${x - yer[f][0] + h * .5}px,${dy}px) rotate(`; await s.biter(e.animate([{ transform: 'none' }, { transform: a + '-92deg)' }], { duration: 220, easing: 'ease-in' }));
      void oynat(k, [{ transform: 'none' }, { transform: 'translateX(-14px) rotate(-4deg)' }, { transform: 'translateX(14px) rotate(4deg)' }, { transform: 'none' }], 240, 4); s.sonra(150, () => efekt('su', 1.3)); await s.biter(e.animate([{ transform: a + '-92deg)' }, { transform: a + '-108deg)' }, { transform: a + '-78deg)' }, { transform: a + '-92deg)' }], { duration: 240, iterations: 4 })); efekt('boing');
    } else if (f === 'ceviz') { // kırılmaz, fırlar, Bulut'un kafasına düşer
      efekt('tik', .7); await oynat(k, [{ transform: 'none' }, { transform: 'translateY(30px)' }, { transform: 'none' }], 200, 2); efekt('tukur'); await sek(f, BULUT[0], BULUT[1] - s.olcu('bulut-bekler')[1] + 40, 420, 560, 260, -540); efekt('gum', 1.5); bulut.yere('sasir'); s.sonra(150, () => efekt('gul2'));
    } else if (f === 'ot') { // kâse kafasına peruk olur
      const a = `translateY(${ARKA - boy(m) + 70 - (yer[f][1] - h / 2)}px) rotate(`; efekt('hop'); await s.biter(e.animate([{ transform: 'none' }, { transform: a + '180deg)' }], { duration: 300, easing: 'ease-out' })); efekt('gul1'); void oynat(k, [{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 300, 3); await s.biter(e.animate([{ transform: a + '180deg)' }, { transform: a + '192deg)' }, { transform: a + '168deg)' }, { transform: a + '180deg)' }], { duration: 300, iterations: 3 })); efekt('hisir');
    } else if (f === 'dal') { for (const y of [70, 110]) { efekt('hop'); await oynat(k, [{ transform: 'none' }, { transform: `translateY(${-y}px)` }, { transform: 'none' }], 300); } efekt('geri'); salla(e, 5); await oynat(k, [{ transform: 'none' }, { transform: 'translateY(60px) scale(1.08,.86)' }, { transform: 'none' }], 340);
    } else if (f === 'cicek') { efekt('hisir', 1.4); await oynat(k, [{ transform: 'none' }, { transform: 'translateY(26px)' }, { transform: 'translateY(-26px) scale(.96,1.05)' }], 460); efekt('tukur'); void oynat(k, [{ transform: 'translateY(40px) scale(1.1,.88)' }, { transform: 'none' }], 300);
    } else { ciz(f, 'tabak'); efekt('kanat', 1.8); s.sonra(500, () => efekt('kanat', 2)); void oynat(k, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 550, 2); await don(x, ARKA - boy(m) + 110, 2, 1200); sinek.style.visibility = 'hidden'; ciz(f, f); }
    const q = TUR[n].yemek.indexOf(f); await sek(f, SX[q], SY, 400, 460, 190, f === 'ceviz' || f === 'fanus' || f === 'dal' ? 0 : 360); efekt('birak'); if (!doydu[i]) k.poz('bekler'); if (bulut.simdi === 'sasir') s.sonra(500, () => bulut.poz('bekler'));
    yanlis++; serbest(true); s.cagir(); ipucu(f); await soz; if (!mesgul) s.soru = 'mm-' + (n + 1);
  }
  function ipucu(f: Yemek): void {
    if (yanlis < 2) return; const i = TUR[n].kim.findIndex((m) => YER[m] === f); if (i < 0 || doydu[i]) return; const e = kisi[kim(i)].el; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu'));
    if (yanlis >= 3) { const b = kutu(r[f]); void s.elGoster([b.x + b.w / 2, b.y + b.h / 2], s.ekranda(X[i], MY - 220)); }
  }

  async function ver(f: Yemek, i: number, u: Ucan): Promise<void> {
    if (doydu[i] || (TUR[n].karisik && onunde[i] === f)) { salla(kisi[kim(i)].el, 4); void u.don(); return; }
    serbest(false); const h = s.olcu(simdi[f])[1], a = onunde.indexOf(f); await u.git(onu(f, i), MY - h / 2, 1, 170); koy(f, onu(f, i), MY, 260); u.kaldir(); efekt('birak');
    if (!TUR[n].karisik) { if (YER[kim(i)] !== f) { await aksilik(i, f); return; } yanlis = 0; await ye(i); await sonraki(); return; }
    // karışık tur: iki tabak yer değişir
    const g = onunde[i]; onunde[i] = f; onunde[a] = g; efekt('hop'); await sek(g, onu(g, a), MY, 260, 380, 150); efekt('birak'); const iyi = [i, a].filter((j) => YER[kim(j)] === onunde[j]);
    if (!iyi.length) { yanlis++; for (const j of [i, a]) kisi[kim(j)].yere('sasir', false); efekt('geri'); void s.anlat('mm-y-' + f); serbest(true); s.cagir(); ipucu(f); return; }
    yanlis = 0; for (const j of iyi) { await ye(j); await s.bekle(250); } await sonraki();
  }
  async function sonraki(): Promise<void> {
    if (!doydu.every(Boolean)) { serbest(true); s.cagir(); return; }
    await s.bekle(700); efekt('gegir'); s.sonra(260, () => efekt('gegir', 1.4)); bulut.poz('sevinir'); void bulut.zipla(70, 'sevinir'); TUR[n].kim.forEach((m) => void oynat(kisi[m], [{ transform: 'none' }, { transform: 'translateY(-40px)' }, { transform: 'none' }], 320, 2));
    if (n === TUR.length - 1) { s.bitti = true; const b = s.anlat('mm-bitti'); efekt('yasasin'); await s.bekle(1300); s.tamamla(); await b; return; }
    efekt('yasasin'); await s.bekle(850); s.sahne.querySelectorAll(':scope > img[src$="/tik.webp"]').forEach((q) => q.remove()); const eski = TUR[n].kim; efekt('kayma');
    await Promise.all([...eski.map(async (m, i) => { await s.bekle(i * 80); const k = kisi[m]; await s.biter(k.el.animate([{ transform: 'none' }, { transform: `translateY(${boy(m) + 160}px)` }], { duration: 300, easing: 'ease-in' })); k.gizle(); }), ...TUR[n].yemek.map(async (f) => { await s.biter(r[f].animate([{ scale: '1' }, { scale: '0' }], { duration: 220 })); r[f].style.visibility = 'hidden'; simdi[f] = f; })]);
    n++; bulut.poz('bekler'); await gelsin(); serbest(true); s.cagir(); await s.anlat('mm-' + (n + 1), true);
  }
  /** Yeni misafirler masanın ardından çıkar, yemekler gelir. */
  async function gelsin(): Promise<void> {
    const { kim: l, yemek, karisik } = TUR[n]; doydu = l.map(() => false); onunde = karisik ? [...yemek] : [];
    await Promise.all(l.map(async (m, i) => { await s.bekle(i * 130); const k = kisi[m]; k.poz(karisik ? 'sasir' : 'bekler'); k.koy(X[i], ARKA, 100 + i); efekt('hop', 1 + i * .15); await s.biter(k.el.animate([{ transform: `translateY(${boy(m) + 60}px)` }, { transform: 'translateY(-46px) scale(.97,1.04)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })); }));
    yemek.forEach((f, i) => { simdi[f] = f; r[f].classList.remove('tutuldu'); r[f].style.visibility = 'visible'; if (karisik) koy(f, onu(f, i), MY, 260); else koy(f, SX[i], SY, 400); belir(r[f], 280, i * 90); s.sonra(i * 90, () => efekt('birak', 1 + i * .1)); }); yaz();
  }

  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: string | null = null, az = 60; for (const f of kalan()) { const [w, h] = s.olcu(simdi[f]), [fx, fy] = yer[f], q = uzaklik([fx - w / 2, fy - h, w, h], x, y) + Math.abs(x - fx) * .05; if (q < az) { az = q; en = f; } } return en; },
    cizim: (f) => ({ ad: simdi[f as Yemek], en: s.olcu(simdi[f as Yemek])[0] * s.oran, kaynak: r[f as Yemek], kalk: .7 }),
    tut: () => { tuttu++; s.sahne.classList.add('tutuyor'); },
    ust: (f, x, y) => { if (!f) s.sahne.classList.remove('tutuyor'); TUR[n].kim.forEach((m, i) => kisi[m].el.classList.toggle('ustunde', !!f && !doydu[i] && Math.abs(x - X[i]) < 270 && y < MY + 170)); },
    birak: (f, x, y, u) => { const i = X.findIndex((q) => Math.abs(x - q) < 270); if (i < 0 || y > MY + 170) void u.don(); else void ver(f as Yemek, i, u); },
    bos: (_, x, y) => {
      if (mesgul) return; const i = X.findIndex((q) => Math.abs(x - q) < 220); if (i >= 0 && y < MY && y > ARKA - boy(kim(i))) { salla(kisi[kim(i)].el, 4); efekt('hop', 1.3); void s.anlat('mm-a-' + kim(i)); return; }
      if (Math.abs(x - BULUT[0]) < 200 && y > 560) { void bulut.zipla(50); efekt('hop'); void s.anlat('mm-' + (n + 1), true); return; } efekt('al'); s.cagir();
    },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(kalan().map((f) => r[f])); };
  return async () => { yaz(); efekt('zil'); void bulut.zipla(60); const soz = s.anlat('mm-basla'); await gelsin(); serbest(true); s.cagir(); await soz; if (!tuttu && !n) await s.anlat('mm-1', true); else if (!n) s.soru = 'mm-1'; };
}
export const mama: Tanim = { ad: 'Gaga mı Diş mi?', klasor: 'mama', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur: (s) => ('mama' in olcu ? kur(s) : () => {}) };
