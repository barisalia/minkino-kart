/**
 * Uygulama kabuğu (yalnız uygulama derlemesi: vite.config.ts bu dosyayı her sayfanın başına ekler, oyun kodundan
 * önce çalışır). Web sitesine girmez.
 *
 * - Kayıtlar: `minkino-*` localStorage kayıtları @capacitor/preferences'a yansır; silinmişse geri yüklenir.
 * - Arka plan (@capacitor/app appStateChange): ses, müzik, konuşma ve mikrofon durur; geri gelince ses devam eder.
 * - Ekran yönü (@capacitor/screen-orientation): telefonda menü ve oyunlar yatay, öbür sayfalar serbest; tablet
 *   serbest, film oynarken yatay (src/kabuk/yon.ts, src/kabuk/yon-yonetici.ts).
 * - Android geri tuşu (@capacitor/app backButton): pencere kapanır / oyundan ana menüye / ana menüden çıkış.
 */
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { aynaDepo, aynala, geriYukle, kaliciMi, type KaliciDepo } from './kalici';
import { oyunPaketiKur, type PaketEklentisi } from './oyun-paketi';
import { yerelMedyaKur } from './yerel-medya';
import { GERI_OLAYI, geriKarari, menuSayfasiMi, SAYFA_YON_OLAYI, YON_OLAYI, type SayfaYonIstegi, type Yon } from './yon';
import { yonYoneticisi, type YonEklentisi } from './yon-yonetici';

if (Capacitor.isNativePlatform()) kabuguKur();

function kabuguKur() {
  // ---------------------------------------------------------------- ekran yönü (önce: sayfa ilk çizilmeden)
  // Telefonda menü ve oyunlar yataydır. Geçiş perdesi inerken hedef yön ayarlanır.
  // Kısa kenar her geçişte yeniden ölçülür; açılan katlanabilir cihaz tablet sayılabilir.
  const gorunum = matchMedia('(orientation: landscape)');
  const yon = yonYoneticisi({
    eklenti: ScreenOrientation as unknown as YonEklentisi,
    ekran: () => screen,
    yatayMi: () => gorunum.matches,
    yonDegisince: (fn) => {
      gorunum.addEventListener('change', fn);
      return () => gorunum.removeEventListener('change', fn);
    },
  });
  void yon.sayfaAcildi(location.pathname);
  // önbellekten geri açılan sayfa (history.back): kendi yönüne döner
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) void yon.sayfaAcildi(location.pathname);
  });
  window.addEventListener(YON_OLAYI, (e) => void yon.istek(location.pathname, (e as CustomEvent<Yon>).detail));
  window.addEventListener(SAYFA_YON_OLAYI, (e) => {
    const d = (e as CustomEvent<SayfaYonIstegi>).detail;
    d.bekle.push(yon.gitmedenOnce(d.yol));
  });

  // ---------------------------------------------------------------- kayıtlar → Preferences
  const kalici: KaliciDepo = {
    get: async (key) => (await Preferences.get({ key })).value,
    set: (key, value) => Preferences.set({ key, value }),
    remove: (key) => Preferences.remove({ key }),
    keys: async () => (await Preferences.keys()).keys,
  };
  const ls = window.localStorage;
  const asil = { set: Storage.prototype.setItem, remove: Storage.prototype.removeItem };
  const yerel = { getItem: (k: string) => ls.getItem(k), setItem: (k: string, v: string) => asil.set.call(ls, k, v), removeItem: (k: string) => asil.remove.call(ls, k) };
  const ayna = aynaDepo(yerel, kalici);
  // sayfa açılırken yerelde olan kayıtlar (oyun kodu henüz çalışmadı)
  const ilk = new Set(Object.keys(ls));
  // geri yükleme denetimi bitene kadar aynaya yazılmaz: oyunun açılışta yazdığı varsayılan kayıt, Preferences'taki
  // asıl kaydı ezmesin
  let hazir = false;
  const bekleyen = new Set<string>();
  // bütün oyunlar localStorage kullanır: yazımlar buradan aynaya geçer (oyun kodu değişmeden)
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    if (this !== ls || !kaliciMi(String(k))) return asil.set.call(this, k, v);
    if (hazir) return ayna.setItem(String(k), String(v));
    asil.set.call(ls, k, v);
    bekleyen.add(String(k));
  };
  Storage.prototype.removeItem = function (this: Storage, k: string) {
    if (this !== ls || !kaliciMi(String(k))) return asil.remove.call(this, k);
    if (hazir) return ayna.removeItem(String(k));
    asil.remove.call(ls, k);
    bekleyen.add(String(k));
  };
  void (async () => {
    try {
      const n = await geriYukle(yerel, kalici, (k) => ilk.has(k));
      // iOS localStorage'ı silmişti: kayıtlar geri geldi, oyun onlarla yeniden açılsın (bir kez)
      if (n > 0 && !sessionStorage.getItem('kabuk-yeniden')) {
        sessionStorage.setItem('kabuk-yeniden', '1');
        location.reload();
        return;
      }
      hazir = true;
      for (const k of bekleyen) {
        const v = ls.getItem(k);
        await (v === null ? kalici.remove(k) : kalici.set(k, v));
      }
      bekleyen.clear();
      await aynala(Object.keys(ls), yerel, kalici);
    } catch {
      /* Preferences yoksa localStorage yeter */
      hazir = true;
    }
  })();

  // ---------------------------------------------------------------- arkadan inen üç oyun
  void oyunPaketiKur({
    eklenti: registerPlugin<PaketEklentisi>('OyunPaketi'),
    yol: location.pathname,
    liste: () => fetch('/oyun-paketi.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    menuye: () => location.assign('/index.html'),
    yenile: () => location.reload(),
  }).catch(() => undefined);

  // ---------------------------------------------------------------- arka plan: ses, müzik, mikrofon dursun
  const arkaPlan = yerelMedyaKur(window);
  void App.addListener('appStateChange', ({ isActive }) => arkaPlan(!isActive));

  // ---------------------------------------------------------------- Android geri tuşu
  // Açık pencere (Premium sayfası, kutlama, inceleme kodu) kapanır; sayfa kendi işleyebilir (menüde Anne Baba → menü);
  // oyundan ana menüye dönülür; yalnız ana menüde uygulamadan çıkılır. (Dinleyici varken WebView'ın kendi geri
  // davranışı çalışmaz: geçmişte geri gidip aynı oyunu yeniden açmak yok.)
  let gidiliyor = false;
  window.addEventListener('pageshow', () => (gidiliyor = false));
  void App.addListener('backButton', () => {
    if (gidiliyor) return;
    const pencereAcik = !!document.querySelector('.ik-perde, .ab-perde:not(.cikiyor), .kt-perde:not(.cikiyor)');
    const sayfaIsledi = !pencereAcik && !window.dispatchEvent(new CustomEvent(GERI_OLAYI, { cancelable: true }));
    const karar = geriKarari({ pencereAcik, sayfaIsledi, menude: menuSayfasiMi(location.pathname) });
    if (karar === 'pencere') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    else if (karar === 'cik') void App.exitApp();
    else if (karar === 'menu') {
      gidiliyor = true;
      const menu = new URL('/index.html', location.href).href;
      // krem perde + sesin kısılması (gecis.ts oyun kodunda zaten yüklü; kabuk açılışta ona bağlanmasın diye geç yüklenir)
      void import('../ui/gecis').then((g) => g.sayfadanCik(() => location.assign(menu), menu), () => location.assign(menu));
    }
  });
}
