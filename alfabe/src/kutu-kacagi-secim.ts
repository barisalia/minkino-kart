// Kutudaki Kaçak · hangi harfte kutudan ne çıkar (tarif: ekip/alfabe/KUTUDAKI-KACAK.md). Saf tablo ve kural;
// sahne kutu-kacagi.ts içindedir, sınama tests/unit/alfabe-kutu-kacagi.test.ts.
//  · Tablo elle yazıldı (30 Aralık 2026). Her resim tam boyda gözle bakılarak, her kayıt ölçülerek seçildi. Aynı sözcüğün
//    birkaç resmi varsa çizgisi en temiz olan alındı: yeni resim gelince yalnız buradaki import değişir.
//  · Sözcük adını yalın söyleyen kayıtlar kullanılır ("Robot."). "Bu bir …" ya da "Evet, …" diyen kayıt buraya girmez.
//  · kazanc: kaydın ölçülen LUFS değerini -18'e getiren çarpan, en çok 1,6. Kayıt yenilenirse yeniden ölçülür.
//  · Kaçağın adında dersin harfi hiç geçmez; cümlesi "…, K harfiyle başlıyor. Biz R harfini arıyoruz." biçimindedir.
import agac from '../../assets/alfabe/kelime/agac.webp';
import ari from '../../assets/alfabe/kelime/ari.webp';
import armut from '../../assets/alfabe/01.webp';
import aslan from '../../assets/alfabe/hayvan-cagirma/aslan.webp';
import at from '../../assets/alfabe/macera/kelime-at.webp';
import bal from '../../assets/alfabe/macera/kelime-bal.webp';
import balik from '../../assets/alfabe/02.webp';
import balina from '../../assets/alfabe/hayvan-cagirma/66.webp';
import balon from '../../assets/alfabe/kelime/balon.webp';
import bardak from '../../assets/alfabe/kelime/bardak.webp';
import brokoli from '../../assets/meyveler/brokoli.webp';
import canta from '../../assets/hazirlik/canta.webp';
import ceket from '../../assets/alfabe/kelime/ceket.webp';
import cetvel from '../../assets/alfabe/obur-kartlar/cetvel.webp';
import ceviz from '../../assets/alfabe/03.webp';
import ceylan from '../../assets/alfabe/hayvan-cagirma/67.webp';
import cicek from '../../assets/alfabe/kelime/cicek.webp';
import cilek from '../../assets/alfabe/04.webp';
import cita from '../../assets/alfabe/hayvan-cagirma/199.webp';
import civciv from '../../assets/alfabe/kutu/civciv.webp';
import corap from '../../assets/alfabe/kelime/corap.webp';
import corba from '../../assets/renkler/corba.webp';
import dag from '../../assets/alfabe/09.webp';
import davul from '../../assets/alfabe/05.webp';
import deve from '../../assets/alfabe/hayvan-cagirma/68.webp';
import dinozor from '../../assets/alfabe/kelime/dinozor.webp';
import domates from '../../assets/sef/nesneler/domates.webp';
import dondurma from '../../assets/renkler/dondurma.webp';
import duduk from '../../assets/alfabe/kelime/duduk.webp';
import ekmek from '../../assets/alfabe/kelime/ekmek.webp';
import eldiven from '../../assets/alfabe/kelime/eldiven.webp';
import elma from '../../assets/alfabe/06.webp';
import erik from '../../assets/alfabe/kelime/erik.webp';
import esek from '../../assets/alfabe/hayvan-cagirma/69.webp';
import etek from '../../assets/alfabe/kelime/etek.webp';
import fare from '../../assets/alfabe/kelime/fare.webp';
import fener from '../../assets/alfabe/macera/sahne-fener.webp';
import fil from '../../assets/alfabe/07.webp';
import findik from '../../assets/alfabe/obur-kartlar/findik.webp';
import firca from '../../assets/alfabe/kelime/firca.webp';
import gemi from '../../assets/alfabe/08.webp';
import geyik from '../../assets/alfabe/hayvan-cagirma/71.webp';
import gitar from '../../assets/alfabe/kelime/gitar.webp';
import gozluk from '../../assets/alfabe/kelime/gozluk.webp';
import gunes from '../../assets/etkinlik/erit/gunes.webp';
import hamak from '../../assets/alfabe/kelime/hamak.webp';
import havlu from '../../assets/doktor/vaka/havlu-0.webp';
import havuc from '../../assets/alfabe/10.webp';
import helikopter from '../../assets/tasitlar/helikopter.webp';
import horoz from '../../assets/alfabe/kelime/horoz.webp';
import incir from '../../assets/alfabe/kelime/incir.webp';
import inek from '../../assets/alfabe/12.webp';
import ip from '../../assets/alfabe/kelime/ip.webp';
import iplik from '../../assets/alfabe/kelime/iplik.webp';
import irmak from '../../assets/alfabe/kelime/irmak.webp';
import ispanak from '../../assets/alfabe/11.webp';
import istakoz from '../../assets/alfabe/kelime/istakoz.webp';
import itfaiyeArabasi from '../../assets/tasitlar/itfaiye.webp';
import izgara from '../../assets/alfabe/kutu/izgara.webp';
import jaguar from '../../assets/alfabe/kelime/jaguar.webp';
import jet from '../../assets/alfabe/obur-kartlar/jet.webp';
import jeton from '../../assets/alfabe/13.webp';
import jip from '../../assets/alfabe/kelime/jip.webp';
import jole from '../../assets/alfabe/kutu/jole.webp';
import kalem from '../../assets/alfabe/kelime/kalem.webp';
import kaplumbaga from '../../assets/hayvanlar/kaplumbaga.webp';
import karpuz from '../../assets/meyveler/karpuz.webp';
import kedi from '../../assets/alfabe/14.webp';
import kelebek from '../../assets/canlan/kelebek.webp';
import kiraz from '../../assets/meyveler/kiraz.webp';
import kitap from '../../assets/matematik/ders/sekiller/kitap.webp';
import kova from '../../assets/alfabe/oluk/kova.webp';
import kurbaga from '../../assets/hayvanlar/kurbaga.webp';
import kus from '../../assets/alfabe/kelime/kus.webp';
import lahana from '../../assets/alfabe/obur-kartlar/lahana.webp';
import lale from '../../assets/alfabe/obur-kartlar/lale.webp';
import lamba from '../../assets/etkinlik/golge/lamba.webp';
import leylek from '../../assets/alfabe/kelime/leylek.webp';
import limon from '../../assets/alfabe/15.webp';
import lolipop from '../../assets/alfabe/kelime/lolipop.webp';
import masa from '../../assets/alfabe/kelime/masa.webp';
import maymun from '../../assets/alfabe/kelime/maymun.webp';
import misir from '../../assets/meyveler/misir.webp';
import mum from '../../assets/alfabe/kelime/mum.webp';
import muz from '../../assets/alfabe/16.webp';
import nane from '../../assets/sef/nesneler/corba-nane.webp';
import nar from '../../assets/alfabe/17.webp';
import nohut from '../../assets/alfabe/obur-kartlar/nohut.webp';
import nota from '../../assets/alfabe/kelime/nota.webp';
import oklava from '../../assets/alfabe/obur-kartlar/oklava.webp';
import okul from '../../assets/alfabe/kelime/okul.webp';
import onluk from '../../assets/deney/volkan/onluk.webp';
import orangutan from '../../assets/alfabe/hayvan-cagirma/orangutan.webp';
import ordek from '../../assets/alfabe/19.webp';
import orgu from '../../assets/alfabe/kelime/orgu.webp';
import orumcek from '../../assets/alfabe/kelime/orumcek.webp';
import otobus from '../../assets/alfabe/18.webp';
import panda from '../../assets/alfabe/20.webp';
import papagan from '../../assets/alfabe/kelime/papagan.webp';
import pasta from '../../assets/alfabe/kelime/pasta.webp';
import patates from '../../assets/meyveler/patates.webp';
import penguen from '../../assets/alfabe/hayvan-cagirma/80.webp';
import pil from '../../assets/alfabe/macera/sahne-pil.webp';
import radyo from '../../assets/alfabe/obur-kartlar/radyo.webp';
import raket from '../../assets/alfabe/21.webp';
import rende from '../../assets/sef/mucver/rende.webp';
import robot from '../../assets/alfabe/kelime/robot.webp';
import roket from '../../assets/alfabe/kelime/roket.webp';
import saat from '../../assets/alfabe/22.webp';
import salyangoz from '../../assets/alfabe/kelime/salyangoz.webp';
import sapka from '../../assets/etkinlik/mutfak/sapka.webp';
import seftali from '../../assets/alfabe/obur-kartlar/seftali.webp';
import seker from '../../assets/alfabe/kelime/seker.webp';
import semsiye from '../../assets/alfabe/23.webp';
import sepet from '../../assets/renkler/sepet-sari.webp';
import simit from '../../assets/alfabe/kelime/simit.webp';
import sincap from '../../assets/alfabe/hayvan-cagirma/83.webp';
import sise from '../../assets/alfabe/kelime/sise.webp';
import su from '../../assets/alfabe/kelime/su.webp';
import tabak from '../../assets/etkinlik/kafiye/tabak.webp';
import tavsan from '../../assets/alfabe/kelime/tavsan.webp';
import tavuk from '../../assets/hayvanlar/tavuk.webp';
import tencere from '../../assets/alfabe/kelime/tencere.webp';
import top from '../../assets/matematik/bagaj/top.webp';
import traktor from '../../assets/tasitlar/traktor.webp';
import tren from '../../assets/alfabe/24.webp';
import ucak from '../../assets/alfabe/25.webp';
import ucgen from '../../assets/matematik/ders/sekiller/ucgen.webp';
import ucurtma from '../../assets/alfabe/kutu/ucurtma.webp';
import ugurBocegi from '../../assets/alfabe/kelime/ugur-bocegi.webp';
import un from '../../assets/alfabe/obur-kartlar/un.webp';
import utu from '../../assets/alfabe/kelime/utu.webp';
import uzum from '../../assets/alfabe/26.webp';
import valiz from '../../assets/alfabe/kelime/valiz.webp';
import vantilator from '../../assets/alfabe/obur-kartlar/vantilator.webp';
import vapur from '../../assets/alfabe/obur-kartlar/vapur.webp';
import vazo from '../../assets/alfabe/27.webp';
import yagmur from '../../assets/alfabe/kelime/yagmur.webp';
import yaprak from '../../assets/doktor/bocek/yaprak.webp';
import yastik from '../../assets/elektrik/yastik.webp';
import yelkenli from '../../assets/alfabe/28.webp';
import yildiz from '../../assets/alfabe/kelime/yildiz.webp';
import yogurt from '../../assets/sef/mucver/yogurt.webp';
import yumurta from '../../assets/alfabe/kelime/yumurta.webp';
import yunus from '../../assets/alfabe/hayvan-cagirma/89.webp';
import zarf from '../../assets/hazirlik/kres/masal-zarf.webp';
import zebra from '../../assets/alfabe/kelime/zebra.webp';
import zeytin from '../../assets/alfabe/kelime/zeytin.webp';
import zil from '../../assets/alfabe/macera/sahne-zil.webp';
import zurafa from '../../assets/hayvanlar/zurafa.webp';
import zurafa2 from '../../assets/alfabe/29.webp';

