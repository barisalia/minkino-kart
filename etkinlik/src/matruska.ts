import { efekt } from './ses';
import { golgeKoy, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';
import { surukle } from './kumiz';
import olcu from './olcu.json';

/**
 * İç İçe Bebekler: her bebek alt ve üst iki yarımdır. Bir bebek, yalnız kendinden bir boy büyüğünün içine tam oturur;
 * büyük olan ağza sıkışıp fırlar, çok küçük olan içeride tıngırdayıp geri çıkar. İkinci turda Kino ve Mino takımları karışıktır.
 * Sonunda hepsi açılır, sıraya dizilir; en küçüğünden minik Lokum çıkar.
 */
interface Bebek { ad: string; takim: number; boy: number; en: number; x: number; y: number; el: HTMLDivElement; ust: HTMLImageElement; agiz: HTMLImageElement; g: HTMLImageElement; ic: Bebek | null; kap: Bebek | null }
/** [çizim, takım, boy]; soldan sağa duruş sırası. */
const TUR: [string, number, number][][] = [
  [['babaanne', 0, 440], ['kino', 0, 270], ['baba', 0, 630], ['anne', 0, 350], ['dede', 0, 530]],
  [['mino', 1, 370], ['kino', 0, 560], ['kino', 0, 290], ['mino', 1, 500], ['kino', 0, 420], ['mino', 1, 245]],
];
const SOL = 775, SAG = 2375, YER: Nokta = [575, 1330];

function kur(s: Sayfa): () => Promise<void> {
  const nine = new Kisi(s, 'babaanne', ['bekler', 'sevinir', 'sasir'], 1); nine.poz('bekler'); nine.koy(...YER, 500); nine.golgeli(330); nine.poz('sevinir').style.translate = '29px 0'; nine.poz('bekler');
  for (const a of ['puf', 'lokum']) s.resim(a);
  let n = 0, mesgul = true, yanlis = 0, oynadi = false, hepsi: Bebek[] = [];
  const disarda = (): Bebek[] => hepsi.filter((b) => !b.kap), dip = (b: Bebek): Bebek => (b.ic ? dip(b.ic) : b);
  /** Takımında boyca sırası; 0 en büyüğü. */
  const sira = (b: Bebek): number => hepsi.filter((q) => q.takim === b.takim && q.boy > b.boy).length;
  const yaz = (): void => { s.el.dataset.oyun = JSON.stringify({ n, mesgul, bebek: disarda().map((b) => ({ ad: b.ad, takim: b.takim, boy: b.boy, sira: sira(b), dip: sira(dip(b)), x: b.x, y: b.y - b.boy * .45 })) }); };
  const serbest = (a: boolean): void => { mesgul = !a; yaz(); };
  const oynat = (e: HTMLElement, kare: Keyframe[], ms: number, easing = 'ease-out', fill: FillMode = 'none'): Promise<void> => s.biter(e.animate(kare, { duration: ms, easing, fill }));

  /** Bebek: ağız (arkada), içindeki, alt yarım (önde), üst yarım. Yarımlar aynı çizimin dikiş yerinden kesilmiş iki parçasıdır. */
  function yap([ad, takim, boy]: [string, number, number]): Bebek {
    const [uw, uh] = s.olcu(ad + '-ust'), [aw, ah] = s.olcu(ad + '-alt'), H = s.olcu(ad + '-tam')[1], o = boy / H, el = document.createElement('div'); Object.assign(el.style, { left: '0', top: '0', width: '0', height: '0', visibility: 'hidden' }); s.sahne.append(el);
    const koy = (a: string, w: number, h: number, alt: number, z: number): HTMLImageElement => { const r = s.resim(a, el); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', top: -(alt + h) * o + 'px', zIndex: String(z), transformOrigin: '50% 100%' }); return r; };
    const kavis = uh + ah - H, agiz = koy('agiz', aw * .985, kavis * 2, ah - kavis, 1); koy(ad + '-alt', aw, ah, 0, 3); const ust = koy(ad + '-ust', uw, uh, H - uh, 4); return { ad, takim, boy, en: Math.max(uw, aw) * o, x: 0, y: 0, el, ust, agiz, g: golgeKoy(s, 0, 0, Math.max(uw, aw) * o * .98, 490), ic: null, kap: null };
  }
  /** Bebeğin gölgesi halıda, bebeğin yerinde durur: bebek kalkınca küçülür, gidince ya da başkasının içine girince kaybolur. */
  const golge = (b: Bebek, o: number): void => { Object.assign(b.g.style, { left: b.x - parseFloat(b.g.style.width) / 2 + 'px', top: b.y - 8 - parseFloat(b.g.style.height) / 2 + 'px', visibility: o ? 'visible' : 'hidden', transform: `scale(${o})` }); };
  const koy = (b: Bebek, x: number, y: number): void => { b.x = x; b.y = y; Object.assign(b.el.style, { left: x + 'px', top: y + 'px', zIndex: String(Math.round(y)), visibility: 'visible', transform: '' }); };
  const kapak = (b: Bebek): string => `translate(${b.en * .3}px,${-b.boy * .62}px) rotate(16deg)`;
  async function ac(b: Bebek, ms = 200): Promise<void> { efekt('tik', 1.5); const k = kapak(b); b.ust.style.transform = k; await oynat(b.ust, [{ transform: 'none' }, { transform: k + ' scale(1.05)', offset: .75 }, { transform: k }], ms); }
  async function kapat(b: Bebek, ms = 170): Promise<void> { const k = b.ust.style.transform; b.ust.style.transform = ''; await oynat(b.ust, [{ transform: k }, { transform: 'none' }], ms, 'ease-in'); efekt('birak', 1.2); void oynat(b.el, [{ transform: 'scale(1.07,.91)' }, { transform: 'scale(.96,1.05)' }, { transform: 'none' }], 260); }
  const simdiki = (b: Bebek): DOMMatrix => new DOMMatrix(getComputedStyle(b.el).transform);
  /** Bebek, bulunduğu noktadan (sürüklenmiş ya da havada) kendi yerine yay çizerek döner. */
  async function don(b: Bebek, ms = 380, yay = 170, aci = 0): Promise<void> {
    golge(b, 0); const m = simdiki(b), kare: Keyframe[] = []; b.el.style.transform = ''; for (let i = 0; i <= 14; i++) { const t = i / 14; kare.push({ transform: `translate(${m.e * (1 - t)}px,${m.f * (1 - t) - yay * 4 * t * (1 - t)}px) rotate(${aci * t}deg)` }); }
    await oynat(b.el, kare, ms, 'linear'); golge(b, 1); b.el.style.zIndex = String(Math.round(b.y)); efekt('birak'); void oynat(b.el, [{ transform: 'scale(1.1,.88)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], 260);
  }
  const zincir = (b: Bebek): Bebek[] => (b.ic ? [b, ...zincir(b.ic)] : [b]);
  /** İçteki bebeğin ağzının sahnedeki yüksekliği. */
  const agizY = (b: Bebek, h: Bebek): number => b.y - zincir(b).slice(0, zincir(b).indexOf(h)).reduce((t, q) => t + q.boy * .025, 0) - h.boy * .5;
  /** Sürüklenen bebeği, büyüğün ağzının üstüne getirir. */
  async function agzina(a: Bebek, b: Bebek, y: number, ms: number): Promise<void> { golge(a, 0); const m = simdiki(a), t = `translate(${b.x - a.x}px,${y - a.y}px)`; a.el.style.zIndex = '1900'; a.el.style.transform = t; await oynat(a.el, [{ transform: `translate(${m.e}px,${m.f}px)` }, { transform: t }], ms, 'ease-in-out'); }
  /** a, b'nin alt yarımının içine iner: artık b'nin parçasıdır. */
  async function iceri(a: Bebek, b: Bebek): Promise<void> { const y0 = -b.boy * .5 - 40; b.el.append(a.el); Object.assign(a.el.style, { left: '0', top: -b.boy * .025 + 'px', zIndex: '2', transform: '' }); efekt('in'); await oynat(a.el, [{ transform: `translateY(${y0}px)` }, { transform: 'translateY(14px)', offset: .8 }, { transform: 'none' }], 190, 'ease-in'); }
  /** İçerideki bebek, b'nin ağzından (y) yeniden sahneye çıkar. */
  function disari(a: Bebek, b: Bebek, y = b.y - b.boy * .5): void { s.sahne.append(a.el); Object.assign(a.el.style, { left: a.x + 'px', top: a.y + 'px', zIndex: '1900', visibility: 'visible', transform: `translate(${b.x - a.x}px,${y - a.y}px)` }); }
  function puf(x: number, y: number, en: number): void { const [w, h] = s.olcu('puf'), o = en / w, e = s.koy('puf', x - en / 2, y - h * o / 2, o, 2000); void oynat(e, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .5 }, { transform: 'scale(1.25)', opacity: 0 }], 460).then(() => e.remove()); }

  async function dene(a: Bebek, b: Bebek): Promise<void> {
    serbest(false); oynadi = true; const hedef = dip(b), ok = a.takim === b.takim && sira(a) === sira(hedef) + 1, buyuk = a.boy >= hedef.boy, acilan = a.boy >= b.boy ? [b] : zincir(b), agiz = agizY(b, acilan[acilan.length - 1]);
    // İçinde başka bebekler varsa hepsi sırayla açılır; gelen en içtekine girer.
    acilan.forEach((q) => { q.el.style.visibility = 'visible'; }); await Promise.all([...acilan.map((q, i) => s.bekle(i * 60).then(() => ac(q))), agzina(a, b, agiz - 60, 210)]);
    const kapan = async (): Promise<void> => { for (const q of [...acilan].reverse()) { await kapat(q, 130); if (q !== b) q.el.style.visibility = 'hidden'; } };
    if (buyuk) { // ağza sığmaz
      yanlis++; const t = `translate(${b.x - a.x}px,${agiz - a.y}px)`; a.el.style.transform = t; efekt('gum', 1.7); void s.anlat('mt-buyuk'); nine.yere('sasir', false); for (let i = 0; i < 3; i++) { efekt('tik', .8 + i * .1); await oynat(a.el, [{ transform: t }, { transform: t + ` translateY(12px) rotate(${i % 2 ? 6 : -6}deg)` }, { transform: t }], 160); }
      efekt('pof'); puf(b.x, agiz - 30, a.en * 1.3); s.sonra(120, () => efekt('gul2')); await Promise.all([don(a, 560, 330, 360), s.bekle(200).then(kapan)]); yanlisBitti(a, 'mt-buyuk'); return;
    }
    await iceri(a, hedef);
    if (!ok) { // içeride boşluk kalır ya da öbür takımdandır: tıngırdar, geri çıkar
      yanlis++; await kapan(); const soz = a.takim === b.takim ? 'mt-bosluk' : 'mt-takim'; void s.anlat(soz); nine.yere('sasir', false); for (let i = 0; i < 4; i++) { efekt('tik', 1.1 + (i % 2) * .3); await oynat(b.el, [{ transform: 'none' }, { transform: `rotate(${i % 2 ? 6 : -6}deg)` }, { transform: 'none' }], 150); }
      acilan.forEach((q) => { q.el.style.visibility = 'visible'; }); await Promise.all(acilan.map((q) => ac(q, 150))); disari(a, b, agiz); efekt('boing', 1.2); await Promise.all([don(a, 480, 260, 0), s.bekle(180).then(kapan)]); yanlisBitti(a, soz); return;
    }
    a.kap = hedef; hedef.ic = a; yanlis = 0; await kapan(); a.el.style.visibility = 'hidden'; efekt('hop', 1.2); void oynat(b.el, [{ transform: 'none' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], 320); const kalan = disarda(), bitti = kalan.length === new Set(kalan.map((q) => q.takim)).size; yaz();
    if (!bitti) { if (hepsi.filter((q) => q.kap).length === 1) void s.anlat('mt-iyi'); nine.poz('bekler'); serbest(true); s.cagir(); return; } await turBitti();
  }
  function yanlisBitti(a: Bebek, soz: string): void { s.sonra(500, () => nine.poz('bekler')); serbest(true); s.cagir(); s.sonra(1700, () => { if (!mesgul && s.soru !== soz) s.soru = 'mt-' + (n + 1); }); ipucu(a); }
  /** Sıradaki doğru eş: en küçükten başlayarak dıştaki bebek ve bir boy büyüğü. */
  function es(a: Bebek): [Bebek, Bebek] | null { const l = disarda(), bul = (k: Bebek): Bebek | undefined => l.find((q) => q !== k && q.takim === k.takim && sira(k) === sira(dip(q)) + 1); const b = bul(a); if (b) return [a, b]; for (const k of [...l].sort((x, y) => x.boy - y.boy)) { const q = bul(k); if (q) return [k, q]; } return null; }
  function ipucu(a: Bebek): void {
    if (yanlis < 2) return; const e = es(a); if (!e) return; for (const [i, b] of e.entries()) s.sonra(i * 350, () => { b.el.classList.add('ipucu'); s.sonra(2050, () => b.el.classList.remove('ipucu')); });
    if (yanlis >= 3) void s.elGoster(s.ekranda(e[0].x, e[0].y - e[0].boy * .45), s.ekranda(e[1].x, e[1].y - e[1].boy * .45));
  }
  /** Dokununca bebek kapağını kaldırıp içini gösterir. En küçükler açılmaz, yalnız kıkırdar: içindeki sona saklanır. */
  async function bak(b: Bebek): Promise<void> {
    b.el.style.transform = ''; golge(b, 1); b.el.style.zIndex = String(Math.round(b.y)); if (sira(b) === hepsi.filter((q) => q.takim === b.takim).length - 1) { efekt('gul1', 1.4); salla(b.el, 7); return; }
    serbest(false); const { ic } = b; if (ic) ic.el.style.visibility = 'visible'; await ac(b); if (ic) { efekt('gul1', 1.3); await oynat(ic.el, [{ transform: 'none' }, { transform: `translateY(${-ic.boy * .16}px)` }, { transform: 'none' }], 340); } else { efekt('tukur', 1.6); await s.bekle(240); }
    await kapat(b); if (ic) ic.el.style.visibility = 'hidden'; serbest(true);
  }

  /** Bebekler halının üstüne, enlerine göre aralıklı dizilir. */
  function kurul(): void {
    hepsi = TUR[n].map(yap); const top = hepsi.reduce((t, b) => t + b.en, 0), ara = (SAG - SOL - top) / (hepsi.length - 1); let x = SOL; hepsi.forEach((b, i) => { koy(b, x + b.en / 2, i % 2 ? 1300 : 1385); x += b.en + ara; });
    hepsi.forEach((b, i) => { b.el.style.visibility = 'hidden'; golge(b, 0); s.sonra(i * 110, () => { s.sonra(230, () => { if (!b.kap && b.g.style.visibility === 'hidden' && !b.el.style.transform) golge(b, 1); }); b.el.style.visibility = 'visible'; efekt('birak', .9 + i * .08); void oynat(b.el, [{ transform: 'translateY(-260px)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .55 }, { transform: 'scale(1.1,.88)', offset: .7 }, { transform: 'scale(.96,1.05)', offset: .85 }, { transform: 'none' }], 480); }); });
  }
  async function turBitti(): Promise<void> {
    efekt('yasasin'); nine.yere('sevinir'); const son = n === TUR.length - 1; if (son) { await diz(); return; }
    // en büyüğün içinden bir kıkırdama gelir: içeride biri daha var
    const b = disarda()[0], soz = s.anlat('mt-oldu'); await s.bekle(450); for (let i = 0; i < 2; i++) { efekt('gul1', 1.3 + i * .2); await oynat(b.el, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], 420); await s.bekle(120); } await Promise.race([soz, s.bekle(1300)]);
    nine.poz('bekler'); efekt('hop'); for (let i = 1; i <= 3; i++) s.sonra(i * 230, () => efekt('hop', 1 + i * .08)); golge(b, 0); const x1 = 3100 - b.x, kare: Keyframe[] = []; for (let i = 0; i <= 24; i++) { const t = i / 24; kare.push({ transform: `translate(${x1 * t}px,${-Math.abs(Math.sin(t * Math.PI * 4)) * 110}px)` }); } await oynat(b.el, kare, 900, 'linear', 'forwards'); hepsi.forEach((q) => { q.el.remove(); q.g.remove(); });
    n++; kurul(); await s.bekle(900); serbest(true); s.cagir(); await s.anlat('mt-2', true);
  }
  /** Son: iki büyük bebek açılır, herkes küçükten büyüğe dizilir (bitiş düğmeleri sağda, büyüklerin eteğine gelir), en küçükten minik Lokum fırlar. */
  async function diz(): Promise<void> {
    s.bitti = true; const soz = s.anlat('mt-bitti'); await s.bekle(500); const l = [...hepsi].sort((a, b) => b.boy - a.boy), top = l.reduce((t, b) => t + b.en, 0), LE = s.olcu('lokum')[0], ara = (SAG - SOL - top - LE) / l.length; let x = SOL + LE + ara; const yer = new Map<Bebek, number>(); for (const b of [...l].reverse()) { yer.set(b, x + b.en / 2); x += b.en + ara; }
    const kokler = disarda(); await Promise.all(kokler.map(async (kok) => { let b: Bebek | null = kok; const x0 = kok.x; koy(kok, yer.get(kok) as number, 1370); kok.el.style.transform = `translate(${x0 - kok.x}px,0)`; await don(kok, 300, 60);
      while (b.ic) { const a: Bebek = b.ic; a.el.style.visibility = 'visible'; await ac(b, 150); a.x = yer.get(a) as number; a.y = 1370; a.kap = null; b.ic = null; disari(a, b); efekt('hop', 1.1); const kapanan: Bebek = b; await Promise.all([don(a, 330, 230), s.bekle(150).then(() => kapat(kapanan, 130))]); b = a; } }));
    // en küçük bebek kıpır kıpır: içinden minik Lokum
    const k = l[l.length - 1]; for (let i = 0; i < 2; i++) { efekt('gul1', 1.4); await oynat(k.el, [{ transform: 'none' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-9deg)' }, { transform: 'none' }], 260); } await ac(k, 150); const [lw, lh] = s.olcu('lokum'), lx = SOL + lw / 2, e = s.koy('lokum', lx - lw / 2, 1370 - lh, 1, 1600); e.style.transformOrigin = '50% 100%'; efekt('boing', 1.3); puf(k.x, k.y - k.boy * .5, 190); void s.anlat('mt-lokum'); nine.yere('sevinir', false);
    const dx = k.x - lx, kare: Keyframe[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; kare.push({ transform: `translate(${dx * (1 - t)}px,${-k.boy * .45 * (1 - t) - 300 * 4 * t * (1 - t)}px) rotate(${360 * t}deg) scale(${.7 + .3 * t})` }); } await Promise.all([oynat(e, kare, 560, 'linear'), s.bekle(250).then(() => kapat(k))]); efekt('gul2', 1.3); golgeKoy(s, lx, 1366, lw * .8, 491); void oynat(e, [{ transform: 'scale(1.15,.82)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], 260);
    s.tamamla(); void nine.zipla(60, 'sevinir'); [...l].forEach((b, i) => s.sonra(i * 90, () => { void oynat(b.el, [{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'none' }], 300); })); s.sonra(l.length * 90, () => { void oynat(e, [{ transform: 'none' }, { transform: 'translateY(-80px) rotate(-8deg)' }, { transform: 'none' }], 340); }); s.tikSahne(lx, 1370 - lh - 130, 110); await soz;
  }

  const tutulan = surukle<Bebek>(s, {
    bul: (x, y) => { if (mesgul) return null; const l = disarda().map((b) => ({ b, u: Math.max(Math.abs(x - b.x) - b.en / 2, 0) + Math.max(b.y - b.boy - y, 0, y - b.y) })).filter((q) => q.u < 45).sort((p, q) => p.u - q.u || q.b.y - p.b.y); return l[0]?.b ?? null; },
    kalk: (b) => { b.el.style.zIndex = '1900'; b.el.classList.remove('sira', 'ipucu'); b.el.style.transform = 'translate(0,-18px)'; golge(b, .9); },
    tasi: (b, dx, dy, x, y) => { b.el.style.transform = `translate(${dx}px,${dy - 30}px)`; golge(b, Math.hypot(dx, dy) > 80 ? 0 : .85); const h = ustunde(b, x, y); disarda().forEach((q) => { if (q !== b) q.el.style.scale = q === h ? '1.05' : ''; }); },
    birak: (a, x, y) => { const b = ustunde(a, x, y); disarda().forEach((q) => { q.el.style.scale = ''; }); if (b) void dene(a, b); else void don(a); }, dokundu: (b) => void bak(b),
    bos: (x, y) => { if (mesgul) return; if (Math.abs(x - YER[0]) < 210 && y > YER[1] - 760) { salla(nine.el, 3); efekt('hop'); void s.anlat('mt-' + (n + 1), true); } else efekt('al'); s.cagir(); },
  });
  /** Parmağın ya da taşınan bebeğin üstünde olduğu bebek. */
  function ustunde(a: Bebek, x: number, y: number): Bebek | null { const m = new DOMMatrix(a.el.style.transform), ax = a.x + m.e, ay = a.y + m.f - a.boy * .4; const l = disarda().filter((b) => b !== a).map((b) => ({ b, u: Math.min(Math.abs(x - b.x) + Math.max(0, b.y - b.boy * 1.35 - y, y - b.y - 60) * 2, Math.abs(ax - b.x) + Math.max(0, b.y - b.boy * 1.6 - ay, ay - b.y - 60) * 2) - b.en / 2 })).sort((p, q) => p.u - q.u)[0]; return l && l.u < 25 ? l.b : null; }
  s.cagir = () => { if (!mesgul && !tutulan()) s.sirayla([...disarda()].sort((a, b) => a.boy - b.boy).map((b) => b.el)); };
  return async () => { yaz(); const soz = s.anlat('mt-basla'); kurul(); await s.bekle(700); serbest(true); s.cagir(); await soz; if (!oynadi && !n) await s.anlat('mt-1', true); else if (!n) s.soru = 'mt-1'; };
}
export const matruska: Tanim = { ad: 'İç İçe Bebekler', klasor: 'matruska', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur: (s) => ('matruska' in olcu ? kur(s) : () => {}) };
