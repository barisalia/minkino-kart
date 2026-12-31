import { metin } from '../audio/metin';
import { efekt, konus } from '../audio/ses';
import { kart } from '../engine/katalog';
import { durum } from '../engine/ilerleme';
import { menuYasiniSec, menuYasiOku } from '../engine/menu-yas';
import { h, svg } from '../ui/dom';
import { CIZIM } from '../ui/ortak-dugme';
import { kartResmi, resim } from './bil-bakalim';
import { ingilizce } from '../dil/tercih';
import baslikEn from '../../assets/kartlar/baslik-en.webp?url';
import hafizaResmi from '../../assets/kartlar/hafiza.webp?url';
import { kartCanlandir, kartEl } from '../ui/kart';
import { anneBabaDugmesi, sesDugmesi, yuvarlakDugme } from '../ui/ortak';
import { cevir } from '../dil';
import type { Ekran, Uygulama } from '../uygulama';

export function acilisEkrani(app: Uygulama): Ekran {
  // Ana menüde seçilen yaş varsa tekrar yaş sorma
  const menuYas = menuYasiOku();
  if (!durum.i.yas && menuYas) menuYasiniSec(menuYas);

  const oyna = h('button.dugme.oyna-dugme', { 'aria-label': 'Oyna', type: 'button' }, svg(CIZIM.oynat));
  oyna.addEventListener('click', () => {
    efekt.secim();
    app.git(durum.i.yas ? 'temalar' : 'yas');
  });

  const ebeveyn = anneBabaDugmesi(() => app.git('ebeveyn'));

  const sol = app.secenekler.cikis
    ? yuvarlakDugme(CIZIM.ev, 'Minkino’ya dön', () => app.secenekler.cikis?.(), 'kucuk')
    : ebeveyn;

  const minoGiris = h('button.mino-giris.bil-yan', { type: 'button', 'aria-label': 'Mino ile oyna' },
    h('img', { src: resim('mino'), alt: '', draggable: 'false' }));
  minoGiris.addEventListener('click', () => {
    efekt.secim();
    app.git('mino');
  });

  // Türkçe sürümde ad düğmeye dahil. İngilizce sürümün kendi etiketini koru.
  const hafizaGiris = h(
    ingilizce() ? 'button.hafiza-giris' : 'button.hafiza-giris.bil-yan',
    { type: 'button', 'aria-label': 'Hafıza Oyunu' },
    h('img', { src: cevir(resim('hafiza'), hafizaResmi), alt: '', draggable: 'false' }),
    ingilizce() && h('span.hg-ad', {}, 'Hafıza'),
  );
  hafizaGiris.addEventListener('click', () => {
    efekt.secim();
    app.git(durum.i.yas ? 'temalar' : 'yas', durum.i.yas ? { mod: 'hafiza' } : { sonra: 'temalar', sonraParam: { mod: 'hafiza' } });
  });

  // Yelpazedeki kartlar canlı: dokununca zıplar ve adı söylenir
  const yelpaze = h('div.kart-yelpaze', {}, ...(['kedi', 'elma', 'araba'] as const).map((id) => {
    const k = kartEl(id);
    kartResmi(k);
    k.addEventListener('pointerdown', () => {
      efekt.dokunma();
      kartCanlandir(k, 1);
      k.classList.remove('hop');
      void k.offsetWidth;
      k.classList.add('hop');
      const ad = kart(id)?.ad;
      if (ad) void konus(`${ad}!`);
    });
    k.addEventListener('animationend', (e) => {
      if (e.animationName === 'mk-yelpaze-hop') k.classList.remove('hop');
    });
    return k;
  }));

  const el = h(
    'div.acilis.bil-ekran',
    {},
    h('div.kose-sol', {}, sol),
    h('div.kose-sag', {}, h('div.ust-grup', {}, app.secenekler.cikis ? ebeveyn : null, sesDugmesi())),
    yelpaze,
    h('div.logo', {}, h('img.logo-serit', { src: cevir(resim('baslik'), baslikEn), alt: cevir('Bil Bakalım', 'Guess It!'), draggable: 'false' })),
    h('div.acilis-alt', {}, oyna),
    minoGiris,
    hafizaGiris,
  );
  // Yalnız menüden ilk girişte söyle. Paketlerden geri gelince yeniden başlamasın.
  if (!app.kok.dataset.acik) void konus(metin('acilis'), { cihazSesi: false });
  return { el };
}
