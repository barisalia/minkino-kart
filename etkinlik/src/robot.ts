import { efekt } from './ses';
import { belir, dokun, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Süpürge Robot: çocuk okları sıralar, robot aynen onu yapar. Yanlış sıra robotu saksıya toslatır, çorabı yutturur,
 * kediyi sırtına alır; robot başa döner, oklar durur, çocuk yanlış oku bulup düzeltir.
 */
type Yon = 0 | 1 | 2 | 3; // sağ, aşağı, sol, yukarı
const D: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]], ACI = [0, 90, 180, 270], SUT = 5, SAT = 3, K = 226;
/** R robot, k kırıntı, s saksı, c çorap, p kedi */
const ODA = [['R....', 's.s..', '..k..'], ['..k.c', '.ps..', 'R...k'], ['.s..k', 'k...p', 'c.R..']];
const EN_COK = 12;

function kur(s: Sayfa): () => Promise<void> {
  let gx = 330; const GY = 520, kare = (c: number, r: number): [number, number] => [gx + c * K + K / 2, GY + r * K + K / 2];
  const zemin = document.createElement('div'); Object.assign(zemin.style, { left: '0', top: '0', zIndex: '5' }); s.sahne.append(zemin);
  const [tw, th] = s.olcu('kopru/tepsi'), tepsi = s.koy('kopru/tepsi', 0, 1205, 2040 / tw, 30); tepsi.style.height = th * 1860 / tw * .68 + 'px';
  const ortala = (ad: string, ana: HTMLElement, en: number): HTMLImageElement => { const r = s.resim(ad, ana), [w, h] = s.olcu(ad), o = en / Math.max(w, h); Object.assign(r.style, { position: 'absolute', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -h * o / 2 + 'px' }); return r; };
  const yer = (x: number, y: number, z: number, ana: HTMLElement = s.sahne): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); ana.append(e); return e; };
  /** Ayakta duran eşyanın yer gölgesi: merkezin y altında. */
  const golge = (ana: HTMLElement, en: number, y: number): void => { const g = s.resim('ortak/golge', ana), h = en * .296; g.className = 'yer-golge'; Object.assign(g.style, { position: 'absolute', maxWidth: 'none', width: en + 'px', height: h + 'px', left: -en / 2 + 'px', top: y - h / 2 + 'px' }); };
  for (let r = 0; r < SAT; r++) for (let c = 0; c < SUT; c++) { const e = yer(c * K + K / 2, GY + r * K + K / 2, 1, zemin), k = s.resim('karo', e); Object.assign(k.style, { position: 'absolute', left: -K / 2 + 4 + 'px', top: -K / 2 + 4 + 'px', width: K - 8 + 'px', height: K - 8 + 'px' }); if ((r + c) % 2) k.style.filter = 'brightness(.93)'; }
  const robot = yer(0, 0, 60), poz: Record<string, HTMLImageElement> = {}; golge(robot, 196, 58);
  for (const p of ['robot', 'robot-corap', 'robot-kedi', 'robot-donen']) { const r = poz[p] = s.resim(p, robot), [w, h] = s.olcu(p), o = 212 / w; Object.assign(r.style, { position: 'absolute', width: '212px', height: h * o + 'px', left: '-106px', top: p === 'robot-kedi' ? 71 - h * o + 'px' : '-78px', opacity: '0' }); }
  const yuz = (p: string): void => { for (const q in poz) poz[q].style.opacity = q === p ? '1' : '0'; };
  // Ok düğmeleri artı biçiminde, ortada başlat.
  const DY = 800, AR = 222; let DX = 2030;
  const dugme = [0, 1, 2, 3].map((y) => { const e = yer(0, 0, 40); ortala('ok', e, 205).style.rotate = ACI[y] + 'deg'; return e; }), oynat = yer(0, 0, 41); ortala('oynat', oynat, 230);
  let dizi: { y: Yon; el: HTMLDivElement }[] = [], sx = 420; const SY = 1356, SB = 122;
  let n = 0, mesgul = true, yanlis = 0, rc = 0, rr = 0, seyler: { t: string; c: number; r: number; el: HTMLDivElement }[] = [], basC = 0, basR = 0;
  const yerKoy = (): void => { const [x, y] = kare(rc, rr); Object.assign(robot.style, { left: x + 'px', top: y + 'px' }); };
  const seritYer = (): void => dizi.forEach((q, i) => { q.el.style.left = sx + i * (SB + 10) + 'px'; });
  s.yerlesince = () => {
    const dar = s.gor.x1 - s.gor.x0 < 2400; gx = s.gor.x0 + (dar ? 110 : 330); DX = s.gor.x1 - (dar ? 430 : 560); sx = (dar ? (s.gor.x0 + s.gor.x1) / 2 : gx + 840) - 726; tepsi.style.left = sx + 726 - 1020 + 'px'; zemin.style.left = gx + 'px';
    dugme.forEach((e, y) => Object.assign(e.style, { left: DX + D[y][0] * AR + 'px', top: DY + D[y][1] * AR + 'px' })); Object.assign(oynat.style, { left: DX + 'px', top: DY + 'px' });
    for (const q of seyler) { const [x, y] = kare(q.c, q.r); Object.assign(q.el.style, { left: x + 'px', top: y + 'px' }); } yerKoy(); seritYer();
  };
  const AD: Record<string, [string, number]> = { k: ['kirinti', 150], s: ['saksi', 200], c: ['corap', 165], p: ['kedi', 195] };
  for (const h in AD) s.resim(AD[h][0]);
  function oda(): void {
    seyler.forEach((q) => q.el.remove()); seyler = []; dizi.forEach((q) => q.el.remove()); dizi = []; yaz = null;
    ODA[n].forEach((satir, r) => [...satir].forEach((h, c) => {
      if (h === 'R') { basC = rc = c; basR = rr = r; return; } if (h === '.') return;
      const el = yer(...kare(c, r), 20 + r); if (h === 's') golge(el, 120, 92); else if (h === 'p') golge(el, 180, 54); belir(ortala(AD[h][0], el, AD[h][1]), 300, 80 * (r + c)); seyler.push({ t: h, c, r, el });
    }));
    yuz('robot'); yerKoy(); belir(robot, 300);
  }
  /** Yeni okun yazılacağı yer: robotun takıldığı ok değişir, silinen okun yeri dolar; yoksa sona eklenir. */
  let yaz: { i: number; degis: boolean } | null = null;
  const ekle = (y: Yon): void => {
    if (yaz && yaz.i < dizi.length) {
      const { i, degis } = yaz; yaz = null; if (degis) { dizi[i].el.remove(); dizi.splice(i, 1); } else if (dizi.length >= EN_COK) { efekt('tukur'); return; }
      const el = yer(0, SY, 45); ortala('ok', el, SB).style.rotate = ACI[y] + 'deg'; dizi.splice(i, 0, { y, el }); seritYer(); belir(el, 220); efekt('tik', 1 + y * .08); return;
    }
    yaz = null;
    if (dizi.length >= EN_COK) { efekt('tukur'); return; }
    const el = yer(sx + dizi.length * (SB + 10), SY, 45); ortala('ok', el, SB).style.rotate = ACI[y] + 'deg'; dizi.push({ y, el }); belir(el, 220); efekt('tik', 1 + y * .08);
  };
  const kay = async (x0: number, y0: number, ms: number): Promise<void> => { const [x1, y1] = kare(rc, rr); await s.biter(robot.animate([{ transform: `translate(${x0 - x1}px,${y0 - y1}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' })); };
  const adim = async (dc: number, dr: number, ms = 300): Promise<void> => { const [x0, y0] = kare(rc, rr); rc += dc; rr += dr; yerKoy(); await kay(x0, y0, ms); };
  async function kos(): Promise<void> {
    if (mesgul) return;
    if (!dizi.length) { efekt('tukur'); dugme.forEach((d) => salla(d, 8)); await s.anlat('ro-bos'); return; }
    mesgul = true; efekt('robot'); await s.biter(robot.animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 260 }));
    const yenen: typeof seyler = []; let son = '', hata = -1;
    for (let i = 0; i < dizi.length && !son; i++) {
      const [dc, dr] = D[dizi[i].y], c = rc + dc, r = rr + dr, q = seyler.find((a) => a.c === c && a.r === r && !yenen.includes(a));
      dizi[i].el.animate([{ scale: '1' }, { scale: '1.28' }, { scale: '1' }], { duration: 300 });
      if (c < 0 || r < 0 || c >= SUT || r >= SAT || q?.t === 's') {
        son = q ? 'saksi' : 'duvar'; hata = i; await s.biter(robot.animate([{ transform: 'none' }, { transform: `translate(${dc * 62}px,${dr * 62}px)` }, { transform: `translate(${-dc * 16}px,${-dr * 16}px)` }, { transform: 'none' }], { duration: 320 }));
        efekt('gum'); yuz('robot-donen'); if (q) salla(q.el, 12); break;
      }
      await adim(dc, dr);
      if (!q) { efekt('lap', 1.7); continue; }
      q.el.style.opacity = '0';
      if (q.t === 'k') { yenen.push(q); efekt('ham', 1.25); } else if (q.t === 'c') { son = 'corap'; hata = i; yuz('robot-corap'); efekt('kayma'); } else { son = 'kedi'; hata = i; yuz('robot-kedi'); efekt('miyav'); }
    }
    if (!son && yenen.length === seyler.filter((q) => q.t === 'k').length) {
      const [x, y] = kare(rc, rr); s.tikSahne(x + 80, y - 70, 160).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); efekt('yasasin'); const soz = s.anlat('ro-oldu' + (n + 1));
      await s.biter(robot.animate([{ transform: 'none' }, { transform: 'rotate(180deg) scale(1.15)' }, { transform: 'rotate(360deg)' }], { duration: 620 })); n++; yanlis = 0;
      if (n === ODA.length) {
        s.bitti = true; await soz; yuz('robot-kedi'); efekt('miyav'); for (const q of seyler) if (q.t === 'p') q.el.style.opacity = '0'; const b = s.anlat('ro-bitti');
        for (const [a, c] of D) if (rc + a >= 0 && rc + a < SUT && rr + c >= 0 && rr + c < SAT) { await adim(a, c, 220); await adim(-a, -c, 220); } s.tamamla(); await b; return;
      }
      await soz; oda(); mesgul = false; s.cagir(); await s.anlat('ro-' + (n + 1), true); return;
    }
    yanlis++; s.sonra(350, () => efekt('gul1')); salla(robot, 10, 500); await Promise.all([s.anlat('ro-' + (son || 'yetmedi')), s.bekle(1200)]);
    // Başa döner; oklar yerinde kalır, hatalı ok parlar.
    const [x0, y0] = kare(rc, rr); rc = basC; rr = basR; yerKoy(); yuz('robot'); efekt('geri'); await kay(x0, y0, 420);
    for (const q of seyler) if (q.el.style.opacity === '0') { q.el.style.opacity = '1'; belir(q.el, 260); }
    mesgul = false; const e = dizi[hata]?.el; s.soru = 'ro-' + (n + 1);
    if (e) { yaz = { i: hata, degis: true }; e.classList.add('ipucu'); s.sonra(2050, () => e.classList.remove('ipucu')); await s.anlat('ro-duzelt'); } else await s.anlat(s.soru, true);
    if (yanlis >= 3 && !mesgul) yolGoster();
  }
  /** Üçüncü denemeden sonra el, en yakın kırıntıya giden ilk adımları gösterir. */
  function yolGoster(): void {
    const engel = new Set(seyler.filter((q) => q.t !== 'k').map((q) => q.c + ',' + q.r)), iz = new Map<string, [number, number] | null>([[basC + ',' + basR, null]]), kuyruk: [number, number][] = [[basC, basR]]; let h: [number, number] | null = null;
    while (kuyruk.length) {
      const [c, r] = kuyruk.shift()!; if (seyler.some((q) => q.t === 'k' && q.c === c && q.r === r)) { h = [c, r]; break; }
      for (const [a, b] of D) { const y: [number, number] = [c + a, r + b], ad = y.join(); if (y[0] < 0 || y[1] < 0 || y[0] >= SUT || y[1] >= SAT || engel.has(ad) || iz.has(ad)) continue; iz.set(ad, [c, r]); kuyruk.push(y); }
    }
    const yol: [number, number][] = []; for (let q = h; q; q = iz.get(q.join()) ?? null) yol.unshift(q);
    if (yol.length > 1) void s.elGoster(s.ekranda(...kare(...yol[0])), s.ekranda(...kare(...yol[Math.min(2, yol.length - 1)])));
  }
  dokun(s, (x, y) => {
    if (mesgul) return; const ux = x - DX, uy = y - DY, bas = (e: HTMLElement): void => { e.animate([{ scale: '1' }, { scale: '1.15' }, { scale: '1' }], { duration: 190 }); };
    if (Math.hypot(ux, uy) < 112) { bas(oynat); void kos(); return; }
    const i = D.findIndex(([a, b]) => Math.hypot(ux - a * AR, uy - b * AR) < 118); if (i >= 0) { bas(dugme[i]); ekle(i as Yon); return; }
    const j = dizi.findIndex((_, k) => Math.abs(x - (sx + k * (SB + 10))) < (SB + 10) / 2 && Math.abs(y - SY) < 100);
    if (j >= 0) { const [q] = dizi.splice(j, 1); yaz = { i: j, degis: false }; efekt('birak'); void s.biter(q.el.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 170px', opacity: 0 }], { duration: 220 })).then(() => q.el.remove()); seritYer(); return; }
    const [bx, by] = kare(rc, rr); if (Math.hypot(x - bx, y - by) < 120) { efekt('robot', 1.2); salla(robot, 14); } else { efekt('al'); s.cagir(); }
  });
  s.cagir = () => { if (!mesgul) s.sirayla(dizi.length > 2 ? [oynat] : [...dugme, oynat]); };
  return async () => { oda(); mesgul = false; s.cagir(); await s.anlat('ro-basla'); if (!dizi.length && !mesgul) await s.anlat('ro-1', true); else s.soru = 'ro-1'; };
}
export const robot: Tanim = { ad: 'Süpürge Robot', klasor: 'robot', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .7, kur };
