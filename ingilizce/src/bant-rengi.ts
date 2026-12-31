/**
 * Dik tablet: sahne ekranın ortasında durur, üstünde ve altında boşluk kalır. Boşluk sahnenin kendi kenar rengiyle dolar
 * (gökyüzü yukarı, çimen ya da tahta zemin aşağı sürer); koyu lacivert boş bant görünmez (25 Aralık).
 * Renk, kenara değen en üstteki çizimin kenar sırasında en çok geçen renktir; çizim yoksa ekranın düz zemin rengi.
 */
const bilinen = new Map<string, string | null>();

async function kenarRengi(adres: string, alt: boolean): Promise<string | null> {
  const anahtar = (alt ? 'a' : 'u') + adres;
  const var_ = bilinen.get(anahtar);
  if (var_ !== undefined) return var_;
  let renk: string | null = null;
  try {
    const i = new Image();
    i.src = adres;
    await i.decode();
    const t = document.createElement('canvas');
    t.width = 256; t.height = 1;
    const c = t.getContext('2d', { willReadFrequently: true })!;
    c.imageSmoothingEnabled = false;
    c.drawImage(i, 0, alt ? i.naturalHeight - 3 : 2, i.naturalWidth, 1, 0, 0, 256, 1);
    const p = c.getImageData(0, 0, 256, 1).data;
    const say = new Map<string, { n: number; renk: string }>();
    for (let k = 0; k < p.length; k += 4) {
      if (p[k + 3] < 250) continue;
      const a = `${p[k] >> 4},${p[k + 1] >> 4},${p[k + 2] >> 4}`;
      const s = say.get(a);
      if (s) s.n++; else say.set(a, { n: 1, renk: `rgb(${p[k]},${p[k + 1]},${p[k + 2]})` });
    }
    const en = [...say.values()].sort((x, y) => y.n - x.n)[0];
    if (en && en.n > 40) renk = en.renk;
  } catch { /* okunamadı: düz zemin rengi */ }
  bilinen.set(anahtar, renk);
  return renk;
}

export function bantlariBoya(kok: HTMLElement): void {
  let sira = 0;
  let zaman = 0;
  const boya = async () => {
    const no = ++sira;
    const s = kok.getBoundingClientRect();
    if (s.top < 2) { document.body.style.background = ''; return; }
    const genis = [kok, ...kok.querySelectorAll<HTMLElement>('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= s.width * 0.96 && r.height > s.height * 0.3; }).reverse();
    const bul = async (alt: boolean) => {
      for (const e of genis) {
        const r = e.getBoundingClientRect();
        if (alt ? r.bottom < s.bottom - 14 : r.top > s.top + 14) continue;
        const g = getComputedStyle(e);
        if (g.visibility === 'hidden' || Number(g.opacity) < 0.5) continue;
        const adres = e instanceof HTMLImageElement ? e.currentSrc || e.src : /url\("(.+?)"\)/.exec(g.backgroundImage)?.[1];
        const renk = adres ? await kenarRengi(adres, alt) : null;
        if (renk) return renk;
        if (/^rgb\(/.test(g.backgroundColor)) return g.backgroundColor;
      }
      return null;
    };
    const [ust, alt] = [await bul(false), await bul(true)];
    if (no !== sira || !ust || !alt) return;
    document.body.style.background = `linear-gradient(${ust} 50%, ${alt} 50%)`;
  };
  // Ekran kurulurken ve açılış yumuşaması bitince; yatayda ilk satırda döner, iş yapmaz.
  const iste = () => { window.clearTimeout(zaman); zaman = window.setTimeout(() => void boya(), 380); };
  new MutationObserver(iste).observe(kok, { childList: true, subtree: true });
  addEventListener('resize', iste);
  iste();
}
