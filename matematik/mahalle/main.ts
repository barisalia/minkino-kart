// Minkino Matematik · Mahalle Girişi ve Akış Yöneticisi (Hat 1: Şenlik)
import {
  aktifDil,
  buyukMu,
  dilDegistir,
  oyunTamamla,
  SEFERLER,
  seferDurumu,
  seferIlerlet,
  seferIptal,
  seviyeDegistir,
  tr,
  type EkranId,
} from './durum';
import { haritaKur } from './harita';
import { balonTezgahiKur } from './oyun-balon';
import { havalanKur } from './oyun-havalan';
import { gulumseyinKur } from './oyun-gulumseyin';
import { dansKur } from './oyun-dans';
import { senlikFinaliKur } from './final-senlik';
import { yolTamiriKur } from './oyun-yol';
import { tepsiKur } from './oyun-tepsi';
import { limonataKur } from './oyun-limonata';
import { tahterevalliKur } from './oyun-tahterevalli';
import { ucurtmaKur } from './oyun-ucurtma';
import { piknikFinaliKur } from './final-piknik';
import { cizmelerKur } from './oyun-cizmeler';
import { salKur } from './oyun-sal';
import { kopruKur } from './oyun-kopru';
import { merdivenKur } from './oyun-merdiven';
import { dalYoluKur } from './oyun-dal';
import { dereFinaliKur } from './final-dere';
import { desteKur } from './oyun-deste';
import { mektupAyirmaKur } from './oyun-mektup';
import { kapiNumaralariKur } from './oyun-kapi';
import { paketSepetiKur } from './oyun-paket';
import { asansorTamiriKur } from './oyun-asansor';
import { buyukSenlikKur } from './final-buyuk';
import { serbestMeydanKur } from './serbest-meydan';
import { seferlerKur } from './seferler';
import { olcekGuncelle, resim } from './ortak-ui';
import { konusmaDurdur, konusuyorMu, sesAcKapat, sesUyandir, tekrarDinle } from './ses';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';
import { ISARET } from '../../src/ui/ortak-dugme';

canliDugmeSus(konusuyorMu);
canliDugmeleriBagla();

const sahne = document.getElementById('sahne')!;
const geriBtn = document.getElementById('btn-geri') as HTMLButtonElement;
const dinleBtn = document.getElementById('btn-dinle') as HTMLButtonElement;
const sesBtn = document.getElementById('btn-ses') as HTMLButtonElement;
const seviyeGrup = document.getElementById('seviye-grup')!;
const seviyeBtn = document.getElementById('btn-seviye') as HTMLButtonElement;
const dilBtn = document.getElementById('btn-dil') as HTMLButtonElement;
const seferSeridi = document.getElementById('sefer-seridi')!;
const gomuluKatman = document.getElementById('gomulu-katman')!;
const gomuluCerceve = document.getElementById('gomulu-cerceve') as HTMLIFrameElement;

let aktifEkran: EkranId = 'harita';
let temizle: (() => void) | null = null;
let gomuluIzleyici = 0;

function olcekle() {
  const s = Math.min(window.innerWidth / 1600, window.innerHeight / 960);
  document.documentElement.style.setProperty('--s', String(s));
  olcekGuncelle(s);
}
window.addEventListener('resize', olcekle);
olcekle();

// Sırayla yanan beyaz + pembe dokunma hattı (KULLANICI-KURALLARI.md)
let nabizIndeksi = 0;
let oncekiNabiz: Element | null = null;
window.setInterval(() => {
  if (!gomuluKatman.hidden) return;
  oncekiNabiz?.classList.remove('sira');
  const adaylar = [...document.querySelectorAll('#sahne button.dokunulur:enabled, #ust-cubuk button.yuvarlak:enabled:not([hidden])')].filter(
    (b) => (b as HTMLElement).offsetWidth > 0,
  );
  if (!adaylar.length) return;
  oncekiNabiz = adaylar[nabizIndeksi++ % adaylar.length];
  oncekiNabiz.classList.add('sira');
}, 980);

