import { ingilizce, metinCevir, cevir } from '../../src/dil';
import { kaydirmaIpucu } from '../../src/ui/kaydirma-ipucu';
import { dilDugmesi } from './dil-secimi';
import { h, svg, TEST_MODU } from '../../src/ui/dom';
import { CIZIM, ISARET_URL } from '../../src/ui/ortak-dugme';
import { minkinoLogo } from '../../src/ui/logo';
import { konus, konusuyorMu } from '../../src/audio/ses';
import { onYukle } from '../../src/audio/kayit';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { anneBabaDugmesi } from '../../src/ui/ortak';
import { premiumDugmesi } from '../../src/abonelik/ekran';
import { kutlamaDene } from '../../src/abonelik/kutlama';
import { durumuTazele } from '../../src/abonelik/satin';
import { vitriniHazirla } from '../../src/abonelik/vitrin';
import { erisimDinle, premiumMu } from '../../src/engine/erisim';
import { sayfadanCik } from '../../src/ui/gecis';
import { sayfaAdresi } from '../../src/kabuk/sayfa';
import { kilitlerEtkin, premiumGirisiVar, uygulamaPlatformu } from '../../src/kabuk/ortam';
import { geriDinle } from '../../src/kabuk/yon';
import { kilitleriKur, erisimVarMi } from '../../src/abonelik/kilit';
import { MENU_YASLARI, menuYasiOku, menuYasiniSec } from '../../src/engine/menu-yas';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { menuOyunlari, yasaGore } from './oyunlar';
import { DERSLER_MENUDE, bolumKartlari, bolumSirasi, deneyliKartlar, dersBolumuAcik, doktorluKartlar, type BolumId } from './menu-bolumleri';
import { DENEY_MENUDE } from '../../deney/src/bayrak';
import { DOKTOR_MENUDE } from '../../doktor/src/bayrak';
import { KITAPLAR } from '../../kitap/src/kitaplar';
import { ETKINLIK_MENUDE } from '../../etkinlik/src/bayrak';
import { VIDEOLAR } from '../../src/video/videolar';
import './yatay-menu.css';
import { bookTitle, GOVDE, KITAPLIK, okunusu } from '../../etkinlik/src/raf-veri';
import { yasDostu, yasTreni } from './yas-treni';
import { kartHareketleri } from './kart-hareket';

import etkinlikSimge from '../../assets/uygulama/kategoriler/etkinlik-ikon.webp';
import etkitapSimge from '../../assets/uygulama/kategoriler/etkinlik-kitabi-ikon.webp';
import kitapSimge from '../../assets/uygulama/kategoriler/kitap-ikon.webp';
import oyunSimge from '../../assets/uygulama/kategoriler/oyun-ikon.webp';
import filmSimge from '../../assets/uygulama/kategoriler/film-ikon.webp';
import yuvarlakYesil from '../../assets/ortak/dugme/yuvarlak-yesil.webp?url';

