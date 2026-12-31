/** Anne Baba sayfası (abonelik, dil, uyku vakti, okul günlüğü). Menünün kendisi: yatay-menu.ts */
import { dilDugmesi } from './dil-secimi';
import { abonelikEkrani } from '../../src/abonelik/ekran';
import { incelemeKoduAc } from '../../src/abonelik/inceleme';
import { durumuTazele, saglayici } from '../../src/abonelik/satin';
import { erisimDinle, incelemeAcikMi, premiumAyarla, premiumMu } from '../../src/engine/erisim';
import { ABONELIK_YONETIM, GIZLILIK_ADRESI, ILETISIM_EPOSTA, SARTLAR_ADRESI } from '../../src/kabuk/ayar';
import { premiumGirisiVar, uygulamaPlatformu } from '../../src/kabuk/ortam';
import {anaokuluGunlugu} from './okul-gunlugu';
import { efekt } from '../../src/audio/ses';
import { uykuEtkinMi, uykuyaGec } from './uyku';
import '../../src/karakter/karakter.css';
import { h, svg } from '../../src/ui/dom';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { minkinoLogo } from '../../src/ui/logo';
import { yuvarlakDugme } from '../../src/ui/ortak';
import type { Ekran, Uygulama } from '../../src/uygulama';

/** Anne Baba sayfasının resmi: assets/uygulama/ebeveyn-kosesi.webp (gözlüklü, kitaplı Mino); dosya gelince kullanılır */
const EBEVEYN_RESIM = Object.values(
  import.meta.glob<string>('../../assets/uygulama/ebeveyn-kosesi.webp', { eager: true, query: '?url', import: 'default' }),
)[0] as string | undefined;

/** Anne Baba sayfasının satır simgesi (ortak çizilmiş takım, 56 px) */
function ebeveynSatir(ikon: string, sinif: string, ...ic: (HTMLElement | string | null | false | undefined)[]): HTMLElement {
  return h(
    `section.eb-satir${sinif ? '.' + sinif : ''}`,
    {},
    h('span.eb-simge', { 'aria-hidden': 'true' }, svg(ikon)),
    h('div.eb-icerik', {}, ...ic),
  );
}

/** Anne Baba → "Uyku vakti": her saatte ritüeli başlatır. Bayrak kapalıyken yok. */
function uykuBolumu(app: Uygulama): HTMLElement[] {
  if (!uykuEtkinMi()) return [];
  const dugme = h('button.dugme.od-genis.ug-uyku-dugme', { type: 'button' }, 'Uyku vaktini başlat');
  dugme.addEventListener('click', () => {
    efekt.secim();
    uykuyaGec(app);
  });
  return [
    ebeveynSatir(
      ISARET.yildiz,
      'eb-satir-uyku',
      h('h2', {}, 'Uyku vakti'),
      h('p', {}, "Mino ile Kino'yu birlikte yatırın. Uygulama sabaha kadar uyur."),
      h('div.ug-baglantilar', {}, dugme),
    ),
  ];
}

