// Minik Doktor · oynama kaydı ("Anne Baba" sayfası için): hangi vaka kaç kez sonuna kadar oynandı, en son ne zaman.
// Vakalar bitince kendi kökünde (#doktor) data-asama="son" yazar; kayıt bunu tek bir gözlemciyle tutar, vaka modüllerine
// dokunmaz. Kontrol ziyareti (DOKTOR-PLAN madde 4) ayrı sayılır: vaka kontrol kipinde açılınca kökte data-kontrol="<oyun>"
// durur (kontrolIsaretle). Bilgiler yalnız bu cihazda (localStorage). Saf hesap + tek gözlemci; çizim yok.
import { TUM_VAKALAR, VAKASI, VAKA_HASTASI, type HastaAdi, type VakaAdi } from '../klinik/veri';

export const OYNAMA_ANAHTARI = 'minkino-doktor-oynama-v1';
export interface Oynama { /** sonuna kadar oynanma sayısı */ sayi: number; /** en son bitişi (ms, Date.now) */ son: number; }
export interface OynamaKaydi { s: 1; vaka: Partial<Record<VakaAdi, Oynama>>; kontrol: Partial<Record<HastaAdi, Oynama>>; }

/** oyun adı (?oyun=… / data-oyun) → vaka; bir oyunun tek vakası var */
export const OYUNUN_VAKASI: Readonly<Record<string, VakaAdi>> = Object.fromEntries(TUM_VAKALAR.map(v => [VAKASI[v], v]));

const oynamaMi = (x: unknown): x is Oynama => !!x && typeof x === 'object'
  && Number.isFinite((x as Oynama).sayi) && (x as Oynama).sayi >= 1 && Number.isFinite((x as Oynama).son) && (x as Oynama).son >= 0;
function tablo<A extends string>(v: unknown, adlar: readonly string[]): Partial<Record<A, Oynama>> {
  const t: Partial<Record<A, Oynama>> = {};
  if (v && typeof v === 'object') for (const [a, o] of Object.entries(v as Record<string, unknown>)) if (adlar.includes(a) && oynamaMi(o)) t[a as A] = { sayi: Math.floor(o.sayi), son: o.son };
  return t;
}
/** bozuk ya da eski kayıt sessizce boş sayılır */
export function oynamaOku(metin: string | null): OynamaKaydi {
  try {
    const v = JSON.parse(metin ?? '') as Record<string, unknown>;
    return { s: 1, vaka: tablo<VakaAdi>(v?.vaka, TUM_VAKALAR), kontrol: tablo<HastaAdi>(v?.kontrol, Object.values(VAKA_HASTASI)) };
  } catch { return { s: 1, vaka: {}, kontrol: {} }; }
}
export const oynamaYaz = (k: OynamaKaydi): string => JSON.stringify(k);
const artir = (o: Oynama | undefined, an: number): Oynama => ({ sayi: (o?.sayi ?? 0) + 1, son: an });
/** bir vaka (ya da kontrol ziyareti) sonuna kadar oynandı */
export function oynandi(k: OynamaKaydi, oyun: string, kontrol: boolean, an: number): OynamaKaydi {
  const v = OYUNUN_VAKASI[oyun];
  if (!v) return k;
  if (kontrol) { const h = VAKA_HASTASI[v]; return { ...k, kontrol: { ...k.kontrol, [h]: artir(k.kontrol[h], an) } }; }
  return { ...k, vaka: { ...k.vaka, [v]: artir(k.vaka[v], an) } };
}

/** vaka kontrol kipinde açılırken çağrılır (kontrol değilse işareti siler) */
export function kontrolIsaretle(kok: HTMLElement, oyun: string, kontrol: boolean): void {
  if (kontrol) kok.dataset.kontrol = oyun; else delete kok.dataset.kontrol;
}

/**
 * Kökü izler: data-asama "son" olunca o koşu bir kez sayılır (aşama "son"dan çıkınca ya da oyun değişince yeni koşu).
 * Oda (klinik), karne ve serbest muayene sayılmaz: yalnız vaka oyunları. Dönen işlev izlemeyi bırakır.
 */
export function oynamaIzle(kok: HTMLElement, simdi: () => number = Date.now): () => void {
  let sayilan: string | null = null;
  const bak = () => {
    const oyun = kok.dataset.oyun ?? '', asama = kok.dataset.asama;
    if (kok.dataset.kontrol && kok.dataset.kontrol !== oyun) delete kok.dataset.kontrol;     // başka oyuna geçildi: eski işaret düşer
    if (asama !== 'son') { sayilan = null; return; }
    if (sayilan === oyun || !OYUNUN_VAKASI[oyun]) return;
    sayilan = oyun;
    const kontrol = kok.dataset.kontrol === oyun;
    try {
      localStorage.setItem(OYNAMA_ANAHTARI, oynamaYaz(oynandi(oynamaOku(localStorage.getItem(OYNAMA_ANAHTARI)), oyun, kontrol, simdi())));
    } catch { /* özel pencere: oyun kayıtsız sürer */ }
    if (kontrol) delete kok.dataset.kontrol;
  };
  const g = new MutationObserver(bak);
  g.observe(kok, { attributes: true, attributeFilter: ['data-asama', 'data-oyun'] });
  return () => g.disconnect();
}
