/**
 * Tabana oturtma (26 Kasım 2026, oturtma işi; Barış: "üstüne tam oturtamamışsın"). Parkurun parça çizimlerinin tuvallerinde
 * farklı boşluk var (pota tuvalin ortasında küçük, rampa tuvali doldurur): yalnız `object-fit: contain` ile hepsi farklı boyda
 * ve havada duruyordu. Burada çizimin görünen kısmı (saydam olmayan kutusu) ölçülür; resim, görünen kısmı yuvanın en çok
 * `doluluk` kadarını kaplayacak boyda ve **görünen tabanı yuvanın dibine** gelecek yerde konur. Saydam kenarlar yuvanın
 * dışına taşabilir (görünmez); çizim kırpılmaz, değiştirilmez. Tabanda tek, yumuşak, kenarı belirgin temas gölgesi.
 */
interface Olcu { sol: number; sag: number; ust: number; alt: number; tabanSol: number; tabanSag: number }
const olculer = new WeakMap<HTMLImageElement, Olcu>();

function olc(img: HTMLImageElement): Olcu | null {
  const var_ = olculer.get(img);
  if (var_) return var_;
  try {
    const n = 128, c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!x) return null;
    x.drawImage(img, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data;
    const dolu = (xx: number, yy: number) => d[(yy * n + xx) * 4 + 3] > 50;
    let sol = n, sag = -1, ust = n, alt = -1;
    for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) if (dolu(xx, yy)) { sol = Math.min(sol, xx); sag = Math.max(sag, xx); ust = Math.min(ust, yy); alt = Math.max(alt, yy); }
    if (sag < 0) return null;
    let tabanSol = n, tabanSag = -1;
    for (let yy = Math.max(0, alt - 3); yy <= alt; yy++) for (let xx = 0; xx < n; xx++) if (dolu(xx, yy)) { tabanSol = Math.min(tabanSol, xx); tabanSag = Math.max(tabanSag, xx); }
    const o = { sol: sol / n, sag: (sag + 1) / n, ust: ust / n, alt: (alt + 1) / n, tabanSol: tabanSol / n, tabanSag: (tabanSag + 1) / n };
    olculer.set(img, o);
    return o;
  } catch { return null; }
}

/**
 * Resmi yuvasında tabana oturtur. `yuva` konumlandırılmış (position: relative/absolute) bir kutu olmalı. Gölge yuvanın içine
 * resmin hemen önüne eklenir. Yeniden çağrılabilir (yuva boyu değişince).
 */
export function tabanaOturt(img: HTMLImageElement, yuva: HTMLElement, o: { doluluk?: number; golge?: boolean } = {}): void {
  let deneme = 0;
  const yap = () => {
    const m = olc(img);
    const W = yuva.clientWidth, H = yuva.clientHeight;
    // yuva henüz yerleşmediyse (sekme yeni açıldı, resim erken yüklendi) birkaç kare sonra yeniden dene
    if (!m || !W || !H) { if (img.isConnected && deneme++ < 30) requestAnimationFrame(yap); return; }
    const doluluk = o.doluluk ?? 0.9;
    const oran = img.naturalWidth / Math.max(1, img.naturalHeight);
    const icEn = m.sag - m.sol, icBoy = m.alt - m.ust;
    // görünen kısmın yuvaya sığacağı ölçek: resmin tam boyu = k
    const k = Math.min((H * doluluk) / icBoy, (W * doluluk) / (icEn * oran));
    const boy = k, en = k * oran;
    const ortaX = (m.sol + m.sag) / 2;
    img.style.position = 'absolute';
    img.style.inset = 'auto';
    img.style.width = `${en}px`;
    img.style.height = `${boy}px`;
    img.style.maxWidth = 'none';
    img.style.left = `${W / 2 - ortaX * en}px`;
    img.style.top = `${H - m.alt * boy}px`;
    img.style.objectFit = 'fill';
    img.style.transformOrigin = `${ortaX * 100}% ${m.alt * 100}%`;
    img.dataset.oturdu = '1';
    if (o.golge !== false) {
      let g = yuva.querySelector<HTMLElement>(':scope > .tb-golge');
      if (!g) { g = document.createElement('i'); g.className = 'tb-golge'; g.setAttribute('aria-hidden', 'true'); yuva.insertBefore(g, img); }
      const tabanEn = Math.max(0.2 * icEn, m.tabanSag - m.tabanSol) * en * 1.12;
      g.style.width = `${tabanEn}px`;
      g.style.left = `${W / 2 - ortaX * en + ((m.tabanSol + m.tabanSag) / 2) * en}px`;
      g.style.top = `${H}px`;
    }
  };
  if (img.complete && img.naturalWidth) requestAnimationFrame(yap); else img.addEventListener('load', () => requestAnimationFrame(yap), { once: true });
  oturtulanlar.add(() => (img.isConnected ? (yap(), true) : false));
}

const oturtulanlar = new Set<() => boolean>();
if (typeof window !== 'undefined') {
  let zaman = 0;
  window.addEventListener('resize', () => {
    clearTimeout(zaman);
    zaman = window.setTimeout(() => { for (const f of [...oturtulanlar]) if (!f()) oturtulanlar.delete(f); }, 120);
  });
}
