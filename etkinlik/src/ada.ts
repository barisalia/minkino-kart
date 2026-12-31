import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, salla, dokun, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Korsan Haritası: haritadaki çarpı hangi kum yığınıysa orası kazılır. İkinci haritadan sonra harita ters ve yan gelir;
 * çocuk onu aklında çevirir. Yanlış yerden yengeç, ahtapotlu çizme, kılçık çıkar.
 */
const AX = 1190, AY = 350, AW = 1150, AH = 900; // adanın haritadaki karşılığı
/** ad, yeri (u, v), boyu, gölgesinin eni */
const YER: [string, number, number, number, number][] = [['palmiye', .1, .3, 300, 130], ['kulube', .52, .24, 260, 240], ['kaktus', .93, .3, 240, 110], ['sandal', .12, 1, 200, 300], ['kuyu', .54, .78, 265, 200], ['kaya', .92, .98, 190, 250]];
const TUMSEK: Nokta[] = [[.31, .33], [.73, .33], [.12, .64], [.34, .62], [.34, 1], [.73, .98], [.92, .62]];
const TUR: { yer: number; don: number }[] = [{ yer: 1, don: 0 }, { yer: 4, don: 180 }, { yer: 2, don: 90 }, { yer: 5, don: -90 }];
const SUPRIZ = ['yengec', 'cizme', 'kilcik'] as const, EVX = 900, EVY = 1335;

