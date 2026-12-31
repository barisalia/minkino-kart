import { erisimVarMi, kilitGoster } from '../../src/abonelik/kilit';
import { erisimDinle, kilitli } from '../../src/engine/erisim';
import { harfKutusuKur } from './harf-kutusu';
import { bulduklarimMi, type Bulduklarim } from './bulduklarim';
import { nKaydiragiKur, nIziOku, type Binen } from './n-kaydiragi';
import { mOlukKur } from './m-oluk';
import { mIziOku } from './m-oluk-iz';
import { oKopukKur } from './o-kopuk';
import { oIziOku, type KopukIzi } from './o-kopuk-iz';
import { aMerdiveniKur, aIziOku } from './a-merdiveni';
import { yolKur, yollar } from './harf-yolu';
import { eCekmecesiKur, eIziOku, type Cekmece } from './e-cekmecesi';
import { tPervanesiKur, tIziOku, type Yolcu } from './t-pervanesi';
import { iNoktasiKur, iIziOku, type Aday } from './i-noktasi';
import { lTekmesiKur, lIziOku, type TekmeAdayi } from './l-tekmesi';
import { resimdeBulKur, resimdeBulOnYukle, type BulmaIzi } from './resimde-bul';
import { hayvanOyunuKur } from './harf-hayvan';
import { hecePanoKur } from './hece-pano';
import { grupDegisti, kucukGrup, tamDers, yasGrubu } from './yas-grubu';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import dersler from './harfler.json';
import { IKON, SUS } from './ikon';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';
import { sayfaAdresi } from '../../src/kabuk/sayfa';
import { geriDinle } from '../../src/kabuk/yon';
import { resimleriBekle, sayfaAcildi } from '../../src/ui/gecis';
import { cerenKaydiVar, cerenKonus, cerenKonusuyor, cerenPozlariniCoz, cerenSustur, cerenYuzu, sesDersiKur } from './konusma-dersi';
import { kurulYazma } from './yazma';
import { miknatisKur } from './miknatis';
import { MIKNATIS_IKINCI } from './miknatis-ikinci';
import { resim } from './resimler';
import { albumKur } from './album';
import { harfYazisi, kalemNo, type Kalemler } from './kartlar';
import { harfiKesfetKur } from './harfi-kesfet';
import { sesBalonlariKur } from './ses-balonlari';
import { sesBalonuAcik } from './h14-cizimler';
import { gunlukAdim, gunlukOku, gunKodu } from './gunluk';
import { davetEdilsinMi, harfBittiYaz, tekrarBittiYaz, tekrarHarfi, tekrarOku } from './tekrar-kurali';
import { dersSonuAni, sayaciBekletme } from './ders-sonu-ani';
import { rafAni } from './raf-ani';
import { eskiUcretsizAcik } from './harf-erisim';
import { SES_GRUPLARI, HARF_SIRASI, siraNo, siradakiHarf } from './harf-sirasi';
import './raf-gruplar.css';
import { kutlamaHazirMi, kutlamaKur } from './kutlama';
import { cumleGirisi, cumleRafKarti } from './cumle-karti';
import { cumleOkumaKur, ilkOkunmamisOyku, okunanOykuSayisi, okunmamisOykuVar, yeniOykuAcildi } from './cumle-okuma';
import { heceKoprusuKur, kopruKarti, kopruSozcukSayisi } from './hece-koprusu';
import { postaHazirMi, postaKarti, postaKutusuKur, postaSozcukSayisi } from './posta-kutusu';
import { harfFiriniHazir, harfFiriniKur } from './harf-firini';
import { heceOyuncakHazir, heceOyuncakKur } from './hece-oyuncak';
import { heceSaliHazir, heceSaliKur } from './hece-sali';
import { sozlukKur } from './resimli-sozluk';
import { TEST_MODU } from '../../src/ui/dom';
import { cevir } from '../../src/dil/tercih';
import { turkceOrtami } from './ortam';
import { bosBekleyici } from './bos-bekle';
import { kelimeResmi } from './kelime-resmi';
// Az önce biten harf: haritaya dönülünce taşına damga basılır.
let yeniBiten: string | undefined;
import { harfBoyamaKur } from './harf-boyama';
import { boyamaResmiHazir, boyamaResmiKur } from './boyama-resmi';
import { turBitti, turSayisi, yeniIcerikSirasi } from './ikinci-tur';
import { dersKutuTurlari } from './ders-sozcukleri';
import './yeni-tur.css';
import './sinif-fonu.css';
import { heceOyunuKur } from './hece-oyunu';
import { heceEvleriGorunur, heceEvleriKarti, heceEvleriKur, kazanilanAnahtarSayisi, UNSUZLER } from './hece-evleri';
import { haritaAcik, haritaKur, type HaritaGirisi } from './harita';
import { tamamlananBolge } from './harita-veri';
import { havuzSozcukleri, type HavuzSozcugu } from './sozcuk-havuzu';
import { doluRafEsyasi, gununSozcugu, gununSozcuguYaz, surprizBekliyor, surprizBittiYaz, surprizDavetEdilsinMi, surprizOku } from './gunun-sozcugu';
import { gununSozcuguKur } from './gunun-sozcugu-oyun';
import { surprizAcik, surprizCizimi, surprizRafKur, type Kutu } from './surpriz-raf';
import { SURPRIZ_ESYALARI, SURPRIZ_SIRASI } from './surpriz-raf-veri';
import { odaAcik, odaKur } from './oda';
import './stil.css';
import { oyunSesi } from './oyun-sesi';
import { bitisKutla, pariltiNokta } from './cila';
import { cerenTepkisi, gizliPozlariGetir } from './ceren-tepki';
import './ders-sahnesi.css';

const alan = document.querySelector<HTMLElement>('#atolye')!;
const depo = 'minkino-alfabe-v1';
// Kayıtlı derslerde basamak kimlikleri sıralamadan bağımsızdır.
const tumAdimlar = [
  {id:5, ad:'Harfi keşfet'}, {id:0, ad:'Dinle ve söyle'},
  {id:1, ad:'Büyük harf'}, {id:6, ad:'Harfi boya'}, {id:2, ad:'Küçük harf'},
  {id:7, ad:'Yaz ve hayvanı çağır'}, {id:4, ad:'Mıknatıslar'}, {id:8, ad:'Resimde bul'}, {id:9, ad:'Harf geçidi'}, {id:3, ad:'Obur’un tabağı'},
];
/**
 * Bir harf dersinin adımları (14 Aralık 2026, Barış: "Her yaşta 5-6 etkinlik olacak. Çok da ayırma.").
 * Her yaşta aynı altı etkinlik. A, N, E, T, L, O, M ve İ derslerinde harfe özgü bir final var.
 *   keşfet · dinle ve söyle · yaz ve hayvanı çağır · mıknatıslar · harfi boya · Resimde Bul
 * Zorluk gerekiyorsa oyunun kendi içinde ayarlanır; yaşa göre ayrı adım listesi yoktur.
 */