export type KacakNesne = { ad: string; gorsel: string /* çözülmüş url */; kaynak: string /* dosya adı, hareket için */; ses: string /* kayıt kimliği */; kazanc: number /* doğrusal çarpan */ };
export type KacakTuru = { sozcukler: KacakNesne[]; kacak: KacakNesne; kacakSirasi: number /* kaçıncı çıkış, 0'dan */; ciplakSes?: string /* yalnız ünlüler, mik-parca-.. */ };

/** zorda: küçük yaşa az tanıdık, yalnız zor seviyede çıkar. */
type TabloNesnesi = KacakNesne & { zorda?: true };
type Satir = { sozcukler: TabloNesnesi[]; kacak: KacakNesne };
const n = (ad: string, gorsel: string, kaynak: string, ses: string, kazanc: number, zorda?: true): TabloNesnesi =>
  ({ ad, gorsel, kaynak, ses, kazanc, ...(zorda && { zorda }) });

/** Harf kimliği → sözcükler (ilki dersin örnek sözcüğü, kalanı ilk gelişte çıkma sırasıyla) ve kaçak. */
export const KACAK_TABLOSU: Readonly<Record<string, Satir>> = {
  // A
  '01': {
    sozcukler: [
      n('Armut', armut, '01', '01-label', .74),
      n('Arı', ari, 'ari', 'pano-ad-ari', .79),
      n('Ağaç', agac, 'agac', 'kutu-ad-agac', 1.01),
      n('At', at, 'kelime-at', 'kutu-ad-at', 1.04),
      n('Aslan', aslan, 'aslan', 'aile-65-2', .93),
    ],
    kacak: n('Güneş', gunes, 'gunes', 'bul2-01-3', 1.08),
  },
  // B
  '02': {
    sozcukler: [
      n('Balık', balik, '02', '02-label', 1.15),
      n('Balon', balon, 'balon', 'pano-ad-balon', 1.04),
      n('Bardak', bardak, 'bardak', 'pano-ad-bardak', 1.01),
      n('Bal', bal, 'kelime-bal', 'kutu-ad-bal', .72),
      n('Balina', balina, '66', 'aile-66-2', 1.12),
      n('Brokoli', brokoli, 'brokoli', 'obur-kart-brokoli', .72),
    ],
    kacak: n('Domates', domates, 'domates', 'bul2-02-2', 1.06),
  },
  // C
  '03': {
    sozcukler: [
      n('Ceviz', ceviz, '03', '03-label', 1.04),
      n('Civciv', civciv, 'civciv', 'pano-ad-civciv', 1.02),
      n('Ceket', ceket, 'ceket', 'pano-ad-ceket', 1.05),
      n('Cetvel', cetvel, 'cetvel', 'obur-kart-cetvel', 1.07),
      n('Ceylan', ceylan, '67', 'aile-67-2', .75),
    ],
    kacak: n('Tavuk', tavuk, 'tavuk', 'bul2-03-2', 1.11),
  },
  // Ç
  '04': {
    sozcukler: [
      n('Çilek', cilek, '04', '04-label', .9),
      n('Çiçek', cicek, 'cicek', 'pano-ad-cicek', .92),
      n('Çorap', corap, 'corap', 'pano-ad-corap', .95),
      n('Çanta', canta, 'canta', 'kutu-ad-canta', .83),
      n('Çorba', corba, 'corba', 'obur-kart-corba', .93),
      n('Çita', cita, '199', 'aile-199-2', 1.45, true),
    ],
    kacak: n('Bardak', bardak, 'bardak', 'bul2-04-2', 1.01),
  },
  // D
  '05': {
    sozcukler: [
      n('Davul', davul, '05', '05-label', .77),
      n('Dinozor', dinozor, 'dinozor', 'pano-ad-dinozor', .93),
      n('Düdük', duduk, 'duduk', 'pano-ad-duduk', .83),
      n('Domates', domates, 'domates', 'pano-ad-domates', .93),
      n('Deve', deve, '68', 'obur-kart-deve', .93),
      n('Dondurma', dondurma, 'dondurma', 'obur-kart-dondurma', .81),
    ],
    kacak: n('Balon', balon, 'balon', 'bul2-05-2', 1.04),
  },
  // E
  '06': {
    sozcukler: [
      n('Elma', elma, '06', '06-label', .75),
      n('Ekmek', ekmek, 'ekmek', 'pano-ad-ekmek', .94),
      n('Eldiven', eldiven, 'eldiven', 'pano-ad-eldiven', .91),
      n('Eşek', esek, '69', 'aile-69-2', 1),
      n('Etek', etek, 'etek', 'pano-ad-etek', .97),
      n('Erik', erik, 'erik', 'pano-ad-erik', .94),
    ],
    kacak: n('Çorap', corap, 'corap', 'bul2-06-2', 1.04),
  },
  // F
  '07': {
    sozcukler: [
      n('Fil', fil, '07', '07-label', .83),
      n('Fare', fare, 'fare', 'pano-ad-fare', .93),
      n('Fırça', firca, 'firca', 'pano-ad-firca', .88),
      n('Fener', fener, 'sahne-fener', 'kutu-ad-fener', .82),
      n('Fındık', findik, 'findik', 'obur-kart-findik', .7),
    ],
    kacak: n('Tabak', tabak, 'tabak', 'bul2-07-3', 1.06),
  },
  // G
  '08': {
    sozcukler: [
      n('Gemi', gemi, '08', '08-label', .72),
      n('Güneş', gunes, 'gunes', 'kutu-ad-gunes', .81),
      n('Gitar', gitar, 'gitar', 'pano-ad-gitar', .89),
      n('Gözlük', gozluk, 'gozluk', 'pano-ad-gozluk', .92),
      n('Geyik', geyik, '71', 'aile-71-2', 1.02),
    ],
    kacak: n('Arı', ari, 'ari', 'bul2-08-2', 1.07),
  },
  // Ğ
  '09': {
    sozcukler: [
      n('Dağ', dag, '09', '09-label', .97),
      n('Ağaç', agac, 'agac', 'kutu-ad-agac', 1.01),
      n('Yağmur', yagmur, 'yagmur', 'pano-ad-yagmur', .99),
      n('Yoğurt', yogurt, 'yogurt', 'kutu-ad-yogurt', .75),
      n('Kurbağa', kurbaga, 'kurbaga', 'obur-kart-kurbaga', .84),
      n('Papağan', papagan, 'papagan', 'pano-ad-papagan', 1.12),
      n('Kaplumbağa', kaplumbaga, 'kaplumbaga', 'obur-kart-kaplumbaga', .78),
      n('Uğur böceği', ugurBocegi, 'ugur-bocegi', 'pano-ad-ugur-bocegi', .84),
    ],
    kacak: n('Elma', elma, '06', 'bul2-09-2', 1.14),
  },
  // H
  '10': {
    sozcukler: [
      n('Havuç', havuc, '10', '10-label', 1.22),
      n('Horoz', horoz, 'horoz', 'pano-ad-horoz', .78),
      n('Havlu', havlu, 'havlu-0', 'pano-ad-havlu', 1.01),
      n('Helikopter', helikopter, 'helikopter', 'obur-kart-helikopter', 1.17),
      n('Hamak', hamak, 'hamak', 'pano-ad-hamak', .92),
    ],
    kacak: n('Kuş', kus, 'kus', 'bul2-10-2', 1.12),
  },
  // I
  '11': {
    sozcukler: [
      n('Ispanak', ispanak, '11', '11-label', 1.4),
      n('Istakoz', istakoz, 'istakoz', 'pano-ad-istakoz', 1.12),
      n('Irmak', irmak, 'irmak', 'pano-ad-irmak', .88),
      n('Izgara', izgara, 'izgara', 'kutu-ad-izgara', .99),
    ],
    kacak: n('Kova', kova, 'kova', 'bul2-11-2', 1.1),
  },
  // İ
  '12': {
    sozcukler: [
      n('İnek', inek, '12', '12-label', .8),
      n('İncir', incir, 'incir', 'pano-ad-incir', .97),
      n('İp', ip, 'ip', 'kutu-ad-ip', .97),
      n('İtfaiye arabası', itfaiyeArabasi, 'itfaiye', 'obur-kart-itfaiye', .87),
      n('İplik', iplik, 'iplik', 'pano-ad-iplik', 1.02),
    ],
    kacak: n('Kova', kova, 'kova', 'bul-yeni-12-2', .98),
  },
  // J
  '13': {
    sozcukler: [
      n('Jeton', jeton, '13', '13-label', .95),
      n('Jip', jip, 'jip', 'pano-ad-jip', .97),
      n('Jöle', jole, 'jole', 'kutu-ad-jole', .8),
      n('Jaguar', jaguar, 'jaguar', 'pano-ad-jaguar', .97),
      n('Jet', jet, 'jet', 'obur-kart-jet', 1.19),
    ],
    kacak: n('Zürafa', zurafa, 'zurafa', 'bul2-13-2', 1.1),
  },
  // K
  '14': {
    sozcukler: [
      n('Kedi', kedi, '14', '14-label', .95),
      n('Kuş', kus, 'kus', 'pano-ad-kus', .88),
      n('Karpuz', karpuz, 'karpuz', 'pano-ad-karpuz', 1),
      n('Kelebek', kelebek, 'kelebek', 'pano-ad-kelebek', 1.06),
      n('Kalem', kalem, 'kalem', 'pano-ad-kalem', .86),
      n('Kiraz', kiraz, 'kiraz', 'pano-ad-kiraz', .91),
      n('Kurbağa', kurbaga, 'kurbaga', 'obur-kart-kurbaga', .84),
      n('Kaplumbağa', kaplumbaga, 'kaplumbaga', 'obur-kart-kaplumbaga', .78),
    ],
    kacak: n('Elma', elma, '06', 'bul2-14-3', 1.06),
  },
  // L
  '15': {
    sozcukler: [
      n('Limon', limon, '15', '15-label', .72),
      n('Leylek', leylek, 'leylek', 'pano-ad-leylek', .97),
      n('Lolipop', lolipop, 'lolipop', 'pano-ad-lolipop', .86),
      n('Lamba', lamba, 'lamba', 'pano-ad-lamba', 1.05),
      n('Lale', lale, 'lale', 'obur-kart-lale', .79),
      n('Lahana', lahana, 'lahana', 'obur-kart-lahana', .79),
    ],
    kacak: n('Bardak', bardak, 'bardak', 'bul2-15-3', 1.06),
  },
  // M
  '16': {
    sozcukler: [
      n('Muz', muz, '16', '16-label', .99),
      n('Maymun', maymun, 'maymun', 'pano-ad-maymun', .92),
      n('Mum', mum, 'mum', 'pano-ad-mum', .89),
      n('Mısır', misir, 'misir', 'obur-kart-misir', 1.01),
      n('Masa', masa, 'masa', 'kutu-ad-masa', .97),
    ],
    kacak: n('Kuş', kus, 'kus', 'bul2-16-3', 1.04),
  },
  // N
  '17': {
    sozcukler: [
      n('Nar', nar, '17', '17-label', .9),
      n('Nota', nota, 'nota', 'pano-ad-nota', .87),
      n('Nane', nane, 'corba-nane', 'kutu-ad-nane', .88),
      n('Nohut', nohut, 'nohut', 'obur-kart-nohut', .77),
    ],
    kacak: n('Kedi', kedi, '14', 'bul2-17-2', 1.07),
  },
  // O
  '18': {
    sozcukler: [
      n('Otobüs', otobus, '18', '18-label', 1),
      n('Okul', okul, 'okul', 'pano-ad-okul', .86),
      n('Oklava', oklava, 'oklava', 'obur-kart-oklava', .94),
      n('Orangutan', orangutan, 'orangutan', 'aile-79-2', .86, true),
    ],
    kacak: n('Kitap', kitap, 'kitap', 'bul2-18-3', 1.12),
  },
  // Ö
  '19': {
    sozcukler: [
      n('Ördek', ordek, '19', '19-label', .77),
      n('Örümcek', orumcek, 'orumcek', 'pano-ad-orumcek', .88),
      n('Örgü', orgu, 'orgu', 'cumle-soz-oorguu', .70),
      n('Önlük', onluk, 'onluk', 'kutu-ad-onluk', .74),
    ],
    kacak: n('Kitap', kitap, 'kitap', 'bul2-19-3', 1.05),
  },
  // P
  '20': {
    sozcukler: [
      n('Panda', panda, '20', '20-label', .85),
      n('Pasta', pasta, 'pasta', 'pano-ad-pasta', .82),
      n('Penguen', penguen, '80', 'aile-80-2', .98),
      n('Papağan', papagan, 'papagan', 'pano-ad-papagan', 1.12),
      n('Pil', pil, 'sahne-pil', 'kutu-ad-pil', .72),
      n('Patates', patates, 'patates', 'pano-ad-patates', 1.05),
    ],
    kacak: n('Havuç', havuc, '10', 'bul2-20-2', 1.11),
  },
  // R
  '21': {
    sozcukler: [
      n('Raket', raket, '21', '21-label', 1.22),
      n('Robot', robot, 'robot', 'pano-ad-robot', .91),
      n('Roket', roket, 'roket', 'pano-ad-roket', .92),
      n('Radyo', radyo, 'radyo', 'obur-kart-radyo', .73),
      n('Rende', rende, 'rende', 'kutu-ad-rende', .87),
    ],
    kacak: n('Kitap', kitap, 'kitap', 'bul2-21-3', 1.16),
  },
  // S
  '22': {
    sozcukler: [
      n('Saat', saat, '22', '22-label', 1.06),
      n('Salyangoz', salyangoz, 'salyangoz', 'pano-ad-salyangoz', .95),
      n('Simit', simit, 'simit', 'pano-ad-simit', .92),
      n('Sepet', sepet, 'sepet-sari', 'obur-kart-sepet', 1.23),
      n('Su', su, 'su', 'kutu-ad-su', 1.16),
      n('Sincap', sincap, '83', 'aile-83-2', .97),
    ],
    kacak: n('Kelebek', kelebek, 'kelebek', 'bul2-22-3', 1.15),
  },
  // Ş
  '23': {
    sozcukler: [
      n('Şemsiye', semsiye, '23', '23-label', .91),
      n('Şeker', seker, 'seker', 'pano-ad-seker', .95),
      n('Şapka', sapka, 'sapka', 'kutu-ad-sapka', 1.01),
      n('Şişe', sise, 'sise', 'pano-ad-sise', .92),
      n('Şeftali', seftali, 'seftali', 'obur-kart-seftali', 1.15),
    ],
    kacak: n('Elma', elma, '06', 'bul2-23-2', 1.08),
  },
  // T
  '24': {
    sozcukler: [
      n('Tren', tren, '24', '24-label', .95),
      n('Tavşan', tavsan, 'tavsan', 'pano-ad-tavsan', .91),
      n('Top', top, 'top', 'kutu-ad-top', .82),
      n('Tencere', tencere, 'tencere', 'pano-ad-tencere', .91),
      n('Tavuk', tavuk, 'tavuk', 'obur-kart-tavuk', 1.17),
      n('Traktör', traktor, 'traktor', 'obur-kart-traktor', 1.24),
    ],
    kacak: n('Lahana', lahana, 'lahana', 'bul-yeni-24-3', 1.15),
  },
  // U
  '25': {
    sozcukler: [
      n('Uçak', ucak, '25', '25-label', 1.14),
      n('Uçurtma', ucurtma, 'ucurtma', 'pano-ad-ucurtma', 1.01),
      n('Uğur böceği', ugurBocegi, 'ugur-bocegi', 'pano-ad-ugur-bocegi', .84),
      n('Un', un, 'un', 'obur-kart-un', .71),
    ],
    kacak: n('Çiçek', cicek, 'cicek', 'bul2-25-3', 1.12),
  },
  // Ü
  '26': {
    sozcukler: [
      n('Üzüm', uzum, '26', '26-label', .94),
      n('Ütü', utu, 'utu', 'pano-ad-utu', .72),
      n('Üçgen', ucgen, 'ucgen', 'kutu-ad-ucgen', 1.05),
    ],
    kacak: n('Çorap', corap, 'corap', 'bul2-26-2', 1.02),
  },
  // V
  '27': {
    sozcukler: [
      n('Vazo', vazo, '27', '27-label', .89),
      n('Valiz', valiz, 'valiz', 'pano-ad-valiz', .83),
      n('Vapur', vapur, 'vapur', 'obur-kart-vapur', 1.12),
      n('Vantilatör', vantilator, 'vantilator', 'obur-kart-vantilator', .94, true),
    ],
    kacak: n('Saat', saat, '22', 'bul2-27-2', 1.06),
  },
  // Y
  '28': {
    sozcukler: [
      n('Yelkenli', yelkenli, '28', '28-label', .95),
      n('Yıldız', yildiz, 'yildiz', 'pano-ad-yildiz', .83),
      n('Yumurta', yumurta, 'yumurta', 'pano-ad-yumurta', .8),
      n('Yağmur', yagmur, 'yagmur', 'pano-ad-yagmur', .99),
      n('Yaprak', yaprak, 'yaprak', 'kutu-ad-yaprak', 1.1),
      n('Yastık', yastik, 'yastik', 'obur-kart-yastik', 1.08),
      n('Yoğurt', yogurt, 'yogurt', 'kutu-ad-yogurt', .75),
      n('Yunus', yunus, '89', 'aile-89-2', 1.02),
    ],
    kacak: n('Kitap', kitap, 'kitap', 'bul2-28-3', 1.06),
  },
  // Z
  '29': {
    sozcukler: [
      n('Zürafa', zurafa2, '29', '29-label', .84),
      n('Zebra', zebra, 'zebra', 'pano-ad-zebra', 1.01),
      n('Zil', zil, 'sahne-zil', 'kutu-ad-zil', .86),
      n('Zeytin', zeytin, 'zeytin', 'pano-ad-zeytin', .91),
      n('Zarf', zarf, 'masal-zarf', 'obur-kart-zarf', 1.04),
    ],
    kacak: n('Güneş', gunes, 'gunes', 'bul-yeni-29-3', 1.07),
  },
};

