import { efekt } from './ses';
import { belir, firlat, golgeKoy, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Kafiyeli Sihir: şapkadan bir eşya çıkar; çocuk adının sonu ona benzeyeni şapkaya atar, eşya öbürüne dönüşür.
 * Tutulan her eşya adını söyler. Uymayan şeyde şapka öksürüp geri tükürür, Zıpzıp'ın kulağından konfeti çıkar.
 */
interface Tur { kaynak: string; es: string; secenek: string[] }
const TUR: Tur[] = [
  { kaynak: 'tabak', es: 'kabak', secenek: ['kasik', 'kabak', 'elma'] },
  { kaynak: 'cicek', es: 'bocek', secenek: ['bocek', 'muz', 'sapka'] },
  { kaynak: 'bal', es: 'dal', secenek: ['ekmek', 'ari', 'dal', 'kasik'] },
  { kaynak: 'balon', es: 'pantolon', secenek: ['ucurtma', 'pantolon', 'yelek', 'gomlek'] },
  { kaynak: 'kaz', es: 'saz', secenek: ['yumurta', 'davul', 'ari', 'saz'] },
];
/** Sıranın üstü, Zıpzıp, masa ile Lokum; ağız şapkanın açık yanının ortası ile yarı genişlikleri. */
const SIRA = 1300, ZIP: Nokta = [815, 1175], MASA: Nokta = [1360, 1200], LOKUM: Nokta = [1960, 1195], AGIZ = { x: 1360, y: 555, rx: 131, ry: 34 }, RAF: Nokta[] = [[2300, 1185], [2300, 1050], [430, 1110], [385, 1300]];

function kur(s: Sayfa): () => Promise<void> {
  /** Ayağı verilen noktada duran çizim. */
  const dik = (ad: string, x: number, y: number, boy: number, z: number, e: HTMLElement = s.sahne): HTMLImageElement => { const r = s.resim(ad, e), [w, h] = s.olcu(ad), en = w * boy / h; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: en + 'px', height: boy + 'px', left: x - en / 2 + 'px', top: y - boy + 'px', zIndex: String(z), transformOrigin: '50% 100%' }); return r; };
  /** Eşyanın sahnedeki boyu: ne çok yüksek ne çok geniş. */
  const boyu = (ad: string, enCok: number): number => { const [w, h] = s.olcu(ad); return w / h < .4 ? enCok * 1.35 : Math.min(enCok, enCok * 1.12 * h / w); };
  const masa = dik('masa', ...MASA, s.olcu('masa')[1], 20), sapka = dik('sihir-sapkasi', AGIZ.x, MASA[1] - s.olcu('masa')[1] + 88, s.olcu('sihir-sapkasi')[1], 24); void masa;
  const zip = new Kisi(s, 'zipzip', ['asa', 'sevin', 'sasar', 'dans'], 1), lokum = new Kisi(s, 'lokum', ['bakar', 'alkis'], 1); golgeKoy(s, MASA[0], MASA[1] - 14, 520, 19); zip.golgeli(400, -40); lokum.golgeli(480, 0, -6); zip.poz('asa'); zip.koy(...ZIP, 22); lokum.poz('bakar'); lokum.koy(...LOKUM, 22);
  // Perdenin önündeki boş duvar: ipten sarkan sahne yıldızları; sihir tutunca sallanırlar.
  const susler = ([[1120, 330, 120], [1700, 420, 150], [1925, 300, 105], [2170, 455, 130], [465, 500, 110]] as [number, number, number][]).map(([x, y, b], i) => { const e = dik('yildiz', x, y + b / 2, b, 5); e.style.rotate = [-10, 8, -6, 12, 9][i] + 'deg'; return e; });
  // Şapkanın içi: çizim ağzın ön kenarında kesilir, böylece içinden çıkıyor görünür.
  const agiz = document.createElement('div'); Object.assign(agiz.style, { left: AGIZ.x - 420 + 'px', top: AGIZ.y - 640 + 'px', width: '840px', height: 640 + AGIZ.ry + 'px', zIndex: '26', pointerEvents: 'none', clipPath: `path('M 0 0 H 840 V 640 H ${420 + AGIZ.rx} A ${AGIZ.rx} ${AGIZ.ry} 0 0 1 ${420 - AGIZ.rx} 640 H 0 Z')` }); s.sahne.append(agiz);
  for (const t of TUR) for (const a of [t.kaynak, t.es, ...t.secenek]) s.resim(a); for (const a of ['yildiz', 'konfeti', 'kaz-calar']) s.resim(a);
  let n = 0, mesgul = true, yanlis = 0, kaynak: HTMLImageElement | null = null, esya: { ad: string; el: HTMLImageElement; x: number; golge: HTMLImageElement }[] = [];
  /** Şapkanın içinden bir eşya yükselir; dibi içeride kalır. */
  async function cikar(ad: string): Promise<HTMLImageElement> { const b = boyu(ad, 300), r = dik(ad, 420, 640 + b * .14, b, 1, agiz); efekt('hop', 1.1); void s.biter(sapka.animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'scale(.95,1.08)' }, { transform: 'none' }], { duration: 360 })); await s.biter(r.animate([{ transform: `translateY(${b + 40}px)` }, { transform: 'translateY(-46px)', offset: .65 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' })); return r; }
  const bat = async (r: HTMLImageElement): Promise<void> => { await s.biter(r.animate([{ transform: 'none' }, { transform: 'translateY(-40px)', offset: .3 }, { transform: `translateY(${r.offsetHeight + 60}px)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' })); r.remove(); };
  /** Ağızdan yıldızlar saçılır. */
  function sac(ad: 'yildiz' | 'konfeti', x: number, y: number, adet: number, boy: number): void { for (let i = 0; i < adet; i++) { const [w, h] = s.olcu(ad), o = boy / h, r = s.koy(ad, x - w * o / 2, y - boy / 2, o, 60), a = Math.PI * (.12 + .76 * (adet === 1 ? .5 : i / (adet - 1))); void s.biter(r.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 270}px,${-Math.sin(a) * 250}px) scale(1) rotate(${i % 2 ? 160 : -160}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * 330}px,${-Math.sin(a) * 180}px) scale(.3) rotate(260deg)`, opacity: 0 }], { duration: 760, easing: 'ease-out' })).then(() => r.remove()); } }
  const adi = (ad: string): string => 'kf-' + ad, soru = (): string => 'kf-soru-' + TUR[n].kaynak;
  async function turKur(): Promise<void> {
    const t = TUR[n], k = t.secenek.length, ara = k === 3 ? 420 : 390; zip.poz('asa'); lokum.poz('bakar'); void s.biter(zip.el.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 420 })); sac('yildiz', AGIZ.x, AGIZ.y - 40, 5, 90); efekt('tik', 1.6);
    kaynak = await cikar(t.kaynak); esya = t.secenek.map((ad, i) => { const x = 1360 + (i - (k - 1) / 2) * ara, el = dik(ad, x, SIRA, boyu(ad, 235), 80), golge = golgeKoy(s, x, SIRA - 6, el.offsetWidth * .95, 79); el.classList.add('masada'); belir(el, 300, i * 110); belir(golge, 300, i * 110); s.sonra(i * 110, () => efekt('pof', 1.3 + i * .1)); return { ad, el, x, golge }; });
    mesgul = false; s.sonra(700, () => s.cagir()); await s.anlat(soru(), true);
  }
  async function dogru(i: number, u: Ucan): Promise<void> {
    mesgul = true; yanlis = 0; const t = TUR[n]; esya[i].el.style.visibility = 'hidden'; esya[i].golge.style.visibility = 'hidden'; await u.git(AGIZ.x, AGIZ.y - 60, .72, 200); u.kaldir(); efekt('in', 1.2); lokum.poz('bakar'); zip.yere('asa', false); if (kaynak) await bat(kaynak); kaynak = null;
    efekt('cark', 1.3); void s.biter(sapka.animate([{ transform: 'none' }, { transform: 'rotate(-9deg) scale(1.06,.94)' }, { transform: 'rotate(9deg) scale(.94,1.06)' }, { transform: 'rotate(-9deg) scale(1.08,.92)' }, { transform: 'none' }], { duration: 620 })); const soz = s.anlat('kf-sihir-' + t.kaynak); await s.bekle(620); efekt('pof'); sac('yildiz', AGIZ.x, AGIZ.y - 60, 7, 110);
    if (n === TUR.length - 1) { await bitir(soz); return; }
    susler.forEach((e) => salla(e, 14, 700)); const r = await cikar(t.es); zip.poz('sevin'); lokum.poz('alkis'); efekt('yasasin', 1.15); void zip.zipla(80, 'sevin'); await sonuc(t.es, r); await soz; esya.forEach((e) => { e.golge.remove(); void s.biter(e.el.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 200, fill: 'forwards' })).then(() => e.el.remove()); }); await s.bekle(240); n++; await turKur();
  }
  /** Dönüşen eşya şapkadan çıkar, kendi şakasını yapar ve arkaya dizilir. */
  async function sonuc(ad: string, r: HTMLImageElement): Promise<void> {
    const b = r.offsetHeight, e = dik(ad, AGIZ.x, AGIZ.y + b * .16, b, 62), tasi = async (x: number, y: number, ms: number, yay: number, aci = 0): Promise<void> => { await firlat(s, e, x - parseFloat(e.style.left) - e.offsetWidth / 2, y - parseFloat(e.style.top) - b, ms, yay, aci); e.getAnimations().forEach((q) => q.cancel()); Object.assign(e.style, { left: x - e.offsetWidth / 2 + 'px', top: y - b + 'px' }); }; r.remove(); await s.bekle(260);
    if (ad === 'kabak') { const bas = ZIP[1] - s.olcu('zipzip-sevin')[1] + 120; await tasi(ZIP[0], bas, 460, 160); efekt('gum', 1.3); zip.poz('sasar'); salla(e, 9, 500); s.sonra(200, () => efekt('gul1')); await s.bekle(620); zip.poz('sevin'); }
    else if (ad === 'bocek') { efekt('kanat'); for (const [x, y] of [[1700, 480], [LOKUM[0] - 20, LOKUM[1] - 525]] as Nokta[]) { const c = e.animate([{ scale: '1 1' }, { scale: '.55 1.06' }, { scale: '1 1' }], { duration: 190, iterations: Infinity }); await tasi(x, y, 430, 60, 0); c.cancel(); } efekt('gul2'); salla(e, 10, 400); await s.bekle(420); }
    else if (ad === 'dal') { efekt('ip', 1.2); await s.biter(e.animate([{ transform: 'none' }, { transform: 'scale(1.1,1.7)' }, { transform: 'scale(1.05,1.55)' }, { transform: 'none' }], { duration: 760 })); efekt('hisir'); }
    else if (ad === 'pantolon') { for (const x of [1560, 1690]) { efekt('boing', x === 1560 ? 1 : 1.2); await tasi(x, 1165, 400, 200, 0); void s.biter(e.animate([{ transform: 'scale(1.16,.8)' }, { transform: 'none' }], { duration: 200 })); } efekt('gul1'); salla(e, 12, 420); await s.bekle(420); }
    e.style.zIndex = '15'; const [x, y] = RAF[n]; await tasi(x, y, 420, 120, 0); efekt('in'); golgeKoy(s, x, y - 4, 190, 14); e.style.scale = '.72'; void s.biter(e.animate([{ scale: '.86 .6' }, { scale: '.72' }], { duration: 220 }));
  }
  async function bitir(soz: Promise<void>): Promise<void> {
    s.bitti = true; const b = boyu('kaz-calar', 385), kaz = dik('kaz-calar', 420, 640 + b * .14, b, 1, agiz); efekt('ordek', .8); await s.biter(kaz.animate([{ transform: `translateY(${b + 40}px)` }, { transform: 'translateY(-50px)', offset: .65 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })); esya.forEach((e) => { e.el.classList.remove('masada', 'ipucu'); if (e.el.style.visibility !== 'hidden') salla(e.el, 8, 700); });
    void s.biter(kaz.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 520, iterations: 5 })); susler.forEach((e, i) => s.sonra(i * 90, () => salla(e, 16, 2200))); zip.poz('dans'); lokum.poz('alkis'); void (async () => { for (let i = 0; i < 4; i++) await zip.git([ZIP[0] + (i % 2 ? 0 : 60), ZIP[1]], 330, ZIP[1] - 60); })(); for (let i = 0; i < 6; i++) s.sonra(i * 220, () => efekt('ip', [1, 1.25, 1.5, 1.25, 1.5, 2][i]));
    await soz; const z = s.anlat('kf-bitti'); efekt('yasasin'); sac('konfeti', AGIZ.x, AGIZ.y - 200, 3, 240); await s.bekle(1100); s.tamamla(); await z;
  }
  async function olmaz(i: number, u: Ucan): Promise<void> {
    mesgul = true; yanlis++; const e = esya[i], b = e.el.offsetHeight; await u.git(AGIZ.x, AGIZ.y - 40, .6, 200); u.kaldir(); e.el.style.visibility = 'hidden'; efekt('in', .8); await s.bekle(160);
    zip.poz('sasar'); efekt('tukur', .8); s.sonra(220, () => efekt('tukur', 1.1)); await s.biter(sapka.animate([{ transform: 'none' }, { transform: 'scale(1.16,.74)' }, { transform: 'scale(.9,1.14)' }, { transform: 'scale(1.14,.78)' }, { transform: 'scale(.92,1.12)' }, { transform: 'none' }], { duration: 460 })); sac('konfeti', ZIP[0] + 90, ZIP[1] - s.olcu('zipzip-sasar')[1] + 90, 1, 200); efekt('pof', 1.4);
    e.el.style.visibility = 'visible'; e.el.style.zIndex = '90'; const [dx, dy] = [AGIZ.x - e.x, AGIZ.y - 60 - (SIRA - b / 2)]; await s.biter(e.el.animate(Array.from({ length: 13 }, (_, q) => { const t = q / 12; return { transform: `translate(${dx * (1 - t)}px,${dy * (1 - t) - 170 * 4 * t * (1 - t)}px) rotate(${360 * t}deg) scale(${.6 + .4 * t})` }; }), { duration: 560 })); e.el.style.zIndex = '80'; efekt('lap'); salla(e.el, 8, 300); s.sonra(120, () => efekt('gul2')); salla(lokum.el, 3);
    await Promise.all([Promise.race([s.anlat(yanlis > 1 ? 'kf-ipucu-' + TUR[n].kaynak : 'kf-olmaz'), s.bekle(3200)]), s.bekle(900)]); zip.poz('asa'); mesgul = false; s.soru = soru(); s.cagir();
    if (yanlis >= 2) { const q = esya.find((k) => k.ad === TUR[n].es)!; q.el.classList.remove('masada'); q.el.classList.add('ipucu'); s.sonra(2100, () => { q.el.classList.remove('ipucu'); q.el.classList.add('masada'); }); if (yanlis >= 3) void s.elGoster(s.ekranda(q.x, SIRA - 110), s.ekranda(AGIZ.x, AGIZ.y)); }
  }
  const sapkada = (x: number, y: number): boolean => Math.abs(x - AGIZ.x) < 330 && y > AGIZ.y - 340 && y < MASA[1] - 170;
  new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul) return null; const l = esya.map((e, i): [number, number] => [Math.hypot(x - e.x, (y - SIRA + 105) * .9), i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 185 ? String(l[1]) : null; },
    cizim: (i) => ({ ad: esya[+i].ad, en: esya[+i].el.offsetWidth * 1.1 * s.oran, kaynak: esya[+i].el }),
    tut: (i) => { sapka.classList.add('hedef'); s.sahne.classList.add('tutuyor'); void s.anlat(adi(esya[+i].ad)); },
    ust: (i, x, y) => { if (!i) s.sahne.classList.remove('tutuyor'); sapka.classList.toggle('ustunde', !!i && sapkada(x, y)); },
    birak: (i, x, y, u) => { if (!sapkada(x, y)) { void u.don(); return; } if (esya[+i].ad === TUR[n].es) void dogru(+i, u); else void olmaz(+i, u); },
    bos: (_, x, y) => { if (mesgul) return; if (sapkada(x, y) && kaynak) { salla(kaynak, 6); void s.anlat(adi(TUR[n].kaynak)); } else if (Math.abs(x - ZIP[0]) < 200) { salla(zip.el, 4); efekt('gul1', 1.3); } else if (Math.abs(x - LOKUM[0]) < 200) { salla(lokum.el, 4); efekt('gul2', 1.3); } s.cagir(); },
  });
  s.cagir = () => { if (!mesgul) s.sirayla(esya.map((e) => e.el)); };
  return async () => { s.acilis = 'sozlu'; zip.yere('asa', false); await Promise.all([s.anlat('kf-basla'), s.bekle(900)]); s.acilis = 'yok'; await turKur(); };
}
export const kafiye: Tanim = { ad: 'Kafiyeli Sihir', klasor: 'kafiye', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
