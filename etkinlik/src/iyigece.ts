import './iyigece.css';
import { efekt } from './ses';
import { belir, golgeKoy, kitapNoktasi, Kisi, salla, Tutucu, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * İyi Geceler (3 yaş): Zıpzıp yatmaya hazırlanır. Diş fırçası, pijama, yatak ve lamba baştan ortadadır; sırayı çocuk kurar, sonucu Zıpzıp'ta görür.
 * Karanlıkta fırça kulağa, pijama kafaya gider; gündüz kıyafetiyle yatakta zıplar, çikolatalı ağızla yastığı boyar, ışık açıkken gözü kapanmaz.
 * Yanlış sıra yoktur, yalnız komik sonuç vardır. Lamba her an yanar söner; oyun bitince de çocuk Zıpzıp'ı uyandırıp uyutabilir.
 */
const EV: [number, number] = [950, 1290], OLC = .87, YATAK: [number, number] = [1792, 1400], LAMBA = 1272;

function kur(s: Sayfa): () => Promise<void> {
  let giysi: 'gun' | 'pij' = 'gun', agiz: 'ciko' | 'temiz' = 'ciko', isik = true, yatakta = false, kafada = false, ayiIster = false, sarildi = false, sonda = false, karanlikDendi = false, mesgul = false, tur = 0;
  const alttan = (ad: string, x: number, alt: number, o: number, z: number, ana: HTMLElement = s.sahne): HTMLImageElement => { const r = s.resim(ad, ana), [w, h] = s.olcu(ad); Object.assign(r.style, { left: x - w * o / 2 + 'px', top: alt - h * o + 'px', width: w * o + 'px', height: h * o + 'px', zIndex: String(z) }); return r; };
  // Sol köşe (raf ve sandalye) tek parçadır; dar ekranda birlikte içeri girer.
  const sol = document.createElement('div'); sol.className = 'dunya geceli'; Object.assign(sol.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '1000' }); s.sahne.append(sol);
  sol.append(golgeKoy(s, 500, 1316, 420, 1, .16)); alttan('makine/raf', 505, 720, .8, 1, sol); alttan('otur/sandalye-buyuk', 500, 1330, .92, 2, sol);
  const firca = alttan('firca', 640, 637, .86, 3, sol), ayi = alttan('sakla/ayicik', 440, 641, .85, 3, sol), pijama = alttan('pijama', 500, 1165, .78, 3, sol);
  let kay = 0; s.yerlesince = () => { kay = Math.max(0, s.gor.x0 - 262); sol.style.transform = `translateX(${kay}px)`; };
  alttan('pencere', 1760, 832, .78, 10);
  const lamba = [alttan('lamba-kapali', LAMBA, 1190, 1, 1180), alttan('lamba-acik', LAMBA, 1190, 1, 1180)]; golgeKoy(s, LAMBA, 1184, 200, 1100, .2); lamba[0].style.opacity = '0';
  const yatak = new Kisi(s, 'yatak', ['bos', 'uyur', 'uyanik', 'tekgoz', 'leke', 'sarilir'], 1.1); yatak.golgeli(1130, 0, 34, .1); yatak.koy(...YATAK); yatak.poz('bos');
  const by = (cx: number, cy: number): [number, number] => [YATAK[0] + (cx - 515) * 1.1, YATAK[1] + (cy - 580) * 1.1];
  const leke = alttan('leke', by(795, 0)[0], by(0, 330)[1], 1.1, 1401), kucak = alttan('sakla/ayicik', by(590, 0)[0], by(0, 372)[1], 1, 1402); leke.style.opacity = kucak.style.opacity = '0'; kucak.style.rotate = '-8deg';
  const z = new Kisi(s, '', ['gun-ciko', 'gun-temiz', 'pij-ciko', 'pij-temiz', 'gun-fircalar', 'pij-fircalar', 'gun-kulak', 'pij-kulak', 'kafada', 'zip-ciko', 'zip-temiz'], OLC).golgeli(330, 0, 4, .2); z.koy(...EV);
  // Gece: aynı odanın lacivert çizimi; eşyalar biraz kısılır, pencere ile ay parlak kalır.
  const gece = s.koy('fon-gece', 0, 0, 1, 5); gece.className = 'gece-oda'; for (const k of [yatak, z]) k.el.classList.add('geceli');

  const hal = (m: boolean): void => { mesgul = m; s.sahne.dataset.gece = m ? 'mesgul' : 'hazir'; };
  const dur = (): HTMLImageElement => z.poz(`${giysi}-${agiz}`), yasi = (): HTMLImageElement => z.poz(z.simdi);
  const belirt = (e: HTMLElement = yasi()): Animation => e.animate([{ scale: '1.07 .92' }, { scale: '.96 1.05' }, { scale: '1' }], { duration: 280 });
  const goster = (e: HTMLElement): void => { e.style.visibility = ''; belir(e); efekt('birak'); };

  /** Sıradaki söz: ne eksikse ona göre, ama adını söylemeden. */
  async function sonraki(): Promise<void> {
    hal(false); if (tt.tutulan || s.bitti) return; s.cagir();
    const tamam = agiz === 'temiz' && giysi === 'pij', n = tur; await s.anlat(!tamam && giysi === 'pij' ? 'ig-agiz' : 'ig-sirada', true); if (tamam && n === tur && !yatakta) s.soru = 'ig-hazir'; // yatağı ancak uzun duraklarsa söyler
  }
  async function fircala(): Promise<void> {
    hal(true); firca.style.visibility = 'hidden';
    if (agiz === 'temiz') { belirt(); efekt('boing'); goster(firca); await s.anlat('ig-zaten'); await sonraki(); return; }
    const gorur = isik, e = z.poz(`${giysi}-${gorur ? 'fircalar' : 'kulak'}`); belirt(e);
    e.animate([0, 1, -1, 1, -1, 1, -1, 1, 0].map((v) => ({ transform: `translateX(${v * 9}px) rotate(${v * 1.4}deg)` })), { duration: 1500 }); for (let i = 0; i < 4; i++) s.sonra(60 + i * 360, () => efekt('hisir', 1.5 + i % 2 * .25));
    if (gorur) { await s.bekle(1550); agiz = 'temiz'; belirt(dur()); efekt('tik'); await s.anlat('ig-dis'); }
    else { await s.bekle(700); efekt('gul1', 1.2); await s.bekle(650); await s.anlat('ig-kulak'); belirt(dur()); }
    goster(firca); await sonraki();
  }
  async function giydir(): Promise<void> {
    hal(true); pijama.style.visibility = 'hidden'; efekt('hisir');
    if (isik) { giysi = 'pij'; belirt(dur()); efekt('pof'); await s.anlat('ig-giydi'); await sonraki(); return; }
    kafada = true; belirt(z.poz('kafada')); efekt('boing'); salla(z.el, 4, 700); await s.bekle(350); hal(false); if (!kafada) return; s.sonra(500, () => s.cagir()); await s.anlat('ig-kafada', true);
  }
  async function kafadanCik(): Promise<void> {
    hal(true); kafada = false; belirt(); await s.bekle(420); await s.anlat('ig-acildi'); belirt(dur()); efekt('gul1', 1.2); goster(pijama); await sonraki();
  }
  /** Yataktan halıya atlar. */
  async function in_(x: number, y: number): Promise<void> { z.koy(x, y, 1500); dur(); await z.git(EV, 560, Math.min(y, EV[1]) - 150); z.sira(EV[1]); z.yere(`${giysi}-${agiz}`); }
  async function yatir(): Promise<void> {
    hal(true); s.sirayla([]);
    if (giysi === 'gun') {
      z.koy(1640, 1056, 1500); z.poz('zip-' + agiz); const soz = s.anlat('ig-zipla');
      for (let i = 0; i < 4; i++) { efekt('boing', 1 + i * .08); yatak.poz('bos').animate([{ transform: 'none' }, { transform: 'scale(1.015,.95)', offset: .3 }, { transform: 'none' }], { duration: 300 }); await z.git([1640 + (i % 2 ? 0 : 70), 1056], 520, 1056 - 105 - (i % 2) * 20); }
      await in_(z.x, 1056); await soz; await sonraki(); return;
    }
    z.gizle(); efekt('pof');
    if (agiz === 'ciko') { belirt(yatak.poz('leke')); await s.bekle(250); await s.anlat('ig-leke'); leke.style.opacity = '1'; yatak.poz('bos'); efekt('hop'); await in_(2000, 1120); s.sonra(1400, () => { efekt('pof'); leke.style.opacity = '0'; leke.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '1.5' }], { duration: 260 }); belirt(yatak.poz('bos')); }); await sonraki(); return; }
    yatakta = true; await yatakHali();
  }
  /** Yataktayken ışığa göre: açıksa gözü kapanmaz, kapalıysa uyur; ayıcığını bir kez arar. */
  async function yatakHali(): Promise<void> {
    const n = ++tur, ok = (): boolean => n === tur && s.yasiyor; hal(false); kucak.style.opacity = sarildi && isik ? '1' : '0';
    if (isik) { belirt(yatak.poz('uyanik')); if (sonda) return; s.sonra(500, () => { if (ok()) s.cagir(); }); await s.anlat('ig-parlak'); if (ok()) await s.anlat('ig-lamba', true); return; }
    if (sarildi) { belirt(yatak.poz('sarilir')); efekt('horul', 1.25); if (!sonda) await bitir(); return; }
    yatak.poz('uyur'); efekt('horul', 1.25); await s.bekle(1700); if (!ok()) return;
    belirt(yatak.poz('tekgoz')); ayiIster = true; s.cagir(); await s.anlat('ig-ayi', true);
  }
  async function bitir(): Promise<void> { sonda = true; s.bitti = true; s.sirayla([]); await s.bekle(900); const soz = s.anlat('ig-bitti'); await s.bekle(1500); s.tamamla(); await soz; }
  function cevir(): void {
    isik = !isik; efekt('tik', isik ? 1.15 : .8); lamba[0].style.opacity = isik ? '0' : '1'; lamba[1].style.opacity = isik ? '1' : '0'; s.sahne.dataset.isik = isik ? 'acik' : 'kapali';
    for (const l of lamba) l.animate([{ transform: 'none' }, { transform: 'scale(1.02,.97)' }, { transform: 'none' }], { duration: 180 });
    if (yatakta) { void yatakHali(); return; } if (mesgul || tt.tutulan) return;
    if (kafada) { if (isik) void kafadanCik(); return; }
    belirt(); s.cagir(); if (!isik && !karanlikDendi) { karanlikDendi = true; void s.anlat('ig-karanlik'); }
  }

  s.cagir = () => {
    if (s.bitti || mesgul || tt.tutulan) return; const lamp = lamba[isik ? 1 : 0];
    s.sirayla(kafada ? [lamp] : yatakta ? [...(isik ? [lamp] : []), ...(ayiIster && !sarildi ? [ayi] : [])] : [...(agiz === 'ciko' ? [firca] : []), ...(giysi === 'gun' ? [pijama] : []), yasi(), lamp]);
  };
  // Lamba her an çalışır; elde eşya varken eşyanın işi sürer.
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || tt.tutulan || (sonda && document.body.dataset.durum !== 'bitti') || !s.pencere.contains(e.target as Node)) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
    if (Math.abs(x - LAMBA) < 165 && y > 350 && y < (x < 1240 ? 1210 : 960)) { e.stopImmediatePropagation(); s.el.querySelector('.el')?.remove(); cevir(); }
  });
  const icinde = (x: number, y: number, x0: number, x1: number, y0: number, y1: number): boolean => x > x0 && x < x1 && y > y0 && y < y1;
  const kendinde = (x: number, y: number): boolean => icinde(x, y, EV[0] - 250, EV[0] + 250, 640, 1360), yatakUstu = (x: number, y: number): boolean => icinde(x, y, 1230, 2460, 560, 1500);
  let isikli: HTMLElement | null = null; const parlat = (e: HTMLElement | null): void => { if (e === isikli) return; isikli?.classList.remove('parlak'); isikli = e; e?.classList.add('parlak'); };
  /** Elden bırakılan Zıpzıp yerine dönünce yeniden görünür. */
  const gorun = (): void => { if (!yatakta && !mesgul && tt.tutulan !== 'zipzip') z.el.style.visibility = 'visible'; };
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (mesgul) return null; if (yatakta) return ayiIster && !sarildi && icinde(x - kay, y, 320, 545, 370, 680) ? 'ayi' : null; if (kafada) return null;
      if (icinde(x - kay, y, 560, 735, 215, 675)) return 'firca'; if (tt.tutulan && tt.tutulan !== 'zipzip') return null;
      if (giysi === 'gun' && icinde(x - kay, y, 320, 680, 740, 1340) && x < EV[0] - 215) return 'pijama'; return kendinde(x, y) ? 'zipzip' : null;
    },
    cizim: (a) => a === 'zipzip' ? { ad: z.simdi, en: 620 * OLC * s.oran, kaynak: yasi(), kalk: .55 } : a === 'ayi' ? { ad: 'sakla/ayicik', en: 230 * s.oran, kaynak: ayi } : a === 'pijama' ? { ad: 'pijama', en: 360 * s.oran, kaynak: pijama } : { ad: 'firca', en: 128 * s.oran, kaynak: firca },
    tut: (a) => { s.sirayla([a === 'zipzip' || a === 'ayi' ? yatak.poz(yatak.simdi) : yasi()]); if (a === 'zipzip') z.gizle(); },
    ust: (a, x, y) => { if (!a) s.sonra(360, gorun); parlat(!a ? null : a === 'zipzip' || a === 'ayi' ? yatakUstu(x, y) ? yatak.poz(yatak.simdi) : null : kendinde(x, y) ? yasi() : null); },
    birak: (a, x, y, u: Ucan) => {
      const geri = (): void => { void u.don().then(() => { gorun(); if (!mesgul && !tt.tutulan) s.cagir(); }); };
      if (a === 'zipzip') { if (!yatakUstu(x, y)) { geri(); return; } hal(true); void u.git(1700, 900, 1, 130).then(() => { void yatir(); u.kaldir(); }); return; }
      if (a === 'ayi') { if (!yatakUstu(x, y)) { geri(); return; } sarildi = true; ayi.style.visibility = 'hidden'; u.kaldir(); efekt('pof'); void yatakHali(); return; }
      if (!kendinde(x, y)) { geri(); return; } void (a === 'firca' ? fircala() : giydir()); u.kaldir();
    },
    bos: (_, x, y) => { // dokununca hepsi biraz kıpırdar
      if (mesgul) return; if (kafada && kendinde(x, y)) { salla(z.el, 5, 500); efekt('boing'); return; }
      if (!ayiIster && icinde(x - kay, y, 320, 545, 370, 680)) { salla(ayi, 9); efekt('boing', 1.3); return; } if (yatakUstu(x, y)) { belirt(yatak.poz(yatak.simdi)); efekt(yatakta && !isik ? 'horul' : 'hop', 1.2); }
    },
  });
  dur(); hal(false);
  s.elYolu = () => {
    if (mesgul || s.bitti) return null; if (kafada || (yatakta && isik)) return [[LAMBA, 940]]; if (yatakta) return ayiIster && !sarildi ? [[432 + kay, 525], [1790, 1050]] : null;
    return agiz === 'ciko' ? [[640 + kay, 455], [EV[0], 1000]] : giysi === 'gun' ? [[500 + kay, 1040], [EV[0], 1000]] : [[EV[0], 1000], [1790, 1000]];
  };
  return () => s.giris('ig-basla', 'ig-1');
}
export const iyigece: Tanim = { ad: 'İyi Geceler', klasor: 'iyigece', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
