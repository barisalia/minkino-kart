// Minik Doktor girişi. Varsayılan (menüden açılış): bekleme odası (?oyun=klinik). Reddedilen ilk örnek (main.ts) silinmedi,
// yalnız ?oyun=ornek ile açılır.
// Baştan kurulan oyun "Zıpzıp'ın Dizi" (çekim listesi: ekip/senaryo/MINIK-DOKTOR-ZIPZIP-CEKIM-LISTESI.md):
//   ?oyun=zipzip-diz   sekiz sahne baştan sona, tek akışta (bütün çizimler gelince açılır)
//   ?sahne=<ad>        tek sahne: bahce (1), kapi (2), bekleme (3), once-kuzu (4–5), diz (6), odul (7), kapanis (8)
// Çizimler Astra'dan gelir (Paket Doktor-K1, K2, K3); çizim eksikken ekranda hiçbir görüntü olmaz.
import { kilitli } from '../../src/engine/erisim';
import { anaMenuyeDon } from '../../src/uygulama';
import { oynamaIzle } from './veli/oynama';
import { acilisGoster, acilisHatasi, klinikYasi } from './klinik/acilis';
import { gizliOyun } from './klinik/veri';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';

const kok = document.getElementById('doktor')!;
canliDugmeleriBagla();
const dugmeSesiniBagla = () => { void import('./ses').then(s => canliDugmeSus(s.konusuyor), () => undefined); };
// Anne Baba (veli/veli.ts): biten her vaka ve kontrol ziyareti sayılır; kayıt yalnız bu cihazda
oynamaIzle(kok);
const p = new URLSearchParams(location.search);
// odadaki düğme gelene dek ve testlerde: ?test&veli=1 Anne Baba sayfasını açar (veli.ts kendisi yalnız test kipinde açar)
if (p.get('veli') === '1') void import('./veli/veli');
const sahne = p.get('sahne');
// Menüden açılış (parametresiz): bekleme odası (?oyun=klinik). Barış 23 Kasım 2026: Minik Doktor menüde, tamamen premium.
// Odada yalnız çizimi tamam olan vaka oynanır (klinik/sahne.ts → eksikCizimler). Reddedilen ilk örnek (main.ts) artık
// yalnız ?oyun=ornek ile açılır.
const istenen = p.get('oyun') ?? (sahne ? null : 'klinik');
/** gizli hastanın vakası (hapsu, kontrol) doğrudan adresle de açılmaz: bekleme odası gelir */
const oyun = gizliOyun(istenen) ? 'klinik' : istenen;
/** kontrol ziyareti (DOKTOR-PLAN madde 4): oda vakayı { kontrol: true } ile açar; doğrudan denemek için ?kontrol */
const kontrolSec = p.has('kontrol') ? { kontrol: true } : {};
/** Mağaza uygulaması derlemesi: menüden açılmayan eski denemeler (ilk örnek, zincir sahneleri, eski kısa diş vakası) pakete
 *  girmez (Barış, 23 Kasım 2026). Koşul derleme anında sabittir; Rollup bu dalları ve çizimlerini paketten atar. */
const UYGULAMA = import.meta.env.MODE === 'uygulama';

/**
 * Tamamen premium: abonesi olmayan çocuk Doktor'un hiçbir vakasını açamaz (kilitler yalnız mağaza uygulamasında etkin;
 * web'de her şey açık: src/engine/erisim.ts). Menü kartı zaten kilitli; sayfaya doğrudan gelinirse burada öbür kilitli
 * oyunlardaki aynı Premium sayfası açılır. Abonelik alınırsa sayfa yeniden
 * yüklenir ve oyun açılır; alınmazsa ana menüye dönülür.
 */