// Dersler simgesi (Astra, S6-1): dosya yoksa glob boş döner. Simge yoksa bölüm hiç görünmez.
const dersSimgeleri = import.meta.glob<string>('../../assets/uygulama/kategoriler/ders-ikon.webp', { eager: true, query: '?url', import: 'default' });
const dersSimge = Object.values(dersSimgeleri)[0];
// Deneyler kartı: gerçek uygulamada DENEY_MENUDE (deney/src/bayrak.ts); test kipinde ?deney=1 açar (gösterim ve test için).
const deneyAcik = DENEY_MENUDE || (TEST_MODU && typeof location !== 'undefined' && new URLSearchParams(location.search).get('deney') === '1');
// Minik Doktor kartı: DOKTOR_MENUDE (doktor/src/bayrak.ts); test kipinde ?doktor=0 kapatır, ?doktor=1 açar.
const doktorIstek = TEST_MODU && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('doktor') : null;
const doktorAcik = doktorIstek === null ? DOKTOR_MENUDE : doktorIstek === '1';
const dersler = dersBolumuAcik({ bayrak: DERSLER_MENUDE, simgeVar: !!dersSimge, testModu: TEST_MODU, istek: typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('dersler') });
interface Bolum { id: BolumId; ad: string; renk: string; simge: string }
const TUM_BOLUMLER: Record<BolumId, Bolum> = {
  ders: { id: 'ders', ad: 'Dersler', renk: '#ff8a2a', simge: dersSimge ?? '' },
  etkinlik: { id: 'etkinlik', ad: 'Etkinlikler', renk: '#9560e5', simge: etkinlikSimge },
  etkitap: { id: 'etkitap', ad: cevir('Etkinlik Kitapları', 'Activity Books'), renk: '#4f9be8', simge: etkitapSimge },
  kitap: { id: 'kitap', ad: 'Hikâyeler', renk: '#f45e53', simge: kitapSimge },
  oyun: { id: 'oyun', ad: 'Oyunlar', renk: '#36c9c5', simge: oyunSimge },
  film: { id: 'film', ad: 'Çizgi Filmler', renk: '#3cbe92', simge: filmSimge },
};
const bolumler: Bolum[] = bolumSirasi(dersler).map((id) => TUM_BOLUMLER[id]);
// Üç bölümlü İngilizce menüde Etkinlik Kitapları, Books'un içinde açılır.
// İngilizcede etkinlik kitaplarının kayıtlı sesi yok (Android'de hiç konuşma çıkmaz): kayıtlar gelene kadar rafı gizli.
const kitaplarIcinde = ETKINLIK_MENUDE && !ingilizce() && !bolumler.some(b => b.id === 'etkitap');
/** Soldaki düğmelerin dizilişi: İngilizce üç, Türkçe altı bölüm. */
const dizilis = bolumler.length === 3 ? '.ym-uc' : bolumler.length === 6 ? '.ym-alti' : '';

// İngilizce: aynı kapağın adı silinmiş hâli (tabela boş); ad tabelanın üstüne yazılır.
const bosKapaklar = import.meta.glob<string>('../../assets/uygulama/oyun-kapaklari/bos/*.webp', { eager: true, query: '?url', import: 'default' });
const yaziliKapak = (ad: string, kapak: string) =>
  h('span.ym-kapak', { 'aria-hidden': 'true' }, h('img', { src: kapak, alt: '', loading: 'lazy' }), h('span.ym-kapak-ad', {}, ad));
