import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Dede'nin Tezgâhı: tezgâhın ampulleri fiyat kadardır, beşerli dizilir. Tabağa konan para değeri kadar ampul yakar:
 * beşlik beş, onluk on ampul. Zile basınca eksikse Dede avucunu açar, fazlaysa üstünü verir; aynı fiyat başka paralarla da ödenir.
 */
type Deger = 1 | 5 | 10; type Oyuncak = 'topac' | 'ordek' | 'ucak';
const TUR: { alan: string; ne: Oyuncak; fiyat: number; para: Deger[] }[] = [
  { alan: 'lokum', ne: 'topac', fiyat: 3, para: [1, 1, 5, 1, 1] }, { alan: 'mino', ne: 'ordek', fiyat: 7, para: [1, 5, 1, 10, 1] }, { alan: 'kino', ne: 'ucak', fiyat: 12, para: [5, 1, 10, 1, 5, 1] },
];
/** Tezgâhın arka kenarı, üstü; kiriş (ampullerin asıldığı yer), sehpanın üstü. */
const ARKA = 917, DEDE = 1556, DEDE_YER = 1130, DEDE_BOY = .62, TABAK: Nokta = [1556, 972], ZIL: Nokta = [1130, 1022], MAL: Nokta = [2090, 1016], KIRIS = 464, SEHPA: Nokta = [1556, 1262], ALAN: Nokta = [570, 1430], PARA = 196;

/** Gösterilecek para: eksiğe sığan en büyüğü. Sığan kalmadıysa en küçüğü; Dede üstünü verir. */
export const ipucuPara = <P extends { d: number }>(l: P[], eksik: number): P | undefined => { const k = [...l].sort((a, b) => a.d - b.d); return k.filter((q) => q.d <= eksik).pop() ?? k[0]; };

