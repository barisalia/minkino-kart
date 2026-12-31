import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, firlat, golgeKoy, Kisi, kitapNoktasi, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Nereden Çekti: çocuk Mino'yu fil ile Kino'nun çevresinde gezdirir, fotoğraf makinesinin ekranında görüntü her adımda değişir:
 * önden, yandan, arkadan; öne geçen büyür, arkada kalan kapanır. Örnekle aynısını bulunca pembe düğmeye basar. Sonra ekrana kelebek konar,
 * çocuk görmeden düşünür. En son fil ile Kino'yu kendi süsler, istediği yerden çeker: fotoğraf onun seçtiği gibi çıkar.
 */
type Yer = 'on' | 'arka' | 'sag' | 'sol';
type Hayvan = 'fil' | 'kopek';
type Sus = 'sapka' | 'ordek' | 'tac' | 'ananas';
/** Mino'nun fil ile Kino'nun çevresindeki yolu ve dört minder (açı; 90° önü). */
const MX = 1000, MY = 985, RX = 575, RY = 430, ACI: Record<Yer, number> = { on: 90, arka: 270, sag: 0, sol: 180 }, YERLER = Object.keys(ACI) as Yer[];
const HAYVAN: Hayvan[] = ['fil', 'kopek'], HX = [770, 1195], HY = 1040, HB: Record<Hayvan, number> = { fil: 600, kopek: 470 }, KOL = 215, UZAK = 900;
/** yuz: 1 bize bakar, -1 arkasını döner. */
const TUR: { yuz: 1 | -1; hedef: Yer | null; kelebek?: boolean }[] = [{ yuz: 1, hedef: 'arka' }, { yuz: 1, hedef: 'sag' }, { yuz: -1, hedef: 'arka', kelebek: true }, { yuz: 1, hedef: null }];
/** Süslerin çizimi, hayvanın boyuna göre eni ve başa ne kadar gömüldüğü. */
const SUS: Record<Sus, { ad: string; en: number; dal: number; x: number }> = { sapka: { ad: 'sapka/sapka', en: .5, dal: .16, x: 540 }, ordek: { ad: 'karga/ordek', en: .42, dal: .1, x: 755 }, tac: { ad: 'esya/tac', en: .44, dal: .5, x: 1255 }, ananas: { ad: 'mutfak/ananas-meyve', en: .24, dal: .1, x: 1430 } }, SUSLER = Object.keys(SUS) as Sus[];
/** Başın tepesi, çizimin eninin ve boyunun oranı olarak. */
const TEPE: Record<string, Nokta> = { 'fil-on': [.5, .075], 'fil-arka': [.5, .06], 'fil-yan': [.655, .05], 'kopek-on': [.5, .03], 'kopek-arka': [.5, .03], 'kopek-yan': [.5, .02] };
/** Makine çiziminin sahnedeki yeri ve ekranının çizimdeki oranları. */
const MAK = { x: 1722, y: 890, w: 632 }, DELIK = { x: .12, y: .235, w: .76, h: .64 };
const ORNEK = { x: 1868, y: 262, w: 470 };

const rad = (a: number): number => a * Math.PI / 180, yakinYer = (a: number): Yer => YERLER.reduce((e, y) => (fark(ACI[y], a) < fark(ACI[e], a) ? y : e)), fark = (a: number, b: number): number => Math.abs(((a - b) % 360 + 540) % 360 - 180);
const tam = (r: HTMLElement, x: number, y: number, w: number, h: number): void => { Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); };

