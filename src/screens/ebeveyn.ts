import { cevir, ingilizce } from '../dil/tercih';
import { ayarDegistir, efekt } from '../audio/ses';
import { albumKartlari, TEMALAR } from '../engine/katalog';
import { durum, kaydetDurum, sifirla } from '../engine/ilerleme';
import { YASLAR, type Yas } from '../engine/types';
import { h, svg } from '../ui/dom';
import { CIZIM, ISARET } from '../ui/ortak-dugme';
import { kaydirmaIpucu } from '../ui/kaydirma-ipucu';
import { minkinoLogo } from '../ui/logo';
import { premiumMu } from '../engine/erisim';
import { uygulamaPlatformu } from '../kabuk/ortam';
import { yuvarlakDugme } from '../ui/ortak';
import type { Ekran, Uygulama } from '../uygulama';

const SURUM = '0.1.0';
const EBEVEYN_RESIM = Object.values(
  import.meta.glob<string>('../../assets/uygulama/ebeveyn-kosesi.webp', { eager: true, query: '?url', import: 'default' }),
)[0] as string | undefined;

function satirPanel(ikon: string, sinif: string, ...ic: (HTMLElement | string | null | false | undefined)[]): HTMLElement {
  return h(
    `section.panel.eb-panel${sinif ? '.' + sinif : ''}`,
    {},
    h('span.eb-simge', { 'aria-hidden': 'true' }, svg(ikon)),
    h('div.eb-icerik', {}, ...ic),
  );
}

function anahtar(acik: boolean, fn: (v: boolean) => void, etiket: string): HTMLButtonElement {
  const b = h('button.anahtar', { type: 'button', role: 'switch', 'aria-label': etiket, 'aria-checked': String(acik) });
  b.classList.toggle('acik', acik);
  b.addEventListener('click', () => {
    acik = !acik;
    b.classList.toggle('acik', acik);
    b.setAttribute('aria-checked', String(acik));
    efekt.dokunma();
    fn(acik);
  });
  return b;
}

