import { ingilizce } from '../../src/dil/tercih';
import { efekt } from './ses';
import { belir, dokun, golgeKoy, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';
import olcu from './olcu.json';

/**
 * Hece Taşları: davula her vuruşta sudan bir taş çıkar, kafasını çıkarınca kaplumbağa olur. Lokum'a dokununca sözcüğü söyleyerek karşıya zıplar;
 * her hece bir kaplumbağa ister. Azsa kalan hece suya düşer, çoksa artan kaplumbağa Lokum'u çalıya fırlatır.
 * İlk sözcükte davul heceleri de söyler; sonrakilerde çocuk kendi böler.
 */
const SOZ = [
  { ad: 'elma', hece: ['el', 'ma'] }, { ad: 'kelebek', hece: ['ke', 'le', 'bek'] },
  { ad: 'ayakkabi', hece: ['a', 'yak', 'ka', 'bi'] }, { ad: 'ucurtma', hece: ['u', 'curt', ingilizce() ? 'kite' : 'ma'] },
];
/** GY: Lokum'un bastığı çizgi. BAS ve VAR: iki kıyıda durduğu yer. */
const GY = 870, BAS = 760, VAR = 2000, ESX = 2250, ENCOK = 5, DAVUL: Nokta = [525, 1440], CALI: Nokta = [2285, 1230], SIRT = 42;
/** Bekleyen kaplumbağalar zikzak durur, üst üste binmez. */
const bek = (i: number): Nokta => [1010 + i * 185, i % 2 ? 1240 : 1390];

function kur(s: Sayfa): () => Promise<void> {
  const kino = new Kisi(s, 'kino', ['kalk', 'vur', 'gul'], 1), lok = new Kisi(s, 'lokum', ['bekler', 'zipla', 'islak', 'sevinir'], 1);
  kino.poz('kalk'); kino.koy(...DAVUL); lok.poz('bekler'); lok.koy(BAS, GY, 1100); kino.golgeli(430); lok.golgeli(250);
  // Lokum'un gölgesi yalnız kıyıda durur; suyun, kaplumbağanın üstünde ve havada görünmez.
  const karada = (a: boolean): void => { lok.el.querySelector<HTMLElement>('.yer-golge')!.style.visibility = a ? '' : 'hidden'; };
  const kap = Array.from({ length: ENCOK }, () => {
    const k = new Kisi(s, 'kaplum', ['tas', 'bak', 'ezik'], 1), h = s.resim('halka'), [w, y] = s.olcu('halka'), o = 260 / w;
    Object.assign(h.style, { width: 260 + 'px', height: y * o + 'px', left: '-130px', bottom: -y * o * .45 + 'px' }); k.el.prepend(h); return k;
  });
  const altta = (ad: string, [x, y]: Nokta, z: number): HTMLImageElement => { const [w, h] = s.olcu(ad); return s.koy(ad, x - w / 2, y - h, 1, z); };
  golgeKoy(s, CALI[0], CALI[1] - 8, 390); const cali = altta('cali', CALI, 1230), caliDolu = altta('cali-lokum', CALI, 1231); caliDolu.style.opacity = '0';
  // Karşı kıyıdaki şeyler: alt ortasından tutturulmuş kutular.
  const esya: Record<string, HTMLDivElement> = {};
  for (const { ad } of SOZ) {
    const e = esya[ad] = document.createElement('div'); Object.assign(e.style, { left: ESX + 'px', top: GY + 12 + 'px', width: '0', height: '0', zIndex: '1050', visibility: 'hidden' }); s.sahne.append(e);
    if (ad === 'elma' || ad === 'ayakkabi') { const g = golgeKoy(s, ESX, GY + 6, ad === 'elma' ? 240 : 410); e.append(g); Object.assign(g.style, { left: -parseFloat(g.style.width) / 2 + 'px', top: -parseFloat(g.style.height) / 2 - 6 + 'px', position: 'absolute', zIndex: '-1' }); }
    for (const a of ad === 'elma' ? ['elma', 'elma-isirik'] : [ad]) { const [w, h] = s.olcu(a); Object.assign(s.resim(a, e).style, { position: 'absolute', maxWidth: 'none', width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px', transformOrigin: '50% 100%', opacity: a === ad ? '1' : '0' }); }
  }
  s.resim('su');

  let t = 0, n = 0, mesgul = true, yanlis = 0, vurus = 0, dendi = false;
  const yaz = (): void => { s.el.dataset.oyun = JSON.stringify({ t, n, mesgul }); };
  const serbest = (a: boolean): void => { mesgul = !a; yaz(); };
  const soruAd = (): string => 'he-s-' + SOZ[t].ad;
  /** İlk sözcükte ve iki yanlıştan sonra davul heceyi de söyler. */
  const kilavuz = (): boolean => t === 0 || yanlis >= 2;

  const sicrat = (x: number, y: number, olc = 1): void => {
    const [w, h] = s.olcu('su'), e = s.koy('su', x - w * olc / 2, y - h * olc * .85, olc, y + 200);
    void s.biter(e.animate([{ transform: 'translateY(30%) scale(.4,.2)', opacity: 1 }, { transform: 'scale(1.08)', opacity: 1, offset: .5 }, { transform: 'translateY(12%) scale(1.15,.7)', opacity: 0 }], { duration: 460, easing: 'ease-out' })).then(() => e.remove());
  };
  function cikar(k: Kisi, i: number): void {
    const [bx, by] = bek(i); k.poz('tas'); k.koy(bx, by); efekt('su', 1.15 + i * .08); sicrat(bx, by, .9);
    k.el.animate([{ transform: 'translateY(60px) scale(.7,.15)' }, { transform: 'translateY(-40px) scale(.94,1.12)', offset: .5 }, { transform: 'translateY(8px) scale(1.05,.93)', offset: .78 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    s.sonra(400, () => { if (kap.indexOf(k) < n && k.simdi === 'tas') { k.poz('bak'); salla(k.el, 5, 300); } });
  }
  async function dal(k: Kisi): Promise<void> {
    if (k.el.style.visibility !== 'visible') return;
    k.poz('tas'); sicrat(k.x, k.y, .7); await s.biter(k.el.animate([{ transform: 'none' }, { transform: 'translateY(-16px)', offset: .3 }, { transform: 'translateY(50px) scale(.8,.1)' }], { duration: 260, easing: 'ease-in' })); k.gizle();
  }
  const ez = (k: Kisi): void => { k.poz('ezik'); for (const e of [k.el, lok.el]) e.animate([{ translate: '0 0' }, { translate: '0 26px' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 340 }); sicrat(k.x, k.y + 14, .6); s.sonra(420, () => { if (k.simdi === 'ezik') k.poz('bak'); }); };
  const yuz = (k: Kisi, x: number, ms = 300): Promise<void> => { k.sira(GY + 40); k.poz('bak'); return k.git([x + 22, GY + 45], ms); };

  function vur(): void {
    vurus++; s.el.querySelector('.el')?.remove(); kino.poz('vur'); efekt('davul', 1 + Math.min(n, 4) * .05);
    kino.el.animate([{ transform: 'none' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 170 });
    if (n >= ENCOK) { s.sonra(150, () => { kino.poz('gul'); efekt('gul1'); }); s.sonra(850, () => kino.poz('kalk')); kap.forEach((k, i) => s.sonra(i * 60, () => salla(k.el, 6, 300))); return; }
    s.sonra(150, () => kino.poz('kalk'));
    const { ad, hece } = SOZ[t]; cikar(kap[n], n); n++; yaz();
    if (kilavuz() && n <= hece.length) { void s.anlat('he-h-' + hece[n - 1]); esya[ad].animate([{ scale: '1' }, { scale: '1.14 .92' }, { scale: '1' }], { duration: 240 }); }
    const v = vurus; s.sonra(kilavuz() && n === hece.length ? 1000 : 2000, () => { if (v !== vurus || mesgul || !n) return; s.sirayla([lok.el]); if (!dendi) { dendi = true; void s.anlat('he-dokun'); } });
  }
  /** Fazla çıkan kaplumbağaya dokununca dalar, sıra kapanır. */
  function gonder(i: number): void { vurus++; const [k] = kap.splice(i, 1); kap.push(k); n--; yaz(); efekt('lap'); void dal(k); kap.slice(0, n).forEach((q, j) => void q.git(bek(j), 220)); }

  async function gec(): Promise<void> {
    vurus++; s.el.querySelector('.el')?.remove();
    if (!n) { efekt('geri'); salla(lok.el, 6); s.sirayla([kino.el]); void s.anlat('he-bos'); return; }
    serbest(false); const { ad, hece } = SOZ[t], N = hece.length, adim = (VAR - BAS) / (N + (n > N ? 2 : 1)); lok.sira(1500); karada(false);
    for (let i = 0; i < N; i++) {
      const x = BAS + adim * (i + 1), k = i < n ? kap[i] : null; if (k) void yuz(k, x);
      const soz = s.anlat('he-h-' + hece[i]); lok.poz('zipla'); efekt('hop', 1 + i * .1); await lok.git([x, k ? GY - SIRT : GY + 80], 430, GY - 270);
      if (!k) { await dustu(x); return; }
      lok.yere('bekler'); ez(k); await Promise.race([Promise.all([soz, s.bekle(130)]), s.bekle(330)]);
    }
    if (n > N) { await firladi(kap[N], Math.min(1750, BAS + adim * (N + 1))); return; }
    void s.anlat('he-' + ad); lok.poz('zipla'); efekt('hop', 1.5); await lok.git([VAR, GY], 430, GY - 270); karada(true); lok.yere('sevinir'); await basardi();
  }
  /** Kaplumbağa yetmedi: kalan hece suya düşer. */
  async function dustu(x: number): Promise<void> {
    lok.gizle(); sicrat(x, GY + 100, 1.7); efekt('su', .75); const soz = s.anlat('he-az'); await s.bekle(240); lok.koy(x, GY + 150, 1500);
    // Beline kadar suda durur: bacakları suyun altında kalır, önünde halka döner.
    const r = lok.poz('islak'), [w, h] = s.olcu('halka'), [, lh] = s.olcu('lokum-islak'), o = 330 / w; r.style.clipPath = 'inset(-20% -10% 21% -10%)'; const hal = s.koy('halka', x - 165, GY + 150 - lh * .21 - h * o * .5, o, 1499); hal.animate([{ transform: 'scale(.95)' }, { transform: 'scale(1.06)' }, { transform: 'scale(.95)' }], { duration: 900, iterations: Infinity }); kino.poz('gul'); s.sonra(250, () => efekt('gul2'));
    await s.biter(lok.el.animate([{ transform: 'translateY(60px) scale(.8,.3)' }, { transform: 'scale(.95,1.08)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }));
    await Promise.all([s.bekle(650), Promise.race([soz, s.bekle(1900)])]); efekt('hop'); r.style.clipPath = ''; hal.remove(); sicrat(x, GY + 100, .9); await lok.git([BAS, GY], 640, GY - 340); salla(lok.el, 8, 480); efekt('su', 1.7); await s.bekle(480); await bastan();
  }
  /** Kaplumbağa arttı: Lokum'u çalıya fırlatır. */
  async function firladi(k: Kisi, x: number): Promise<void> {
    void yuz(k, x, 260); lok.poz('zipla'); efekt('hop', 1.4); await lok.git([x, GY - SIRT], 400, GY - 250); ez(k); efekt('boing'); const soz = s.anlat('he-cok');
    await lok.git([CALI[0], CALI[1] - 90], 600, 520, 1, 40); lok.gizle(); efekt('hisir'); cali.style.opacity = '0'; caliDolu.style.opacity = '1'; caliDolu.style.transformOrigin = '50% 100%'; kino.poz('gul'); s.sonra(200, () => efekt('gul2'));
    void s.biter(caliDolu.animate([{ transform: 'scale(1.12,.84)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 1100 }));
    await Promise.all([s.bekle(1150), Promise.race([soz, s.bekle(1900)])]); cali.style.opacity = '1'; caliDolu.style.opacity = '0'; salla(cali, 5); efekt('pof'); lok.koy(CALI[0], CALI[1] - 60, 1500); lok.poz('zipla'); await lok.git([BAS, GY], 860, 560); await bastan();
  }
  async function bastan(): Promise<void> {
    karada(true); lok.yere('bekler'); lok.sira(1100); kino.poz('kalk'); yanlis++; await Promise.all(kap.map(dal)); n = 0; serbest(true); s.cagir(); s.soru = soruAd(); await s.anlat('he-y-' + SOZ[t].ad);
    if (yanlis >= 3 && !mesgul && !n) { const p = s.ekranda(DAVUL[0], DAVUL[1] - 260); void s.elGoster([p[0], p[1] - 40], p); }
  }

  const tasi = async (e: HTMLElement, [x, y]: Nokta, ms: number, yay = 0): Promise<void> => {
    const x0 = parseFloat(e.style.left), y0 = parseFloat(e.style.top), kare: Keyframe[] = []; e.style.left = x + 'px'; e.style.top = y + 'px';
    for (let i = 0; i <= 14; i++) { const q = i / 14; kare.push({ transform: `translate(${(x0 - x) * (1 - q)}px,${(y0 - y) * (1 - q) - yay * 4 * q * (1 - q)}px)` }); } await s.biter(e.animate(kare, { duration: ms, easing: 'ease-in-out' }));
  };
  const cirp = (e: HTMLElement): Animation => (e.firstElementChild as HTMLElement).animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.62)' }, { transform: 'scaleX(1)' }], { duration: 260, iterations: Infinity });
  /** Karşıya varınca her şeyin kendi şakası olur. */
  async function kavus(ad: string): Promise<void> {
    const e = esya[ad];
    if (ad === 'elma') { await lok.git([ESX - 150, GY], 240); lok.poz('bekler'); efekt('ham'); const [, tam, yarim] = [...e.children] as HTMLElement[]; tam.style.opacity = '0'; yarim.style.opacity = '1'; salla(e, 9, 320); await s.bekle(380); lok.yere('sevinir', false); efekt('gegir', 1.4); return; }
    if (ad === 'kelebek') { efekt('kanat', 1.3); lok.poz('bekler'); e.style.zIndex = '1510'; await tasi(e, [lok.x, GY - s.olcu('lokum-bekler')[1] + 60], 460, 90); efekt('gul1', 1.2); await lok.zipla(50, 'bekler'); return; }
    if (ad === 'ayakkabi') { lok.sira(1040); karada(false); lok.poz('zipla'); efekt('hop'); await lok.git([ESX + 35, GY - 10], 440, GY - 360); lok.yere('sevinir'); efekt('boing', 1.2); salla(e, 7, 520); s.sonra(200, () => efekt('gul1')); await s.bekle(520); }
  }
  async function basardi(): Promise<void> {
    const { ad, hece } = SOZ[t], N = hece.length; yanlis = 0; efekt('yasasin'); s.tikSahne(1400, GY - 540, 170).animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
    if (t === SOZ.length - 1) { await ucus(); return; }
    await Promise.all([kavus(ad), s.bekle(900)]); t++; const eski = esya[ad], k = kap[N - 1]; vurus++;
    // Lokum kaplumbağanın sırtında geri döner; bu arada sıradaki şey gelir.
    lok.sira(1500); karada(false); efekt('hop'); lok.poz('zipla'); await lok.git([k.x, GY - SIRT], 380, GY - 250); lok.yere('bekler', false); ez(k); kap.forEach((q) => { if (q !== k) void dal(q); });
    void s.biter(eski.animate([{ transform: 'none', opacity: 1 }, { transform: ad === 'kelebek' ? 'translate(260px,-420px)' : 'scale(0)', opacity: ad === 'kelebek' ? 0 : 1 }], { duration: 360, fill: 'forwards' })).then(() => { eski.style.visibility = 'hidden'; });
    const soz = t === 1 ? s.anlat('he-kaplum') : Promise.resolve(); efekt('su', 1.1); s.sonra(420, () => goster(SOZ[t].ad)); await Promise.all([lok.git([BAS + 170, GY - SIRT], 900), k.git([BAS + 170, GY + 45], 900)]);
    lok.poz('zipla'); await lok.git([BAS, GY], 300, GY - 210); karada(true); lok.yere('bekler'); lok.sira(1100); await dal(k); n = 0; await Promise.race([soz, s.bekle(900)]); serbest(true); s.cagir(); await s.anlat(soruAd(), true);
  }
  function goster(ad: string): void { const e = esya[ad]; e.style.visibility = 'visible'; belir(e, 340); efekt('lap'); if (ad === 'kelebek') { e.style.top = GY - 90 + 'px'; cirp(e); } if (ad === 'ucurtma') { e.style.top = GY - 40 + 'px'; const r = e.lastElementChild as HTMLElement; r.style.transformOrigin = '50% 35%'; r.animate([{ transform: 'rotate(-6deg)' }, { transform: 'translateY(-22px) rotate(6deg)' }, { transform: 'rotate(-6deg)' }], { duration: 1700, iterations: Infinity, easing: 'ease-in-out' }); } }
  /** Son sözcük uçurtma: Lokum kuyruğuna tutunup derenin üstünde uçar, kaplumbağalar alkışlar. */
  async function ucus(): Promise<void> {
    s.bitti = true; karada(false); const e = esya.ucurtma, soz = s.anlat('he-bitti'); e.style.zIndex = '1490'; const r = e.lastElementChild as HTMLElement; r.getAnimations().forEach((q) => q.cancel()); r.style.transformOrigin = '50% 84%'; r.animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }], { duration: 1700, iterations: Infinity, easing: 'ease-in-out' }); await tasi(e, [lok.x, GY - s.olcu('lokum-sevinir')[1] + 92], 340, 60); efekt('ruzgar'); kino.poz('gul');
    kap.forEach((k, i) => { if (k.el.style.visibility === 'visible') void k.git(bek(i), 700); else cikar(k, i); s.sonra(800 + i * 130, () => { k.poz('bak'); void k.zipla(60); }); }); const u: Keyframe[] = [{ transform: 'none' }, { transform: 'translate(-330px,70px) rotate(-5deg)' }, { transform: 'translate(-760px,140px) rotate(4deg)' }, { transform: 'translate(-430px,85px) rotate(-3deg)' }, { transform: 'translate(-560px,115px)' }];
    const a = { duration: 2600, easing: 'ease-in-out', fill: 'forwards' } as const; void s.biter(e.animate(u, a)); s.sonra(400, () => efekt('gul1')); const son = s.biter(lok.el.animate(u, a)); await s.bekle(1500); s.tamamla(); await Promise.all([son, soz]);
  }

  dokun(s, (x, y) => {
    if (mesgul) return;
    const i = kap.slice(0, n).findIndex((k) => Math.abs(x - k.x) < 95 && Math.abs(y - k.y + 60) < 100); if (i >= 0) { gonder(i); return; }
    if (Math.abs(x - BAS) < 165 && y > GY - 450 && y < GY + 20 && (x > 735 || y < 850)) { void gec(); return; }
    if (Math.abs(x - DAVUL[0]) < 260 && y > 820) { vur(); return; }
    if (Math.abs(x - ESX) < 200 && y > GY - 460 && y < GY + 60) { salla(esya[SOZ[t].ad], 7); void s.anlat(soruAd(), true); return; }
    if (x > 900 && x < 1950 && y > 700) { efekt('lap'); sicrat(x, y, .5); } else efekt('al'); s.cagir();
  });
  s.elIlk = () => (mesgul ? null : [[DAVUL[0], DAVUL[1] - 260]]);
  s.cagir = () => { if (!mesgul) s.sirayla(n ? [kino.el, lok.el] : [kino.el]); };
  return async () => { yaz(); efekt('su', 1.3); goster('elma'); void lok.zipla(70, 'bekler'); s.sonra(500, () => { serbest(true); s.cagir(); }); await s.anlat('he-basla'); if (!vurus) await s.anlat(soruAd(), true); else s.soru = 'he-s-' + SOZ[t].ad; };
}
export const hece: Tanim = { ad: 'Hece Taşları', klasor: 'hece', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur: (s) => ('hece' in olcu ? kur(s) : () => {}) };
