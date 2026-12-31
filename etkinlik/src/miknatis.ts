import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Mıknatıslı Olta: önce kumsaldaki demirler toplanır, çorap ile kabuk yapışmaz. Sonra demir kumun altındadır:
 * mıknatıs yaklaşınca tepecik titrer. Sandık tahtadır ama demir kuşakları çeker; kumda saklanan Lokum'un başındaki kova da demirdir.
 */
interface Esya { ad: string; x: number; y: number; h: number; demir: boolean; el: HTMLDivElement; alindi: boolean; yakin: boolean; golge: HTMLImageElement }
const ILK: [string, number, number, number, boolean][] = [['corap', 1480, 930, 240, false], ['dal', 1850, 850, 240, false], ['anahtar', 2180, 1020, 135, true], ['kabuk', 1200, 1290, 215, false], ['kasik', 1500, 1300, 290, true], ['tencere', 1850, 1250, 250, true], ['kurek', 2220, 1320, 255, false]];
/** Kum tepecikleri ve altındakiler. */
const KUM: [string, number, number, boolean][] = [['lokum', 1340, 1000, true], ['kabuk2', 1400, 1370, false], ['dal2', 1960, 960, false], ['sandik', 2050, 1350, true]];
const EMRE: Nokta = [620, 1340], EH = 640, MH = 270, EV: Nokta = [1060, 860];