function kilitliGiris(): void {
  kok.replaceChildren();
  kok.dataset.durum = 'kilitli';
  const katman = document.createElement('div');
  katman.className = 'mk-kok mk-kilit-katmani';
  document.body.append(katman);
  void Promise.all([import('../../src/abonelik/kilit'), import('../../src/abonelik/ekran')])
    .then(([, e]) => e.kilitliIcerik(katman))
    .then(alindi => { katman.remove(); if (alindi && !kilitli('doktor')) location.reload(); else anaMenuyeDon(); }, () => anaMenuyeDon());
}
function ac(): void {
// Barış'ın seçtiği yeni yön (22 Kasım): ?oyun=vaka · "Zıpzıp'ın Dikenli Patisi" (vaka/; Paket Doktor-Y1)
// ?oyun=klinik · bekleme odası ve altı vakanın tek oyun akışı (klinik/; Paket Doktor-K1)
  if (oyun === 'pompa') {
    acilisGoster(kok);
    void import('./vaka-pompa/sahne').then(m => m.hazirla()).then(ac => ac(kok, () => {
      const url = new URL(location.href);
      url.searchParams.set('oyun', 'klinik');
      location.replace(url.href);
    })).catch(acilisHatasi.bind(null, kok));
  }
  else if (oyun === 'gozluk') {
    acilisGoster(kok);
    void import('./vaka-gozluk/sahne').then(m => m.hazirla()).then(ac => ac(kok, () => {
      const url = new URL(location.href);
      url.searchParams.set('oyun', 'klinik');
      location.replace(url.href);
    })).catch(acilisHatasi.bind(null, kok));
  }
  else if (oyun === 'vaka') void import('./vaka/sahne').then(v => v.baslat(kok, v.yasOku(), kontrolSec));
  else if (oyun === 'klinik') {
    // Ev hemen çalışır. İlk hasta seçimi için vaka modülleri gerekmez.
    acilisGoster(kok);
    void import('./klinik/sahne').then(k => k.baslat(kok, klinikYasi())).catch(e => { acilisHatasi(kok); console.error(e); });
  }
  else if (!UYGULAMA && oyun === 'dis') void Promise.all([import('./dis/sahne'), import('./vaka/sahne')]).then(([d, v]) => d.baslat(kok, v.yasOku()));
  else if (oyun === 'disler') void Promise.all([import('./vaka-dis/sahne'), import('./vaka/sahne')]).then(([d, v]) => d.baslat(kok, v.yasOku(), kontrolSec));      // Y2'nin dokuz adımlı yeni hâli
  else if (oyun === 'ates') void Promise.all([import('./vaka-ates/sahne'), import('./vaka/sahne')]).then(([a, v]) => a.baslat(kok, v.yasOku()));
  else if (oyun === 'boya') void Promise.all([import('./vaka-boya/sahne'), import('./vaka/sahne')]).then(([b, v]) => b.baslat(kok, v.yasOku()));
  else if (oyun === 'hapsu') void Promise.all([import('./vaka-hapsu/sahne'), import('./vaka/sahne')]).then(([h, v]) => h.baslat(kok, v.yasOku(), kontrolSec));
  else if (oyun === 'kanat') void Promise.all([import('./vaka-kanat/sahne'), import('./vaka/sahne')]).then(([k, v]) => k.baslat(kok, v.yasOku()));
  else if (oyun === 'karin') void Promise.all([import('./vaka-karin/sahne'), import('./vaka/sahne')]).then(([g, v]) => g.baslat(kok, v.yasOku()));
  else if (oyun === 'bocek') void Promise.all([import('./vaka-bocek/sahne'), import('./vaka/sahne')]).then(([b, v]) => b.baslat(kok, v.yasOku()));
  else if (oyun === 'kuzu') void Promise.all([import('./vaka-kuzu/sahne'), import('./vaka/sahne')]).then(([k, v]) => k.baslat(kok, v.yasOku()));
  else if (oyun === 'cingirak') void Promise.all([import('./vaka-cingirak/sahne'), import('./vaka/sahne')]).then(([c, v]) => c.baslat(kok, v.yasOku()));
  else if (oyun === 'usume' || oyun === 'sakiz' || oyun === 'kontrol' || oyun === 'bal' || oyun === 'polen' || oyun === 'arda' || oyun === 'polly') {
    // Y12 "Lokum'un Üşümesi", Y13 "Polly'nin Sakızı" ve Y14 "Pamuk'un Kontrol Günü" (ikinci dalga): klasör yoksa yol bekleme odasına düşer
    const moduller = import.meta.glob<{ baslat(kok: HTMLElement, yas: unknown): void }>('./vaka-{usume,sakiz,kontrol,bal,polen,arda,polly}/sahne.ts');
    const yukle = moduller[`./vaka-${oyun}/sahne.ts`];
    if (yukle) void Promise.all([yukle(), import('./vaka/sahne')]).then(([h, v]) => h.baslat(kok, v.yasOku()));
    else void Promise.all([import('./klinik/sahne'), import('./vaka/sahne')]).then(([k, v]) => k.baslat(kok, v.yasOku()));
  }
  else if (oyun === 'hickirik') {
    // Y11 (ikinci dalga): modül yazılana dek klasör yok; import.meta.glob boşsa derleme bozulmaz, yol bekleme odasına düşer
    const y11 = import.meta.glob<{ baslat(kok: HTMLElement, yas: unknown): void }>('./vaka-hickirik/sahne.ts')['./vaka-hickirik/sahne.ts'];
    if (y11) void Promise.all([y11(), import('./vaka/sahne')]).then(([h, v]) => h.baslat(kok, v.yasOku()));
    else void Promise.all([import('./klinik/sahne'), import('./vaka/sahne')]).then(([k, v]) => k.baslat(kok, v.yasOku()));
  }
  else if (!UYGULAMA && oyun === 'zipzip-diz') void import('./zincir').then(m => m.oyunuBaslat(kok));
  else if (!UYGULAMA && sahne) {
    void Promise.all([import('./zincir'), import('./zincir-veri')]).then(([z, v]) => {
      if ((v.SAHNE_SIRASI as readonly string[]).includes(sahne)) void z.sahneBaslat(kok, sahne as (typeof v.SAHNE_SIRASI)[number], z.yasOku());
      else void import('./main');
    });
  } else if (!UYGULAMA) void import('./main');
  else void Promise.all([import('./klinik/sahne'), import('./vaka/sahne')]).then(([k, v]) => k.baslat(kok, v.yasOku()));     // uygulamada tanınmayan yol: bekleme odası
}
if (oyun === 'klinik') kok.addEventListener('kl-gorundu', dugmeSesiniBagla, { once: true });
else dugmeSesiniBagla();
if (kilitli('doktor')) kilitliGiris(); else ac();