function kur(s: Sayfa): () => Promise<void> {
  const sahnede = ([u, v]: Nokta): Nokta => [AX + u * AW, AY + v * AH];
  for (const [ad, u, v, h, g] of YER) { const [w0, h0] = s.olcu(ad), o = h / h0, [x, y] = sahnede([u, v]), [dx, dy] = ad === 'palmiye' ? [-w0 * o * .07, -8] : ad === 'sandal' ? [-20, -26] : [0, -10]; golgeKoy(s, x + dx, y + dy, g, y - 6); s.koy(ad, x - w0 * o / 2, y - h, o, y); }
  const { olcu } = s, TO = .3, [tw, th] = olcu.call(s, 'tumsek'), [cw, ch] = olcu.call(s, 'cukur');
  const tumsek = TUMSEK.map((t) => { const [x, y] = sahnede(t), r = s.koy('tumsek', x - tw * TO / 2, y - th * TO, TO, y - 4); r.style.transformOrigin = '50% 100%'; return r; });
  const cukur = TUMSEK.map((t) => { const [x, y] = sahnede(t), r = s.koy('cukur', x - cw * .36 / 2, y - ch * .36 + 14, .36, y - 5); r.style.visibility = 'hidden'; return r; });
  // harita: aynı çizimlerin küçüğü
  const MW = 750, MH = 469, MX = 370, MY = 340, harita = document.createElement('div'); Object.assign(harita.style, { left: MX + 'px', top: MY + 'px', width: MW + 'px', height: MH + 'px', zIndex: '3000' }); s.sahne.append(harita);
  const ic = document.createElement('div'); Object.assign(ic.style, { position: 'absolute', inset: '0' }); harita.append(ic); const tam = (r: HTMLElement, x: number, y: number, w: number, h: number): void => { Object.assign(r.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); };
  tam(s.resim('harita', ic), 0, 0, MW, MH); const IW = 440, IH = IW * AH / AW, haritada = ([u, v]: Nokta): Nokta => [(MW - IW) / 2 + u * IW, (MH - IH) / 2 + 14 + v * IH];
  for (const [ad, u, v, h] of YER) { const [w0, h0] = s.olcu(ad), k = h * .46, w = w0 * k / h0, [x, y] = haritada([u, v]); tam(s.resim(ad, ic), x - w / 2, y - k, w, k); }
  const carpi = s.resim('x', ic); const X = 64;
  const O = .42, emre = new Kisi(s, 'emre', ['dur', 'kosar', 'kazar', 'sasar', 'tacli'], { dur: O, kosar: O, kazar: O, sasar: O, tacli: O }); emre.poz('dur'); emre.koy(EVX, EVY, EVY); emre.golgeli(170, 0, 8);
  const esya = s.resim('sandik', s.sahne); esya.style.visibility = 'hidden'; for (const a of SUPRIZ) s.resim(a);
  let n = 0, mesgul = true, yanlis = 0, aci = 0;
  const cevir = async (d: number, ms: number): Promise<void> => { const b = aci; aci = d; ic.style.transform = `rotate(${d}deg) scale(${d % 180 ? .92 : 1})`; efekt('sayfa'); await s.biter(ic.animate([{ transform: `rotate(${b}deg) scale(.96)` }, { transform: `rotate(${(b + d) / 2}deg) scale(1.06)` }, { transform: ic.style.transform }], { duration: ms, easing: 'ease-in-out' })); };
  const haritaKur = async (): Promise<void> => { const [x, y] = haritada(TUMSEK[TUR[n].yer]); carpi.style.visibility = 'hidden'; if (TUR[n].don !== aci) await cevir(TUR[n].don, 700); tam(carpi, x - X / 2, y - X * .8, X, X); carpi.style.visibility = 'visible'; belir(carpi, 340); efekt('tik', .8); };
  const kos = async (x: number, y: number): Promise<void> => { const r = emre.poz('kosar'); r.style.scale = x < emre.x ? '-1 1' : '1 1'; const ses = s.her(150, () => { efekt('lap', 1.4); emre.sira(Number.parseFloat(getComputedStyle(emre.el).top)); }), h = emre.el.animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 240, iterations: Infinity }); const u = Math.hypot(x - emre.x, y - emre.y); emre.sira(Math.max(y, emre.y)); await emre.git([x, y], Math.max(180, Math.min(850, u * .85))); emre.sira(y + 2); h.cancel(); clearInterval(ses); };
  const cikar = async (ad: string, x: number, y: number, h: number): Promise<void> => { const [w0, h0] = s.olcu(ad), w = w0 * h / h0; esya.getAnimations().forEach((q) => q.cancel()); esya.src = `../assets/etkinlik/ada/${ad}.webp`; Object.assign(esya.style, { left: x - w / 2 + 'px', top: y - h - 10 + 'px', width: w + 'px', height: h + 'px', zIndex: String(Math.round(y + 3)), visibility: 'visible' }); await esya.decode().catch(() => {}); efekt('pof'); await s.biter(esya.animate([{ transform: `translateY(${h * .5}px) scale(.15)` }, { transform: 'translateY(-70px) scale(1.12)', offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })); };
  async function kaz(i: number): Promise<void> {
    mesgul = true; const [x, y] = sahnede(TUMSEK[i]), sag = x < AX + 150 ? -1 : 1; s.el.querySelector('.el')?.remove(); tumsek[i].animate([{ scale: '1' }, { scale: '1.25' }, { scale: '1' }], { duration: 240 }); efekt('al');
    await kos(x - 150 * sag, y + 22); const r = emre.poz('kazar'); r.style.scale = sag < 0 ? '-1 1' : '1 1';
    for (let k = 0; k < 2; k++) { efekt('hisir', .85 + k * .12); void s.biter(r.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-5deg)' }, { transform: 'translateY(8px) rotate(4deg)' }, { transform: 'none' }], { duration: 300 })); salla(tumsek[i], 5, 260); await s.bekle(300); if (k === 0) tumsek[i].style.scale = '1 .6'; }
    tumsek[i].style.visibility = 'hidden'; cukur[i].style.visibility = 'visible';
    if (i === TUR[n].yer) {
      yanlis = 0; await cikar('sandik', x, y, 230); emre.poz(n === TUR.length - 1 ? 'tacli' : 'dur'); const soz = s.anlat('ad-oldu' + (n + 1)); s.tikSahne(x + 130, y - 190, 130); efekt('yasasin', 1.1); void emre.zipla(70); await s.bekle(650);
      // sandık Emre'nin evine uçar ve orada birikir
      const hx = 470 + n * 150 - x, hy = EVY - 12 + (n % 2) * 40 - y; n++; const kalan = esya.cloneNode() as HTMLImageElement; s.sahne.append(kalan); esya.style.visibility = 'hidden'; kalan.style.zIndex = '2900'; const ucus = firlat(s, kalan, hx, hy, 620, 160, 0, .62).then(() => { efekt('gum', 1.4); kalan.style.zIndex = String(1380 + n); golgeKoy(s, x + hx, y + hy - 72, 160, 1379); });
      if (n === TUR.length) { s.bitti = true; await Promise.all([soz, ucus]); const son = s.anlat('ad-bitti'); await kos(EVX, EVY); emre.poz('tacli'); await emre.zipla(80, 'tacli'); s.tamamla(); await son; return; }
      await Promise.all([ucus, kos(EVX, EVY)]); emre.poz('dur'); cukur[i].style.visibility = 'hidden'; Object.assign(tumsek[i].style, { visibility: 'visible', scale: '1' }); belir(tumsek[i]); await soz; s.sahne.querySelectorAll('img[src$="/tik.webp"]').forEach((q) => q.remove()); await haritaKur(); mesgul = false; s.cagir(); await s.anlat('ad-' + (n + 1), true); return;
    }
    const a = SUPRIZ[yanlis % 3]; yanlis++; void cikar(a, x, y, a === 'kilcik' ? 105 : 200); await s.bekle(160); const q = emre.poz('sasar'); q.style.scale = sag < 0 ? '-1 1' : '1 1'; efekt(a === 'yengec' ? 'fare' : a === 'cizme' ? 'su' : 'gegir', 1.2); const soz = s.anlat('ad-' + a); void emre.git([emre.x - 90 * sag, emre.y], 420, emre.y - 120); s.sonra(520, () => efekt('gul1'));
    await s.bekle(480); void s.biter(esya.animate(a === 'yengec' ? [{ translate: '0 0' }, { translate: `${-60 * sag}px -14px` }, { translate: `${-30 * sag}px 0` }, { translate: `${-80 * sag}px -14px` }, { translate: '0 0' }] : [{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], { duration: 800 }));
    await Promise.all([soz, s.bekle(1000)]); await s.biter(esya.animate([{ transform: 'none' }, { transform: 'translateY(60px) scale(.1)' }], { duration: 220 })); esya.style.visibility = 'hidden'; cukur[i].style.visibility = 'hidden'; Object.assign(tumsek[i].style, { visibility: 'visible', scale: '1' }); belir(tumsek[i]); efekt('hisir');
    await kos(EVX, EVY); emre.poz('dur'); if (yanlis === 2 && aci) await cevir(0, 800); mesgul = false; await s.anlat('ad-' + (n + 1), true); if (yanlis < 2 || mesgul) return; // ikinci yanlışta harita düzelir
    const d = tumsek[TUR[n].yer]; salla(carpi, 12, 700); d.classList.add('ipucu'); s.sonra(2050, () => d.classList.remove('ipucu'));
    if (yanlis >= 3) { const [hx, hy] = haritada(TUMSEK[TUR[n].yer]), [gx, gy] = sahnede(TUMSEK[TUR[n].yer]); void s.elGoster(s.ekranda(MX + (aci ? MW / 2 : hx), MY + (aci ? MH / 2 : hy)), s.ekranda(gx, gy - 30)); }
  }
  dokun(s, (x, y) => {
    if (mesgul) return; let en = -1, az = 125; TUMSEK.forEach((t, i) => { const [a, b] = sahnede(t), u = Math.hypot(x - a, y - b + 35); if (u < az) { az = u; en = i; } });
    if (en >= 0) void kaz(en); else if (Math.abs(x - emre.x) < 140 && y < emre.y && y > emre.y - 310) { efekt('gul1'); void emre.zipla(60); } else if (x < MX + MW && y < MY + MH) { salla(harita, 3); efekt('sayfa', 1.3); salla(carpi, 14, 600); } else { efekt('hisir', 1.3); s.cagir(); }
  });
  s.cagir = () => { if (!mesgul) { s.sirayla(tumsek); salla(carpi, 10, 500); } };
  const hazirla = haritaKur(); void hazirla;
  return async () => { tumsek.forEach((t, i) => belir(t, 260, i * 60)); void s.biter(harita.animate([{ transform: 'translateX(-900px) rotate(-20deg)' }, { transform: 'translateX(20px) rotate(2deg)', offset: .8 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' })); efekt('sayfa'); mesgul = false; s.sonra(560, () => s.cagir()); await s.anlat('ad-basla'); if (n === 0 && !mesgul) await s.anlat('ad-1', true); else if (n === 0) s.soru = 'ad-1'; };
}
export const ada: Tanim = { ad: 'Korsan Haritası', klasor: 'ada', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .82, kur };
