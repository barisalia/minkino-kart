import { efekt } from './ses';
import temas from './teker-temas.json';
import { belir, golgeKoy, kareler, Kisi, Tutucu, uzaklik, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Tekerlek Tak (3 yaş): Kino'nun arabası tekerleksiz. Çocuk iki mile istediği tekerleği takar, araba yokuştan ona göre iner:
 * daire kayar gider, kare takırdar, üçgen takılıp burnunun üstüne düşer; biri yuvarlak biri kare de olur. İkinci turda tekerlek yerine düğme, kitap, karpuz vardır.
 */
type Bicim = 'daire' | 'kare' | 'ucgen';
type Uc = 'arka' | 'on';
const TUR = [['kare', 'ucgen', 'daire'], ['karpuz', 'dugme', 'kitap']] as const, BICIM: Record<string, Bicim> = { daire: 'daire', dugme: 'daire', kare: 'kare', kitap: 'kare', ucgen: 'ucgen', karpuz: 'ucgen' };
/** Arabanın çizimdeki milleri, sahnedeki büyütmesi; tekerleğin mile göre ölçüleri. */
const KART = .7, MIL = { arka: [230, 640], on: [670, 640] }, ARA = 440 * KART, BAS = 440, RAF = { x: [520, 860, 1200], y: 1315, taban: 1424, olc: 1.12 };
/** Yolun çizimdeki üst çizgisi (fondan ölçüldü): iki düzlük, arasında tek eğim; köşeleri 80 birim yumuşak. */
const YOL = { ust: 812, alt: 1047, x0: 1023, egim: .328, yum: 80 }, X1 = YOL.x0 + (YOL.alt - YOL.ust) / YOL.egim;
const kiris = (d: number): number => d <= -YOL.yum ? 0 : d >= YOL.yum ? d : (d + YOL.yum) ** 2 / (4 * YOL.yum);
const yol = (x: number): number => YOL.ust + YOL.egim * (kiris(x - YOL.x0) - kiris(x - X1));
const egimi = (x: number): number => Math.atan((yol(x + 4) - yol(x - 4)) / 8) * 180 / Math.PI;
/** Bir turda gittiği yolun yarıçap karşılığı; köşeli tekerlek kenar uzunluğu kadar gider. */
const TUR_R: Record<Bicim, number> = { daire: 110, kare: 124, ucgen: 100 };
/** Tekerlek a derece dönmüşken milin yoldan yüksekliği; köşelilerinki çizimin kendi kenarından ölçüldü (3 derecede bir). */
function yukseklik(ad: string, a: number, egim: number): number {
  const l = (temas as Record<string, number[]>)[ad]; if (!l) return TUR_R.daire * KART;
  const q = (((a - egim) % 360) + 360) % 360 / 3, i = Math.floor(q); return (l[i % 120] + (l[(i + 1) % 120] - l[i % 120]) * (q - i)) * KART;
}

function kur(s: Sayfa): () => Promise<void> {
  let tur = 0, mesgul = true, deneme = 0, inis: Promise<void> = Promise.resolve(), donus: Promise<void> | null = null, kuyruk: Promise<unknown> = Promise.resolve(); const takili: Record<Uc, string | null> = { arka: null, on: null };
  const raf: Record<string, HTMLImageElement> = {}, golge: Record<string, HTMLElement> = {};
  TUR.forEach((l, t) => l.forEach((ad, i) => { const [w, h] = s.olcu(ad), o = RAF.olc, y = RAF.taban - ((temas as Record<string, number[]>)[ad]?.[0] ?? TUR_R.daire) * o; golge[ad] = golgeKoy(s, RAF.x[i], RAF.taban - 4, 230, 380, .2); raf[ad] = s.koy(ad, RAF.x[i] - w * o / 2, y - h * o / 2, o, 400); if (t) raf[ad].style.visibility = golge[ad].style.visibility = 'hidden'; }));
  const mino = new Kisi(s, 'mino', ['bekler', 'sasar', 'sevinir'], .74).golgeli(250); mino.poz('bekler'); mino.koy(2240, 1262, 420);
  const [tkW, tkH] = s.olcu('takoz'), takoz = s.koy('takoz', BAS + ARA / 2 - tkW * .5 / 2, YOL.ust + 5 - tkH * .5, .5, 190);
  // Araba: arka milin noktasına asılıdır; tekerlekler de onunla taşınır, ama kendi milinde döner.
  const araba = document.createElement('div'); araba.className = 'dunya'; Object.assign(araba.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '200' }); s.sahne.append(araba);
  const yuz: Record<string, HTMLImageElement> = {}; for (const y of ['dur', 'mutlu', 'sarsilir', 'sasar']) { const r = yuz[y] = s.resim('kart-' + y, araba), [w, h] = s.olcu('kart-' + y); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: -MIL.arka[0] * KART + 'px', top: -MIL.arka[1] * KART + 'px', width: w * KART + 'px', height: h * KART + 'px' }); }
  const poz = (y: string): void => { for (const k in yuz) yuz[k].style.opacity = k === y ? '1' : '0'; }; poz('dur');
  const teker = {} as Record<Uc, Record<string, HTMLImageElement>>;
  for (const u of ['arka', 'on'] as const) { teker[u] = {}; for (const ad of TUR.flat()) { const r = teker[u][ad] = s.resim(ad, araba), [w, h] = s.olcu(ad); Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: (u === 'on' ? ARA : 0) - w * KART / 2 + 'px', top: -h * KART / 2 + 'px', width: w * KART + 'px', height: h * KART + 'px', opacity: '0' }); } }
  let x = BAS, y = 0, aci = 0;
  const koy = (x1: number, y1: number, a: number): void => { x = x1; y = y1; aci = a; araba.style.transform = `translate(${x1}px,${y1}px) rotate(${a}deg)`; };
  /** Takozun üstünde: miller tekerlek sığacak kadar yüksektedir. */
  const PARK = YOL.ust - 112; koy(BAS, PARK, 0);
  const milde = (u: Uc): [number, number] => [x + (u === 'on' ? ARA : 0), y];
  /** Araba arka mili bx'teyken yere basar; her tekerlek gittiği yol kadar döner. */
  const donusu = (u: Uc, yolu: number): number => yolu / (TUR_R[BICIM[takili[u]!]] * KART) * 180 / Math.PI;
  const bas = (bx: number): void => {
    const h = (u: Uc, tx: number): number => { const e = egimi(tx); return yol(tx) - yukseklik(takili[u]!, donusu(u, bx - BAS), e) / Math.cos(e * Math.PI / 180); };
    const y0 = h('arka', bx), a0 = Math.atan2(h('on', bx + ARA) - y0, ARA), y1 = h('on', bx + ARA * Math.cos(a0)), a = Math.atan2(y1 - y0, ARA * Math.cos(a0)) * 180 / Math.PI; koy(bx, y0, a);
    for (const u of ['arka', 'on'] as const) teker[u][takili[u]!].style.transform = `rotate(${donusu(u, bx - BAS) - a}deg)`;
  };

  async function git(): Promise<void> {
    mesgul = true; await s.bekle(120); efekt('kayma'); const cek = s.biter(takoz.animate([{ transform: 'none' }, { transform: 'translate(-900px,0)' }], { duration: 340, easing: 'ease-in', fill: 'forwards' })); await s.bekle(200); void cek;
    const y0 = y, b = [BICIM[takili.arka!], BICIM[takili.on!]]; bas(BAS); const yer = y, a0 = aci; await kareler(s, 220, (t) => koy(BAS, y0 + (yer - y0) * t * t, a0 * t)); efekt('gum', .6);
    const enKotu: Bicim = b.includes('ucgen') ? 'ucgen' : b.includes('kare') ? 'kare' : 'daire', karisik = b[0] !== b[1] && b.includes('daire');
    if (enKotu === 'daire') {
      poz('mutlu'); efekt('kayma', .8); if (!tur) inis = s.anlat('tk-yuvarlak'); await kareler(s, 1800, (t) => { const q = t < .8 ? t * t * 1.25 : .8 + (t - .8) * 1; bas(BAS + (1605 - BAS) * Math.min(1, q)); }); await vardi(); return;
    }
    poz('sarsilir'); const son = enKotu === 'kare' ? 1180 : 760, ms = enKotu === 'kare' ? 1900 : 1250; let vurus = -1; mino.poz('sasar');
    const z = s.anlat(karisik ? 'tk-karisik' : 'tk-' + enKotu);
    await kareler(s, ms, (t) => { const bx = BAS + (son - BAS) * t, d = donusu(BICIM[takili.arka!] === enKotu ? 'arka' : 'on', bx - BAS), v = Math.floor(d / (enKotu === 'kare' ? 90 : 120)); if (v !== vurus) { vurus = v; efekt(enKotu === 'kare' ? 'birak' : 'gum', .8); } bas(bx); });
    if (enKotu === 'ucgen') {   // burnunun üstüne kalkar: ön mil yerinde durur, arkası havalanır
      const a = aci, rad = (q: number): number => q * Math.PI / 180, fx = x + ARA * Math.cos(rad(a)), fy = y + ARA * Math.sin(rad(a)), egil = (q: number): void => koy(fx - ARA * Math.cos(rad(q)), fy - ARA * Math.sin(rad(q)), q);
      efekt('boing'); await kareler(s, 420, (t) => egil(a + (25 - a) * Math.sin(t * Math.PI / 2))); await s.bekle(110); await kareler(s, 260, (t) => egil(25 + (a - 25) * t * t)); efekt('gum');
    }
    poz('sasar'); efekt('tukur', .5); await s.bekle(320); deneme++; await geri();
    // Şaka sürerken tekerlekler yerindedir; çocuk yenisini takabilir.
    mino.poz('bekler'); mesgul = false; s.cagir(); const kez = deneme; s.soru = deneme > 1 ? 'tk-ipucu' : tur ? 'tk-2' : 'tk-1'; await z; if (mesgul || tutucu.tutulan || takili.arka || takili.on || kez !== deneme) return;
    await s.anlat(deneme > 1 ? 'tk-ipucu' : tur ? 'tk-2' : 'tk-1', true); if (deneme > 1 && !mesgul && !tutucu.tutulan) goster(); else s.cagir();
  }
  /** Tekerlekler yerine döner, araba tepeye sıçrar. */
  async function geri(yenile = true): Promise<void> {
    for (const u of ['arka', 'on'] as const) { const ad = takili[u]!; teker[u][ad].style.opacity = '0'; takili[u] = null; }
    if (yenile) for (const ad of TUR[tur]) { raf[ad].classList.remove('tutuldu'); belir(raf[ad]); }
    poz('mutlu'); efekt('hop'); const [x0, y0, a0] = [x, y, aci]; void takoz.animate([{ transform: 'translate(-900px,0)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out', fill: 'forwards' });
    await kareler(s, 720, (t) => koy(x0 + (BAS - x0) * t, y0 + (PARK - y0) * t - 60 * 4 * t * (1 - t), a0 * (1 - t) - 12 * Math.sin(t * Math.PI))); efekt('in'); poz('dur');
  }
  async function vardi(): Promise<void> {
    deneme = 0; mino.yere('sevinir'); void mino.zipla(60); s.tikSahne(1915, 640, 190).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1900, fill: 'forwards' });
    if (tur === 1) { s.bitti = true; await s.anlat('tk-dugme'); efekt('yasasin', 1.1); const z = s.anlat('tk-bitti'); void mino.zipla(70); await s.bekle(1500); s.tamamla(); await z; return; }
    await Promise.race([inis, s.bekle(1300)]);
    // Daireler milden çıkıp kendi kendine yuvarlanır gider. Yenileri o sırada raftadır; araba dönerken takılan havada bekler.
    tur = 1; efekt('boing'); const z = s.anlat('tk-kacti'); mino.poz('sasar'); poz('sasar'); let geldi: () => void = () => {}; donus = new Promise((r) => { geldi = r; });
    for (const ad of TUR[0]) raf[ad].style.visibility = golge[ad].style.visibility = 'hidden'; TUR[1].forEach((ad, i) => { raf[ad].style.visibility = golge[ad].style.visibility = 'visible'; belir(raf[ad], 300, i * 90); }); mesgul = false; s.cagir(); s.soru = 'tk-2';
    await Promise.all((['on', 'arka'] as const).map(async (u, i) => { await s.bekle(i * 200); const r = teker[u].daire; await s.biter(r.animate([{ transform: 'rotate(0deg)' }, { transform: `translate(${2900 - x}px,14px) rotate(1080deg)` }], { duration: 1100, easing: 'ease-in', fill: 'forwards' })); r.style.opacity = '0'; r.getAnimations().forEach((a) => a.cancel()); }));
    await geri(false); donus = null; geldi(); await z; if (!mesgul) mino.poz('bekler'); if (mesgul || tutucu.tutulan || takili.arka || takili.on) return; await s.anlat('tk-2', true);
  }
  async function tak(ad: string, uc: Uc, u: Ucan): Promise<void> {
    await u.git(...milde(uc), KART / RAF.olc, 120); u.kaldir(); takili[uc] = ad; const r = teker[uc][ad]; r.style.transform = ''; r.style.opacity = '1'; belir(r, 220); efekt('cark'); belir(raf[ad], 260);
    if (takili.arka && takili.on) await git(); else void s.anlat('tk-bir');
  }
  const goster = (): void => { const i = TUR[tur].findIndex((a) => BICIM[a] === 'daire'), u = takili.arka ? 'on' : 'arka'; void s.elGoster(s.ekranda(RAF.x[i], RAF.y), s.ekranda(...milde(u))); };
  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, px, py) => { if (mesgul) return null; const i = RAF.x.findIndex((rx) => Math.abs(px - rx) < 168 && Math.abs(py - RAF.y) < 190); return i < 0 ? null : TUR[tur][i]; },
    cizim: (ad) => ({ ad, en: s.olcu(ad)[0] * RAF.olc * s.oran, kaynak: raf[ad], kalk: .55 }),
    tut: () => {}, ust: () => {},
    bos: (_, px, py) => { if (uzaklik([x - 160, y - 420, 640, 520], px, py) < 30) { efekt('korna'); if (!mesgul && !donus) void s.biter(araba.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 260 })); } else if (Math.abs(px - mino.x) < 170 && py > mino.y - 420) { efekt('miyav'); mino.poz(mino.simdi).animate([{ scale: '1.05 .93' }, { scale: '.98 1.04' }, { scale: '1' }], { duration: 280 }); } },
    birak: (ad, px, py, u) => {
      const yakin = (ax: number, ay: number): boolean => uzaklik([ax - 200, ay - 420, 700, 620], px, py) <= 60; if (mesgul || !(yakin(x, y) || (donus && yakin(BAS, PARK)))) { void u.don(); return; }
      const koy1 = async (): Promise<void> => { const bos = (['arka', 'on'] as const).filter((k) => !takili[k]); if (mesgul || !bos.length) { void u.don(); return; } await tak(ad, bos.sort((a, b) => Math.abs(px - milde(a)[0]) - Math.abs(px - milde(b)[0]))[0], u); };
      kuyruk = kuyruk.then(() => donus).then(koy1);
    },
  });
  s.cagir = () => { if (!mesgul && !tutucu.tutulan) s.sirayla(TUR[tur].map((a) => raf[a])); };
  // Açılışta el yalnız takmayı gösterir, hangisinin yuvarlandığını çocuk dener.
  s.elYolu = () => (mesgul || donus ? null : [[RAF.x[s.dokundu ? TUR[tur].findIndex((a) => BICIM[a] === 'daire') : 0], RAF.y], milde(takili.arka ? 'on' : 'arka')]);
  return async () => { mesgul = false; await s.giris('tk-basla', 'tk-1'); };
}
export const teker: Tanim = { ad: 'Tekerlek Tak', klasor: 'teker', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, bitisUst: true, kur };
