// Minik Doktor · Y11 "Zıpzıp'ın Hıçkırığı" (sekiz adım; veri.ts başındaki senaryo). İskelet (masa, kamera, aletler, kapanış)
// vaka-kit'te; burada yakın planın katmanları, hıçkırık saati, el hareketleri ve Zıpzıp'ın tepkileri.
// Çizimler Astra'dan (Paket Doktor-Y11, assets/doktor/hickirik/; defter ve damga Dikenli Pati'den paylaşılır).
// Biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok (geliştirmede ?taslak ile geçici çizimler).
import { onYukleyici } from '../vaka-kit/onyukle';
import { dur } from '../vaka-kit/ornek';
import { cesitKur, tohumVerildi } from '../vaka-kit/cesit';
import './hickirik.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { canliBekleme } from '../vaka-kit/canli-bekleme';
import { cevir } from '../../../src/dil';
import { DEFTER } from '../vaka/a1';
import { ELDE_OLCEK, YAKIN as Y1_YAKIN } from '../vaka/veri';
import type { Simge } from '../vaka-kit/yerlesim';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { bekle, eksikCizimleri, el, hop, koy, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import { rafaKoy } from '../vaka-kit/masa-fonu';
import duvarPencere from '../../../assets/doktor/vaka/duvar-pencere.webp?url';
import duvarSaat from '../../../assets/doktor/vaka/duvar-saat.webp?url';
import {
  ALETLER, BALON_HIZI, BALON_OTURMA_MS, BALON_YOLU, EFEKT, EFEKTLER, HIK_TINI, HASTA_DUGMESI, HIK, HIK_DOSYALAR, KAPANIS, KARE_MS, MASA, PAYLASILAN, SES_ADLARI, YAKIN, ZORLUK, soyleyis,
  agizdaMi, balonAdimi, balonKaresi, burundaMi, gidikAdimi, gizliDokunus, gogusteMi, karindaMi, kupaKaresi, sonrakiHik, suAdimi, suBaslangici,
  type Asama, hickirikCesitSec,
  DUSUNME_5, SAYMA_5, SAYMA_ADET, SAYMA_YERLERI,
} from './veri';

const KINO_HICKIRIK = Array.from({ length: 9 }, (_, i) => `kino-nefes-${i}`);
const [toplan, egil, ters, otur, selam] = HIK.masaSon;
const TAKLA = [toplan, 'zz-masa-takla-ara-0', egil, 'zz-masa-takla-ara-1', ters,
  'zz-masa-takla-ara-2', 'zz-masa-takla-ara-3', otur, selam];
// Tişört takla boyunca ters döner. Yıldızın merkezi her çizimin 1000 × 940 tuvalinde.
const YILDIZ = {
  [HIK.masaSevinc[0]]: { x: 566, y: 598 }, [HIK.masaSevinc[1]]: { x: 564, y: 541 },
  [toplan]: { x: 581, y: 529 }, 'zz-masa-takla-ara-0': { x: 501, y: 504 },
  [egil]: { x: 427, y: 422 }, 'zz-masa-takla-ara-1': { x: 437, y: 425 },
  [ters]: { x: 539, y: 354 }, 'zz-masa-takla-ara-2': { x: 602, y: 513 },
  'zz-masa-takla-ara-3': { x: 538, y: 652 }, [otur]: { x: 538, y: 646 },
  [selam]: { x: 540, y: 648 },
};
const OYUN_DOSYALARI = [...new Set([...HIK_DOSYALAR, ...KINO_HICKIRIK, ...TAKLA])];

/** bekleme odası için: çizimi gelmemiş vaka sıraya girmez */
export const eksikCizimler = (): string[] => eksikCizimleri('hickirik', OYUN_DOSYALARI, PAYLASILAN);

/** şerit ve çantadaki aletlerin simgeleri (yerlesim.ts). Ölçüler çizimler gelince dolu kutudan yeniden ölçülür. */
const SIMGELER: Readonly<Record<string, Simge>> = {
  'hik-steto': { tuval: [600, 600], dolu: [84, 6, 515, 599], aci: 180 },
  'kupa-dolu': { tuval: [600, 600], dolu: [90, 120, 520, 520] },
  'balon-0': { tuval: [600, 600], dolu: [170, 140, 430, 580], aci: -30 },
  tuy: { tuval: [600, 600], dolu: [80, 60, 520, 540], aci: -40 },
};
/** test ve kayıt kipinde hıçkırık daha sık gelir (spec beklemesin) */
const HIK_HIZI = TEST_MODU ? 0.25 : 1;

const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'hickirik', klasor: 'hickirik', dusunme: DUSUNME_5, sayma: SAYMA_5, dosyalar: OYUN_DOSYALARI, paylasilan: PAYLASILAN,
    simgeler: SIMGELER,
    hasta: { ad: 'Zıpzıp', kutu: MASA.zipzip, bekleme: [HIK.masaBekle[0], HIK.masaBekle[1]], kirp: HIK.masaKirp, sevinc: [HIK.masaSevinc[0], HIK.masaSevinc[1]],
      son: TAKLA, sonKareMs: 90, yildizNoktalari: YILDIZ,
      dokunma: MASA.agiz, dugme: HASTA_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [HIK.steto, HIK.kupa[0], HIK.balon[0], HIK.tuy], seritAletleri: [HIK.steto, HIK.kupa[0], HIK.balon[0]],
    yakinFon: HIK.fon, kenaraKadar: true,
    sesler: [...SES_ADLARI, ...EFEKTLER],
    // her oynayışta değişen söyleyiş (ilki ya da ikincisi; test kipinde hep ilki)
    sozler: { giris: soz('zh-merhaba'), canta: soz('zh-canta'), son: soz('zh-son') },
    kapanis: KAPANIS,
  }, I => kurHickirik(I));
}

