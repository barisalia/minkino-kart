import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, golgeKoy, Kisi, type Nokta, type Sayfa, type Tanim, kitapNoktasi } from './sahne';
import olcu from './olcu.json';

/**
 * Karışan Uçurtmalar: çocuğun elinden çıkan ip, öbür iplerin arasından kendi uçurtmasına gider.
 * Parmak ipin üstünde yürür, yürüdüğü yer pembeleşir; ip bitince uçurtma çocuğu havaya kaldırır.
 * Arada tahmin sorulur: çekilen uçurtma kendi sahibini havalandırır; doğru sahip ip izlenerek kanıtlanır. Yanlış ipe geçince de o ipin sahibi havalanır.
 */
type Cocuk = 'can' | 'ece' | 'emre' | 'arya' | 'defne';
const SIRA: Cocuk[] = ['can', 'ece', 'emre', 'arya', 'defne'];
/** yer: uçurtmanın soldan sırası, ip: ip çizimi, ayna: çizim sağa sola çevrilir */
const BAG: Record<Cocuk, { ucurtma: string; yer: number; ip: string; ayna?: boolean }> = {
  can: { ucurtma: 'kelebek', yer: 1, ip: 'ip2' }, ece: { ucurtma: 'ejderha', yer: 3, ip: 'ip5' }, emre: { ucurtma: 'baklava', yer: 0, ip: 'ip3' },
  arya: { ucurtma: 'yildiz', yer: 4, ip: 'ip1' }, defne: { ucurtma: 'balik', yer: 2, ip: 'ip4', ayna: true },
};
const yollar = olcu.yol as unknown as Record<string, Nokta[]>, eller = olcu.el as unknown as Record<string, Nokta>;

interface Ip { c: Cocuk; img: HTMLImageElement; tuval: HTMLCanvasElement; yol: Nokta[]; k: Kisi; g: HTMLImageElement; u: HTMLImageElement; w: number; h: number; m: number[]; i: number; bitti: boolean; t0: number; hop: number; ayak: Nokta; uc: Nokta }

