import { adaResmi, resim } from '../varlik';
import harita from '../../pozlar/sinif-harita.webp?url';
import album from '../../pozlar/sinif-album.webp?url';
import raf from '../../pozlar/sinif-raf.webp?url';
import yuva from '../../../assets/kartlar/album/yuva.webp?url';

const ilk = { harita, album, raf };
type Nesne = keyof typeof ilk;
const duruslar = new Map<Nesne, HTMLImageElement>();
type Kapi = Nesne | 'ciftlik';
const asil = { harita: 'sahne-ana/harita-0', album: 'sahne-ana/album-0', raf: 'sahne-ana/raf-0', ciftlik: 'sahne/ciftlik' };

// Aynı sayfadaki sınıfa dönüşlerde de indirilmekte olan veya çözülmüş resmi kullan.
const resimler = new Map<string, { img: HTMLImageElement; sonuc: Promise<boolean> }>();
// CSS arka planı ve Image iş parçacığı önbelleksiz tarayıcıda aynı yuvayı
// iki kez isteyebilir. Küçük resmi tek kez alıp iki yerde de aynı kaynağı kullan.
let yuvaIstegi: Promise<boolean> | undefined;
function yuvayiGetir() {
  return yuvaIstegi ??= (async () => {
    try {
      const yanit = await fetch(yuva, { priority: 'high' });
      if (!yanit.ok) throw new Error('Yuva yüklenemedi');
      const adres = URL.createObjectURL(await yanit.blob());
      if (await getir(adres, true)) {
        document.getElementById('ingilizce')?.style.setProperty('--ing-yuva', `url("${adres}")`);
        return true;
      }
      URL.revokeObjectURL(adres);
    } catch { /* Sonraki dokunuşta yeniden denenebilir. */ }
    yuvaIstegi = undefined;
    return false;
  })();
}

function getir(adres: string, hemen = false): Promise<boolean> {
  const once = resimler.get(adres);
  if (once) {
    if (hemen) once.img.fetchPriority = 'high';
    return once.sonuc;
  }
  const img = new Image();
  img.fetchPriority = hemen ? 'high' : 'low';
  img.src = adres;
  const sonuc = img.decode().then(() => true, () => {
    resimler.delete(adres);
    return false;
  });
  resimler.set(adres, { img, sonuc });
  return sonuc;
}

export function sinifYukleme() {
  let acik = true;
  let secim: { kapi: Kapi; hazir: Promise<boolean[]> } | undefined;
  function ilkKare(id: string) {
    if (!Object.hasOwn(ilk, id)) return;
    const ad = id as Nesne;
    const hazir = duruslar.get(ad);
    if (hazir) return hazir;
    const img = new Image();
    img.className = 'ing-sh-resim';
    img.alt = '';
    img.draggable = false;
    img.src = ilk[ad];
    duruslar.set(ad, img);
    return img;
  }

  function oncelik(kapi: Kapi) {
    if (secim?.kapi === kapi) return;
    const fonlar = {
      harita: [resim('harita/deniz'), adaResmi('kasaba-ada')],
      album: [yuva],
      raf: [resim('sahne/kitaplik')],
      ciftlik: [(innerWidth / innerHeight < 1.55 && resim('ciftlik/alan-ciftlik-uzun')) ||
        resim('ciftlik/alan-ciftlik') || resim('sahne/ciftlik')],
    };
    // Dokunma animasyonu sırasında hedefin asıl zemini öne geçer. Büyük düğmeyi bekleme.
    const hazir = Promise.all(fonlar[kapi].map(a => a === yuva ? yuvayiGetir() : a ? getir(a, true) : true));
    secim = { kapi, hazir };
    const adres = resim(asil[kapi]);
    if (adres) void getir(adres, true);
    if (kapi === 'raf') {
      const kapak = resim('kitap/ciftlik');
      if (kapak) void getir(kapak, true);
    }
  }

  function bagla(kok: HTMLElement) {
    kok.addEventListener('click', e => {
      const dugme = e.target instanceof Element ? e.target.closest('button') : null;
      const id = dugme?.dataset.nesne;
      if (id && Object.hasOwn(ilk, id)) oncelik(id as Nesne);
      else if (dugme?.classList.contains('ing-sh-pencere')) oncelik('ciftlik');
      else secim = undefined;
    }, true);
  }

  function gec(kapi: Kapi, ac: () => void) {
    return async () => {
      const bu = secim;
      if (!bu || bu.kapi !== kapi) return;
      const yuklendi = await bu.hazir;
      if (!acik || secim !== bu) return;
      secim = undefined;
      if (yuklendi.every(Boolean)) ac();
    };
  }

  async function sirala() {
    // Bunların ilk üçü kapıların kendisi. Çiftlik kitabı eski menüdeki yedek kapak.
    for (const yol of [asil.harita, asil.album, asil.raf, 'kitap/ciftlik', asil.ciftlik]) {
      if (secim) await secim.hazir;
      if (!acik) return;
      const adres = resim(yol);
      if (!adres || !await getir(adres) || !acik) continue;
      const id = (Object.keys(ilk) as Nesne[]).find(k => asil[k] === yol);
      if (id) {
        const img = duruslar.get(id);
        if (img && img.getAttribute('src') !== adres) img.src = adres;
      }
    }
  }
  function birak() {
    acik = false;
    secim = undefined;
    // Üç çözülen resmi tut, ayrıldığımız sınıfın DOM ağacını serbest bırak.
    for (const img of duruslar.values()) img.remove();
  }
  return { ilkKare, bagla, gec, sirala, birak };
}