const SEFER_IKON: Record<string, string> = {
  dolmus: '/assets/matematik/dolmus/govde.webp',
  tepsi: '/assets/matematik/hat2/borek-tepsi.webp',
  limonata: '/assets/sef/tepsi/icecek/limon-surahi.webp',
  balon: '/assets/matematik/ortak/balon-arabasi.webp',
  havalan: '/assets/matematik/ortak/balon-buyuk.webp',
  dans: '/assets/matematik/hat1/mino-dans-zipla.webp',
  tahterevalli: '/assets/matematik/hat2/sandik-5.webp',
  yol: '/assets/matematik/hat2/tas-altigen.webp',
  cizmeler: '/assets/matematik/hat3/cizme-kirmizi.webp',
  sal: '/assets/matematik/hat3/tahta-sal.webp',
  kopru: '/assets/matematik/hat3/tahta-plank.webp',
  dal: '/assets/matematik/hat3/ok-sag.webp',
  deste: '/assets/matematik/hat4/deste-paket.webp',
  asansor: '/assets/matematik/asansor2/kabin-on.webp',
  gulumseyin: '/assets/matematik/hat1/kino-kamera.webp',
};

function seferSeridiGuncelle() {
  const sf = seferDurumu();
  if (!sf || sf.bitti || aktifEkran === 'harita' || aktifEkran === 'seferler') {
    seferSeridi.hidden = true;
    seferSeridi.replaceChildren();
    return;
  }
  const tanim = SEFERLER.find((s) => s.id === sf.id);
  if (!tanim) return;
  seferSeridi.hidden = false;
  seferSeridi.replaceChildren();
  tanim.zincir.forEach((oid, idx) => {
    const kutu = document.createElement('div');
    kutu.className = `sf-mini ${idx === sf.adim ? 'aktif' : idx < sf.adim ? 'tamam' : ''}`;
    kutu.append(resim(SEFER_IKON[oid]));
    if (idx < sf.adim) kutu.append(resim('/assets/ortak/dugme/isaret/onay.webp', 'sf-mini-tik'));
    seferSeridi.append(kutu);
  });
}

function ustCubukGuncelle() {
  document.documentElement.lang = aktifDil;
  document.title = tr('Minkino · Matematik Mahallesi', 'Minkino · Math Neighborhood');
  // Seviye, dil ve ses kapama yalnız Mahalle Haritası'nda görünür — oyun içi Dolmuş/Mısır gibi tertemiz (tek megafon: Tekrar Dinle)!
  seviyeGrup.hidden = aktifEkran !== 'harita';
  sesBtn.hidden = aktifEkran !== 'harita';
  if (aktifEkran === 'harita') dinleBtn.hidden = true;
  seferSeridiGuncelle();
  seviyeBtn.textContent = buyukMu()
    ? tr('5–6 Yaş', 'Ages 5–6')
    : tr('2–4 Yaş', 'Ages 2–4');
  seviyeBtn.classList.toggle('od-pembe', buyukMu());
  dilBtn.innerHTML = ISARET.dil + (aktifDil === 'tr' ? 'TR' : 'EN');
  geriBtn.setAttribute('aria-label', aktifEkran === 'harita' ? tr('Ana menü', 'Main menu') : tr('Mahalleye dön', 'Back to neighborhood'));
  dinleBtn.setAttribute('aria-label', tr('Tekrar dinle', 'Listen again'));
  sesBtn.setAttribute('aria-label', tr('Sesi aç / kapat', 'Mute / unmute'));
}

function gomuluKapat() {
  window.clearInterval(gomuluIzleyici);
  gomuluIzleyici = 0;
  gomuluKatman.hidden = true;
  gomuluCerceve.src = 'about:blank';
}

