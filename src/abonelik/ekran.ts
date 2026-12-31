/**
 * Premium sayfası (Minkino Premium). Menüdeki "Premium" ve Anne Baba sayfasındaki "Premium Ol" düğmesi tek dokunuşla açar;
 * kilitli kart önce kısa bir açıklama ekranı gösterir, sağa kaydırınca buraya gelinir (31 Aralık 2026, kilit-ekrani.ts). İlk bakışta üç şey: ne açılıyor (oyun kapakları), kaç lira, hangi düğmeye basılacak.
 * Yatayda solda kapaklar, sağda planlar ve tek büyük düğme (844x390'da kaydırmadan görünür); dikeyde alt alta.
 * Fiyatlar mağazadan, yerel para birimiyle; deneme süresi paketten. Mağazaların istediği bilgiler (dönem, deneme
 * sonrası ücret, yenileme, iptal, gizlilik, koşullar, geri yükleme) sayfada durur: ekip/uygulama/MAGAZA-METINLERI.md §7.
 * Asıl satın almayı mağazanın kendi onayı (şifre, yüz, parmak izi) korur.
 *
 * Sağlayıcı yoksa (anahtar yok) fiyat yerine yer tutucu ve "Yakında" görünür; ekran çökmez.
 */
import '../styles/ana.css';
import './abonelik.css';
import { cevir, ingilizce, metinCevir } from '../dil';
import { metin } from '../audio/metin';
import { efekt, konus, sus } from '../audio/ses';
import { erisimDinle, kutlamaBekliyorMu, premiumAyarla, premiumMu } from '../engine/erisim';
import { GIZLILIK_ADRESI, ILETISIM_EPOSTA, SARTLAR_ADRESI } from '../kabuk/ayar';
import { kilitlerEtkin, uygulamaPlatformu } from '../kabuk/ortam';
import { sayfaAdresi } from '../kabuk/sayfa';
import { h, sure, svg } from '../ui/dom';
import { sayfadanCik } from '../ui/gecis';
import { minkinoLogo } from '../ui/logo';
import { yuvarlakDugme } from '../ui/ortak';
import { CIZIM, ISARET } from '../ui/ortak-dugme';
import { KAHRAMAN } from './kahraman';
import { dokunusKorumasi, kilitSesiSoylensinMi } from './koruma';
import { kilitEkrani } from './kilit-ekrani';
import { kutlamaAc } from './kutlama';
import { PLAY_KOD_ADRESI, saglayici, type Plan, type PlanId } from './satin';
import { vitrin } from './vitrin';

/** Mağazaların zorunlu otomatik yenileme metinleri (MAGAZA-METINLERI.md §7) */
export const YENILEME_METNI = {
  ios: 'Ödeme, satın alma onaylandığında Apple Kimliği hesabınızdan alınır. Abonelik, mevcut dönem bitmeden en az 24 saat önce iptal edilmezse otomatik olarak yenilenir. Yenileme ücreti, dönem bitmeden önceki 24 saat içinde hesabınızdan alınır. Aboneliğinizi satın aldıktan sonra App Store hesap ayarlarınızdan yönetebilir ve iptal edebilirsiniz. Ücretsiz deneme süresinin kullanılmayan kısmı, abonelik satın alındığında geçersiz olur.',
  android:
    'Abonelik, iptal edilene kadar her dönem sonunda otomatik olarak yenilenir ve ücret Google Play hesabınızdan alınır. Ücretsiz deneme bitmeden iptal ederseniz ücret alınmaz. Aboneliğinizi istediğiniz zaman Google Play > Ödemeler ve abonelikler bölümünden yönetebilir ya da iptal edebilirsiniz.',
} as const;

