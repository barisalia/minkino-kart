import './su.css';
import { efekt, konusuyor } from './ses';
import { belir, firlat, golgeKoy, Kisi, kareler, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Su Götür (3 yaş, Tatlı Adımlar): kova, fincan, sepet ya da çizme musluktan dolar, suyu çocuk istediğine götürür.
 * Kabın suyu tutup tutmadığı bakınca görülür: üçü dolar, sepetin deliklerinden su akar; sepetle taşınan su yolda biter ama damladığı yerde çiçek açar.
 * Az su ile çok suyun sonucu ayrıdır (fincan 1, çizme 2, kova 3). Yanlış seçim yoktur, her birinin kendi sonucu vardır.
 */
type Kap = 'kova' | 'fincan' | 'sepet' | 'cizme';
type Hedef = 'cicek' | 'legen' | 'bulut';
interface KapBilgi { ev: number; en: number; boy: number; /** Ağzın ortası: kabın ortasından sağa, ayağından yukarı. */ agiz: Nokta; /** Akan suyun eni (çizilen sütuna göre). */ ak: number; /** Eğilince suyun döküldüğü kenar (kabın ortasından) ve dökülen suyun boyu. */ kenar: Nokta; dk: number; dolma: number; dokme: number; mik: number }
const KAP: Record<Kap, KapBilgi> = {
  kova: { ev: 800, en: 300, boy: 310, agiz: [0, 236], ak: .84, kenar: [128, -100], dk: 1, dolma: 1500, dokme: 1150, mik: 3 },
  fincan: { ev: 1060, en: 226, boy: 176, agiz: [-22, 132], ak: .5, kenar: [62, -44], dk: .62, dolma: 650, dokme: 520, mik: 1 },
  sepet: { ev: 1330, en: 340, boy: 256, agiz: [0, 168], ak: .85, kenar: [150, -60], dk: 1, dolma: 1300, dokme: 0, mik: 0 },
  cizme: { ev: 1590, en: 236, boy: 312, agiz: [-42, 270], ak: .44, kenar: [22, -112], dk: .76, dolma: 1150, dokme: 850, mik: 2 },
};
const EV = 1454, MUSLUK: Nokta = [765, 732], ALT = 1112, CICEK: Nokta = [1310, 1030], LEGEN: Nokta = [2030, 1450], BULUT: Nokta = [1930, 980], EGIM = 60;
const DAL = { kuru: 1.7, acik: 1.45, dev: 2.35 };

function kur(s: Sayfa): () => Promise<void> {
  let mesgul = true, davet = false, altta: Kap | null = null, akiyor = 0, sepetSu = 0, sonYer: Nokta | null = null, damla = 0, cizmeKez = 0, bitirSaat = 0, tur = 0;
  const su = { cicek: 0, legen: 0, bulut: 0 }, dolu: Record<Kap, boolean> = { kova: false, fincan: false, sepet: false, cizme: false }, denendi = new Set<Kap>(), soylendi = new Set<string>(), izler: HTMLElement[] = [];
  const kaplar = Object.keys(KAP) as Kap[];
  const alttan = (ad: string, x: number, alt: number, z: number, olc = 1): HTMLImageElement => { const [w, h] = s.olcu(ad); return s.koy(ad, x - w * olc / 2, alt - h * olc, olc, z); };

  // ── bahçe ──
  const golet = alttan('birikinti', 762, 1176, 700, .95); golet.style.visibility = 'hidden';
  alttan('musluk', 590, 1140, 1100); const cark = alttan('cark', 612, 462, 1101); cark.style.transformOrigin = '50% 60%';
  golgeKoy(s, 440, 1136, 190, 1050, .24);
  alttan('toprak', 1310, 1066, 1000, .62);
  const cicek = new Kisi(s, '', ['bulut/cicek2-solgun', 'bulut/cicek2-acik'], 1); cicek.el.classList.add('cicek');
  const cic = (h: keyof typeof DAL): HTMLImageElement => { cicek.el.style.scale = String(DAL[h]); cicek.koy(CICEK[0] + (h === 'kuru' ? 217 * .264 * DAL.kuru : 0), CICEK[1], 1001); s.sahne.dataset.cicek = h; return cicek.poz(h === 'kuru' ? 'bulut/cicek2-solgun' : 'bulut/cicek2-acik'); };
  const suAlti = alttan('birikinti', 1730, 1010, 900, 1); suAlti.style.visibility = 'hidden';
  const bulutGolge = golgeKoy(s, 1935, 968, 700, 899, .13);
  const bulut = new Kisi(s, 'bulut', ['uyur', 'hapsu', 'yuzer', 'uyandi'], 1); bulut.koy(...BULUT, 980);
  golgeKoy(s, 2030, 1436, 560, 1300, .16); const tasan = alttan('birikinti', 2030, 1490, 1301, 1.55); tasan.style.visibility = 'hidden';
  const legen = new Kisi(s, 'legen', ['bos', 'az', 'dolu'], .95); legen.koy(...LEGEN, 1445);
  const kur1 = new Kisi(s, '', ['kurbaga/kurbaga', 'kurbaga/kurbaga-zipla'], .55), sapka = new Kisi(s, '', ['miknatis/corap'], .4); sapka.poz('miknatis/corap'); sapka.el.classList.add('uyku-sapkasi');
  let kurNerede: Hedef | null = null, sapkaNerede: Hedef | null = null;
  const kp = {} as Record<Kap, Kisi>;
  for (const a of kaplar) { const k = new Kisi(s, '', a === 'sepet' ? [a] : [a, a + '-su'], 1).golgeli(KAP[a].en * .8, 0, 8, .2); k.el.classList.add('kap'); k.el.dataset.kap = a; k.koy(KAP[a].ev, EV); k.poz(a); kp[a] = k; }
  const kapYuz = (a: Kap): HTMLImageElement => kp[a].poz(a !== 'sepet' && dolu[a] ? a + '-su' : a);
  const akis = alttan('birikinti', 0, 0, 0); akis.remove();
  /** Akan su: çizilmiş sütun, boyunu bu kutu keser. */
  const sutun = (x: number, y: number, en: number, z: number): HTMLDivElement => { const d = document.createElement('div'); d.className = 'akan'; Object.assign(d.style, { left: x - en / 2 + 'px', top: y + 'px', width: en + 'px', height: '0px', zIndex: String(z) }); s.resim('akis', d); s.sahne.append(d); return d; };
  /** Sepetin deliklerinden fışkıran altı su: [soldan %, yukarıdan %, eni %, sağa mı, öne mi]. */
  const FIS: [number, number, number, boolean, boolean][] = [[-23, 34, 35, false, false], [-6, 55, 30, false, false], [88, 34, 35, true, false], [76, 55, 30, true, false], [33, 58, 14, false, true], [54, 60, 14, false, true]];
  function fiskiye(ust: HTMLElement): HTMLElement {
    const d = document.createElement('div'); d.className = 'fiskiye'; for (const [i, [x, y, en, sag, on]] of FIS.entries()) { const k = document.createElement('i'), r = s.resim(on ? 'fis-on' : 'fis-yan', k); Object.assign(k.style, { left: x + '%', top: y + '%', width: en + '%', transformOrigin: on ? '50% 0' : sag ? '0 0' : '100% 0' }); if (sag) r.style.transform = 'scaleX(-1)'; r.style.width = '100%'; k.style.animationDelay = -i * 90 + 'ms'; d.append(k); }
    ust.append(d); return d;
  }
  s.resim('dokum'); s.resim('fis-yan'); s.resim('fis-on'); s.resim('akis'); s.resim('sicrama'); s.resim('bulut/damla'); for (const c of ['lale', 'papatya', 'mavi']) s.resim(c);

  const hal = (m: boolean): void => { mesgul = m; s.sahne.dataset.su = m ? 'mesgul' : 'hazir'; };
  const birKez = (ad: string, soru = false): Promise<void> => { if (soylendi.has(ad)) return Promise.resolve(); soylendi.add(ad); return s.anlat(ad, soru); };
  const soruldu: Record<string, number> = {}; let soruNo = 0;
  /** Sonucu söyleyen cümle bitince sorar; aynı soruyu en çok iki kez kendiliğinden söyler, sonra yalnız çocuk beklerse. */
  async function sor(ad: string): Promise<void> { s.soru = ad; const no = ++soruNo; if ((soruldu[ad] = (soruldu[ad] ?? 0) + 1) > 2) return; await s.bekle(60); while (konusuyor()) await s.bekle(80); if (no === soruNo && !mesgul && !tt.tutulan && !s.bitti) await s.anlat(ad, true); }
  const tepki = (e: HTMLElement, g = 1): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .08 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .07 * g})` }, { transform: 'none' }], { duration: 420 });
  const yuz = (k: Kisi): HTMLElement => k.poz(k.simdi);
  function sicrat(x: number, y: number, n: number, z: number, guc = 1): void {
    for (let i = 0; i < n; i++) { const d = alttan('bulut/damla', x, y, z, .55 + .35 * ((i * 7) % 5) / 5), a = (i + .5) / n * 2 - 1; void firlat(s, d, a * 210 * guc, 40, 420 + 40 * (i % 3), (130 + 70 * ((i * 3) % 4) / 3) * guc, a * 60).then(() => d.remove()); }
  }

  // ── musluk ──
  let sesSaat = 0; const suSesi = (ac: boolean): void => { clearInterval(sesSaat); if (ac) { efekt('musluk', 1, .9); sesSaat = s.her(820, () => efekt('musluk', 1.03, .8)); } };
  function carkDon(ms: number): void { cark.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.72)' }, { transform: 'scaleX(1)' }], { duration: 260, iterations: Math.round(ms / 260) }); }
  let sutunlar: HTMLElement[] = [];
  const kapat = (): void => { suSesi(false); sutunlar.forEach((r) => r.remove()); sutunlar = []; akiyor = 0; };
  async function doldur(a: Kap): Promise<void> {
    const b = KAP[a], x = MUSLUK[0], agizY = ALT - b.agiz[1], no = ++tur; akiyor = no; denendi.add(a); efekt('vana'); carkDon(b.dolma); suSesi(true);
    const d = sutun(x, MUSLUK[1] - 6, 130 * .62, a === 'sepet' ? 1167 : 1169); sutunlar.push(d); await kareler(s, 170, (t) => { d.style.height = (agizY - MUSLUK[1] + 10) * t + 'px'; });
    const [sw, sh] = s.olcu('sicrama'), sp = s.koy('sicrama', x - sw * .28, agizY - sh * .42, .56, 1170); sutunlar.push(sp); sp.animate([{ transform: 'scale(.86,.8)' }, { transform: 'scale(1.06,1.12)' }], { duration: 150, iterations: Infinity, direction: 'alternate' });
    if (a === 'sepet') {
      sp.remove(); { const j = fiskiye(s.sahne); Object.assign(j.style, { inset: 'auto', left: x - b.en / 2 + 'px', top: ALT - b.boy + 'px', width: b.en + 'px', height: b.boy + 'px', zIndex: '1171' }); sutunlar.push(j); }
      if (golet.style.visibility) { golet.style.visibility = ''; belir(golet, 900); } void s.anlat('su-sepet'); await s.bekle(b.dolma); dolu.sepet = true; sepetSu = 1; hal(false); s.cagir(); s.sonra(7000, () => { if (akiyor === no && !tt.tutulan) { kapat(); dolu.sepet = false; sepetSu = 0; if (tamam()) sonraki(); else s.cagir(); } }); return;
    }
    // Su kabın içinde alttan yukarı yükselir.
    const y = kp[a].poz(a), u = yuz(kp[a]).parentElement!.querySelector<HTMLImageElement>(`img[src$="/${a}-su.webp"]`)!; y.style.opacity = '1'; u.style.opacity = '1'; const ust = 100 * (b.boy - b.agiz[1] - 44) / b.boy, alt = 100 * (b.boy - b.agiz[1] + 44) / b.boy;
    await kareler(s, b.dolma, (t) => { u.style.clipPath = `inset(${alt + (ust - alt) * t}% 0 0 0)`; }); u.style.clipPath = ''; dolu[a] = true; kapYuz(a); kapat(); efekt('tik', 1.2); tepki(yuz(kp[a]), .6); sicrat(x, agizY, a === 'fincan' ? 2 : 5, 1172, .5);
    hal(false); s.cagir(); if (tamam()) bekleBitir(); await birKez('su-' + a); if (altta === a && !tt.tutulan) await sor('su-kime');
  }
  async function eve(a: Kap): Promise<void> { const k = kp[a]; if (altta === a) altta = null; efekt('hop'); k.sira(2500); await k.git([KAP[a].ev, EV], 420, Math.min(k.y, EV) - 130); k.sira(EV); k.yere(k.simdi, false); efekt('in'); }
  async function musluga(a: Kap, u: Ucan): Promise<void> {
    hal(true); const b = KAP[a], x = MUSLUK[0] - b.agiz[0]; await u.git(x, ALT - b.boy / 2, 1 / 1.08, 160); kp[a].koy(x, ALT); kapYuz(a); u.kaldir(); efekt('birak'); if (altta && altta !== a) void eve(altta); altta = a;
    if (dolu[a] && a !== 'sepet') { tepki(yuz(kp[a])); sicrat(MUSLUK[0], ALT - b.agiz[1], 3, 1172, .5); hal(false); s.cagir(); await sor('su-kime'); return; }
    await doldur(a);
  }

  // ── dökme ──
  const NOKTA: Record<Hedef, [number, number]> = { cicek: [1236, 1046], legen: [1868, 1262], bulut: [2030, 842] };
  async function dok(a: Kap, h: Hedef, x: number, y: number, u: Ucan): Promise<void> {
    hal(true); clearTimeout(bitirSaat); const b = KAP[a], k = kp[a], r = EGIM * Math.PI / 180, lx = b.kenar[0] * Math.cos(r) - b.kenar[1] * Math.sin(r), ly = b.kenar[0] * Math.sin(r) + b.kenar[1] * Math.cos(r), [hx, hy] = NOKTA[h], dw = 282 * b.dk, dh = 336 * b.dk, dx = hx - dw * .79, dy = hy - dh; // dökülen su: dx, dy
    k.koy(x, y + b.boy * .38, 2600); u.kaldir(); if (altta === a) altta = null; const goz = k.el.querySelector<HTMLElement>('.yer-golge')!; goz.style.visibility = 'hidden';
    k.el.style.transformOrigin = `0 ${-b.boy / 2}px`; await k.git([dx + dw * .47 - lx, dy + dh * .15 - ly + b.boy / 2], 230);
    const kendi = (d0: number, d1: number, ms: number): Promise<void> => { k.el.style.rotate = d1 + 'deg'; return s.biter(k.el.animate([{ rotate: d0 + 'deg' }, { rotate: d1 + 'deg' }], { duration: ms, easing: 'ease-in-out' })); };
    const vardi = dolu[a]; await kendi(0, EGIM, 260);
    if (vardi) {
      const d = s.koy('dokum', dx, dy, b.dk, 2590), sk = .92 * b.dk, [sw, sh] = s.olcu('sicrama'); d.style.transformOrigin = '79% 0'; efekt('su'); suSesi(true); s.sahne.dataset.dok = a + '-' + h;
      await kareler(s, 170, (t) => { d.style.clipPath = `inset(0 0 ${100 - 100 * t * t}% 0)`; }); d.style.clipPath = ''; const ak = d.animate([{ transform: 'scaleX(.95)' }, { transform: 'scaleX(1.05)' }], { duration: 130, iterations: Infinity, direction: 'alternate' }), sp = s.koy('sicrama', hx - sw * sk * .5, hy - sh * sk * .72, sk, 2606); sp.animate([{ transform: 'scale(.88,.8)' }, { transform: 'scale(1.06,1.14)' }], { duration: 150, iterations: Infinity, direction: 'alternate' });
      const cikacak = a === 'cizme' && cizmeKez < 2, surpriz = cikacak ? cikar(h, [dx + dw * .5, dy]) : null; const is = sulandi(h, b.mik, cikacak); await s.bekle(b.dokme); dolu[a] = false; kapYuz(a); suSesi(false);
      ak.cancel(); sp.getAnimations().forEach((n) => n.cancel()); void sp.animate([{ transform: 'none' }, { transform: 'scale(.3,.1)' }], { duration: 200, fill: 'forwards' }); await s.biter(d.animate([{ transform: 'none' }, { transform: 'scaleX(.06)' }], { duration: 190, easing: 'ease-in', fill: 'forwards' })); d.remove(); sp.remove(); await kendi(EGIM, 0, 200); k.el.style.rotate = ''; void eve(a).then(() => { goz.style.visibility = ''; }); await surpriz; await is;
    } else { efekt('boing', .8); salla(yuz(k), 6, 360); const [tw] = [s.bekle(420)]; await tw; await kendi(EGIM, 0, 200); k.el.style.rotate = ''; void eve(a).then(() => { goz.style.visibility = ''; }); bosGeldi(h); void s.anlat(a === 'sepet' && denendi.has('sepet') ? 'su-bos' : 'su-yok').then(() => a === 'sepet' && izler.length ? birKez('su-yol') : undefined); await s.bekle(500); }
    s.sahne.dataset.dok = ''; hal(false); sonraki();
  }
  function bosGeldi(h: Hedef): void { if (h === 'legen') { efekt('ordek', .85); salla(yuz(legen), 2); } else if (h === 'cicek') salla(yuz(cicek), 5); else efekt('horul', 1.1, .6); }

  // ── kime ne kadar su geldi ──
  async function sulandi(h: Hedef, m: number, sessiz: boolean): Promise<void> {
    const de = (ad: string): void => { if (!sessiz) void s.anlat(ad); }; // çizmeden bir şey çıkarken söz onundur
    const once = su[h]; su[h] += m; await s.bekle(m === 1 ? 260 : 420);
    if (h === 'cicek') {
      const dev = m === 3 || su.cicek >= 4, eski = s.sahne.dataset.cicek; if (eski === 'dev' || (eski === 'acik' && !dev)) { tepki(yuz(cicek), 1.4); efekt('gul1', 1.3); return; }
      const e = cic(dev ? 'dev' : 'acik'); if (sapkaNerede === 'cicek') sapkaKoy('cicek'); efekt(dev ? 'boing' : 'pof', dev ? .8 : 1.2); e.animate([{ transform: 'scale(.35,.15)' }, { transform: 'scale(.9,1.18)', offset: .55 }, { transform: 'scale(1.06,.94)', offset: .78 }, { transform: 'none' }], { duration: dev ? 720 : 520, easing: 'ease-out' }); de(dev ? 'su-dev' : 'su-acti'); return;
    }
    if (h === 'legen') {
      if (su.legen < 2) { legen.poz('az'); tepki(yuz(legen), .4); efekt('ordek', .85); de('su-az'); return; }
      const tas = m === 3 || once >= 2; legen.poz('dolu'); s.sahne.dataset.legen = 'dolu'; tepki(yuz(legen), .7); efekt('ordek', 1.15); s.sonra(330, () => efekt('ordek', 1.3));
      if (tas) { tasan.style.visibility = ''; belir(tasan, 380); sicrat(2030, 1240, 9, 2000, 1.6); efekt('lap'); void legen.zipla(70, 'dolu'); if (kurNerede === 'legen') void kur1.zipla(150, 'kurbaga/kurbaga'); de('su-tasti'); } else de('su-yuzdu'); return;
    }
    if (su.bulut < 3) {
      suAlti.style.visibility = ''; suAlti.style.scale = su.bulut === 1 ? '.62' : '1'; belirSu(); bulut.poz('hapsu'); efekt('hapsu'); sicrat(1640, 900, 3, 1200, .7); if (kurNerede === 'bulut') void kur1.zipla(120, 'kurbaga/kurbaga'); s.sonra(1700, () => { if (bulut.simdi === 'hapsu') { bulut.poz('uyur'); efekt('horul', 1.1, .6); } }); if (!sessiz) void birKez('su-yagmur'); return;
    }
    suAlti.style.visibility = bulutGolge.style.visibility = 'hidden'; bulut.koy(BULUT[0], BULUT[1] + 34, 981); const ilk = bulut.simdi !== 'yuzer'; bulut.poz('yuzer'); if (sapkaNerede === 'bulut') sapkaKoy('bulut'); s.sahne.dataset.bulut = 'yuzer'; efekt('su', .9); tepki(yuz(bulut), .5); sicrat(1930, 960, 7, 1200, 1.2); if (ilk) { s.her(1500, () => { if (bulut.simdi === 'yuzer') yuz(bulut).animate([{ transform: 'none' }, { transform: 'translateX(-14px) rotate(-1deg)' }, { transform: 'translateX(10px) rotate(1deg)' }, { transform: 'none' }], { duration: 1400, easing: 'ease-in-out' }); }); de('su-horr'); }
  }
  const belirSu = (): void => { suAlti.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); };

  // ── çizmeden çıkanlar: önce kurbağa, sonra çorap, sonra yalnız su ──
  const KUR: Record<Hedef, Nokta> = { cicek: [1430, 1192], legen: [2062, 1012], bulut: [2040, 852] };
  const tepe = (h: Hedef): Nokta => h === 'cicek' ? [CICEK[0], CICEK[1] - 290 * DAL[s.sahne.dataset.cicek === 'dev' ? 'dev' : 'acik'] + 40] : h === 'legen' ? [2072, 1034] : [1742, bulut.simdi === 'yuzer' ? 742 : 748];
  function sapkaKoy(h: Hedef): void { const [x, y] = tepe(h); sapkaNerede = h; sapka.koy(x + 40, y, h === 'legen' ? 1500 : 1240); }
  /** Kurbağa indiği yerde biraz durur, sonra çiçeğin dibine zıplar; ördeğin ve Bulut'un önünü kapatmaz. */
  async function in_(): Promise<void> { if (kurNerede === 'cicek' || !kurNerede) return; kurNerede = 'cicek'; kur1.sira(2000); kur1.poz('kurbaga/kurbaga-zipla').style.scale = '-1 1'; efekt('hop'); await kur1.git(KUR.cicek, 640, 660); kur1.sira(1192); kur1.yere('kurbaga/kurbaga'); }
  async function cikar(h: Hedef, [x, y]: Nokta): Promise<void> {
    const n = ++cizmeKez; await s.bekle(330);
    if (n === 1) { s.sahne.dataset.surpriz = 'kurbaga'; kur1.koy(x, y, 2700); kur1.poz('kurbaga/kurbaga-zipla'); efekt('boing', 1.2); efekt('kurbaga'); await kur1.git(KUR[h], 620, y - 170, .4); kurNerede = h; kur1.sira(h === 'legen' ? 1490 : h === 'bulut' ? 1230 : 1192); kur1.yere('kurbaga/kurbaga'); efekt('kurbaga', 1.15); s.sonra(3200, () => void in_()); void s.anlat('su-kurbaga'); return; }
    s.sahne.dataset.surpriz = 'corap'; void in_();
    sapka.koy(x, y, 2700); efekt('hop', 1.2); const [tx, ty] = tepe(h); await sapka.git([tx + 40, ty], 640, y - 150, .4, 40); sapkaKoy(h); sapka.yere('miknatis/corap', false); efekt('pof'); void s.anlat('su-corap');
  }

  // ── sepet yolda akar ──
  function damlat(x: number, y: number): void {
    const zemin = Math.max(780, Math.min(1470, y + 150)), d = alttan('bulut/damla', x, y + 40, 2580, .8); efekt('damla', 1 + .05 * (izler.length % 4)); void firlat(s, d, 0, zemin - y - 40, 230, 0).then(() => {
      d.remove(); const uzak = x > 560 && !(x < 1016 && zemin > 990 && zemin < 1500) && !(x > 1660 && zemin > 1050) && !(x > 1540 && x < 2330 && zemin < 1010) && Math.abs(x - 1310) > 70 && !(Math.abs(x - 1430) < 150 && zemin > 950 && zemin < 1230); if (!uzak || izler.some((r) => Math.hypot(+r.dataset.x! - x, +r.dataset.y! - zemin) < 74)) { sicrat(x, zemin, 2, 2580, .3); return; }
      const c = alttan(['lale', 'papatya', 'mavi'][izler.length % 3], x, zemin, zemin, .92); c.dataset.x = String(x); c.dataset.y = String(zemin); c.style.transformOrigin = '50% 100%'; c.animate([{ transform: 'scale(.1)' }, { transform: 'scale(.9,1.2)', offset: .6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); efekt('pof', 1.3 + .06 * (izler.length % 5), .7); izler.push(c); s.sahne.dataset.iz = String(izler.length); if (izler.length > 16) izler.shift()!.remove();
    });
  }
  let jetler: HTMLElement[] = [];
  const jetKoy = (u: HTMLElement): void => { jetler = [fiskiye(u)]; };
  function akit(m: number, x: number, y: number): void {
    if (sepetSu <= 0) return; sepetSu -= m; damla += m; if (damla >= .075) { damla = 0; damlat(x, y); }
    for (const j of jetler) j.style.setProperty('--guc', String(Math.max(.3, Math.min(1, .25 + sepetSu * 1.1)))); if (sepetSu <= 0) { sepetSu = 0; dolu.sepet = false; jetler.forEach((j) => j.remove()); jetler = []; efekt('boing', .75, .7); }
  }
  s.her(90, () => { if (tt.tutulan === 'sepet' && sonYer && sepetSu > 0) akit(.028, ...sonYer); });

  // ── sıra ──
  const tamam = (): boolean => su.cicek > 0 && su.legen >= 2 && su.bulut >= 3;
  /** Her şey sulandıysa ve çocuk 9 sn bir şey yapmazsa oyun biter. */
  const bekleBitir = (): void => { clearTimeout(bitirSaat); bitirSaat = s.sonra(9000, () => { if (!mesgul && !tt.tutulan && !akiyor) void son(); }); };
  function sonraki(): void {
    if (s.bitti || !s.yasiyor) return; if (!tamam()) { s.cagir(); void sor(kaplar.some((a) => dolu[a]) ? 'su-kime' : 'su-doldur'); return; }
    const kalan = (['sepet', 'cizme'] as Kap[]).filter((a) => !denendi.has(a)); if (kalan.length && !davet) { davet = true; s.sirayla([yuz(kp[kalan[0]])]); void sor('su-davet'); bekleBitir(); return; }
    void son();
  }
  async function son(): Promise<void> {
    if (s.bitti) return; s.bitti = true; hal(true); s.sirayla([]); while (konusuyor()) await s.bekle(80); if (altta) void eve(altta); void in_(); if (sapkaNerede === 'bulut') sapka.gizle();
    bulut.koy(1900, 1002, 1002); bulut.poz('uyandi').animate([{ transform: 'scale(.9,.6)' }, { transform: 'scale(.97,1.1)', offset: .5 }, { transform: 'none' }], { duration: 480 }); s.sahne.dataset.bulut = 'uyandi'; efekt('su'); sicrat(1900, 900, 10, 1300, 1.7); if (sapkaNerede === 'bulut') { sapka.koy(1940, 606, 1240); belir(sapka.el); }
    await s.anlat('su-uyandi'); efekt('yasasin'); tepki(yuz(cicek), 1.2); void legen.zipla(60, 'dolu'); efekt('ordek', 1.2); if (cizmeKez) s.sonra(500, () => { efekt('kurbaga', 1.1); void kur1.zipla(120, 'kurbaga/kurbaga'); }); const b = s.anlat('su-bitti'); await s.bekle(900); s.tamamla(); await b;
  }

  s.elYolu = () => { if (mesgul || s.bitti) return null; const d = kaplar.find((a) => dolu[a]); return d ? [[KAP[d].ev, 1300], su.cicek ? [LEGEN[0], 1250] : CICEK] : [[KAP.kova.ev, 1300], [MUSLUK[0], 1000]]; };
  s.cagir = () => { if (s.bitti || mesgul || tt.tutulan) return; const d = kaplar.filter((a) => dolu[a]); s.sirayla((d.length ? d : kaplar).map((a) => yuz(kp[a]))); };
  const hedefte = (x: number, y: number): Hedef | null => Math.abs(x - 1310) < 215 && y > 560 && y < 1130 ? 'cicek' : x > 1640 && x < 2430 && y > 1040 ? 'legen' : x > 1530 && x < 2400 && y > 560 ? 'bulut' : null;
  const muslukta = (x: number, y: number): boolean => x > 380 && x < 1010 && y > 340 && y < 1230;
  const isikli = (h: Hedef | 'musluk' | null): void => { for (const [a, k] of [['cicek', cicek], ['legen', legen], ['bulut', bulut]] as [Hedef, Kisi][]) k.el.classList.toggle('parlak', a === h); cark.classList.toggle('parlak', h === 'musluk'); };
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => {
      if (mesgul) return null; let en: Kap | null = null, uz = 1e9; for (const a of kaplar) { const b = KAP[a], k = kp[a], dx = Math.abs(x - k.x); if (dx < b.en / 2 + 14 && y > k.y - Math.max(b.boy, 200) - 16 && y < k.y + 50 && dx < uz) { uz = dx; en = a; } }
      return tt.tutulan && en !== tt.tutulan && (hedefte(x, y) || muslukta(x, y)) ? null : en;
    },
    cizim: (a) => ({ ad: a !== 'sepet' && dolu[a as Kap] ? a + '-su' : a, en: KAP[a as Kap].en * 1.08 * s.oran, kaynak: kp[a as Kap].el }),
    tut: (a) => { clearTimeout(bitirSaat); sonYer = null; if (akiyor) { kapat(); if (a !== 'sepet') { dolu.sepet = false; sepetSu = 0; } } if (a === 'sepet' && sepetSu > 0) s.sonra(0, () => { const u = s.el.querySelector<HTMLElement>('.tutulan'); if (u && tt.tutulan === 'sepet') jetKoy(u); }); s.sirayla(dolu[a as Kap] ? [cicek, legen, bulut].map(yuz) : [cark]); },
    ust: (a, x, y) => { if (a === 'sepet') { if (sonYer) akit(Math.hypot(x - sonYer[0], y - sonYer[1]) / 1000, x, y); sonYer = [x, y]; } isikli(!a ? null : muslukta(x, y) ? 'musluk' : hedefte(x, y)); },
    birak: (q, x, y, u) => {
      const a = q as Kap, h = hedefte(x, y); jetler.forEach((j) => j.remove()); jetler = []; sonYer = null;
      if (a === 'sepet') { if (sepetSu > 0 && !muslukta(x, y)) { for (let i = 0; i < 3; i++) s.sonra(i * 90, () => damlat(x - 90 + i * 90, y)); sepetSu = 0; } if (!muslukta(x, y)) dolu.sepet = false; }
      if (muslukta(x, y)) void musluga(a, u); else if (h) void dok(a, h, x, y, u);
      else { if (altta === a && !dolu[a]) { altta = null; kp[a].koy(KAP[a].ev, EV); } void u.don().then(() => { if (a === 'sepet' && izler.length) void birKez('su-yol'); if (tamam()) sonraki(); else s.cagir(); }); }
    },
    bos: (_, x, y) => {
      if (mesgul) return; const h = hedefte(x, y); if (h === 'legen') { efekt('ordek'); salla(yuz(legen), 2); } else if (h === 'bulut') { efekt('horul', 1.1, .6); tepki(yuz(bulut), .3); } else if (h === 'cicek') { efekt('boing', 1.3, .7); salla(yuz(cicek), 5); }
      else if (muslukta(x, y) && y < 900) { carkDon(520); efekt('vana'); sicrat(MUSLUK[0], MUSLUK[1] + 30, 3, 1172, .4); if (altta && !dolu[altta]) { hal(true); void doldur(altta); } } else { const k = Math.hypot(x - kur1.x, y - kur1.y + 110); if (cizmeKez && k < 160) { efekt('kurbaga'); void kur1.zipla(110, 'kurbaga/kurbaga'); } }
    },
  });

  cic('kuru'); bulut.poz('uyur'); legen.poz('bos'); hal(true); s.sahne.dataset.legen = 'bos';
  s.her(3800, () => { if (s.basladi && !s.bitti && bulut.simdi === 'uyur' && !konusuyor()) efekt('horul', 1.1, .4); });
  return async () => {
    hal(false); await s.giris('su-basla', 'su-doldur');
  };
}
export const suGotur: Tanim = { ad: 'Su Götür', klasor: 'su', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