/** Onaylı Dolmuş ve Mısır Makinesi oyunlarını kodlarına dokunmadan tam ekran açar ve dönüşü/bitişi yakalar. */
function gomuluOyunAc(id: 'dolmus' | 'misir') {
  const yas = buyukMu() ? 5 : 4;
  const yol =
    id === 'dolmus'
      ? `/matematik/yeni/dolmus/index.html?yas=${yas}&lang=${aktifDil}`
      : `/matematik/referans/index.html?yas=${yas}&lang=${aktifDil}`;

  gomuluKatman.hidden = false;
  gomuluCerceve.src = yol;

  let bittiIsaretlendi = false;
  const bagla = () => {
    try {
      const doc = gomuluCerceve.contentDocument;
      if (!doc) return;
      const icGeri = doc.getElementById('geri');
      if (icGeri && !icGeri.dataset.mahalleBagli) {
        icGeri.dataset.mahalleBagli = '1';
        icGeri.addEventListener(
          'click',
          (ev) => {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            gomuluKapat();
            ekranaGit('harita');
          },
          true,
        );
      }
      const sahneIc = doc.getElementById('sahne');
      const sonNav = doc.getElementById('son');
      const bittiMi =
        sahneIc?.dataset.phase === 'ended' || (sonNav !== null && !sonNav.hidden);
      if (bittiMi && !bittiIsaretlendi) {
        bittiIsaretlendi = true;
        oyunTamamla(id, (k) => {
          if (id === 'dolmus') {
            k.akan.kisiSayisi = buyukMu() ? 6 : 4;
          }
        });
        // Sefer içindeysek Dolmuş bitince sonraki durağa (Tepsi) zarifçe geç!
        if (seferDurumu()) {
          window.setTimeout(() => {
            const s = seferIlerlet();
            if (s) ekranaGit(s);
          }, 1800);
        }
      }
    } catch {
      /* iframe henüz yükleniyor */
    }
  };

  gomuluCerceve.onload = bagla;
  window.clearInterval(gomuluIzleyici);
  gomuluIzleyici = window.setInterval(bagla, 450);
}