/** Aynı metinlerin İngilizcesi (MAGAZA-METINLERI.md §7): inceleme ekipleri için Türkçenin altında küçük yazıyla */
export const YENILEME_METNI_EN = {
  ios: 'Payment will be charged to your Apple ID account at confirmation of purchase. The subscription automatically renews unless it is cancelled at least 24 hours before the end of the current period. Your account will be charged for renewal within 24 hours prior to the end of the current period. You can manage and cancel your subscriptions by going to your App Store account settings after purchase. Any unused portion of a free trial period will be forfeited when you purchase a subscription.',
  android:
    "Your subscription renews automatically at the end of each period until cancelled, and you will be charged through your Google Play account. If you cancel before the free trial ends, you won't be charged. You can manage or cancel your subscription anytime in Google Play > Payments & subscriptions.",
} as const;

const DONEM: Record<PlanId, string> = { aylik: cevir('ay', 'month'), yillik: cevir('yıl', 'year') };
const PLAN_AD: Record<PlanId, string> = { aylik: cevir('Aylık', 'Monthly'), yillik: cevir('Yıllık', 'Yearly') };
/**
 * Mağaza yokken (anahtar yok, web) ya da mağazaya ulaşılamazken gösterilen fiyat (Barış'ın fiyatları, Türkiye).
 * Satın alma her zaman mağazanın kendi fiyatıyla olur; bu yalnız bilgi.
 */
export const YEDEK_FIYAT: Record<PlanId, string> = ingilizce() ? { aylik: 'TRY 239.99', yillik: 'TRY 1,799.99' } : { aylik: '239,99 TL', yillik: '1.799,99 TL' };
/** Lansman öncesi liste fiyatı: plan kartında üstü çizili gösterilir (Barış 2026-11-15) */
export const NORMAL_FIYAT: Record<PlanId, string> = ingilizce() ? { aylik: 'TRY 799.99', yillik: 'TRY 5,999.99' } : { aylik: '799,99 TL', yillik: '5.999,99 TL' };
/** Lansman indirimi (Barış 2026-11-16: ikisinde %70): yıllık 5.999,99 → 1.799,99, aylık 799,99 → 239,99 */
export const LANSMAN_INDIRIM: Record<PlanId, string> = { aylik: '%70 indirim', yillik: '%70 indirim' };

/** "Ayarlar" bağlantısı: menü sayfasındaysa kendi ekranını açar (uygulama/src/main.ts), değilse menüye '#ayarlar' ile gidilir */
export const AYARLAR_OLAYI = 'minkino:ayarlar';

let sonSoyleme = Number.NEGATIVE_INFINITY;

/**
 * Kilitli karta dokunulunca açıklama ekranı (kilit-ekrani.ts) açılır; Mino "Bunu anne babanla açabilirsin." der (art
 * arda dokunuşta tekrarlamaz). Düğme sağa kaydırılınca Premium sayfası gelir. Abonelik olduysa true.
 */
export async function kilitliIcerik(kok: HTMLElement): Promise<boolean> {
  if (acikMi() || kilitAcikMi()) return false;
  efekt.kilitNazik();
  let soyluyor = false;
  const saat = kilitSesiSoylensinMi(Date.now(), sonSoyleme)
    ? window.setTimeout(() => {
        sonSoyleme = Date.now();
        soyluyor = true;
        void konus(metin('kilit_cocuk')).finally(() => (soyluyor = false));
      }, sure(350))
    : 0;
  const { git, kapat } = await kilitEkrani(kok);
  let alindi = premiumMu();
  if (git) {
    // Premium sayfası üstte açılır, açıklama ekranı altından kalkar: arada menü görünmez
    const sayfa = abonelikEkrani(kok);
    window.setTimeout(kapat, sure(300));
    alindi = await sayfa;
  }
  clearTimeout(saat);
  // yalnız kendi cümlemiz susturulur; sayfanın konuşması değil
  if (soyluyor) sus();
  return alindi;
}

/**
 * Menünün sağ üstündeki "Premium" düğmesi: isteyen ebeveyn kilide basmadan da alabilsin (Barış, 31 Aralık 2026).
 * Premium sayfasını doğrudan açar; Premium alınınca düğme kalkar. "Anne Baba" düğmesi ise her zaman kendi sayfasını açar,
 * o sayfanın en üstünde "Premium Ol" durur.
 */