// ---------------------------------------------------------------- Anne Baba sayfası (ayarlar)
export function ayarlarEkrani(app: Uygulama): Ekran {
  const geri = yuvarlakDugme(CIZIM.geri, 'Ana menü', () => app.git('menu'), 'kucuk');
  const uygulamada = !!uygulamaPlatformu();
  // dış bağlantılar: gizlilik politikası ve kullanım koşulları web sitesinde
  const baglanti = (adres: string, yazi: string) => h('a.ince-dugme.od-genis.ug-baglanti', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, yazi);
  // abonelik (yalnız uygulamada): durum + abonelik ekranı (satın alımları geri yükleme orada)
  const aboneDurum = h('p.ug-abone-durum');
  const durumYaz = () => {
    aboneDurum.textContent = incelemeAcikMi()
      ? 'Tüm içerik açıldı (inceleme)'
      : premiumMu()
        ? 'Premium açık'
        : 'Bazı oyunlar ücretsiz. Premium ile hepsi açılır.';
    aboneDurum.classList.toggle('acik', premiumMu());
    aboneDugme.hidden = premiumMu();
  };
  const aboneDugme = h('button.dugme.od-genis.od-pembe.ug-abone-dugme', { type: 'button' }, svg(ISARET.tac), 'Premium Ol');
  aboneDugme.addEventListener('click', async () => {
    efekt.secim();
    await abonelikEkrani(app.kok);
    durumYaz();
  });
  durumYaz();
  // abonelik mağazada değiştiyse (kod girildi, iptal edildi) yazı kendiliğinden yenilenir
  const erisimBirak = erisimDinle(durumYaz);
  if (uygulamada) void durumuTazele();
  // satın alımları geri yükle (mağaza kuralı: abonelik ekranına girmeden de bulunabilsin)
  const geriYukleDugme = h('button.ince-dugme.od-genis.ug-baglanti.ug-geri-yukle', { type: 'button' }, 'Satın alımları geri yükle');
  geriYukleDugme.addEventListener('click', async () => {
    efekt.dokunma();
    const s = await saglayici();
    if (!s) {
      aboneDurum.textContent = 'Abonelik çok yakında. Şimdilik bütün oyunlar açık!';
      return;
    }
    geriYukleDugme.setAttribute('disabled', '');
    aboneDurum.textContent = 'Satın alımlar kontrol ediliyor…';
    try {
      const var_ = await s.geriYukle();
      premiumAyarla(var_, 'geri-yukle');
      durumYaz();
      if (!var_) aboneDurum.textContent = 'Bu hesapta etkin bir abonelik bulunamadı.';
    } catch {
      aboneDurum.textContent = 'Mağazaya şu an ulaşılamıyor. Lütfen tekrar deneyin.';
    } finally {
      geriYukleDugme.removeAttribute('disabled');
    }
  });
  // mağaza inceleme kodu (inceleme ekibi satın alamaz): sade, en altta; doğru kodla bu cihazda her şey açılır
  const incelemeDugme = h('button.ince-dugme.od-genis.ug-baglanti.ug-inceleme', { type: 'button' }, 'İnceleme kodu');
  incelemeDugme.addEventListener('click', async () => {
    efekt.dokunma();
    await incelemeKoduAc(app.kok);
    durumYaz();
  });
  const platform = uygulamaPlatformu();
  const yonet = platform ? baglanti(ABONELIK_YONETIM[platform], 'Aboneliği yönet') : null;
  const gunlukler = anaokuluGunlugu();
  const el = h(
    'div.ug-ayarlar',
    {},
    h('div.ust-cubuk', {}, geri, h('h1', {}, 'Anne Baba'), h('div.ug-bosluk')),
    h(
      'div.ug-ayarlar-ic',
      {},
      h(
        'div.ug-ayarlar-kutu',
        {},
        // sahne: bugünkü düz 2D Mino ve asıl MINKINO logosu; dikeyde üstte, yatayda solda
        h(
          'div.ug-ayarlar-sahne',
          {},
          h(
            'div.ug-ayarlar-karakter',
            {},
            EBEVEYN_RESIM
              ? h('img.ug-ayarlar-resim', { src: EBEVEYN_RESIM, alt: '', draggable: 'false', decoding: 'async' })
              : svg(ISARET.ebeveyn, 'ug-ayarlar-ikon'),
          ),
          minkinoLogo('sade', 'ug-ayarlar-logo'),
        ),
        h(
          'div.ug-ayarlar-bilgi',
          {},
          ...(premiumGirisiVar()
            ? [
                ebeveynSatir(
                  ISARET.tac,
                  'eb-satir-abone',
                  h('h2', {}, 'Minkino Premium'),
                  aboneDurum,
                  aboneDugme,
                  h('div.ug-baglantilar', {}, geriYukleDugme, ...(yonet ? [yonet] : [])),
                ),
              ]
            : []),
          ebeveynSatir(ISARET.dil, 'eb-satir-dil', dilDugmesi(false)),
          ...(gunlukler.length ? [ebeveynSatir(ISARET.album, 'eb-satir-gunluk', ...gunlukler)] : []),
          ...uykuBolumu(app),
          ebeveynSatir(
            ISARET.gizlilik,
            'eb-satir-gizlilik',
            h('h2', {}, 'Gizlilik ve güvenlik'),
            h('p', {}, 'Reklam yok. Kişisel veri toplanmaz; ilerleme yalnızca bu cihazda saklanır. Mikrofon sesi anlık işlenir, kaydedilmez.'),
            h('div.ug-baglantilar', {}, baglanti(GIZLILIK_ADRESI, 'Gizlilik politikası'), baglanti(SARTLAR_ADRESI, 'Kullanım koşulları')),
          ),
          ebeveynSatir(
            ISARET.mesaj,
            'eb-satir-iletisim',
            h('h2', {}, 'Bize yazın'),
            h('p', {}, 'Soru, öneri ya da sorun için:'),
            h('div.ug-baglantilar', {}, h('a.ince-dugme.od-genis.ug-baglanti.ug-eposta', { href: `mailto:${ILETISIM_EPOSTA}` }, ILETISIM_EPOSTA)),
          ),
          ...(uygulamada ? [h('div.ug-baglantilar.ug-inceleme-yer', {}, incelemeDugme)] : []),
        ),
      ),
    ),
  );
  return { el, kapat: erisimBirak };
}