const DERS_SIRASI = [5, 0, 7, 4, 6, 8];
function dersAdimlari(id: string) {
  // Ceren'in kısa tekrarı ve diğer harfler kendi sıralarını korur.
  const sira = tekrarDersi ? [5, 4, 8] : (yollar[id] || ['01','17','06','24','12','15','18','16'].includes(id)) ? [...DERS_SIRASI, 9] : DERS_SIRASI;
  return sira.map(i => {
    if (i === 9 && yollar[id]) return {id:9,ad:yollar[id].ad};
    if (i === 9 && id === '01') return {id:9,ad:'A Merdiveni'};
    if (i === 9 && id === '15') return {id:9,ad:'L’nin Tekmesi'};
    if (i === 9 && id === '12') return {id:9,ad:'İ’nin Noktası'};
    if (i === 9 && id === '24') return {id:9,ad:'T Pervanesi'};
    if (i === 9 && id === '16') return {id:9,ad:'M Ördeğin Havuzu'};
    if (i === 9 && id === '18') return {id:9,ad:'O Köpük Bıyığı'};
    if (i === 9 && id === '17') return {id:9,ad:'N Kaydırağı'};
    if (i === 9 && id === '06') return {id:9,ad:'E Çekmecesi'};
    return tumAdimlar.find(a => a.id === i)!;
  });
}
const renkler = ['#f7c964', '#f4ab97', '#a9d8c4', '#a5d2e7', '#c8bbe1'];
type Ilerleme = { yol?: Record<string,number>; oluk?: number; kopuk?: KopukIzi; merdiven?: ReturnType<typeof aIziOku>; tekme?: TekmeAdayi[]; nokta?: Aday[]; pervane?: Yolcu[]; cekmece?: Cekmece[]; kaydirak?: Binen[]; akisSurumu: number; biten: string[]; son: string; adimlar: Record<string,number>; renkler: Record<string,Kalemler>; bekleyen: string[]; bulduklarim: Record<string,Bulduklarim>; yenilenecek: Record<string,Bulduklarim>; aramalar: Record<string,BulmaIzi> };
const gecerli = (id: string) => dersler.some(h => h.id === id);
const adimMi = (i: unknown): i is number => tumAdimlar.some(a => a.id === i);
function kaydiOku(): Ilerleme {
  const kayit: Ilerleme = { akisSurumu:2, biten:[], son:'01', adimlar:{}, renkler:{}, bekleyen:[], bulduklarim:{}, yenilenecek:{}, aramalar:{} };
  try {
    const eski = JSON.parse(dersKaydiniOku(depo) || 'null');
    if (!eski) return kayit;
    if (Array.isArray(eski.biten)) kayit.biten = [...new Set<string>(eski.biten.filter(gecerli))];
    if (gecerli(eski.son)) kayit.son = eski.son;
    if (Array.isArray(eski.bekleyen)) kayit.bekleyen = kayit.biten.filter(id => eski.bekleyen.includes(id));
    // Resimde Bul'un kartını harf finalinden çıkıp dönünce de koru.
    const noktada = eski.adimlar?.['12'] === 9 || (kayit.son === '12' && eski.adim === 9);
    if (noktada) kayit.nokta = iIziOku(eski.nokta);
    const tekmede = eski.adimlar?.['15'] === 9 || (kayit.son === '15' && eski.adim === 9);
    if (tekmede) kayit.tekme = lIziOku(eski.tekme);
    const pervanede = eski.adimlar?.['24'] === 9 || (kayit.son === '24' && eski.adim === 9);
    if (pervanede) kayit.pervane = tIziOku(eski.pervane);
    const cekmecede = eski.adimlar?.['06'] === 9 || (kayit.son === '06' && eski.adim === 9);
    if (cekmecede) kayit.cekmece = eIziOku(eski.cekmece);
    const kaydirakta = eski.adimlar?.['17'] === 9 || (kayit.son === '17' && eski.adim === 9);
    if (kaydirakta) kayit.kaydirak = nIziOku(eski.kaydirak);
    // A'nın eski geçit finali kaldırıldı (27 Aralık 2026, Barış); orada yarım kalan ders Resimde Bul'dan sürer.
    const gecitte = eski.adimlar?.['01'] === 9 || (kayit.son === '01' && eski.adim === 9);
    if (gecitte) kayit.merdiven = aIziOku(eski.merdiven);
    const kopukte = eski.adimlar?.['18'] === 9 || (kayit.son === '18' && eski.adim === 9);
    if (kopukte) kayit.kopuk = oIziOku(eski.kopuk);
    const olukta = eski.adimlar?.['16'] === 9 || (kayit.son === '16' && eski.adim === 9);
    if (olukta) kayit.oluk = mIziOku(eski.oluk);
    const kartlar = new Set(kayit.biten);
    for (const id of Object.keys(yollar)) {
      if (eski.adimlar?.[id] !== 9) continue;
      kartlar.add(id);
      const iz = eski.yol?.[id];
      if (iz === 1 || iz === 2) (kayit.yol ??= {})[id] = iz;
      const yeni = eski.yenilenecek?.[id];
      if (bulduklarimMi(yeni)) kayit.yenilenecek[id] = yeni;
    }
    if (olukta) kartlar.add('16');
    if (kopukte) kartlar.add('18');
    if (noktada) kartlar.add('12');
    if (tekmede) kartlar.add('15');
    if (pervanede) kartlar.add('24');
    if (gecitte) kartlar.add('01');
    if (kaydirakta) kartlar.add('17');
    if (cekmecede) kartlar.add('06');
    for (const id of kartlar) {
      const k = eski.bulduklarim?.[id];
      if (bulduklarimMi(k)) kayit.bulduklarim[id] = k;
      const yeni = eski.yenilenecek?.[id];
      if ((kayit.bekleyen.includes(id) || (id === '16' && olukta) || (id === '18' && kopukte) || (id === '15' && tekmede) || (id === '12' && noktada) || (id === '01' && gecitte) || (id === '17' && kaydirakta) || (id === '06' && cekmecede) || (id === '24' && pervanede)) && bulduklarimMi(yeni)) kayit.yenilenecek[id] = yeni;
    }
    const basamaklar = { [kayit.son]: eski.adim, ...eski.adimlar };
    for (const [id, i] of Object.entries(basamaklar)) {
      if (!gecerli(id)) continue;
      // Önceki tam derste Obur’a gelmiş çocuk mıknatısları henüz oynamamıştı.
      const iz = eski.aramalar?.[id];
      if (i === 8 && bulduklarimMi(iz) && iz.tur !== 'obur' && 'tamam' in iz && typeof iz.tamam === 'boolean') {
        kayit.aramalar[id] = { tur: iz.tur, ilk: iz.ilk, ...(iz.son === undefined ? {} : { son: iz.son }), ...(iz.tur === 3 && iz.uc !== undefined ? { uc: iz.uc } : {}), tamam: iz.tamam } as BulmaIzi;
      }
      if (adimMi(i)) kayit.adimlar[id] = tamDers && eski.akisSurumu !== 2 && i === 3 ? 4 : i === 9 && id === '01' && !kayit.merdiven ? 8 : i;
    }
    // Eski sürüm bu işareti ancak mıknatısları tamamlayınca yazıyordu.
    let aktarildi = false;
    for (const [id, yarim] of Object.entries(eski.yarimAlistirma || {})) {
      if (!gecerli(id) || yarim !== true || kayit.adimlar[id] !== 4) continue;
      if (!kayit.biten.includes(id)) kayit.biten.push(id);
      if (!kayit.bekleyen.includes(id)) kayit.bekleyen.push(id);
      delete kayit.adimlar[id];
      aktarildi = true;
    }
    for (const [id, c] of Object.entries(eski.renkler || {})) {
      if (!gecerli(id) || !c || typeof c !== 'object') continue;
      kayit.renkler[id] = {buyuk:kalemNo('buyuk' in c && c.buyuk), kucuk:kalemNo('kucuk' in c && c.kucuk)};
    }
    if (aktarildi) dersKaydiniYaz(depo, JSON.stringify(kayit));
    // Kartı albüme yapıştırılmayı bekleyen harfler (30 Aralık'tan önceki kayıt): harf zaten bitmiş, bekleme kalkar.
    for (const id of kayit.bekleyen) yenileneniYerlestir(kayit, id);
    kayit.bekleyen = [];
  } catch { /* Depolama kapalıysa ders bu oturumda çalışır. */ }
  return kayit;
}
/** Yeni turda bulunanlar ders bitince eskisinin yerine geçer. */
function yenileneniYerlestir(kayit: Ilerleme, id: string) {
  if (!kayit.yenilenecek[id]) return;
  kayit.bulduklarim[id] = kayit.yenilenecek[id];
  delete kayit.yenilenecek[id];
}
const kayit = kaydiOku();
function sakla() { dersKaydiniYaz(depo, JSON.stringify(kayit)); }
let ders = dersler[0], adim = 0, birak: (() => void) | undefined;
/** Ceren'in tekrarı turu açık mı (tekrar-kurali.ts); turu bitirip haritaya dönen harf (taşına damga basılır). */
let tekrarDersi = false, tekrarBiten: string | undefined;
let ekran: 'raf' | 'ders' | 'son' | 'album' | 'hece' | 'trambolin' | 'pano' | 'kopru' | 'posta' | 'sal' | 'kurabiye' | 'sozluk' | 'evler' | 'cumle' | 'oda' | 'surpriz' | 'surpriz-raf' = 'raf';
function temizle() { birak?.(); birak = undefined; cerenSustur(); }
function isaretle() {
  alan.dataset.yas=yasGrubu;
  alan.dataset.ekran = ekran;
  alan.dataset.adim = String(adim);
  alan.dataset.harf = ders.upper;
}
function odak() {
  alan.querySelector<HTMLElement>('.at-ust-baslik')?.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
const dosyada = location.protocol === 'file:';
/** Rafın geri düğmesi, çocuğun geldiği menü bölümünün adını taşır (uygulama/src/yatay-menu.ts → minkino-menu-bolum). */
function menuBolumuAdi() {
  try { return sessionStorage.getItem('minkino-menu-bolum') === 'ders' ? 'Dersler' : 'Etkinlikler'; } catch { return 'Etkinlikler'; }
}
function ust(baslik: string, durum: string) {
  const geri = ekran === 'raf'
    ? dosyada ? '' : '<a class="at-geri" href="' + sayfaAdresi('../') + '">' + IKON.ev + '<span>' + menuBolumuAdi() + '</span></a>'
    : '<button type="button" class="at-geri" aria-label="Harflere dön">' + IKON.geri + '<span>Harfler</span></button>';
  return '<header class="at-ust"><div class="at-yon">' + geri + '</div><strong class="at-ust-baslik" tabindex="-1">' + baslik +
    '</strong><div class="at-ilerleme">' + durum + '</div></header>';
}
const rafSayaci = () => '<span aria-label="' + kayit.biten.length + ' harf tamamlandı">' + kayit.biten.length + ' / 29</span>';
let rafKarsilandi = false;
function rafGoster() {
  const onceki = ekran;
  temizle(); ekran = 'raf'; isaretle();
  let onerilen = dersler.find(h => h.id === kayit.son)!;
  if (kayit.biten.includes(onerilen.id) && !kayit.bekleyen.includes(onerilen.id) && kayit.adimlar[onerilen.id] === undefined) {
    // Öğrenme sırasıyla (harf-sirasi.ts): bekleyen kart, yarım ders, sonra bitmemiş ilk harf.
    const sirali = HARF_SIRASI.map(id => dersler.find(d => d.id === id)!);
    const siradaki = siradakiHarf(kayit.biten);
    onerilen = sirali.find(h=>kayit.bekleyen.includes(h.id)) ?? sirali.find(h=>kayit.adimlar[h.id]!==undefined) ?? sirali.find(h=>h.id===siradaki) ?? sirali[0];
  }
  // Türkçe 1.2: okuma haritası (Barış'ın seçimi, 25 Kasım) çizimleri gelince rafın yerini alır (harita.ts).
  if (haritaAcik()) { haritaGoster(onceki); return; }
  const suruyor = kayit.adimlar[onerilen.id] !== undefined;
  const bitmisRaf=kayit.biten.length===dersler.length;
  alan.innerHTML = ust('Türkçe', rafSayaci()) +
    '<section class="at-raf"><div class="at-karsila"><div class="at-portre">' + cerenYuzu() + '</div>' +
    '<div class="at-karsila-metin"><h1>'+(bitmisRaf?'29 harfi tamamladın!':'Bir harf seç!')+'</h1><p>'+
    (suruyor?onerilen.upper+' dersinde '+(onerilen.id==='16' && kayit.adimlar['16']===9?'Ördeğin Havuzu':onerilen.id==='18' && kayit.adimlar['18']===9?'O Köpük Bıyığı':onerilen.id==='01' && kayit.merdiven?'A Merdiveni':tumAdimlar.find(a=>a.id===kayit.adimlar[onerilen.id])!.ad.toLocaleLowerCase('tr'))+' bölümündesin.':bitmisRaf?'Bugün hangi harfi tekrarlayalım?':'Bugün hangi sesi öğrenelim?')+'</p>' +
    '<button type="button" class="at-basla"><span>' + (suruyor ? onerilen.upper + ' dersine devam et' : bitmisRaf ? onerilen.upper+' ile tekrar et' : onerilen.upper + ' ile başla') +
    '</span>' + IKON.oyna + '</button></div><button class="at-ses at-tanitim" type="button" aria-label="Ceren Öğretmen’i dinle">' + IKON.hoparlor +
    '</button></div><div class="at-album-sira"><h2>Harfler</h2></div><div class="at-harfler at-gruplu" role="group" aria-label="Harfler, öğrenme sırasıyla beş ses grubu">' +
    // Ses grupları (harf-sirasi.ts): her grup kendi renginde bir pano.
    SES_GRUPLARI.map((grup, g) => '<div class="at-grup" role="group" style="--grup:' + renkler[g] + '" aria-label="' + (g + 1) + '. grup: ' +
      grup.map(id => dersler.find(d => d.id === id)!.upper).join(', ') + '">' + grup.map(id => {
      const h = dersler.find(d => d.id === id)!;
      const bitmis = kayit.biten.includes(h.id);
      const yarim = kayit.adimlar[h.id] !== undefined;
      return '<button type="button" class="at-harf" data-id="' + h.id + '" style="--renk:' + renkler[g] +
        '" aria-label="' + h.upper + ' harfi' + (bitmis ? ', tamamlandı' : yarim ? ', devam et' : '') +
        '"><b>' + h.upper + '</b><span>' + h.lower + '</span>' + (bitmis ? '<i class="at-biten" aria-hidden="true">' + SUS.onay + '</i>' : yarim ? '<i class="at-yarim" aria-hidden="true"></i>' : '') + '</button>';
    }).join('') + '</div>').join('') + '</div><div class="at-hece-karti"><button type="button" class="at-oyun-karti at-hece-ac">' +
      '<span class="at-hece-ornek" aria-hidden="true"><img src="' + resim('06') + '" alt=""><span><b>el</b><b>ma</b></span></span>' +
      '<span class="at-hece-yazi"><strong>Hece Oyunu</strong><small>'+(kucukGrup?'Dinle, her hecede bir kez zıpla.':'Trambolinde zıpla, heceleri panoya tak.')+'</small></span>' +
      '<span class="at-hece-oyna" aria-hidden="true">' + IKON.oyna + '</span></button>' +
      '<button type="button" class="at-hece-dinle at-ses" aria-label="Ceren’den Hece Oyunu’nu dinle">' + IKON.hoparlor +
      '</button></div>' + heceEvleriKarti() + cumleRafKarti(kayit.biten, yasGrubu, cerenKaydiVar('cumle-kart')) + '</section>';
  alan.querySelector<HTMLButtonElement>('.at-basla')!.onclick = () => dersAc(onerilen.id);
  alan.querySelector<HTMLButtonElement>('.at-tanitim')!.onclick = () => cerenKonus('sinif-giris');
  alan.querySelector<HTMLButtonElement>('.at-hece-ac')!.onclick = heceGoster;
  alan.querySelector<HTMLButtonElement>('.at-hece-dinle')!.onclick = () => cerenKonus('hece-kart-tanitim');
  const evlerKarti = alan.querySelector<HTMLButtonElement>('.at-evler-ac');
  if (evlerKarti) {
    evlerKarti.onclick = heceEvleriGoster;
    alan.querySelector<HTMLButtonElement>('.at-evler-dinle')!.onclick = () => cerenKonus('ev-kart');
  }
  // Ceren'le oku (bağlantı noktası A, cumle-karti.ts / cumle-okuma.ts)
  const cumleKarti = alan.querySelector<HTMLButtonElement>('.at-cumle-ac');
  if (cumleKarti) {
    cumleKarti.onclick = () => cumleGoster();
    const bos = alan.querySelector('.at-cumle-karti')!.getAttribute('data-durum') === 'bos';
    const dinle = alan.querySelector<HTMLButtonElement>('.at-cumle-dinle');
    if (dinle) dinle.onclick = () => cerenKonus(bos && cerenKaydiVar('cumle-kart-bos') ? 'cumle-kart-bos' : 'cumle-kart');
  }
  alan.querySelectorAll<HTMLButtonElement>('.at-harf').forEach(b => b.onclick = () => dersAc(b.dataset.id!));
  // ses grubu sırasındaki ilk 4 harf (A, N, E, T) ücretsiz, diğerleri premium (src/engine/erisim.ts → alfabe/harf-NN): kilit rozeti
  // Bu cihazda başlanmış eski ücretsiz B, C, Ç açık kalır, rozet de görünmez (harf-erisim.ts).
  const kilitYenile = () => alan.querySelectorAll<HTMLButtonElement>('.at-harf').forEach(b => { if (!harfAcikKaldi(b.dataset.id!)) kilitGoster(b, 'alfabe/harf-' + b.dataset.id); });
  // Sıradaki harf parlar; az önce biten harfin rozeti basılır, sıradaki uyanır.
  const yeni = yeniBiten; yeniBiten = undefined;
  kilitYenile();
  const dinlemeyiBirak = erisimDinle(kilitYenile);
  const aniBirak = rafAni(alan, kayit.biten.includes(onerilen.id) ? undefined : onerilen.id, yeni);
  birak = () => { dinlemeyiBirak(); aniBirak(); };
  // Açılışta sessizlik yok (kalite denetimi 22 Kasım, kural 6): sayfa ilk açıldığında Ceren rafı bir cümleyle karşılar
  // ("Hoş geldin! Bugün hangi sesi öğrenelim? Bir harfe dokun."). Dersten rafa dönüşte yinelenmez.
  // Karşılama: Ceren konuşur, bitince el sallar ("el-salla" pozu, Paket Harf-A1; kare yoksa değişmez).
  if (!rafKarsilandi && !yeni) { rafKarsilandi = true; cerenKonus('sinif-yon', () => cerenTepkisi(alan.querySelector<HTMLElement>('.at-raf .alf-ceren') ?? undefined, 'el-salla', 1500)); }
  if(dosyada){
    const sec=document.createElement('select');
    sec.className='at-yas-sec';sec.setAttribute('aria-label','Yaş grubu');
    for(const grup of ['2-3','4','5+']){
      const option=new Option((grup==='2-3'?'2–3':grup)+' yaş',grup);
      option.selected=grup===yasGrubu;sec.add(option);
    }
    sec.onchange=()=>{
      const yeni=new URL(location.href);
      try{
        localStorage.setItem('minkino-atolye-dosya-yasi',sec.value);
        yeni.searchParams.delete('yas');
      }catch{yeni.searchParams.set('yas',sec.value);}
      if(yeni.href===location.href)location.reload();else location.replace(yeni.href);
    };
    alan.querySelector('.at-yon')!.append(sec);
  }
  if (onceki === 'raf') odak();
  else {
    const secici = onceki === 'evler' ? '.at-evler-ac' : onceki === 'cumle' ? '.at-cumle-ac' : ['hece','pano','trambolin','kopru','posta','sal'].includes(onceki) ? '.at-hece-ac' : '[data-id="' + ders.id + '"]';
    const donus = alan.querySelector<HTMLButtonElement>(secici);
    donus?.focus({preventScroll:true});
    donus?.scrollIntoView({block:'nearest'});
  }
}
/**
 * Okuma haritası (Türkçe 1.2): 29 taş ses grubu sırasıyla yolda, sonunda kitap kalesi (Ceren'le oku), köşede Hece Oyunu,
 * Hece Evleri, Ceren'in Sınıfı (koleksiyon odası) ve Mino'nun Harf Kurabiyesi (30 Aralık'ta albümün yerini aldı). Rafın yaptığı her şeyi yapar: karşılama, kilit, biten rozeti.
 */
function haritaGoster(onceki: typeof ekran) {
  alan.innerHTML = ust('Türkçe', rafSayaci()) + '<section class="at-harita"></section>';
  const kok = alan.querySelector<HTMLElement>('.at-harita')!;
  const yeni = yeniBiten; yeniBiten = undefined;
  const tekrarDonus = tekrarBiten; tekrarBiten = undefined;
  const tekrar = tekrarDonus ? undefined : tekrarHarfi({ biten: kayit.biten, bekleyen: kayit.bekleyen, yanlis: gunlukOku().yanlis, kayit: tekrarOku(), bugun: gunKodu() });
  const cumle = cumleGirisi(kayit.biten, yasGrubu);
  // Günlük sürpriz: bugünün sözcüğü oynanmadıysa Ceren'in başının üstünde küçük tahta.
  const surpriz = surprizAcik() ? bugununSurprizi() : undefined;
  const surprizVar = !!surpriz && surprizBekliyor(surprizOku(), gunKodu());
  const bolge = tamamlananBolge(yeni, kayit.biten);
  const oykuUcar = bolge >= 0 && !!cumle && yeniOykuAcildi(kayit.biten.filter((id) => id !== yeni), kayit.biten, yasGrubu);
  // Sağdaki dört canlı düğme, yukarıdan aşağı.
  const girisler: HaritaGirisi[] = [
    { ad: cevir('Hece Oyunu', 'Syllable Game'), sinif: 'at-hece-ac', cizim: 'hece', ac: heceGoster },
    ...(heceEvleriGorunur ? [{ ad: cevir('Hece Evleri', 'Syllable Houses'), sinif: 'at-evler-ac', cizim: 'evler' as const, ac: heceEvleriGoster }] : []),
    ...(odaAcik() ? [{ ad: cevir('Ceren’in Sınıfı', 'Ceren’s Classroom'), sinif: 'at-oda-ac', cizim: 'sinif' as const, ac: odaGoster }] : []),
    ...(harfFiriniHazir() ? [{ ad: cevir('Harf Kurabiyesi', 'Letter Cookies'), sinif: 'at-kurabiye-ac', cizim: 'kurabiye' as const, ac: kurabiyeGoster }] : []),
  ];
  // Harf bitince Ceren sıradaki açık harfi söyler ("Sıradaki harf: e, elma gibi. Hadi geçelim!"); taşı zaten parlıyor.
  const siradakiniCagir = () => {
    const id = kok.querySelector<HTMLElement>('.hr-tas[data-durum="siradaki"]')?.dataset.id;
    if (id && ekran === 'raf') cerenKonus('sira-' + id, () => cerenTepkisi(cerenim(), 'isaret', 1200));
  };
  const cerenim = () => kok.querySelector<HTMLElement>('.alf-ceren') ?? undefined;
  const haritaBirak = haritaKur(kok, {
    harfler: dersler, biten: kayit.biten, yarim: Object.keys(kayit.adimlar), acik: harfAcik, dersAc,
    kilitGoster: (b, id) => { if (!harfAcikKaldi(id)) kilitGoster(b, 'alfabe/harf-' + id); },
    girisler, tekrar: tekrar ? { id: tekrar, ac: tekrarAc } : undefined, surpriz: surprizVar ? { ac: () => surprizGoster(surpriz!) } : undefined, kale: cumle ? { ac: () => cumleGoster(ilkOkunmamisOyku(kayit.biten, yasGrubu)), etiket: cumle.etiket, bos: cumle.bos, yeniOyku: !oykuUcar && okunmamisOykuVar(kayit.biten, yasGrubu) } : { ac: odaAcik() ? odaGoster : kurabiyeGoster, etiket: odaAcik() ? 'Kitap kalesi: Ceren’in Sınıfı' : 'Kitap kalesi: Harf Kurabiyesi', bos: false }, yeni: yeni ?? tekrarDonus,
    // Bölge sonu: Ceren kutlar; yeni öykü açıldıysa kitap kaleye uçarken onu da söyler.
    bolgeSonu: bolge < 0 ? undefined : { grup: bolge, oykuUcar, ceren: (g) => {
      cerenTepkisi(kok.querySelector<HTMLElement>('.alf-ceren') ?? undefined, 'alkis', 1600);
      cerenKonus('bolge-' + g, () => { if (oykuUcar) cerenKonus('bolge-oyku'); else siradakiniCagir(); });
    } },
  });
  // 5 sn dokunmayan çocuğa el, bugünün harfini gösterir (bütün uygulamayla aynı el).
  const haritaBos = bosBekleyici(() => {}, undefined, () => {
    const tas = kok.querySelector<HTMLElement>('.hr-tas[data-tekrar]') ?? kok.querySelector<HTMLElement>('.hr-tas[data-durum="siradaki"]') ?? kok.querySelector<HTMLElement>('.hr-kale');
    const k = tas?.getBoundingClientRect();
    if (tas && k && k.top >= 0 && k.bottom <= innerHeight) return tas;
  });
  haritaBos.kur();
  birak = () => { haritaBos.kapat(); haritaBirak(); };
  alan.querySelector<HTMLButtonElement>('.at-geri')?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  if (tekrarDonus) { cerenTepkisi(cerenim(), 'alkis', 1600); cerenKonus('tekrar-bitti'); }
  // Günde bir kez: Ceren tekrar edilecek harfe çağırır (karşılamanın yerine).
  else if (tekrar && !yeni && davetEdilsinMi()) { rafKarsilandi = true; cerenKonus('tekrar-davet', () => cerenTepkisi(cerenim(), 'isaret', 1500)); }
  // Günde bir kez: Ceren tahtadaki sürprize çağırır (tekrar daveti yoksa).
  else if (surprizVar && !yeni && surprizDavetEdilsinMi(gunKodu())) { rafKarsilandi = true; cerenKonus('surpriz-davet', () => cerenTepkisi(cerenim(), 'isaret', 1500)); }
  else if (!rafKarsilandi && !yeni) {
    rafKarsilandi = true;
    // Ertesi gün dönen çocuk (yönetici, 26 Kasım: 2. ve 3. gün aynı sözle açılıyordu): Ceren günün sözüyle karşılar (4 çeşit; 0 numaralı kayıt albümden söz ettiği için çalınmaz, oynanan
    // gün sayısına göre sırayla), ardından bugünün harfini söyler ("Sıradaki harf: e, el arabası gibi").
    const g = gunlukOku().gunler, bugun = gunKodu(), oncekiGunler = Object.keys(g).filter((k) => k < bugun).length;
    const siradaki = HARF_SIRASI.find((id) => !kayit.biten.includes(id));
    if (oncekiGunler && kayit.biten.length && !g[bugun]) cerenKonus('gun-donus-' + (1 + (oncekiGunler - 1) % 4), () => {
      cerenTepkisi(cerenim(), 'el-salla', 1500);
      if (siradaki && ekran === 'raf') cerenKonus('sira-' + siradaki);
    });
    else cerenKonus('sinif-yon', () => cerenTepkisi(cerenim(), 'el-salla', 1500));
  }
  // Harf bitip haritaya dönülünce taşın parlaması sessiz kalmasın (bölge sonunda Ceren zaten kutlar).
  else if (yeni && !tekrarDonus && bolge < 0) cerenKonus('harita-tas-' + kayit.biten.length % 3, () => { cerenTepkisi(cerenim(), 'alkis', 1200); siradakiniCagir(); });
  if (onceki !== 'raf') {
    const secici = onceki === 'evler' ? '.at-evler-ac' : onceki === 'cumle' ? '.hr-kale' : onceki === 'kurabiye' ? '.at-kurabiye-ac' : onceki === 'oda' ? '.at-oda-ac' : ['hece','pano','trambolin','kopru','posta','sal'].includes(onceki) ? '.at-hece-ac' : '.hr-tas[data-durum="siradaki"]';
    alan.querySelector<HTMLButtonElement>(secici)?.focus({ preventScroll: true });
  }
}
/** Bugünün sözcüğü (gunun-sozcugu.ts): bitirilen harflerden, resmi olan havuz sözcüğü; ilk görüldüğü an kaydedilir. */
function bugununSurprizi(): HavuzSozcugu | undefined {
  const bugun = gunKodu();
  const s = gununSozcugu({ sozcukler: havuzSozcukleri(yasGrubu), bitenHarfler: bitenBuyukHarfler(), kayit: surprizOku(), bugun });
  if (s) gununSozcuguYaz(s.id, bugun);
  return s;
}
const bitenBuyukHarfler = () => kayit.biten.map(id => dersler.find(d => d.id === id)!.upper);
/** Günlük sürprizin oyunu: harfleri toplayıp sözcüğü kur, resim açılsın, kutudan sürpriz rafına eşya. */
let sonSurprizEsyasi: string | undefined;
function surprizGoster(s: HavuzSozcugu) {
  temizle(); ekran = 'surpriz'; isaretle();
  alan.innerHTML = ust('Günün sözcüğü', rafSayaci()) + '<section class="at-surpriz"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  const bugun = gunKodu();
  birak = gununSozcuguKur(alan.querySelector<HTMLElement>('.at-surpriz')!, {
    sozcuk: { ad: s.ad, gorsel: s.gorsel, ses: s.ses, heceler: s.heceler, heceSesleri: s.heceSesleri },
    yas: yasGrubu, bitenHarfler: bitenBuyukHarfler(), konus: cerenKonus, sesVar: cerenKaydiVar,
    bitti: () => {
      const id = surprizBittiYaz(bugun, SURPRIZ_SIRASI);
      // Raf doluysa yeni eşya yok: raftakilerden biri (her gün sıradaki) kutudan çıkıp yerine döner.
      const e = SURPRIZ_ESYALARI.find(x => x.id === (id ?? doluRafEsyasi(bugun, SURPRIZ_SIRASI)))!;
      sonSurprizEsyasi = e.id;
      return { ad: e.ad, resim: surprizCizimi(e.id), dolu: !id };
    },
    rafAc: yer => surprizRafGoster('surpriz', yer), haritaya: rafGoster,
  });
  odak();
}
/** Sürpriz rafı: günün sözcüğünden ya da Ceren'in sınıfındaki yeşil yıldızlı kutudan açılır. */
function surprizRafGoster(nereden: 'surpriz' | 'oda', yer?: Kutu) {
  temizle(); ekran = 'surpriz-raf'; isaretle();
  alan.innerHTML = ust('Sürpriz rafım', rafSayaci()) + '<section class="at-surpriz-raf"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = nereden === 'oda' ? odaGoster : rafGoster;
  const yeni = sonSurprizEsyasi; sonSurprizEsyasi = undefined;
  birak = surprizRafKur(alan.querySelector<HTMLElement>('.at-surpriz-raf')!, { esyalar: surprizOku().esyalar, yeni: yeni ? { id: yeni, yer } : undefined, oku: cerenKonus });
  odak();
}
/** Eski ücretsiz harf (B, C, Ç) bu cihazda başlanmışsa kilit sorulmaz (harf-erisim.ts; erisim.ts değişmez). */
const harfAcikKaldi = (id: string) => eskiUcretsizAcik(id, kayit.biten, kayit.adimlar);
/** Yalnız sorar, pencere açmaz (haritadaki taşların görünüşü). Çocuk dokununca harfeErisim Premium sayfasını açar. */
const harfAcik = (id: string) => harfAcikKaldi(id) || !kilitli('alfabe/harf-' + id);
const harfeErisim = (id: string) => harfAcikKaldi(id) || erisimVarMi('alfabe/harf-' + id, document.body);
function dersAc(id: string) {
  if (!harfeErisim(id)) return;
  yeniBiten = undefined; tekrarDersi = false;
  ders = dersler.find(h => h.id === id)!;
  kayit.son = id;
  // kayıtlı adım bu harfin dersinde yoksa (ders kısaldı, 18 Kasım) dersin başından açılır
  const adimlar = dersAdimlari(id);
  const kayitli = kayit.adimlar[id];
  adim = kayitli !== undefined && adimlar.some(a => a.id === kayitli) ? kayitli : adimlar[0].id;
  // Resimde Bul sahnesi kendi parçasıdır (resimde-bul-sahne.ts): bu dersin akışında varsa şimdiden indir,
  // çocuk o adıma geldiğinde resim beklemeden çizilsin.
  if (adimlar.some(a => a.id === 8)) resimdeBulOnYukle(id);
  // Yeni tur (TURKCE-PLAN.md D, "yeni köprü, yeni mektup" kalıbı): biten harfe baştan dönülünce Ceren yeni turu açar.
  if (kayit.biten.includes(id) && kayitli === undefined) { yeniTurGiris(); return; }
  dersGoster();
}
/**
 * Yeni tur girişi: biten harfe dönen çocuğu Ceren başka bir cümleyle karşılar (dört cümle sırayla döner), bu turda gelecek
 * yeni sözcüklerin resimleri kartlarda belirir. "Başla" ya da Ceren'in sözü bitince ders başlar.
 */
function yeniTurGiris() {
  temizle(); ekran = 'ders'; isaretle();
  alan.dataset.yeniTur = 'giris';
  const yeniSozcukler = adim === 5 && yeniIcerikSirasi('kesfet', ders.id) ? dersKutuTurlari(ders).map(t => t.hedef) : [];
  const sira = (turSayisi('kesfet', ders.id) + turSayisi('bul', ders.id) + siraNo(ders.id)) % 4;
  alan.innerHTML = ust(ders.upper + ' ' + ders.lower, '') +
    '<section class="yt-giris" aria-label="Yeni tur"><div class="yt-ceren kursulu">' + cerenYuzu() + '</div>' +
    '<div class="yt-pano"><p class="yt-rozet">Yeni tur</p><div class="yt-harf" aria-hidden="true">' + ders.upper + '<span>' + ders.lower + '</span></div>' +
    (yeniSozcukler.length ? '<ul class="yt-sozcukler" aria-label="Bu turun sözcükleri">' + yeniSozcukler.map((k, i) =>
      '<li style="--i:' + i + '"><img src="' + k.gorsel + '" alt="" draggable="false"><b>' + k.ad + '</b></li>').join('') + '</ul>' : '') +
    '<button type="button" class="yt-basla"><span>Başla</span>' + IKON.oyna + '</button></div></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  // Pano, üstündeki resimler çözülünce iner (en geç 0,9 sn); çocuk boş kart görmez.
  const giris = alan.querySelector<HTMLElement>('.yt-giris')!;
  giris.classList.add('yt-bekliyor');
  const panoyuIndir = () => giris.classList.remove('yt-bekliyor');
  window.setTimeout(panoyuIndir, 900);
  void Promise.allSettled([...giris.querySelectorAll('img')].map(r => r.decode())).then(panoyuIndir);
  let gitti = false, zaman = 0;
  const basla = () => { if (gitti) return; gitti = true; clearTimeout(zaman); delete alan.dataset.yeniTur; dersGoster(); };
  alan.querySelector<HTMLButtonElement>('.yt-basla')!.onclick = basla;
  birak = () => { gitti = true; clearTimeout(zaman); delete alan.dataset.yeniTur; };
  cerenTepkisi(alan.querySelector<HTMLElement>('.yt-ceren .alf-ceren') ?? undefined, 'el-salla', 1400);
  cerenKonus('tur2-giris-' + sira, () => { zaman = window.setTimeout(basla, 700); });
  alan.querySelector<HTMLButtonElement>('.yt-basla')!.focus({ preventScroll: true });
}
/** Ceren'in tekrarı: biten harfin kısa turu; ders kaydına (adımlar, albüm) dokunmaz. */
function tekrarAc(id: string) {
  if (!harfeErisim(id)) return;
  yeniBiten = undefined; tekrarDersi = true;
  ders = dersler.find(h => h.id === id)!;
  // Test kipinde ?tekrarAdim=8 turu son adımdan açar (bitişi sınamak için).
  const zorla = TEST_MODU ? Number(new URLSearchParams(location.search).get('tekrarAdim')) : NaN;
  adim = dersAdimlari(id).some(a => a.id === zorla) ? zorla : dersAdimlari(id)[0].id;
  if (dersAdimlari(id).some(a => a.id === 8)) resimdeBulOnYukle(id);
  dersGoster();
}
// Adımdan adıma geçiş bir "ilerledin" anıdır (madde 0, 23 Kasım): yeni dolan nokta yıldızla parlar, kısa zil, yeni sahne
// yana kayarak gelir. İlk açılışta ve rafa dönüşte olmaz.
let adimGecisi = false;
function ilerle() {
  gunlukAdim();
  // Yeni tur sayacı (ikinci-tur.ts): Keşfet ve Mıknatıslar bitince bir sonraki açılışta öbür içerik gelir (tekrar turu saymaz).
  if (!tekrarDersi && adim === 5) turBitti('kesfet', ders.id);
  if (!tekrarDersi && adim === 4) turBitti('miknatis', ders.id);
  if (!tekrarDersi && adim === 0) turBitti('soyle', ders.id);
  adimGecisi = true;
  const adimlar = dersAdimlari(ders.id);
  const sonraki = adimlar[adimlar.findIndex(a => a.id === adim) + 1];
  if (sonraki) { adim = sonraki.id; dersGoster(); }
  else dersiBitir();
}
function dersiBitir() {
  if (tekrarDersi) {
    // Tekrar bitti: o anki yanlış sayısı taban olur (harf ancak yeniden zorlanırsa döner); haritada taşına damga basılır.
    tekrarBittiYaz(ders.id, gunlukOku().yanlis[ders.id] ?? 0);
    tekrarDersi = false; tekrarBiten = ders.id;
    rafGoster(); return;
  }
  const ilkKez = !kayit.biten.includes(ders.id);
  if (ilkKez) { kayit.biten.push(ders.id); harfBittiYaz(ders.id); }
  yenileneniYerlestir(kayit, ders.id);
  delete kayit.adimlar[ders.id];
  sakla(); yeniBiten = ders.id; dersSonuGoster(ilkKez);
}
function dersGoster() {
  temizle(); ekran = 'ders'; isaretle();
  if (adim === 9 && ders.id === '01') kayit.merdiven ??= 'giris';
  if (!tekrarDersi) { kayit.adimlar[ders.id] = adim; sakla(); }
  const adimlar = dersAdimlari(ders.id);
  const sira = adimlar.findIndex(a => a.id === adim);
  const gosterge = '<span class="at-adim" aria-label="' + (sira+1) + '. adım, ' + adimlar[sira].ad + '">' +
    adimlar.map((_,i) => '<i class="' + (i < sira ? 'at-dolu' : i === sira ? 'at-dolu at-simdi' : '') + '"></i>').join('') + '</span>';
  const yazma = adim === 1 || adim === 2;
  // Adımların "devam" düğmesi sonraki adımın adını taşır; son adımda haritaya döner (akış değişse de doğru kalır).
  const sonAdim = !adimlar[sira + 1];
  const sonrakiYazi = sonAdim ? 'Haritaya dön' : adimlar[sira + 1].ad + ' bölümüne geç';
  alan.innerHTML = ust(ders.upper + ' ' + ders.lower, gosterge) +
    '<section class="at-sahne at-sahne-' + (adim === 5 ? 'kesif' : adim) + '">' +
    '<div class="at-oyun"></div></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  const oyun = alan.querySelector<HTMLElement>('.at-oyun')!;
  function bulmayiBitir(bulunan: Bulduklarim) {
    if (!tekrarDersi) {
      // Yeni turda eski buluntular, ders bitene kadar kayıtta kalır.
      if (kayit.biten.includes(ders.id)) kayit.yenilenecek[ders.id] = bulunan;
      else kayit.bulduklarim[ders.id] = bulunan;
      delete kayit.aramalar[ders.id];
    }
    ilerle();
  }
  if (adim === 7) birak = hayvanOyunuKur(oyun, cerenKonus, {harf:ders.upper, ilerle, sonraki:sonrakiYazi});
  // Paket Harf-H15: çizimler gelince Keşfet → Ses Balonları (ses-balonlari.ts); gelmeden eski Keşfet.
  else if (adim === 5) birak = (sesBalonuAcik() ? sesBalonlariKur : harfiKesfetKur)(oyun, ders, cerenKonus, ilerle);
  else if (adim === 0) birak = sesDersiKur(oyun, ders, cerenKonus, ilerle);
  // 2–3 yaş: harf ikinci kez açılınca (Astra'nın resmi geldiyse) harfin yerine o harfle başlayan resim boyanır; sırayla döner.
  else if (adim === 6) birak = yeniIcerikSirasi('boya', ders.id) && boyamaResmiHazir(ders.id)
    ? boyamaResmiKur(oyun, ders, cerenKonus, ilerle)
    : harfBoyamaKur(oyun, ders, cerenKonus, () => { turBitti('boya', ders.id); ilerle(); }, kayit.renkler[ders.id]?.buyuk);
  else if (yazma) {
    const renk = kayit.renkler[ders.id] ??= {buyuk:0,kucuk:0};
    const boy = adim === 2 ? 'kucuk' : 'buyuk';
    // Küçük harf: Mıknatıslar'da kurulan sözcüğün boşluğuna yazılır (büyük harf adımının tekrarı olmasın).
    const ikinci = adim === 2 && yeniIcerikSirasi('miknatis', ders.id, 'tamamlanan') ? MIKNATIS_IKINCI[ders.id] : undefined;
    const sozcuk = ikinci ?? ders.word;
    const bosluk = adim === 2 ? { sozcuk, ses: 'mik-birlesti-' + (ikinci ? '2-' : '') + ders.id, resim: kelimeResmi(sozcuk) } : undefined;
    birak = kurulYazma(oyun, ders, adim === 2, cerenKonus, ilerle, renk[boy], i=>{renk[boy]=i;sakla();},()=>{
      kayit.adimlar[ders.id]=adimlar[sira+1].id;
      sakla();
    }, bosluk);
  }
  else if (adim === 3) birak = harfKutusuKur(oyun, ders, cerenKonus, bulmayiBitir, sonrakiYazi, sonAdim);
  else if (adim === 9 && yollar[ders.id]) {
    const id = ders.id;
    const izler = kayit.yol ??= {};
    birak = yolKur(oyun, id, izler[id] ?? 0, iz => { izler[id] = iz; sakla(); }, () => {
      delete izler[id];
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '01') {
    birak = aMerdiveniKur(oyun, kayit.merdiven, iz => { kayit.merdiven = iz; sakla(); }, () => {
      delete kayit.merdiven;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '15') {
    birak = lTekmesiKur(oyun, kayit.tekme, iz => { kayit.tekme = iz; sakla(); }, () => {
      delete kayit.tekme;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '12') {
    birak = iNoktasiKur(oyun, kayit.nokta, iz => { kayit.nokta = iz; sakla(); }, () => {
      delete kayit.nokta;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '24') {
    birak = tPervanesiKur(oyun, kayit.pervane, iz => { kayit.pervane = iz; sakla(); }, () => {
      delete kayit.pervane;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '06') {
    birak = eCekmecesiKur(oyun, kayit.cekmece, iz => { kayit.cekmece = iz; sakla(); }, () => {
      delete kayit.cekmece;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '16') {
    birak = mOlukKur(oyun, kayit.oluk, iz => { kayit.oluk = iz; sakla(); }, () => {
      delete kayit.oluk;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '18') {
    birak = oKopukKur(oyun, kayit.kopuk, iz => { kayit.kopuk = iz; sakla(); }, () => {
      delete kayit.kopuk;
      ilerle();
    });
  }
  else if (adim === 9 && ders.id === '17') {
    birak = nKaydiragiKur(oyun, kayit.kaydirak, iz => { kayit.kaydirak = iz; sakla(); }, () => {
      delete kayit.kaydirak;
      ilerle();
    });
  }
  else if (adim === 8) {
    birak = resimdeBulKur(oyun, ders, bulmayiBitir, sonrakiYazi, tekrarDersi ? undefined : {
      iz: kayit.aramalar[ders.id],
      kaydet: iz => { kayit.aramalar[ders.id] = iz; sakla(); },
    });
  }
  else birak = miknatisKur(oyun, ders, cerenKonus, ilerle, sonrakiYazi, !tekrarDersi && yeniIcerikSirasi('miknatis', ders.id) ? MIKNATIS_IKINCI[ders.id] : undefined);
  // Mıknatıslar (iPad): Ceren masasının arkasında sol alt köşede (denetçi 3. tur: ekranda Ceren yok, büyük boş alan). Telefonda gizli.
  if (adim === 4) oyun.insertAdjacentHTML('beforeend', '<div class="mik-ceren kursulu" aria-hidden="true">' + cerenYuzu() + '</div>');
  if (adimGecisi) {
    adimGecisi = false;
    alan.querySelector('.at-sahne')?.classList.add('at-gecis');
    oyunSesi('zil');
    requestAnimationFrame(() => {
      const nokta = alan.querySelector('.at-adim .at-simdi')?.getBoundingClientRect();
      if (nokta?.width) pariltiNokta(nokta.left + nokta.width / 2, nokta.top + nokta.height / 2, 7, 38);
    });
  }
  odak();
}
/** Hece Oyunu = "Dede'nin Karışık Salı" (31 Aralık 2026): eski dört oyunun yerine geçer. */
function heceSaliGoster() {
  temizle(); ekran = 'sal'; isaretle();
  alan.innerHTML = ust('Hece Oyunu', '') + '<section class="at-hece-oyun-alani"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  birak = heceSaliKur(alan.querySelector<HTMLElement>('.at-hece-oyun-alani')!, cerenKonus, { zor: yasGrubu === '5+', biten: kayit.biten });
  odak();
}
function heceGoster() {
  if (heceSaliHazir()) { heceSaliGoster(); return; }
  if(kucukGrup){heceDali('trambolin');return;}
  temizle();ekran='hece';isaretle();
  alan.innerHTML=ust('Hece Oyunu','')+'<section class="hm-menu"><button type="button" data-dal="trambolin" aria-label="Hece Trambolini"><img src="'+resim('hece-trambolin-kart')+'" alt=""></button><button type="button" data-dal="pano" aria-label="Mıknatıslı Hece Bulmacası"><img src="'+resim('hece-pano-kart')+'" alt=""></button>'+
    // Lokum'un Hece Köprüsü: oynanacak en az 3 sözcük varken.
    (kopruAcik()?'<button type="button" data-dal="kopru" aria-label="Lokum’un Hece Köprüsü"><img src="'+kopruKarti()+'" alt=""></button>':'')+
    // Dede'nin Posta Kutusu (5+): çizimler gelince ve yazılacak en az 3 sözcük varken (test kipinde hep).
    (postaAcik()?'<button type="button" data-dal="posta" aria-label="Dede’nin Posta Kutusu"><img src="'+postaKarti()+'" alt=""></button>':'')+'</section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick=rafGoster;
  alan.querySelector<HTMLButtonElement>('[data-dal=trambolin]')!.onclick=()=>heceDali('trambolin');
  alan.querySelector<HTMLButtonElement>('[data-dal=pano]')!.onclick=()=>heceDali('pano');
  const dallar = alan.querySelectorAll<HTMLButtonElement>('[data-dal]:not([data-dal=trambolin])');
  for (const b of dallar) {
    const dal = b.dataset.dal;
    if (dal === 'kopru' || dal === 'posta') b.onclick = () => heceDali(dal);
  }
  const kilitYenile = () => dallar.forEach(b => kilitGoster(b, 'alfabe/hece-' + b.dataset.dal));
  kilitYenile();
  const dinlemeyiBirak = erisimDinle(kilitYenile);
  // 5 sn dokunulmazsa kartlar sırayla hoplar: "birine dokun" demenin sessiz hâli.
  let hopSirasi=0;
  const menuBos=bosBekleyici(()=>{},undefined,()=>{
    const kartlar=[...alan.querySelectorAll<HTMLElement>('.hm-menu>button')],k=kartlar[hopSirasi++%kartlar.length];
    if(k&&!matchMedia('(prefers-reduced-motion: reduce)').matches)k.animate([{translate:'0 0'},{translate:'0 -16px',offset:.3},{translate:'0 0',offset:.5},{translate:'0 -9px',offset:.72},{translate:'0 0'}],{duration:950,easing:'ease-out'});
    return k;
  });
  birak=()=>{dinlemeyiBirak();menuBos.kapat();};menuBos.kur();
  odak();
}
const kopruYasi=()=>(tamDers?'5+':'4') as '4'|'5+';
const kopruAcik=()=>!kucukGrup&&kopruSozcukSayisi(kayit.biten,kopruYasi())>=3;
const postaAcik=()=>tamDers&&postaHazirMi()&&(TEST_MODU||postaSozcukSayisi(kayit.biten)>=3);
function heceDali(dal:'pano'|'trambolin'|'kopru'|'posta'){
  if(!erisimVarMi('alfabe/hece-'+dal,document.body))return;
  temizle();ekran=dal;isaretle();
  alan.innerHTML=ust(dal==='pano'?'Mıknatıslı Hece Bulmacası':dal==='kopru'?'Lokum’un Hece Köprüsü':dal==='posta'?'Dede’nin Posta Kutusu':'Hece Trambolini','')+'<section class="at-hece-oyun-alani"></section>';
  const don=kucukGrup?rafGoster:heceGoster;
  const geri=alan.querySelector<HTMLButtonElement>('.at-geri')!;
  if(!kucukGrup){geri.setAttribute('aria-label','Hece Oyunu’na dön');geri.querySelector('span')!.textContent='Hece Oyunu';}
  geri.onclick=don;
  const hedef=alan.querySelector<HTMLElement>('.at-hece-oyun-alani')!;
  birak=dal==='pano'?hecePanoKur(hedef,cerenKonus):dal==='kopru'?heceKoprusuKur(hedef,cerenKonus,kayit.biten,kopruYasi()):dal==='posta'?postaKutusuKur(hedef,cerenKonus,kayit.biten):heceOyunuKur(hedef,cerenKonus,don);
  odak();
}
/** Ceren'le oku. oyku: haritada kale "yeni öykü" yıldızıyla açılınca o öykü doğrudan başlar (söz verilen öykü). */
function cumleGoster(oyku?: string){
  temizle();ekran='cumle';isaretle();
  alan.innerHTML=ust('Ceren’le oku','')+'<section class="at-sahne at-sahne-cumle"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick=rafGoster;
  birak=cumleOkumaKur(alan.querySelector<HTMLElement>('.at-sahne-cumle')!,{
    oku:cerenKonus,sustur:cerenSustur,cikis:rafGoster,
    geri:alan.querySelector<HTMLButtonElement>('.at-geri')!,
    baslik:alan.querySelector<HTMLElement>('.at-ust-baslik')!,
    ilerleme:alan.querySelector<HTMLElement>('.at-ilerleme')!,
    bitenHarfler:kayit.biten,yas:yasGrubu,oyku,
    dersAc:(buyuk)=>{const h=dersler.find(x=>x.upper===buyuk);if(h)dersAc(h.id);},
  });
  odak();
}
function heceEvleriGoster(){
  temizle();ekran='evler';isaretle();
  if (heceOyuncakHazir()) {
    alan.innerHTML = ust('Hece Evleri', '') + '<section class="at-hece-oyun-alani"></section>';
    alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
    birak = heceOyuncakKur(alan.querySelector<HTMLElement>('.at-hece-oyun-alani')!, cerenKonus, { zor: yasGrubu === '5+', kilitli, kilideBasildi: id => { erisimVarMi(id, document.body); } });
    odak(); return;
  }
  alan.innerHTML=ust('Hece Evleri','')+'<div class="he-alan"></div>';
  birak=heceEvleriKur(alan.querySelector<HTMLElement>('.he-alan')!,{
    oku:cerenKonus,sustur:cerenSustur,cikis:rafGoster,
    geri:alan.querySelector<HTMLButtonElement>('.at-geri')!,
    baslik:alan.querySelector<HTMLElement>('.at-ust-baslik')!,
    ilerleme:alan.querySelector<HTMLElement>('.at-ilerleme')!,
  });
  odak();
}
/** Harf Albümü: 30 Aralık 2026'dan beri hiçbir kapısı yok (Barış). Kod ve kayıt korunuyor. */
function albumGoster(id = '') {
  temizle(); ekran = 'album'; isaretle();
  alan.innerHTML = ust('Türkçe', rafSayaci()) + '<div class="at-album-icerik"></div>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  const gorunen = kayit.biten.filter(d => !kayit.bekleyen.includes(d) || kayit.yenilenecek[d]);
  birak = albumKur(alan.querySelector('.at-album-icerik')!, gorunen, kayit.renkler, id, cerenKonus, cerenSustur, rafGoster, undefined, sozlukGoster, kayit.bulduklarim);
  odak();
}
/** Ceren'in sınıfı (koleksiyon odası, Türkçe 1.2): her biten harfin eşyası; haritadaki girişten açılır, geri haritaya. */
function odaGoster() {
  temizle(); ekran = 'oda'; isaretle();
  alan.innerHTML = ust('Ceren’in Sınıfı', rafSayaci()) + '<section class="at-oda"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  birak = odaKur(alan.querySelector<HTMLElement>('.at-oda')!, { biten: kayit.biten, oku: cerenKonus, sesVar: cerenKaydiVar,
    kitap: okunanOykuSayisi(), anahtar: kazanilanAnahtarSayisi(), surprizRaf: surprizAcik() ? () => surprizRafGoster('oda') : undefined });
  odak();
}
/** Resimli Sözlük: albümdeki kartın "Sözlük" düğmesinden açılır; geri, albümde o harfin sayfasına döner. */
let sozlukHarfi = '';
function sozlukGoster(id: string) {
  temizle(); ekran = 'sozluk'; isaretle(); sozlukHarfi = id;
  alan.innerHTML = ust('Türkçe', rafSayaci()) + '<div class="at-sozluk-icerik"></div>';
  const geri = alan.querySelector<HTMLButtonElement>('.at-geri')!;
  geri.setAttribute('aria-label', 'Albüme dön'); geri.querySelector('span')!.textContent = 'Albüm';
  geri.onclick = () => albumGoster(sozlukHarfi);
  birak = sozlukKur(alan.querySelector<HTMLElement>('.at-sozluk-icerik')!, id, kayit.biten, kayit.renkler, cerenKonus, cerenSustur);
  odak();
}
/** Harf Kurabiyesi ("Ne yazarsan Zıpzıp o olur"): haritadaki düğmeden açılır, çıkışı haritaya döner. */
function kurabiyeGoster() {
  temizle(); ekran = 'kurabiye'; isaretle();
  alan.innerHTML = ust('Harf Kurabiyesi', '') + '<section class="at-hece-oyun-alani"></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  birak = harfFiriniKur(alan.querySelector<HTMLElement>('.at-hece-oyun-alani')!, cerenKonus, yasGrubu === '5+');
  odak();
}
/**
 * Harfin sonu: kısa kutlama (Ceren alkışlar, harfin kartı panoda belirir, sayaç bir artar), sonra kendiliğinden harita ve
 * sıradaki harfin çağrısı. Albüme kart yapıştırma 30 Aralık 2026'da kalktı (Barış). Dokunan çocuk beklemeden geçer.
 */
function dersSonuGoster(ilkKez: boolean) {
  temizle(); ekran = 'son'; isaretle();
  const hepsi = kayit.biten.length === dersler.length;
  alan.innerHTML = ust('Türkçe', rafSayaci()) +
    '<section class="ka-son"><div class="ka-ceren kursulu" aria-hidden="true">' + cerenYuzu() + '</div><h1>' + (ilkKez && hepsi ? '29 harfi de tamamladın!' : ders.upper + ' harfini tamamladın!') + '</h1>' +
    '<div class="yt-pano ds-pano">' + harfYazisi(ders, kayit.renkler[ders.id]) + '<img src="' + resim(ders.id) + '" alt="" draggable="false"><span>' + ders.example + '</span></div></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick = rafGoster;
  const pano = alan.querySelector<HTMLElement>('.ds-pano')!, acildi = performance.now();
  let gitti = false, sozBitti = false, kutlamaDurdur: (() => void) | undefined;
  const zamanlar: number[] = [];
  const haritaya = () => {
    if (gitti) return;
    gitti = true; zamanlar.forEach(clearTimeout);
    if (ilkKez && hepsi && kutlamaHazirMi()) kutlamaDurdur = kutlamaGoster(rafGoster);
    else rafGoster();
  };
  const enAz = TEST_MODU ? 700 : 2600;
  const sozVeSure = () => { if (sozBitti && performance.now() - acildi >= enAz - 20) haritaya(); };
  zamanlar.push(window.setTimeout(sozVeSure, enAz), window.setTimeout(haritaya, 6000));
  alan.querySelector<HTMLElement>('.ka-son')!.onclick = () => { if (performance.now() - acildi > 600) haritaya(); };
  if (ilkKez) sayaciBekletme(alan, kayit.biten.length);
  const aniDurdur = dersSonuAni(alan, pano, kayit.biten.length);
  zamanlar.push(window.setTimeout(() => bitisKutla(pano), 250));
  birak = () => { gitti = true; zamanlar.forEach(clearTimeout); aniDurdur(); kutlamaDurdur?.(); };
  odak();
  oyunSesi('zil');
  cerenKonus(ders.id + '-label', () => { sozBitti = true; sozVeSure(); });
}

geriDinle(() => { if (ekran === 'raf') return false; if(ekran==='evler'){alan.querySelector<HTMLButtonElement>('.at-geri')?.click();return true;} if(ekran==='sozluk'){albumGoster(sozlukHarfi);return true;} if(!kucukGrup&&(ekran==='pano'||ekran==='trambolin'||ekran==='kopru'||ekran==='posta'))heceGoster();else rafGoster(); return true; });
window.addEventListener('pagehide', temizle);
window.addEventListener('pageshow', e => {
  if(!e.persisted)return;
  if(grupDegisti()){location.reload();return;}
  if(ekran==='ders')dersAc(ders.id);
  else if(ekran==='pano'||ekran==='trambolin'||ekran==='kopru'||ekran==='posta')heceDali(ekran);
  else if(ekran==='hece')heceGoster();
  else if(ekran==='kurabiye')kurabiyeGoster();
  else if(ekran==='sal')heceSaliGoster();
  else if(ekran==='sozluk')sozlukGoster(sozlukHarfi);
  else if(ekran==='evler')heceEvleriGoster();
  else if(ekran==='son')rafGoster();
});
// Ortak önizlemede başka bir oyunun dosyaları değiştiğinde Vite sayfanın
// tamamını yenileyebilir. Yalnız bu durumda açık etkinliğe geri dön.
const onizlemeAnahtari='minkino-alfabe-onizleme-ekrani';
function onizlemeyiSurdur(){
  if(!import.meta.hot)return false;
  import.meta.hot.on('vite:beforeFullReload',olay=>{
    if(olay.path?.endsWith('.html')&&olay.path!=='/index.html'&&olay.path!=='/alfabe/index.html')return;
    try{sessionStorage.setItem(onizlemeAnahtari,JSON.stringify({ekran,id:ders.id,zaman:Date.now()}));}catch{}
  });
  try{
    const ham=sessionStorage.getItem(onizlemeAnahtari);
    sessionStorage.removeItem(onizlemeAnahtari);
    if(!ham)return false;
    const eski=JSON.parse(ham);
    if(!Number.isFinite(eski.zaman)||Date.now()-eski.zaman>15000)return false;
    if(eski.ekran==='pano'||eski.ekran==='trambolin'){heceDali(eski.ekran);return true;}
    if(eski.ekran==='hece'){heceGoster();return true;}
    if(eski.ekran==='evler'){heceEvleriGoster();return true;}
    if(eski.ekran==='ders'&&gecerli(eski.id)){
      dersAc(eski.id);return true;
    }
  }catch{}
  return false;
}
/** Tamamlama kutlaması: çocuğun kendi yazdığı 29 harf panoya dizilir (kutlama.ts). Kapanınca sonra() çağrılır. */
function kutlamaGoster(sonra: () => void, tur: 'harfler' | 'anahtarlar' = 'harfler'): () => void {
  let kapat = () => {};
  const parcalar = tur === 'harfler' ? dersler.map(d => harfYazisi(d, kayit.renkler[d.id])) : UNSUZLER.map(u => u.toLocaleUpperCase('tr'));
  kapat = kutlamaKur(alan, { tur, parcalar, oku: cerenKonus,
    donusYazisi: tur === 'harfler' ? 'Haritaya dön' : 'Harflere dön', bitti: () => { kapat(); cerenSustur(); sonra(); } });
  return () => kapat();
}
// Test kipinde kutlama doğrudan açılabilir (?test=1&kutlama=harfler): çizimler gelmeden akış denetlensin.
function kutlamaBaglantisiniAc(){
  const tur=TEST_MODU?new URLSearchParams(location.search).get('kutlama'):null;
  if(tur!=='harfler'&&tur!=='anahtarlar')return false;
  rafGoster();
  birak=kutlamaGoster(rafGoster,tur);
  return true;
}
// Test kipinde harfin sonu doğrudan açılabilir (?test=1&dersSonu=17): on dakikalık dersi oynamadan kutlama ve dönüş sınansın.
function dersSonuBaglantisiniAc(){
  const id=TEST_MODU?new URLSearchParams(location.search).get('dersSonu'):null;
  if(!id||!gecerli(id)||kayit.biten.includes(id))return false;
  rafGoster();
  ders=dersler.find(h=>h.id===id)!;
  dersiBitir();
  return true;
}
function resimBaglantisiniAc(){
  const id=new URLSearchParams(location.search).get('resimde-bul');
  const secilen=dersler.find(h=>h.id===id);
  if(!secilen)return false;
  rafGoster();
  if(!harfeErisim(secilen.id))return true;
  ders=secilen; adim=8; ekran='ders'; isaretle();
  alan.innerHTML=ust(ders.upper+' '+ders.lower,'')+'<section class="at-sahne at-sahne-8"><div class="at-oyun"></div></section>';
  alan.querySelector<HTMLButtonElement>('.at-geri')!.onclick=rafGoster;
  birak=resimdeBulKur(alan.querySelector<HTMLElement>('.at-oyun')!,ders,rafGoster,'Harflere dön');
  odak();
  return true;
}
// Canlı düğmeler (src/ui/canli-dugme.ts): basınca çöker, işaret kendi hareketini yapar; Ceren konuşurken kıpırdamaz.
canliDugmeSus(cerenKonusuyor);
canliDugmeleriBagla();
// Sınıfın kısık oda sesi (saat tıkırtısı, ara sıra uzak kuş): hiçbir an tam sessiz kalmasın (test kipinde çalmaz).
// HTML'deki emniyet süresi modüller inerken başlar. İlk sahne için süreyi
// harita kurulduktan sonra say, perde arkasında yanlışlıkla ders açılmasın.
async function ilkEkraniAc() {
  const perde = document.getElementById('gecis-perde');
  if (perde) perde.style.animation = 'none';
  alan.style.visibility = 'hidden';
  const ilk = [...alan.querySelectorAll('img')].filter(img => {
    const r = img.getBoundingClientRect();
    return r.width && r.height && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
  });
  // Ortak yardımcı CSS fonlarını da bekler. Ekranda kullanılan img öğelerini
  // ayrıca kendi üzerlerinde çöz, gizli ağız ve tepki karelerini bekletme.
  const hazir = Promise.allSettled([
    resimleriBekle(alan, true),
    document.fonts.load('800 24px "Atolye Nunito"', 'A'),
    ...ilk.map(img => img.decode()),
  ]);
  let zaman = 0;
  await Promise.race([hazir, new Promise<void>(bitir => { zaman = window.setTimeout(bitir, 8000); })]);
  clearTimeout(zaman);
  for (const img of ilk) {
    if (img.complete && img.naturalWidth) continue;
    const ev = img.closest('a.at-geri');
    if (ev) {
      ev.textContent = menuBolumuAdi();
      continue;
    }
    img.style.visibility = 'hidden';
    img.addEventListener('load', () => img.style.removeProperty('visibility'), { once: true });
  }
  alan.style.removeProperty('visibility');
  sayfaAcildi();
  gizliPozlariGetir();
  window.setTimeout(()=>{if(!TEST_MODU)turkceOrtami();cerenPozlariniCoz();},400);
}
if(!onizlemeyiSurdur() && !kutlamaBaglantisiniAc() && !dersSonuBaglantisiniAc() && !resimBaglantisiniAc())rafGoster();
void ilkEkraniAc();