function ekranaGit(hedef: EkranId) {
  sesUyandir();
  konusmaDurdur();
  temizle?.();
  temizle = null;
  gomuluKapat();
  aktifEkran = hedef;
  sahne.dataset.ekran = hedef;

  // Ekran tipine göre sıfır-letterbox ufuk fon rengini ayarla
  if (hedef === 'harita') document.body.dataset.sahne = 'harita';
  else if (hedef === 'havalan' || hedef === 'paket') document.body.dataset.sahne = 'apartman';
  else if (hedef === 'tepsi' || hedef === 'limonata') document.body.dataset.sahne = 'sofra';
  else if (hedef === 'deste' || hedef === 'mektup') document.body.dataset.sahne = 'posta';
  else if (hedef === 'kapi') document.body.dataset.sahne = 'sokak';
  else if (hedef === 'asansor') document.body.dataset.sahne = 'asansor';
  else if (hedef === 'cizmeler') document.body.dataset.sahne = 'camur';
  else if (hedef === 'sal' || hedef === 'kopru') document.body.dataset.sahne = 'dere';
  else if (hedef === 'merdiven' || hedef === 'dal' || hedef === 'final-dere') document.body.dataset.sahne = 'agac';
  else if (hedef === 'yol' || hedef === 'tahterevalli' || hedef === 'ucurtma' || hedef === 'final-piknik')
    document.body.dataset.sahne = 'park';
  else document.body.dataset.sahne = 'meydan';

  ustCubukGuncelle();

  if (hedef === 'dolmus' || hedef === 'misir') {
    gomuluOyunAc(hedef);
    return;
  }

  const oyundanGit = (sonraki: EkranId) => {
    if (sonraki === 'harita') {
      seferIptal();
      ekranaGit('harita');
      return;
    }
    if (seferDurumu() && aktifEkran !== 'harita' && aktifEkran !== 'seferler') {
      const s = seferIlerlet();
      if (s) {
        ekranaGit(s);
        return;
      }
    }
    ekranaGit(sonraki);
  };

  if (hedef === 'harita') {
    seferIptal();
    temizle = haritaKur(sahne, ekranaGit);
  } else if (hedef === 'balon') {
    temizle = balonTezgahiKur(sahne, oyundanGit);
  } else if (hedef === 'havalan') {
    temizle = havalanKur(sahne, oyundanGit);
  } else if (hedef === 'gulumseyin') {
    temizle = gulumseyinKur(sahne, oyundanGit);
  } else if (hedef === 'dans') {
    temizle = dansKur(sahne, oyundanGit);
  } else if (hedef === 'final') {
    temizle = senlikFinaliKur(sahne, ekranaGit);
  } else if (hedef === 'yol') {
    temizle = yolTamiriKur(sahne, oyundanGit);
  } else if (hedef === 'tepsi') {
    temizle = tepsiKur(sahne, oyundanGit);
  } else if (hedef === 'limonata') {
    temizle = limonataKur(sahne, oyundanGit);
  } else if (hedef === 'tahterevalli') {
    temizle = tahterevalliKur(sahne, oyundanGit);
  } else if (hedef === 'ucurtma') {
    temizle = ucurtmaKur(sahne, oyundanGit);
  } else if (hedef === 'final-piknik') {
    temizle = piknikFinaliKur(sahne, ekranaGit);
  } else if (hedef === 'cizmeler') {
    temizle = cizmelerKur(sahne, oyundanGit);
  } else if (hedef === 'sal') {
    temizle = salKur(sahne, oyundanGit);
  } else if (hedef === 'kopru') {
    temizle = kopruKur(sahne, oyundanGit);
  } else if (hedef === 'merdiven') {
    temizle = merdivenKur(sahne, oyundanGit);
  } else if (hedef === 'dal') {
    temizle = dalYoluKur(sahne, oyundanGit);
  } else if (hedef === 'final-dere') {
    temizle = dereFinaliKur(sahne, ekranaGit);
  } else if (hedef === 'deste') {
    temizle = desteKur(sahne, oyundanGit);
  } else if (hedef === 'mektup') {
    temizle = mektupAyirmaKur(sahne, oyundanGit);
  } else if (hedef === 'kapi') {
    temizle = kapiNumaralariKur(sahne, oyundanGit);
  } else if (hedef === 'paket') {
    temizle = paketSepetiKur(sahne, oyundanGit);
  } else if (hedef === 'asansor') {
    temizle = asansorTamiriKur(sahne, oyundanGit);
  } else if (hedef === 'final-buyuk') {
    temizle = buyukSenlikKur(sahne, ekranaGit);
  } else if (hedef === 'serbest') {
    temizle = serbestMeydanKur(sahne, ekranaGit);
  } else if (hedef === 'seferler') {
    temizle = seferlerKur(sahne, ekranaGit);
  }
}

geriBtn.addEventListener('click', () => {
  if (aktifEkran === 'harita') {
    location.assign('/');
  } else {
    ekranaGit('harita');
  }
});

dinleBtn.addEventListener('click', () => {
  sesUyandir();
  tekrarDinle();
});

sesBtn.addEventListener('click', () => {
  sesAcKapat();
});

seviyeBtn.addEventListener('click', () => {
  seviyeDegistir(buyukMu() ? 'kucuk' : 'buyuk');
  ekranaGit(aktifEkran);
});

dilBtn.addEventListener('click', () => {
  dilDegistir(aktifDil === 'tr' ? 'en' : 'tr');
  ekranaGit(aktifEkran);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && aktifEkran !== 'harita') {
    ekranaGit('harita');
  }
});

const baslangic = new URLSearchParams(location.search).get('oyun') as EkranId | null;
const gecerli: EkranId[] = [
  'harita',
  'dolmus',
  'misir',
  'balon',
  'havalan',
  'gulumseyin',
  'dans',
  'final',
  'yol',
  'tepsi',
  'limonata',
  'tahterevalli',
  'ucurtma',
  'final-piknik',
  'cizmeler',
  'sal',
  'kopru',
  'merdiven',
  'dal',
  'final-dere',
  'deste',
  'mektup',
  'kapi',
  'paket',
  'asansor',
  'final-buyuk',
  'serbest',
  'seferler',
];
ekranaGit(baslangic && gecerli.includes(baslangic) ? baslangic : 'harita');