// yalnız kitap kapağının yedeği için (aşağıda resim(`kitap/<id>/kapak-tam`)): öbür klasörler bu menüde kullanılmıyordu,
// arşivdeki oyunların (Dedektif, Otobüs) çizimlerini boşuna pakete çekiyordu (23 Kasım 2026)
const resimler = import.meta.glob<string>('../../assets/kitap/okul/*.webp', { eager: true, query: '?url', import: 'default' });
const oyunKapaklari = import.meta.glob<string>('../../assets/uygulama/oyun-kapaklari/*.webp', { eager: true, query: '?url', import: 'default' });
const kitapKapaklari = import.meta.glob<string>('../../assets/kitap/*/kapak.webp', { eager: true, query: '?url', import: 'default' });
const etkinlikKapaklari = import.meta.glob<string>('../../assets/etkinlik/raf/y*-{baslangic,tatli,usta}.webp', { eager: true, query: '?url', import: 'default' });
const resim = (ad: string) => resimler[`../../assets/${ad}.webp`] ?? '';
/** İlk girişte ve yaş düğmesinden açılan tren. Bahçe ve bölüm seçimi arkada korunur. */
function yasSor(kok: HTMLElement, secildi: () => void, kapatilabilir: boolean) {
  const secili = menuYasiOku();
  const katman = h('div.ym-yas-katman', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kaç yaşındasın?', 'aria-busy': 'true' });
  const arka = Array.from(kok.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
  arka.forEach(el => el.inert = true);
  let kilit = false, kapandi = false, davetiBitir = () => {};
  function kapat() {
    kapandi = true;
    davetiBitir();
    tren.kapat();
    katman.remove();
    arka.forEach(el => el.inert = false);
    if (kapatilabilir) kok.querySelector<HTMLElement>('.ym-yas')?.focus({ preventScroll: true });
  }
  const kartlar = MENU_YASLARI.map((y, i) =>
    h('button.ym-yas-kart', {
      type: 'button',
      'aria-label': y === 6 ? '6 yaş ve üzeri' : `${y} yaş`,
      'aria-pressed': secili === y ? 'true' : 'false',
      onclick: () => {
        if (kilit || kapandi || !katman.classList.contains('yt-hazir')) return;
        kilit = true;
        davetiBitir();
        ust.inert = true;
        kartlar.forEach((kart, j) => {
          kart.classList.remove('hat-parla');
          kart.setAttribute('aria-pressed', String(i === j));
        });
        menuYasiniSec(y);
        void konus(y === 2 ? 'Harika!' : `${y} yaş! Harika!`);
        tren.kalk(i, () => {
          kapat();
          secildi();
          kok.querySelector<HTMLElement>('.ym-yas')?.focus({ preventScroll: true });
        });
      },
    }, h('span', { hidden: true }, y === 6 ? '6+' : String(y))),
  );
  const ust = h('div.ym-yas-ust', {},
    h('button.ym-yuvarlak', { type: 'button', 'aria-label': 'Kaç yaşındasın? Dinle', onclick: () => void konus('Kaç yaşındasın?') }, svg(CIZIM.dinle)),
    ingilizce() && h('span.ym-yas-soru', { 'aria-hidden': 'true' }, 'How old are you?'),
    dilDugmesi(),
    ...(kapatilabilir ? [h('button.ym-yuvarlak', { type: 'button', 'aria-label': 'Kapat', onclick: kapat }, svg(CIZIM.kapat))] : []),
  );
  const tren = yasTreni(kartlar);
  katman.append(ust, tren.sahne);
  kok.append(katman);
  void konus('Kaç yaşındasın?');
  onYukle(MENU_YASLARI.map(y => metinCevir(y === 2 ? 'Harika!' : `${y} yaş! Harika!`)));
  katman.addEventListener('keydown', e => {
    if (kilit) return;
    if (e.key === 'Escape' && kapatilabilir) { e.preventDefault(); kapat(); return; }
    const i = kartlar.indexOf(e.target as HTMLButtonElement);
    if (i < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    kartlar[(i + (['ArrowLeft', 'ArrowUp'].includes(e.key) ? 4 : 1)) % 5].focus({ preventScroll: true });
  });
  function basla() {
    if (kapandi) return;
    katman.setAttribute('aria-busy', 'false');
    katman.classList.add('yt-hazir');
    tren.gel();
    davetiBitir = dokunDaveti(katman, '.ym-yas-kart', { ilk: 1350, ara: 1700, ses: () => { if (!konusuyorMu()) void konus('Kaç yaşındasın?'); } });
    const hedef = kartlar.find(k => k.getAttribute('aria-pressed') === 'true') ?? kartlar[0];
    hedef.focus({ preventScroll: true });
    // Dokunarak açıldığında tarayıcı, tıklama tamamlanırken odağı gövdeye geri verebilir.
    requestAnimationFrame(() => {
      if (!kapandi && !kilit && !katman.contains(document.activeElement)) hedef.focus({ preventScroll: true });
    });
  }
  function yukle() {
    void tren.hazir().then(basla, () => {
      if (kapandi) return;
      const tekrar = h('button.od-genis', { type: 'button', onclick: () => {
        tekrar.remove();
        for (const im of tren.sahne.querySelectorAll('img')) if (!im.naturalWidth) im.src = im.src;
        yukle();
      } }, cevir('Tekrar dene', 'Try again'));
      ust.append(tekrar);
    });
  }
  yukle();
  return (cikis = false) => {
    if (!katman.parentElement) return false;
    if (cikis || (kapatilabilir && !kilit)) kapat();
    return true;
  };
}


interface Kart { ad: string; url: string; kapak: string; id: string; bos?: string; katmanlar?: string[]; ses?: string }

/** Yazısız kapağın ve karakterlerin özgün çizimleri. Başlık İngilizce olarak yerleştirilir. */
function ingilizceKitapKapagi(k: Kart) {
  const { on, w, h: boy } = GOVDE;
  const yer = `left:${100 * on.x / w}%;top:${100 * on.y / boy}%;width:${100 * on.w / w}%;height:${100 * on.h / boy}%`;
  return h('span.ym-et-kapak', { 'aria-hidden': 'true' },
    h('img', { src: k.kapak, alt: '' }),
    h('span.ym-et-resim', { style: yer }, ...k.katmanlar!.map(src => h('img', { src, alt: '' }))),
    h('span.ym-et-ad', {}, k.ad));
}

export function yatayMenuEkrani(app: Uygulama): Ekran {
  const el = h('div.ym-ekran');
  // Boş yere dokunuş karşılıksız kalmaz (kalite denetimi 22 Kasım, kural 5): parmağın altında küçük bir parıltı.
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.target as Element).closest?.('button, a, input, select, [role="button"]')) return;
    const p = h('span.ym-pirilti', { 'aria-hidden': 'true', style: `left:${e.clientX}px;top:${e.clientY}px` }, ...[0, 1, 2].map(() => h('img', { src: ISARET_URL.yildizDolu, alt: '' })));
    document.body.append(p);
    setTimeout(() => p.remove(), 700);
  });
  const kayitliYas = menuYasiOku();
  if (kayitliYas !== null) menuYasiniSec(kayitliYas);
  const sonBolum = sessionStorage.getItem('minkino-menu-bolum');
  let bolum: Bolum = kitaplarIcinde && sonBolum === 'etkitap' ? TUM_BOLUMLER.etkitap : bolumler.find(b => b.id === sonBolum) ?? bolumler[0];
  const altBolumde = () => kitaplarIcinde && bolum.id === 'etkitap';
  let birak = () => {};
  let yasGeri: (cikis?: boolean) => boolean = () => false;
  const git = (adres: string) => sayfadanCik(() => location.assign(sayfaAdresi(adres)), adres);
  const ses = (ad: string, soz = ad) => h('button.ym-ses', { type: 'button', 'aria-label': cevir(`${ad} adını dinle`, `Listen to ${metinCevir(ad)}`), onclick: (e: Event) => { e.stopPropagation(); void konus(soz); } }, svg(CIZIM.dinle));
  const kartlari = (secili: Bolum): Kart[] => {
    // Barış 2026-11-10: eski 6 canlı film kalktı; yalnız video çizgi filmler (src/video/videolar.ts)
    if (secili.id === 'film') return VIDEOLAR.map(v => ({ ad: v.baslik, url: `./izle/?video=${encodeURIComponent(v.id)}`, kapak: v.kapak, id: `izle/${v.id}` }));
    if (secili.id === 'etkitap') {
      const raf = './assets/etkinlik/raf/';
      return KITAPLIK.map(k => ({
        id: `etkinlik/${k.kitap}`, url: `./etkinlik/?kitap=${k.kitap}`,
        ad: ingilizce() ? `Age ${k.yas} · ${bookTitle(k.kitap)}` : okunusu(k),
        kapak: ingilizce() ? raf + k.kitap + '-kapanis.webp' : etkinlikKapaklari[`../../assets/etkinlik/raf/${k.kitap}.webp`],
        katmanlar: ingilizce() ? k.katmanlar?.filter(m => !m.resim.endsWith('-yazi')).map(m => raf + m.resim + '.webp') : undefined,
      }));
    }
    if (secili.id === 'kitap') {
      // Both languages share the same activity shelf and progress.
      const etkinlikKapagi = oyunKapaklari['../../assets/uygulama/oyun-kapaklari/etkinlik.webp'];
      return [
        ...(kitaplarIcinde && etkinlikKapagi ? [{ ad: TUM_BOLUMLER.etkitap.ad, url: '', kapak: ingilizce() ? './assets/etkinlik/raf/k-saklambac.webp' : etkinlikKapagi, id: 'etkinlik' }] : []),
        ...KITAPLAR.filter(kitap => kitap.icerik && !kitap.gizli).map(kitap => ({
          ad: kitap.baslik,
          url: `./kitap/?kitap=${encodeURIComponent(kitap.id)}&sayfa=1`,
          kapak: kitapKapaklari[`../../assets/kitap/${kitap.id}/kapak.webp`] || resim(`kitap/${kitap.id}/kapak-tam`),
          id: `kitap/${kitap.id}`,
        })),
      ];
    }
    // Dersler / Etkinlikler / Oyunlar: menu-bolumleri.ts (bayrak kapalıyken bugünkü ayrım)
    return bolumKartlari(secili.id, yasaGore(doktorluKartlar(deneyliKartlar(menuOyunlari(!!uygulamaPlatformu()), deneyAcik), doktorAcik), menuYasiOku()), dersler).map(k => ({
      ad: k.ust ? `${k.ust} ${k.ad}` : k.ad,
      ses: k.ses,
      url: k.adres,
      kapak: oyunKapaklari[`../../assets/uygulama/oyun-kapaklari/${k.id}.webp`],
      id: k.id,
      bos: ingilizce() ? bosKapaklar[`../../assets/uygulama/oyun-kapaklari/bos/${k.id}.webp`] : undefined,
    }));
  };
  // Kapaklar menü açıldıktan sonra arkada iner. Bölüme basılınca ilk kapaklar çözülür, sonra geçilir: boş kart görünmez.
  const kapaklar = new Map<string, HTMLImageElement>();
  const resimIndir = (adres: string) => {
    if (!adres) return;
    let r = kapaklar.get(adres);
    if (!r) kapaklar.set(adres, (r = h('img', { fetchpriority: 'low', src: adres }) as HTMLImageElement));
    return r;
  };
  const kapakIndir = (k: Kart) => [k.bos ?? k.kapak, ...(k.katmanlar ?? [])].map(resimIndir);
  let gecis = 0;
  const bolumeGec = async (b: Bolum) => {
    const bu = ++gecis;
    await Promise.race([Promise.all(kartlari(b).slice(0, 8).flatMap(kapakIndir).map(r => r?.decode().catch(() => undefined))), new Promise(r => setTimeout(r, 500))]);
    if (bu !== gecis || !el.isConnected) return;
    bolum = b;
    kur();
  };
  const kategori = (b: Bolum) => {
    const secili = altBolumde() ? 'kitap' : bolum.id;
    const dugme = h('button.ym-kategori', { type: 'button', style: `--renk:${b.renk}`, 'aria-label': b.ad, 'aria-pressed': String(secili === b.id), onclick: () => void bolumeGec(b) }, h('span.ym-simge', {}, h('img', { src: b.simge, alt: '' })), h('span.ym-etiket', {}, b.ad));
    return h('div.ym-kategori-kap.ym-yan-kart', {}, dugme);
  };
  const kur = () => {
    gecis++;
    birak();
    sessionStorage.setItem('minkino-menu-bolum', bolum.id);
    const seciliYas = menuYasiOku();
    const yas = h('button.ym-yas.od-genis', { type: 'button', 'aria-label': 'Yaş aralığını seç' }, seciliYas !== null && yasDostu(seciliYas), h('span', {}, seciliYas === null ? '?' : seciliYas === 6 ? '6+' : String(seciliYas)));
    yas.addEventListener('click', () => { yasGeri = yasSor(el, kur, true); });
    // İki ayrı giriş (Barış, 31 Aralık 2026): Premium satın alma sayfasını, Anne Baba kendi sayfasını açar; ikisi de sorusuz
    const ayar = anneBabaDugmesi(() => app.git('ayarlar'));
    const premium = premiumGirisiVar() && !premiumMu() ? [premiumDugmesi(app.kok)] : [];
    const ust = h('header.ym-ust', {}, minkinoLogo('kenarli'), h('h1', {}, bolum.ad), dilDugmesi(), yas, ...premium, ayar);
    el.replaceChildren(ust);
    const secili = bolum;
    const panel = h('div.ym-panel', { 'aria-label': secili.ad, 'data-bolum': secili.id });
    const kilitler: [HTMLElement, string, HTMLElement][] = [];
    for (const kart of kartlari(secili)) {
      const { ad, url, kapak, id, bos } = kart;
      const cizim = kart.katmanlar ? ingilizceKitapKapagi(kart) : bos ? yaziliKapak(ad, bos) : undefined;
      const ac = () => {
        if (id === 'etkinlik' && secili.id === 'kitap') void bolumeGec(TUM_BOLUMLER.etkitap);
        else if (!id || erisimVarMi(id, el)) git(url);
      };
      const dugme = h('button.ym-icerik', { type: 'button', 'aria-label': ad, 'data-oyun': id, onclick: ac, style: `--renk:${secili.renk}` }, cizim ?? (kapak ? h('img', { src: kapak, alt: '', loading: 'lazy' }) : h('img.ym-yedek', { src: secili.simge, alt: '' })), ...(id && secili.id !== 'kitap' && oyunKapaklari[`../../assets/uygulama/oyun-kapaklari/${id}.webp`] ? [] : [h('span.ym-baslik', {}, ad)]));
      // Etkinlik kitabının adı kapağında yazar, açılırken de söylenir: hoparlör ve ikinci ad yok
      const kap = h('div.ym-icerik-kap', {}, dugme, ...(secili.id === 'etkitap' ? [] : [ses(ad, kart.ses)]));
      if (id) { const rozet = h('span.ym-kilit'); kap.append(rozet); kilitler.push([dugme, id, rozet]); }
      panel.append(kap);
    }
    const govde = h('div.ym-govde', {}, h(`nav.ym-yan${dizilis}`, { 'aria-label': 'Kategoriler' }, ...bolumler.map(b => kategori(b))), panel);
    el.append(govde);
    const ipucuBirak = kaydirmaIpucu(panel, govde);
    const ipucuDugme = govde.querySelector<HTMLButtonElement>(':scope > .kaydirma-ipucu');
    if (ipucuDugme) {
      ipucuDugme.replaceChildren(
        h('img.ym-kaydir-zemin', { src: yuvarlakYesil, alt: '', draggable: 'false' }),
        h('img.ym-kaydir-ok', { src: ISARET_URL.geri, alt: '', draggable: 'false' }),
      );
    }
    const kilitleriBirak = kilitleriKur(kilitler);
    const hareketleriBirak = kartHareketleri(panel);
    birak = () => { ipucuBirak(); hareketleriBirak(); kilitleriBirak(); };
  };
  kur();
  // ilk açılış: yaş hiç seçilmemişse önce yaş sorulur (test modunda yalnız ?yassor=1 ile)
  if (menuYasiOku() === null && (!TEST_MODU || new URLSearchParams(location.search).has('yassor'))) yasGeri = yasSor(el, kur, false);
  // hediye koduyla Premium dışarıdan açıldıysa menüde bir kez kutlanır (oyun sırasında açılırsa menüye dönünce)
  kutlamaDene(app.kok);
  const kutlamaBirak = erisimDinle(() => {
    el.querySelector<HTMLElement>('.ym-premium')?.toggleAttribute('hidden', premiumMu());
    kutlamaDene(app.kok);
  });
  // abonelik durumu menü açılınca ve mağazadan uygulamaya dönünce sorulur (kod mağazada girilmiş olabilir)
  void durumuTazele();
  const kapakSaati = window.setTimeout(() => bolumler.forEach(b => kartlari(b).forEach(kapakIndir)), 900);
  const hazirla = window.setTimeout(() => { if (kilitlerEtkin()) vitriniHazirla(); }, 1500);
  const donunce = () => { if (document.visibilityState === 'visible') void durumuTazele(); };
  document.addEventListener('visibilitychange', donunce);
  const geriBirak = geriDinle(() => {
    if (yasGeri()) return true;
    if (bolum === bolumler[0]) return false;
    bolum = altBolumde() ? TUM_BOLUMLER.kitap : bolumler[0];
    kur();
    return true;
  });
  return { el, kapat: () => { gecis++; clearTimeout(kapakSaati); clearTimeout(hazirla); yasGeri(true); birak(); geriBirak(); kutlamaBirak(); document.removeEventListener('visibilitychange', donunce); } };
}