function kur(s: Sayfa): () => Promise<void> {
  s.surukle = true; s.elNesne = () => (mesgul ? [] : [mik]);
  const kutulu = (ad: string, x: number, y: number, h: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); const r = s.resim(ad, e), [w, b] = s.olcu(ad), k = h / b; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * k + 'px', height: h + 'px', left: -w * k / 2 + 'px', top: -h / 2 + 'px' }); return e; };
  const ew = s.olcu('emre')[0] * EH / s.olcu('emre')[1], emre = s.koy('emre', EMRE[0] - ew / 2, EMRE[1] - EH, EH / s.olcu('emre')[1], 300), UC: Nokta = [EMRE[0] + ew * .49, EMRE[1] - EH + 8]; golgeKoy(s, EMRE[0] - 58, EMRE[1] - 8, 330, 299);
  const ip = s.resim('ucurtma/ip1', s.sahne); Object.assign(ip.style, { maxWidth: 'none', width: '34px', zIndex: '1990', transformOrigin: '50% 0', pointerEvents: 'none' });
  const mik = kutulu('miknatis', 0, 0, MH, 2000); let mx = EV[0], my = EV[1];
  const ciz = (): void => { mik.style.left = mx + 'px'; mik.style.top = my + 'px'; const dx = mx - UC[0], dy = my - MH / 2 + 12 - UC[1], b = Math.hypot(dx, dy); Object.assign(ip.style, { left: UC[0] - 17 + 'px', top: UC[1] + 'px', height: b + 'px', transform: `rotate(${-Math.atan2(dx, dy)}rad)` }); };
  ciz(); const uc = (): Nokta => [mx, my + MH / 2 - 8];
  const esya: Esya[] = ILK.map(([ad, x, y, h, demir]) => { const el = kutulu(ad, x, y, h, y); (el.firstElementChild as HTMLElement).classList.add('yerde'); const [w, b] = s.olcu(ad); return { ad, x, y, h, demir, el, alindi: false, yakin: false, golge: golgeKoy(s, x, y + h * .44, w * h / b * .95, y - 1) }; });
  const kum = KUM.map(([ad, x, y, demir]) => { const el = kutulu('kum', x, y - 13, 210, y); el.style.visibility = 'hidden'; (el.firstElementChild as HTMLElement).style.transformOrigin = '50% 100%'; return { ad, x, y, demir, el, acik: false, yakin: false }; }); for (const a of ['lokum-kova', 'sandik', 'sandik-acik', 'emre-sevinc']) s.resim(a);
  let asama = 0, mesgul = true, yanlis = 0, isaretci = -1, dx = 0, dy = 0, takili: Esya | null = null, sonSoz = 0, toplanan = 0;
  const yigin: Record<string, Nokta> = { tencere: [930, 1330], anahtar: [965, 1395], kasik: [815, 1300] };
  /** Kaşık ile tencere toplanınca kaşık tencerenin içine atlar; sapı ağzın ön kenarında kesilir. */
  async function kasikIci(): Promise<void> {
    const k = esya.find((e) => e.ad === 'kasik')!, t = esya.find((e) => e.ad === 'tencere')!; if (!k.alindi || !t.alindi) return; k.golge.style.visibility = 'hidden'; k.el.style.zIndex = String(t.y + 1); const x = t.x - 38, y = t.y - 145, r = k.el.firstElementChild as HTMLElement; r.style.rotate = '-13deg'; await tasi(k.el, x, y, 260, 110); k.x = x; k.y = y;
    const ox = t.x - x, oy = t.y - 92 - y, yay = Array.from({ length: 13 }, (_, i) => `${ox + 127 * Math.cos(Math.PI * i / 12)}px ${oy + 27 * Math.sin(Math.PI * i / 12)}px`); k.el.style.clipPath = `polygon(-400px -400px, 600px -400px, 600px ${oy}px, ${yay.join(', ')}, -400px ${oy}px)`; efekt('tik', .8);
  }
  const titret = (e: HTMLElement, g = 5): void => { void s.biter(e.animate([{ transform: 'none' }, { transform: `translate(${g}px,-${g}px) rotate(${g / 2}deg)` }, { transform: `translate(-${g}px,-${g * 2}px) rotate(-${g / 2}deg)` }, { transform: `translate(${g}px,-${g}px)` }, { transform: 'none' }], { duration: 240 })); };
  /** Her kıpırtıda: yakındaki demir titrer, değince zıplayıp yapışır. */
  function bak(): void {
    const [ux, uy] = uc();
    if (asama === 0) {
      for (const e of esya) { if (e.alindi || e === takili) continue; const u = Math.hypot(Math.max(0, Math.abs(ux - e.x) - 60), Math.max(0, Math.abs(uy - e.y) - 40)), y = u < 190; if (y && !e.yakin && e.demir && !takili) { titret(e.el); efekt('tik', 1.8); } e.yakin = y; if (u < 85 && e.demir && !takili) { takili = e; e.golge.style.visibility = 'hidden'; e.el.style.zIndex = '1995'; efekt('lap', 1.4); const a: Nokta = [e.x, e.y]; yapis(); void s.biter(e.el.animate([{ translate: `${a[0] - e.x}px ${a[1] - e.y}px` }, { translate: '0 0' }], { duration: 130, easing: 'ease-in' })).then(() => efekt('tik', .9)); } }
      if (takili) yapis();
    } else for (const k of kum) { if (k.acik) continue; const y = Math.abs(ux - k.x) < 230 && Math.abs(uy - k.y) < 150; if (y && !k.yakin) { if (k.demir) { efekt('hisir', 1.2); titret(k.el, 14); s.sonra(250, () => { if (k.yakin && !k.acik) titret(k.el, 14); }); s.sonra(500, () => { if (k.yakin && !k.acik) titret(k.el, 14); }); salla(mik.firstElementChild as HTMLElement, 9, 500); } } k.yakin = y; }
  }
  const yapis = (): void => { if (!takili) return; const [ux, uy] = uc(); takili.x = ux; takili.y = uy + takili.h * .42; takili.el.style.left = takili.x + 'px'; takili.el.style.top = takili.y + 'px'; };
  async function tasi(e: HTMLElement, x: number, y: number, ms: number, yay: number, aci = 0): Promise<void> { const x0 = parseFloat(e.style.left), y0 = parseFloat(e.style.top), k: Keyframe[] = []; e.style.left = x + 'px'; e.style.top = y + 'px'; for (let i = 0; i <= 14; i++) { const t = i / 14; k.push({ transform: `translate(${(x0 - x) * (1 - t)}px,${(y0 - y) * (1 - t) - yay * 4 * t * (1 - t)}px) rotate(${aci * t * (1 - t) * 4}deg)` }); } await s.biter(e.animate(k, { duration: ms })); }
  async function eve(ms = 380): Promise<void> { const x0 = mx, y0 = my, t0 = performance.now(); while (performance.now() - t0 < ms) { const t = (performance.now() - t0) / ms, u = t * t * (3 - 2 * t); mx = x0 + (EV[0] - x0) * u; my = y0 + (EV[1] - y0) * u; ciz(); await s.bekle(16); } [mx, my] = EV; ciz(); }
  async function birakildi(): Promise<void> {
    const [ux, uy] = uc(); mesgul = true;
    if (asama === 0) {
      if (takili) {
        const e = takili; takili = null; e.alindi = true; const [x, y] = yigin[e.ad]; toplanan++; e.x = x; e.y = y; e.el.style.zIndex = String(y); yanlis = 0; const z = s.anlat('mi-' + e.ad); await tasi(e.el, x, y, 380, 180, 60); efekt('gum', 1.7); Object.assign(e.golge.style, { left: x - parseFloat(e.golge.style.width) / 2 + 'px', top: y + e.h * .44 - parseFloat(e.golge.style.height) / 2 + 'px', zIndex: String(y - 1), visibility: '' }); if (e.ad !== 'anahtar') void kasikIci(); s.tikSahne(x + 60, y - 150, 120).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1300, fill: 'forwards' });
        if (toplanan < 3) { mesgul = false; s.cagir(); return; } await Promise.all([z, s.bekle(500), eve()]); await kumlar(); return;
      }
      const e = esya.find((q) => !q.alindi && Math.hypot(Math.max(0, Math.abs(ux - q.x) - 110), Math.max(0, Math.abs(uy - q.y) - 110)) < 70);
      if (e) { yanlis++; efekt(e.ad === 'corap' ? 'tukur' : 'tik', .7); s.sonra(200, () => efekt('gul1')); void s.biter(e.el.animate([{ transform: 'none' }, { transform: 'translateY(-70px) rotate(20deg)' }, { transform: 'translateY(0) rotate(-12deg)' }, { transform: 'translateY(-25px) rotate(6deg)' }, { transform: 'none' }], { duration: 620 })); if (performance.now() - sonSoz > 1500) { sonSoz = performance.now(); await Promise.race([s.anlat('mi-yok-' + e.ad), s.bekle(1300)]); } else await s.bekle(400); }
      mesgul = false; s.cagir(); if (e) ipucu(); return;
    }
    const k = kum.find((q) => !q.acik && Math.abs(ux - q.x) < 250 && Math.abs(uy - q.y) < 190); if (!k) { mesgul = false; s.cagir(); return; } k.acik = true; const ic = k.el.firstElementChild as HTMLElement;
    if (k.ad === 'sandik') { await cikar(k); return; }
    if (k.ad === 'lokum') { await lokum(k, true); mesgul = false; s.soru = 'mi-2'; s.cagir(); return; }
    yanlis++; efekt('hisir'); void s.biter(ic.animate([{ transform: 'none' }, { transform: 'scale(1.1,0)' }], { duration: 260, fill: 'forwards' })); const b = kutulu(k.ad.slice(0, -1), k.x, k.y - 60, 200, k.y + 1); efekt('hop'); void eve(420); void s.biter(b.animate([{ transform: 'translateY(60px) scale(.3)' }, { transform: 'translateY(-170px) rotate(200deg)' }, { transform: 'translateY(0) rotate(360deg)' }], { duration: 520 })); s.sonra(420, () => efekt('gul1')); await Promise.race([s.anlat('mi-bos'), s.bekle(1300)]); mesgul = false; s.soru = 'mi-2'; s.cagir(); ipucu();
  }
  async function kumlar(): Promise<void> { asama = 1; efekt('ruzgar'); await Promise.all(esya.filter((e) => !e.alindi).map((e, i) => (e.golge.remove(), s.biter(e.el.animate([{ transform: 'none' }, { transform: `translate(${1500 + i * 40}px,-60px) rotate(500deg)` }], { duration: 560, delay: i * 50, easing: 'ease-in', fill: 'forwards' })).then(() => e.el.remove())))); kum.forEach((k, i) => { k.el.style.visibility = 'visible'; belir(k.el, 320, i * 90); s.sonra(i * 90, () => efekt('hisir', 1.3)); }); await s.bekle(500); mesgul = false; s.cagir(); await s.anlat('mi-2', true); }
  async function lokum(k: (typeof kum)[number], sozlu: boolean): Promise<void> {
    void s.biter((k.el.firstElementChild as HTMLElement).animate([{ transform: 'none' }, { transform: 'scale(1.15,0)' }], { duration: 220, fill: 'forwards' })); const t = kutulu('lokum-kova', k.x, k.y - 150, 330, k.y + 2), tepe = s.resim('kum', t), [kw, kh] = s.olcu('kum'), ks = 430 / kw; Object.assign(tepe.style, { position: 'absolute', maxWidth: 'none', width: 430 + 'px', height: kh * ks + 'px', left: '-215px', top: '85px' }); efekt('boing', .9); efekt('gul2', 1.1); const z = sozlu ? s.anlat('mi-lokum') : null; await s.biter(t.animate([{ transform: 'translateY(120px) scale(.4)' }, { transform: 'translateY(-110px) scale(1.08)' }, { transform: 'none' }], { duration: 420 })); if (sozlu) { mx = k.x; my = k.y - 305 - MH / 2; ciz(); efekt('lap', 1.4); } s.sonra(150, () => efekt('gul2'));
    for (let i = 0; i < (sozlu ? 3 : 2); i++) { const a = i % 2 ? -1 : 1; if (sozlu) salla(mik.firstElementChild as HTMLElement, 14, 300); await s.biter(t.animate([{ transform: 'none' }, { transform: `translateX(${60 * a}px) rotate(${-5 * a}deg)` }, { transform: 'none' }], { duration: 300 })); } if (!sozlu) return; await Promise.race([z, s.bekle(900)]); efekt('pof'); void eve(300); await s.biter(t.animate([{ transform: 'none' }, { transform: 'translate(-120px,0)' }, { transform: 'translate(1700px,-40px)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' })); t.remove();
  }
  async function cikar(k: (typeof kum)[number]): Promise<void> {
    s.bitti = true; void s.biter((k.el.firstElementChild as HTMLElement).animate([{ transform: 'none' }, { transform: 'scale(1.2,0)' }], { duration: 300, fill: 'forwards' })); const c = kutulu('sandik', k.x, k.y - 150, 400, k.y + 2); belir(golgeKoy(s, k.x + 10, k.y + 14, 560, k.y + 1), 500); efekt('gum', .8); const z = s.anlat('mi-sandik'); mx = k.x; my = k.y - 340 - MH / 2 + 24; ciz(); await s.biter(c.animate([{ transform: 'translateY(260px) scale(.5)' }, { transform: 'translateY(-70px) scale(1.06)' }, { transform: 'none' }], { duration: 520 })); await z;
    const a = esya.find((e) => e.ad === 'anahtar')!; a.el.style.zIndex = '1980'; a.golge.style.visibility = 'hidden'; void eve(400); await tasi(a.el, k.x - 20, k.y - 120, 460, 260, 180); efekt('tik'); salla(c, 6, 260); await s.bekle(260); a.el.style.visibility = c.style.visibility = 'hidden'; efekt('yasasin'); efekt('kapi', 1.3); const b = s.anlat('mi-bitti'), acik = kutulu('sandik-acik', k.x - 19, k.y - 205, 510, k.y + 2), se = kutulu('emre-sevinc', EMRE[0] - 58, EMRE[1] - 325, 613, 300); emre.style.visibility = ip.style.visibility = mik.style.visibility = 'hidden';
    void s.biter(acik.animate([{ transform: 'scale(.9,.8)' }, { transform: 'scale(1.08,1.1)' }, { transform: 'none' }], { duration: 320 })); void s.biter(se.animate([{ transform: 'translateY(40px)' }, { transform: 'translateY(-130px)' }, { transform: 'translateY(40px)' }, { transform: 'translateY(-100px)' }, { transform: 'none' }], { duration: 900 })); const t = kum.find((q) => q.ad === 'lokum')!; if (!t.acik) { t.acik = true; await lokum(t, false); } else await s.bekle(700); s.tikSahne(k.x + 330, k.y - 430, 160); s.tamamla(); await b;
  }
  function ipucu(): void { if (yanlis < 2) return; const h = asama ? kum.find((k) => k.ad === 'sandik')! : esya.find((e) => e.demir && !e.alindi)!; const r = h.el.firstElementChild as HTMLElement; r.classList.remove('yerde'); r.classList.add('ipucu'); s.sonra(2100, () => { r.classList.remove('ipucu'); if (!asama) r.classList.add('yerde'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(mx, my), s.ekranda(h.x, h.y - 60)); }
  const { el } = s, yerde = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const [x, y] = yerde(e);
    if (Math.hypot(x - mx, y - my) < 230) { if (!parmakYakala(e)) return; isaretci = e.pointerId; dx = mx - x; dy = my - y; el.querySelector('.el')?.remove(); mik.classList.remove('sira'); efekt('al'); return; }
    if (Math.abs(x - EMRE[0]) < 200 && y > 680) { efekt('hop'); salla(emre, 4); } else { efekt('al'); const q = esya.find((k) => Math.hypot(k.x - x, k.y - y) < 130); if (q && !asama) titret(q.el); } s.cagir();
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci) return; const [x, y] = yerde(e); mx = Math.max(760, Math.min(2400, x + dx)); my = Math.max(430, Math.min(1400, y + dy)); ciz(); bak(); });
  const son = (e: PointerEvent): void => { if (e.pointerId !== isaretci) return; isaretci = -1; s.sonIs = performance.now(); efekt('birak'); void birakildi(); }; birakmayiDinle(el, son);
  s.cagir = () => { if (!mesgul && isaretci === -1) s.sirayla([mik, ...(asama ? kum.filter((k) => !k.acik).map((k) => k.el) : [])]); };
  return async () => { efekt('bahce'); esya.forEach((e, i) => { belir(e.el, 260, i * 60); belir(e.golge, 260, i * 60); }); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('mi-basla'); if (!toplanan && !mesgul && isaretci === -1) await s.anlat('mi-1', true); else if (!asama) s.soru = 'mi-1'; };
}
export const miknatis: Tanim = { ad: 'Mıknatıslı Olta', klasor: 'miknatis', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .85, kur };
