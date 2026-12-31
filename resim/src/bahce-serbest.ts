import { Akis, sonuc, type AnaBoya } from './boya-karistir';
import { FircaIzi, fircaIziHazir } from './firca-izi';
import { karma, rgb } from './kase';

/** Yatay kâğıt: eni sabit, altı ekranın boyuna göre kesilir. */
const W = 1480, H = 1140, Q = 1.2, KIRINTI = 420 * Q * Q;
/** Boş kâğıtta göz, ağız da çizilebilsin diye fırça incedir. */
const INCE_FIRCA = 0.62;
const SUREN = 128; // Akis.kaydet() tekrar sayısı × 128 + boya numarası
type Iz = ReturnType<Akis['kaydet']>;
/** `en` yoksa kayıt eski dik kâğıttandır (760×870, bir buçuk kat). */
interface Kayit { resim: Blob; iz: Iz; en?: number }
const ESKI = { w: 1140, h: 1305, kat: 0.72 * Q / 1.5 };
const bekleyen = new Map<string, Promise<void>>();

async function islem(anahtar: string, yaz?: Kayit): Promise<Kayit | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const ac = indexedDB.open('minkino-resim-bahce-serbest', 1);
    ac.onupgradeneeded = () => ac.result.createObjectStore('kagit');
    ac.onsuccess = () => resolve(ac.result);
    ac.onerror = () => reject(ac.error);
  });
  try {
    return await new Promise<Kayit | undefined>((resolve, reject) => {
      const tx = db.transaction('kagit', yaz ? 'readwrite' : 'readonly');
      const depo = tx.objectStore('kagit');
      const oku = yaz ? undefined : depo.get(anahtar);
      if (yaz) depo.put(yaz, anahtar);
      tx.oncomplete = () => resolve(oku?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

async function oku(anahtar: string) {
  await bekleyen.get(anahtar);
  return islem(anahtar).catch(() => undefined);
}

export async function kayitOku(anahtar: string): Promise<Blob | undefined> {
  return (await oku(anahtar))?.resim;
}

function sakla(anahtar: string, el: HTMLCanvasElement, iz: Iz) {
  // WebP duvar için. Düzenleme, sıkıştırılmış piksellerden renk tahmin etmeden sürer.
  const once = bekleyen.get(anahtar);
  const resim = new Promise<Blob | null>(f => el.toBlob(f, 'image/webp', 0.95));
  const yaz = Promise.all([once, resim]).then(async ([, blob]) => {
    if (blob) await islem(anahtar, { resim: blob, iz, en: W });
  }).catch(e => console.warn('Bahçe resmi kaydedilemedi', e));
  bekleyen.set(anahtar, yaz);
  void yaz.then(() => { if (bekleyen.get(anahtar) === yaz) bekleyen.delete(anahtar); });
}

const dolu = (iz: Iz) => iz.dizi.some(n => n % SUREN > 0);

/** Boş kâğıt: parmak nereye giderse orası boyanır, yeni renk eskisini örter; hiçbir yer kendiliğinden boyanmaz ve karışmaz. */
export async function serbestKur(kok: HTMLElement, anahtar: string, boya: () => readonly AnaBoya[],
  { degisti, bos }: { degisti: (dolu: boolean) => void; bos: () => void }) {
  const [kayit] = await Promise.all([oku(anahtar), fircaIziHazir()]);
  const el = document.createElement('canvas');
  el.width = W * Q; el.height = H * Q;
  // Kâğıdın eni sabittir, boyu ekrana göre değişir: çizim ezilmez, taşan altı görünmez.
  el.style.cssText = `display:block;width:100%;height:auto;aspect-ratio:${W}/${H};touch-action:none;user-select:none;pointer-events:auto`;
  const g = el.getContext('2d')!;
  const akis = new Akis(el.width, el.height, 7 * Q, b => rgb(sonuc(b).hex), false, r => karma(r, [40, 24, 60], 0.2));
  let iz: FircaIzi | undefined, parmak: number | undefined, kare = 0, silinen: Iz | undefined;
  const dinle = new AbortController();
  const ayar = { signal: dinle.signal };
  function goster(p = akis.degisen()) {
    if (!p || !p.w || !p.h) return;
    const v = g.createImageData(p.w, p.h);
    akis.goruntu(p, v.data);
    g.putImageData(v, p.x, p.y);
  }
  const hepsi = { x: 0, y: 0, w: el.width, h: el.height };
  function nokta(e: PointerEvent) {
    const r = el.getBoundingClientRect();
    return { x: W * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: H * Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  }
  function bitir() {
    if (!iz) return;
    iz.kaldir(); iz = undefined; parmak = undefined;
    cancelAnimationFrame(kare); kare = 0;
    akis.topla(KIRINTI); goster();
    sakla(anahtar, el, akis.kaydet());
    degisti(true);
  }
  el.addEventListener('pointerdown', e => {
    if (iz || !e.isPrimary || e.button !== 0) return;
    const b = [...boya()];
    if (!b.length) return bos();
    el.setPointerCapture(e.pointerId);
    parmak = e.pointerId; silinen = undefined;
    akis.basla(b);
    iz = new FircaIzi(akis, Q, nokta(e), INCE_FIRCA);
    goster();
  }, ayar);
  el.addEventListener('pointermove', e => {
    if (!iz || e.pointerId !== parmak) return;
    iz.uzat(nokta(e));
    if (!kare) kare = requestAnimationFrame(() => { kare = 0; goster(); });
  }, ayar);
  for (const ad of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    el.addEventListener(ad, e => {
      if (e.pointerId !== parmak) return;
      if (ad === 'pointerup') iz?.uzat(nokta(e));
      bitir();
    }, ayar);
  window.addEventListener('pagehide', bitir, ayar);
  kok.append(el);
  // Eski dik kâğıttaki resim, küçülüp yatay kâğıdın ortasına oturur.
  const var_ = !!kayit && (kayit.en === W ? akis.yukle(kayit.iz) : akis.gom(kayit.iz, ESKI.w, ESKI.h, (el.width - ESKI.w * ESKI.kat) / 2, 0, ESKI.kat));
  if (var_) goster(hepsi);
  degisti(var_ && dolu(kayit.iz));
  return {
    kapat() { dinle.abort(); bitir(); el.remove(); },
    /** Kâğıt temizlenir; `geriAl` ile resim geri gelir. */
    temizle() { bitir(); silinen = akis.kaydet(); akis.sil(); goster(hepsi); sakla(anahtar, el, akis.kaydet()); degisti(false); },
    geriAl() { if (!silinen || !akis.yukle(silinen)) return; silinen = undefined; goster(hepsi); sakla(anahtar, el, akis.kaydet()); degisti(true); },
  };
}