function kur(s: Sayfa): () => Promise<void> {
  s.elAcilis = false;
  const ipler: Ip[] = SIRA.map((c) => {
    const b = BAG[c], [w, h] = s.olcu(b.ip), img = s.koy(b.ip, 0, 0, 1, 10), tuval = document.createElement('canvas');
    tuval.width = w / 2; tuval.height = h / 2; Object.assign(tuval.style, { left: '0', top: '0', width: w + 'px', height: h + 'px', zIndex: '12' }); s.sahne.append(tuval);
    img.style.transformOrigin = tuval.style.transformOrigin = '0 0';
    const k = new Kisi(s, c, ['tutar', 'ucar'], 1); k.poz('tutar');
    return { c, img, tuval, yol: yollar[b.ip].map(([x, y]) => [x * w, y * h] as Nokta), k, g: golgeKoy(s, 0, 0, 100, 8), u: s.koy(b.ucurtma, 0, 0, 1, 30), w, h, m: [1, 0, 0, 1, 0, 0], i: 0, bitti: false, t0: 0, hop: 0, ayak: [0, 0], uc: [0, 0] };
  });
  let olcCocuk = .6, olcUcurtma = .45;
  const eli = (p: Ip, durus: string): Nokta => { const [fx, fy] = eller[`${p.c}-${durus}`], [w, h] = s.olcu(`${p.c}-${durus}`); return [(fx - .5) * w * olcCocuk, (fy - 1) * h * olcCocuk]; };

  /** İpin iki ucu tutturulur: yukarısı uçurtmaya, aşağısı çocuğun eline. */
  function bagla(p: Ip, ust: Nokta, alt: Nokta): void {
    // Döner ve büyür, eğilmez: ip her yerde aynı kalınlıkta kalır.
    const a = p.yol[0], b = p.yol[p.yol.length - 1], f = BAG[p.c].ayna ? -1 : 1, vx = f * (b[0] - a[0]), vy = b[1] - a[1], kx = alt[0] - ust[0], ky = alt[1] - ust[1], n = vx * vx + vy * vy;
    const co = (kx * vx + ky * vy) / n, si = (ky * vx - kx * vy) / n, m = [co * f, si * f, -si, co];
    p.m = [...m, ust[0] - m[0] * a[0] - m[2] * a[1], ust[1] - m[1] * a[0] - m[3] * a[1]]; p.img.style.transform = p.tuval.style.transform = `matrix(${p.m.join(',')})`;
  }
  const nokta = (p: Ip, i: number): Nokta => { const [x, y] = p.yol[p.yol.length - 1 - i], m = p.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
  function yerles(p: Ip, kalk = 0, sal = 0): void {
    const d = p.bitti || p.hop ? 'ucar' : 'tutar', e = eli(p, d), e0 = eli(p, 'tutar'), x = p.ayak[0] + e0[0] - e[0] + sal, y = p.ayak[1] - kalk;
    // Gölge yerde kalır; çocuk yükseldikçe küçülür.
    p.k.koy(x, y, 40); const gw = 430 * olcCocuk, gh = gw * .296; Object.assign(p.g.style, { width: gw + 'px', height: gh + 'px', left: p.ayak[0] + sal * .5 - gw / 2 + 'px', top: p.ayak[1] - gh * .62 + 'px', scale: String(1 - kalk / 420) });
    const uy = p.uc[1] - kalk * .12 + Math.sin(sal * .05) * 8, ux = p.uc[0] + sal * .8;
    const [w, h] = s.olcu(BAG[p.c].ucurtma); Object.assign(p.u.style, { width: w * olcUcurtma + 'px', height: h * olcUcurtma + 'px', left: ux - w * olcUcurtma / 2 + 'px', top: uy - h * olcUcurtma / 2 + 'px', transform: `rotate(${sal * .12}deg)` });
    bagla(p, [ux, uy], [x + e[0], y + e[1]]);
  }
  s.yerlesince = () => {
    const g = s.gor, W = g.x1 - g.x0, H = g.y1 - g.y0, dar = W / H > 1.7;
    olcCocuk = dar ? .56 : .74; olcUcurtma = dar ? .42 : .52;
    const pay = dar ? 560 : 270;
    ipler.forEach((p, i) => {
      for (const d of ['tutar', 'ucar']) { const r = p.k.poz(d), [w, h] = s.olcu(`${p.c}-${d}`); Object.assign(r.style, { width: w * olcCocuk + 'px', height: h * olcCocuk + 'px', left: -w * olcCocuk / 2 + 'px' }); }
      p.k.poz(p.bitti || p.hop ? 'ucar' : 'tutar');
      p.ayak = [g.x0 + (dar ? 330 : 280) + (W - (dar ? 660 : 560)) * i / 4, g.y1 - 34]; p.uc = [g.x0 + pay + (W - 2 * pay) * BAG[p.c].yer / 4, g.y0 + (dar ? 170 : 400)];
      yerles(p); ciz(p);
    });
  };
  /** Parmağın yürüdüğü bölüm pembeleşir (aynı ip çizimi, renklendirilmiş). */
  function ciz(p: Ip): void {
    const t = p.tuval.getContext('2d') as CanvasRenderingContext2D, n = p.yol.length - 1; t.clearRect(0, 0, p.tuval.width, p.tuval.height);
    if (p.i < 1 || p.bitti) return;
    t.lineCap = 'round'; t.lineJoin = 'round'; t.lineWidth = 34; t.beginPath();
    for (let i = 0; i <= p.i; i++) { const [x, y] = p.yol[n - i]; if (i) t.lineTo(x / 2, y / 2); else t.moveTo(x / 2, y / 2 + 12); }
    t.stroke(); t.globalCompositeOperation = 'source-in'; if (p.img.naturalWidth) t.drawImage(p.img, 0, 0, p.tuval.width, p.tuval.height);
    t.globalCompositeOperation = 'source-atop'; t.globalAlpha = .62; t.fillStyle = '#ff3f8f'; t.fillRect(0, 0, p.tuval.width, p.tuval.height); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over';
  }

  // ───── ipi izleme ─────
  let iz: Ip | null = null, isaretci = -1, son: Nokta = [0, 0], uyari = 0, yuruyor = false, sapti = 0, tahmin: Ip | null = null; const soruldu = new Set<Cocuk>();
  const tol = (): number => Math.max(62, 27 / s.oran);
  const uz = (a: Nokta, b: Nokta): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const acik = (): Ip[] => ipler.filter((p) => !p.bitti);
  function secim(q: Nokta): Ip | null {
    let en: Ip | null = null, az = tol() * 2;
    for (const p of acik()) { const u = uz(q, nokta(p, p.i)); if (u < az) { az = u; en = p; } }
    if (en) return en;
    return acik().find((p) => Math.abs(q[0] - p.ayak[0]) < 150 && q[1] > p.ayak[1] - 480) ?? null;
  }
  /** Çekilen uçurtma sahibini kısa bir süre havalandırır. */
  function havalan(o: Ip): void { if (o.bitti || o.hop) return; o.hop = performance.now(); o.k.poz('ucar'); efekt('ruzgar'); s.sonra(200, () => efekt(o.c === 'can' || o.c === 'emre' ? 'gul1' : 'gul2')); }
  const ucurtmada = (q: Nokta): Ip | null => { let en: Ip | null = null, az = 200; for (const p of acik()) { const u = uz(q, p.uc); if (u < az) { az = u; en = p; } } return en; };
  /** İki kez, uçurtmalar uçtukça: "Mino'nunki hangisi?" */
  function sor(): void { if (iz || s.bitti) return; const p = (['arya', 'emre', 'defne', 'ece', 'can'] as Cocuk[]).map((c) => ipler.find((o) => o.c === c) as Ip).find((o) => !o.bitti && !o.i && !soruldu.has(o.c)); if (!p) return; soruldu.add(p.c); tahmin = p; s.sirayla([p.k.el]); s.sonra(500, () => { if (tahmin) s.sirayla(acik().map((o) => o.u)); }); void s.anlat('u-t-' + p.c, true); }
  function cek(o: Ip): void {
    havalan(o); if (!tahmin) return; const p = tahmin, bildi = o === p; tahmin = null; s.soru = 'u-basla'; if (bildi) efekt('yasasin', 1.2); void s.anlat(bildi ? 'u-bildin' : 'u-degil');
    s.sonra(900, () => { if (!iz && !p.bitti && !p.i) { s.sirayla([p.k.el]); void s.elGoster(s.ekranda(...nokta(p, 0)), s.ekranda(...nokta(p, 22))); } });
  }
  function yuru(p: Ip, q: Nokta): void {
    const n = p.yol.length - 1; let en = -1, az = tol();
    for (let i = Math.max(0, p.i - 2); i <= Math.min(n, p.i + 12); i++) { const u = uz(q, nokta(p, i)); if (u < az) { az = u; en = i; } }
    if (en > p.i) {
      if (Math.floor(en / 11) > Math.floor(p.i / 11)) { efekt('ip', .9 + en / n * .7); p.u.animate([{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], 260); }
      p.i = en; yuruyor = true; ciz(p); if (p.i >= n - 3) void bitir(p);
    } else if (en < 0 && yuruyor && uz(q, nokta(p, p.i)) > tol() * 1.7 && performance.now() - uyari > 2600) {
      uyari = performance.now(); sapti++; const baska = acik().find((o) => o !== p && o.yol.some((_, i) => uz(q, nokta(o, i)) < tol() * .6)); if (baska) havalan(baska);
      efekt('kayma'); void s.anlat(baska ? 'u-baska' : 'u-kacti');
      p.u.animate([{ rotate: '0deg' }, { rotate: '24deg' }, { rotate: '-18deg' }, { rotate: '9deg' }, { rotate: '0deg' }], { duration: 700, easing: 'ease-in-out' }); p.tuval.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }], { duration: 300, iterations: 3 });
    }
  }
  s.el.addEventListener('pointerdown', (e) => {
    if (!s.basladi || s.bitti || isaretci !== -1 || !e.isPrimary) return;
    const q = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), p = secim(q);
    const kendi = p ? null : ucurtmada(q); if (kendi) { cek(kendi); return; }
    if (!p) { const o = ipler.find((a) => a.bitti && Math.abs(q[0] - a.ayak[0]) < 200); if (o) efekt('gul1'); else { efekt('al'); s.cagir(); } return; }
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); if (tahmin) { tahmin = null; s.soru = 'u-basla'; } iz = p; isaretci = e.pointerId; son = q; yuruyor = false; efekt('al'); p.k.el.classList.add('sira'); s.sonra(800, () => p.k.el.classList.remove('sira')); yuru(p, q);
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== isaretci || !iz) return;
    const q = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), n = Math.max(1, Math.ceil(uz(q, son) / 14)), a = son; son = q; s.sonIs = performance.now();
    for (let i = 1; i <= n && iz; i++) yuru(iz, [a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n]);
  });
  const birak = (e: PointerEvent): void => { if (e.pointerId !== isaretci) return; const p = iz; isaretci = -1; iz = null; s.sonIs = performance.now(); if (p && !p.bitti && sapti >= 2) { sapti = 0; void s.elGoster(s.ekranda(...nokta(p, p.i)), s.ekranda(...nokta(p, Math.min(p.yol.length - 1, p.i + 22)))); } };
  birakmayiDinle(s.el, birak);

  async function bitir(p: Ip): Promise<void> {
    p.bitti = true; p.hop = 0; sapti = 0; iz = null; ciz(p); p.k.poz('ucar'); p.t0 = performance.now(); p.img.style.zIndex = '9'; const hepsi = ipler.every((o) => o.bitti); if (hepsi) s.bitti = true;
    s.tikSahne(p.uc[0] + 120, p.uc[1] + 70, s.gor.x1 - s.gor.x0 > 2400 ? 150 : 170); efekt('ruzgar'); s.sonra(350, () => efekt(p.c === 'can' || p.c === 'emre' ? 'gul1' : 'gul2'));
    const soz = s.anlat('u-' + p.c); if (!hepsi) { const kac = ipler.filter((o) => o.bitti).length; if (kac === 1 || kac === 3) { await soz; if (kac === ipler.filter((o) => o.bitti).length) sor(); } return; }
    await soz; efekt('yasasin'); const soz2 = s.anlat('u-bitti'); await s.bekle(1500); s.tamamla(); await soz2;
  }
  // Uçanlar rüzgârda sallanır, bekleyen uçurtmalar hafifçe oynar.
  const kare = (): void => {
    if (!s.yasiyor) return;
    const t = performance.now();
    ipler.forEach((p, i) => {
      if (p.bitti) { const a = Math.min(1, (t - p.t0) / 800), y = 1 - (1 - a) ** 3; yerles(p, y * (150 + 34 * Math.sin(t / 520 + i * 1.7)), y * 46 * Math.sin(t / 760 + i * 2.1)); }
      else if (p.hop) { const a = (t - p.hop) / 900; if (a >= 1) { p.hop = 0; p.k.poz('tutar'); yerles(p); } else yerles(p, 170 * Math.sin(Math.PI * a), 40 * Math.sin(Math.PI * 2 * a)); }
    });
    requestAnimationFrame(kare);
  };
  if (import.meta.env.DEV) (window as unknown as { __ip: unknown }).__ip = (c: Cocuk): Nokta[] => { const p = ipler.find((o) => o.c === c) as Ip; return p.yol.map((_, i) => nokta(p, i)); };
  s.cagir = () => { if (!iz) s.sirayla(acik().map((p) => p.k.el)); };
  return async () => {
    requestAnimationFrame(kare); s.cagir(); const p = ipler[0];
    s.sonra(900, () => { if (!iz && !p.i) void s.elGoster(s.ekranda(...nokta(p, 0)), s.ekranda(...nokta(p, 22))); });
    await s.anlat('u-basla', true);
  };
}
export const ucurtma: Tanim = { ad: 'Karışan Uçurtmalar', klasor: 'ucurtma', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .5, kur };
