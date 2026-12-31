import { durum } from '../engine/ilerleme';
import { efekt, konus, konusuyorMu } from '../audio/ses';
import { metin } from '../audio/metin';
import { menuYasiniSec } from '../engine/menu-yas';
import { YASLAR } from '../engine/types';
import { bekle, h, sure } from '../ui/dom';
import { CIZIM } from '../ui/ortak-dugme';
import { baslikBalon, yuvarlakDugme } from '../ui/ortak';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import type { Ekran, Uygulama } from '../uygulama';

export function yasEkrani(app: Uygulama, param?: { sonra?: string; sonraParam?: unknown }): Ekran {
  let kilit = false;
  /** Geri'ye basılıp ekrandan çıkıldıysa bekleyen geçiş yapılmaz */
  let kapandi = false;
  const izgara = h('div.yas-izgara');
  YASLAR.forEach((y, i) => {
    const kart = h(
      `button.yas-kart.od-yuvarlak-yazi${i % 3 ? '.od-pembe' : ''}`,
      { style: `--i:${i}`, 'aria-label': `${y} yaş`, 'data-yas': y, type: 'button' },
      h('b', {}, String(y)),
    );
    kart.addEventListener('click', async () => {
      if (kilit) return;
      kilit = true;
      efekt.dogru();
      kart.classList.add('secildi');
      menuYasiniSec(y);
      await Promise.all([konus(metin('yas_secildi', { yas: y })), bekle(sure(900))]);
      if (kapandi) return;
      app.git(param?.sonra ?? 'temalar', param?.sonraParam);
    });
    izgara.append(kart);
  });

  const el = h(
    'div.yas',
    {},
    h(
      'div.ust-cubuk',
      {},
      yuvarlakDugme(CIZIM.geri, 'Geri', () => app.git('acilis')),
      h('div.orta', {}, baslikBalon('Kaç yaşındasın?', metin('yas_sor'))),
      h('div', { style: 'width:72px' }),
    ),
    izgara,
  );
  dokunDaveti(el, '.yas-kart', { ilk: 500, ara: 1700, dursun: () => kilit || kapandi, ses: () => { if (!konusuyorMu()) void konus(metin('yas_sor')); } });
  void konus([durum.i.album.length ? '' : metin('acilis'), metin('yas_sor')]);
  return {
    el,
    kapat() {
      kapandi = true;
    },
  };
}
