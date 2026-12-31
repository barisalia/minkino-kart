import { ingilizce } from '../../../src/dil';
/**
 * Minik Doktor · Anne Baba (veli sayfası). Tek dokunuşla açılır; çocuğun Minik Doktor'da ne yaptığı:
 * hangi vakaları oynadı, kaç kez, en son ne zaman; her vakada ne öğrendi (tek cümle); kontrol ziyaretleri; sağlık karnesi ve
 * sekiz rozet; en son oynadığına göre evde bir dakikalık oyun. Türkçe'nin veli sayfasıyla (alfabe/src/veli.ts) aynı görünüş:
 * aynı hv-* stilleri; Doktor'a özgü parçalar ./veli.css'te (dv-*). Yeni çizim yok: hasta portreleri (serbest
 * muayene), vaka çıkartmaları (bekleme odası panosu) ve karne rozetleri. Kayıtları yalnız okur (görünüm modeli: veli-ozet.ts).
 *
 * Bağlama (bekleme odasındaki "Anne Baba", Klinik oturumu): `veliSayfasiAc(kok, { hazir, kapaninca })` — `kok` #doktor;
 * `hazir` odada açık vakalar (verilmezse hepsi). Açıkken oda tıklanmaz (inert).
 * "Odaya dön", Esc ve Android geri tuşu kapatır (`kapaninca` çağrılır).
 * Test kipinde `?test&veli=1`: modül yüklenince sayfa açılır.
 */
import '../../../src/styles/ana.css';
import '../../../alfabe/src/veli.css';
import './veli.css';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { katmanAc } from '../../../src/kabuk/yon';
import { h, svg, TEST_MODU } from '../../../src/ui/dom';
import { CIZIM } from '../../../src/ui/ortak-dugme';
import { kaydirmaIpucu } from '../../../src/ui/kaydirma-ipucu';
import { GORUNEN_HASTALAR, type HastaAdi, type VakaAdi } from '../klinik/veri';
import {
  BASLANGIC_EN, EVDE_EN, OGRENDI_EN, ROZET_YAZI_EN, SIRADAKI_EN, VAKA_ADI_EN,
  veliOzeti, zamanYazisiEn, type DoktorVeliOzeti,
} from './veli-ozet';

export type VeliSecenekleri = { kapaninca?: () => void; hazir?: readonly VakaAdi[] };

// Var olan çizimler: hasta portreleri, vaka çıkartmaları, rozetler. Gelmeyen çizimin yerinde portre ya da hiç resim olmaz.
const cizimler = import.meta.glob<string>([
  '../../../assets/doktor/serbest/sb-portre-*.webp', '../../../assets/doktor/klinik/cikartma-*.webp', '../../../assets/doktor/karne/rozet-*.webp',
], { eager: true, import: 'default', query: '?url' });
const adres = (yol: string): string | undefined => cizimler[`../../../assets/doktor/${yol}.webp`];
const resim = (src: string | undefined, sinif: string) => (src ? h(`img.${sinif}`, { src, alt: '', draggable: 'false', decoding: 'async' }) : null);
const portre = (hs: HastaAdi) => adres(`serbest/sb-portre-${hs}`);
const vakaResmi = (v: VakaAdi, hs: HastaAdi) => adres(`klinik/cikartma-${v}`) ?? portre(hs);

const kart = (sinif: string, baslik: string, id: string, sag: Node | null, ...icerik: (Node | null)[]) =>
  h(`section.hv-kart.${sinif}`, { 'aria-labelledby': id }, h('div.hv-kart-ust', {}, h('h2', { id }, baslik), sag), ...icerik);
const cip = (yazi: string, durum: 'yok' | 'suruyor' | 'tamam') => h('span.hv-cip', { 'data-durum': durum }, yazi);
const kez = (n: number, en = false) => (en ? (n === 1 ? '1 time' : `${n} times`) : `${n} kez`);

