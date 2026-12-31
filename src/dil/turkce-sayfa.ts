import { ingilizce } from './tercih';
import { sayfaAdresi } from '../kabuk/sayfa';

/** Eski bağlantıda da Türkçe içerik veya oynatıcı yüklenmeden menüye dön. */
export function turkceSayfaAc(yukle: () => Promise<unknown>) {
  if (ingilizce()) {
    document.documentElement.hidden = true;
    sessionStorage.removeItem('minkino-menu-bolum');
    location.replace(sayfaAdresi('../'));
  } else {
    void yukle();
  }
}
