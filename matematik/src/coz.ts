// Matematik · çizimi önden çözme ve boş karesiz resim değişimi (kare animasyonları ortak kullanır; deney/src/coz.ts ile aynı).
/**
 * Kare değişiminde boş kare kalmasın (14 Aralık: yeni resim çözülene dek nesne bir kare kayboluyordu): yeni çizim önce çözülür,
 * eskisi o ana dek durur. Çözülmüş çizimler elde tutulur; ikinci kez gösterilen kare aynı anda gelir.
 */
const cozulmus = new Map<string, HTMLImageElement>();
export function coz(url: string | undefined): Promise<void> {
  if (!url || cozulmus.has(url)) return Promise.resolve();
  const i = new Image();
  i.src = url;
  return i.decode().then(() => { cozulmus.set(url, i); }, () => undefined);
}
const istenen = new WeakMap<HTMLImageElement, string>();
export function resimGoster(img: HTMLImageElement, url: string) {
  img.decoding = 'sync';
  istenen.set(img, url);
  if (cozulmus.has(url)) { img.src = url; return; }
  void coz(url).then(() => { if (istenen.get(img) === url) img.src = url; });
}
/** Çizim çözülmüş ve hemen gösterilebilir mi? */
export const cozulduMu = (url: string) => cozulmus.has(url);