export function ebeveynEkrani(app: Uygulama): Ekran {
  const i = durum.i;

  // Yaş
  const yasSec = h('div.bolumlu', { role: 'radiogroup', 'aria-label': 'Çocuğun yaşı' });
  YASLAR.forEach((y) => {
    const b = h('button.od-yuvarlak-yazi', { type: 'button', role: 'radio', 'data-yas': y, 'aria-checked': String(i.yas === y) }, `${y}`);
    b.classList.toggle('secili', i.yas === y);
    b.addEventListener('click', () => {
      i.yas = y as Yas;
      kaydetDurum();
      efekt.secim();
      [...yasSec.children].forEach((c) => {
        c.classList.toggle('secili', c === b);
        c.setAttribute('aria-checked', String(c === b));
      });
    });
    yasSec.append(b);
  });

  // Ses
  const a = i.ayarlar;
  const seviye = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(a.seviye), 'aria-label': 'Ses seviyesi' }) as HTMLInputElement;
  seviye.addEventListener('input', () => ayarDegistir({ seviye: Number(seviye.value) }));

  // İlerleme
  const tumKartlar = TEMALAR.flatMap(tm => albumKartlari(tm.id));
  const toplamKart = tumKartlar.length;
  const ilerleme = h(
    'div',
    {},
    h(
      'div.ozet',
      {},
      h('div', {}, h('b', {}, String(ingilizce() ? tumKartlar.filter(k => i.album.includes(k.id)).length : i.album.length)), h('small', {}, `/ ${toplamKart} kart`)),
      h('div', {}, h('b', {}, String(i.toplamYildiz)), h('small', {}, cevir('yıldız', i.toplamYildiz === 1 ? 'star' : 'stars'))),
      h('div', {}, h('b', {}, String(i.turSayisi)), h('small', {}, cevir('tur', i.turSayisi === 1 ? 'round' : 'rounds'))),
    ),
    ...TEMALAR.map((t) => {
      const kartlar = albumKartlari(t.id);
      const alinan = kartlar.filter((k) => i.album.includes(k.id)).length;
      return h(
        'div.ilerleme-satir',
        { style: `--r:${t.renk}` },
        h('span', {}, t.ad),
        h('small', {}, `${alinan}/${kartlar.length}`),
        h('div.cubuk', {}, h('i', { style: `width:${(alinan / Math.max(1, kartlar.length)) * 100}%` })),
      );
    }),
  );

  const sifirlaYazi = h('span', {}, 'İlerlemeyi sıfırla');
  const sifirlaDugme = h('button.ince-dugme.od-genis.od-pembe.tehlike', { type: 'button' }, svg(ISARET.cop), sifirlaYazi);
  let onay = false;
  sifirlaDugme.addEventListener('click', () => {
    if (!onay) {
      onay = true;
      sifirlaYazi.textContent = 'Emin misiniz? Tekrar dokunun';
      setTimeout(() => {
        onay = false;
        sifirlaYazi.textContent = 'İlerlemeyi sıfırla';
      }, 4000);
      return;
    }
    const ayarlar = durum.i.ayarlar;
    durum.i = sifirla();
    durum.i.ayarlar = ayarlar;
    kaydetDurum();
    app.git('acilis');
  });

  const cikis = app.secenekler.cikis;
  const el = h(
    'div.ebeveyn',
    {},
    h(
      'div.ust-cubuk',
      {},
      yuvarlakDugme(CIZIM.geri, 'Geri', () => app.git(durum.i.yas ? 'temalar' : 'acilis')),
      h('div.orta', {}, h('h1', {}, 'Anne Baba')),
      h('div', { style: 'width:56px' }),
    ),
    h(
      'div.ebeveyn-govde',
      {},
      h(
        'div.ebeveyn-kutu',
        {},
        h(
          'div.ebeveyn-sahne',
          {},
          h(
            'div.ebeveyn-karakter',
            {},
            EBEVEYN_RESIM
              ? h('img.ebeveyn-resim', { src: EBEVEYN_RESIM, alt: '', draggable: 'false', decoding: 'async' })
              : svg(ISARET.ebeveyn, 'ebeveyn-ikon'),
          ),
          minkinoLogo('sade', 'ebeveyn-logo'),
        ),
        h(
          'div.kaydir.ebeveyn-liste',
          {},
          satirPanel(
            ISARET.yildiz,
            '',
            h('h2', {}, 'Çocuğun yaşı'),
            yasSec,
            h('p', { style: 'font-size:.9rem;opacity:.78' }, 'Sorular, seçenek sayısı ve oyun türleri yaşa göre ayarlanır.'),
          ),
          satirPanel(
            ISARET.dinle,
            '',
            h('h2', {}, 'Ses'),
            h('div.satir', {}, h('span', {}, 'Müzik'), anahtar(a.muzik, (v) => ayarDegistir({ muzik: v }), 'Müzik')),
            h('div.satir', {}, h('span', {}, 'Ses efektleri'), anahtar(a.efekt, (v) => ayarDegistir({ efekt: v }), 'Ses efektleri')),
            h('div.satir', {}, h('span', {}, 'Sesli anlatım'), anahtar(a.konusma, (v) => ayarDegistir({ konusma: v }), 'Sesli anlatım')),
            h('div.satir', {}, h('span', {}, 'Ses seviyesi'), seviye),
          ),
          satirPanel(ISARET.album, '', h('h2', {}, 'İlerleme'), ilerleme),
          uygulamaPlatformu()
            ? // mağaza uygulamasında: Premium açık mı; kapalıysa Premium sayfası
              satirPanel(
                ISARET.tac,
                'premium',
                h('h2', {}, 'Minkino Premium'),
                h('p', {}, premiumMu() ? 'Premium açık' : 'Bazı oyunlar ücretsiz. Premium ile hepsi açılır.'),
                premiumMu()
                  ? null
                  : h('button.dugme.od-genis.od-pembe', { type: 'button', onclick: () => void import('../abonelik/ekran').then((m) => m.abonelikEkrani(app.kok)).then((acik) => acik && app.git('ebeveyn')) }, 'Minkino Premium'),
              )
            : satirPanel(
                ISARET.tac,
                'premium',
                h('h2', {}, 'Minkino Premium ', h('span.etiket', {}, 'Yakında')),
                h('p', {}, 'Tek abonelikle Minkino’nun tüm eğitici oyunları ve kart paketleri.'),
                h('ul', {}, h('li', {}, 'Tüm kart paketleri ve yaş seviyeleri'), h('li', {}, 'Düzenli eklenen yeni oyunlar ve paketler'), h('li', {}, 'Reklamsız, güvenli, çevrimdışı oyun')),
                h('button.dugme.od-genis.od-pembe', { type: 'button', disabled: true }, 'Aboneliği başlat'),
              ),
          satirPanel(
            ISARET.gizlilik,
            '',
            h('h2', {}, 'Gizlilik ve güvenlik'),
            h('p', {}, 'Reklam yok. Çocuğunuzdan hiçbir veri toplanmaz; ilerleme yalnızca bu cihazda saklanır. Kartlar internetsiz oynanır. Satın alma mağazanın kendi onay ekranından geçer.'),
          ),
          satirPanel(
            ISARET.ebeveyn,
            '',
            h('h2', {}, 'Veriler'),
            h('div.eb-dugme-satir', {}, sifirlaDugme, cikis ? h('button.ince-dugme.od-genis', { type: 'button', onclick: () => cikis() }, 'Minkino’ya dön') : null),
          ),
          h('div.dipnot', {}, `Bil Bakalım · sürüm ${SURUM}`),
        ),
      ),
    ),
  );
  const ipucuBirak = kaydirmaIpucu(el.querySelector<HTMLElement>('.ebeveyn-liste')!, el.querySelector<HTMLElement>('.ebeveyn-govde')!);
  return { el, kapat: ipucuBirak };
}