function kur(s: Sayfa): () => Promise<void> {
  /** Ayağı verilen noktada duran çizim. */
  const dik = (ad: string, x: number, y: number, boy: number, z: number): HTMLImageElement => { const r = s.resim(ad, s.sahne), [w, h] = s.olcu(ad), en = w * boy / h; Object.assign(r.style, { maxWidth: 'none', width: en + 'px', height: boy + 'px', left: x - en / 2 + 'px', top: y - boy + 'px', zIndex: String(z), transformOrigin: '50% 100%' }); return r; };
  // Dede tezgâhın arkasındadır: arka kenarın altı görünmez.
  const arka = document.createElement('div'); Object.assign(arka.style, { left: DEDE - 700 + 'px', top: '0', width: '1400px', height: ARKA + 'px', overflow: 'hidden', zIndex: '6' }); s.sahne.append(arka);
  const dede: Record<string, HTMLImageElement> = {}; let yuz = 'guler'; for (const d of ['guler', 'avuc', 'sasar', 'kel']) { const [w, h] = s.olcu('dede-' + d).map((q) => q * DEDE_BOY), r = dede[d] = s.resim('dede-' + d, arka); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: 700 - w / 2 + 'px', top: DEDE_YER - h + 'px', transformOrigin: '50% 60%', opacity: d === yuz ? '1' : '0' }); }
  const poz = (d: string): void => { dede[yuz].style.opacity = '0'; dede[d].style.opacity = '1'; yuz = d; void s.biter(dede[d].animate([{ transform: 'scale(1.05,.94)' }, { transform: 'scale(.98,1.03)', offset: .5 }, { transform: 'none' }], { duration: 280 })); };
  dede.guler.animate([{ translate: '0 0' }, { translate: '0 7px' }, { translate: '0 0' }], { duration: 2000, iterations: Infinity, easing: 'ease-in-out' });
  const tabak = dik('tabak', TABAK[0], TABAK[1] + s.olcu('tabak')[1] / 2, s.olcu('tabak')[1], 12), zil = dik('zil', ...ZIL, s.olcu('zil')[1], 13), sehpa = dik('sehpa', SEHPA[0], SEHPA[1] + s.olcu('sehpa')[1] * .9, s.olcu('sehpa')[1], 40); void sehpa; tabak.classList.add('hedef');
  const alanlar = TUR.map((t) => { const k = new Kisi(s, t.alan, ['bakar', 'sevin'], 1); k.golgeli(300); k.poz('bakar'); k.koy(-340, ALAN[1], 50); return k; }); golgeKoy(s, 1556, 1392, 1700, 3); for (const a of ['ampul-yanik', 'kasket', 'para1', 'para5', 'para10', ...TUR.map((t) => t.ne), ...TUR.map((t) => 'etiket' + t.fiyat)]) s.resim(a);
  let n = 0, mesgul = true, yanlis = 0, yanan = 0, sayan = 0, mal: HTMLImageElement, etiket: HTMLImageElement, golge: HTMLImageElement, ampul: { el: HTMLDivElement; yanik: HTMLImageElement }[] = [], para: { d: Deger; el: HTMLImageElement; ev: Nokta; tabakta: boolean }[] = [];
  const toplam = (): number => para.reduce((a, p) => a + (p.tabakta ? p.d : 0), 0), fiyat = (): number => TUR[n].fiyat;
  const paraKoy = (d: Deger, [x, y]: Nokta): HTMLImageElement => { const r = dik('para' + d, x, y + PARA / 2, PARA, 60); r.style.transformOrigin = '50% 50%'; r.classList.add('masada'); return r; };
  const yerTut = (p: { el: HTMLImageElement }, [x, y]: Nokta): void => { Object.assign(p.el.style, { left: x - PARA / 2 + 'px', top: y - PARA / 2 + 'px' }); };
  function ampulDiz(): void {
    ampul.forEach((a) => a.el.remove()); const f = fiyat(), ara = 104, bosluk = 46, en = (f - 1) * ara + Math.floor((f - 1) / 5) * bosluk; yanan = 0; ampul = Array.from({ length: f }, (_, i) => { const x = DEDE - en / 2 + i * ara + Math.floor(i / 5) * bosluk, [w, h] = s.olcu('ampul-sonuk').map((q) => q * 1.15), el = document.createElement('div'); Object.assign(el.style, { left: x - w / 2 + 'px', top: KIRIS + 'px', width: w + 'px', height: h + 'px', zIndex: '8', transformOrigin: '50% 0' }); s.sahne.append(el); const koy = (ad: string): HTMLImageElement => { const r = s.resim(ad, el); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: '0', top: '0', width: w + 'px', height: h + 'px' }); return r; }; koy('ampul-sonuk'); const yanik = koy('ampul-yanik'); yanik.style.opacity = '0'; belir(el, 240, i * 45); return { el, yanik }; });
  }
  /** Ampuller teker teker yanar ya da söner; ses her ampulde biraz tizleşir. */
  async function say(): Promise<void> {
    const ben = ++sayan; for (;;) { const h = Math.min(toplam(), ampul.length); if (ben !== sayan || yanan === h) break; const yak = yanan < h, i = yak ? yanan++ : --yanan; ampul[i].yanik.style.opacity = yak ? '1' : '0'; efekt('tik', yak ? 1 + i * .07 : .8); void s.biter(ampul[i].el.animate(yak ? [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(7deg)' }, { transform: 'none' }] : [{ transform: 'rotate(-9deg)' }, { transform: 'none' }], { duration: 220 })); await s.bekle(yak ? 105 : 70); }
    if (ben === sayan && toplam() >= ampul.length && !mesgul) s.cagir();
  }
  async function musteri(): Promise<void> {
    const t = TUR[n], k = alanlar[n]; ampulDiz(); mal = dik(t.ne, ...MAL, s.olcu(t.ne)[1], 14); golge = golgeKoy(s, MAL[0], MAL[1] - 6, 230, 13); etiket = dik('etiket' + t.fiyat, MAL[0] - 262, MAL[1] + 22, s.olcu('etiket' + t.fiyat)[1], 15); belir(mal, 320, 120); belir(golge, 320, 120); belir(etiket, 320, 300); poz('guler'); efekt('kos', 1.1);
    const h = k.poz('bakar').animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 230, iterations: 4 }); await k.git(ALAN, 760); h.cancel(); const ister = s.anlat('pz-ister-' + t.ne); const ara = 1230 / t.para.length;
    para = t.para.map((d, i) => ({ d, el: paraKoy(d, [SEHPA[0] + (i - (t.para.length - 1) / 2) * ara, SEHPA[1]]), ev: [SEHPA[0] + (i - (t.para.length - 1) / 2) * ara, SEHPA[1]] as Nokta, tabakta: false })); para.forEach((p, i) => { p.el.style.visibility = 'hidden'; s.sonra(250 + i * 110, () => { p.el.style.visibility = 'visible'; void s.biter(p.el.animate([{ transform: `translate(${ALAN[0] + 120 - p.ev[0]}px,-260px) scale(.4) rotate(-200deg)` }, { transform: `translate(${(ALAN[0] + 120 - p.ev[0]) * .4}px,-330px) scale(.9) rotate(-90deg)`, offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' })).then(() => efekt('tik', .7 + p.d * .03)); }); });
    await Promise.all([s.bekle(1500), ister]); s.acilis = 'yok'; mesgul = false; s.cagir(); await s.anlat('pz-' + (n + 1), true);
  }
  // Zil, henüz tabağa inen ya da geri alınan parayı eski konumunda saymamalı.
  const ucuslar = new Set<Promise<void>>();
  function ucus(is: Promise<void>) {
    ucuslar.add(is);
    void is.finally(() => ucuslar.delete(is));
  }
  /** Zile basıldı: Dede parayı sayar. */
  async function ode(): Promise<void> {
    efekt('zil'); void s.biter(zil.animate([{ transform: 'scale(1.1,.8)' }, { transform: 'scale(.96,1.08)' }, { transform: 'none' }], { duration: 260 })); if (mesgul) return;
    mesgul = true;
    await Promise.all(ucuslar);
    if (!s.yasiyor) return;
    const t = toplam(), f = fiyat();
    await say();
    if (t < f) {
      yanlis++; poz('avuc'); salla(dede.avuc, 2, 500); efekt('tukur', .8); const sonuk = ampul.slice(yanan); sonuk.forEach((a, i) => s.sonra(i * 90, () => salla(a.el, 16, 420))); await Promise.all([s.anlat(t ? 'pz-eksik' : 'pz-bos'), s.bekle(1000)]); poz('guler'); mesgul = false; s.soru = 'pz-' + (n + 1); s.cagir(); if (yanlis >= 2) ipucu(); return;
    }
    yanlis = 0; const ust = t - f; if (ust) { poz('sasar'); efekt('gul2'); s.sonra(700, () => poz('avuc')); void s.anlat('pz-ust'); await s.bekle(800); await Promise.all(Array.from({ length: ust }, async (_, i) => { await s.bekle(i * 130); const r = paraKoy(1, [DEDE + 60, ARKA - 90]), hx = ALAN[0] + 190 + i % 3 * 26; efekt('tik', 1 + i * .08); await firlat(s, r, hx - DEDE - 60, 1190 - ARKA + 90, 620, 260, 360, .75); efekt('birak', 1.3); r.remove(); })); await s.bekle(200); }
    await satildi();
  }
  async function satildi(): Promise<void> {
    const k = alanlar[n], t = TUR[n]; poz('guler'); ampul.forEach((a, i) => s.sonra(i * 40, () => salla(a.el, 14, 500))); efekt('yasasin', 1.1); const soz = s.anlat('pz-oldu-' + t.ne); para.forEach((p, i) => { if (p.tabakta) s.sonra(i * 60, () => { void s.biter(p.el.animate([{ transform: 'none' }, { transform: `translate(${DEDE - parseFloat(p.el.style.left) - PARA / 2}px,-190px) scale(.2)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' })).then(() => p.el.remove()); }); }); void s.biter(etiket.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 220, fill: 'forwards' })).then(() => etiket.remove()); k.poz('sevin'); void k.zipla(110, 'sevin'); await s.bekle(380);
    golge.remove(); const sol = parseFloat(mal.style.left), gx = ALAN[0] + 250 - sol - mal.offsetWidth / 2;
    if (t.ne === 'topac') { efekt('cark', 1.4); void s.biter(mal.animate([{ scale: '1 1' }, { scale: '.35 1.02' }, { scale: '1 1' }], { duration: 150, iterations: 12 })); await firlat(s, mal, -480, 26, 700, 40, 0); await s.biter(mal.animate([{ transform: 'translate(-480px,26px) rotate(-12deg)' }, { transform: `translate(${gx * .75}px,-120px) rotate(10deg)`, offset: .45 }, { transform: `translate(${gx}px,${ALAN[1] - MAL[1]}px) rotate(-6deg)` }], { duration: 700, easing: 'ease-in', fill: 'forwards' })); efekt('in'); }
    else if (t.ne === 'ordek') { for (let i = 0; i < 5; i++) { efekt('ordek', 1 + i % 2 * .15); const a = -i * 190, b = -(i + 1) * 190; await s.biter(mal.animate([{ transform: `translateX(${a}px) rotate(0deg)` }, { transform: `translate(${(a + b) / 2}px,-30px) rotate(${i % 2 ? 11 : -11}deg)` }, { transform: `translateX(${b}px)` }], { duration: 240, fill: 'forwards' })); } await s.biter(mal.animate([{ transform: 'translateX(-950px)' }, { transform: `translate(${(gx - 950) / 2}px,-170px) rotate(-14deg)` }, { transform: `translate(${gx}px,${ALAN[1] - MAL[1]}px)` }], { duration: 480, easing: 'ease-in', fill: 'forwards' })); efekt('ordek', .8); }
    else { // Uçak Dede'nin kasketini kapar.
      efekt('ruzgar', 1.3); mal.style.zIndex = '70'; const bx = DEDE - sol - mal.offsetWidth / 2, by = 600 - MAL[1]; await s.biter(mal.animate([{ transform: 'none' }, { transform: 'translate(120px,-170px) rotate(16deg)', offset: .35 }, { transform: `translate(${bx + 60}px,${by - 40}px) rotate(-6deg)` }], { duration: 760, easing: 'ease-in-out', fill: 'forwards' })); poz('kel'); efekt('hop', 1.4); s.sonra(260, () => efekt('gul2')); const [w, h] = s.olcu('kasket').map((q) => q * DEDE_BOY), kasket = s.koy('kasket', DEDE - 75 - w / 2, 560 - mal.offsetHeight * .72 - h * .7, DEDE_BOY, 71), son = { duration: 900, easing: 'ease-in-out', fill: 'forwards' } as const;
      void s.biter(kasket.animate([{ transform: 'none' }, { transform: `translate(-430px,-90px) rotate(-10deg)`, offset: .5 }, { transform: `translate(${ALAN[0] + 40 - DEDE - 60}px,240px) rotate(6deg)` }], son)); await s.biter(mal.animate([{ transform: `translate(${bx + 60}px,${by - 40}px) rotate(-6deg)` }, { transform: `translate(${bx - 370}px,${by - 130}px) rotate(-10deg)`, offset: .5 }, { transform: `translate(${ALAN[0] + 40 - sol - mal.offsetWidth / 2}px,${by + 200}px) rotate(6deg)` }], son)); for (const e of [kasket, mal]) e.animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 700, iterations: Infinity, easing: 'ease-in-out' });
    }
    await soz; if (n === TUR.length - 1) { s.bitti = true; void k.zipla(130, 'sevin').then(() => k.zipla(100)); const b = s.anlat('pz-bitti'); efekt('yasasin'); para.forEach((p) => { if (!p.tabakta) salla(p.el, 10); }); await s.bekle(1000); s.tamamla(); await b; return; }
    para.forEach((p) => { if (!p.tabakta) void s.biter(p.el.animate([{ transform: 'none' }, { transform: `translate(${ALAN[0] - p.ev[0]}px,-200px) scale(.2)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' })).then(() => p.el.remove()); }); efekt('kos'); const m = mal; void s.biter(m.animate([{ translate: '0 0' }, { translate: '-1250px 0' }], { duration: 900, easing: 'ease-in', fill: 'forwards' })).then(() => m.remove()); await k.git([-360, ALAN[1]], 800); k.gizle(); n++; await musteri();
  }
  function ipucu(): void { const eksik = fiyat() - toplam(), p = ipucuPara(para.filter((q) => !q.tabakta), eksik); if (!p) return; p.el.classList.remove('masada'); p.el.classList.add('ipucu'); s.sonra(2100, () => { p.el.classList.remove('ipucu'); p.el.classList.add('masada'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(...p.ev), s.ekranda(...TABAK)); }
  /** Tabaktaki paralar üst üste binmeden yayılır. */
  const YER: Nokta[] = [[-150, -26], [20, -44], [160, -20], [-70, 26], [90, 30], [0, -10]], tabakYeri = (p: { d: Deger }): Nokta => { const i = para.filter((q) => q.tabakta && q !== p).length; return [TABAK[0] + YER[i % 6][0], TABAK[1] + YER[i % 6][1] - 8]; };
  async function kon(i: number, u: Ucan): Promise<void> { const p = para[i], y = p.tabakta ? null : tabakYeri(p); if (!y) { void u.don(); return; } await u.git(...y, .72, 130); u.kaldir(); p.tabakta = true; yerTut(p, y); p.el.style.scale = '.72'; p.el.style.zIndex = String(20 + para.filter((q) => q.tabakta).length); p.el.classList.remove('tutuldu', 'masada'); efekt('tik', .7); void s.biter(tabak.animate([{ transform: 'none' }, { transform: 'scale(1.04,.86)' }, { transform: 'none' }], { duration: 200 })); void say(); }
  async function geri(i: number, u: Ucan): Promise<void> { const p = para[i]; await u.git(...p.ev, 1, 160); u.kaldir(); p.tabakta = false; yerTut(p, p.ev); p.el.style.scale = ''; p.el.style.zIndex = '60'; p.el.classList.remove('tutuldu'); p.el.classList.add('masada'); efekt('birak'); void say(); }
  const zilde = (x: number, y: number): boolean => Math.hypot(x - ZIL[0], y - ZIL[1] + 70) < 165;
  new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; const l = para.map((p, i): [number, number] => [Math.hypot(x - parseFloat(p.el.style.left) - PARA / 2, y - parseFloat(p.el.style.top) - PARA / 2) - (p.tabakta ? Number(p.el.style.zIndex) : 0), i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 125 && !zilde(x, y) ? String(l[1]) : null; },
    cizim: (i) => ({ ad: 'para' + para[+i].d, en: PARA * 1.08 * s.oran, kaynak: para[+i].el, kalk: .55 }),
    tut: (i) => { s.sahne.classList.add('tutuyor'); void s.anlat('pz-lira' + para[+i].d); },
    ust: (i, x, y) => { if (!i) s.sahne.classList.remove('tutuyor'); tabak.classList.toggle('ustunde', !!i && Math.abs(x - TABAK[0]) < 380 && Math.abs(y - TABAK[1]) < 190); },
    birak: (i, x, y, u) => { const ustte = y < 1150 && y > 520 && Math.abs(x - TABAK[0]) < 560, p = para[+i]; if (ustte && !p.tabakta) ucus(kon(+i, u)); else if (!ustte && p.tabakta) ucus(geri(+i, u)); else void u.don(); },
    bos: (_, x, y) => { if (zilde(x, y)) { void ode(); return; } if (mesgul) return; if (Math.abs(x - DEDE) < 230 && y < ARKA && y > 530) { salla(dede[yuz], 3); efekt('gul2', .8); } else if (Math.abs(x - MAL[0]) < 210 && y < MAL[1] + 30 && y > MAL[1] - 380) { salla(mal, 8); efekt('hop'); } else if (Math.abs(x - ALAN[0]) < 210) { salla(alanlar[n].el, 4); efekt('gul1', 1.3); } s.cagir(); },
  });
  s.cagir = () => { if (mesgul) return; if (toplam() >= fiyat()) s.sirayla([zil]); else s.sirayla(para.filter((p) => !p.tabakta).map((p) => p.el)); };
  return async () => { s.acilis = 'sozlu'; salla(dede.guler, 2, 500); await Promise.all([s.anlat('pz-basla'), s.bekle(900)]); await musteri(); };
}
export const pazar: Tanim = { ad: "Dede'nin Tezgâhı", klasor: 'pazar', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .6, kur };
