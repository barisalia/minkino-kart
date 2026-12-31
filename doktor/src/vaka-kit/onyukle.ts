// Minik Doktor · vaka önyükleme (Yönetici 26 Kasım: odadan vakaya geçiş 3,4–4,2 sn sürüyordu, çoğu çizimlerin çözülmesi; hedef
// önyüklenmiş vakada 1 sn'nin altı). Oda boştayken sıradaki hastanın vakası `onYukle(yas)` ile çağrılır: çizimler çözülüp burada
// hazır tutulur, sesler ses.ts'in kendi önbelleğine yüklenir; sahne kurulmaz, ekrana hiçbir şey eklenmez. Vaka sonra `baslat` ile
// açılınca kit (ve Dikenli Pati) çizimleri buradan alır. Bellek için en çok bir vaka önyüklü kalır: yenisi gelince öncekinin
// yalnız kendine ait çizimleri bırakılır. Önyüklenmemiş vaka açılırken çizimler buraya eklenmez (oynayış belleği büyütmez).

const resimler = new Map<string, Promise<HTMLImageElement>>();
let onyuklu: string | null = null;
let sonIs: Promise<void> = Promise.resolve();
let sonIlk: Promise<void> = Promise.resolve();

function coz(src: string, bu?: () => boolean): Promise<HTMLImageElement> {
  const r = new Image();
  r.src = src;
  return r.decode().then(() => r, () => {
    // Eski bir istek geç dönerse aynı adla yüklenen yeni çizimi silmesin.
    if (bu?.()) resimler.delete(src);
    return r;
  });
}
// Önyükleme en çok üç çizimi birden çözer (25 Aralık): sekseni birden çözülürken kapıya yürüyen hastanın hareketi takılıyordu.
const EN_COK = 3;
const bekleyen = new Map<string, { basla: () => void; /** artık istenmiyor: yüklenmeden kapanır */ birak: () => void }>();
let cozulen = 0;
function siradakini(): void {
  while (cozulen < EN_COK && bekleyen.size) { const [src, is] = bekleyen.entries().next().value!; bekleyen.delete(src); is.basla(); }
}
function sirayla(src: string): Promise<HTMLImageElement> {
  const is = new Promise<HTMLImageElement>(bitti => {
    bekleyen.set(src, {
      basla: () => { cozulen++; void coz(src, () => resimler.get(src) === is).then(r => { cozulen--; bitti(r); siradakini(); }); },
      birak: () => bitti(new Image()),
    });
  });
  return is;
}
/** çizimi verir: önyüklenmişse önbellekten (çoktan çözülmüş), yoksa yeni çözer (önbelleğe eklemez) */
export function resimAl(src: string): Promise<HTMLImageElement> {
  // Vaka açılıyor: sırada bekleyen çizim hemen çözülür.
  const sirada = bekleyen.get(src); if (sirada) { bekleyen.delete(src); sirada.basla(); }
  const hazir = resimler.get(src);
  // Çocuk çizim çözülmeden dokunduysa başarısız ön yüklemeyi bir kez daha dene.
  return hazir ? hazir.then(r => r.naturalWidth === 0 ? coz(src) : r) : coz(src);
}

/**
 * Vakanın açılışı (26 Aralık: yavaş cihazda perde 19 sn duruyordu, sekseni birden çözülüyordu). `ilk`: perde kalkınca görünen
 * çizimler, hemen çözülür. Öbürleri sırada bekler, üçer üçer arkada çözülür; hepsi gelince `hepsi` çözülür.
 * `resimler` baştan verilir: arkadan gelen çizimin nesnesi hazırdır, çözülünce dolar.
 */
export function acilisCizimleri(srcler: readonly string[], ilk: ReadonlySet<string>): { ilk: Promise<HTMLImageElement[]>; hepsi: Promise<HTMLImageElement[]>; bitti: () => boolean } {
  let bitti = false;
  const once = srcler.map(s => (ilk.has(s) ? resimAl(s) : null));
  const sozler = srcler.map((s, i) => {
    if (once[i]) return once[i];
    const hazir = resimler.get(s);
    // önyüklemede sırası gelmemişse sırasında kalır; hiç istenmemişse sıraya girer (önbelleğe eklenmez)
    if (hazir) return hazir.then(r => (r.naturalWidth === 0 ? coz(s) : r));
    return bekleyen.has(s) ? resimAl(s) : sirayla(s);
  });
  siradakini();
  const hepsi = Promise.all(sozler).then(r => { bitti = true; return r; });
  return { ilk: Promise.all(srcler.map((_, i) => once[i] ?? new Image())), hepsi, bitti: () => bitti };
}