export function premiumDugmesi(kok: HTMLElement): HTMLButtonElement {
  const b = h('button.od-genis.ym-premium', { type: 'button', 'aria-label': 'Premium' }, svg(ISARET.tac), 'Premium') as HTMLButtonElement;
  b.hidden = premiumMu();
  b.addEventListener('click', () => {
    efekt.dokunma();
    void abonelikEkrani(kok).then(() => (b.hidden = premiumMu()));
  });
  return b;
}

const acikMi = () => !!document.querySelector('.ab-perde:not(.cikiyor)');
const kilitAcikMi = () => !!document.querySelector('.ke-perde:not(.cikiyor)');

/** Premium sayfasını açar; kapanınca abonelik var mı döner. Açık sayfanın üstüne ikincisi açılmaz. */
export function abonelikEkrani(kok: HTMLElement): Promise<boolean> {
  if (acikMi()) return Promise.resolve(premiumMu());
  return new Promise((coz) => {
    const platform = uygulamaPlatformu() ?? 'ios';
    let kapandi = false;
    // ---------------------------------------------------------------- planlar
    let secili: PlanId = 'yillik';
    let planlar: Plan[] = [];
    const planDugme = (id: PlanId) => {
      const b = h(
        `button.ab-plan.ab-plan-${id}`,
        { type: 'button', role: 'radio', 'aria-checked': String(id === secili), 'data-plan': id },
        h('span.ab-avantaj', {}, LANSMAN_INDIRIM[id]),
        h('span.ab-plan-ad', {}, PLAN_AD[id]),
        h('s.ab-eski', {}, NORMAL_FIYAT[id]),
        h('span.ab-fiyat', {}, h('b', {}, '…'), h('small', {}, ` / ${DONEM[id]}`)),
        h('span.ab-aybasi'),
      );
      b.addEventListener('click', () => {
        if (b.classList.contains('bos')) return;
        efekt.secim();
        secili = id;
        planGoster();
      });
      return b;
    };
    const planEl: Record<PlanId, HTMLButtonElement> = { aylik: planDugme('aylik'), yillik: planDugme('yillik') };
    const planKutu = h('div.ab-planlar', { role: 'radiogroup', 'aria-label': 'Planlar' }, planEl.aylik, planEl.yillik);
    // tek büyük düğme; deneme yalnız mağaza bu kullanıcının hakkı olduğunu söyleyince yazar (planGoster)
    const basla = h('button.od-genis.ab-basla', { type: 'button', disabled: true }, 'Premium’u aç');
    const sonraYazi = h('p.ab-sonra');
    const durumYazi = h('p.ab-durum', { role: 'status', 'aria-live': 'polite' });
    const geriYukle = h('button.ab-kucuk.ab-geri-yukle', { type: 'button' }, 'Satın alımları geri yükle');
    const tekrarDene = h('button.od-genis.od-pembe.ab-tekrar', { type: 'button', hidden: true }, 'Tekrar dene');
    // hediye kodu: iOS'ta Apple'ın kod penceresi, Android'de Google Play'in kod sayfası.
    // Kod kullanılınca abonelik mağazadan gelir; sayfa açıksa kendiliğinden kutlama gelir.
    const kodDugme: HTMLElement =
      platform === 'android'
        ? h('a.ab-kucuk.ab-kod', { href: PLAY_KOD_ADRESI, target: '_blank', rel: 'noopener noreferrer' }, 'Hediye kodu kullan')
        : h('button.ab-kucuk.ab-kod', { type: 'button' }, 'Hediye kodu kullan');

    const ayarlarDugme = h('button.ab-kucuk.ab-ayarlar', { type: 'button' }, 'Ayarlar');
    ayarlarDugme.addEventListener('click', () => {
      efekt.dokunma();
      if (!window.dispatchEvent(new CustomEvent(AYARLAR_OLAYI, { cancelable: true }))) return kapat();
      // oyun sayfasından: sayfa zaten değişiyor, bu pencere kapanıp çocuğu oyuna döndürmesin
      const kokYolu = /\/matematik\/giris\/(?:index\.html)?$/.test(location.pathname) ? '../../' : '../';
      const adres = new URL(sayfaAdresi(kokYolu + '#ayarlar'), location.href).href;
      sayfadanCik(() => location.assign(adres), adres);
    });

    const planGoster = () => {
      const p = planlar.find((x) => x.id === secili) ?? null;
      for (const id of ['aylik', 'yillik'] as const) {
        const b = planEl[id];
        const v = planlar.find((x) => x.id === id);
        b.classList.toggle('secili', id === secili);
        b.setAttribute('aria-checked', String(id === secili));
        b.classList.toggle('bos', !v);
        // mağaza fiyatı; yoksa (anahtarsız / mağazaya ulaşılamıyor) yedek fiyat bilgi olarak
        const fiyat = v?.fiyat ?? YEDEK_FIYAT[id];
        b.querySelector('.ab-fiyat b')!.textContent = !v && el.dataset.durum === 'yukleniyor' ? '…' : fiyat;
        b.querySelector('.ab-aybasi')!.textContent = v?.ayBasi ? `ayda ${v.ayBasi}` : '';
        // mağazada lansman teklifi varsa üstü çizili fiyat mağazanın asıl fiyatı
        b.querySelector('.ab-eski')!.textContent = v?.normal ?? NORMAL_FIYAT[id];
        // Türkiye dışındaki mağazada TL liste fiyatı ve ona göre yazılan indirim gösterilmez
        const yabanci = !!v && !v.normal && !/₺|TL|TRY/.test(v.fiyat);
        b.querySelector<HTMLElement>('.ab-eski')!.hidden = yabanci;
        b.querySelector<HTMLElement>('.ab-avantaj')!.hidden = yabanci;
        b.setAttribute('aria-label', `${PLAN_AD[id]}: ${fiyat} / ${DONEM[id]}`);
      }
      if (!p) return;
      const gun = p.denemeGun;
      basla.textContent = metinCevir(gun ? `${gun} gün ücretsiz dene` : 'Premium’u aç');
      if (ingilizce()) {
        sonraYazi.textContent = p.normal
          ? `${p.fiyat} for the first ${DONEM[p.id]}, then ${p.normal} per ${DONEM[p.id]}. Cancel anytime.`
          : `${gun ? 'After the trial, ' : ''}${p.fiyat} per ${DONEM[p.id]}. Cancel anytime.`;
        return;
      }
      sonraYazi.textContent = p.normal
        ? `İlk ${DONEM[p.id]} lansman fiyatı ${p.fiyat}; sonra ${p.normal} / ${DONEM[p.id]}. İstediğiniz zaman iptal edebilirsiniz.`
        : `${gun ? 'Deneme bitince ' : ''}${p.fiyat} / ${DONEM[p.id]}. İstediğiniz zaman iptal edebilirsiniz.`;
    };

    /** Mağaza yok (anahtar yok, web): yer tutucu fiyatlar ve "Yakında" */
    const yakinda = () => {
      el.dataset.durum = 'yakinda';
      planGoster();
      basla.textContent = 'Yakında';
      basla.setAttribute('disabled', '');
      geriYukle.setAttribute('disabled', '');
      kodDugme.hidden = true;
      sonraYazi.textContent = '';
      durumYazi.textContent = 'Abonelik çok yakında burada olacak. Şimdilik bütün oyunlar açık!';
    };

    /** Mağazaya ulaşılamıyor (planlar yüklenemedi ya da satın alma sağlayıcısı kurulamadı); "Tekrar dene" görünür */
    const ulasilamadi = () => {
      el.dataset.durum = 'hata';
      planGoster();
      durumYazi.textContent = 'Mağazaya şu an ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.';
      tekrarDene.hidden = false;
      geriYukle.removeAttribute('disabled');
    };

    const yukle = async () => {
      const s = await saglayici();
      // anahtar var ama sağlayıcı kurulamadı: kilitler kapanmadı, "bütün oyunlar açık" denmez
      if (!s) return kilitlerEtkin() ? ulasilamadi() : yakinda();
      el.dataset.durum = 'yukleniyor';
      durumYazi.textContent = 'Fiyatlar yükleniyor…';
      tekrarDene.hidden = true;
      try {
        planlar = await s.planlar();
        if (!planlar.some((p) => p.id === secili)) secili = planlar[0].id;
        el.dataset.durum = 'hazir';
        durumYazi.textContent = '';
        basla.removeAttribute('disabled');
        geriYukle.removeAttribute('disabled');
        planGoster();
      } catch {
        ulasilamadi();
      }
    };
    tekrarDene.addEventListener('click', () => void yukle());

    let mesgul = false;
    const isle = async (is: () => Promise<void>) => {
      if (mesgul) return;
      mesgul = true;
      el.classList.add('mesgul');
      try {
        await is();
      } finally {
        mesgul = false;
        el.classList.remove('mesgul');
      }
    };
    basla.addEventListener('click', () =>
      void isle(async () => {
        const s = await saglayici();
        if (!s || !planlar.length) return;
        efekt.secim();
        durumYazi.textContent = 'Mağaza açılıyor…';
        const sonuc = await s.satinAl(secili);
        if (sonuc === 'tamam') {
          premiumAyarla(true, 'satin-alma');
          basari();
        } else durumYazi.textContent = sonuc === 'iptal' ? '' : 'Satın alma tamamlanamadı. Lütfen tekrar deneyin.';
      }),
    );
    geriYukle.addEventListener('click', () =>
      void isle(async () => {
        const s = await saglayici();
        if (!s) return void (durumYazi.textContent = 'Mağazaya şu an ulaşılamıyor. Lütfen tekrar deneyin.');
        durumYazi.textContent = 'Satın alımlar kontrol ediliyor…';
        try {
          if (await s.geriYukle()) {
            premiumAyarla(true, 'geri-yukle');
            basari();
          } else durumYazi.textContent = 'Bu hesapta etkin bir abonelik bulunamadı.';
        } catch {
          durumYazi.textContent = 'Mağazaya şu an ulaşılamıyor. Lütfen tekrar deneyin.';
        }
      }),
    );

    if (kodDugme instanceof HTMLButtonElement)
      kodDugme.addEventListener('click', () =>
        void isle(async () => {
          const s = await saglayici();
          if (!s?.kodKullan) return void (durumYazi.textContent = 'Mağazaya şu an ulaşılamıyor. Lütfen tekrar deneyin.');
          const r = await s.kodKullan();
          durumYazi.textContent = r === 'acildi' ? 'Kodu girdiğinizde Premium kendiliğinden açılır.' : 'Kod penceresi açılamadı. Lütfen tekrar deneyin.';
        }),
      );
    else kodDugme.addEventListener('click', () => (durumYazi.textContent = 'Kodu Google Play’de girip uygulamaya dönün; Premium kendiliğinden açılır.'));
    // mağazadan abonelik gelince (kod, başka cihazdaki satın alma) ekran açıksa teşekkür; uygulamaya dönünce durum sorulur
    const erisimBirak = erisimDinle(() => {
      if (premiumMu() && !kapandi) basari();
    });
    // sayfa açılınca da sorulur: aboneliği olana (kayıt bu cihazda henüz yoksa) satış sayfası gösterilmez, "Premium açık" denir
    const geriDonunce = () => {
      if (document.visibilityState !== 'visible' || kapandi || el.dataset.durum === 'basari') return;
      void saglayici()
        .then((s) => s?.durumSor())
        .then((d) => d?.premium && premiumAyarla(true, 'magaza', d.baslangic))
        .catch(() => undefined);
    };
    document.addEventListener('visibilitychange', geriDonunce);

    // ---------------------------------------------------------------- Premium açıldı
    const basari = () => {
      if (kapandi || el.dataset.durum === 'basari') return;
      el.dataset.durum = 'basari';
      // yeni açıldıysa tam ekran kutlama; geri yüklenen eski abonelikte yalnız kısa bir "açık" yazısı
      if (kutlamaBekliyorMu()) return void kutlamaAc(kok).then(kapat);
      efekt.dogru();
      const tamam = h('button.od-genis.ab-tamam', { type: 'button' }, 'Oynamaya başla');
      tamam.addEventListener('click', () => kapat());
      kartIc.replaceChildren(h('div.ab-basari', { role: 'status' }, h('h2', {}, 'Premium açık'), h('p', {}, 'Bütün oyunlar, hikâyeler ve çizgi filmler açıldı.'), tamam));
    };

    // ---------------------------------------------------------------- ekran
    const baglanti = (adres: string, yazi: string, en: string) =>
      h('a.ab-baglanti', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, cevir(yazi, en), !ingilizce() && h('small', { lang: 'en' }, en));
    // kart: planlar, tek büyük düğme, denemeden sonra ne olacağı; altında küçük düğmeler ve mağazanın istediği metinler
    const kartIc = h(
      'div.ab-kart-ic',
      {},
      planKutu,
      basla,
      sonraYazi,
      durumYazi,
      tekrarDene,
      h('div.ab-kucukler', {}, kodDugme, geriYukle, ayarlarDugme),
      h(
        'p.ab-baglantilar',
        {},
        baglanti(GIZLILIK_ADRESI, 'Gizlilik politikası', 'Privacy Policy'),
        baglanti(SARTLAR_ADRESI, 'Kullanım koşulları', 'Terms of Use'),
      ),
      !ingilizce() && h('p.ab-yasal', {}, YENILEME_METNI[platform]),
      h(ingilizce() ? 'p.ab-yasal' : 'p.ab-yasal.ab-yasal-en', { lang: 'en' }, YENILEME_METNI_EN[platform]),
      h('p.ab-iletisim', {}, 'Bize yazın: ', h('a', { href: `mailto:${ILETISIM_EPOSTA}` }, ILETISIM_EPOSTA)),
    );
    const el = h(
      'div.ab-perde.yeni',
      { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Minkino Premium', 'data-durum': 'yukleniyor' },
      yuvarlakDugme(CIZIM.kapat, 'Kapat', () => kapat(), 'ab-kapat'),
      h(
        'div.ab-ic',
        {},
        h(
          'div.ab-tanitim',
          {},
          h('h1.ab-baslik', {}, minkinoLogo('kenarli', 'ab-logo'), h('span.ab-premium', {}, 'Premium')),
          h('p.ab-alt', {}, 'Bütün oyunlar, hikâyeler ve çizgi filmler açılır. Reklam yok.'),
          KAHRAMAN ? h('img.ab-kahraman', { src: KAHRAMAN, alt: '', draggable: 'false', decoding: 'async' }) : null,
          vitrin('ab-kapaklar'),
        ),
        h('div.ab-kart', {}, kartIc),
      ),
    );
    dokunusKorumasi(el);

    const klavye = (e: KeyboardEvent) => {
      if (e.key === 'Escape') kapat();
    };
    document.addEventListener('keydown', klavye);
    const kapat = () => {
      if (kapandi) return;
      kapandi = true;
      document.removeEventListener('keydown', klavye);
      document.removeEventListener('visibilitychange', geriDonunce);
      erisimBirak();
      el.classList.add('cikiyor');
      window.setTimeout(() => el.remove(), sure(250));
      coz(premiumMu());
    };

    kok.append(el);
    planGoster();
    void yukle();
    geriDonunce();
  });
}
