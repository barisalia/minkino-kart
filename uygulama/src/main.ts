import '@fontsource/fredoka/latin-ext-500.css';
import '@fontsource/fredoka/latin-ext-600.css';
import '@fontsource/fredoka/latin-ext-700.css';
import '../../src/styles/ana.css';
import '../../src/styles/mino.css';
import './uygulama.css';
import { sesKokuAyarla } from '../../src/audio/kayit';
import { konusuyorMu } from '../../src/audio/ses';
import { geriDinle } from '../../src/kabuk/yon';
import { resimleriBekle } from '../../src/ui/gecis';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';
import { ekranKaydet, Uygulama } from '../../src/uygulama';
import { ayarlarEkrani } from './ekranlar';
import { yatayMenuEkrani } from './yatay-menu';
import { AYARLAR_OLAYI } from '../../src/abonelik/ekran';
import { uykuAcilisi, uykuEkrani, uykuOdadaMi } from './uyku';

// Ana menü sitenin kökünde (/); seslendirme kayıtları kökteki ses/ klasöründe, diğer uygulamalarla ortak
sesKokuAyarla('./ses/');

ekranKaydet('menu', yatayMenuEkrani);
ekranKaydet('ayarlar', ayarlarEkrani);
// Uyku Vakti (uyku.ts; bayrak UYKU_ACIK, deneme ?uyku=1&saat=21)
ekranKaydet('uyku', uykuEkrani);

const kok = document.getElementById('minkino');
if (kok) {
  canliDugmeSus(konusuyorMu);
  canliDugmeleriBagla();
  const app = new Uygulama(kok);
  kok.classList.add('ug-kok');
  const q = new URLSearchParams(location.search);
  // Test kısayolu: ?test=1&ekran=ayarlar
  if (q.has('test')) (window as unknown as { __uygulama: unknown }).__uygulama = { app };
  /** Açılış: gece ritüeli bittiyse sabah 06:00'ya kadar doğrudan uyuyan oda (bayrak kapalıyken hiç olmaz) */
  const ilkEkran = () => (uykuAcilisi() === 'kilit' ? 'uyku' : 'menu');
  // oyun içindeki Premium sayfasından "Ayarlar": menü doğrudan Anne Baba sayfasıyla açılır
  const ayarlara = location.hash === '#ayarlar';
  if (ayarlara) history.replaceState(history.state, '', location.pathname + location.search);
  const ilk = (q.has('test') && q.get('ekran')) || (ayarlara ? 'ayarlar' : ilkEkran());
  app.git(ilk, ilk === 'uyku' && uykuAcilisi() === 'kilit' ? { oda: true } : undefined);
  // açılış logosu (index.html → #acilis): menünün görünen resimleri çözülünce yumuşakça kaybolur; resimsiz kart görünmez
  const acilis = document.getElementById('acilis');
  if (acilis)
    void Promise.race([q.has('test') ? undefined : resimleriBekle(kok, true), new Promise((r) => setTimeout(r, 3000))]).then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          acilis.classList.add('gitti');
          window.setTimeout(() => acilis.remove(), q.has('test') ? 0 : 500);
        }),
      ),
    );
  addEventListener(AYARLAR_OLAYI, (e) => {
    e.preventDefault();
    app.git('ayarlar');
  });
  // Android geri tuşu: Anne Baba sayfasından menüye; menüdeyken kabuk uygulamadan çıkar (src/kabuk/yerel.ts).
  // Uyuyan odada da uygulamadan çıkılır (kilit bozulmaz); ritüelin ortasında menüye dönülür.
  geriDinle(() => {
    if (app.aktifAd === 'menu') return false;
    if (app.aktifAd === 'uyku' && uykuOdadaMi()) return false;
    app.git('menu');
    return true;
  });
  // Oyundan geri gelindi ve sayfa önbellekten açıldı (geri tuşu / anaMenuyeDon): seçilmiş kart "gidiyor" hâlinde
  // kalmasın, menü baştan kurulur (kartlar yine dokunulur)
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (uykuAcilisi() === 'kilit') app.git('uyku', { oda: true });
    else app.git('menu');
  });
}
