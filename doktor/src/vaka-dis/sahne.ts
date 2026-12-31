// Minik Doktor · "Mino'nun Kurabiyeli Dişleri" (dokuz adım; veri.ts başındaki senaryo). İskelet (masa, kamera, aletler,
// kapanış) vaka-kit'te; burada yakın planın katmanları, el hareketleri ve Mino'nun tepkileri.
// Çizimler Astra'dan (Paket Doktor-Y2, assets/doktor/dis/); biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok.
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur } from '../vaka-kit/cesit';
import { kontrolIsaretle } from '../veli/oynama';
import './disler.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { canliBekleme } from '../vaka-kit/canli-bekleme';
import { gizliKino } from '../vaka/gizli';
import { KopukKatmani } from '../vaka/his';
import { SAHNE } from '../vaka/veri';
import type { Simge } from '../vaka-kit/yerlesim';
import { ORTAK, eksikCizimleri, el, hop, koy, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  AGIZ, AGIZ_DUGMESI, AGIZ_MENZILI, ALETLER, ARALIKLAR, AYNA_YANI, AYNA_YARICAPI, DIL_YOLU, DIS_SAYISI, DISLER, DISLER_DOSYALAR, EFEKTLER, HAVLU, KAPANIS, KARE_MS, KASE, KILLAR, KINO_DIS, KIRINTILAR, disCesitSabit, disCesitSec, disKutusu, MASA, SIRA_DISI, SOZLER, TATLAR, ZORLUK,
  aralikBul, kirintiDisinda, bardakKaresi, calkalaAdimi, calkalaBaslangici, disBul, disYeri, fircaAdimi, gidikAdimi, gidikPozu, gidiktaMi, ipAdimi, ipBaslangici, killardaMi, notaHizi, seritKademesi, temizSayisi, yuzdeMi, aynaYanindaMi, yakinAynaYani,
  soyleyis, KONTROL_SOZLER, KONTROL_SOZLER_2, type Asama, type IpVurusu,
  DUSUNME_5,
} from './veri';

const DURULAMA = Array.from({ length: 8 }, (_, i) => `puf-akis-${i}`);
const OYUN_DOSYALARI = [...new Set([...DISLER_DOSYALAR, ...DURULAMA])];

/** bekleme odası için: çizimi gelmemiş vaka sıraya girmez */
export const eksikCizimler = (): string[] => eksikCizimleri('dis', OYUN_DOSYALARI);

/** şerit ve çantadaki aletlerin simge ölçüleri: çizimin tuvali ve dolu kısmı (alfa > 40; ölçüm 25 Kasım) */
const SIMGELER: Readonly<Record<string, Simge>> = {
  'agiz-aynasi': { tuval: [600, 600], dolu: [215, 45, 384, 559], aci: -60 },
  'macun-nane': { tuval: [300, 600], dolu: [38, 27, 262, 525], aci: -72 },
  'macun-portakal': { tuval: [300, 600], dolu: [38, 27, 262, 524], aci: -72 },
  'macun-muz': { tuval: [300, 600], dolu: [38, 27, 262, 527], aci: -72 },
  'firca': { tuval: [600, 600], dolu: [60, 230, 559, 314] },
  'bardak-dolu': { tuval: [600, 600], dolu: [140, 148, 444, 532] },
  'ip-cubugu': { tuval: [600, 600], dolu: [145, 80, 454, 564], aci: -50 },
  'el-aynasi': { tuval: [600, 600], dolu: [145, 70, 428, 559], aci: -50 },
};

/** her oynayışta değişen söyleyiş (veri.ts → SOZLER_2; test kipinde hep ilki) */
const soz = (ad: string) => (TEST_MODU ? ad : ad in KONTROL_SOZLER_2 ? (Math.random() < 0.5 ? ad + '-2' : ad) : soyleyis(ad, Math.random));