/** çizimleri en çok üçü birden olacak şekilde çözer (aynı çizimin kopyaları bir kez) */
async function uceruCoz(resimler: readonly HTMLImageElement[]): Promise<void> {
  const kalan = [...new Map(resimler.filter(r => r.getAttribute('src')).map(r => [r.src, r])).values()];
  const serit = async () => { for (let r = kalan.shift(); r; r = kalan.shift()) await r.decode().catch(() => undefined); };
  await Promise.all(Array.from({ length: EN_COK }, serit));
}
/**
 * Perde yalnız masanın ilk çizimlerini bekler (`masa`). Yakın plan oynarken arkada çözülür ve opak masanın altında bir kez
 * çizdirilir ki geçişte takılmasın (`yakin`); yakın plana geçiş bunu bekler. `sonra`: masada olup sonra görünecek çizimler.
 */
export function perdeHazirligi(masa: HTMLElement, yakin: HTMLElement, sonra: ReadonlySet<string>, hepsi: Promise<unknown>, hizli = false): { masa: Promise<void>; yakin: Promise<void> } {
  const hub = [...masa.querySelectorAll('img')], gec = hub.filter(r => sonra.has(r.getAttribute('src') ?? ''));
  const ilk = uceruCoz(hub.filter(r => !gec.includes(r)));
  const arka = ilk.then(() => hepsi).then(() => uceruCoz([...yakin.querySelectorAll('img'), ...gec])).then(async () => {
    if (!yakin.classList.contains('vk-altta') || yakin.classList.contains('vk-uykuda')) return;
    yakin.style.visibility = 'visible';
    await new Promise(r => setTimeout(r, hizli ? 30 : 240));
    yakin.style.visibility = '';
  });
  return { masa: ilk, yakin: arka };
}

/** bir vakanın çizimlerini önyükler; önceki önyüklü vakanın yalnız ona ait çizimlerini bırakır (en çok bir vaka).
 *  `ilk` çizimler sıranın başına geçer; onlar çözülünce oda vakayı açabilir (`ilkOnyukleme`). */
export function onyukleKaydet(anahtar: string, srcler: readonly string[], ek: Promise<unknown> = Promise.resolve(), ilk?: ReadonlySet<string>): Promise<void> {
  const yeni = new Set(ilk ? [...srcler.filter(s => ilk.has(s)), ...srcler.filter(s => !ilk.has(s))] : srcler);
  for (const s of resimler.keys()) if (!yeni.has(s)) { resimler.delete(s); bekleyen.get(s)?.birak(); bekleyen.delete(s); }
  onyuklu = anahtar;
  for (const s of yeni) if (!resimler.has(s)) resimler.set(s, sirayla(s));
  siradakini();
  sonIs = Promise.all([...resimler.values(), ek]).then(() => undefined);
  sonIlk = ilk ? Promise.all([...ilk].map(s => resimler.get(s))).then(() => undefined) : sonIs;
  return sonIs;
}
/** son önyüklenen vakanın ilk sahnesi çözüldü */
export const ilkOnyukleme = (): Promise<void> => sonIlk;
/** son önyüklemenin bitişi (vaka modülleri `onYukle`'de döndürür) */
export const sonOnyukleme = (): Promise<void> => sonIs;
/** şu an önyüklü vaka (oyun:yaş) ya da null; test ve ölçüm için */
export const onyukluVaka = (): string | null => onyuklu;
/** önyüklü çizim sayısı (test ve ölçüm) */
export const onyukluSayisi = (): number => resimler.size;

/** vaka modülünün `onYukle`'si: baslat'ı yalnız yükleme kipinde çağırır (ekrana bir şey eklenmez), bitince çözülür */
export function onYukleyici<S extends object>(baslat: (kok: HTMLElement, yas: '2-3' | '4' | '5+', secenek: S) => void) {
  return (yas: '2-3' | '4' | '5+'): Promise<void> => {
    baslat(document.createElement('div'), yas, { onyukle: true } as unknown as S);
    return sonOnyukleme();
  };
}
