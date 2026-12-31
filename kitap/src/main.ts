import '@fontsource/fredoka/latin-ext-500.css';
import '@fontsource/fredoka/latin-ext-600.css';
import '@fontsource/fredoka/latin-ext-700.css';
import '../../src/styles/ana.css';
import './kitap.css';
import { kayitlariHazirla, sesKokuAyarla } from '../../src/audio/kayit';
import { konusuyorMu } from '../../src/audio/ses';
import { ingilizce } from '../../src/dil/tercih';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';
import { TEST_MODU } from '../../src/ui/dom';
import { anaMenuyeDon } from '../../src/uygulama';
import { Kitaplik } from './kitap';
import { KITAPLAR } from './kitaplar';

// Seslendirme kayıtları diğer uygulamalarla ortak (site kökündeki ses/ klasörü)
if (ingilizce()) {
  document.title = 'Books';
  document.querySelector('meta[name="description"]')?.setAttribute('content', 'Minkino Books — illustrated stories with Mino and Kino');
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', 'Books');
} else {
  sesKokuAyarla('../ses/', './ses/');
  void kayitlariHazirla();
}

/**
 * Geçiş perdesini en geç ~100 ms içinde açar: tüm kitaplık kapaklarını beklemek çocuğa 700-1600 ms boş krem
 * gösteriyordu (İSTEK 18). Yalnız ilk görünen görsellerin çözülmesi en çok 90 ms beklenir, sonra perde 140 ms'de kalkar.
 */
function perdeyiHizliAc(ekran: HTMLElement) {
  const p = document.getElementById('gecis-perde');
  if (!p) return;
  if (TEST_MODU) {
    p.remove();
    return;
  }
  const ilkResimler = [...ekran.querySelectorAll<HTMLImageElement>('img')].slice(0, 6);
  const hazir = Promise.all(
    ilkResimler.map((im) => {
      if (im.complete && im.naturalWidth > 0) return Promise.resolve();
      return im.decode().catch(() => undefined);
    }),
  );
  void Promise.race([hazir, new Promise((r) => setTimeout(r, 90))]).then(() => {
    requestAnimationFrame(() => {
      p.style.transition = 'opacity 140ms ease-out';
      p.style.animation = 'none';
      p.style.opacity = '0';
      window.setTimeout(() => p.remove(), 180);
    });
  });
}

/**
 * Kitap yazısı (Fraunces, kitap/yazi/ içinde paketli): HTML'de preload ile paralel iner; ekranı bekletmeden
 * hemen kurarız, yazı inince açık sayfanın ölçüsü yeniden ayarlanır (boş krem beklemesi < 300 ms).
 */
const yazi = Promise.all(['400 20px', '600 20px', '700 20px'].map((f) => document.fonts.load(`${f} "Kitap Yazi"`, 'aşğıİçöüŞ'))).catch(() => []);
const kok = document.getElementById('kitap');
if (kok) {
  canliDugmeSus(konusuyorMu);
  canliDugmeleriBagla();
  const k = new Kitaplik(KITAPLAR, anaMenuyeDon);
  kok.replaceChildren(k.el);
  const sorgu = new URLSearchParams(location.search);
  const kitap = sorgu.get('kitap');
  const sayfa = Number(sorgu.get('sayfa') ?? 1);
  if (kitap) void k.baglantidanAc(kitap, Number.isInteger(sayfa) ? sayfa : 1);
  else window.setTimeout(() => k.rafSor(), 500);
  perdeyiHizliAc(k.el);
  void yazi.then(() => k.yaziYuklendi());
}
