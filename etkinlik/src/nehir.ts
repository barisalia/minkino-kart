import { efekt } from './ses';
import { belir, golgeKoy, kutu, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Nehri Geç: Mila'nın kayığına her seferinde tek yolcu sığar. Zıpzıp Lokum'la yalnız kalırsa onu gıdıklar,
 * Lokum mısırla yalnız kalırsa çuvalı bitirir. Yanlışta yalnız son sefer geri alınır, baştan başlanmaz.
 */
type Yolcu = 'tilki' | 'lokum' | 'misir';
type Kiyi = 0 | 1;
const YOLCU: Yolcu[] = ['tilki', 'lokum', 'misir'], BOY: Record<Yolcu, number> = { tilki: 335, lokum: 312, misir: 285 };
const YER: Record<Yolcu, [Nokta, Nokta]> = { tilki: [[945, 806], [1775, 806]], lokum: [[690, 800], [2030, 800]], misir: [[470, 1074], [2240, 1074]] };
/** Lokum'un hazır duruşu başka sayfadan gelir. */
const CIZIM: Record<Yolcu, string> = { tilki: 'tilki', lokum: 'hece/lokum-bekler', misir: 'misir' };
const ISKELE: [number, number] = [905, 1815], SU = 1405, KW = 870;
/** Gölgenin eni ve ayakların çizim ortasından kayması. */
const GOLGE: Record<Yolcu, [number, number]> = { tilki: [215, 28], lokum: [205, 14], misir: [285, 0] };

function kur(s: Sayfa): () => Promise<void> {
  const el = {} as Record<Yolcu, HTMLImageElement>, orta = (ad: string, x: number, y: number, h: number, z: number, ata: HTMLElement = s.sahne): HTMLImageElement => { const [w, b] = s.olcu(ad), k = h / b, r = s.resim(ad, ata); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x - w * k / 2 + 'px', top: y - h + 'px', width: w * k + 'px', height: h + 'px', zIndex: String(z), transition: 'none' }); return r; };
  for (const y of YOLCU) el[y] = orta(CIZIM[y], ...YER[y][0], BOY[y], YER[y][0][1]);
  const golge = {} as Record<Yolcu, HTMLImageElement>; for (const y of YOLCU) golge[y] = golgeKoy(s, 0, 0, GOLGE[y][0], 700);
  /** Gölgeler kıyıda görünen yolcuların altında durur; elde ve kayıkta gölge yok. */
  const golgele = (elde: string | null = null): void => { for (const y of YOLCU) { const k = yer[y], g = golge[y], [en, kay] = GOLGE[y]; g.style.visibility = k === 2 || y === elde || el[y].style.visibility === 'hidden' ? 'hidden' : ''; if (k !== 2) { const [x, b] = YER[y][k]; g.style.left = x + (k ? -kay : kay) - en / 2 + 'px'; g.style.top = b - 6 - en * .148 + 'px'; } } };
  const kayik = document.createElement('div'), KH = s.olcu('kayik')[1] * KW / s.olcu('kayik')[0]; Object.assign(kayik.style, { left: ISKELE[0] + 'px', top: SU + 'px', width: '0', height: '0', zIndex: '1200' }); s.sahne.append(kayik); const ic = document.createElement('div'); Object.assign(ic.style, { position: 'absolute', left: '0', top: '0' }); kayik.append(ic);
  /** Küreğin alt yarısı ayrı çizimdir: gövdenin önünden geçip suya iner, Mila'yla birlikte döner. */
  const kurekKoy = (z: number, ata: HTMLElement): HTMLImageElement => { const r = orta('kurek', 0, 0, s.olcu('kurek')[1] * .43, z, ata); Object.assign(r.style, { left: '-404.9px', top: '-177.5px', transformOrigin: '254.9px -107.5px' }); return r; };
  // Kayığın suya düşen koyuluğu, kayığın kendi biçimidir.
  const suda = document.createElement('div'); Object.assign(suda.style, { position: 'absolute', left: '0', top: '22px', zIndex: '0', opacity: '.2', filter: 'brightness(0)' }); kayik.prepend(suda); orta('kayik', 0, 0, KH, 1, suda).style.clipPath = 'inset(55% 0 0 0)'; const palalar = [kurekKoy(2, suda), kurekKoy(6, ic)];
  orta('kayik', 0, 0, KH, 1, ic); const defne = orta('defne', -150, -70, 430, 2, ic), koltuk: Nokta = [205, -KH * .3], on = orta('kayik', 0, 0, KH, 5, ic); on.style.clipPath = 'polygon(0 0, 4.6% 0, 4.6% 14%, 8.4% 18.6%, 11.2% 22.5%, 14% 25.6%, 16.7% 28.3%, 22.3% 32.4%, 27.8% 35.5%, 33.4% 37.6%, 41.7% 39.3%, 50% 39.9%, 58.3% 39.3%, 66.6% 37.6%, 72.2% 35.5%, 77.7% 32.4%, 83.3% 28.3%, 86% 25.6%, 88.8% 22.5%, 91.6% 18.6%, 95.4% 14%, 95.4% 0, 100% 0, 100% 100%, 0 100%)';
  const bini = {} as Record<Yolcu, HTMLImageElement>; for (const y of YOLCU) { bini[y] = orta(CIZIM[y], ...koltuk, BOY[y] * .95, 3, ic); bini[y].style.visibility = 'hidden'; }
  const yer: Record<Yolcu, Kiyi | 2> = { tilki: 0, lokum: 0, misir: 0 }; let kiyi: Kiyi = 0, mesgul = true, yanlis = 0, sefer = 0, konustu = false;
  for (const a of ['hece/lokum-zipla', 'tilki-tuylu', 'lokum-tok']) s.resim(a);
  const bindi = (): Yolcu | undefined => YOLCU.find((y) => yer[y] === 2);
  const koy = (y: Yolcu, k: Kiyi): void => { yer[y] = k; bini[y].style.visibility = 'hidden'; const r = el[y], [x, b] = YER[y][k]; r.style.left = x - parseFloat(r.style.width) / 2 + 'px'; r.style.top = b - BOY[y] + 'px'; r.style.visibility = 'visible'; r.style.transform = k ? 'scaleX(-1)' : ''; golgele(); };
  const sallan = ic.animate([{ transform: 'rotate(-1deg) translateY(0)' }, { transform: 'rotate(1.2deg) translateY(8px)' }, { transform: 'rotate(-1deg) translateY(0)' }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out' }); void sallan;
  /** Kalan kıyıda kavga çıkar mı? */
  const kavga = (k: Kiyi): 'tuy' | 'misir' | null => (yer.lokum !== k ? null : yer.tilki === k ? 'tuy' : yer.misir === k ? 'misir' : null);
  async function bin(y: Yolcu, u: Ucan | null): Promise<void> {
    mesgul = true; const e = bindi(); if (e) { koy(e, kiyi); efekt('hop'); belir(el[e], 220); }
    if (u) { await u.git(ISKELE[kiyi] + koltuk[0], SU + koltuk[1] - BOY[y] / 2, 1, 140); u.kaldir(); } el[y].style.visibility = 'hidden'; el[y].classList.remove('ipucu'); yer[y] = 2; golgele(); bini[y].style.visibility = 'visible'; bini[y].style.transform = kiyi ? 'scaleX(-1)' : ''; efekt('lap'); bini[y].animate([{ translate: '0 -60px' }, { translate: '0 12px' }, { translate: '0 0' }], { duration: 240 }); mesgul = false; s.cagir();
  }
  /** Kayık karşıya gider; kavga çıkarsa dönüp o seferi geri alır. */
  async function kurek(k: Kiyi, ms: number): Promise<void> { for (const r of [defne, ...palalar]) r.style.transform = k ? '' : 'scaleX(-1)'; const x0 = ISKELE[kiyi], x1 = ISKELE[k]; kayik.style.left = x1 + 'px'; kiyi = k; efekt('su', 1.15); s.sonra(ms / 2, () => efekt('su', 1.3)); await s.biter(kayik.animate([{ transform: `translateX(${x0 - x1}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' })); }
  async function git(): Promise<void> {
    mesgul = true; s.el.querySelector('.el')?.remove(); const b = kiyi, y = bindi(), kav = kavga(b), h: Kiyi = b ? 0 : 1; if (y) bini[y].style.transform = h ? '' : 'scaleX(-1)';
    if (kav) {
      yanlis++; void kurek(h, 1500); await s.bekle(420); const a = YER.lokum[b], gecici: HTMLImageElement[] = [], gizle = (l: Yolcu[]): void => l.forEach((q) => { el[q].style.visibility = 'hidden'; });
      if (kav === 'tuy') { efekt('gul2', 1.15); gizle(['tilki', 'lokum']); const t = orta('tilki-tuylu', YER.tilki[b][0] + (b ? -18 : 13), YER.tilki[b][1], 329, YER.tilki[b][1]), c = orta('hece/lokum-zipla', a[0] + (b ? -30 : 30), a[1], 310, a[1]); if (!b) { c.style.scale = '-1 1'; t.style.scale = '-1 1'; } gecici.push(t, c); golge.tilki.style.left = YER.tilki[b][0] + (b ? -37 : 32) - GOLGE.tilki[0] / 2 + 'px'; golge.lokum.style.left = a[0] + (b ? -30 : 30) - GOLGE.lokum[0] / 2 + 'px'; const yan = b ? 1 : -1; golge.lokum.animate([{ transform: 'none' }, { transform: `translateX(${70 * yan}px) scale(.8)` }, { transform: 'none' }, { transform: `translateX(${-60 * yan}px) scale(.8)` }, { transform: 'none' }], { duration: 1500 }); s.sonra(250, () => efekt('gul1')); void s.biter(c.animate([{ transform: 'none' }, { transform: 'translate(70px,-70px)' }, { transform: 'none' }, { transform: 'translate(-60px,-70px)' }, { transform: 'none' }], { duration: 1500 })); salla(t, 5, 700); }
      else { efekt('ham'); s.sonra(350, () => efekt('ham', .8)); gizle(['misir', 'lokum']); const c = orta('lokum-tok', ...YER.misir[b], 304, 1100), g = golgeKoy(s, YER.misir[b][0], YER.misir[b][1] - 12, 270); gecici.push(g); golgele(); gecici.push(c); belir(c, 500); s.sonra(700, () => efekt('gegir')); s.sonra(1000, () => efekt('gul2')); }
      await Promise.all([s.anlat(kav === 'tuy' ? 'ne-tuy' : 'ne-misir'), s.bekle(2000)]); const d = kurek(b, 900); await s.bekle(300); gecici.forEach((g) => g.remove()); for (const q of YOLCU) if (yer[q] === b) { el[q].style.visibility = 'visible'; belir(el[q], 260); } golgele(); await d; if (y) { koy(y, b); belir(el[y], 240); } efekt('geri'); mesgul = false; s.soru = 'ne-1'; s.cagir(); ipucuVer(); return;
    }
    sefer++; const bosDonus = !y; await kurek(h, 1050); if (y) { koy(y, h); efekt(y === 'tilki' ? 'hop' : y === 'lokum' ? 'in' : 'gum', 1.1); await s.biter(el[y].animate([{ translate: `${h ? -330 : 330}px 120px` }, { translate: `${h ? -150 : 150}px -150px` }, { translate: '0 0' }], { duration: 330, easing: 'ease-out' })); }
    if (YOLCU.every((q) => yer[q] === 1)) { await bitir(); return; }
    mesgul = false; s.cagir(); if (bosDonus) return; if (h === 1 && !konustu) { konustu = true; void s.anlat('ne-don'); } else if (h === 1 && yer.lokum === 1 && (yer.tilki === 1 || yer.misir === 1)) void s.anlat('ne-dusun');
  }
  async function bitir(): Promise<void> {
    s.bitti = true; s.tikSahne(1360, 520, 200); efekt('yasasin'); const z = s.anlat('ne-oldu'); for (const [i, q] of YOLCU.entries()) void s.biter(el[q].animate([{ translate: '0 0' }, { translate: '0 -80px' }, { translate: '0 0' }, { translate: '0 -60px' }, { translate: '0 0' }], { duration: 800, delay: i * 110 })); s.sonra(300, () => efekt('gul2')); await Promise.all([z, s.bekle(1000)]); s.tamamla(); await s.anlat('ne-bitti');
  }
  /** Bu durumdan sonraki en kısa doğru hamle. */
  function sonraki(): Yolcu | 'bos' | null {
    type D = [Kiyi, Kiyi, Kiyi, Kiyi]; const b: D = [...YOLCU.map((q) => (yer[q] === 2 ? kiyi : yer[q])), kiyi] as D, kuyruk: { d: D; ilk: Yolcu | 'bos' | null }[] = [{ d: b, ilk: null }], gor = new Set([b.join()]);
    while (kuyruk.length) { const { d, ilk } = kuyruk.shift()!; if (d.slice(0, 3).every((q) => q === 1)) return ilk; const k = d[3]; for (const i of [0, 1, 2, -1]) { if (i >= 0 && d[i] !== k) continue; const e = [...d] as D; e[3] = k ? 0 : 1; if (i >= 0) e[i] = e[3]; if (e[1] === k && (e[0] === k || e[2] === k)) continue; if (gor.has(e.join())) continue; gor.add(e.join()); kuyruk.push({ d: e, ilk: ilk ?? (i < 0 ? 'bos' : YOLCU[i]) }); } } return null;
  }
  function ipucuVer(): void { if (yanlis < 2) return; const h = sonraki(); if (!h) return; const r = h === 'bos' ? defne : el[h], l = h === 'bos' ? [defne, palalar[1]] : [r]; l.forEach((e) => e.classList.add('ipucu')); s.sonra(2100, () => l.forEach((e) => e.classList.remove('ipucu'))); if (yanlis >= 3) { const q = kutu(r), p: Nokta = [q.x + q.w / 2, q.y + q.h / 2]; void s.elGoster(p, h === 'bos' ? p : s.ekranda(ISKELE[kiyi] + koltuk[0], SU - 150)); } }
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; let en: Yolcu | null = null, az = 60; for (const q of YOLCU) { if (yer[q] !== kiyi) continue; const [a, b] = YER[q][kiyi], u = Math.hypot(Math.max(0, Math.abs(x - a) - 125), Math.max(0, Math.abs(y - b + BOY[q] / 2) - BOY[q] / 2)); if (u < az) { az = u; en = q; } } return en; },
    cizim: (q) => ({ ad: CIZIM[q as Yolcu], en: parseFloat(el[q as Yolcu].style.width) * s.oran, kaynak: el[q as Yolcu], kalk: .6 }),
    tut: (q) => { golgele(q); s.sahne.classList.add('tutuyor'); }, ust: (q) => { if (!q) { golgele(); s.sahne.classList.remove('tutuyor'); } },
    birak: (q, x, y, u) => { if (Math.abs(x - ISKELE[kiyi]) < KW * .62 && y > SU - 620 && y < SU + 120) void bin(q as Yolcu, u); else void u.don(); },
    bos: (_, x, y) => {
      if (mesgul) return; const kx = x - ISKELE[kiyi]; if (Math.abs(kx) < KW * .55 && y > SU - 560 && y < SU + 90) { const b = bindi(); if (b && kx > 60 && y < SU - 130) { koy(b, kiyi); belir(el[b], 240); efekt('hop'); s.cagir(); return; } void git(); return; }
      efekt('al'); s.cagir();
    },
  });
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; const l: HTMLElement[] = YOLCU.filter((q) => yer[q] === kiyi).map((q) => el[q]); if (bindi() || kiyi) { l.unshift(defne); s.sirayla([palalar[1]]); } s.sirayla(l); };
  golgele(); return async () => { efekt('su'); YOLCU.forEach((q, i) => belir(el[q], 260, i * 90)); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('ne-basla'); if (!sefer && !mesgul && !bindi() && !tutucu.tutulan) await s.anlat('ne-1', true); else s.soru = 'ne-1'; };
}
export const nehir: Tanim = { ad: 'Nehri Geç', klasor: 'nehir', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
