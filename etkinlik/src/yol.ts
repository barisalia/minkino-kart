import { efekt } from './ses';
import { dokun, golgeKoy, Kisi, kutu, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Işık Sende: çocuk trafik ışığını yönetir. Arabalar dursun yaya geçsin, sonra arabalar yürüsün;
 * siren sesi gelince önce ambulans geçer. Kimse çarpmaz: erken basınca lastik öter, nine bastonunu sallar.
 */
type Arac = { ad: string; r: HTMLImageElement; golge: HTMLImageElement; w: number; x: number; v: number; dur: boolean };
const YOLY = 905, CIZGI = 905, GECIT: [number, number] = [930, 1800], BAS: Nokta = [1360, 1330], SON: Nokta[] = [[1120, 462], [1345, 470], [1540, 462]];
// Bu sınırı geçen araç artık frenlemez. Yaya geçişi ve siren de aynı sınırı kullanır.
const DURMA_SINIRI = CIZGI + 6;
const YAYA: { ad: string; dur: string; o: number; golge: number; ms: number }[] = [{ ad: 'ordek', dur: 'ordek', o: 1, golge: 480, ms: 2100 }, { ad: 'nine', dur: 'nine', o: 1, golge: 200, ms: 3600 }, { ad: 'cocuk', dur: 'cocuk-dur', o: 1, golge: 330, ms: 1900 }];
const ARAC = ['araba', 'otobus', 'taksi', 'araba', 'taksi', 'otobus'];

function kur(s: Sayfa): () => Promise<void> {
  const [kw, kh] = s.olcu('k-yesil'), KO = .62, KX = 1965, KY = 1540, isik = document.createElement('div'); Object.assign(isik.style, { left: KX - kw * KO / 2 + 'px', top: KY - kh * KO + 'px', width: kw * KO + 'px', height: kh * KO + 'px', zIndex: '2000', transformOrigin: '50% 100%' }); s.sahne.append(isik);
  const [yw, yh] = s.olcu('y-yesil'), yayaIsik = document.createElement('div'), YO = .42; Object.assign(yayaIsik.style, { left: 1740 - yw * YO / 2 + 'px', top: 505 - yh * YO + 'px', width: yw * YO + 'px', height: yh * YO + 'px', zIndex: '480' }); s.sahne.append(yayaIsik);
  const lamba = {} as Record<string, HTMLImageElement>; for (const a of ['k-kirmizi', 'k-sari', 'k-yesil', 'y-kirmizi', 'y-yesil']) { const r = s.resim(a, a[0] === 'k' ? isik : yayaIsik); Object.assign(r.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0' }); lamba[a] = r; }
  const yak = (k: 'kirmizi' | 'sari' | 'yesil', y: 'kirmizi' | 'yesil'): void => { for (const a in lamba) lamba[a].style.opacity = a === 'k-' + k || a === 'y-' + y ? '1' : '0'; }; yak('yesil', 'kirmizi');
  let renk: 'yesil' | 'sari' | 'kirmizi' = 'yesil', n = 0, sira = 0, gecen = false, dusun = true, yanlis = 0, korna = 0, gecenArac = 0, ambulans = false; let uyari: Promise<void> = Promise.resolve();
  const arac: Arac[] = [], AO = .72;
  const ekle = (ad: string, x?: number): Arac => { const [w0, h0] = s.olcu(ad), w = w0 * AO, arka = arac.length ? Math.min(...arac.map((a) => a.x - a.w)) - 90 : 300, r = s.koy(ad, 0, YOLY - h0 * AO, AO, 900); r.style.transformOrigin = '60% 100%'; const a = { ad, r, golge: golgeKoy(s, w / 2, YOLY - 8, w * .96, 899), w, x: x ?? Math.min(arka, s.gor.x0 - 60), v: .78, dur: false }; arac.push(a); yaz(a); return a; };
  const yaz = (a: Arac): void => { a.r.style.translate = a.golge.style.translate = a.x - a.w + 'px 0'; };
  const yaya = YAYA.map((y) => { const k = new Kisi(s, y.ad === 'cocuk' ? 'cocuk' : y.ad, y.ad === 'ordek' ? ['', 'sas'] : y.ad === 'nine' ? ['', 'kiz'] : ['dur', 'yuru'], y.o); k.poz(y.ad === 'cocuk' ? 'dur' : ''); k.golgeli(y.golge, 0, 6); return k; });
  yaya[0].koy(...BAS, 1500);
  /** Arabalar her karede ilerler; kırmızıda çizgide, öndekinin arkasında durur. */
  let son = performance.now();
  const adim = (): void => {
    if (!s.yasiyor) return; const t = performance.now(), dt = Math.min(50, t - son); son = t; requestAnimationFrame(adim); if (!s.basladi) return;
    const l = [...arac].sort((p, q) => q.x - p.x);
    l.forEach((a, i) => {
      let hedef = Infinity; if (renk !== 'yesil' && a.x <= DURMA_SINIRI) hedef = CIZGI; const on = l[i - 1]; if (on) hedef = Math.min(hedef, on.x - on.w - 70);
      const uz = hedef - a.x, istek = uz < 4 ? 0 : Math.min(a.ad === 'ambulans' ? 1.15 : .85, Math.max(.05, uz / 330)); const eski = a.v; a.v += Math.max(-.0075 * dt, Math.min(.0016 * dt, istek - a.v)); if (uz < 4) a.v = 0; a.x += Math.min(a.v * dt, Math.max(0, uz)); yaz(a);
      if (eski > .05 && a.v <= .05 && !a.dur) { a.dur = true; void a.r.animate([{ transform: 'none' }, { transform: 'skewX(-5deg) scaleY(.95)' }, { transform: 'none' }], { duration: 260 }); } if (a.v > .1) a.dur = false;
      if (a.x - a.w > s.gor.x1 + 80) { a.r.remove(); a.golge.remove(); arac.splice(arac.indexOf(a), 1); gecenArac++; }
    });
    if (renk === 'yesil' && !ambulans && arac.length < 3) { const arka = arac.length ? Math.min(...arac.map((a) => a.x - a.w)) : 400; if (arka > s.gor.x0 - 200 && !gecen) ekle(ARAC[sira++ % ARAC.length], Math.min(arka - 130, s.gor.x0 - 40)); }
    if (renk === 'kirmizi' && !gecen && t - korna > 2600 && arac.some((a) => a.dur)) { korna = t; const a = l.find((q) => q.dur); if (a) { efekt(a.ad === 'otobus' ? 'korna2' : 'korna'); salla(a.r, 1.4, 300); } }
  };
  const bos = (): boolean => !arac.some((a) => a.x > DURMA_SINIRI && a.x - a.w < GECIT[1] + 40);
  /** Işık kırmızıyken bekleyenler karşıya geçer. */
  async function gec(): Promise<void> {
    gecen = true; const k = yaya[n], y = YAYA[n]; let t = 0; while (!bos() && t++ < 60) await s.bekle(60); if (renk !== 'kirmizi') { gecen = false; return; }
    yak('kirmizi', 'yesil'); efekt('tik'); if (y.ad === 'cocuk') k.poz('yuru'); const ses = s.her(y.ad === 'nine' ? 420 : 230, () => efekt(y.ad === 'ordek' ? 'lap' : 'in', y.ad === 'ordek' ? 1.7 : 1.3)), sal = k.el.animate([{ rotate: '-2.5deg' }, { rotate: '2.5deg' }, { rotate: '-2.5deg' }], { duration: y.ad === 'nine' ? 820 : 420, iterations: Infinity }); if (y.ad === 'ordek') efekt('ordek');
    const kucul = k.el.animate([{ scale: '1' }, { scale: '.56' }], { duration: y.ms, fill: 'forwards' }); s.sonra(y.ms * .42, () => k.sira(850));
    const yol = k.git(SON[n], y.ms); await yol; clearInterval(ses); sal.cancel(); k.sira(470); kucul.commitStyles?.(); kucul.cancel(); k.el.style.scale = '.56'; if (y.ad === 'cocuk') k.poz('dur');
    if (y.ad !== 'cocuk') k.poz(''); gecen = false; yanlis = 0; s.tikSahne(SON[n][0] + 95, 330, 130).style.zIndex = '700'; yak('kirmizi', 'kirmizi'); efekt('yasasin', 1.15); void k.zipla(40); n++; const oldu = 'yl-oldu' + n, soz = uyari.then(() => s.anlat(oldu));
    if (n === YAYA.length) { s.bitti = true; await soz; const q = s.anlat('yl-bitti'); renk = 'yesil'; yak('yesil', 'kirmizi'); yaya.forEach((z, i) => s.sonra(i * 140, () => void z.zipla(46))); await s.bekle(1500); s.tamamla(); await q; return; }
    await soz; s.soru = 'yl-git'; s.cagir(); if (renk === 'kirmizi') await s.anlat('yl-git', true);
  }
  /** Sıradaki yaya kaldırıma gelir. */
  async function gelsin(): Promise<void> {
    dusun = true; const g0 = gecenArac; let t = 0; while (gecenArac - g0 < 1 && t++ < 14) await s.bekle(100);
    s.sahne.querySelectorAll('img[src$="/tik.webp"]').forEach((q) => q.remove()); const k = yaya[n]; if (YAYA[n].ad === 'cocuk') k.poz('yuru'); const yon = YAYA[n].ad === 'nine' ? 1 : -1; k.koy(yon > 0 ? s.gor.x1 + 260 : s.gor.x0 - 260, BAS[1], 1500); const ses = s.her(240, () => efekt('in', 1.4)); await k.git(BAS, 1250); clearInterval(ses); if (YAYA[n].ad === 'cocuk') k.poz('dur');
    if (n === 2) { ambulans = true; efekt('siren'); while (arac.some((a) => a.x < CIZGI - 500)) await s.bekle(80); const a = ekle('ambulans', s.gor.x0 - 200); const z = s.her(1300, () => { if (a.r.isConnected) efekt('siren'); else clearInterval(z); }); dusun = false; s.cagir(); await s.anlat('yl-3', true); return; }
    dusun = false; s.cagir(); await s.anlat('yl-' + (n + 1), true);
  }
  const bekleyenAmbulans = (): Arac | undefined => arac.find((a) => a.ad === 'ambulans' && a.x < GECIT[1] + a.w);
  async function bas(): Promise<void> {
    efekt('kapi', 1.6); isik.animate([{ scale: '1' }, { scale: '1.08 .95' }, { scale: '1' }], { duration: 200 });
    if (renk === 'sari' || s.bitti) return;
    if (renk === 'yesil') {
      if (dusun) { salla(isik, 3); return; }
      const amb = bekleyenAmbulans(), yakin = arac.find((a) => a.x > CIZGI - 330 && a.x <= CIZGI && a.v > .3); renk = 'sari'; yak('sari', 'kirmizi'); if (yakin) { efekt('kayma', 1.3); void yakin.r.animate([{ transform: 'none' }, { transform: 'skewX(-9deg) scaleY(.92)' }, { transform: 'none' }], { duration: 480 }); }
      await s.bekle(420); renk = 'kirmizi'; yak('kirmizi', 'kirmizi'); efekt('tik', .8);
      if (amb && amb.x <= DURMA_SINIRI) { // ambulans bekletilmez
        yanlis++; dusun = true; const k = yaya[n]; while (amb.v > .04) await s.bekle(60); efekt('siren', 1.15); salla(amb.r, 2.5, 600); void k.zipla(40); const soz = s.anlat('yl-ambulans'); s.sonra(500, () => efekt('gul1')); await Promise.all([soz, s.bekle(1300)]); renk = 'yesil'; yak('yesil', 'kirmizi'); dusun = false; await s.anlat('yl-3', true); if (yanlis >= 2) s.cagir(); return;
      }
      if (amb) ambulans = false; s.soru = ''; await gec(); return;
    }
    // kırmızıdan yeşile
    if (gecen) { // yolda biri var
      yanlis++; const k = yaya[n], a = YAYA[n].ad; renk = 'sari'; yak('sari', 'yesil'); efekt('kayma', 1.5); arac.filter((q) => q.dur).slice(0, 1).forEach((q) => void q.r.animate([{ transform: 'none' }, { transform: 'translateX(46px) skewX(6deg)' }, { transform: 'translateX(46px) skewX(-7deg)' }, { transform: 'none' }], { duration: 700 }));
      if (a === 'ordek') { k.poz('sas'); efekt('ordek', 1.3); } else if (a === 'nine') { k.poz('kiz'); efekt('gum', 1.3); } void k.el.animate([{ translate: '0 0' }, { translate: '0 -46px' }, { translate: '0 0' }], { duration: 300, iterations: 2 });
      uyari = s.anlat(a === 'nine' ? 'yl-nine' : 'yl-erken'); await s.bekle(780); renk = 'kirmizi'; yak('kirmizi', gecen ? 'yesil' : 'kirmizi'); s.sonra(120, () => efekt('gul1')); if (a !== 'cocuk') s.sonra(500, () => { if (gecen) k.poz(''); }); return;
    }
    renk = 'yesil'; yak('yesil', 'kirmizi'); efekt('tik', 1.2); s.soru = ''; void gelsin();
  }
  dokun(s, (x, y) => {
    if (Math.abs(x - KX) < 190 && y > KY - kh * KO - 60) { void bas(); return; }
    const k = yaya[Math.min(n, 2)]; if (!gecen && Math.abs(x - k.x) < 230 && Math.abs(y - k.y + 170) < 230) { efekt(n === 0 ? 'ordek' : 'gul1'); void k.zipla(50); return; }
    const a = arac.find((q) => x < q.x && x > q.x - q.w && y > YOLY - 400 && y < YOLY + 20); if (a) { efekt(a.ad === 'otobus' ? 'korna2' : a.ad === 'ambulans' ? 'siren' : 'korna'); salla(a.r, 2, 300); return; } efekt('al'); s.cagir();
  });
  s.cagir = () => { if (!gecen && !dusun) { s.sirayla([isik]); if (yanlis >= 3) { const b = kutu(isik); void s.elGoster([b.x - b.w, b.y + b.h * 1.1], [b.x + b.w / 2, b.y + b.h / 3]); yanlis = 2; } } };
  s.yerlesince = () => { if (!arac.length) { ekle('taksi', 2350); ekle('araba', 820); } };
  requestAnimationFrame(adim);
  return async () => { son = performance.now(); dusun = false; s.cagir(); efekt('ordek'); await s.anlat('yl-basla'); if (n === 0 && !gecen && renk === 'yesil') await s.anlat('yl-1', true); };
}
export const yol: Tanim = { ad: 'Işık Sende', klasor: 'yol', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, kur };