function kur(s: Sayfa): () => Promise<void> {
  const giyen: Record<Hayvan, Sus | null> = { fil: null, kopek: null }; let n = 0, mesgul = true, yanlis = 0, aci = 62, gezdi = false, cekildi = 0;
  const minder = {} as Record<Yer, HTMLImageElement>, [mw, mh] = s.olcu('minder'), yol = (a: number): Nokta => [MX + RX * Math.cos(rad(a)) + 60 * Math.max(0, -Math.sin(rad(a))), MY + RY * Math.sin(rad(a))]; for (const y of YERLER) { const [x, b] = yol(ACI[y]), o = 280 / mw; minder[y] = s.koy('minder', x - 140, b - mh * o * .62, o, b - 90); minder[y].dataset.yer = y; }
  const hayvan = {} as Record<Hayvan, Kisi>; for (const h of HAYVAN) hayvan[h] = new Kisi(s, h, ['on', 'arka'], HB[h] / s.olcu(h + '-on')[1]).golgeli(h === 'fil' ? 560 : 330);
  const mino = new Kisi(s, 'arya', ['yan', 'arka', 'on'], .52).golgeli(250);
  // ── görüntü: aynı kurulum hem ekranda hem fotoğraf kâğıdında kullanılır ──
  interface Kare { ic: HTMLElement; w: number; h: number; fon: HTMLImageElement; r: Record<string, HTMLImageElement>; sus: Partial<Record<Sus, HTMLImageElement>> }
  const kare = (e: HTMLElement, x: number, y: number, w: number, h: number): Kare => { const ic = document.createElement('div'); tam(ic, x, y, w, h); ic.style.overflow = 'hidden'; ic.style.isolation = 'isolate'; e.append(ic); const fon = s.resim('fon', ic), r: Kare['r'] = {}; for (const a of HAYVAN) for (const p of ['on', 'arka', 'yan']) r[`${a}-${p}`] = s.resim(`${a}-${p}`, ic); return { ic, w, h, fon, r, sus: {} }; };
  /** Verilen açıdan bakılınca kim nerede, ne büyüklükte, hangi yüzüyle görünür. */
  function ciz(k: Kare, a: number): void {
    const { w: W, h: H } = k, c = Math.cos(rad(a)), q = Math.sin(rad(a)), yuz = TUR[Math.min(n, 3)].yuz, bh = H * 1.36, bw = bh * 2720 / 1530; tam(k.fon, -(bw - W) * (.5 + .5 * c), -bh * .02, bw, bh); for (const r of Object.values(k.r)) r.style.opacity = '0'; for (const r of Object.values(k.sus)) r.style.opacity = '0';
    for (const h of HAYVAN) {
      const x = (h === 'fil' ? -KOL : KOL) * (yuz === 1 ? 1 : -1), d = UZAK - x * c, o = UZAK / d, bak = yuz * q, poz = bak > .707 ? 'on' : bak < -.707 ? 'arka' : 'yan', ad = `${h}-${poz}`, [iw, ih] = s.olcu(ad), m = .64 * H / 600 * o * HB[h] / s.olcu(h + '-on')[1], ters = poz === 'yan' && yuz * c > 0, X = W / 2 + x * q * .64 * H / 600 * o, Y = H * (.64 + .27 * o), z = Math.round(100 * o), r = k.r[ad];
      tam(r, X - iw * m / 2, Y - ih * m, iw * m, ih * m); r.style.opacity = '1'; r.style.zIndex = String(z); r.style.transform = ters ? 'scaleX(-1)' : ''; const g = giyen[h]; if (!g) continue;
      const u = SUS[g], e = k.sus[g] ??= s.resim(u.ad, k.ic), [sw, sh] = s.olcu(u.ad), en = u.en * HB[h] / 600 * .64 * H * o, boy = en * sh / sw, t = TEPE[ad]; tam(e, X + (ters ? .5 - t[0] : t[0] - .5) * iw * m - en / 2, Y - ih * m * (1 - t[1]) - boy * (1 - u.dal), en, boy); e.style.opacity = '1'; e.style.zIndex = String(z + 1); e.style.transform = ters ? 'scaleX(-1)' : '';
    }
  }
  const [cw, ch] = s.olcu('cerceve'), kagit = (x: number, y: number, w: number, z: number): { el: HTMLDivElement; k: Kare } => { const el = document.createElement('div'), h = w * ch / cw; tam(el, x, y, w, h); el.style.zIndex = String(z); s.sahne.append(el); tam(s.resim('cerceve', el), 0, 0, w, h); return { el, k: kare(el, w * .085, h * .08, w * .83, h * .7) }; };
  const ornek = kagit(ORNEK.x, ORNEK.y, ORNEK.w, 2400), makine = document.createElement('div'), [aw, ah] = s.olcu('makine-arka'), mb = MAK.w * ah / aw; tam(makine, MAK.x, MAK.y, MAK.w, mb); makine.style.zIndex = '2500'; makine.dataset.ad = 'makine'; s.sahne.append(makine);
  const ekran = kare(makine, MAK.w * DELIK.x, mb * DELIK.y, MAK.w * DELIK.w, mb * DELIK.h), govde = s.resim('makine-arka', makine); tam(govde, 0, 0, MAK.w, mb); govde.style.zIndex = '2';
  const konuk = s.resim('hece/kelebek', makine), kw = MAK.w * .8; tam(konuk, MAK.w * .1, mb * .5 - kw * .42, kw, kw * 320 / 379); konuk.style.zIndex = '3'; konuk.style.visibility = 'hidden'; konuk.animate([{ scale: '1 1' }, { scale: '.9 1' }, { scale: '1 1' }], { duration: 1500, iterations: Infinity, easing: 'ease-in-out' });
  const susler = {} as Record<Sus, HTMLImageElement>, susGolge: HTMLImageElement[] = [], fotolar: HTMLDivElement[] = [];
  const susOlcu = (a: Sus, h: Hayvan = 'kopek'): [number, number] => { const [w, b] = s.olcu(SUS[a].ad), en = SUS[a].en * HB[h]; return [en, en * b / w]; };
  for (const a of SUSLER) { const [w, h] = susOlcu(a); susGolge.push(golgeKoy(s, SUS[a].x, 1450, w * 1.05, 1390)); susler[a] = s.resim(SUS[a].ad, s.sahne); tam(susler[a], SUS[a].x - w / 2, 1452 - h, w, h); susler[a].style.zIndex = '1445'; susler[a].style.visibility = 'hidden'; } susGolge.forEach((g) => { g.style.visibility = 'hidden'; });

  // ── Mino'nun yeri ──
  let tut = -1, adim = 0;
  function koyMino(a: number, yuru = true): void {
    const once = aci; aci = ((a % 360) + 360) % 360; const [x, y] = yol(aci), q = Math.sin(rad(aci)), o = .8 + .2 * (y - (MY - RY)) / (2 * RY); if (yuru) { adim += fark(aci, once); if (adim > 26) { adim = 0; efekt('in', 1.5); } } mino.koy(x, y, y + 5); mino.el.style.transform = `translateY(${yuru ? -Math.abs(Math.sin(adim / 26 * Math.PI)) * 16 : 0}px) scale(${o})`;
    const p = q > .72 ? 'arka' : q < -.72 ? 'on' : 'yan'; mino.poz(p).style.scale = p === 'yan' && Math.cos(rad(aci)) > 0 ? '-1 1' : '1 1'; ciz(ekran, aci);
  }
  /** Çemberin üstünden, kısa yoldan verilen açıya yürür. */
  let yol_ = 0, varis: Yer | null = null;
  const yuru = (a: number, hiz = 3.4): Promise<void> => new Promise((r) => { const no = ++yol_, b = aci, d = ((a - b) % 360 + 540) % 360 - 180, ms = Math.max(120, Math.abs(d) * hiz), t0 = performance.now(), f = (t: number): void => { if (!s.yasiyor || tut !== -1 || no !== yol_) { r(); return; } const u = Math.max(0, Math.min(1, (t - t0) / ms)); koyMino(b + d * u); if (u < 1) requestAnimationFrame(f); else { koyMino(a, false); r(); } }; requestAnimationFrame(f); });
  async function dur(y: Yer): Promise<void> { varis = y; await yuru(ACI[y]); if (tut !== -1 || mesgul || varis !== y) return; varis = null; efekt('birak'); gezdi = true; minder[y].animate([{ scale: '1' }, { scale: '1.15 .85' }, { scale: '1' }], { duration: 220 }); if (n === 0 && !cekildi && y === TUR[0].hedef) { s.sirayla([makine]); await s.anlat('fo-bas', true); } }
  const nokta = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), acisi = ([x, y]: Nokta): number => Math.atan2((y - MY) / RY, (x - MX) / RX) * 180 / Math.PI, minoda = (x: number, y: number): boolean => Math.abs(x - mino.x) < 170 && y < mino.y + 70 && y > mino.y - 400;
  s.el.addEventListener('pointerdown', (e) => { if (mesgul || !s.basladi || s.bitti || tut !== -1 || !e.isPrimary || tutucu.tutulan) return; const [x, y] = nokta(e); if (!minoda(x, y)) return; e.stopImmediatePropagation(); if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); tut = e.pointerId; varis = null; efekt('al'); s.sahne.classList.add('tutuyor'); }, true);
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== tut) return; const [x, y] = nokta(e); if (Math.hypot((x - MX) / RX, (y - 150 - MY) / RY) < .22) return; const a = acisi([x, y - (y > MY ? 60 : 130)]), d = ((a - aci) % 360 + 540) % 360 - 180; koyMino(aci + Math.max(-24, Math.min(24, d))); });
  const son = (e: PointerEvent): void => { if (e.pointerId !== tut) return; tut = -1; s.sahne.classList.remove('tutuyor'); void dur(yakinYer(aci)); }; birakmayiDinle(s.el, son);

  // ── süsler ──
  const giydir = (h: Hayvan): void => { const k = hayvan[h], g = giyen[h]; k.el.querySelector('.sus')?.remove(); if (!g) return; const [w, b] = susOlcu(g, h), [iw, ih] = s.olcu(h + '-on'), o = HB[h] / ih, t = TEPE[h + '-on'], r = s.resim(SUS[g].ad, k.el); r.className = 'sus'; Object.assign(r.style, { width: w + 'px', left: (t[0] - .5) * iw * o - w / 2 + 'px', bottom: HB[h] * (1 - t[1]) - b * SUS[g].dal + 'px' }); belir(r, 320); };
  const hangi = (x: number, y: number): Hayvan | null => HAYVAN.find((h) => Math.abs(x - hayvan[h].x) < (h === 'fil' ? 270 : 165) && y < HY + 20 && y > HY - HB[h] - 190) ?? null;
  let oncekiGiyen: Hayvan | null = null;
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul || n !== 3) return null; const a = SUSLER.find((q) => { const [w, h] = susOlcu(q); return susler[q].style.visibility === 'visible' && Math.abs(x - SUS[q].x) < w / 2 + 25 && y > 1452 - h - 30; }); if (a) return a; const h = hangi(x, y), g = h && giyen[h]; if (!h || !g || y > HY - HB[h] * .9) return null; return g; },
    cizim: (a) => ({ ad: SUS[a as Sus].ad, en: susOlcu(a as Sus, 'fil')[0] * s.oran, kaynak: susler[a as Sus], kalk: .7 }), tut: (a) => { oncekiGiyen = null; susGolge[SUSLER.indexOf(a as Sus)].style.visibility = 'hidden'; for (const h of HAYVAN) if (giyen[h] === a) { oncekiGiyen = h; giyen[h] = null; giydir(h); ciz(ekran, aci); } }, ust: (a, x, y) => { const h = a ? hangi(x, y) : null; for (const q of HAYVAN) hayvan[q].el.classList.toggle('parlak', q === h); },
    iptal: (a, u) => {
      u.kaldir();
      if (oncekiGiyen) {
        giyen[oncekiGiyen] = a as Sus;
        giydir(oncekiGiyen);
        ciz(ekran, aci);
      } else susGolge[SUSLER.indexOf(a as Sus)].style.visibility = 'visible';
    },
    birak: (a, x, y, u) => { const h = hangi(x, y); if (!h) { susler[a as Sus].style.visibility = 'visible'; void u.don(); s.sonra(260, () => { susGolge[SUSLER.indexOf(a as Sus)].style.visibility = 'visible'; }); return; } const eski = giyen[h]; if (eski) { susler[eski].style.visibility = 'visible'; susGolge[SUSLER.indexOf(eski)].style.visibility = 'visible'; } u.kaldir(); susler[a as Sus].classList.remove('tutuldu'); susler[a as Sus].style.visibility = 'hidden'; giyen[h] = a as Sus; giydir(h); ciz(ekran, aci); efekt('hop'); s.sonra(120, () => efekt(h === 'fil' ? 'fil' : 'gul1')); void hayvan[h].zipla(50); s.sonra(600, () => s.sirayla([makine])); },
    bos: (_, x, y) => {
      if (mesgul) return; if (x > MAK.x - 20 && x < MAK.x + MAK.w + 20 && y > MAK.y - 20 && y < MAK.y + mb + 20) { void bas(); return; }
      const h = hangi(x, y), m = YERLER.map((q) => [q, Math.hypot(x - yol(ACI[q])[0], y - yol(ACI[q])[1])] as const).sort((p, q) => p[1] - q[1])[0]; /* Arka minder filin başının arkasında kalır: tam üstüne basan minderi seçmiştir. */ if (h && m[1] > 130 && y > HY - HB[h] && fark(aci, 90) > 1) { efekt(h === 'fil' ? 'fil' : 'hop'); void hayvan[h].zipla(60); return; } if (m[1] < 260) { efekt('al'); void dur(m[0]); return; } if (h) { efekt(h === 'fil' ? 'fil' : 'hop'); void hayvan[h].zipla(60); return; } efekt('al'); if (x > ORNEK.x && y < 800) salla(ornek.el, 5); s.cagir();
    },
  });

  // ── tur ──
  function diz(): void { const { yuz, hedef, kelebek } = TUR[n]; HAYVAN.forEach((h, i) => { hayvan[h].poz(yuz === 1 ? 'on' : 'arka'); hayvan[h].koy(HX[yuz === 1 ? i : 1 - i], HY + i, HY + i); }); if (hedef) ciz(ornek.k, ACI[hedef]); else ornek.el.style.visibility = 'hidden'; konuk.style.visibility = kelebek ? 'visible' : 'hidden'; ciz(ekran, aci); }
  const parla = (): void => { void s.biter(s.sahne.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.7)' }, { filter: 'brightness(1)' }], { duration: 260 })); };
  async function bas(): Promise<void> {
    if (mesgul) return; mesgul = true; cekildi++; s.el.querySelector('.el')?.remove(); /* Yolda basılırsa Mino önce gittiği yere varır; fotoğraf durduğu yerden çıkar. */ const yer = varis ?? yakinYer(aci), { hedef, kelebek, yuz } = TUR[n]; varis = null; await yuru(ACI[yer]); efekt('tik', 1.7); void s.biter(makine.animate([{ transform: 'none' }, { transform: 'translateY(10px) scale(.97)' }, { transform: 'none' }], { duration: 200 })); parla();
    if (kelebek) { efekt('kanat'); void firlat(s, konuk, -500, -1300, 900, 60, -30, .7).then(() => { if (yer === hedef) konuk.style.visibility = 'hidden'; }); }
    const W = 640, H = W * ch / cw, f = kagit(MX - W / 2 + 40, 440, W, 2700); ciz(f.k, ACI[yer]); efekt('film'); const sx = MAK.x + MAK.w / 2 - (MX + 40), sy = MAK.y + mb / 2 - (440 + H / 2);
    await s.biter(f.el.animate([{ transform: `translate(${sx}px,${sy}px) scale(.3)` }, { transform: `translate(${sx}px,${sy - 330}px) scale(.42) rotate(6deg)`, offset: .4 }, { transform: 'scale(1.05) rotate(-4deg)', offset: .85 }, { transform: 'rotate(-3deg)' }], { duration: 780, easing: 'ease-out' })); f.el.style.transform = 'rotate(-3deg)';
    if (!hedef) { await bitir(f.el); return; }
    if (yer === hedef) {
      yanlis = 0; const soz = s.anlat(['fo-oldu1', 'fo-oldu2', 'fo-oldu4'][n]), t = s.tikSahne(MX + W / 2 + 10, 520, 190); efekt('yasasin', 1.1); void s.biter(ornek.el.animate([{ transform: 'none' }, { transform: 'scale(1.1) rotate(-4deg)' }, { transform: 'none' }], { duration: 500 })); if (n === 0) s.sonra(700, () => efekt('gegir')); /* Cümle sürerken sahne durmaz: ikisi zıplar, fotoğraf albüme uçar. */ void hayvan.kopek.zipla(100); s.sonra(380, () => { efekt('hop'); void hayvan.fil.zipla(45); }); await s.bekle(1150); t.remove();
      fotolar.push(f.el); efekt('sayfa', 1.2); await s.biter(f.el.animate([{ transform: 'rotate(-3deg)', opacity: 1 }, { transform: 'translate(-700px,-900px) scale(.3) rotate(-30deg)', opacity: 1 }], { duration: 420, easing: 'ease-in' })); f.el.style.visibility = 'hidden'; void hayvan.kopek.zipla(70); s.sonra(260, () => void hayvan.fil.zipla(35)); await Promise.all([soz, s.bekle(500)]); n++; await gecis(); return;
    }
    yanlis++; const popo = (yer === 'arka') === (yuz === 1) && (yer === 'on' || yer === 'arka'); s.sonra(120, () => efekt(popo ? 'gegir' : 'gul1')); s.sonra(520, () => efekt('gul2')); void s.biter(salla(hayvan.fil.el, 3, 500)); await Promise.race([s.anlat(popo ? 'fo-popo' : yer === 'on' || yer === 'arka' ? 'fo-duz' : hedef === 'sag' || hedef === 'sol' ? 'fo-ters' : 'fo-yan'), s.bekle(2300)]);
    efekt('ruzgar'); await s.biter(f.el.animate([{ transform: 'rotate(-3deg)' }, { transform: 'translate(-300px,-160px) rotate(-50deg) scale(.8)', offset: .4 }, { transform: 'translate(-1500px,-900px) rotate(-260deg) scale(.4)' }], { duration: 700, easing: 'ease-in' })); f.el.remove(); if (kelebek) { konuk.getAnimations().forEach((a) => { if (a.effect?.getTiming().iterations !== Infinity) a.cancel(); }); konuk.style.visibility = 'visible'; belir(konuk, 300); efekt('kanat', 1.3); }
    mesgul = false; s.cagir(); if (yanlis < 2) return; const d = minder[hedef]; d.classList.add('ipucu'); s.sonra(2050, () => d.classList.remove('ipucu')); if (yanlis >= 3) void s.elGoster(s.ekranda(mino.x, mino.y - 150), s.ekranda(...yol(ACI[hedef])));
  }
  async function gecis(): Promise<void> {
    if (TUR[n].yuz !== TUR[n - 1].yuz) { efekt('hop'); const arkasi = TUR[n].yuz === -1; for (const h of HAYVAN) hayvan[h].poz(arkasi ? 'arka' : 'on'); await Promise.all(HAYVAN.map((h, i) => hayvan[h].git([HX[arkasi ? 1 - i : i], HY + i], 640, h === 'fil' ? HY - HB.fil * .25 : HY - 300))); efekt('gum', 1.2); }
    diz(); if (n < 3) { belir(ornek.el, 320); efekt('sayfa'); }
    if (TUR[n].kelebek) { efekt('kanat'); await s.biter(konuk.animate([{ transform: 'translate(-900px,-900px) scale(.5) rotate(20deg)' }, { transform: 'translate(-250px,-420px) scale(.7) rotate(-14deg)', offset: .55 }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' })); await s.anlat('fo-kelebek'); mesgul = false; s.cagir(); await s.anlat('fo-4', true); return; }
    if (n === 3) { for (const [i, a] of SUSLER.entries()) { susler[a].style.visibility = 'visible'; susGolge[i].style.visibility = 'visible'; belir(susler[a], 300, i * 110); s.sonra(i * 110, () => efekt('hop', 1 + i * .12)); } mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('fo-sus', true); return; }
    mesgul = false; s.cagir(); await s.anlat('fo-2', true);
  }
  /** Bütün fotoğraflar açılır; en büyüğü çocuğun kendi çektiğidir. */
  async function bitir(ben: HTMLDivElement): Promise<void> {
    s.bitti = true; for (const a of SUSLER) if (susler[a].style.visibility === 'visible') belir(susler[a], 1); const soz = s.anlat('fo-benim'); s.sonra(300, () => efekt('gul1')); s.sonra(800, () => efekt('gul2')); void hayvan.fil.zipla(60); void hayvan.kopek.zipla(110); await Promise.all([soz, s.bekle(1100)]);
    const orta = (s.gor.x0 + s.gor.x1) / 2, son = s.anlat('fo-bitti'); ben.style.zIndex = '2800'; const kay = (e: HTMLElement, x: number, y: number, o: number, a: number, gec: number): Promise<void> => { const cx = MX + 40, cy = 440 + 640 * ch / cw / 2, yeni = `translate(${x - cx}px,${y - cy}px) rotate(${a}deg) scale(${o})`, eski = e.style.visibility === 'hidden' ? `translate(${x - cx}px,-1400px) rotate(${a * 6}deg) scale(${o})` : e.style.transform; e.style.visibility = 'visible'; e.style.transform = yeni; s.sonra(gec, () => efekt('sayfa', 1.2)); return s.biter(e.animate([{ transform: eski }, { transform: yeni.replace(`scale(${o})`, `scale(${o * 1.06})`), offset: .8 }, { transform: yeni }], { duration: 560, delay: gec, fill: 'backwards', easing: 'ease-out' })); };
    ornek.el.style.visibility = 'hidden'; makine.style.visibility = 'hidden'; await Promise.all([kay(ben, orta, 820, 1.18, 3, 0), ...fotolar.map((e, i) => kay(e, orta + [-760, 760, 760][i], [820, 500, 930][i], [.8, .56, .56][i], [-8, 7, -5][i], 200 + i * 170))]); s.tikSahne(orta + 360, 480, 220); efekt('yasasin'); s.tamamla(); await son;
  }
  s.cagir = () => { if (mesgul || tut !== -1 || tutucu.tutulan) return; if (n === 3) { s.sirayla([...SUSLER.filter((a) => susler[a].style.visibility === 'visible').map((a) => susler[a]), makine]); return; } s.sirayla([...YERLER.map((y) => minder[y]), ...(gezdi ? [makine] : [])]); if (!gezdi) mino.el.classList.add('cagri'); s.sonra(1700, () => mino.el.classList.remove('cagri')); };
  (window as unknown as { __foto: () => unknown }).__foto = () => ({ n, mesgul, hedef: TUR[n]?.hedef && yol(ACI[TUR[n].hedef!]), mino: [mino.x, mino.y - 140], yer: yakinYer(aci) === TUR[n]?.hedef, makine: [MAK.x + MAK.w / 2, MAK.y + mb / 2], sus: SUSLER.filter((a) => susler[a].style.visibility === 'visible').map((a) => [SUS[a].x, 1400]), hayvan: HAYVAN.map((h) => [hayvan[h].x, HY - 300]), giyen });
  diz(); koyMino(aci, false);
  s.elIlk = () => (mesgul || gezdi ? null : [[mino.x, mino.y - 160], yol(0)]);
  return async () => { belir(ornek.el, 350); efekt('film'); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('fo-basla'); if (mesgul || n) return; await s.anlat('fo-surukle', true); };
}
export const foto: Tanim = { ad: 'Nereden Çekti?', klasor: 'foto', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
