import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Sayfa, type Tanim } from './sahne';

/**
 * Küçücük Kim Var? (3 yaş, Minik Ustalar): bahçede ufacık bir şeyler kıpırdıyor ama ne olduğu seçilmiyor.
 * Çocuk büyüteci üstlerine götürür: camın içinde her şey kocaman olur, bisküvi taşıyan karınca, patenli salyangoz, cevizde uyuyan uğur böceği çıkar.
 * Büyüteç Mila'nın yüzüne gelirse Mila'nın gözü kocaman olur.
 */
const YER = 1200, KAT = 2.2, R = 284, KENAR: [number, number] = [364.5, 369], YAKIN = 560, YAKIN_ALT = 1345;
type Ad = 'karinca' | 'salyangoz' | 'bocek';
interface Minik { ad: Ad; dis: Esya; ic: Esya; dost: Esya; icDost: Esya; golge: HTMLElement; x: number; y: number; yon: number; ev: [number, number]; bulundu: boolean; bak: number; dur: number }
function kur(s: Sayfa): () => Promise<void> {
  const { yeni, ardindan } = sozSirasi(s), cam = new Esya(s, 'cam', 1, 2000, [KENAR[0] / s.olcu('cam')[0], KENAR[1] / s.olcu('cam')[1]]), mila = new TuvalKisi(s, { bakar: 'mila-bakar', sasar: 'mila-sasar' }, 'bakar');
  // Camın içi: aynı sahne, KAT kadar büyük. Yuvarlak kabın dışı görünmez.
  const goz = document.createElement('div'), ic = document.createElement('div'); Object.assign(goz.style, { position: 'absolute', left: '0', top: '0', width: 2 * R + 'px', height: 2 * R + 'px', borderRadius: '50%', overflow: 'hidden', zIndex: '1990' }); Object.assign(ic.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', transformOrigin: '0 0' }); goz.append(ic); s.sahne.append(goz);
  const icFon = s.resim('fon', ic), icYakin = s.resim('yakin', ic); for (const r of [icFon, icYakin]) r.style.position = 'absolute';
  const milaX = 870, icMila = { bakar: new Esya(s, 'mila-bakar', 1, 5, [.5, 1], ic), sasar: new Esya(s, 'mila-sasar', 1, 5, [.5, 1], ic) }; icMila.sasar.goster(false); golgeKoy(s, milaX + 25, 1282, 340, 90, .18);
  // Gökyüzü: güneş ve usul usul gezen bulutlar. Camın içinde de aynıları durur.
  const gok = ([['gunes', 1960, 490, 1, 0], ['bulut-1', 700, 470, 1, 46], ['bulut-2', 1440, 330, 1, -60], ['bulut-1', 2130, 655, .62, -34]] as [string, number, number, number, number][]).map(([ad, x, y, o, gez]) => ({ l: [new Esya(s, ad, o, 2), new Esya(s, ad, o, 2, [.5, .5], ic)], x, y, gez }));
  function gokKoy(an: number): void { for (const g of gok) for (const e of g.l) e.koy(g.x + g.gez * Math.sin(an / 5200), boyda(g.y), g.gez ? 0 : 5 * Math.sin(an / 1900)); }
  const minik = (ad: Ad, ev: [number, number], dost: [number, number], disBoy: number, icBoy: number, olc: number): Minik => { const h = s.olcu(ad)[1], w = s.olcu(ad + '-mutlu')[0] * olc; return { ad, dis: new Esya(s, ad, disBoy / h, 900, [.5, 1]), ic: new Esya(s, ad, icBoy / KAT / h, 20, [.5, 1], ic), dost: new Esya(s, ad + '-mutlu', olc, 1200, [.5, 1]).goster(false), icDost: new Esya(s, ad + '-mutlu', olc, 30, [.5, 1], ic).goster(false), golge: golgeKoy(s, dost[0], dost[1] - 4, w * .95, 95, .18), x: ev[0], y: ev[1], yon: 1, ev: dost, bulundu: false, bak: 0, dur: 0 }; };
  const l = [minik('karinca', [390, 790], [415, 1432], 84, 400, 1), minik('salyangoz', [1360, 1216], [1590, 1432], 74, 350, 1.05), minik('bocek', [2120, 1222], [1960, 1432], 62, 330, 1)];
  let mesgul = true, cx = 1360, cy = 560, hx = cx, hy = cy, tut = false, tx = 0, ty = 0, once = 0, gulKez = 0, ustte = false, sayi = 0, kat = 1;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'buyutec', mesgul: mesgul ? '1' : '0', bulunan: l.filter((m) => m.bulundu).map((m) => m.ad).join(','), cam: `${Math.round(cx)},${Math.round(cy)}`, minik: l.map((m) => `${Math.round(m.x)},${Math.round(boyda(m.y))}`).join(';') }); };
  /** Uzun ekranda fon boyuna uzar: taşın tepesi gibi yerler onunla kayar. */
  const boyda = (y: number): number => YER + (y - YER) * kat;
  function camiKoy(): void { cam.koy(cx, cy); goz.style.transform = `translate(${cx - R}px,${cy - R}px)`; ic.style.transform = `translate(${R - cx * KAT}px,${R - cy * KAT}px) scale(${KAT})`; }
  s.yerlesince = () => { const f = (s.sahne.firstElementChild as HTMLElement).style, [x, y, w, h] = [f.left, f.top, f.width, f.height].map(parseFloat); kat = h / 1530; Object.assign(icFon.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); Object.assign(icYakin.style, { left: x + 'px', top: y + YAKIN * kat + 'px', width: w + 'px', height: (YAKIN_ALT - YAKIN) * kat + 'px' }); gokKoy(0); l.forEach(cizMinik); };
  function cizMinik(m: Minik): void { const y = boyda(m.y), z = m.dis.aci; m.dis.koy(m.x, y, z).bas(m.yon * Math.abs(m.dis.ex), m.dis.ey); m.ic.koy(m.x, y, z).bas(m.yon * Math.abs(m.dis.ex), m.dis.ey); }
  const dostKoy = (m: Minik, x: number, y: number, ex = 1, ey = 1, aci = 0): void => { m.dost.koy(x, y, aci).bas(ex, ey); m.icDost.koy(x, y, aci).bas(ex, ey); };
  const milaPoz = (p: 'bakar' | 'sasar'): void => { mila.poz(p); icMila.bakar.goster(p === 'bakar'); icMila.sasar.goster(p === 'sasar'); };
  const milaBas = (e: number, b: number, y = 0): void => { mila.bas(e, b, 0, y); for (const q of [icMila.bakar, icMila.sasar]) q.koy(milaX, 1290 + y).bas(1 + e, 1 + b); };
  const kaydir = (x: number, y: number, ms: number): Promise<void> => { const x0 = cx, y0 = cy; return kareler(s, ms, (t) => { const u = yumusak(t); hx = cx = x0 + (x - x0) * u; hy = cy = y0 + (y - y0) * u; camiKoy(); }); };

  /** Her karede: cam parmağa yumuşakça gelir, minikler kendi işini yapar, camın altında kalan bulunur. */
  function adim(an: number): void {
    if (!s.yasiyor) return; requestAnimationFrame(adim); const dt = Math.min(50, an - once); once = an; gokKoy(an); if (!s.basladi || s.bitti) return;
    if (!mesgul && (Math.abs(hx - cx) > .5 || Math.abs(hy - cy) > .5)) { const u = 1 - Math.exp(-dt / 55); cx += (hx - cx) * u; cy += (hy - cy) * u; camiKoy(); }
    for (const m of l) {
      if (m.bulundu) continue; const uzak = Math.hypot(cx - m.x, cy - boyda(m.y) + (m.ad === 'karinca' ? 70 : 60)), yakin = uzak < 190;
      m.dur += (yakin ? 1 : 0 - m.dur) * Math.min(1, dt / 120); m.dur = sinirla(m.dur, 0, 1);
      if (m.ad === 'karinca') { m.x += m.yon * dt * .055 * (1 - m.dur); if (m.x > 460) m.yon = -1; if (m.x < 315) m.yon = 1; m.dis.aci = 7 * Math.sin(an / 95); }
      else if (m.ad === 'salyangoz') { m.x += m.yon * dt * .2 * (1 - m.dur); if (m.x > 1600) m.yon = -1; if (m.x < 1120) m.yon = 1; m.dis.aci = -6 * m.yon * (1 - m.dur); }
      else { const u = Math.sin(an / 420); m.dis.ex = 1 + .03 * u; m.dis.ey = 1 - .04 * u; }
      cizMinik(m); if (mesgul) continue; m.bak = uzak < 150 ? m.bak + dt : 0; if (m.bak > 480) { void bulundu(m); break; }
    }
    // Mila'ya bakan cam: göz kocaman olur.
    const u = !mesgul && Math.hypot(cx - milaX - 15, cy - 960) < 170; if (u && !ustte && gulKez < 3) { gulKez++; milaPoz('sasar'); efekt('boing', 1.2, .7); s.sonra(200, () => efekt('gul1', 1.15)); void kareler(s, 700, (t) => milaBas(.05 * yay(t), -.07 * yay(t))).then(() => milaBas(0, 0)); s.sonra(1300, () => { if (!mesgul) milaPoz('bakar'); }); } ustte = u; if (!mesgul || tut) yaz();
  }
  async function bulundu(m: Minik): Promise<void> {
    mesgul = true; m.bulundu = true; tut = false; sayi++; yaz(); s.sirayla([]); efekt('inciler', 1, .8); await kaydir(m.x, boyda(m.y) - 78, 260);
    if (m.ad === 'karinca') void yeni('bt-minik'); else if (m.ad === 'salyangoz') void yeni('mk-salyangoz'); else efekt('horul', 1.5, .7);
    // Camın içinde: karınca bisküviyi tartar, salyangoz fren yapar, böcek horlar.
    await kareler(s, m.ad === 'bocek' ? 1150 : 850, (t) => { const q = m.ad === 'karinca' ? Math.sin(t * Math.PI * 6) * 8 : m.ad === 'salyangoz' ? 9 * yay(t, 2.5, 3) : 0, e = m.ad === 'bocek' ? .06 * Math.sin(t * Math.PI * 4) : 0; m.dis.aci = q; m.dis.ex = 1 + e; m.dis.ey = 1 - e; cizMinik(m); });
    const x0 = m.x, y0 = boyda(m.y), [x1, y1] = m.ev; m.dis.goster(false); m.ic.goster(false); m.dost.goster(); m.icDost.goster(); milaPoz('sasar'); efekt('firla', 1.2); void kaydir(sinirla(x0, 640, 2050) + (m.ad === 'karinca' ? 260 : 0), 520, 420);
    // Camdan dışarı fırlar, gerçekten büyür.
    await kareler(s, 560, (t) => { const k = .2 + .8 * yumusak(t); dostKoy(m, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 380 * 4 * t * (1 - t) * .8, k, k, -360 * (1 - t) * (m.ad === 'bocek' ? 0 : 1) * Math.sign(x1 - x0 || 1)); });
    efekt('boing', 1.1); m.golge.style.opacity = ''; s.sars([[0, 7], [0, -4]], 170); void kareler(s, 420, (t) => milaBas(.05 * yay(t), .06 * yay(t), -60 * Math.sin(t * Math.PI))).then(() => milaBas(0, 0)); await kareler(s, 420, (t) => dostKoy(m, x1, y1, 1 + .16 * yay(t), 1 - .22 * yay(t)));
    if (m.ad === 'karinca') { void yeni('bt-kocaman'); for (let i = 0; i < 2; i++) { efekt('hop', 1.3 + i * .15, .7); await kareler(s, 330, (t) => dostKoy(m, x1, y1 - 110 * Math.sin(t * Math.PI), 1, 1, 8 * Math.sin(t * Math.PI * 2))); } }
    else if (m.ad === 'salyangoz') { efekt('kayma', 1.2); await kareler(s, 1000, (t) => dostKoy(m, x1 + 330 * Math.sin(t * Math.PI * 2), y1, Math.cos(t * Math.PI * 2) < 0 ? -1 : 1, 1, -5 * Math.sin(t * Math.PI))); }
    else { efekt('hoh', 1.3, .8); void ardindan('mk-ugur'); await kareler(s, 1100, (t) => dostKoy(m, x1, y1, 1 - .05 * Math.sin(t * Math.PI), 1 + .12 * Math.sin(t * Math.PI))); }
    dostKoy(m, x1, y1); if (sayi === 3) { await final(); return; } await s.bekle(150); milaPoz('bakar'); mesgul = false; yaz(); s.cagir();
  }
  /** Şimdi sıra miniklerde: camdan Mila'ya bakarlar. */
  async function final(): Promise<void> {
    milaPoz('bakar'); efekt('ip', 1, .5); await kaydir(milaX + 15, 960, 900); milaPoz('sasar'); efekt('boing', .7); void yeni('bt-kocaman');
    await kareler(s, 900, (t) => { for (const m of l) dostKoy(m, m.ev[0] + 90 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) * (1 - t * t), m.ev[1] - 150 * Math.abs(Math.sin(Math.min(1, t * 2) * Math.PI)), 1, 1, 6 * Math.sin(t * Math.PI * 8) * (1 - t)); milaBas(.04 * Math.sin(t * Math.PI), .05 * Math.sin(t * Math.PI)); }); milaBas(0, 0);
    efekt('gul2'); efekt('gul1', 1.3, .7); efekt('yasasin', 1, .8); await kareler(s, 1700, (t) => { l.forEach((m, i) => { const u = Math.abs(Math.sin(t * Math.PI * 4 + i * .9)) * Math.min(1, (1 - t) * 6); dostKoy(m, ...m.ev, 1, 1 + .04 * u, 0); m.dost.koy(m.ev[0], m.ev[1] - 70 * u); m.icDost.koy(m.ev[0], m.ev[1] - 70 * u); }); milaBas(0, .02 * Math.sin(t * Math.PI * 8)); }); milaBas(0, 0); s.tamamla(); mesgul = false; yaz();
  }
  parmak(s, {
    bas(x, y) {
      if (s.bitti) { const m = l.find((q) => q.dost.ustunde(x, y, 20)); if (m) { efekt('hop', 1.3); void kareler(s, 420, (t) => dostKoy(m, m.ev[0], m.ev[1] - 120 * Math.sin(t * Math.PI))); } return false; }
      if (mesgul) return false; const d = Math.hypot(x - cx, y - cy), sap = x > cx + 150 && x < cx + 640 && Math.abs(y - cy - 230 - (x - cx - 280) * .55) < 130; tut = true; efekt('al', 1.1, .7);
      if (d < 340 || sap) { tx = x - cx; ty = y - cy; } else { tx = 0; ty = 0; hx = sinirla(x, s.gor.x0 + 60, s.gor.x1 - 60); hy = sinirla(y, s.gor.y0 + 60, s.gor.y1 - 60); } return true;
    },
    sur(x, y) { if (!tut || mesgul) return; hx = sinirla(x - tx, s.gor.x0 + 60, s.gor.x1 - 60); hy = sinirla(y - ty, s.gor.y0 + 60, s.gor.y1 - 60); },
    kalk() { tut = false; if (!mesgul) s.cagir(); },
  });
  s.cagir = () => { if (mesgul || s.bitti || tut) return; s.sirayla([cam.el]); };
  s.elYolu = () => { if (mesgul || s.bitti || tut) return null; const m = l.filter((q) => !q.bulundu).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0]; return m ? [[cx, cy], [m.x, boyda(m.y) - 70]] : null; };
  // Minikler ses çıkarır: nerede kıpırtı varsa kulak oraya gider.
  let sira = 0; s.her(1450, () => { if (mesgul || s.bitti) return; const q = l.filter((m) => !m.bulundu), m = q[sira++ % q.length]; if (!m) return; if (m.ad === 'karinca') efekt('tik', 1.6, .5); else if (m.ad === 'salyangoz') efekt('kayma', 1.8, .3); else efekt('horul', 1.9, .35); });
  for (const m of l) { m.golge.style.opacity = '.0015'; dostKoy(m, ...m.ev); cizMinik(m); } mila.poz('bakar'); mila.koy(milaX, 1290, 800); milaBas(0, 0); camiKoy(); yaz(); once = performance.now(); requestAnimationFrame(adim);
  return async () => {
    // Dert: çimende ufacık bir şeyler kıpırdar, Mila eğilir, göremez; büyüteç gökten iner.
    cy = hy = -400; camiKoy(); await s.bekle(200); void yeni('pt-bak'); efekt('tik', 1.6, .6); await kareler(s, 900, (t) => milaBas(.02 * Math.sin(t * Math.PI * 2), -.05 * Math.sin(t * Math.PI))); milaBas(0, 0); efekt('ip', 1.1, .6); const x = cx; await kaydir(x, 600, 620); efekt('boing', 1.3, .6); await kareler(s, 420, (t) => { cy = hy = 600 + 40 * yay(t); camiKoy(); }); mesgul = false; yaz(); s.cagir();
  };
}
export const buyutec: Tanim = { ad: 'Küçücük Kim Var?', klasor: 'buyutec', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2300, YER], bitisUst: true, kur };
