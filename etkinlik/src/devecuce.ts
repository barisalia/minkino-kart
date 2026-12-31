import { efekt } from './ses';
import { belir, dokun, Kisi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Deve Cüce: Arda Öğretmen söyler, çocuk yukarı ya da aşağı minderine basar; Kino ile Mino uzanır ya da çömelir.
 * Söz çocuk basana dek bekler. İkinci turda "Dede!" sözüne kıpırdamamak gerekir. Üçüncü turda Arda amuda kalkar, kural ters döner;
 * hep tersini yapan Zıpzıp bu kez doğru yapmış olur.
 */
type Durus = 'deve' | 'cuce'; type Soz = Durus | 'dede'; type Saka = 'ters' | 'amuda' | 'firla';
const TUR: { ters: boolean; l: [Soz, Saka][] }[] = [
  { ters: false, l: [['deve', 'ters'], ['cuce', 'ters'], ['cuce', 'amuda'], ['deve', 'ters']] },
  { ters: false, l: [['cuce', 'firla'], ['dede', 'firla'], ['deve', 'amuda'], ['deve', 'ters'], ['cuce', 'firla']] },
  { ters: true, l: [['deve', 'ters'], ['cuce', 'ters'], ['cuce', 'ters'], ['deve', 'ters']] },
];
const YER = 1335, X = { kino: 990, zip: 1375, mino: 1760 }, BOY = 1.15, ARDA: Nokta = [540, 1300], MINDER: Record<Durus, Nokta> = { deve: [2215, 560], cuce: [2215, 1050] }, MB = 430;
/** Fondaki pencerenin içi: Dede buradan başını uzatır. */
const PEN = { x: 1193, y: 191, w: 506, h: 489 };
const obur = (d: Durus): Durus => (d === 'deve' ? 'cuce' : 'deve');

function kur(s: Sayfa): () => Promise<void> {
  const kutu = (x: number, y: number, w: number, h: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: String(z) }); s.sahne.append(e); return e; };
  /** Kutunun içine, ortası verilen noktada ve verilen boyda bir çizim. */
  const ic = (ad: string, e: HTMLElement, x: number, y: number, boy: number): HTMLImageElement => { const r = s.resim(ad, e), [w, h] = s.olcu(ad), en = w * boy / h; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: en + 'px', height: boy + 'px', left: x - en / 2 + 'px', top: y - boy / 2 + 'px' }); return r; };
  const pencere = kutu(PEN.x, PEN.y, PEN.w, PEN.h, 2), dede = ic('pazar/dede-guler', pencere, PEN.w / 2, 470, 760); pencere.style.overflow = 'hidden'; dede.style.visibility = 'hidden';
  const arda = new Kisi(s, 'arda', ['soyler', 'dikkat', 'gul', 'kollar'], 1), kino = new Kisi(s, 'kino', ['bekler', 'deve', 'cuce', 'gul'], BOY), mino = new Kisi(s, 'mino', ['bekler', 'deve', 'cuce', 'gul'], BOY), zip = new Kisi(s, 'zipzip', ['bakar', 'deve', 'cuce', 'sevin'], BOY), yigin = new Kisi(s, 'yigin', [''], BOY);
  // Duvarın süsleri: solda tablo, sağda saat.
  ic('kargo/tablo', s.sahne, 985, 240, 200).style.zIndex = '1'; ic('kargo/saat', s.sahne, 1893, 268, 205).style.zIndex = '1';
  arda.golgeli(430, -10); kino.golgeli(330, 0, -6); mino.golgeli(330, 0, -6); zip.golgeli(330, 0, -6); yigin.golgeli(640, 0, -16);
  arda.poz('dikkat'); arda.koy(...ARDA); kino.poz('bekler'); kino.koy(X.kino, YER); mino.poz('bekler'); mino.koy(X.mino, YER); zip.poz('bakar'); zip.koy(X.zip, YER + 8);
  const balon = kutu(700, 345, 413, 340, 1600), yuz = document.createElement('div'); balon.style.visibility = 'hidden'; balon.className = 'balon'; ic('balon', balon, 206, 170, 340);
  const kart: Record<Soz, HTMLElement> = { deve: ic('kart-deve', balon, 208, 154, 215), cuce: ic('kart-cuce', balon, 206, 152, 235), dede: yuz }; Object.assign(yuz.style, { position: 'absolute', left: '58px', top: '42px', width: '296px', height: '222px', clipPath: 'polygon(0 0,100% 0,100% 95%,68% 95%,63% 100%,37% 100%,32% 95%,0 95%)' }); balon.append(yuz); ic('pazar/dede-guler', yuz, 148, 252, 500);
  const minder = {} as Record<Durus, HTMLDivElement>;
  for (const d of ['deve', 'cuce'] as const) { const [x, y] = MINDER[d], e = minder[d] = kutu(x - MB / 2, y - MB / 2, MB, MB, 60); e.dataset.minder = d; ic('minder-' + d, e, MB / 2, MB / 2, MB); ic('kino-' + d, e, MB / 2, MB / 2, d === 'deve' ? 315 : 262); }
  let n = 0, j = 0, sira = 0, mesgul = true, yanlis = 0, dedeBir = false;
  const ekip = [kino, mino], soz = (): Soz => TUR[n].l[j][0], dogru = (): Durus => (TUR[n].ters ? obur(soz() as Durus) : (soz() as Durus));
  /** Yukarı uzanır ya da aşağı çömelir; ikisi de yaylanır. */
  const yap = (k: Kisi, d: Durus): void => { const r = k.poz(d); r.style.rotate = ''; r.animate(d === 'deve' ? [{ transform: 'scale(1.1,.76)' }, { transform: 'scale(.95,1.07)', offset: .55 }, { transform: 'none' }] : [{ transform: 'scale(.95,1.16)' }, { transform: 'scale(1.12,.84)', offset: .55 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); };
  const gevse = (): void => { ekip.forEach((k) => k.poz('bekler')); zip.poz('bakar'); };
  /** Kolları yukarıdaki çizim ellerinin üstüne döner. */
  const amuda = async (k: Kisi, d: string, ters: boolean, ms = 420): Promise<void> => { const r = k.poz(d); r.style.transformOrigin = '50% 50%'; const a = ters ? ['0deg', '180deg'] : ['180deg', '360deg']; r.style.rotate = ters ? '180deg' : ''; await s.biter(r.animate([{ rotate: a[0], translate: '0 0' }, { translate: '0 -90px', offset: .5 }, { rotate: a[1], translate: '0 0' }], { duration: ms, easing: 'ease-in-out' })); if (!ters) r.style.transformOrigin = ''; };
  function balonAc(k: Soz | null): void { balon.dataset.soz = k ?? ''; if (!k) { balon.style.visibility = 'hidden'; return; } balon.style.visibility = 'visible'; for (const q of ['deve', 'cuce', 'dede'] as const) kart[q].style.opacity = q === k ? '1' : '0'; Object.assign(balon.style, TUR[n].ters ? { left: '690px', top: '390px' } : { left: '700px', top: '345px' }); belir(balon, 260); }
  async function komut(): Promise<void> {
    const k = soz(), ben = ++sira, hizli = n === 1; gevse(); if (!TUR[n].ters) arda.poz('soyler'); salla(arda.el, 2, 300); balonAc(k); s.soru = k === 'dede' ? '' : `dv-${hizli ? 'cabuk-' : ''}${k}`; mesgul = false; if (k !== 'dede') s.sonra(900, () => { if (ben === sira) s.cagir(); });
    await s.anlat(k === 'dede' ? 'dv-dede' : s.soru); if (k !== 'dede' || ben !== sira) return;
    await s.bekle(1800); if (ben === sira && !mesgul) { mesgul = true; await dedeGeldi(false); }
  }
  /** Zıpzıp'ın yanlışı; sonunda o da doğrusunu yapar. */
  async function saka(t: Saka, d: Durus): Promise<void> {
    if (t === 'ters') { yap(zip, obur(d)); efekt('boing', d === 'deve' ? .75 : 1.3); await s.bekle(620); } else if (t === 'amuda') { efekt('boing', 1.1); await amuda(zip, 'deve', true); await s.bekle(420); await amuda(zip, 'deve', false, 300); } else { zip.poz('sevin'); efekt('kayma', 1.4); await zip.git([X.zip, YER + 8], 1050, -500); efekt('gum', 1.3); zip.yere('cuce', false); await s.bekle(260); }
    if (n === 0 || t !== 'ters') { ekip.forEach((k) => k.poz('gul')); zip.poz('bakar'); efekt('gul1'); await s.bekle(620); ekip.forEach((k) => yap(k, d)); } yap(zip, d); efekt('hop', d === 'deve' ? 1.2 : .8);
  }
  async function oldu(d: Durus): Promise<void> {
    yanlis = 0; balonAc(null); ekip.forEach((k, i) => s.sonra(i * 70, () => yap(k, d))); efekt(d === 'deve' ? 'hop' : 'in', d === 'deve' ? 1.25 : .85);
    if (TUR[n].ters) { yap(zip, d); await s.bekle(420); if (j === 0) { ekip.forEach((k) => k.poz('gul')); efekt('yasasin', 1.1); void zip.zipla(150, 'sevin').then(() => zip.zipla(110, 'sevin')); await Promise.all([s.anlat('dv-ben-dogru'), s.bekle(1100)]); } } else await saka(TUR[n].l[j][1], d);
    await s.bekle(340); await ilerle();
  }
  async function ilerle(): Promise<void> {
    j++; dedeBir = false; if (j < TUR[n].l.length) { await komut(); return; } n++; j = 0;
    if (n === TUR.length) { await bitir(); return; }
    gevse(); efekt('yasasin', 1.15); ekip.forEach((k, i) => s.sonra(i * 120, () => void k.zipla(70, 'gul')));
    if (n === 1) { arda.poz('dikkat'); await Promise.all([s.anlat('dv-2'), s.bekle(1500)]); } else { arda.poz('gul'); await s.bekle(420); efekt('boing'); await amuda(arda, 'kollar', true, 620); efekt('gul2'); await Promise.all([s.anlat('dv-3'), s.bekle(2000)]); }
    await komut();
  }
  async function carpis(d: Durus): Promise<void> {
    yanlis++; balonAc(null); ekip.forEach((k) => yap(k, d)); efekt('boing', .9); await s.bekle(430); await Promise.all([kino.git([X.zip - 70, YER], 200), mino.git([X.zip + 70, YER], 200)]);
    efekt('gum'); [kino, mino, zip].forEach((k) => k.gizle()); yigin.koy(X.zip, YER + 10); yigin.yere('', false); s.sonra(150, () => efekt('gul2')); if (!TUR[n].ters) arda.poz('dikkat'); s.sonra(500, () => salla(yigin.el, 3, 500));
    await Promise.all([s.anlat(`dv-ipucu-${TUR[n].ters ? 'ters-' : ''}${soz()}`), s.bekle(1300)]); yigin.gizle(); efekt('pof'); kino.koy(X.kino, YER); mino.koy(X.mino, YER); zip.koy(X.zip, YER + 8); [kino, mino, zip].forEach((k) => belir(k.el, 240));
    const d2 = dogru(), m = minder[d2]; void komut(); if (yanlis >= 2) { m.classList.add('ipucu'); s.sonra(2100, () => m.classList.remove('ipucu')); } if (yanlis >= 3) { const p = s.ekranda(...MINDER[d2]); void s.elGoster([p[0] - 60, p[1] + 60], p); }
  }
  /** "Dede!" sözünde Dede pencereden bakar. Kıpırdayan olursa söz bir kez daha gelir. */
  async function dedeGeldi(basti: Durus | false): Promise<void> {
    if (basti) { ekip.forEach((k) => yap(k, basti)); efekt('boing', .9); await s.bekle(380); } dede.style.visibility = 'visible'; efekt('hop', .7); const g = dede.animate([{ transform: 'translateY(520px)' }, { transform: 'translateY(-26px)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); void g;
    zip.poz('sevin'); void zip.zipla(90, 'sevin'); await Promise.all([s.anlat('dv-dede-geldi'), s.bekle(1000)]); balonAc(null); ekip.forEach((k) => k.poz('gul')); zip.poz('bakar'); efekt('gul1'); arda.poz(basti ? 'dikkat' : 'gul');
    await Promise.all([s.anlat(basti ? 'dv-dede-degil' : 'dv-dede-dogru'), s.bekle(1100)]); await s.biter(dede.animate([{ transform: 'none' }, { transform: 'translateY(560px)' }], { duration: 260, easing: 'ease-in' })); dede.style.visibility = 'hidden';
    if (basti && !dedeBir) { dedeBir = true; await komut(); } else await ilerle();
  }
  async function bitir(): Promise<void> {
    s.bitti = true; s.soru = ''; Object.values(minder).forEach((m) => void s.biter(m.animate([{ scale: '1' }, { scale: '0' }], { duration: 260, fill: 'forwards' }))); efekt('boing', .8); await amuda(arda, 'kollar', false, 520); arda.poz('gul'); const b = s.anlat('dv-bitti'); efekt('yasasin');
    [kino, zip, mino].forEach((k, i) => s.sonra(i * 130, () => void k.zipla(150, k === zip ? 'sevin' : 'deve').then(() => k.zipla(110)))); await s.bekle(1500); s.tamamla(); await b;
  }
  dokun(s, (x, y) => {
    s.el.querySelector('.el')?.remove(); const d = (['deve', 'cuce'] as const).find((q) => Math.hypot(x - MINDER[q][0], y - MINDER[q][1]) < 238);
    if (!d) { if (mesgul) return; const k = [...ekip, zip].find((q) => Math.abs(x - q.x) < 160 && y > YER - 620); if (k) { efekt('gul1', 1.2); salla(k.el, 4); } s.cagir(); return; }
    void s.biter(minder[d].animate([{ scale: '1' }, { scale: '.86' }, { scale: '1.06' }, { scale: '1' }], { duration: 260 })); if (mesgul) return; mesgul = true; sira++; minder[d].classList.remove('ipucu', 'sira');
    if (soz() === 'dede') void dedeGeldi(d); else if (d === dogru()) void oldu(d); else void carpis(d);
  });
  s.elNesne = () => (mesgul || soz() === 'dede' ? [] : [minder.deve, minder.cuce]);
  s.cagir = () => { if (!mesgul && soz() !== 'dede') s.sirayla([minder.deve, minder.cuce]); };
  s.tekrarDinle = () => { if (mesgul || soz() !== 'dede') return false; void s.anlat('dv-dede'); return true; };
  return async () => {
    s.acilis = 'sozlu'; salla(arda.el, 2); await Promise.all([s.anlat('dv-basla'), s.bekle(1200)]); // Kural bir kez gösterilir: minder parlar, çocuklar yapar.
    for (const d of ['deve', 'cuce'] as const) { s.sirayla([minder[d]]); efekt(d === 'deve' ? 'hop' : 'in', d === 'deve' ? 1.25 : .85); [kino, zip, mino].forEach((k, i) => s.sonra(i * 60, () => yap(k, d))); await Promise.all([s.anlat('dv-1-' + d), s.bekle(1150)]); }
    s.acilis = 'yok'; await komut();
  };
}
export const devecuce: Tanim = { ad: 'Deve Cüce', klasor: 'devecuce', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .5, kur };