/** Ünlülerde kapak kapanınca çalan çıplak ses ve kazancı (ünsüzde çıplak ses kaydı yok). */
export const CIPLAK_SESLER: Readonly<Record<string, { ses: string; kazanc: number }>> = {
  '01': { ses: 'mik-parca-61', kazanc: 1.29 },
  '06': { ses: 'mik-parca-65', kazanc: 1.02 },
  '11': { ses: 'mik-parca-131', kazanc: .73 },
  '12': { ses: 'mik-parca-69', kazanc: 1.58 },
  '18': { ses: 'mik-parca-6f', kazanc: 1.07 },
  '19': { ses: 'mik-parca-f6', kazanc: .81 },
  '25': { ses: 'mik-parca-75', kazanc: 1.01 },
  '26': { ses: 'mik-parca-fc', kazanc: .87 },
};

/** Bir turda birlikte çıkmayan çiftler: resimleri ya da adları birbirine fazla yakın. */
const BIRLIKTE_CIKMAZ = [['Kurbağa', 'Kaplumbağa'], ['İp', 'İplik']];
const cakisir = (a: string, b: string) => a !== b && BIRLIKTE_CIKMAZ.some(c => c.includes(a) && c.includes(b));

export const KOLAY_SOZCUK = 3;
const ZOR_SOZCUK = 5;
/** Zor seviyede beşten az sözcükle oynanan harfler: Ü üç; G, I, İ, N, O, Ö, U, V dört. */
const AZ_SOZCUK: Readonly<Record<string, number>> = { '19': 4, '26': 3, '08': 4, '11': 4, '12': 4, '17': 4, '18': 4, '25': 4, '27': 4 };
export const sozcukSayisi = (harfId: string, zor: boolean) => zor ? AZ_SOZCUK[harfId] ?? ZOR_SOZCUK : KOLAY_SOZCUK;