/** Sayfanın kendisi (görünüm modelinden; durum tutmaz). */
export function veliSayfasi(oz: DoktorVeliOzeti, kapat: () => void): HTMLElement {
  const en = ingilizce();
  const baslik = (v: VakaAdi, ad: string) => (en ? VAKA_ADI_EN[v] : ad);
  const ogrenme = (s: { vaka: VakaAdi; ogrendi: string }, sonraki = false) => {
    if (en) return sonraki ? SIRADAKI_EN[s.vaka] : OGRENDI_EN[s.vaka];
    return sonraki ? s.ogrendi.replace(/öğrendi\.$/, 'öğrenecek.') : s.ogrendi;
  };
  const yasMetni = en
    ? (oz.yasYazi === 'Yaş seçilmedi' ? 'Age not set' : oz.yasYazi === '6 yaş ve üzeri' ? 'Ages 6+' : oz.yasYazi.replace(/^(\d+) yaş$/, 'Age $1'))
    : oz.yasYazi;
  const geriEtiket = en ? 'Back to room' : 'Odaya dön';
  const geri = h('button.hv-geri', { type: 'button', 'aria-label': geriEtiket }, svg(CIZIM.geri));
  geri.addEventListener('click', kapat);
  const ust = h('header.hv-ust', {},
    geri,
    h('div.hv-baslik', {}, h('h1', { id: 'hv-baslik', tabindex: '-1' }, en ? 'Parents' : 'Anne Baba'), h('p', {}, (en ? 'Little Doctor · ' : 'Minik Doktor · ') + yasMetni)),
  );

  const enSon = oz.oynanan[0];
  const bugunBaslik = en ? (enSon ? VAKA_ADI_EN[enSon.vaka] : BASLANGIC_EN.baslik) : oz.bugun.baslik;
  const bugunMetin = en ? (enSon ? EVDE_EN[enSon.vaka] : BASLANGIC_EN.metin) : oz.bugun.metin;
  const bugun = h('section.hv-bugun', { 'aria-labelledby': 'hv-bugun-b' },
    h('small', {}, en ? '1 minute at home today' : 'Bugün evde 1 dakika'),
    h('h2', { id: 'hv-bugun-b' }, bugunBaslik),
    h('p', {}, bugunMetin));

  const kutu = (deger: string, etiket: string, ad: string) => h('div.hv-kutu', { 'data-ad': ad }, h('strong', {}, deger), h('span', {}, etiket));
  const giris = h('section.hv-giris', { 'aria-label': en ? 'Quick summary' : 'Kısa özet' },
    h('div.hv-ozet', {},
      kutu(`${oz.iyilesen}/${oz.toplamVaka}`, en ? 'stories completed' : 'öykü bitirdi', 'vaka'),
      kutu(String(oz.toplamOynama), en ? 'times played' : 'kez oynadı', 'oynama'),
      kutu(`${oz.rozetSayisi}/${oz.rozetler.length}`, en ? 'badges earned' : 'rozet kazandı', 'rozet')),
  );

  // Oynadığı vakalar: en son oynanan önce; her satırda tek cümlelik "ne öğrendi", kaç kez ve en son ne zaman.
  const oykuSayi = (n: number) => (en ? `${n} ${n === 1 ? 'story' : 'stories'}` : `${n} öykü`);
  const vakalar = kart('dv-vakalar', en ? 'Stories played' : 'Oynadığı öyküler', 'dv-vaka-b',
    cip(oz.oynanan.length ? oykuSayi(oz.oynanan.length) : (en ? 'None yet' : 'Henüz yok'), oz.oynanan.length ? 'suruyor' : 'yok'),
    oz.oynanan.length
      ? h('ul.dv-liste', {}, ...oz.oynanan.map((s) => {
        const son = en ? zamanYazisiEn(s.son) : s.son;
        return h('li.dv-vaka', { 'data-vaka': s.vaka },
          resim(vakaResmi(s.vaka, s.hasta), 'dv-resim'),
          h('div.dv-metin', {},
            h('b', {}, baslik(s.vaka, s.ad)),
            h('span.dv-ogrendi', {}, ogrenme(s)),
            h('small.dv-meta', {},
              h('span.dv-sayi', {}, en ? `played ${kez(s.sayi, true)}` : kez(s.sayi) + ' oynadı'),
              son ? h('span.dv-son', {}, (en ? 'last: ' : 'son: ') + son) : null)));
      }))
      : h('p.hv-alt', {}, en ? 'No stories completed yet. Tap a waiting friend in the clinic room to begin.' : 'Henüz bir vaka bitirmedi. Bekleme odasında sıradaki hastaya dokununca ilk muayene başlar.'),
  );
  const siradaki = oz.siradaki.length
    ? kart('dv-siradaki', en ? 'Up next' : 'Sırada bekleyenler', 'dv-sira-b', cip(oykuSayi(oz.siradaki.length), 'yok'),
      h('ul.dv-liste.dv-sade', {}, ...oz.siradaki.map((s) => h('li.dv-vaka', { 'data-vaka': s.vaka },
        resim(portre(s.hasta), 'dv-resim'),
        h('div.dv-metin', {}, h('b', {}, baslik(s.vaka, s.ad)), h('span.dv-ogrendi', {}, ogrenme(s, true)))))))
    : null;

  const rozetler = kart('dv-rozetler', en ? 'Badges' : 'Rozetler', 'dv-rozet-b', cip(`${oz.rozetSayisi} / ${oz.rozetler.length}`, oz.rozetSayisi >= oz.rozetler.length ? 'tamam' : oz.rozetSayisi ? 'suruyor' : 'yok'),
    h('ul.dv-rozet-liste', {}, ...oz.rozetler.map((r) => {
      const ad = en ? ROZET_YAZI_EN[r.id].ad : r.ad;
      const nasil = en ? ROZET_YAZI_EN[r.id].nasil : r.nasil;
      return h('li', { 'data-rozet': r.id, 'data-kazanildi': String(r.kazanildi), 'aria-label': `${ad}: ${r.kazanildi ? (en ? 'earned' : 'kazandı') : (en ? 'not yet' : 'henüz değil')}. ${nasil}` },
        resim(adres(`karne/rozet-${r.id}`), 'dv-rozet-resim'),
        h('b', { 'aria-hidden': 'true' }, ad),
        h('small', { 'aria-hidden': 'true' }, nasil));
    })),
  );

  const k = oz.karne;
  const satir = (etiket: string, deger: string) => h('li', {}, h('span', {}, etiket), h('b', {}, deger));
  const karne = kart('dv-karne', en ? 'Health book' : 'Sağlık karnesi', 'dv-karne-b', null,
    h('ul.dv-karne-liste', {},
      satir(en ? 'Friends stamped in book' : 'Karnesine damga basılan hasta', `${k.damga} / ${GORUNEN_HASTALAR.length}`),
      satir(en ? 'Friends with chosen bandage' : 'Bant deseni seçtiği hasta', `${k.bant} / ${GORUNEN_HASTALAR.length}`),
      satir(en ? 'Waiting room surprises found' : 'Bekleme odasında bulduğu gizli sürpriz', String(k.sir))),
    oz.kontroller.length ? h('p.hv-alt.dv-kontrol-baslik', {}, en ? 'Check-up visits (friends stop by to say hello a few days later):' : 'Kontrol ziyaretleri (iyileşen hasta birkaç gün sonra “merhaba” demeye gelir):') : null,
    oz.kontroller.length ? h('ul.dv-liste.dv-kontroller', {}, ...oz.kontroller.map((x) => {
      const son = en ? zamanYazisiEn(x.son) : x.son;
      return h('li.dv-vaka', { 'data-hasta': x.hasta },
        resim(portre(x.hasta), 'dv-resim'),
        h('div.dv-metin', {}, h('b', {}, x.ad), h('small.dv-meta', {}, h('span.dv-sayi', {}, kez(x.sayi, en)), son ? h('span.dv-son', {}, (en ? 'last: ' : 'son: ') + son) : null)));
    })) : null,
    h('p.hv-ince', {}, en ? 'Each friend has a page in the waiting room book. Each story earns a sticker.' : 'Bekleme odasındaki kitapta her arkadaşın bir sayfası var. Çocuk her öykü için bir çıkartma kazanır.'),
  );

  const not = h('p.hv-not', {},
    en ? 'Children help Kino look after friends. During play breaks, they find Mino’s ball and mend Lokum’s toy lamb. Progress stays on this device.'
       : 'Çocuk Kino ile arkadaşlarına bakım yapar. Oyun molalarında Mino’nun topunu arar ve Lokum’un oyuncak kuzusunu onarır. Bilgiler yalnız bu cihazda tutulur.');

  const icerik = h('div.hv-icerik', {},
    bugun,
    giris,
    // karne kısa sütuna gelir: az vaka varken solda (yoksa sol yarı boş kalır, karne alttan kesilirdi)
    h('div.hv-kolonlar', {}, h('div.hv-kolon', {}, vakalar, oz.oynanan.length < 4 ? karne : null), h('div.hv-kolon', {}, rozetler, oz.oynanan.length < 4 ? null : karne)),
    siradaki,      // tam genişlik, iki sütun: uzun liste sol sütunu uzatmasın
    not,
  );
  return h('div.hv-veli.dv-veli', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'hv-baslik', 'data-oyun': 'doktor', 'data-bos': String(oz.bos) }, ust, icerik);
}