/** Kontrol ziyareti (DOKTOR-PLAN madde 4; bekleme odası klinik/kontrol.ts): kısa, neşeli hâl. Oda yalnız buna bakarak sunar. */
export const KONTROL_VAR = true;

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; kontrol?: boolean; onyukle?: boolean } = {}): void {
  const kontrol = !!secenek.kontrol;
  kontrolIsaretle(kok, 'disler', kontrol);     // Anne Baba: kontrol ziyareti ayrı sayılır (veli/oynama.ts)
  vakaBaslat(kok, yas, secenek, {
    oyun: 'disler', klasor: 'dis', dusunme: kontrol ? [] : DUSUNME_5, dosyalar: OYUN_DOSYALARI, secmeli: [KINO_DIS.ac, KINO_DIS.gidik],
    // iPad (4:3): Mino'nun başı tuvalin üst kenarına değer; sahne üste yaslanır, artan pay altta tezgâh olur
    hiza: 'ust',
    // şerit ve çanta: her alet yuvasını dolduran iri simge (yerlesim.ts); uzun aletler (ayna, tüpler, ip çubuğu, el aynası) yatırılır ki yuvayı doldursun
    simgeler: SIMGELER,
    hasta: { ad: 'Mino\'nun ağzı', kutu: MASA.mino, bekleme: kontrol ? [DISLER.sevinc[0], DISLER.sevinc[1]] : [DISLER.uzgun[0], DISLER.uzgun[1]], kirp: kontrol ? DISLER.sevinc[0] : DISLER.uzgunKirp, sevinc: [DISLER.sevinc[0], DISLER.sevinc[1]],
      son: [DISLER.son[0], DISLER.son[0], DISLER.son[1], DISLER.son[1], DISLER.son[2], DISLER.son[2], DISLER.son[2], DISLER.son[2]],
      dokunma: MASA.agiz, dugme: AGIZ_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [DISLER.ayna, ...DISLER.macun], seritAletleri: [DISLER.ayna, DISLER.macun[0], DISLER.macun[1]],
    yakinFon: DISLER.fon,
    sesler: [...Object.keys(SOZLER), ...Object.keys(SOZLER).map(a => a + '-2'), ...Object.keys(KONTROL_SOZLER), ...Object.keys(KONTROL_SOZLER_2).map(a => a + '-2'), ...EFEKTLER],
    // kontrolde Mino ağrısız ve neşeli: masada sevinç kareleriyle bekler, kendi kontrol sözleri
    sozler: kontrol ? { giris: soz('mn-kt-merhaba'), canta: soz('mn-kt-canta'), son: soz('mn-kt-son') } : { giris: soz('mn-mmm'), canta: soz('mn-canta'), son: soz('mn-son') },
    kapanis: KAPANIS,
  }, I => kurDisler(I, kontrol));
}

function kurDisler(I: Iskelet, kontrol = false) {
  // kontrol: "Dişlerim nasıl?" — ayna tek lekeyi bulur, kısa fırça, el aynasında gülüş (gıdık, sayma, su, çalkalama ve ip yok)
  const Z = kontrol ? { ...ZORLUK[I.yas], kirinti: 1, temiz: Math.min(4, ZORLUK[I.yas].temiz), dil: false }
    // 14 Aralık: oyunda on bir adımlık vaka kısaldı: az kırıntı, dil fırçası ve diş sayma yok; akış testleri yaşın kendi sayılarıyla
    : TEST_MODU ? ZORLUK[I.yas] : { ...ZORLUK[I.yas], gidik: Math.min(700, ZORLUK[I.yas].gidik), kirinti: Math.min(4, ZORLUK[I.yas].kirinti), dis: Math.min(110, ZORLUK[I.yas].dis), dil: false, calkala: Math.min(4, ZORLUK[I.yas].calkala), aralik: Math.min(3, ZORLUK[I.yas].aralik) };
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: string) => I.soyle(soz(ad));
  const B = DISLER.bas;
  // ——————————————————————————— durum
  let gidik = 0, gidikId = -1, gidikSon: Nokta | null = null, gidikSesi = 0;
  // her oynayışta değişen (DOKTOR-PLAN madde 11; veri.ts → disCesitSec): kırıntıların yeri ve çeşidi, baştan temiz gelen dişler;
  // test kipinde ?tohum yoksa sabit seçim (ilk kırıntılar, bütün dişler kirli)
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const C = I.cesitli ? cesitKur(kontrol ? 'dis-kontrol' : 'dis', r => disCesitSec(r, Z.kirinti, Z.temiz), I.rast, 3) : disCesitSabit(Z.kirinti);
  const KIR: readonly (Nokta & { cesit: number })[] = C.kirintiYerleri.map((i, j) => ({ ...KIRINTILAR[i], cesit: C.kirintiCesit[j] }));
  const bulunan = KIR.map(() => false);
  const sayilan = new Set<number>();
  let hazirTat = -1, tat = -1, macunYolu = 0, macunSesi = 0, burunKalan = 0;
  const fircaYolu = Array.from({ length: DIS_SAYISI }, () => 0);
  let dilYolu = 0, dilAsamasi = false, kopukYolu = 0, fircaSesi = 0, baloncukAni = 0;
  let suMs = 0, suKaresi = 0, calkala = calkalaBaslangici(), puf = false;
  const ipBiten = ARALIKLAR.slice(0, Z.aralik).map(() => false);
  let ipAralik = -1, ipV: IpVurusu | null = null;
  let gulusMs = 0, bitti = false, kikirKalan = 0, sasirKalan = 0, basSimdi = '';
  // yanlış hamlelerin komik sonuçları (çizimsiz, eldeki karelerle): ışık gözüne gelince göz kısar, fırça dudakta köpük
  // bıyığı bırakır, ip yanlış yerde gıdıklar; aynı tepki art arda gelmesin diye son anlar
  let kamasmaKalan = 0, kamasmaAni = 0, biyikAni = 0, biyikSayisi = 0, ipYanlisAni = 0, tekrarAni = 0;

  // ——————————————————————————— yakın plan katmanları (fonun üstünde, alttan üste)
  const y = I.yakin;
  const basY = yigin(Object.values(B), 'vk-fon vk-tam vk-soluk', { g: 2048, y: 1152, kayma: { x: 16, y: 20 }, koyu: 0.28 });   // oturtma: hasta koltuğa / yatağa otursun (kit → oturmaGolgesi)
  basY.kutu.classList.add('ds-bas'); // gövde tezgâhın arkasında kalır (disler.css)
  // Kapalı ağızlı pozların gövdesi tezgâh çizgisine (y 1020) 7–23 px kala bitiyordu: arada düz kesik kenar görünüyordu.
  // Üst kenardan aşağı doğru çok az uzarlar, gövde tezgâhın arkasına girer. Dişlerin üstüne bindiği pozlarda pay küçük.
  Object.values(B).forEach((ad, i) => {
    const k = ([B.kapali, B.kapaliKirp, B.dudak, B.kikir0, B.kikir1] as string[]).includes(ad) ? 1.037 : ad === B.dil || ad === B.puf ? 1.008 : 1;
    if (k > 1) Object.assign(basY.kutu.querySelectorAll('img')[i].style, { transformOrigin: '50% 0', scale: `1 ${k}` });
  });
  // baş tam ekran bir katman: küçükten büyütmek (pop) başı bir an küçük ve kenarları düz gösterir. Bunun yerine tezgâh
  // çizgisinden (y 1020, baş ekseni x 860) yukarı doğru hafif bir sıçrama: alt kenar yerinde kalır, kulaklar ekranın dışına taşar.
  basY.kutu.style.transformOrigin = '860px 1020px';
  const basSicra = (ms: number) => basY.kutu.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.35 }, { transform: 'scale(.99)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: sure(ms + 80), easing: 'ease-out' });
  const basGoster = (ad: string) => { if (ad !== basSimdi) { basSimdi = ad; basY.goster(ad); } };
  let yanakAni = 0;
  const canli = canliBekleme<string>({ [B.acik]: [[B.acik, 1900], [B.acikKikir, 1000], [B.acik, 1500], [B.acikSasir, 800]], [B.sisik]: [[B.sisikSol, 700], [B.sisikSag, 700], [B.sisik, 1100]] }, B.acikKikir, () => hop(basY.kutu, 10, 280));
  const disTemiz = resim(DISLER.disTemiz, 'vk-fon ds-dis'), disParlak = resim(DISLER.disParlak, 'vk-fon ds-dis ds-yok');
  // bulaşık: tuval; fırçanın temizlediği diş buradan silinir
  const kirli = el('canvas', 'vk-katman ds-kirli'); kirli.width = SAHNE.g / 2; kirli.height = SAHNE.y / 2;
  const kg = kirli.getContext('2d')!;
  { const r = I.cozulmus.get(DISLER.disKirli); if (r && r.naturalWidth) kg.drawImage(r, 0, 0, kirli.width, kirli.height); }
  // baştan temiz gelen dişler: bulaşığı silinmiş, fırça sayacı dolu
  for (const d of C.temizDisler) { const k = disKutusu(d); fircaYolu[d] = Z.dis; kg.clearRect((k.sol - 2) / 2, (k.ust - 14) / 2, (k.g + 4) / 2, (k.y + 28) / 2); }
  const disKati = el('div', 'vk-katman ds-agiz ds-yok'); disKati.append(disTemiz, kirli, disParlak);
  const kirintilar = KIR.map(k => { const r = resim(DISLER.kirinti[k.cesit], 'vk-katman ds-kirinti'); ortala(r, k, 84, 84); return r; });
  // Çocuğun aynayla keşfettiği sıra, fırça ipucunun da sırasıdır.
  // İki diş arasında kalan kırıntıya her iki taraftan da ulaşılabilir.
  const kesif: number[] = [];
  const kalan = new Set(KIR.map((_, i) => i));
  let sonrakiIz = 0;
  function izGoster(an: number) {
    if (an < sonrakiIz) return;
    const i = kesif.find(i => kalan.has(i));
    if (i !== undefined) {
      void oynat(DISLER.kirintiParla, KIR[i], 150, 150, KARE_MS.parla);
      pop(kirintilar[i], 310);
    } else {
      const d = fircaYolu.findIndex(yol => yol < Z.dis);
      if (d >= 0) void oynat(DISLER.kirintiParla, disYeri(d), 130, 130, KARE_MS.parla);
    }
    sonrakiIz = an + 1900;
  }
  const kirintiKati = el('div', 'vk-katman ds-agiz ds-yok'); kirintiKati.append(...kirintilar);
  const kopuk = new KopukKatmani(I.cozulmus.get(DISLER.kopuk[0])!);
  const burunMacun = resim(DISLER.burunMacun, 'vk-katman ds-yok'); ortala(burunMacun, AGIZ.burun, 150, 150);
  const halkaY = yigin(DISLER.isikHalka, 'vk-katman vk-tam ds-halka ds-yok'); halkaY.kutu.style.width = halkaY.kutu.style.height = '360px';
  // gülüşte el aynasının tutulacağı yer (yüzün yanı): ayna eldeyken orada yumuşak bir ışık halkası nabız atar
  const aynaYeri = yigin(DISLER.isikHalka, 'vk-katman vk-tam ds-halka ds-yok'); aynaYeri.kutu.style.width = aynaYeri.kutu.style.height = '420px';
  const suY = yigin(DISLER.bardakSu, 'vk-katman vk-tam ds-yok'); koy(suY.kutu, { sol: AGIZ.merkez.x - 60, ust: AGIZ.merkez.y - 330, g: 120, y: 360 });
  const kaseY = yigin(DISLER.kase, 'vk-katman vk-tam'); koy(kaseY.kutu, KASE.kutu);
  // havluda duran fırça: macunsuz, sonra seçilen tadın macunuyla; üstünde macun şeridi
  const fircaYer = el('button', 'vk-katman ds-firca-yeri'); fircaYer.type = 'button'; fircaYer.setAttribute('aria-label', 'Diş fırçası'); ortala(fircaYer, HAVLU.firca, HAVLU.fircaBoyu, HAVLU.fircaBoyu);
  const fircaYerY = yigin([DISLER.firca, ...DISLER.fircaMacunlu], 'vk-tam ds-dolu'); fircaYer.append(fircaYerY.kutu);
  const seritY = yigin(DISLER.serit.flat(), 'vk-katman vk-tam ds-macun-izi ds-yok');
  // 220 × 70 kaynaklarda ilk lokma tam şeritten daha yukarıda çizilmiş.
  // Nane, portakal, muz için her pozun gerçek alfa tabanını kıllara bağla.
  const seritAlt = [19, 34, 42, 16, 30, 36, 17, 25, 36];
  const oran = (KILLAR.sag - KILLAR.sol) / 200;
  koy(seritY.kutu, { sol: KILLAR.sol - 5 * oran, ust: KILLAR.y, g: 220 * oran, y: 70 * oran });
  seritY.kutu.querySelectorAll('img').forEach((r, i) => { r.style.top = (2 - seritAlt[i] * oran) + 'px'; });
  // dokunma alanları: gıdık yeri, dişler, iki yanak
  const alan = (sinif: string, etiket: string, k: { sol: number; ust: number; g: number; y: number }) => { const b = el('button', 'vk-katman ds-alan ' + sinif); b.type = 'button'; b.setAttribute('aria-label', etiket); koy(b, k); b.hidden = true; return b; };
  const gidikAlani = alan('ds-gidik', 'Mino\'nun çenesi', { sol: AGIZ.gidik.x - AGIZ.gidik.rx, ust: AGIZ.gidik.y - AGIZ.gidik.ry, g: AGIZ.gidik.rx * 2, y: AGIZ.gidik.ry * 2 });
  const disAlani = alan('ds-say', 'Mino\'nun dişleri', { sol: AGIZ.ust.sol - 20, ust: AGIZ.ust.ust - 20, g: AGIZ.ust.g + 40, y: AGIZ.alt.ust + AGIZ.alt.y - AGIZ.ust.ust + 40 });
  const yanaklar = AGIZ.yanak.map((p, i) => { const b = alan('ds-yanak', i ? 'Sağ yanak' : 'Sol yanak', { sol: p.x - AGIZ.yanakDugmesi / 2, ust: p.y - AGIZ.yanakDugmesi / 2, g: AGIZ.yanakDugmesi, y: AGIZ.yanakDugmesi }); return b; });
  y.append(basY.kutu, disKati, kirintiKati, kopuk.tuval, burunMacun, suY.kutu, kaseY.kutu, fircaYer, seritY.kutu, halkaY.kutu, aynaYeri.kutu, gidikAlani, disAlani, ...yanaklar);
  // şerit (Dikenli Pati'deki gibi dört yuva hep dolu, kullanılan alet yerinde kalır; sırası gelmeyene dokununca alet sallanır):
  // önce ayna ve üç macun; fırçadan sonra bardak, ip çubuğu, el aynası ve hedefin yıldızı (masadaki şeritteki gibi)
  const dokAyna = I.dokDugmesi(0, DISLER.ayna, 'Ağız aynası');
  const dokMacun = TATLAR.map((t, i) => I.dokDugmesi(i + 1, DISLER.macun[i], t + ' macunu'));
  const dokBardak = I.dokDugmesi(0, DISLER.bardak[0], 'Su bardağı'), dokIp = I.dokDugmesi(1, DISLER.ip, 'İp çubuğu'), dokElAynasi = I.dokDugmesi(2, DISLER.elAynasi, 'El aynası');
  const dokYildiz = I.dokDugmesi(3, ORTAK.yildiz, 'Yıldız'); dokYildiz.tabIndex = -1;
  for (const b of [dokBardak, dokIp, dokElAynasi, dokYildiz]) b.hidden = true;
  // Gıdıklarken alet gerekmez: tepsi aşağıda bekler, çenenin altı ve gösteren el açıkta kalır (telefonda örtüyordu). Ağız açılınca gelir.
  if (TEST_MODU) I.dok.style.transition = 'none';
  if (!kontrol) I.dok.classList.add('ds-bekler');
  // eldeki aletler
  const aynaY = yigin([DISLER.ayna, DISLER.aynaIsik], 'vk-alet-yigin');
  const fircaElY = yigin([DISLER.firca, ...DISLER.fircaMacunlu], 'vk-alet-yigin');
  const bardakY = yigin(DISLER.bardak, 'vk-alet-yigin');
  const ipY = yigin([DISLER.ip, DISLER.ipGergin], 'vk-alet-yigin');
  const elAynasiY = yigin([DISLER.elAynasi, DISLER.elAynasiParlak], 'vk-alet-yigin');
  const yansima = resim(DISLER.yansima, 'vk-ic'); { const a = ALETLER.elAynasi, c = 300 * (a.g / 600) * 0.92; Object.assign(yansima.style, { left: a.uc[0] * a.g - c / 2 + 'px', top: a.uc[1] * a.y - c / 2 + 'px', width: c + 'px', height: c + 'px' }); }
  I.aletEkle('ayna', ALETLER.ayna, [aynaY.kutu], DISLER.ayna);
  I.aletEkle('firca', ALETLER.firca, [fircaElY.kutu], DISLER.firca);
  I.aletEkle('bardak', ALETLER.bardak, [bardakY.kutu], DISLER.bardak[0]);
  I.aletEkle('ip', ALETLER.ip, [ipY.kutu], DISLER.ip);
  I.aletEkle('elAynasi', ALETLER.elAynasi, [elAynasiY.kutu, yansima], DISLER.elAynasi);
  const tupY = TATLAR.map((t, i) => { const yy = yigin([DISLER.macun[i], DISLER.macunSikik[i]], 'vk-alet-yigin'); I.aletEkle('macun-' + t, ALETLER[`macun-${t}`], [yy.kutu], DISLER.macun[i]); return yy; });

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('ds-yok', !acik);

  // ——————————————————————————— 1 · gıdıkla: parmak çenenin altında gezdikçe kıkırdar, sonunda ağzını açar
  gidikAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'gidik') return;
    gidikId = e.pointerId; gidikSon = I.noktaya(e);
    try { gidikAlani.setPointerCapture(e.pointerId); } catch { /* pencere olayları yeter */ }
    gidik = gidikAdimi(gidik, 40, 0, Z.gidik);                // dokunmak da gıdıklar
    ses('e-hihi', 0.5, 1.2); hop(basY.kutu, 8, 180);
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== gidikId || !gidikSon || asama() !== 'gidik') return;
    const p = I.noktaya(e), yol = Math.hypot(p.x - gidikSon.x, p.y - gidikSon.y);
    gidikSon = p;
    if (!gidiktaMi(p)) return;
    gidik = gidikAdimi(gidik, yol, 0, Z.gidik);
    const an = performance.now();
    if (an - gidikSesi > 260) { gidikSesi = an; ses(gidik / Z.gidik > 0.5 ? 'z-kikir' : 'e-hihi', 0.6, 1.1 + Math.random() * 0.3); titret(basY.kutu); kinoTepki('sevin', 300, 8); }
    if (gidik >= Z.gidik) agziAc();
  }, { signal: I.iptal });
  const gidikBirak = (e: PointerEvent) => { if (e.pointerId === gidikId) { gidikId = -1; gidikSon = null; } };
  addEventListener('pointerup', gidikBirak, { signal: I.iptal });
  addEventListener('pointercancel', gidikBirak, { signal: I.iptal });
  function agziAc() {
    gidikId = -1; gidikSon = null; gidikAlani.hidden = true;
    basGoster(B.acik); goster(disKati, true); goster(kirintiKati, true);
    basSicra(240); ses('d-fener', 0.8); soyle('mn-aaa');
    parilti(AGIZ.merkez, 300); kinoTepki('sevin', 800, 24);
    I.dok.classList.remove('ds-bekler');
    gec('ayna'); if (!I.soruAcik()) ziplat(dokAyna);
  }

  // ——————————————————————————— 3 · dişleri say: her dokunuşta bir diş parlar, bir nota çalar
  const tatIsareti = () => dokMacun.forEach((b, i) => b.classList.toggle('dr-tercih', i === tat));
  // Masada seçilen tüpün ilk sıkışı. İki özgün tüp çizimi gerçek uç
  // temasında değişir. Çocuk dokunduğu anda hareketi kendisi devralır.
  let ilkSikim: { kare: () => void; dur: () => void } | null = null;
  const ilkDamla = (i: number) => {
    const bolme = dokMacun[i], simge = bolme.querySelector('img')!;
    const sureMs = sure(1330);
    if (sureMs < 16 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      goster(seritY.kutu, true);
      return;
    }
    const r = simge.getBoundingClientRect(), s = I.sahne.getBoundingClientRect();
    const olcek = s.width / SAHNE.g;
    const x = (r.left + r.width / 2 - s.left) / olcek;
    const y0 = (r.top + r.height / 2 - s.top) / olcek;
    const boy = simge.offsetHeight / 360;
    const tup = yigin([DISLER.macun[i], DISLER.macunSikik[i]], 'vk-katman ds-ilk-sikim');
    koy(tup.kutu, { sol:-90, ust:-166, g:180, y:360 });
    tup.kutu.style.transformOrigin = '90px 166px';
    I.elKati.append(tup.kutu);
    simge.style.visibility = 'hidden';
    const nokta = (offset:number, u:number, v:number, aci:number, k=1) => ({
      offset, transform: 'translate(' + u + 'px,' + v + 'px) rotate(' + aci + 'deg) scale(' + k + ')',
    });
    const ucY = KILLAR.y - 150;
    const anim = tup.kutu.animate([
      nokta(0, x, y0, -72, boy), nokta(.22, 1405, 805, -38), nokta(.39, 1550, ucY - 42, 0),
      nokta(.46, KILLAR.sol + 6, ucY, 0), nokta(.62, KILLAR.sol + 49, ucY - 6, 0),
      nokta(.69, 1610, ucY - 45, 0), nokta(.85, 1440, 805, -40), nokta(1, x, y0, -72, boy),
    ], {duration:sureMs, easing:'ease-in-out', fill:'both'});
    const dur = () => {
      anim.cancel();
      tup.kutu.remove();
      simge.style.visibility = '';
      goster(seritY.kutu, true);
      ilkSikim = null;
    };
    let temas = false;
    ilkSikim = { dur, kare: () => {
      const t = anim.effect?.getComputedTiming().progress ?? 1;
      if (t >= 1) { dur(); return; }
      tup.goster(t >= .46 && t < .63 ? DISLER.macunSikik[i] : DISLER.macun[i]);
      if (!temas && t >= .46) { temas = true; ses('d-fist', .6); goster(seritY.kutu, true); }
    } };
  };
  const macunaGec = () => {
    // Çantaya konmuş son tüp ilk damlayı verir. Kalan şeridi çocuk
    // tamamlar. Başka tüpe geçilirse yalnız eski tadın şeridi silinir.
    if (hazirTat >= 0) {
      tat = hazirTat;
      macunYolu = Math.ceil(Z.macun / 3);
      seritY.goster(DISLER.serit[tat][0]);
      tatIsareti();
      ilkDamla(tat);
    } else dokMacun.forEach((b, i) => setTimeout(() => ziplat(b), sure(i * 90)));
    gec('macun');
  };
  // ——————————————————————————— uzatma · Kino'nun dişi (veri.ts → KINO_DIS; çizimler gelmedikçe atlanır)
  // Ağız katmanı ve dokunma düğmesi Kino'nun yakın plan kutusunun içinde: iPad'deki alt payla ve zıplamalarla birlikte gezer.
  const kinoKutu = I.kinoYakin;
  const kinoDisVar = !kontrol && !!kinoKutu && !!I.adres(KINO_DIS.ac) && !!I.adres(KINO_DIS.gidik);
  let kinoDis = 0, kinoDisAcik = false;
  const kinoAgizY = kinoDisVar ? yigin([KINO_DIS.ac, KINO_DIS.gidik], 'ds-kino-agiz') : null;
  const kinoDisDugme = el('button', 'ds-kino-dis-dugme'); kinoDisDugme.type = 'button'; kinoDisDugme.setAttribute('aria-label', 'Kino\'nun dişleri'); kinoDisDugme.hidden = true;
  { const [tg, ty] = KINO_DIS.tuval, [dg, dy] = KINO_DIS.dugme; Object.assign(kinoDisDugme.style, { left: `${((KINO_DIS.agiz.x - dg / 2) / tg) * 100}%`, top: `${((KINO_DIS.agiz.y - dy / 2) / ty) * 100}%`, width: `${(dg / tg) * 100}%`, height: `${(dy / ty) * 100}%` }); }
  if (kinoDisVar && kinoKutu && kinoAgizY) kinoKutu.append(kinoAgizY.kutu, kinoDisDugme);
  function kinoDisBaslat() {
    kinoDisAcik = true; kinoAgizY?.goster(KINO_DIS.ac); kinoKutu?.classList.add('ds-kino-dis');
    hop(kinoKutu ?? undefined, 18, 240); soyle('kn-dis');
    setTimeout(() => { if (!I.calisiyor()) return; kinoDisDugme.hidden = false; ziplat(kinoDisDugme); }, sure(600));
  }
  kinoDisDugme.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || kinoDisDugme.hidden || !kinoDisAcik) return;
    e.stopPropagation(); kinoDis++;
    kinoAgizY?.goster(KINO_DIS.gidik); ses('e-hihi', 0.6, 1.2); ses('e-tingir', 0.5, notaHizi(kinoDis + 2));
    hop(basY.kutu, 8, 180); kikirKalan = 600; setTimeout(() => ses('z-kikir', 0.5, 1.1), sure(160));
    setTimeout(() => { if (kinoDisAcik) kinoAgizY?.goster(KINO_DIS.ac); }, sure(520));
    if (kinoDis >= KINO_DIS.dokunma) {
      kinoDisDugme.hidden = true; soyle('kn-dis-hi');
      setTimeout(() => { if (!I.calisiyor()) return; kinoDisAcik = false; kinoKutu?.classList.remove('ds-kino-dis'); macunaGec(); }, sure(1200));
    }
  });
  disAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'say') return;
    const d = disBul(I.noktaya(e));
    if (d < 0) return;
    const p = disYeri(d);
    if (sayilan.has(d)) {
      // sayılmış dişe yeniden: diş hafifçe parlar, Mino "onu saydık!" diye kıkırdar (ceza yok)
      ses('e-tingir', 0.4, 0.8);
      const an = performance.now();
      if (an - tekrarAni > 700) { tekrarAni = an; void oynat([DISLER.disIsik[0]], p, 110, 130, KARE_MS.isik * 2); kikirKalan = 450; hop(basY.kutu, 5, 150); setTimeout(() => ses('e-hihi', 0.35, 1.3), sure(120)); }
      return;
    }
    sayilan.add(d);
    ses('e-tingir', 0.8, notaHizi(sayilan.size));
    void oynat(DISLER.disIsik, p, 150, 180, KARE_MS.isik);
    void oynat([DISLER.nota[sayilan.size % DISLER.nota.length]], { x: p.x, y: p.y - 90 }, 110, 110, KARE_MS.nota * 3, { kay: 150, kayX: (Math.random() - 0.5) * 120, don: (Math.random() - 0.5) * 40 });
    hop(basY.kutu, 6, 160); kinoTepki('sevin', 300, 8);
    if (sayilan.size === 3) soyle('mn-tin');
    if (sayilan.size >= Z.say) {
      disAlani.hidden = true;
      ses('e-cin', 0.6, 1.2); kinoTepki('sevin', 700, 24);
      setTimeout(() => { if (!I.calisiyor()) return; if (kinoDisVar) kinoDisBaslat(); else macunaGec(); }, sure(350));
    }
  });

  // ——————————————————————————— 7 · çalkala: şişik yanaklara sırayla dokun; sonunda kâseye "pfff"
  yanaklar.forEach((b, i) => b.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'calkala' || puf) return;
    // oyunda hangi yanağa basılırsa basılsın su öbür yanağa geçer; aynı yanağa basan çocuk takılmasın
    if (!TEST_MODU && calkala.son === i) i = 1 - i;
    const s = calkalaAdimi(calkala, i);
    if (!s.sayildi) { ses('e-tik', 0.5, 0.8); sasirKalan = 500; titret(basY.kutu); kinoTepki('sasir', 400, 8); return; }      // aynı yanak: su geçmez, Mino'nun gözleri büyür
    calkala = { sayi: s.sayi, son: s.son };
    basGoster(i ? B.sisikSag : B.sisikSol); yanakAni = performance.now();
    ses('d-blup', 0.9, 0.9 + (calkala.sayi % 2) * 0.2); hop(basY.kutu, 8, 160); kinoTepki('sevin', 300, 8);
    if (calkala.sayi >= Z.calkala) void puskurt();
  }));
  async function puskurt() {
    puf = true;
    for (const b of yanaklar) b.hidden = true;
    await new Promise(r => setTimeout(r, sure(260)));
    if (!I.calisiyor()) return;
    basGoster(B.puf); ses('d-likir', 1); soyle('mn-puf');
    void oynat(DURULAMA, { x: (AGIZ.merkez.x + KASE.agiz.x) / 2 + 60, y: (AGIZ.merkez.y + KASE.agiz.y) / 2 }, 500, 400, 65);
    kopuk.temizle();
    setTimeout(() => { kaseY.goster(DISLER.kase[1]); pop(kaseY.kutu, 180); }, sure(200));
    setTimeout(() => kaseY.goster(DISLER.kase[2]), sure(380));
    await new Promise(r => setTimeout(r, sure(520)));
    if (!I.calisiyor()) return;
    basGoster(B.acik); goster(disKati, true);
    kinoTepki('sevin', 700, 22);
    gec('ip'); ziplat(dokIp);
  }

  // ——————————————————————————— aletleri ele alma
  I.aletDugmesi(dokAyna, 'ayna', () => asama() === 'ayna');
  dokMacun.forEach((b, i) => I.aletDugmesi(b, 'macun-' + TATLAR[i], () => asama() === 'macun', () => { ilkSikim?.dur(); if (tat !== i) { tat = i; tatIsareti(); macunYolu = 0; goster(seritY.kutu, false); } }));
  I.aletDugmesi(fircaYer, 'firca', () => asama() === 'firca', () => { fircaYerY.kutu.classList.add('ds-yok'); goster(seritY.kutu, false); });
  I.aletDugmesi(dokBardak, 'bardak', () => asama() === 'su');
  I.aletDugmesi(dokIp, 'ip', () => asama() === 'ip');
  I.aletDugmesi(dokElAynasi, 'elAynasi', () => asama() === 'gulus');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  if (!kontrol) I.hangiAlet(DUSUNME_5[0], dokBardak, [dokIp, dokElAynasi], () => AGIZ.merkez, () => hop(basY.kutu, 8, 180));
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  if (!kontrol) I.hangiAlet(DUSUNME_5[1], dokAyna, [fircaYer], () => AGIZ.merkez, () => hop(basY.kutu, 8, 180));

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'gidik' ? [gidikAlani] : a === 'ayna' ? [dokAyna] : a === 'say' ? (kinoDisAcik ? [kinoDisDugme] : [disAlani]) : a === 'macun' ? (!TEST_MODU && tat >= 0 ? [dokMacun[tat]] : dokMacun) : a === 'firca' ? [fircaYer] : a === 'su' ? [dokBardak] : a === 'calkala' ? (TEST_MODU ? yanaklar : [yanaklar[calkala.son === 0 ? 1 : 0]]) : a === 'ip' ? [dokIp] : a === 'gulus' ? [dokElAynasi] : [];
  };

  /** kırıntı fırçayla süpürülür: yana savrulup düşer ve kaybolur (bir kez) */
  const kirintiSupur = (i: number) => {
    const r = kirintilar[i];
    if (r.classList.contains('ds-gitti')) return;
    kalan.delete(i);
    r.classList.add('ds-gitti');
    const yon = KIR[i].x < AGIZ.merkez.x ? -1 : 1;
    r.animate([{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: `${yon * 40}px -30px`, rotate: `${yon * 90}deg`, opacity: 1, offset: 0.35 }, { translate: `${yon * 70}px 120px`, rotate: `${yon * 220}deg`, opacity: 0 }], { duration: sure(520), easing: 'ease-in' });
  };
  /** bir diş temizlendi: bulaşığı tuvalden silinir, parlar; üstündeki kırıntı süpürülür */
  function disiTemizle(d: number) {
    const s = d < SIRA_DISI ? AGIZ.ust : AGIZ.alt, g = s.g / SIRA_DISI, x = s.sol + g * (d % SIRA_DISI);
    KIR.forEach((k, i) => { if (kirintiDisinda(k, d)) kirintiSupur(i); });
    kg.clearRect((x - 2) / 2, (s.ust - 14) / 2, (g + 4) / 2, (s.y + 28) / 2);
    void oynat([DISLER.disParilti[0], DISLER.disParilti[1]], disYeri(d), 120, 120, KARE_MS.parilti);
    ses('d-isilti', 0.45, 1 + temizSayisi(fircaYolu, Z.dis) * 0.05);
  }
  function fircaBitti(h: Tutulan) {
    I.birak(h);
    kg.clearRect(0, 0, kirli.width, kirli.height);
    setTimeout(() => goster(kirintiKati, false), sure(560));
    basGoster(B.acik);
    ses('e-cin', 0.6, 1.2); soyle('mn-kopuk'); kinoTepki('sevin', 800, 24);
    for (const b of [dokAyna, ...dokMacun]) b.hidden = true;
    if (kontrol) { for (const b of [dokElAynasi, dokYildiz]) { b.hidden = false; pop(b, 200); } gec('gulus'); ziplat(dokElAynasi); return; }
    for (const b of [dokBardak, dokIp, dokElAynasi, dokYildiz]) { b.hidden = false; pop(b, 200); }
    gec('su'); if (!I.soruAcik()) ziplat(dokBardak);
  }
  async function gulus(h: Tutulan) {
    bitti = true;
    elAynasiY.goster(DISLER.elAynasiParlak);
    goster(disKati, false);
    basGoster(B.gulen);
    ses('d-isilti', 1); soyle('mn-parlak'); kinoTepki('sevin', 900, 28);
    [0, 1, 2].forEach(i => setTimeout(() => void oynat(DISLER.disParilti, { x: AGIZ.merkez.x + (i - 1) * 150, y: AGIZ.merkez.y - 20 + (i % 2) * 40 }, 200, 200, KARE_MS.parilti), sure(i * 130)));
    [0, 1, 2].forEach(i => setTimeout(() => void oynat(DISLER.gulusKalp, { x: AGIZ.yuz.x + (i - 1) * 260, y: AGIZ.yuz.y - 260 }, 140, 140, KARE_MS.kalp, { kay: 150 }), sure(200 + i * 160)));
    await new Promise(r => setTimeout(r, sure(700)));
    if (!I.calisiyor()) return;
    I.birak(h);
    basGoster(B.poz); basSicra(220);
    await new Promise(r => setTimeout(r, sure(450)));
    if (!I.calisiyor()) return;
    gec('kutlama');
    void I.kutla();
  }

  // ——————————————————————————— her karede
  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number) {
    const a = asama();
    ilkSikim?.kare();
    kikirKalan = Math.max(0, kikirKalan - dt); sasirKalan = Math.max(0, sasirKalan - dt); burunKalan = Math.max(0, burunKalan - dt); kamasmaKalan = Math.max(0, kamasmaKalan - dt);
    if (burunKalan <= 0 && !burunMacun.classList.contains('ds-yok')) goster(burunMacun, false);
    // 1 · gıdık: parmak durunca söner; yüz orana göre
    if (a === 'gidik') { if (gidikId < 0) gidik = gidikAdimi(gidik, 0, dt, Z.gidik); basGoster(B[gidikPozu(gidik / Z.gidik, an)]); }
    // 2 · ağız aynası: ışık halkası ucu izler; altındaki kırıntı parlayıp belirir
    const aynada = !!h && h.ad === 'ayna' && a === 'ayna' && !!uc;
    goster(halkaY.kutu, aynada);
    if (aynada && uc && h) {
      aynaY.goster(DISLER.aynaIsik);
      halkaY.kutu.style.transform = `translate3d(${uc.x - 180}px, ${uc.y - 180}px, 0)`; halkaY.goster(DISLER.isikHalka[Math.floor(an / KARE_MS.halka) % 2]);
      KIR.forEach((k, i) => {
        if (bulunan[i] || Math.hypot(uc.x - k.x, uc.y - k.y) > AYNA_YARICAPI) return;
        bulunan[i] = true; kesif.push(i);
        kirintilar[i].classList.add('ds-bulundu'); pop(kirintilar[i], 220);
        void oynat(DISLER.kirintiParla, k, 170, 170, KARE_MS.parla);
        ses('d-isilti', 0.7, 1 + i * 0.08); kinoTepki('sevin', 400, 12);
        if (bulunan.filter(Boolean).length === 1) soyle('mn-kirinti');
        if (bulunan.every(Boolean)) setTimeout(() => { if (!I.calisiyor()) return; const t = I.tutulan(); if (t && t.ad === 'ayna') I.birak(t); if (kontrol || !TEST_MODU) { macunaGec(); return; } disAlani.hidden = false; gec('say'); soyle('kn-say'); }, sure(350));
      });
    } else if (aynaY.simdi() !== DISLER.ayna) aynaY.goster(DISLER.ayna);
    // yanlış hamle: ayna ışığı ağız yerine gözlere tutulursa Mino gözlerini kısar, kıkırdar, Kino şaşırır
    if (aynada && uc && yuzdeMi(uc) && uc.y < AGIZ.burun.y - 40 && an - kamasmaAni > 1400) {
      kamasmaAni = an; kamasmaKalan = 650; hop(basY.kutu, 6, 160);
      ses('e-hihi', 0.5, 1.35); kinoTepki('sasir', 500, 10);
    }
    // 4 · macun: tüp kılların üstünde gezdikçe şerit uzar; yüze sıkılırsa burna konar
    if (h && uc && a === 'macun' && h.ad.startsWith('macun-') && tat >= 0) {
      const ustunde = killardaMi(uc);
      tupY[tat].goster(ustunde && yol > 0.5 ? DISLER.macunSikik[tat] : DISLER.macun[tat]);
      if (ustunde && yol > 0.5) {
        macunYolu += Math.min(40, yol);
        const k = seritKademesi(macunYolu, Z.macun);
        if (k > 0) { goster(seritY.kutu, true); seritY.goster(DISLER.serit[tat][k - 1]); }
        if (an - macunSesi > 200) { macunSesi = an; ses('d-fist', 0.7, 1 + k * 0.1); }
        if (k >= 3) {
          I.birak(h);
          fircaYerY.goster(DISLER.fircaMacunlu[tat]); fircaElY.goster(DISLER.fircaMacunlu[tat]); goster(seritY.kutu, false);
          pop(fircaYer, 200); ses('e-cin', 0.5, 1.3); soyle('mn-macun'); kinoTepki('sevin', 600, 20);
          gec('firca');
        }
      } else if (yuzdeMi(uc) && yol > 6 && burunKalan <= 0) {
        // yanlış hamle: macun burna konar, Mino şaşırıp kıkırdar
        burunKalan = 1600; sasirKalan = 700; goster(burunMacun, true); pop(burunMacun, 180);
        ses('d-fist', 0.8, 1.4); soyle('mn-burun'); kinoTepki('sasir', 600, 14); ziplat(fircaYer);
      }
    }
    // 5 · fırçala: fırçanın geçtiği dişte yol birikir; köpük birikir, baloncuk yükselir
    if (h && uc && a === 'firca' && h.ad === 'firca') {
      if (!dilAsamasi) izGoster(an);
      const d = disBul(uc, 30);
      if (!dilAsamasi && d >= 0 && yol > 0.5) {
        if (fircaAdimi(fircaYolu, d, yol, Z.dis)) {
          disiTemizle(d);
          sonrakiIz = an + 700;
        } else if (fircaYolu[d] < Z.dis) {
          KIR.forEach((k, i) => {
            if (kalan.has(i) && kirintiDisinda(k, d)) kirintilar[i].style.scale = String(1 - .45 * fircaYolu[d] / Z.dis);
          });
        }
        kopukYolu += yol;
        if (kopukYolu > 46) { kopukYolu = 0; kopuk.ekle({ x: uc.x + (Math.random() - 0.5) * 60, y: uc.y + (Math.random() - 0.5) * 50 }, 96 + Math.random() * 54, (Math.random() - 0.5) * 50); }
        if (an - fircaSesi > 220) { fircaSesi = an; ses('d-fircala', 0.7, 0.95 + Math.random() * 0.15); kikirKalan = 500; }
        if (an - baloncukAni > 420) { baloncukAni = an; const q = { x: uc.x + (Math.random() - 0.5) * 160, y: uc.y - 40 }; void oynat([...DISLER.baloncuk, ...DISLER.baloncukPat], q, 110, 110, KARE_MS.baloncuk, { kay: 170, kayX: (Math.random() - 0.5) * 100 }); }
        if (kalan.size === 0 && temizSayisi(fircaYolu, Z.dis) >= Z.temiz) { if (Z.dil) { dilAsamasi = true; soyle('mn-aaa'); kinoTepki('sevin', 500, 14); } else fircaBitti(h); }
      } else if (!dilAsamasi && d < 0 && yol > 2 && (TEST_MODU || fircaYolu.some(x => x > 0)) && yuzdeMi(uc) && (TEST_MODU || Math.hypot((uc.x - AGIZ.merkez.x) / 390, (uc.y - AGIZ.merkez.y) / 270) < 1) && an - biyikAni > 900 && biyikSayisi < 4) {
        // yanlış hamle: fırça dişlerde değil, yüzde: köpükten bıyık kalır, Mino kıkırdar (köpük çalkalamada temizlenir)
        biyikAni = an; biyikSayisi++;
        kopuk.ekle({ x: uc.x, y: uc.y }, 84 + Math.random() * 30, (Math.random() - 0.5) * 50);
        kikirKalan = 600; titret(basY.kutu); ses('e-hihi', 0.55, 1.15 + Math.random() * 0.2); kinoTepki('sasir', 450, 10);
      } else if (dilAsamasi && Math.hypot(uc.x - AGIZ.dil.x, uc.y - (AGIZ.dil.y + 45)) <= AGIZ.dil.yaricap + 40 && yol > 0.5) {
        dilYolu += Math.min(50, yol);
        if (an - fircaSesi > 220) { fircaSesi = an; ses('d-fircala', 0.6, 1.2); kikirKalan = 500; }
        if (dilYolu >= DIL_YOLU) { dilAsamasi = false; fircaBitti(h); }
      }
    }
    // 6 · su: bardak ağzın yanında tutuldukça su akar, bardak boşalır, yanaklar şişer
    const suAkiyor = !!h && h.ad === 'bardak' && a === 'su' && !!uc && Math.hypot(uc.x - AGIZ.merkez.x, uc.y - (AGIZ.merkez.y - 260)) <= AGIZ_MENZILI;
    goster(suY.kutu, suAkiyor);
    if (suAkiyor && h) {
      suMs += dt;
      suY.goster(DISLER.bardakSu[Math.floor(an / KARE_MS.su) % DISLER.bardakSu.length]);
      const k = bardakKaresi(suMs / Z.su);
      if (k !== suKaresi) { suKaresi = k; bardakY.goster(DISLER.bardak[k]); ses('l-su', 0.6, 1 + k * 0.15); if (k === 1) soyle('mn-su'); }
      if (suMs >= Z.su) {
        I.birak(h); goster(suY.kutu, false);
        // ağız su dolu kapanır: köpük ağzın içinde kalır (açık ağız katmanı gibi yüzün üstünde asılı kalmasın); çalkalayıp tükürür
        goster(disKati, false); kopuk.temizle(); basGoster(B.sisik); basSicra(200); ses('p-sip', 0.8);
        calkala = calkalaBaslangici(); for (const b of yanaklar) b.hidden = false;
        gec('calkala'); yanaklar.forEach(ziplat);
      }
    }
    // 8 · ip: çubuk bir diş aralığında aşağı yukarı oynatılır; aralıktan minik kırıntı fırlar
    if (h && uc && a === 'ip' && h.ad === 'ip') {
      const g = aralikBul(uc, Z.aralik);
      ipY.goster(g >= 0 && !ipBiten[g] ? DISLER.ipGergin : DISLER.ip);
      if (g < 0 || ipBiten[g]) {
        ipAralik = -1; ipV = null;
        // yanlış hamle: ip dişlerin arasında değil, yanakta: gıdıklar
        if (g < 0 && yuzdeMi(uc) && yol > 4 && an - ipYanlisAni > 1000) { ipYanlisAni = an; kikirKalan = 450; titret(basY.kutu); ses('e-hihi', 0.45, 1.25); }
      }
      else {
        if (g !== ipAralik || !ipV) { ipAralik = g; ipV = ipBaslangici(uc.y); }
        const once = ipV.sayi; ipV = ipAdimi(ipV, uc.y);
        if (ipV.sayi > once) { ses('e-his', 0.6, 1.2 + ipV.sayi * 0.1); kikirKalan = 350; hop(basY.kutu, 5, 140); }
        if (ipV.sayi >= Z.vurus) {
          ipBiten[g] = true; ipV = null;
          const p = { x: ARALIKLAR[g].x, y: AGIZ.merkez.y };
          void oynat(DISLER.ipPit, p, 130, 130, KARE_MS.pit);
          void oynat([DISLER.kirinti[3]], p, 70, 70, 420, { kay: 220, kayX: (g % 2 ? 1 : -1) * 180, don: 240 });
          ses('e-pit', 0.9, 1 + g * 0.1); kinoTepki('sevin', 400, 12);
          if (ipBiten.filter(Boolean).length === 1) soyle('mn-ip');
          if (ipBiten.every(Boolean)) {
            I.birak(h);
            goster(disParlak, true); ses('e-cin', 0.6, 1.3); soyle('kn-aferin'); kinoTepki('sevin', 800, 24);
            gec('gulus'); ziplat(dokElAynasi);
          }
        }
      }
    }
    // 9 · gülüş: el aynası yüze tutulur
    if (h && uc && a === 'gulus' && h.ad === 'elAynasi' && !bitti) {
      const tutuyor = aynaYanindaMi(uc);
      yansima.classList.toggle('vk-gorunur', tutuyor);
      const yer = yakinAynaYani(uc);
      goster(aynaYeri.kutu, !tutuyor);
      if (!tutuyor) { aynaYeri.kutu.style.transform = `translate3d(${yer.x - 210}px, ${yer.y - 210}px, 0)`; aynaYeri.goster(DISLER.isikHalka[Math.floor(an / (KARE_MS.halka * 2)) % 2]); }
      if (tutuyor) { gulusMs += dt; basGoster(an % 2600 < 140 ? B.acikKirp : B.acikKikir); if (gulusMs >= Z.gulus) void gulus(h); }
    }
    // yüz: açık ağızlı adımlarda kıkırdama, şaşkınlık ve göz kırpma
    if (a === 'ayna' || a === 'say' || a === 'macun' || a === 'firca' || a === 'ip' || (a === 'gulus' && !bitti && !(h && h.ad === 'elAynasi' && uc && aynaYanindaMi(uc)))) {
      basGoster(kamasmaKalan > 0 ? B.acikKirp : sasirKalan > 0 ? B.acikSasir : dilAsamasi ? B.dil : kikirKalan > 0 ? B.acikKikir : an % 3400 < 140 ? B.acikKirp : canli(B.acik, a, an));
    } else if (a === 'calkala' && !puf) {
      if (sasirKalan > 0) basGoster(B.sisik);
      else if (!TEST_MODU && an - yanakAni > 900) basGoster(canli(B.sisik, a, an));   // ağzı su dolu beklerken suyu yanaktan yanağa gezdirir
    }
  }

  const durum = () => ({
    gidik: Math.round(gidik), bulunan: bulunan.filter(Boolean).length, sayilan: sayilan.size, tat, serit: seritKademesi(macunYolu, Z.macun), temiz: temizSayisi(fircaYolu, Z.dis), dil: dilAsamasi,
    su: Math.round(suMs), calkala: calkala.sayi, ip: ipBiten.filter(Boolean).length, gulus: Math.round(gulusMs), bas: basSimdi, kase: kaseY.simdi(), burun: !burunMacun.classList.contains('ds-yok'),
    hedef: Z, kamasma: kamasmaKalan > 0, biyik: biyikSayisi,
  });
  // gizli sürpriz (vaka/gizli.ts): yakın plandaki Kino'ya hızlı üç dokunuş → Kino döner; Mino kıkırdar, dişleri şarkı söyler
  const gizli = gizliKino(I, () => { ses('e-tingir', 0.8, 1.2); setTimeout(() => ses('e-tingir', 0.8, 1.45), 160); hop(basY.kutu, 12, 260); kikirKalan = 900; soyle('mn-tin'); });

  return {
    hazirlandi: (i: number) => { if (i > 0) hazirTat = i - 1; return i > 0; },
    yaklasinca: () => { if (kontrol) { agziAc(); return; } gidikAlani.hidden = false; gec('gidik'); ziplat(gidikAlani); },
    kare,
    kutlamaYeri: { x: AGIZ.yuz.x, y: AGIZ.yuz.y - 40 },
    siradaki,
    // Kino çocuğun yaptığını tekrar ettirmez. Kalan işi, tam o dişin
    // üstünde gösterir. Serbest seçimlerde çocuğun tercihine dokunmaz.
    ornek: () => {
      switch (asama()) {
        case 'gidik': return Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? 975 : 720, y: 825 }));
        case 'ayna': return KIR.filter((_, i) => !bulunan[i]);
        case 'say': return kinoDisAcik ? [] : [disYeri(fircaYolu.findIndex((_, i) => !sayilan.has(i)))];
        case 'macun': return [{ x: KILLAR.sol, y: KILLAR.y }, { x: KILLAR.sag, y: KILLAR.y }, { x: KILLAR.sol, y: KILLAR.y }, { x: KILLAR.sag, y: KILLAR.y }];
        case 'firca': {
          if (dilAsamasi) return [-33, 33, -33, 33].map(dx => ({ x: AGIZ.dil.x + dx, y: AGIZ.dil.y }));
          // bir dokunuşta bütün dişler: üst sıra soldan sağa, alt sıra sağdan sola
          const ust = fircaYolu.map((_, d) => d).filter(d => d < SIRA_DISI), alt = fircaYolu.map((_, d) => d).filter(d => d >= SIRA_DISI).reverse();
          return [...ust, ...alt].filter(d => fircaYolu[d] < Z.dis).map(disYeri).flatMap(p => [-30, 30, -30, 30].map(dx => ({ x: p.x + dx, y: p.y })));
        }
        case 'su': return [{ x: AGIZ.merkez.x, y: AGIZ.merkez.y - 200 }];
        // yanağa yalnız dokunulur: örnek yol yok
        case 'calkala': return [];
        case 'ip': {
          return ARALIKLAR.filter((_, i) => i < ipBiten.length && !ipBiten[i]).flatMap(p => Array.from({ length: Z.vurus + 3 }, (_, i) => ({ x: p.x, y: p.y + (i % 2 ? 50 : -50) })));
        }
        case 'gulus': return [AYNA_YANI[1]];
        default: return [];
      }
    },
    ornekBekleme: () => (asama() === 'su' ? Z.su + 700 : asama() === 'gulus' ? Z.gulus + 700 : 500),
    kinoSasirsin: () => sasirKalan > 0,
    bosDokunus: (p: Nokta) => { if (yuzdeMi(p)) { hop(basY.kutu, 8, 200); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan) => {
      if (t.ad.startsWith('macun-') && tat >= 0) tupY[tat].goster(DISLER.macun[tat]);
      if (t.ad === 'firca') { fircaYerY.kutu.classList.remove('ds-yok'); }
      if (t.ad === 'ip') { ipY.goster(DISLER.ip); ipV = null; ipAralik = -1; }
      if (t.ad === 'elAynasi') yansima.classList.remove('vk-gorunur');
      return false;
    },
    test: {
      kontrol: () => kontrol,
      gizli: () => gizli.sayi(),
      durum,
      gidikYeri: () => I.ekrana({ x: AGIZ.gidik.x, y: AGIZ.gidik.y }), kirinti: (i: number) => I.ekrana(KIR[i]), dis: (i: number) => I.ekrana(disYeri(i)),
      killar: () => [I.ekrana({ x: KILLAR.sol, y: KILLAR.y }), I.ekrana({ x: KILLAR.sag, y: KILLAR.y })], firca: () => I.ekrana(HAVLU.firca), burun: () => I.ekrana(AGIZ.burun),
      agiz: () => I.ekrana({ x: AGIZ.merkez.x, y: AGIZ.merkez.y - 260 }), dil: () => I.ekrana({ x: AGIZ.dil.x, y: AGIZ.dil.y + 45 }), yanak: (i: number) => I.ekrana(AGIZ.yanak[i]),
      aralik: (i: number) => I.ekrana({ x: ARALIKLAR[i].x, y: AGIZ.merkez.y }), yuz: () => I.ekrana(AYNA_YANI[0]),
      goz: () => I.ekrana({ x: AGIZ.yuz.x, y: AGIZ.burun.y - 140 }), yanakYuz: () => I.ekrana({ x: AGIZ.yuz.x - 300, y: AGIZ.burun.y + 40 }),
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
