import { efekt } from './ses';
import { belir, golgeKoy, kutu, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Dönme Dolap: motorun çarkı hep döner. Aradaki millere doğru boyda çark takılınca dişler birbirine geçer ve dolap döner.
 * Küçük çark değmez, boşta kalır; büyük çark sığmaz, fırlar.
 */
type Cark = 16 | 12 | 8;
/** Dişin ortasından geçen yarıçap: diş başına M. DIS: diş uçlarının yarıçapı; her çarkın ucu ötekinin dibine değmeden boşluğa girer. */
const M = 14, DIS: Record<Cark, number> = { 16: 243, 12: 187, 8: 124 }, R = (n: Cark): number => n * M;
const B: Nokta = [1900, 690], WR = 400, SEPET = 235, BINEN = ['esya/mert-tamam', 'sapka/tavsan', 'nehir/tilki', 'sapka/ordek', 'hece/lokum-bekler', 'kurbaga/kurbaga'];
const TEPSI: Record<Cark, Nokta> = { 16: [560, 575], 12: [560, 1262], 8: [960, 1342] };
/** Millerin doğru çarkları ve yönleri: B'den geriye motora doğru. */
const TUR: { sira: Cark[]; yon: number[] }[] = [{ sira: [16], yon: [158, 158] }, { sira: [8], yon: [150, 170] }, { sira: [8, 16], yon: [165, 148, 172] }];

function kur(s: Sayfa): () => Promise<void> {
  const img = (ad: string, w: number, z: number, ata: HTMLElement = s.sahne): HTMLImageElement => { const r = s.resim(ad, ata), [a, b] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: w * b / a + 'px', left: -w / 2 + 'px', top: -w * b / a / 2 + 'px', zIndex: String(z) }); return r; };
  const yuva = (x: number, y: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); return e; };
  const cark = (n: Cark, p: Nokta, z: number): HTMLDivElement => { const e = yuva(...p, z); img('cark' + n, DIS[n] * 2, 1, e); return e; };
  const ayak = s.resim('ayak', s.sahne), [aw, ah] = s.olcu('ayak'), AH = 1430 - B[1] + 60, AO = AH / ah; Object.assign(ayak.style, { position: 'absolute', maxWidth: 'none', width: aw * AO + 'px', height: AH + 'px', left: B[0] - aw * AO / 2 + 'px', top: B[1] - ah * AO * .094 + 'px', zIndex: '10', pointerEvents: 'none' });
  // Büyük çark sandığın üstünde, öbürleri yerde durur.
  const sandik = s.resim('sandik', s.sahne), [sw, sh] = s.olcu('sandik'), SY = TEPSI[16][1] + DIS[16] - 8, SE = 450; Object.assign(sandik.style, { position: 'absolute', maxWidth: 'none', width: SE + 'px', height: SE * sh / sw + 'px', left: TEPSI[16][0] - SE / 2 + 'px', top: SY + 'px', zIndex: '12', pointerEvents: 'none' });
  const yassi = (x: number, y: number, en: number, h: number, z: number): HTMLImageElement => { const g = golgeKoy(s, x, y, en, z); g.style.position = 'absolute'; g.style.height = h + 'px'; g.style.top = y - h / 2 + 'px'; return g; }; yassi(TEPSI[16][0], SY + SE * sh / sw - 8, SE * 1.1, 80, 11); yassi(B[0], 1412, aw * AO * 1.06, 84, 9);
  const dolap = yuva(...B, 20), teker = img('teker', WR * 2, 1, dolap), sepetler = BINEN.map((ad) => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: '0', top: '0', zIndex: '2' }); dolap.append(e); const [w, h] = s.olcu('sepet'), o = SEPET / w, [a, b] = s.olcu(ad), k = Math.min(SEPET * .8 / a, h * o * .62 / b), r = s.resim(ad, e), q = s.resim('sepet', e); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: a * k + 'px', height: b * k + 'px', left: -a * k / 2 + 'px', top: h * o * .8 - b * k + 'px' }); Object.assign(q.style, { position: 'absolute', maxWidth: 'none', width: SEPET + 'px', height: h * o + 'px', left: -SEPET / 2 + 'px', top: '-12px' }); return e; });
  // Motor çarkı da küçük bir ayağın üstünde döner.
  const motorAyak = s.resim('ayak', s.sahne), motorGolge = yassi(0, 0, 100, 60, 7); Object.assign(motorAyak.style, { position: 'absolute', maxWidth: 'none', zIndex: '8', pointerEvents: 'none' });
  function motorKoy(): void { const [x, y] = motor.p, h = (1385 - y) / .906, w = h * aw / ah; Object.assign(motorAyak.style, { width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h * .094 + 'px' }); Object.assign(motorGolge.style, { width: w * 1.06 + 'px', left: x - w * .53 + 'px', top: '1350px' }); }
  interface G { n: Cark; p: Nokta; el: HTMLDivElement; a: number; doner: boolean }
  const motor: G = { n: 12, p: [0, 0], el: cark(12, [0, 0], 40), a: 0, doner: true }, gobek: G = { n: 12, p: B, el: cark(12, B, 60), a: 0, doner: false };
  for (const g of [motor, gobek]) (g.el.firstElementChild as HTMLElement).style.filter = 'hue-rotate(55deg) brightness(1.3)';
  const miller: { p: Nokta; el: HTMLDivElement; g: G | null }[] = [], tepsi = {} as Record<Cark, HTMLDivElement>; for (const n of [16, 12, 8] as Cark[]) { tepsi[n] = cark(n, TEPSI[n], 50); if (n < 16) { const g = yassi(0, DIS[n] - 6, DIS[n] * 1.6, DIS[n] * .36, 0); tepsi[n].append(g); } (tepsi[n].firstElementChild as HTMLElement).classList.add('yerde'); } const motorMil = yuva(0, 0, 61), gobekMil = yuva(...B, 61); img('mil', 104, 1, motorMil); img('mil', 104, 1, gobekMil);
  let n = 0, mesgul = true, yanlis = 0, hiz = 1.1, onceki = 0, sonSes = 0;
  /** j'nin dişi i'nin boşluğuna gelecek açı. */
  const gecme = (j: G, i: G): number => { const f = Math.atan2(i.p[1] - j.p[1], i.p[0] - j.p[0]); return f + Math.PI - (Math.PI - j.n * (f - j.a)) / i.n; };
  const uzak = (a: G, b: G): number => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) - R(a.n) - R(b.n);
  const hepsi = (): G[] => [motor, ...miller.flatMap((m) => (m.g ? [m.g] : [])), gobek];
  function bagla(): void { const l = hepsi(); l.forEach((g) => { g.doner = g === motor; }); const k = [motor]; while (k.length) { const j = k.shift()!; for (const i of l) if (!i.doner && Math.abs(uzak(j, i)) < 6) { i.doner = true; k.push(i); } } }
  function dongu(t: number): void {
    if (!s.el.isConnected) return; const dt = Math.min(.05, (t - onceki) / 1000 || 0); onceki = t; motor.a += hiz * dt; const l = hepsi(), bitmis = new Set([motor]), k = [motor]; while (k.length) { const j = k.shift()!; for (const i of l) if (!bitmis.has(i) && Math.abs(uzak(j, i)) < 6) { i.a = gecme(j, i); bitmis.add(i); k.push(i); } }
    for (const g of l) (g.el.firstElementChild as HTMLElement).style.rotate = g.a + 'rad'; teker.style.rotate = gobek.a + 'rad'; sepetler.forEach((e, i) => { const a = gobek.a + i * Math.PI / 3; e.style.transform = `translate(${Math.cos(a) * WR * .95}px,${Math.sin(a) * WR * .95}px) rotate(${gobek.doner ? Math.sin(t / 260 + i) * 5 : Math.sin(t / 900 + i) * 1.5}deg)`; });
    if (s.basladi && gobek.doner && t - sonSes > 420) { sonSes = t; efekt('tik', .8); } requestAnimationFrame(dongu);
  }
  function kurul(): void { const t = TUR[n], l: Nokta[] = []; let p: Nokta = B, once: Cark = 12; for (let i = 0; i <= t.sira.length; i++) { const c: Cark = t.sira[i] ?? 12, a = t.yon[i] * Math.PI / 180, d = R(once) + R(c); p = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]; l.push(p); once = c; } motor.p = l.pop()!; gobek.a = [150, 150, 161][n] * Math.PI / 180; /* boş mil iki sepetin arasında kalsın */ for (const e of [motor.el, motorMil]) { e.style.left = motor.p[0] + 'px'; e.style.top = motor.p[1] + 'px'; } motorKoy(); miller.splice(0).forEach((m) => { m.el.remove(); m.g?.el.remove(); }); for (const q of l) { const e = yuva(...q, 30); img('mil', 100, 1, e); miller.push({ p: q, el: e, g: null }); } for (const c of [16, 12, 8] as Cark[]) tepsi[c].style.visibility = 'visible'; bagla(); }
  kurul(); requestAnimationFrame(dongu);
  async function tak(c: Cark, mi: number, u: Ucan): Promise<void> {
    const m = miller[mi]; mesgul = true; if (m.g) { tepsi[m.g.n].style.visibility = 'visible'; belir(tepsi[m.g.n], 220); m.g.el.remove(); m.g = null; }
    await u.git(...m.p, 1, 130); const g: G = { n: c, p: m.p, el: cark(c, m.p, 45), a: 0, doner: false }, carpan = hepsi().find((q) => uzak(q, g) < -6);
    if (carpan) { yanlis++; g.el.remove(); efekt('gum', 1.3); salla(carpan.el.firstElementChild as HTMLElement, 5, 300); efekt('boing'); s.sonra(250, () => efekt('gul1')); void s.anlat('dc-buyuk'); await u.don(); mesgul = false; bagla(); s.cagir(); ipucu(); return; }
    u.kaldir(); m.g = g; tepsi[c].style.visibility = 'hidden'; bagla(); efekt('cark', 1.2); belir(g.el, 180); const bos = miller.some((q) => !q.g);
    if (gobek.doner) { await donsun(); return; } mesgul = false; s.cagir(); if (bos) { if (!g.doner) void s.anlat('dc-degmez'); return; }
    yanlis++; s.sonra(200, () => efekt('horul')); sepetler.forEach((e, i) => s.sonra(i * 60, () => salla(e.firstElementChild as HTMLElement, 6, 400))); const z = s.anlat('dc-bos'); // motor boşta coşar, yanlış çarklar fırlayıp yerine döner
    mesgul = true; await s.bekle(250); hiz = 9; efekt('cark', 1.7); await s.bekle(650); hiz = 1.1; const don = miller.filter((q, i) => q.g && q.g.n !== TUR[n].sira[i]); efekt('boing'); s.sonra(250, () => efekt('gul2'));
    await Promise.all(don.map((q) => { const e = q.g!.el, c = q.g!.n, [x, y] = TEPSI[c]; return s.biter(e.animate([{ transform: 'none' }, { transform: `translate(${(x - q.p[0]) * .5}px,${(y - q.p[1]) * .5 - 420}px) scale(1.15)`, easing: 'ease-in' }, { transform: `translate(${x - q.p[0]}px,${y - q.p[1]}px)` }], { duration: 560, easing: 'ease-out' })).then(() => { e.remove(); q.g = null; tepsi[c].style.visibility = 'visible'; efekt('birak'); }); })); bagla(); mesgul = false; s.soru = 'dc-' + (n + 1); s.cagir(); await Promise.race([z, s.bekle(900)]); ipucu();
  }
  async function donsun(): Promise<void> {
    mesgul = true; yanlis = 0; efekt('yasasin'); s.tikSahne(1380, 360, 170).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' }); const z = s.anlat('dc-oldu' + (n + 1)); hiz = 2.2; s.sonra(500, () => efekt('gul1')); await Promise.all([z, s.bekle(1900)]); n++;
    if (n === TUR.length) { s.bitti = true; const b = s.anlat('dc-bitti'); hiz = 4.2; efekt('gul2'); await s.bekle(1300); s.tamamla(); await b; hiz = 1.3; return; }
    hiz = 1.1; efekt('geri'); kurul(); miller.forEach((m) => belir(m.el, 300)); belir(motor.el, 300); mesgul = false; s.cagir(); await s.anlat('dc-' + (n + 1), true);
  }
  const dogru = (): [Cark, number] | null => { const l = [...TUR[n].sira], i = l.findIndex((c, k) => miller[k].g?.n !== c); return i < 0 ? null : [l[i], i]; };
  function ipucu(): void { if (yanlis < 2) return; const d = dogru(); if (!d) return; const [c, i] = d, takili = miller.find((m) => m.g?.n === c), r = (takili ? takili.g!.el : tepsi[c]).firstElementChild as HTMLElement, p = takili?.p ?? TEPSI[c]; r.classList.remove('yerde'); r.classList.add('ipucu'); s.sonra(2100, () => { r.classList.remove('ipucu'); r.classList.add('yerde'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(...p), s.ekranda(...miller[i].p)); }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; for (const m of miller) if (m.g && Math.hypot(x - m.p[0], y - m.p[1]) < R(m.g.n) + 30) return 'm' + miller.indexOf(m); let en: Cark | null = null, az = 50; for (const c of [8, 12, 16] as Cark[]) { if (tepsi[c].style.visibility === 'hidden') continue; const u = Math.hypot(x - TEPSI[c][0], y - TEPSI[c][1]) - R(c); if (u < az) { az = u; en = c; } } return en ? 't' + en : null; },
    cizim: (k) => { const c = (k[0] === 't' ? +k.slice(1) : miller[+k.slice(1)].g!.n) as Cark, e = k[0] === 't' ? tepsi[c] : miller[+k.slice(1)].g!.el; return { ad: 'cark' + c, en: kutu(e.firstElementChild as HTMLElement).w, kaynak: e.firstElementChild as HTMLImageElement, kalk: 0 }; },
    tut: () => s.sahne.classList.add('tutuyor'), ust: (k) => { if (!k) s.sahne.classList.remove('tutuyor'); },
    birak: (k, x, y, u) => {
      const kay = k[0] === 'm' ? miller[+k.slice(1)] : null, c = (kay ? kay.g!.n : +k.slice(1)) as Cark, i = miller.map((m, q): [number, number] => [Math.hypot(x - m.p[0], y - m.p[1]), q]).sort((a, b) => a[0] - b[0])[0]; if (i[0] < 190 && miller[i[1]] !== kay) { if (kay) { kay.g!.el.remove(); kay.g = null; tepsi[c].style.visibility = 'visible'; } void tak(c, i[1], u); return; }
      if (kay && i[0] >= 190) { kay.g!.el.remove(); kay.g = null; bagla(); tepsi[c].style.visibility = 'visible'; belir(tepsi[c], 240); u.kaldir(); efekt('geri'); s.cagir(); return; } void u.don();
    },
    bos: (_, x, y) => { if (Math.hypot(x - B[0], y - B[1]) < WR + 120) { efekt('gul1'); const e = sepetler[Math.floor(Math.random() * 6)]; salla(e.firstElementChild as HTMLElement, 10, 400); } else efekt('al'); s.cagir(); },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla([...([16, 12, 8] as Cark[]).filter((c) => tepsi[c].style.visibility !== 'hidden').map((c) => tepsi[c]), ...miller.filter((m) => !m.g).map((m) => m.el)]); };
  return async () => { efekt('cark'); ([16, 12, 8] as Cark[]).forEach((c, i) => belir(tepsi[c], 260, i * 90)); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('dc-basla'); if (!n && !mesgul && !miller[0].g && !tutucu.tutulan) await s.anlat('dc-1', true); else if (!n) s.soru = 'dc-1'; };
}
export const disli: Tanim = { ad: 'Dönme Dolap', klasor: 'disli', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