let acikOlan: (() => void) | undefined;

/** Veli sayfasını hemen açar (tek dokunuş, sorusuz). Dönen işlev sayfayı sessizce kapatır. */
export function veliSayfasiAc(kok: HTMLElement, o: VeliSecenekleri = {}): () => void {
  if (acikOlan) return acikOlan;
  let kapandi = false, oncekiInert = false;
  let sayfa: HTMLElement | undefined;
  let birak: (() => void) | undefined, ipucuBirak: (() => void) | undefined;
  const onceki = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const klavye = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    kapat(true);
  };
  function kapat(bildir: boolean) {
    if (kapandi) return;
    kapandi = true;
    acikOlan = undefined;
    document.removeEventListener('keydown', klavye);
    birak?.();
    ipucuBirak?.();
    if (sayfa) { sayfa.remove(); kok.inert = oncekiInert; }
    if (onceki?.isConnected) onceki.focus({ preventScroll: true });
    if (bildir) o.kapaninca?.();
  }
  function sayfayiAc() {
    const oz = veliOzeti({ yas: menuYasiOku(), simdi: Date.now(), hazir: o.hazir, oku: (a) => { try { return localStorage.getItem(a); } catch { return null; } } });
    sayfa = veliSayfasi(oz, () => kapat(true));
    document.body.append(sayfa);
    ipucuBirak = kaydirmaIpucu(sayfa, sayfa);
    oncekiInert = kok.inert;
    kok.inert = true;
    birak = katmanAc(sayfa, () => kapat(true));
    document.addEventListener('keydown', klavye);
    sayfa.querySelector<HTMLElement>('#hv-baslik')?.focus({ preventScroll: true });
  }
  sayfayiAc();
  acikOlan = () => kapat(false);
  return acikOlan;
}

// Odadaki düğme gelene dek (ve testlerde): ?test&veli=1 sayfa yüklenince açılır (modül iki kez yüklenirse yine bir kez).
const acildiIsareti = window as unknown as Record<string, boolean>;
if (TEST_MODU && new URLSearchParams(location.search).get('veli') === '1' && !acildiIsareti.__doktorVeliAcildi) {
  acildiIsareti.__doktorVeliAcildi = true;
  const ac = () => { veliSayfasiAc(document.querySelector<HTMLElement>('#doktor') ?? document.body); };
  if (document.readyState === 'complete') ac();
  else window.addEventListener('load', ac, { once: true });
}
