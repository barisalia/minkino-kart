import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy as yereGolge, kitapNoktasi, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * A Merdiveni: iki uzun çıta birbirine yaslanır, ortadaki kısa çıta bacakları tutar; merdiven kocaman bir A olur.
 * Orta çıta konmadan Kino basarsa bacaklar açılır. Sonra raftan "aaa" diye başlayanlar sepete iner, öbürleri Kino'nun
 * başına çarpar. En son çocuk merdiveni boyar: A'nın üç çizgisi, yazılış sırasıyla.
 */
type Cita = 'sol' | 'sag' | 'orta';
type Esya = 'ari' | 'armut' | 'araba' | 'ayakkabi' | 'top' | 'kitap' | 'muz';
const LX = 900, FY = 1385, UZUN = 700, KISA = 350, YARIM = 250, YUK = 620, BACAK = Math.hypot(YARIM, YUK), KBOY = 500;
/** Çıtanın ortası (ayakların ortasına göre), açısı. Tepe açısı değişince bacaklar aynı boyda açılır. */
const bacak = (yan: -1 | 1, aci: number): [number, number, number] => [yan * Math.cos(aci) * BACAK / 2, -Math.sin(aci) * BACAK / 2, yan * aci * 180 / Math.PI];
const DIK = Math.atan2(YUK, YARIM), ORTA_Y = -235;
const YER: Record<Cita, [number, number, number]> = { sol: bacak(-1, DIK), sag: bacak(1, DIK), orta: [0, ORTA_Y, 0] };
/** Yerde yatan çıtalar. */
const YATAN: { id: string; uzun: boolean; x: number; y: number; r: number }[] = [{ id: '0', uzun: true, x: 1770, y: 1275, r: -3 }, { id: '1', uzun: true, x: 1800, y: 1395, r: 2 }, { id: '2', uzun: false, x: 2262, y: 1330, r: -5 }];
const RAF: { ad: Esya; x: number; kat: 0 | 1; w: number }[] = [{ ad: 'top', x: 1430, kat: 0, w: 195 }, { ad: 'ari', x: 1690, kat: 0, w: 220 }, { ad: 'kitap', x: 1945, kat: 0, w: 175 }, { ad: 'armut', x: 2195, kat: 0, w: 165 }, { ad: 'araba', x: 1490, kat: 1, w: 260 }, { ad: 'muz', x: 1820, kat: 1, w: 220 }, { ad: 'ayakkabi', x: 2150, kat: 1, w: 260 }];
const RAF_Y = [545, 865], RAF_X = 1815, RAF_EN = 1080, SX = 1820, SEPET_EN = 440, A_ILE: Esya[] = ['ari', 'armut', 'araba', 'ayakkabi'];

