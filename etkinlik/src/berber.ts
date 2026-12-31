import { efekt } from './ses';
import { belir, dokun, firlat, golgeKoy, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Berber Dükkânı: yandaki resme bakılır, Arda Öğretmen'in tutamları tek tek kesilir. Bir dokunuş kısaltır, ikincisi kökünden keser.
 * Fazla kesilince Arda bağırır, sprey o tutamı yeniden uzatır.
 */
const CX = 1130, CY = 760, LO = 1.06, TO = .53, KOK = 226;
/** hedef: 2 uzun, 1 kısa, 0 yok; soldan sağa. */
const TUR: number[][] = [[0, 0, 2, 2, 2, 0, 1], [2, 0, 1, 2, 0, 2, 1, 0, 2]];
const aci = (i: number, k: number): number => -118 + 236 * i / (k - 1);

function kur(s: Sayfa): () => Promise<void> {
  const [lw, lh] = s.olcu('arda'), yuz = {} as Record<string, HTMLImageElement>, grup = document.createElement('div'); Object.assign(grup.style, { left: CX + 'px', top: CY + 'px', width: '0', height: '0', zIndex: '10' }); s.sahne.append(grup);
  const ardaKoy = (ata: HTMLElement, ad: string, o: number, z: number): HTMLImageElement => { const r = s.resim(ad, ata), [w, h] = s.olcu(ad), k = lw / w * o; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h * k + 'px', left: -w * k / 2 + 'px', top: (lh * .63) * o - h * k + 'px', zIndex: String(z) }); return r; };
  for (const a of ['arda', 'arda-bagir', 'arda-mutlu']) { yuz[a] = ardaKoy(grup, a, LO, 20); yuz[a].style.opacity = a === 'arda' ? '1' : '0'; } let simdi = 'arda'; const poz = (a: string): void => { yuz[simdi].style.opacity = '0'; yuz[a].style.opacity = '1'; simdi = a; };
  const tezgah = s.resim('fon', s.sahne); Object.assign(tezgah.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '300', clipPath: 'inset(1157px 0 0 0)', pointerEvents: 'none' });
  const [pw, ph] = s.olcu('boru/pano'), PO = 640 / ph, PX = 2105, PY = 650, pano = document.createElement('div'); Object.assign(pano.style, { left: PX + 'px', top: PY + 'px', width: '0', height: '0', zIndex: '200' }); s.sahne.append(pano); const tahta = s.resim('boru/pano', pano); Object.assign(tahta.style, { position: 'absolute', maxWidth: 'none', width: pw * PO + 'px', height: ph * PO + 'px', left: -pw * PO / 2 + 'px', top: -ph * PO / 2 + 'px' });
  const ornek = document.createElement('div'); Object.assign(ornek.style, { position: 'absolute', left: '0', top: '56px', width: '0', height: '0', scale: '.52', zIndex: '1' }); pano.append(ornek); ardaKoy(ornek, 'arda', LO, 20);
  // Önlük, çerçevenin alt kenarının ardına iner: aynı çerçevenin yalnız alt çizgisi öne gelir.
  const altKenar = s.resim('boru/pano', pano); altKenar.style.cssText = tahta.style.cssText + ';z-index:2;clip-path:inset(98.2% 0 0 0)';
  const tutam = (ata: HTMLElement, i: number, k: number): { el: HTMLDivElement; uzun: HTMLImageElement; kisa: HTMLImageElement } => {
    const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', zIndex: String(10 - Math.abs(i - (k - 1) / 2) | 0), transform: `rotate(${aci(i, k)}deg) translateY(${-KOK * LO}px)` }); ata.append(e);
    const yap = (ad: string): HTMLImageElement => { const r = s.resim(ad, e), [w, h] = s.olcu(ad), o = TO * (k > 7 ? .88 : 1.05); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -h * o + 'px', transformOrigin: '50% 100%' }); return r; }; return { el: e, uzun: yap('sac'), kisa: yap('sac-kisa') };
  };
  type T = ReturnType<typeof tutam> & { d: number }; let saclar: T[] = [], ornekler: ReturnType<typeof tutam>[] = [], n = 0, mesgul = true, yanlis = 0, kesilen = 0;
  const goster = (t: ReturnType<typeof tutam>, d: number): void => { t.uzun.style.visibility = d === 2 ? 'visible' : 'hidden'; t.kisa.style.visibility = d === 1 ? 'visible' : 'hidden'; };
  function kurul(): void { const k = TUR[n].length; saclar.forEach((t) => t.el.remove()); ornekler.forEach((t) => t.el.remove()); saclar = TUR[n].map((_, i) => ({ ...tutam(grup, i, k), d: 2 })); ornekler = TUR[n].map((_, i) => tutam(ornek, i, k)); saclar.forEach((t) => goster(t, 2)); ornekler.forEach((t, i) => goster(t, TUR[n][i])); } kurul();
  const makas = s.koy('makas', 0, 0, .5, 400), [mw, mh] = [s.olcu('makas')[0] * .5, s.olcu('makas')[1] * .5], sise = s.koy('sprey', 0, 0, .75, 400), yigin = s.koy('kil', 0, 0, .55, 310), yiginYer = golgeKoy(s, CX - 470, 1306, 400, 309, .17); yiginYer.style.visibility = 'hidden'; makas.style.visibility = sise.style.visibility = yigin.style.visibility = 'hidden'; makas.style.pointerEvents = sise.style.pointerEvents = 'none'; Object.assign(yigin.style, { left: CX - 470 - s.olcu('kil')[0] * .275 + 'px', top: 1316 - s.olcu('kil')[1] * .55 + 'px', transformOrigin: '50% 100%' });
  const uc = (i: number, d = 330): [number, number] => { const a = aci(i, saclar.length) * Math.PI / 180; return [CX + Math.sin(a) * d * LO, CY - Math.cos(a) * d * LO]; };
  async function kes(i: number): Promise<void> {
    const t = saclar[i], h = TUR[n][i], [x, y] = uc(i, 350); s.el.querySelector('.el')?.remove(); t.d--; efekt('tik', 1.5); s.sonra(90, () => efekt('tik', 1.8)); Object.assign(makas.style, { left: x - mw / 2 + 'px', top: y - mh / 2 + 'px', visibility: 'visible', rotate: aci(i, saclar.length) + 180 + 'deg' }); makas.animate([{ scale: '1' }, { scale: '.55 1.08' }, { scale: '1' }, { scale: '.55 1.08' }, { scale: '1' }], { duration: 230 }); s.sonra(260, () => { makas.style.visibility = 'hidden'; });
    const p = s.resim('sac-kisa', s.sahne), [w, b] = s.olcu('sac-kisa'); Object.assign(p.style, { maxWidth: 'none', width: w * .36 + 'px', height: b * .36 + 'px', left: uc(i, 460)[0] - w * .18 + 'px', top: uc(i, 460)[1] - b * .18 + 'px', zIndex: '305', pointerEvents: 'none' }); void firlat(s, p, CX - 470 - uc(i, 460)[0], 1290 - uc(i, 460)[1], 560, 160, 400, .7).then(() => { p.remove(); kesilen++; yigin.style.visibility = 'visible'; yigin.style.scale = yiginYer.style.scale = String(Math.min(1.25, .45 + kesilen * .07)); yiginYer.style.visibility = 'visible'; }); goster(t, t.d); (t.d ? t.kisa : t.el).animate([{ scale: '1.12 .9' }, { scale: '1' }], { duration: 180 });
    if (t.d < h) { // fazla gitti
      mesgul = true; yanlis++; poz('arda-bagir'); efekt('gum', 1.2); efekt('siren', 1.6); salla(yuz['arda-bagir'], 4, 500); s.sonra(350, () => efekt('gul2')); const z = s.anlat(h === 2 ? 'be-kesme' : 'be-kisa'); await s.bekle(750); await spreyle([i]); t.d = 2; goster(t, 2); t.uzun.animate([{ scale: '.6 .1' }, { scale: '.9 1.25' }, { scale: '1' }], { duration: 380 }); efekt('boing', 1.2); await Promise.race([z, s.bekle(1000)]); poz('arda'); mesgul = false; s.soru = 'be-' + (n + 1); s.cagir(); ipucu(); return;
    }
    if (saclar.every((q, k) => q.d === TUR[n][k])) await oldu(); else if (t.d === h) void s.biter(yuz.arda.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 200 }));
  }
  async function spreyle(l: number[]): Promise<void> { const [x, y] = uc(l[0], 560), w = s.olcu('sprey')[0] * .75, h = s.olcu('sprey')[1] * .75, sag = x > CX; Object.assign(sise.style, { left: x - w / 2 + (sag ? 150 : -150) + 'px', top: Math.max(230, y - h / 2) + 'px', visibility: 'visible', scale: sag ? '1 1' : '-1 1' }); efekt('ruzgar', 1.8); await s.biter(sise.animate([{ transform: 'translateY(-60px)' }, { transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'none' }], { duration: 520 })); sise.style.visibility = 'hidden'; }
  async function oldu(): Promise<void> {
    mesgul = true; yanlis = 0; await s.bekle(250); poz('arda-mutlu'); efekt('yasasin'); s.tikSahne(PX + 130, PY - 205, 150).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' }); void s.biter(grup.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(3deg)' }, { transform: 'none' }, { transform: 'translateY(-34px) rotate(-3deg)' }, { transform: 'none' }], { duration: 900 })); await Promise.all([s.anlat('be-oldu' + (n + 1)), s.bekle(1300)]); n++;
    if (n === TUR.length) { s.bitti = true; const b = s.anlat('be-bitti'); efekt('gul1'); s.tamamla(); await b; return; }
    await spreyle([1]); n && kurul(); saclar.forEach((t, i) => { s.sonra(i * 45, () => efekt('boing', 1 + i * .08)); t.uzun.animate([{ scale: '.5 .05' }, { scale: '.9 1.3' }, { scale: '1' }], { duration: 420, delay: i * 45, fill: 'backwards' }); }); belir(pano, 320); poz('arda-bagir'); await s.bekle(700); poz('arda'); mesgul = false; s.cagir(); await s.anlat('be-2', true);
  }
  function ipucu(): void { if (yanlis < 2) return; const i = saclar.findIndex((t, k) => t.d > TUR[n][k]); if (i < 0) return; const r = saclar[i].d === 2 ? saclar[i].uzun : saclar[i].kisa; r.classList.add('ipucu'); s.sonra(2100, () => r.classList.remove('ipucu')); if (yanlis >= 3) { const p = s.ekranda(...uc(i, 380)); void s.elGoster([p[0], p[1] + 60], p); } }
  dokun(s, (x, y) => {
    if (mesgul) return; const u = Math.hypot(x - CX, y - CY) / LO, a = Math.atan2(x - CX, CY - y) * 180 / Math.PI; if (u > 215 && u < 620 && Math.abs(a) < 135) { const i = saclar.map((_, k): [number, number] => [Math.abs(a - aci(k, saclar.length)), k]).sort((p, q) => p[0] - q[0])[0]; if (i[0] < 150 / (saclar.length - 1)) { if (saclar[i[1]].d) { void kes(i[1]); return; } } }
    if (u <= 290) { efekt('hop'); salla(yuz[simdi], 3); } else if (Math.abs(x - PX) < 330 && Math.abs(y - PY) < 400) { efekt('al'); belir(pano, 200); } else efekt('al'); s.cagir();
  });
  s.cagir = () => { if (!mesgul) s.sirayla(saclar.filter((t, k) => t.d > TUR[n][k]).map((t) => (t.d === 2 ? t.uzun : t.kisa))); };
  return async () => { efekt('tik', 1.6); saclar.forEach((t, i) => belir(t.uzun, 240, i * 60)); mesgul = false; s.sonra(600, () => s.cagir()); await s.anlat('be-basla'); if (!n && !kesilen && !mesgul) await s.anlat('be-1', true); else if (!n) s.soru = 'be-1'; };
}
export const berber: Tanim = { ad: 'Berber Dükkânı', klasor: 'berber', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .5, kur };