/** Listeyi `kac` adım döndürür. */
const dondur = <T>(l: readonly T[], kac: number): T[] => l.map((_, i) => l[(i + kac) % l.length]);

/**
 * Bir gelişin sözcükleri ve kaçağı. gelis: bu harfte adım daha önce kaç kez bitti (0'dan). Dersin örnek sözcüğü hep ilk
 * çıkar; öbürleri her gelişte havuzda kaldığı yerden sürer, havuz yetmezse yalnız sıraları değişir.
 * Kaçak kolayda üçüncü çıkar; zorda ikinci ile beşinci çıkış arasında rastgele.
 */
export function kacakTuru(harfId: string, zor: boolean, gelis: number, rastgele: () => number = Math.random): KacakTuru {
  const satir = KACAK_TABLOSU[harfId];
  if (!satir) throw new Error('Kutudaki Kaçak: tabloda olmayan harf ' + harfId);
  const kacinci = Number.isSafeInteger(gelis) && gelis > 0 ? gelis : 0;
  const [ornek, ...hepsi] = satir.sozcukler;
  const havuz = hepsi.filter(s => zor || !s.zorda);
  const gereken = sozcukSayisi(harfId, zor) - 1;
  // Havuz tam yetiyorsa takım hep aynıdır: bir adım döndürmek yalnız sırayı değiştirir.
  const adim = havuz.length > gereken ? gereken : 1;
  const secilen: TabloNesnesi[] = [];
  for (const s of dondur(havuz, (kacinci * adim) % havuz.length)) {
    if (secilen.length < gereken && !secilen.some(x => cakisir(x.ad, s.ad))) secilen.push(s);
  }
  const sozcukler = [ornek, ...secilen].map(({ ad, gorsel, kaynak, ses, kazanc }) => ({ ad, gorsel, kaynak, ses, kazanc }));
  const enGec = Math.min(4, sozcukler.length);
  const kacakSirasi = zor ? 1 + Math.min(enGec - 1, Math.floor(rastgele() * enGec)) : 2;
  const ciplak = CIPLAK_SESLER[harfId];
  return { sozcukler, kacak: satir.kacak, kacakSirasi, ...(ciplak && { ciplakSes: ciplak.ses }) };
}