function kur(s: Sayfa): () => Promise<void> {
  const div = (x: number, y: number, z: number, ata: HTMLElement = s.sahne): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); ata.append(e); return e; };
  /** Ortasından tutulan çizim. */
  const orta = (ad: string, ata: HTMLElement, x: number, y: number, w: number, z: number): HTMLImageElement => { const r = s.resim(ad, ata), h = w * s.olcu(ad)[1] / s.olcu(ad)[0]; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h / 2 + 'px', zIndex: String(z) }); return r; };
  for (const y of RAF_Y) { const h = RAF_EN * s.olcu('raf')[1] / s.olcu('raf')[0]; orta('raf', s.sahne, RAF_X, y + h / 2 - 14, RAF_EN, 6).classList.add('raflar'); }
  const esya = RAF.map((q) => { const h = q.w * s.olcu(q.ad)[1] / s.olcu(q.ad)[0], y = RAF_Y[q.kat] - h / 2, el = orta(q.ad, s.sahne, q.x, y, q.w, 20); el.dataset.ad = q.ad; el.classList.add('esya'); return { ...q, y, h, el, kul: false }; });
  const cita = YATAN.map((q) => { const el = orta(q.uzun ? 'uzun' : 'kisa', s.sahne, q.x, q.y, q.uzun ? UZUN : KISA, 300 + Number(q.id)); el.style.rotate = q.r + 'deg'; el.classList.add('cita'); el.dataset.id = q.id; const alt = yereGolge(s, q.x + 6, q.y + 34, (q.uzun ? UZUN : KISA) * .98, 299); alt.style.height = '56px'; alt.style.top = q.y + 8 + 'px'; alt.style.rotate = q.r + 'deg'; return { ...q, el, alt, kul: false }; });
  // Merdiven ayaklarının ortasından ölçülür: açılır, büyür, boyanır.
  const merdiven = div(LX, FY, 40), duran = {} as Partial<Record<Cita, HTMLImageElement>>, golge = {} as Partial<Record<Cita, HTMLImageElement>>;
  const donus = ([x, y, r]: [number, number, number]): string => `translate(${x}px,${y}px) rotate(${r}deg)`;
  const citaKoy = (c: Cita, ad = c === 'orta' ? 'kisa' : 'uzun', z = c === 'orta' ? 3 : 2): HTMLImageElement => { const e = orta(ad, merdiven, 0, 0, c === 'orta' ? KISA : UZUN, z); e.style.transform = donus(YER[c]); return e; };
  const golgeKoy = (c: Cita): void => { if (golge[c]) return; const e = golge[c] = citaKoy(c, undefined, 1); e.style.filter = 'brightness(0)'; e.style.opacity = '.16'; };
  golgeKoy('sol'); golgeKoy('sag');
  const kino = new Kisi(s, 'kino', ['uzan', 'denge', 'popo', 'bonk', 'sevinir', 'firca'], 1), KX = 470; kino.poz('uzan'); kino.koy(KX, FY + 20, 500); kino.golgeli(300);
  /** Merdivenin tepesindeyken yer gölgesi yoktur. */
  const golgesi = (v: boolean): void => { kino.el.querySelector<HTMLElement>('.yer-golge')!.style.visibility = v ? 'inherit' : 'hidden'; };
  const sepetH = SEPET_EN * s.olcu('sepet')[1] / s.olcu('sepet')[0], sepet = orta('sepet', s.sahne, SX, 1440 - sepetH / 2, SEPET_EN, 330); sepet.style.visibility = 'hidden'; sepet.style.transformOrigin = '50% 100%'; const sepetAlt = yereGolge(s, SX, 1426, SEPET_EN * .92, 329), merAlt = yereGolge(s, LX, FY + 10, 640, 39); sepetAlt.style.visibility = 'hidden';
  for (const a of ['uzun-boya', 'kisa-boya', 'firca', 'kova', 'yildizlar']) s.resim(a);

  let asama: 'kur' | 'cik' | 'topla' | 'boya' = 'kur', mesgul = true, yanlis = 0, dustu = 0, tepede = false;
  const tamam = (): boolean => Boolean(duran.sol && duran.sag && duran.orta), ikiUzun = (): boolean => Boolean(duran.sol && duran.sag);

  // ── 1 · merdiveni kur ──
  async function yasla(i: number, x: number, u: Ucan): Promise<void> {
    mesgul = true; const q = cita[i], c: Cita = q.uzun ? (duran.sol ? 'sag' : duran.sag ? 'sol' : x < LX ? 'sol' : 'sag') : 'orta'; u.kaldir(); q.el.style.visibility = q.alt.style.visibility = 'hidden'; q.kul = true; golge[c]?.remove(); delete golge[c]; const e = duran[c] = citaKoy(c); efekt('tik', .8); efekt('in', .9);
    const t = donus(YER[c]); await s.biter(e.animate([{ transform: `translate(${YER[c][0]}px,${YER[c][1] - 60}px) rotate(${YER[c][2] * .7}deg)` }, { transform: t + ' scale(1.05)', offset: .6 }, { transform: t }], { duration: 260, easing: 'ease-out' })); yanlis = 0; mesgul = false;
    if (tamam()) { await harfOldu(); return; } s.cagir();
    if (!ikiUzun()) { void e.animate([{ transform: t }, { transform: t + ' rotate(2deg)' }, { transform: t }, { transform: t + ' rotate(-2deg)' }, { transform: t }], { duration: 900 }); void s.anlat('ha-bir'); } else void s.anlat('ha-2', true);
  }
  async function harfOldu(): Promise<void> {
    mesgul = true; asama = 'cik'; s.sahne.dataset.tur = 'cik'; efekt('yasasin', 1.1); void s.biter(merdiven.animate([{ scale: '1' }, { scale: '1.1' }, { scale: '.97' }, { scale: '1.05' }, { scale: '1' }], { duration: 760, easing: 'ease-in-out' })); Object.values(duran).forEach((e) => { e.classList.add('parlak'); s.sonra(1500, () => e.classList.remove('parlak')); });
    kino.yere('sevinir', false); await Promise.all([Promise.race([s.anlat('ha-a'), s.bekle(3000)]), s.bekle(1300)]); kino.poz('uzan'); mesgul = false; s.cagir(); if (asama === 'cik') await s.anlat('ha-cik', true);
  }
  /** Çıtasız ya da tek çıtayla: zıplar, yetişemez. */
  async function yetismez(): Promise<void> { mesgul = true; efekt('hop'); const soz = s.anlat('ha-yetismez'); await kino.zipla(170, 'uzan'); efekt('hop', 1.2); await kino.zipla(210, 'uzan'); await Promise.race([soz, s.bekle(500)]); mesgul = false; s.cagir(); }
  async function dussun(): Promise<void> {
    mesgul = true; dustu++; efekt('hop'); golgesi(false); kino.poz('denge'); await kino.git([LX, FY - YUK + 8], 560, FY - YUK - 190); kino.yere('denge'); await s.bekle(160); efekt('kayma', .8); // iki bacak birbirinden kayar
    const n = 14, kare = (yan: -1 | 1): Keyframe[] => Array.from({ length: n + 1 }, (_, i) => ({ transform: donus(bacak(yan, DIK - (DIK - .1) * (i / n) ** 1.7)) })), inis: Keyframe[] = Array.from({ length: n + 1 }, (_, i) => ({ transform: `translateY(${YUK - Math.sin(DIK - (DIK - .1) * (i / n) ** 1.7) * BACAK}px)` }));
    const a = duran.sol!.animate(kare(-1), { duration: 520, fill: 'forwards' }), b = duran.sag!.animate(kare(1), { duration: 520, fill: 'forwards' }); await s.biter(kino.el.animate(inis, { duration: 520, fill: 'forwards' })); kino.el.getAnimations().forEach((q) => q.cancel()); kino.koy(LX, FY + 14, 500); golgesi(true); kino.yere('popo', false); efekt('gum', 1.2); s.sonra(300, () => efekt('gul2'));
    const yil = orta('yildizlar', s.sahne, LX, FY - 420, 260, 560); void s.biter(yil.animate([{ transform: 'scale(.2) rotate(-20deg)' }, { transform: 'scale(1.1) rotate(10deg)' }, { transform: 'scale(1) rotate(-10deg)' }, { transform: 'scale(.9)', opacity: 0 }], { duration: 1200 })).then(() => yil.remove());
    await Promise.all([Promise.race([s.anlat('ha-dustu'), s.bekle(3100)]), s.bekle(1300)]); efekt('kos', 1.2); void kino.git([KX, FY + 20], 420, FY - 120).then(() => kino.yere('uzan')); a.reverse(); b.reverse(); await s.bekle(540); a.cancel(); b.cancel(); efekt('tik', .8); golgeKoy('orta');
    mesgul = false; const k = cita[2]; k.el.classList.add('ipucu'); s.sonra(2050, () => k.el.classList.remove('ipucu')); if (dustu > 1) void s.elGoster(s.ekranda(k.x, k.y), s.ekranda(LX, FY + ORTA_Y)); await s.anlat('ha-orta', true);
  }
  async function ciksin(): Promise<void> {
    mesgul = true; efekt('hop'); golgesi(false); await kino.git([LX - 130, FY + ORTA_Y - 20], 380, FY + ORTA_Y - 210); kino.yere('denge'); efekt('hop', 1.2); await kino.git([LX, FY - YUK + 8], 420, FY - YUK - 170); kino.yere('denge'); tepede = true; sallan(); asama = 'topla'; s.sahne.dataset.tur = 'topla';
    sepet.style.visibility = sepetAlt.style.visibility = 'visible'; belir(sepet, 340); belir(sepetAlt, 340); efekt('pof', 1.2); await s.bekle(250); mesgul = false; s.cagir(); await s.anlat('ha-3', true);
  }
  /** Tepede dengede durur: hafif salınır. */
  let salinim: Animation | null = null;
  function sallan(): void { salinim?.cancel(); salinim = kino.el.animate([{ rotate: '0deg' }, { rotate: '2.4deg' }, { rotate: '0deg' }, { rotate: '-2.4deg' }, { rotate: '0deg' }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out' }); }

  // ── 2 · "aaa" diye başlayanlar sepete ──
  async function sepete(i: number, u: Ucan): Promise<void> {
    mesgul = true; const q = esya[i]; q.kul = true; yanlis = 0; if (q.ad === 'ari') { efekt('kanat', 1.5); await u.git(SX - 150, 1000, 1, 160); await u.git(SX + 140, 960, 1, 180); } await u.git(SX, 1440 - sepetH * .72, .5, 170); u.kaldir(); q.el.style.visibility = 'hidden'; efekt('lap', 1.15); efekt('tik', 1.2);
    void s.biter(sepet.animate([{ transform: 'none' }, { transform: 'scale(1.1,.88)' }, { transform: 'scale(.96,1.06)' }, { transform: 'none' }], { duration: 340 })); kino.yere('sevinir', false); s.sonra(800, () => { if (tepede && kino.simdi === 'sevinir') kino.poz('denge'); });
    if (esya.some((e) => A_ILE.includes(e.ad) && !e.kul)) { mesgul = false; s.cagir(); await s.anlat('ha-evet'); return; } await Promise.all([Promise.race([s.anlat('ha-hepsi'), s.bekle(2400)]), s.bekle(1000)]); await boyaAc();
  }
  async function bonk(i: number, u: Ucan): Promise<void> {
    mesgul = true; yanlis++; const q = esya[i]; await u.git(SX, 1440 - sepetH, .8, 120); u.kaldir(); q.el.style.visibility = 'hidden'; efekt('boing'); void salla(sepet, 5, 300); const e = orta(q.ad, s.sahne, 0, 0, q.w, 700); e.style.left = '0'; e.style.top = '0';
    const bas: Nokta = [LX, FY - YUK - KBOY + 40], ucus = async (a: Nokta, b: Nokta, yuk: number, ms: number, don: number): Promise<void> => { const k: Keyframe[] = []; for (let j = 0; j <= 14; j++) { const t = j / 14; k.push({ transform: `translate(${a[0] + (b[0] - a[0]) * t - q.w / 2}px,${a[1] + (b[1] - a[1]) * t - yuk * 4 * t * (1 - t) - q.h / 2}px) rotate(${don * t}deg)` }); } await s.biter(e.animate(k, { duration: ms, fill: 'forwards' })); };
    await ucus([SX, 1440 - sepetH], [bas[0], bas[1] - q.h * .3], 90, 420, -360); kino.yere('bonk', false); efekt('tukur'); efekt('gum', 1.7); const yil = orta('yildizlar', s.sahne, bas[0], bas[1] - 60, 230, 710); void s.biter(yil.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15) rotate(12deg)' }, { transform: 'scale(1) rotate(-12deg)' }, { opacity: 0 }], { duration: 1100 })).then(() => yil.remove()); s.sonra(260, () => efekt('gul2'));
    await ucus([bas[0], bas[1] - q.h * .3], [q.x, q.y], 210, 520, 360); e.remove(); q.el.style.visibility = 'visible'; void salla(q.el, 8, 360); efekt('birak'); const soz = s.anlat('ha-ses-' + q.ad); await Promise.all([Promise.race([soz, s.bekle(2200)]), s.bekle(700)]); kino.poz('denge'); mesgul = false; s.cagir();
    if (yanlis >= 2) { const d = esya.find((k) => A_ILE.includes(k.ad) && !k.kul)!; d.el.classList.add('ipucu'); s.sonra(2050, () => d.el.classList.remove('ipucu')); void soz.then(() => { if (!mesgul && !d.kul && !tutucu.tutulan) void s.anlat('ha-ad-' + d.ad); }); if (yanlis >= 3) void s.elGoster(s.ekranda(d.x, d.y), s.ekranda(SX, 1440 - sepetH * .6)); }
  }

  // ── 3 · A'yı boya: soldan aşağı, sağdan aşağı, ortadan sağa ──
  const SIRA: Cita[] = ['sol', 'sag', 'orta'], OLC = 1.5, BX = 1180, BY = 1400, FE = 300; const kovalar: HTMLImageElement[] = [], dizilen: HTMLImageElement[] = []; let cizgi = 0, pay = 0, boyali: HTMLImageElement | null = null, firca: HTMLImageElement | null = null, ceken = -1, uzakta = false;
  /** Çizginin başı ve sonu, sahne ölçüsünde. */
  const ucu = (c: Cita): [Nokta, Nokta] => { const b = (x: number, y: number): Nokta => [BX + x * OLC, BY + y * OLC], q = KISA / 2 - 20; return c === 'orta' ? [b(-q, ORTA_Y), b(q, ORTA_Y)] : [b(0, -YUK), b(c === 'sol' ? -YARIM : YARIM, 0)]; };
  const yerde = (t: number): Nokta => { const [a, b] = ucu(SIRA[cizgi]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  function fircaKoy(): void { if (!firca) return; const [x, y] = yerde(pay), h = FE * s.olcu('firca')[1] / s.olcu('firca')[0] * .45, w = FE * .45; Object.assign(firca.style, { left: x - w / 2 + 'px', top: y - h + 24 + 'px' }); if (boyali) { const g = Math.max(0, 100 - pay * 100 - 2); boyali.style.clipPath = SIRA[cizgi] === 'sol' ? `inset(-5% 0 -5% ${g}%)` : `inset(-5% ${g}% -5% 0)`; } }
  function cizgiAc(): void { pay = 0; const c = SIRA[cizgi]; boyali = citaKoy(c, c === 'orta' ? 'kisa-boya' : 'uzun-boya', c === 'orta' ? 5 : 4); fircaKoy(); s.sahne.dataset.tur = 'boya' + (cizgi + 1); }
  async function boyaAc(): Promise<void> {
    asama = 'boya'; tepede = false; salinim?.cancel(); efekt('hop'); kino.sira(500); const kx = 490; kino.poz('sevinir'); await kino.git([kx, FY + 20], 620, FY - YUK - 120); golgesi(true); kino.yere('firca');
    const gider = [...esya.filter((q) => !q.kul).map((q) => q.el), sepet, sepetAlt, merAlt, ...s.sahne.querySelectorAll<HTMLElement>('.raflar')]; gider.forEach((e) => { void s.biter(e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' })).then(() => { e.style.visibility = 'hidden'; }); }); efekt('kayma', 1.2);
    await s.biter(merdiven.animate([{ transform: 'none' }, { transform: `translate(${BX - LX}px,${BY - FY}px) scale(${OLC})` }], { duration: 520, easing: 'ease-in-out' })); Object.assign(merdiven.style, { left: BX + 'px', top: BY + 'px', transform: `scale(${OLC})` }); yereGolge(s, BX, BY + 14, 940, 39);
    const [kw, kh] = s.olcu('kova'), kova = orta('kova', s.sahne, 2120, 1440 - 130 * kh / kw, 260, 320); belir(kova, 300); kovalar.push(kova, yereGolge(s, 2120, 1428, 230, 319)); belir(kovalar[1], 300);
    // Sepettekiler tek rafa dizilir: "aaa" diye başlayanlar hep göz önünde.
    const rw = 1010, rx = 1935, ry = 690; belir(orta('raf', s.sahne, rx, ry + rw * s.olcu('raf')[1] / s.olcu('raf')[0] / 2 - 14, rw, 6), 320); A_ILE.forEach((ad, i) => { const w = RAF.find((r) => r.ad === ad)!.w * .92, e = orta(ad, s.sahne, rx + (i - 1.5) * 245, ry - w * s.olcu(ad)[1] / s.olcu(ad)[0] / 2, w, 20); belir(e, 300, 180 + i * 110); dizilen.push(e); }); firca = orta('firca', s.sahne, 0, 0, FE * .45, 800); firca.style.transformOrigin = '50% 92%'; belir(firca, 300); cizgiAc(); mesgul = false; const [a, b] = ucu('sol'); void s.elGoster(s.ekranda(...a), s.ekranda(...b)); await s.anlat('ha-boya', true);
  }
  async function cizgiBitti(): Promise<void> {
    mesgul = true; ceken = -1; pay = 1; fircaKoy(); boyali!.style.clipPath = 'none'; efekt('tik'); efekt('yasasin', 1 + cizgi * .12); kino.yere('sevinir', false); s.sonra(600, () => { if (!s.bitti) kino.poz('firca'); }); cizgi++;
    if (cizgi < 3) { await s.bekle(260); cizgiAc(); belir(firca!, 220); mesgul = false; s.cagir(); void s.anlat('ha-cizgi' + (cizgi + 1), true); return; }
    s.bitti = true; void s.biter(firca!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })); s.sahne.dataset.tur = 'son'; const soz = s.anlat('ha-bitti'); merdiven.classList.add('parlak');
    void s.biter(merdiven.animate([{ transform: `scale(${OLC})` }, { transform: `scale(${OLC * 1.08},${OLC * .92})` }, { transform: `translateY(-70px) scale(${OLC * .97},${OLC * 1.05})` }, { transform: `scale(${OLC * 1.05},${OLC * .95})` }, { transform: `scale(${OLC})` }], { duration: 720 }));
    kovalar.forEach((e) => void s.biter(e.animate([{ opacity: 0 }], { duration: 260, fill: 'forwards' }))); dizilen.forEach((e, i) => s.sonra(320 + i * 150, () => { e.animate([{ transform: 'none' }, { transform: 'translateY(-90px) rotate(-7deg)' }, { transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); efekt('hop', 1 + i * .12); })); s.sonra(300, () => void kino.zipla(110, 'sevinir')); s.sonra(900, () => efekt('gul1')); await s.bekle(1500); s.tamamla(); await soz;
  }
  s.el.addEventListener('pointerdown', (e) => {
    if (asama !== 'boya' || mesgul || ceken !== -1 || !e.isPrimary || s.bitti || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), [fx, fy] = yerde(pay);
    if (Math.hypot(x - fx, y - fy) < 210 || (Math.abs(x - fx) < 130 && y < fy + 60 && y > fy - 330)) { if (!parmakYakala(e)) return; ceken = e.pointerId; efekt('al'); s.el.querySelector('.el')?.remove(); } else { efekt('al', .8); s.cagir(); }
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ceken || mesgul) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), [a, b] = ucu(SIRA[cizgi]), dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = ((x - a[0]) * dx + (y - a[1]) * dy) / L, uz = Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / Math.sqrt(L);
    if (uz > 260) { if (!uzakta) { uzakta = true; efekt('kayma', 1.4); void salla(firca!, 9, 300); } return; } uzakta = false; if (t <= pay || t > pay + .3) return; const o = pay; pay = Math.min(1, t); if (Math.floor(o * 7) !== Math.floor(pay * 7)) efekt('hisir', 1.2 + pay * .3); fircaKoy(); if (pay > .965) void cizgiBitti();
  });
  const birak = (e: PointerEvent): void => { if (e.pointerId === ceken) { ceken = -1; s.sonIs = performance.now(); } }; birakmayiDinle(s.el, birak);

  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (mesgul || asama === 'boya' || asama === 'cik') return null;
      if (asama === 'kur') { const l = cita.filter((q) => !q.kul).map((q): [number, string] => [Math.max(0, Math.abs(x - q.x) - (q.uzun ? UZUN : KISA) / 2) + Math.abs(y - q.y - (x - q.x) * Math.tan(q.r * Math.PI / 180)), 'c' + q.id]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 105 ? l[1] : null; }
      const l = esya.map((q, i): [number, string] => [q.kul ? 1e9 : Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(y - q.y) - q.h / 2)), 'e' + i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 45 ? l[1] : null;
    },
    cizim: (a) => { if (a[0] === 'c') { const q = cita[+a[1]]; return { ad: q.uzun ? 'uzun' : 'kisa', en: (q.uzun ? UZUN : KISA) * s.oran, kaynak: q.el, kalk: .6 }; } const q = esya[+a[1]]; return { ad: q.ad, en: q.w * s.oran * 1.1, kaynak: q.el }; },
    tut: (a) => { if (a[0] === 'e') void s.anlat('ha-ad-' + esya[+a[1]].ad); },
    ust: () => {},
    birak: (a, x, y, u) => {
      if (mesgul) { void u.don(); return; }
      if (a[0] === 'c') { const q = cita[+a[1]]; if (Math.abs(x - LX) > 430 || y < 560) { void u.don(); return; } if (!q.uzun && !ikiUzun()) { efekt('kayma'); void u.don(420).then(() => salla(q.el, 5)); void s.anlat('ha-once'); return; } void yasla(+a[1], x, u); return; }
      if (Math.abs(x - SX) > 330 || y < 940) { void u.don(); return; } if (A_ILE.includes(esya[+a[1]].ad)) void sepete(+a[1], u); else void bonk(+a[1], u);
    },
    bos: (_, x, y) => {
      if (mesgul || asama === 'boya') return; const kinoda = Math.abs(x - kino.x) < 190 && y < kino.y + 40 && y > kino.y - KBOY - 40, merdivende = Math.abs(x - LX) < 330 && y > FY - YUK - 60;
      if (asama === 'topla') { if (kinoda) { efekt('gul1'); void salla(kino.el, 5); } else { efekt('al'); s.cagir(); } } else if (kinoda || (merdivende && ikiUzun())) void (tamam() ? ciksin() : ikiUzun() ? dussun() : yetismez()); else { efekt('al'); s.cagir(); }
    },
  });
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; if (asama === 'boya') { if (firca && ceken === -1) s.sirayla([firca]); return; } s.sirayla(asama === 'topla' ? esya.filter((q) => !q.kul).map((q) => q.el) : asama === 'cik' ? [kino.el] : [...cita.filter((q) => !q.kul).map((q) => q.el), kino.el]); };
  return async () => { s.sahne.dataset.tur = 'kur'; efekt('hop'); const soz = s.anlat('ha-basla'); void kino.zipla(150, 'uzan'); cita.forEach((q, i) => belir(q.el, 260, i * 90)); await s.bekle(500); mesgul = false; s.cagir(); await soz; if (!duran.sol && !duran.sag && !tutucu.tutulan) await s.anlat('ha-1', true); else if (!ikiUzun()) s.soru = 'ha-1'; };
}
export const harfa: Tanim = { ad: 'A Merdiveni', klasor: 'harfa', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
