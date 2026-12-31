/**
 * Minkino Kartlar — gömülebilir giriş noktası.
 *
 * Ana Minkino uygulaması bu oyunu şöyle açar:
 *   const kapat = oyunuBaslat(kokEleman, { cikis: () => anaMenuyeDon() });
 * Oyun tüm arayüzünü `kokEleman` içine çizer; `kapat()` her şeyi temizler.
 */
import { ingilizce } from './dil/tercih';
import { acilisEkrani } from './screens/acilis';
import { albumEkrani } from './screens/album';
import { ebeveynEkrani } from './screens/ebeveyn';
import { oyunEkrani } from './screens/oyun';
import { temalarEkrani } from './screens/temalar';
import { turSonuEkrani } from './screens/turSonu';
import { yasEkrani } from './screens/yas';
import { minoEkrani } from './screens/mino';
import { hafizaOyunuEkrani } from './screens/hafizaOyunu';
import './styles/kartlar.css';
import { durum } from './engine/ilerleme';
import type { Yas } from './engine/types';
import { konusuyorMu } from './audio/konusma';
import { ortakEl } from './ui/yol-eli';
import { ekranKaydet, Uygulama, type BaslatSecenekleri, type EkranAdi } from './uygulama';
import { geriDinle } from './kabuk/yon';

ekranKaydet('acilis', acilisEkrani);
ekranKaydet('yas', (app, param) => yasEkrani(app, param as Parameters<typeof yasEkrani>[1]));
ekranKaydet('temalar', temalarEkrani);
ekranKaydet('oyun', oyunEkrani);
ekranKaydet('turSonu', turSonuEkrani);
ekranKaydet('album', albumEkrani);
ekranKaydet('ebeveyn', ebeveynEkrani);
ekranKaydet('mino', minoEkrani);
ekranKaydet('hafiza', hafizaOyunuEkrani);

export type { BaslatSecenekleri };

/** El nereyi gösterir: ekranda o an beklenen tek iş */
const YOL = ['.oyna-dugme', '.yas-kart[data-yas="4"]', '.paket[data-sirada]', '[data-el]:not(.soluk)', '.sirada'];

export function oyunuBaslat(kok: HTMLElement, secenekler: BaslatSecenekleri = {}): () => void {
  const app = new Uygulama(kok, secenekler);
  const geriBirak = geriDinle(() => {
    if (!app.aktifAd || app.aktifAd === 'acilis') return false;
    if (app.aktifAd === 'album' || app.aktifAd === 'ebeveyn') app.geri();
    else if (app.aktifAd === 'oyun' || app.aktifAd === 'turSonu') app.git('temalar');
    else if (app.aktifAd === 'hafiza') app.git('temalar', { mod: 'hafiza' });
    else app.git('acilis');
    return true;
  });
  // Kartlar'a özel zemin (resimli oyun odası) ve resimli parçalar kartlar.css'te bu sınıfın altında
  kok.classList.add('kartlar-kok');
  const elBirak = ortakEl(kok, {
    // Premium sayfası açıkken el çıkmaz; soruda el ancak doğru kart kendini gösterdikten sonra gelir
    sira: () => (kok.querySelector('[role=dialog]') ? null : YOL),
    tepkili: '.kart,.hafiza-kart,.paket',
    mesgul: konusuyorMu,
  });
  const q = new URLSearchParams(location.search);
  if (q.has('test') && q.get('yas')) {
    // Test kısayolu: ?test=1&yas=5&tema=sayilar[&ekran=album][&mod=hafiza]
    durum.i.yas = Number(q.get('yas')) as Yas;
    if (ingilizce() && q.get('tema') === 'harfler') q.delete('tema');
    if (q.get('ekran')) app.git(q.get('ekran') as EkranAdi, { tema: q.get('tema') ?? 'hayvanlar', mod: q.get('mod') ?? undefined });
    else app.git('oyun', { tema: q.get('tema') ?? 'hayvanlar' });
  } else app.git('acilis');
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('test')) {
    (window as unknown as { __minkino: Uygulama }).__minkino = app;
  }
  return () => {
    geriBirak();
    elBirak();
    app.kapat();
  };
}