function kurHickirik(I: Iskelet) {
  // 14 Aralık: oyunda her çare bir kez: dinle · su · balon · böö · gıdık · son dinleme. Baloncuk patlatma ve defter yalnız akış testlerinde
  const Z = TEST_MODU ? ZORLUK[I.yas] : { ...ZORLUK[I.yas], yakala: 1, yudum: 3, nefes: 1, gidik: Math.min(700, ZORLUK[I.yas].gidik) };
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: string) => I.soyle(soz(ad));
  const B = HIK.bas;
  // ?tohum verilirse kitin tohumlu kaynağı; yoksa test kipinde eski sabit dizi (akış testleri aynı kalır), oyunda Math.random
  const rast = tohumVerildi() ? I.rast : TEST_MODU ? ((t = 7) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648)() : Math.random;
  // ——————————————————————————— her oynayışta değişen ayrıntılar
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const { ritim, kinoYani, balonRengi } = cesitKur('hickirik', r => hickirikCesitSec(r), rast, 3);
  const balonDolu = balonRengi === 'sari' ? HIK.balon[2] : balonRengi === 'mavi' ? HIK.balonRenk[0] : HIK.balonRenk[1];

  // ——————————————————————————— durum
  let sonrakiAn = 0, hikSayisi = 0, hikBasi = -1e9, hikKucuk = false;
  let yakalanan = 0, dinliyorAni = 0, sessizMs = 0, sonDinleBitti = false;
  let patlatilan = 0;
  let su = suBaslangici(), fissSayisi = 0, aceleSayisi = 0;
  let balon = { dolu: 0 }, nefes = 0, sonuyor = false, kacmaSayisi = 0, ucOnceY: number | null = null, balonAgizMs = 0, balonHiz = 0;
  let booOldu = false;
  let gidik = 0, gidikSesi = 0, hapsuAni = -1e9, hapsuSayisi = 0;
  let cikartmaYapisti = false, damgaBasildi = false, defterBitti = false;
  let gizliAnlar: number[] = [], kinoHikliyor = false;
  let ozelYuz = '', ozelSon = 0, basSimdi = '';

  // ——————————————————————————— yakın plan katmanları (fonun üstünde, alttan üste)
  const y = I.yakin;
  // iPad 4:3 yakın planda üst duvar boş kalmasın: klinik odasının penceresi ve saati
  rafaKoy(y, [[duvarPencere, { sol: 270, ust: -180, g: 270, y: 280 }], [duvarSaat, { sol: 1580, ust: -190, g: 270, y: 280 }]], 'vk-duvar-esya');
  const basY = yigin(Object.values(B), 'vk-fon vk-tam vk-soluk');
  basY.kutu.style.transformOrigin = '860px 1100px';
  const basGoster = (ad: string) => { if (ad !== basSimdi) { basSimdi = ad; basY.goster(ad); } };
  const canli = canliBekleme<string>({ [B.yakin]: [[B.yakin, 2100], [B.bekle, 1000], [B.yakin, 1300], [B.utangac, 1000]] }, B.ohh, () => hop(basY.kutu, 14, 280));
  const yuz = (ad: string, ms: number) => { ozelYuz = ad; ozelSon = performance.now() + sure(ms); basGoster(ad); };
  const baloncukKati = el('div', 'vk-katman hk-baloncuklar');
  // Kino omzunun arkasından bakar (sol ya da sağ: her oynayışta değişir)
  const sakli = el('button', 'vk-katman hk-sakli hk-yok'); sakli.type = 'button'; sakli.setAttribute('aria-label', 'Saklanan Kino'); koy(sakli, YAKIN.sakli[kinoYani]);
  const sakliY = yigin([HIK.kinoSakli[kinoYani], HIK.kinoBoo], 'vk-tam'); sakli.append(sakliY.kutu);
  // defter: Dikenli Pati'nin Zıpzıp sayfası; yeni çıkartma tabakanın ilk hücresinde, damga yastığında
  const defter = el('div', 'vk-katman hk-defter hk-yok'); koy(defter, YAKIN.defter);
  defter.append(resim('defter-fon', 'vk-fon'));
  const yuva = DEFTER.yuvalar[1];
  const cikartmaKaynak = el('button', 'vk-katman hk-kaynak'); cikartmaKaynak.type = 'button'; cikartmaKaynak.setAttribute('aria-label', 'Hıçkırık çıkartması');
  ortala(cikartmaKaynak, DEFTER.tabaka[0], DEFTER.hucre, DEFTER.hucre); cikartmaKaynak.append(resim(HIK.cikartma, 'vk-tam'));
  const yapisan = resim(HIK.cikartma, 'vk-katman hk-yok'); ortala(yapisan, yuva, DEFTER.yuvaCapi, DEFTER.yuvaCapi);
  const damgaKaynak = el('button', 'vk-katman hk-kaynak'); damgaKaynak.type = 'button'; damgaKaynak.setAttribute('aria-label', 'Damga');
  ortala(damgaKaynak, DEFTER.damgaYeri, DEFTER.damgaBoyu, DEFTER.damgaBoyu); damgaKaynak.append(resim('damga', 'vk-tam'));
  const iz = resim('damga-izi', 'vk-katman hk-yok');
  defter.append(cikartmaKaynak, yapisan, iz, damgaKaynak);
  // Baloncuk, parmakla aynı mesafeyi yükselir. İlk harekette yönü kendisi gösterir.
  const nefesYolu = el('div', 'vk-katman hk-nefes-yolu');
  nefesYolu.hidden = true;
  nefesYolu.setAttribute('aria-hidden', 'true');
  koy(nefesYolu, { sol: 1340, ust: YAKIN.agiz.y - BALON_YOLU, g: 80, y: BALON_YOLU });
  const nefesIsareti = resim(HIK.hikBalon[2], 'hk-nefes-isareti');
  nefesYolu.append(nefesIsareti);
  y.append(sakli, basY.kutu, baloncukKati, nefesYolu, defter);
  // Kino'nun üstüne binen kareler (ıslanma, gizli hıçkırık): yakın plandaki Kino'nun kutusunun içinde
  const kinoUst = I.kinoYakin ? yigin([...HIK.kinoIslak, ...KINO_HICKIRIK], 'vk-tam hk-kino-ust hk-yok') : null;
  if (kinoUst && I.kinoYakin) I.kinoYakin.append(kinoUst.kutu);

  // şerit: stetoskop, kupa, balon, tüy; Dikenli Pati'deki gibi dördü de baştan sona yuvasında (sırası gelmeyene dokununca sallanır)
  const dokSteto = I.dokDugmesi(0, HIK.steto, 'Stetoskop');
  const dokKupa = I.dokDugmesi(1, HIK.kupa[0], 'Su kupası'), dokBalon = I.dokDugmesi(2, HIK.balon[0], 'Balon'), dokTuy = I.dokDugmesi(3, HIK.tuy, cevir('Tüy', 'Feather'));
  // eldeki aletler
  const stetoY = yigin([HIK.steto, HIK.stetoDinle], 'vk-alet-yigin');
  const kupaY = yigin(HIK.kupa, 'vk-alet-yigin');
  const balonY = yigin([...HIK.balon, balonDolu, HIK.balonSon], 'vk-alet-yigin');
  const tuyY = yigin([HIK.tuy, HIK.tuyEgik], 'vk-alet-yigin');
  const cikartmaElY = yigin([HIK.cikartma], 'vk-alet-yigin');
  const damgaElY = yigin(['damga', 'damga-basili'], 'vk-alet-yigin');
  I.aletEkle('steto', ALETLER.steto, [stetoY.kutu], HIK.steto);
  I.aletEkle('kupa', ALETLER.kupa, [kupaY.kutu], HIK.kupa[0]);
  I.aletEkle('balon', ALETLER.balon, [balonY.kutu], HIK.balon[0]);
  I.aletEkle('tuy', ALETLER.tuy, [tuyY.kutu], HIK.tuy);
  I.aletEkle('cikartma', ALETLER.cikartma, [cikartmaElY.kutu], HIK.cikartma);
  I.aletEkle('damga', ALETLER.damga, [damgaElY.kutu], 'damga');

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => I.asamaGec(a);
  const goster = (e: HTMLElement, acik: boolean) => e.classList.toggle('hk-yok', !acik);
  // Kino ışınlanmaz: bir yerde çömelir, öbür yerde doğrulur
  const comel = (e: HTMLElement, in_: boolean) => e.animate(in_ ? [{ translate: '0 0' }, { translate: '0 115%' }] : [{ translate: '0 115%' }, { translate: '0 -3%', offset: 0.75 }, { translate: '0 0' }],
    { duration: sure(in_ ? 200 : 340), easing: in_ ? 'cubic-bezier(.5,0,.9,.5)' : 'cubic-bezier(.2,.8,.4,1)', fill: in_ ? 'forwards' : 'none' });
  function kinoSaklan(saklan: boolean) {
    const kose = I.kinoYakin, giden = saklan ? kose : sakli, gelen = saklan ? sakli : kose;
    const bitir = () => { if (saklan) { if (kose) kose.style.visibility = 'hidden'; } else goster(sakli, false); };
    const gelsin = () => { if (!gelen) return; if (saklan) goster(sakli, true); else gelen.style.visibility = ''; comel(gelen, false); };
    if (!giden) { bitir(); gelsin(); return; }
    const c = comel(giden, true);
    void c.finished.then(() => { bitir(); c.cancel(); gelsin(); }, () => { bitir(); gelsin(); });
  }

  // ——————————————————————————— hıçkırık
  /** bir "hık!": baş üç karede sıkışıp havalanır ve iner, ağzından bir baloncuk çıkıp başın sağ üstüne yükselir */
  function hik(kucuk = false) {
    const an = performance.now();
    hikSayisi++; hikBasi = an; hikKucuk = kucuk;
    ses(EFEKT.hik, kucuk ? 0.45 : 0.9, kucuk ? 1.25 : HIK_TINI[ritim.tini] + rast() * 0.06);
    hop(basY.kutu, kucuk ? 8 : 30, kucuk ? 180 : 300);
    if (!kucuk) baloncukCikar();
    // dinleme: başlık göğüsteyken olan hık yakalanır
    const h = I.tutulan();
    if (h && h.ad === 'steto' && asama() === 'dinle') {
      const uc = I.ucNoktasi(h);
      if (gogusteMi(uc)) {
        yakalanan++; dinliyorAni = an + 300;   // büyük kalp çıkarken küçük "tık tık" kalbi üstüne binmez
        void oynat([HIK.kalpHik], YAKIN.kalpHikYeri, 190, 190, 420, { kay: 120 });
        void oynat([HIK.notaHik], YAKIN.notaYeri, 120, 120, 500, { kay: 160, kayX: -90 });
        stetoY.kutu.animate([{ translate: '0 0' }, { translate: '0 -26px', offset: 0.35 }, { translate: '0 0' }], { duration: sure(300), easing: 'ease-out' });
        ses('e-cin', 0.5, 1.1 + yakalanan * 0.08); kinoTepki('sevin', 400, 14);
        if (yakalanan >= Z.yakala) setTimeout(() => { if (!I.calisiyor()) return; const t = I.tutulan(); if (t && t.ad === 'steto') I.birak(t); if (TEST_MODU) gec('baloncuk'); else { gec('su'); ziplat(dokKupa); } }, sure(420));
        return;
      }
    }
    kinoTepki('sasir', 300, 8);
  }
  /** hık baloncuğu: yuvarlak, kuyruksuz; yükselir, sallanır; "baloncuk" adımında dokununca patlar */
  /** gx: çizildiği yatay yer (sallanmayla); sabit: 5+ sayımında asılı kaldığı yer (patlatılana dek orada durur) */
  interface Baloncuk { b: HTMLButtonElement; x: number; y: number; gx: number; t0: number; salla: number; ms: number; sabit?: Nokta }
  const baloncuklar: Baloncuk[] = [];
  /** ağızdan çıkış: baloncuk bu sürede ağızdan başın yanına dolanır ve dörtte birden tam boya büyür */
  const CIKIS_MS = 750;
  const cikisOrani = (k: Baloncuk, an: number): number => Math.min(1, Math.max(0, (an - k.t0) / CIKIS_MS));
  function baloncukCikar(): Baloncuk {
    const boy = 150 + Math.round(rast() * 70);
    const b = el('button', 'vk-katman hk-baloncuk'); b.type = 'button'; b.setAttribute('aria-label', 'Hık baloncuğu');
    b.append(resim(HIK.hikBalon[Math.floor(rast() * HIK.hikBalon.length) % HIK.hikBalon.length], 'vk-tam'));
    b.style.width = b.style.height = boy + 'px';
    const x = YAKIN.balonCikis.x + (rast() - 0.5) * 120;
    const k: Baloncuk = { b, x, y: YAKIN.agiz.y, gx: YAKIN.agiz.x, t0: performance.now(), salla: 30 + rast() * 40, ms: 3600 };
    b.addEventListener('pointerdown', e => { if (e.button !== 0 || asama() !== 'baloncuk' || I.tutulan()) return; e.stopPropagation(); patlat(k); });
    // pop ve ipucu transform ile ölçeklenir. Konum ayrı kalsın, ilk karede de
    // baloncuk ve dokunma alanı ağızdan başlasın.
    b.style.scale = '.25';
    b.style.translate = `${k.gx - boy / 2}px ${k.y - boy / 2}px`;
    baloncukKati.append(b); baloncuklar.push(k);
    pop(b, 200);
    return k;
  }
  function patlat(k: Baloncuk) {
    const i = baloncuklar.indexOf(k); if (i < 0) return;
    baloncuklar.splice(i, 1); k.b.remove();
    void oynat(HIK.hikBalonPat, { x: k.gx, y: k.y }, 220, 220, KARE_MS.pat);
    patlatilan++;
    ses(EFEKT.pat, 0.9, 0.9 + patlatilan * 0.08); kinoTepki('sevin', 300, 10);
    if (patlatilan === 1) soyle('zh-kikir');
    if (patlatilan >= Z.baloncuk && asama() === 'baloncuk') {
      ses('e-cin', 0.6, 1.2); kinoTepki('sevin', 700, 22);
      gec('su'); if (!I.soruAcik()) ziplat(dokKupa);
    }
  }

  // ——————————————————————————— 5 · Kino'nun şakası: omzun arkasından bakan Kino'ya dokununca "Böö!"
  sakli.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'sakla' || booOldu) return;
    booOldu = true; void boo();
  });
  async function boo() {
    sakliY.goster(HIK.kinoBoo); sakliY.kutu.animate([{ translate: '0 6%' }, { translate: '0 -5%', offset: 0.5 }, { translate: '0 0' }], { duration: sure(260), easing: 'ease-out' });
    soyle('kh-boo'); ses('e-vuu', 0.6, 1.5);
    yuz(B.boo, 800); basY.kutu.animate([{ translate: '0 0' }, { translate: '0 -90px', offset: 0.3 }, { translate: '0 -70px', offset: 0.6 }, { translate: '0 0' }], { duration: sure(780), easing: 'ease-out' });
    kinoTepki('sevin', 900, 24);
    await bekle(820); if (!I.calisiyor()) return;
    kinoSaklan(false);
    for (const k of [B.kahkaha0, B.kahkaha1, B.kahkaha2, B.kahkaha1]) { yuz(k, 260); await bekle(220); if (!I.calisiyor()) return; }
    soyle('zh-kikir');
    await bekle(500); if (!I.calisiyor()) return;
    hik(true);                                                   // hıçkırık bir an durur… ve minik bir "hık" daha
    kinoTepki('sasir', 600, 12);
    await bekle(600); if (!I.calisiyor()) return;
    gec('gidik'); ziplat(dokTuy);
  }

  // ——————————————————————————— Kino'nun gizli hıçkırığı: yakın plandaki Kino'ya hızlı üç dokunuş
  const kinoKutusu = Y1_YAKIN.kino;
  I.sahne.addEventListener('pointerdown', e => {
    if (!kinoUst || kinoHikliyor || asama() === 'sakla' || asama() === 'defter' || asama() === 'giris' || asama() === 'canta') return;
    const p = I.noktaya(e);
    if (p.x < kinoKutusu.sol || p.x > kinoKutusu.sol + kinoKutusu.g || p.y < kinoKutusu.ust || p.y > kinoKutusu.ust + kinoKutusu.y) return;
    const g = gizliDokunus(gizliAnlar, performance.now()); gizliAnlar = g.anlar;
    if (g.tetik) void kinoHiksin();
  }, { signal: I.iptal });
  async function kinoHiksin() {
    if (!kinoUst) return;
    kinoHikliyor = true; goster(kinoUst.kutu, true);
    for (let i = 0; i < 3; i++) {
      const ilk = i * 3;
      kinoUst.goster(KINO_HICKIRIK[ilk]); soyle('kh-hik'); ses(EFEKT.hik, 0.6, 1.3 + i * 0.08);
      if (I.kinoYakin) hop(I.kinoYakin, 24, 260);
      // Ses aralığı 520 ms kalır. Kulağın yükselmesi ve inişi aynı vuruşun içinde.
      const aralar = [100, 200].map((ms, j) => setTimeout(() => {
        if (I.calisiyor()) kinoUst.goster(KINO_HICKIRIK[ilk + j + 1]);
      }, sure(ms)));
      await bekle(520);
      aralar.forEach(clearTimeout);
      if (!I.calisiyor()) return;
    }
    goster(kinoUst.kutu, false); kinoHikliyor = false;
    yuz(B.kahkaha1, 700); soyle('zh-kikir');
  }

  // ——————————————————————————— aletleri ele alma
  I.aletDugmesi(dokSteto, 'steto', () => asama() === 'dinle' || asama() === 'sondinle');
  I.aletDugmesi(dokKupa, 'kupa', () => asama() === 'su');
  // Hızlı bir çekip geri getirme iki çizim karesinin arasına sığabilir.
  // Aynı parmağın dudaktan ayrıldığı anda yudum süresini sıfırla.
  const kupayiAyir = () => {
    if (su.agizda > 0) su = suAdimi(su, false, 0, performance.now()).s;
  };
  window.addEventListener('pointermove', e => {
    const t = I.tutulan();
    if (t?.ad !== 'kupa' || t.id !== e.pointerId || !su.agizda) return;
    const uc = I.ucNoktasi({ ...t, parmak: I.noktaya(e) });
    if (!agizdaMi(uc)) kupayiAyir();
  }, { signal: I.iptal });
  I.aletDugmesi(dokBalon, 'balon', () => asama() === 'balon');
  I.aletDugmesi(dokTuy, 'tuy', () => asama() === 'gidik');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokKupa, [dokBalon, dokTuy], () => YAKIN.agiz, () => hop(basY.kutu, 8, 180));
  // 5+ sayma (vaka-kit/sayma.ts): baloncuk adımı başlarken dört hık art arda; dört baloncuk başın çevresinde asılı kalır, önce sayılır
  let sayilacak: Baloncuk[] | null = null;
  I.sayma(SAYMA_5[0], () => {
    if (!sayilacak) {
      for (const k of baloncuklar.splice(0)) k.b.remove();   // yükselmekte olanlar söner: sayılacak yalnız asılı dört baloncuk
      sayilacak = SAYMA_YERLERI.slice(0, SAYMA_ADET).map(p => { const k = baloncukCikar(); k.sabit = p; return k; });
      sayilacak.forEach((_, i) => setTimeout(() => { if (I.calisiyor()) { ses(EFEKT.hik, 0.9, HIK_TINI[ritim.tini] + i * 0.03); hop(basY.kutu, 30, 300); } }, sure(i * 300)));
    }
    return sayilacak.map(k => ({ ortasi: k.sabit!, yaricap: parseFloat(k.b.style.width) / 2 + 12 }));
  }, () => hop(basY.kutu, 8, 160));
  I.aletDugmesi(cikartmaKaynak, 'cikartma', () => asama() === 'defter' && !cikartmaYapisti, () => cikartmaKaynak.classList.add('hk-alindi'));
  I.aletDugmesi(damgaKaynak, 'damga', () => asama() === 'defter' && cikartmaYapisti && !damgaBasildi, () => damgaKaynak.classList.add('hk-alindi'));

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'dinle' || a === 'sondinle' ? [dokSteto] : a === 'baloncuk' ? baloncuklar.slice(-1).map(k => k.b) : a === 'su' ? [dokKupa] : a === 'balon' ? [dokBalon]
      : a === 'sakla' ? [sakli] : a === 'gidik' ? [dokTuy] : a === 'defter' ? [cikartmaYapisti ? damgaKaynak : cikartmaKaynak] : [];
  };

  // ——————————————————————————— adım sonları
  function suBitti(h: Tutulan) {
    I.birak(h);     yuz(B.ohh, 700); ses('e-cin', 0.6, 1.2); kinoTepki('sevin', 700, 22);
    gec('balon'); ziplat(dokBalon); soyle('kh-yavas-nefes');
  }
  async function sonDinleBitir(h: Tutulan) {
    sonDinleBitti = true;
    I.birak(h);     yuz(B.sevinc, 1400); soyle('zh-gitti'); ses(EFEKT.konfeti, 0.9);
    [0, 1, 2].forEach(i => setTimeout(() => void oynat(HIK.konfeti, { x: 860 + (i - 1) * 380, y: 260 + (i % 2) * 60 }, 360, 360, KARE_MS.konfeti, { kay: -120 }), sure(i * 140)));
    parilti(YAKIN.agiz, 320); kinoTepki('sevin', 1000, 28);
    await bekle(1300); if (!I.calisiyor()) return;
    if (!TEST_MODU) { gec('kutlama'); void I.kutla(); return; }
    // defter: Kino ve şerit damga yastığını örtmesin diye gizlenir
    // İlk dokunuşta çıkartmanın hedefi açık sayfadaki yerinde kalsın.
    goster(defter, true);
    defter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure(240) });
    if (I.kinoYakin) I.kinoYakin.style.visibility = 'hidden';
    I.dok.style.visibility = 'hidden';
    gec('defter'); ziplat(cikartmaKaynak);
  }
  async function defterKapat() {
    defterBitti = true;
    await bekle(900); if (!I.calisiyor()) return;
    goster(defter, false);
    if (I.kinoYakin) I.kinoYakin.style.visibility = '';
    I.dok.style.visibility = '';
    // ikinci gizli sürpriz: son, minicik bir "hık" kaçar; Zıpzıp ağzını kapatır, ikisi güler
    await bekle(300); if (!I.calisiyor()) return;
    hik(true); yuz(B.agizKapa, 900);
    await bekle(500); if (!I.calisiyor()) return;
    soyle('zh-sonuncu'); kinoTepki('sevin', 800, 20);
    await bekle(900); if (!I.calisiyor()) return;
    gec('kutlama');
    void I.kutla();
  }

  // Parmak nefesin miktarını belirler. Balonun ağzı dudakta, gövdesi yüzün yanında kalır.
  function balonuAgizdaTut(h: Tutulan) {
    const x = YAKIN.agiz.x - h.a.uc[0] * h.a.g;
    const y = YAKIN.agiz.y - h.a.uc[1] * h.a.y;
    const donus = `rotate(108deg) scale(${ELDE_OLCEK})`;
    h.kutu.style.transform = `translate3d(${x}px, ${y}px, 0) ${donus}`;
    if (h.golge) h.golge.style.transform = `translate3d(${x + 18}px, ${y + 32}px, 0) ${donus}`;
  }

  // ——————————————————————————— her karede
  function kare(dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number) {
    const a = asama();
    // hıçkırık saati
    const sonraki = I.saymaAcik() ? null : sonrakiHik(ritim, a, rast);   // 5+ sayarken yeni hık yok
    if (sonraki === null) sonrakiAn = 0;
    else if (!sonrakiAn) sonrakiAn = an + sonraki * HIK_HIZI;
    else if (an >= sonrakiAn) { sonrakiAn = an + sonraki * HIK_HIZI; hik(); }
    // baloncuklar yükselir ve sallanır; tepeye varan söner
    for (const k of [...baloncuklar]) {
      const c = cikisOrani(k, an); k.b.style.scale = String(0.25 + 0.75 * c);
      if (k.sabit) {
        // 5+ sayım: asılı yerine süzülür ve patlatılana dek orada hafifçe sallanır
        const f = Math.min(1, dt / 160), w = parseFloat(k.b.style.width);
        k.gx += (k.sabit.x - k.gx) * f; k.y += (k.sabit.y - k.y) * f;
        const sx = k.gx + Math.sin(an / 520 + k.salla) * 6;
        k.b.style.translate = `${sx - w / 2}px ${k.y - w / 2}px`; k.b.style.opacity = '1';
        continue;
      }
      const t = Math.max(0, (an - k.t0 - CIKIS_MS) / k.ms);
      // yanağın dışından dolanır: göz ve yüz kapanmaz
      const yan = 1 - (1 - c) ** 2, yuk = c * c;
      const yy = YAKIN.agiz.y + (YAKIN.balonCikis.y - YAKIN.agiz.y) * yuk - t * 300, xx = YAKIN.agiz.x + (k.x - YAKIN.agiz.x) * yan + Math.sin(c * Math.PI) * 150 + Math.sin(t * Math.PI * 2) * k.salla;
      k.gx = xx;
      k.b.style.translate = `${xx - parseFloat(k.b.style.width) / 2}px ${yy - parseFloat(k.b.style.height) / 2}px`;
      k.y = yy;
      k.b.style.opacity = t > 0.8 ? String(Math.max(0, (1 - t) / 0.2)) : '1';
      if (t >= 1) { baloncuklar.splice(baloncuklar.indexOf(k), 1); k.b.remove(); }
    }

    // 1 · dinle ve 7 · son dinleme: başlık göğüsteyken kalp "tık tık"
    const dinliyor = !!h && h.ad === 'steto' && !!uc && gogusteMi(uc) && (a === 'dinle' || a === 'sondinle');
    stetoY.goster(dinliyor ? HIK.stetoDinle : HIK.steto);
    if (dinliyor && uc && an - dinliyorAni > 620) {
      dinliyorAni = an; ses(EFEKT.kalp, 0.6, 1);
      void oynat(HIK.kalpTik, YAKIN.kalpYeri, 130, 130, KARE_MS.kalp, { kay: 60 });
    }
    if (dinliyor && a === 'sondinle' && h && !sonDinleBitti) {
      sessizMs += dt; yuz(B.bekle, 200);
      if (sessizMs >= Z.sonDinle) void sonDinleBitir(h);
    }

    // 3 · su: kupa ağza kısa kısa götürülür
    if (h && uc && a === 'su' && h.ad === 'kupa') {
      const r = suAdimi(su, agizdaMi(uc), dt, an);
      // oyunda kupa ağızda tutulsa da yudum yudum içilir: çekip geri getirme kuralı ve burundan "fışş" yok
      su = !TEST_MODU && r.olay === 'yudum' ? { ...r.s, agizda: -450, sayildi: false, sonYudum: -1e9 } : r.s;
      if (r.olay === 'yudum') {
        kupaY.goster(HIK.kupa[kupaKaresi(su.yudum, Z.yudum)]);
        ses(EFEKT.yudum, 0.9, 0.95 + su.yudum * 0.06); yuz(B.gulp, 320);
        void oynat(HIK.yudum, { x: YAKIN.agiz.x + 70, y: YAKIN.agiz.y + 60 }, 120, 120, KARE_MS.yudum, { kay: 40 });
        if (su.yudum === 1) soyle('kh-yavas-ic');
        if (su.yudum >= Z.yudum) suBitti(h);
      } else if (r.olay === 'acele') {
        // yanlış hamle: çok çabuk içirildi; hıçkırık ikiye katlanır
        aceleSayisi++;
        hik(); setTimeout(() => { if (I.calisiyor()) hik(); }, sure(260));
        soyle('zh-hikhik'); kinoTepki('sevin', 600, 14);
      } else if (r.olay === 'fiss') {
        // yanlış hamle: kupa çok uzun ağızda kaldı; su burundan "fışş", Kino ıslanır
        fissSayisi++; void fiss(h);
      }
    }
    // 4 · balon: ağızda tutulurken parmak yavaşça yukarı → balon dolar; dolunca yavaşça söner
    const ufleme = h?.ad === 'balon' && a === 'balon' && !sonuyor;
    const temasta = ufleme && uc !== null && (balon.dolu > 0 || agizdaMi(uc));
    if (nefesYolu.hidden === temasta) {
      nefesYolu.hidden = !temasta;
      nefesIsareti.style.bottom = '0%';
    }
    if (h?.ad === 'balon' && (temasta || sonuyor)) balonuAgizdaTut(h);
    if (ufleme && uc) {
      const yukari = ucOnceY === null ? 0 : ucOnceY - uc.y;
      balonHiz = ortalamaHiz(balonHiz, Math.max(0, yukari) / Math.max(1, dt), dt);
      ucOnceY = uc.y;
      // balon ağza getirilirken yapılan yukarı hareket üfleme sayılmaz: önce ağızda kısa bir an durur, sonra üflenir
      // hazır mı: bir önceki karede ağızda oturmuş ya da dolmaya başlamış (hızlı üflemede balon tek karede ağızdan çıkabilir)
      const hazir = balon.dolu > 0 || balonAgizMs >= BALON_OTURMA_MS;
      if (agizdaMi(uc)) balonAgizMs += dt; else if (balon.dolu <= 0) balonAgizMs = 0;
      nefesYolu.classList.toggle('hk-hazir', hazir && balon.dolu === 0);
      nefesYolu.classList.toggle('hk-yavasla', hazir && balonHiz > BALON_HIZI * 0.65);
      if (hazir) {
        const r = balonAdimi(balon, yukari, TEST_MODU ? balonHiz : Math.min(balonHiz, 1.2));   // oyunda balon hızdan kaçmaz
        if (r.kacti) { void kac(h); }
        else {
          if (balon.dolu < 0.5 && r.b.dolu >= 0.5) I.tini(0.5);
          balon = r.b;
          nefesIsareti.style.bottom = `${balon.dolu * 100}%`;
          const k = balonKaresi(balon.dolu);
          balonY.goster(k === 2 ? balonDolu : HIK.balon[k]);
          if (yukari > 0.5 && an - gidikSesi > 300) {
            gidikSesi = an;
            ses(EFEKT.sis, 0.5, 0.9 + balon.dolu * 0.4);
          }
          if (balon.dolu >= 1) void son();
        }
      }
    } else if (!h || h.ad !== 'balon') ucOnceY = null;
    // 6 · gıdık: tüy karında gezdikçe kıkırdar; burna giderse hapşırır
    if (h && uc && a === 'gidik' && h.ad === 'tuy') {
      if (burundaMi(uc) && an - hapsuAni > 1600) { hapsuAni = an; hapsuSayisi++; void hapsu(h); }
      else if (karindaMi(uc) && yol > 0.5) {
        gidik = gidikAdimi(gidik, yol, Z.gidik);
        tuyY.goster(HIK.tuyEgik);
        const oran = gidik / Z.gidik;
        yuz(oran > 0.6 ? [B.kahkaha0, B.kahkaha1, B.kahkaha2][Math.floor(an / KARE_MS.kahkaha) % 3] : Math.floor(an / 140) % 2 ? B.gidik1 : B.gidik0, 200);
        if (an - gidikSesi > 260) { gidikSesi = an; ses(oran > 0.6 ? 'zh-kikir' : 'e-hihi', 0.6, 1.05 + rast() * 0.3); titret(basY.kutu); kinoTepki('sevin', 300, 8); }
        if (gidik >= Z.gidik) { I.birak(h); ses('e-cin', 0.6, 1.2); gec('sondinle'); ziplat(dokSteto); }
      } else tuyY.goster(HIK.tuy);
    }
    // 8 · defter: çıkartma yuvaya, damga sayfaya
    if (h && uc && a === 'defter') {
      if (h.ad === 'cikartma' && !cikartmaYapisti && Math.hypot(uc.x - yuva.x, uc.y - yuva.y) <= DEFTER.yuvaCapi * 0.6) {
        cikartmaYapisti = true; I.birak(h);
        cikartmaKaynak.classList.add('hk-yok'); goster(yapisan, true);
        yapisan.animate([{ scale: '1.25' }, { scale: '.92', offset: 0.6 }, { scale: '1' }], { duration: sure(220), easing: 'ease-out' });
        ses('e-pat', 0.9, 1.1); ses('e-cin', 0.6, 1.3); I.yildizSac(yuva, 6);
        damgaKaynak.classList.add('vk-sirada'); ziplat(damgaKaynak);
      } else if (h.ad === 'damga' && cikartmaYapisti && !damgaBasildi) {
        const d = DEFTER.damgaAlani;
        if (uc.x >= d.sol && uc.x <= d.sol + d.g && uc.y >= d.ust && uc.y <= d.ust + d.y) { damgaBasildi = true; void damgala(h, uc); }
      }
    }

    // yüz: özel tepki sürüyorsa o; hık anında üç kare; yoksa adımın sakin yüzü (ara sıra göz kırpar)
    if (temasta && !sonuyor && balonAgizMs < BALON_OTURMA_MS) basGoster(B.nefesAl);
    else if ((temasta && h === I.tutulan()) || sonuyor) basGoster(B.nefesVer);
    else if (an < ozelSon && ozelYuz) basGoster(ozelYuz);
    else if (an - hikBasi < (hikKucuk ? 260 : 380)) { const t = an - hikBasi; basGoster(hikKucuk ? B.agizKapa : t < KARE_MS.hik ? B.hik0 : t < KARE_MS.hik * 2.2 ? B.hik1 : B.hik2); }
    else basGoster(a === 'sondinle' ? (sonDinleBitti ? B.sevinc : B.bekle) : a === 'defter' ? B.sevinc : an % 3200 < 140 ? B.kirp : a === 'sakla' && !booOldu ? B.utangac : canli(B.yakin, a, an));
  }

  async function fiss(h: Tutulan) {
    kupayiAyir();
    yuz(B.puskur, 700); ses(EFEKT.fiss, 1);
    void oynat(HIK.fiss, { x: YAKIN.burun.x + 260, y: YAKIN.burun.y + 10 }, 400, 300, KARE_MS.fiss);
    I.birak(h);                                                  // kupa geri çekilir; çocuk yeniden alır
    if (kinoUst && !kinoHikliyor) {
      goster(kinoUst.kutu, true);
      for (let i = 0; i < 4; i++) { kinoUst.goster(HIK.kinoIslak[i % 2]); await bekle(170); if (!I.calisiyor()) return; }
      goster(kinoUst.kutu, false);
    }
    kinoTepki('sasir', 500, 12); soyle('zh-kikir');
  }
  async function kac(h: Tutulan) {
    // yanlış hamle: çok hızlı üflendi; balon "pırrt" diye kaçıp zikzak uçar
    kacmaSayisi++; balon = { dolu: 0 }; ucOnceY = null; balonAgizMs = 0; balonHiz = 0;
    const p = I.ucNoktasi(h);
    I.birak(h); balonY.goster(HIK.balon[0]);
    yuz(B.nefesHizli, 700); ses(EFEKT.kac, 1); kinoTepki('sasir', 700, 16);
    const yol = [0, 1, 2, 3, 4].map(i => ({ x: p.x + (i % 2 ? 1 : -1) * (200 + rast() * 160), y: p.y - 160 - i * 140 }));
    for (const q of yol) { void oynat(HIK.balonKac, q, 260, 260, KARE_MS.kac); await bekle(150); if (!I.calisiyor()) return; }
    soyle('zh-kikir');
  }
  async function son() {
    sonuyor = true;
    I.tini(1);
    // Tam şişen balonu, sönen kareye geçmeden önce görebilsin.
    await bekle(250); if (!I.calisiyor()) return;
    balonY.goster(HIK.balonSon); yuz(B.nefesVer, 800); ses(EFEKT.son, 0.8);
    await bekle(450); if (!I.calisiyor()) return;
    nefes++; balon = { dolu: 0 }; sonuyor = false; ucOnceY = null; balonAgizMs = 0; balonHiz = 0;
    balonY.goster(HIK.balon[0]);
    ses('e-cin', 0.4, 1 + nefes * 0.1); kinoTepki('sevin', 400, 12);
    if (nefes === 1) soyle('zh-ohh');
    if (nefes >= Z.nefes) {
      const t = I.tutulan(); if (t && t.ad === 'balon') I.birak(t);
      kinoSaklan(true); gec('sakla');
    }
  }
  async function hapsu(h: Tutulan) {
    // yanlış hamle: tüy burna gitti; hapşırır, tüy havaya uçar
    yuz(B.hapsu, 700); soyle('zh-hapsu');
    void oynat([HIK.hapsuBulut], { x: YAKIN.burun.x, y: YAKIN.burun.y - 40 }, 420, 340, 500);
    const p = I.ucNoktasi(h);
    I.birak(h);
    void oynat(HIK.tuyUcus, { x: p.x, y: p.y }, 260, 260, KARE_MS.ucus, { kay: 260, kayX: 180, don: 200 });
    kinoTepki('sasir', 600, 16); hop(basY.kutu, 20, 260);
  }
  async function damgala(h: Tutulan, uc: Nokta) {
    damgaElY.goster('damga-basili'); ses(EFEKT.damga, 0.6); ses('e-pat', 1, 0.8);
    await bekle(260); if (!I.calisiyor()) return;
    ortala(iz, uc, DEFTER.izBoyu, DEFTER.izBoyu); iz.style.rotate = Math.round(-14 + rast() * 20) + 'deg'; goster(iz, true);
    damgaElY.goster('damga');
    I.birak(h); damgaKaynak.classList.add('hk-yok');
    parilti(uc, 220); I.yildizSac(uc, 8); ses('e-cin', 0.7, 1.4);
    void defterKapat();
  }

  const durum = () => ({
    hik: hikSayisi, ritim: ritim.aralik, tini: ritim.tini, kinoYani, balonRengi,
    yakalanan, patlatilan, baloncuk: baloncuklar.length, yudum: su.yudum, acele: aceleSayisi, fiss: fissSayisi,
    nefes, balon: Math.round(balon.dolu * 100) / 100, kacma: kacmaSayisi, boo: booOldu, gidik: Math.round(gidik), hapsu: hapsuSayisi,
    sessiz: Math.round(sessizMs), cikartma: cikartmaYapisti, damga: damgaBasildi, defterBitti, kinoHik: kinoHikliyor, bas: basSimdi, hedef: Z,
  });
  return {
    yaklasinca: () => { gec('dinle'); ziplat(dokSteto); },
    kare,
    ornek: () => {
      switch (asama()) {
        case 'dinle': return dur(YAKIN.gogus, 3600);
        case 'sondinle': return dur(YAKIN.gogus, Z.sonDinle + 400);
        case 'su': return dur(YAKIN.agiz, 720 * Z.yudum + 600);
        case 'balon': return [...dur(YAKIN.agiz, 500), ...[150, 300, 450].map(u => ({ x: YAKIN.agiz.x, y: YAKIN.agiz.y - u }))];
        case 'gidik': return Array.from({ length: 6 }, (_, i) => ({ x: YAKIN.karin.x + (i % 2 ? 120 : -120), y: YAKIN.karin.y }));
        case 'defter': return [cikartmaYapisti ? DEFTER.damgaHedefi ?? { x: DEFTER.damgaAlani.sol + DEFTER.damgaAlani.g / 2, y: DEFTER.damgaAlani.ust + DEFTER.damgaAlani.y / 2 } : yuva];
        default: return [];
      }
    },
    kutlamaYeri: { x: YAKIN.agiz.x, y: YAKIN.agiz.y - 120 },
    siradaki,
    kinoSasirsin: () => false,
    bosDokunus: (p: Nokta) => { if (Math.abs(p.x - 860) < 420 && p.y < 940) { hop(basY.kutu, 8, 200); ses('e-hihi', 0.4, 1.2); } },
    kalkinca: (t: Tutulan) => {
      if (t.ad === 'kupa') kupayiAyir();
      if (t.ad === 'tuy') tuyY.goster(HIK.tuy);
      if (t.ad === 'steto') stetoY.goster(HIK.steto);
      if (t.ad === 'balon' && !sonuyor) { balon = { dolu: 0 }; balonY.goster(HIK.balon[0]); ucOnceY = null; balonAgizMs = 0; balonHiz = 0; }
      if (t.ad === 'cikartma' && !cikartmaYapisti) cikartmaKaynak.classList.remove('hk-alindi');
      if (t.ad === 'damga' && !damgaBasildi) damgaKaynak.classList.remove('hk-alindi');
      return false;
    },
    test: {
      durum,
      gogus: () => I.ekrana({ x: YAKIN.gogus.x, y: YAKIN.gogus.y }), agiz: () => I.ekrana(YAKIN.agiz), burun: () => I.ekrana(YAKIN.burun),
      karin: () => I.ekrana({ x: YAKIN.karin.x, y: YAKIN.karin.y }),
      baloncuklar: () => baloncuklar.map(k => I.ekrana({ x: k.gx, y: k.y })),
      sakli: () => { const k = YAKIN.sakli[kinoYani]; return I.ekrana({ x: k.sol + k.g / 2, y: k.ust + k.y / 2 }); },
      kino: () => I.ekrana({ x: kinoKutusu.sol + kinoKutusu.g / 2, y: kinoKutusu.ust + kinoKutusu.y / 2 }),
      cikartma: () => I.ekrana(DEFTER.tabaka[0]), yuva: () => I.ekrana(yuva), damga: () => I.ekrana(DEFTER.damgaYeri),
      damgaHedefi: () => I.ekrana(DEFTER.damgaHedefi ?? { x: DEFTER.damgaAlani.sol + DEFTER.damgaAlani.g / 2, y: DEFTER.damgaAlani.ust + DEFTER.damgaAlani.y / 2 }),
      hikEt: () => hik(),
      /** yalnız test ve kayıt kipinde: bir adıma doğrudan geç (o adımın düğmesi görünür) */
      atla: (a: Asama) => {
        if (a === 'sakla' || asama() === 'sakla') kinoSaklan(a === 'sakla');
        gec(a);
      },
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
