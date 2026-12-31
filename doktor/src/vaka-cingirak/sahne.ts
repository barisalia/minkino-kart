// Minik Doktor · "Mino'nun Kayıp Çıngırağı" (sekiz adım; veri.ts başındaki senaryo). İskelet (masa, kamera, aletler, kapanış)
// vaka-kit'te; burada yakın planın katmanları, el hareketleri, topun yolları ve Mino'nun tepkileri.
// Çizimler Astra'dan (Paket Doktor-Y10, assets/doktor/cingirak/); biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok.
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur } from '../vaka-kit/cesit';
import { gizliKino } from '../vaka/gizli';
import { TEST_MODU } from '../../../src/ui/dom';
import { dur } from '../vaka-kit/ornek';
import { cevir } from '../../../src/dil';
import './cingirak.css';
import { VAKA, beklemeKaresi } from '../vaka/veri';
import { canliBekleme } from '../vaka-kit/canli-bekleme';
import { DUSUNME_YASI } from '../vaka-kit/dusunme';
import { SAYI_SOZLERI, sayiSozu } from '../vaka-kit/sayma';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { eksikCizimleri, el, hop, koy, odaCizimi, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  soyleyis,
  ALETLER, BOYUN, CEP, CEP_DUGMESI, ONLUK, CINGIRAK, CINGIRAK_DOSYALAR, EFEKTLER, GERI_AL, KAPANIS, KARE_MS, MASA, MINO_DUGMESI, TOKA, TOKA_DUGMESI,
  SOZLER, TASMA_YARICAPI, TOP_BOYU, TOP_DUGMESI, TOP_YERI, TUTAMAK_DUGMESI, ZORLUK, acikDis, atis, basilma, basPozu, cepteMi, hizliCekis,
  cingirakCesitSabit, cingirakCesitSec, dusmeYeriC, fermuarIlerleme, sesYeri, sonrakiAsama, takipAdimi, tokaDolumu, uzak, vurusta, VURUS, yakaladiMi, yakinlik, yayNoktasi, ziplayis,
  type Asama, type BasPozu, type SozAdi,
  DUSUNME_5,
  ZIPLA_DUR_MS, ZIPLA_SAYMA_SOZLERI, ziplaSozleri,
} from './veri';

const CEP_ACILIS = [...Array.from({ length: 9 }, (_, i) => `cep-acilis-${i}`), CINGIRAK.cep[4]];
const OYUN_DOSYALARI = [...new Set([...CINGIRAK_DOSYALAR, ...CEP_ACILIS])];

/** bekleme odası için: çizimi gelmemiş vaka sıraya girmez */
const PAYLASILAN = [VAKA.buyutec];
const cepSorusu = { ...DUSUNME_5[0], soru: 'c-tingir', ipucu: 'kd-bocek-ipucu' };
export const eksikCizimler = (): string[] => eksikCizimleri('cingirak', OYUN_DOSYALARI, PAYLASILAN);

/** her oynayışta değişen söyleyiş (veri.ts → SOZLER_2; test kipinde hep ilki) */
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'cingirak', klasor: 'cingirak', dusunme: [cepSorusu], paylasilan: PAYLASILAN, dosyalar: OYUN_DOSYALARI,
    hasta: { ad: 'Mino\'nun cebi', kutu: MASA.mino, bekleme: [CINGIRAK.uzgun[0], CINGIRAK.uzgun[1]], kirp: CINGIRAK.uzgunKirp,
      // Yakından uzak plana dönerken takılan çıngırak boyunda kalsın.
      sevinc: [CINGIRAK.son[1], CINGIRAK.son[2]], son: [...CINGIRAK.son],
      dokunma: MASA.cep, dugme: CEP_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    // Merceğin sapı aşağı sarkmasın. Çantada ve tepside iç kenar payını
    // koru. Parmaktaki alet kendi tutuş açısını ve boyunu kullanır.
    simgeler: {
      [VAKA.buyutec]: { tuval: [600,600], dolu: [124,77,475,590], aci: -81 },
      [CINGIRAK.eldiven]: { tuval: [600,600], dolu: [0,0,600,600] },
    },
    // 14 Aralık: oyunda top oyunu yok; yalnız işe yarayan alet (büyüteç) dizilir
    cantaAletleri: TEST_MODU ? [VAKA.buyutec, CINGIRAK.eldiven] : [VAKA.buyutec], seritAletleri: TEST_MODU ? [VAKA.buyutec, CINGIRAK.eldiven] : [VAKA.buyutec],
    yakinFon: CINGIRAK.fon,
    sesler: [...Object.keys(SOZLER), ...Object.keys(SOZLER).map(a => a + '-2'), ...EFEKTLER, ...(yas === DUSUNME_YASI ? [...ZIPLA_SAYMA_SOZLERI, ...Object.keys(SAYI_SOZLERI)] : [])],
    // İlk ses cepten gelir. Kapanışta aynı oyuncağı tasmasında çalar.
    sozler: { giris: 'c-tingir', canta: 'c-tingir', son: soz('mn-tingir-son'), sonSonra: 'c-tingir' },
    kapanis: KAPANIS,
  }, I => kurCingirak(I));
}

function kurCingirak(I: Iskelet) {
  // her oynayışta değişen (DOKTOR-PLAN madde 11; veri.ts → cingirakCesitSec): düşme yerleri, zıplatma ve ritim sayısı
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const C = I.cesitli ? cesitKur('cingirak', r => cingirakCesitSec(r, I.yas), I.rast, 3) : cingirakCesitSabit(I.yas);
  // 5+: zıplatma hedefli sayma (Kino "tam üç kez" der); sayı her oynayışta aynı kalır ki Kino'nun sözüyle tutsun
  const sayarak = I.yas === DUSUNME_YASI;
  // 14 Aralık: oyunda iş tek: kayıp topu bul, tak. Mino bir kez zıplar, ses cepten gelir, fermuar açılır, top çıkar, boynuna takılır.
  // Ritim, fırlatma, yakalama, tokaya basılı tutma ve tempo yalnız akış testlerinde.
  const Z = { ...ZORLUK[I.yas], zipla: TEST_MODU ? C.zipla : 1, ritim: C.ritim };
  const HEDEF = Z.zipla, ZS = ziplaSozleri(HEDEF);
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  // Kulaklar artık kadrajda kalır. Tavan yerine yüksek sıçramayı anlatan kayıt.
  const soyle = (ad: SozAdi) => I.soyle(ad === 'mn-boing' ? 'mn-boing-2' : soz(ad));
  // ——————————————————————————— durum
  let zipla = 0, bas: { id: number; y: number } | null = null, dinle = 0, dinleBas = 0, sesHedef = sesYeri(0), bulundu = false;
  let fermuar = 0, fermuarTut: { id: number; t: number; x: number } | null = null, fermuarHizi = 0, sikisik: number | null = null, sonDis = 0;
  let cek: { id: number; t: number; y: number; basY: number; basAn: number } | null = null, cekHizi = 0, cepTers = false, topCikti = false;
  let ritimBitti = false, ritimBas = 0, isabet = 0, atisNo = 0, firlat: { id: number; p: Nokta; t: number } | null = null, topUcuyor = false, minoBekliyor = false;
  let topBoyunda = false, tokaTut: { id: number; bas: number; ses: number } | null = null, bagli = false, erken = false;
  let yakalananTop: { tutus: Tutulan; birak: () => void } | null = null;
  let ezikKalan = 0, havadaKalan = 0, boingKalan = 0, sasirKalan = 0, kikirKalan = 0, merakKalan = 0, ohKalan = 0, sevinKalan = 0, dansKalan = 0, uzanKalan = 0, yakalaKalan = 0, firlatKalan = 0, utanKalan = 0;
  let sesAni = 0, vurusNo = -1, sonIsabet = -1, pozSimdi: BasPozu = 'uzgun';
  const soylendi = new Set<string>();
  const birKez = (ad: SozAdi) => { if (soylendi.has(ad)) return; soylendi.add(ad); soyle(ad); };
  const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, sure(ms)));

  // Mino'nun aradığı topu ses kapalıyken de göster.
  const dusunce = el('div', 'cn-dusunce');
  dusunce.setAttribute('role', 'img');
  dusunce.setAttribute('aria-label', cevir('Mino çıngıraklı topunu arıyor', 'Mino is looking for the jingle ball'));
  const isaret = el('span', 'cn-isaret');
  isaret.textContent = '?';
  dusunce.append(odaCizimi('dusunce', 'cn-balon'), resim(CINGIRAK.top), ...(TEST_MODU ? [isaret] : []));
  I.hub.append(dusunce);
  const yon = el('div', 'cn-yon');
  yon.setAttribute('aria-hidden', 'true'); yon.append(odaCizimi('yon', 'cn-yon-ok'));
  function yonGoster(p: Nokta, aci: number) {
    if (!TEST_MODU) return;   // oyunda yolu beyaz el gösterir; kodla çizilen ok yok
    ortala(yon, p, 118, 98);
    yon.style.rotate = aci + 'deg';
    yon.hidden = false;
  }
  yon.hidden = true;

  // Ses kapalıyken de her tamamlanan harekete karşılık bir yıldız görünür.
  const sayac = el('div', 'cn-sayac');
  sayac.setAttribute('role', 'progressbar');
  sayac.setAttribute('aria-valuemin', '0');
  sayac.hidden = true;
  function sayaciKur(ad: string, adet: number) {
    if (!TEST_MODU) return;
    sayac.setAttribute('aria-label', ad);
    sayac.setAttribute('aria-valuemax', String(adet));
    sayac.setAttribute('aria-valuenow', '0');
    sayac.replaceChildren();
    for (let i = 0; i < adet; i++) {
      const yuva = el('span', 'cn-adim');
      yuva.append(resim(VAKA.yildiz));
      sayac.append(yuva);
    }
    sayac.hidden = false;
  }
  function sayaciIlerlet(deger: number) {
    const yuva = sayac.children[deger - 1];
    if (!(yuva instanceof HTMLElement)) return;
    yuva.classList.add('cn-tamam');
    sayac.setAttribute('aria-valuenow', String(deger));
    if (!sakin) pop(yuva, 220);
  }
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ——————————————————————————— yakın plan katmanları (fonun üstünde, alttan üste)
  const y = I.yakin;
  const govde = el('div', 'vk-katman cn-govde'); koy(govde, { sol: 0, ust: 0, g: 2048, y: 1152 });
  const basY = yigin(Object.values(CINGIRAK.bas), 'vk-fon vk-tam vk-soluk');
  // topunu ararken cebine doğru bakar; bulununca güler ve topa bakar
  const canli = canliBekleme<BasPozu>({ uzgun: [['uzgun', 2000], ['merak', 1200]], sevin: [['sevin', 1300], ['gulen', 1500], ['merak', 900]] }, 'gulen', () => hop(govde, 18, 280));
  const tasmaY = yigin([CINGIRAK.tasma, CINGIRAK.tasmaBagli], 'vk-fon vk-tam cn-tasma');
  const cepY = yigin([...CEP_ACILIS, CINGIRAK.cepTers], 'vk-katman cn-cep'); koy(cepY.kutu, ONLUK.cep);
  const topCep = el('button', 'vk-katman cn-top-cep'); topCep.type = 'button'; topCep.setAttribute('aria-label', 'Cepteki top'); ortala(topCep, ONLUK.top, TOP_DUGMESI, TOP_DUGMESI); topCep.hidden = true;
  const topCepR = resim(CINGIRAK.topCep, 'cn-dolu'); topCep.append(topCepR);
  // Aynı önlüğün boydan çizimindeki iki pati, yakın planda etek çizgisinin
  // arkasına oturur. Sıçramada cep ve patiler aynı katmanda hareket eder.
  const patiler = resim(CINGIRAK.uzgun[0], 'cn-ayaklar');
  govde.append(patiler, basY.kutu, tasmaY.kutu, cepY.kutu, topCep);
  const minoDugme = el('button', 'vk-katman cn-mino'); minoDugme.type = 'button'; minoDugme.setAttribute('aria-label', 'Mino'); koy(minoDugme, MINO_DUGMESI);
  const tutamak = el('button', 'vk-katman cn-tutamak'); tutamak.type = 'button'; tutamak.setAttribute('aria-label', 'Fermuarın tutamağı'); tutamak.hidden = true;
  tutamak.append(resim(CINGIRAK.tutamak, 'cn-dolu'));
  const sikistiR = resim(CINGIRAK.sikisti, 'vk-katman cn-sikisti'); sikistiR.hidden = true;
  const topR = el('button', 'vk-katman cn-top'); topR.type = 'button'; topR.setAttribute('aria-label', 'Çıngıraklı top'); topR.hidden = true;
  const topY = yigin([CINGIRAK.top, CINGIRAK.topParla, CINGIRAK.topEzik, ...CINGIRAK.yuvarlan, ...CINGIRAK.ucus], 'cn-dolu'); topR.append(topY.kutu);
  const vurusHalkasi = el('span', 'cn-vurus-halkasi');
  vurusHalkasi.setAttribute('aria-hidden', 'true');
  vurusHalkasi.hidden = true;
  topR.append(vurusHalkasi);
  const tutulanTop = resim(CINGIRAK.top, 'vk-katman cn-tutulan-top');
  ortala(tutulanTop, ONLUK.patiler, 98, 98);
  tutulanTop.hidden = true;
  const golge = resim(CINGIRAK.hedef, 'vk-katman cn-golge'); golge.hidden = true;
  const dalga = resim(CINGIRAK.sesDalga[0], 'vk-katman cn-dalga'); dalga.hidden = true;
  const toka = el('button', 'vk-katman cn-toka'); toka.type = 'button'; toka.setAttribute('aria-label', 'Tasmanın tokası'); ortala(toka, TOKA, TOKA_DUGMESI, TOKA_DUGMESI);
  // Tasma çizimi tokayı zaten içeriyor. Hedef halkası yalnız onun çevresinde.
  const halka = el('div', 'cn-halka'); toka.append(halka);
  const topBoyun = yigin([CINGIRAK.top, ...CINGIRAK.cin], 'vk-katman cn-top-boyun'); ortala(topBoyun.kutu, { x: BOYUN.x, y: 683 }, 77, 77);
  toka.hidden = true; topBoyun.kutu.hidden = true;
  govde.append(tutulanTop, topBoyun.kutu);
  const patiGolgesi = el('div', 'cn-pati-golgesi');
  y.append(patiGolgesi, govde, minoDugme, dalga, golge, tutamak, sikistiR, topR, toka, yon, sayac);
  // şerit: büyüteç, eldiven
  const dokBuyutec = I.dokDugmesi(0, VAKA.buyutec, 'Büyüteç');
  const dokEldiven = I.dokDugmesi(1, CINGIRAK.eldiven, 'Eldiven');
  // Camın içinde, yalnızca merceğin gezdiği yerde hareket eden top görünür.
  const cam = el('div', 'cn-mercek');
  const ipucuTop = resim(CINGIRAK.top, 'cn-ipucu-top');
  cam.append(ipucuTop);
  const eldivenY = yigin([CINGIRAK.eldiven, CINGIRAK.eldivenTuttu, CINGIRAK.eldivenKacti], 'vk-alet-yigin');
  I.aletEkle('buyutec', ALETLER.buyutec, [cam, resim(VAKA.buyutec)], VAKA.buyutec);
  I.aletEkle('eldiven', ALETLER.eldiven, [eldivenY.kutu], CINGIRAK.eldiven);
  I.aletEkle('top', ALETLER.top, [resim(CINGIRAK.top)], CINGIRAK.top);

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => {
    I.asamaGec(a);
    yon.hidden = true;
    sayac.hidden = true;
    if (a === 'zipla') {
      yonGoster({ x: 534, y: 280 }, 90);
      sayaciKur(cevir('Zıplamalar', 'Jumps'), HEDEF);
    }
    if (a === 'fermuar') yonGoster({ x: 1260, y: ONLUK.fermuar.bas.y }, 0);
    if (a === 'cikar') yonGoster({ x: 1270, y: 645 }, -90);
    if (a === 'firlat') yonGoster({ x: 1250, y: 614 }, -146);
    if (a === 'toka') yonGoster({ x: 1230, y: 664 }, -158);
    tutamak.hidden = a !== 'fermuar';
    tasmaY.kutu.hidden = !['toka', 'kutlama', 'son'].includes(a);
    topCep.hidden = !(a === 'cikar');
    topR.hidden = !topCikti || topBoyunda || topUcuyor || !['ritim', 'firlat', 'yakala', 'toka'].includes(a);
    dokBuyutec.hidden = !(a === 'giris' || a === 'canta' || a === 'zipla' || a === 'dinle');
    if (!TEST_MODU) dokEldiven.classList.add('vk-dok-sakli');
    dokEldiven.hidden = !TEST_MODU || !(a === 'firlat' || a === 'yakala' || a === 'giris' || a === 'canta' || a === 'zipla' || a === 'dinle');
    vurusHalkasi.hidden = a !== 'ritim';
    if (a === 'ritim') {
      ritimBas = performance.now();
      sayaciKur(cevir('Ritim vuruşları', 'Beats'), Z.ritim);
    }
  };
  const ilerle = () => gec(sonrakiAsama(asama()));
  const topuKoy = (p: Nokta) => { ortala(topR, p, TOP_DUGMESI, TOP_DUGMESI); };
  topuKoy(TOP_YERI);
  /** top bir yerden bir yere uçar (yay); uçarken top düğmesi gizli, bir kopya uçar */
  function topUcur(a: Nokta, b: Nokta, ms: number, yukseklik: number, kareler: readonly string[], gercekSure = false, durunca?: () => Promise<void>): Promise<void> {
    const r = resim(kareler[0], 'vk-katman cn-ucan-top'); r.style.width = r.style.height = TOP_BOYU + 'px'; I.etkiKati.append(r);
    // yakalanacak düşüş test kipinde de gerçek sürede (çocuğun eldiveni götürme zamanı)
    const t0 = performance.now(), s = gercekSure ? ms : sure(ms);
    return new Promise(bitti => {
      const adim = (an: number) => {
        if (!I.calisiyor()) { r.remove(); bitti(); return; }
        const sureMs = Math.max(0, an - t0);
        const t = Math.min(1, sureMs / s), p = yayNoktasi(a, b, t, yukseklik);
        const basBoy = a === ONLUK.patiler ? 98 : TOP_BOYU;
        const sonBoy = b === ONLUK.patiler ? 98 : TOP_BOYU;
        const olcek = (basBoy + (sonBoy - basBoy) * t) / TOP_BOYU;
        r.style.transform = `translate3d(${(p.x - TOP_BOYU / 2).toFixed(1)}px, ${(p.y - TOP_BOYU / 2).toFixed(1)}px, 0) rotate(${(t * 360).toFixed(0)}deg) scale(${olcek})`;
        const ad = kareler[Math.floor(Math.min(sureMs, s) / KARE_MS.ucus) % kareler.length]; const u = I.adres(ad) ?? ''; if (r.getAttribute('src') !== u) r.src = u;
        if (t >= 1) {
          const kaldir = () => { r.remove(); bitti(); };
          if (durunca) void durunca().then(kaldir);
          else kaldir();
          return;
        }
        requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    });
  }
  /** her tıngırda cebin yanında ses çizgileri */
  const tingir = (kazanc = 1, hiz = 1, p: Nokta = { x: 1240, y: 565 }) => {
    ses('c-tingir', kazanc, hiz);
    void oynat(CINGIRAK.tingir, p, 215, 162, KARE_MS.tingir);
  };

  // ——————————————————————————— 1 · zıplat: başından aşağı bastır, bırak
  minoDugme.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || bas) return;
    if (asama() !== 'zipla') { hop(govde, 10, 200); kikirKalan = 400; ses('e-hihi', 0.4, 1.2); return; }
    // İnişten önce gelen ikinci basış aynı zıplamayı yeniden başlatmaz.
    if (ziplaSonu || (!sayarak && zipla >= HEDEF) || performance.now() < inisZamani) return;
    bas = { id: e.pointerId, y: I.noktaya(e).y };
    try { minoDugme.setPointerCapture(e.pointerId); } catch { /* */ }
    ses('c-yay', 0.4, 1.3);
  });
  addEventListener('pointermove', e => {
    if (!bas || e.pointerId !== bas.id) return;
    const d = I.noktaya(e).y - bas.y, o = basilma(d);
    govde.style.transform = `translateY(${(18 * o).toFixed(1)}px)`;
    ezikKalan = o > 0.15 ? 200 : 0;
  }, { signal: I.iptal });
  const birak = (e: PointerEvent) => {
    if (!bas || e.pointerId !== bas.id) return;
    const d = I.noktaya(e).y - bas.y; bas = null;
    govde.style.transform = '';
    if (e.type === 'pointercancel' || asama() !== 'zipla' || ziplaSonu) { ezikKalan = 0; return; }
    const z = ziplayis(d);
    if (z === 'yok') { ziplat(minoDugme); return; }
    // Görselin üstte yalnız 60 px payı var. Kulaklar kadrajda kalsın.
    // Basılan derinlikten kalk, tepeyi yumuşat, zeminde geri yaylan.
    const yuk = z === 'boing' ? 54 : 37, ms = z === 'boing' ? 900 : 520;
    const ucus = { duration: sure(ms) };
    inisZamani = performance.now() + sure(ms * .83);
    govde.animate([
      { transform: 'translateY(' + (18 * basilma(d)) + 'px)', easing: 'ease-out' },
      { transform: 'translateY(' + (-yuk) + 'px)', offset: .42, easing: 'ease-in' },
      { transform: 'translateY(0)', offset: .83, easing: 'ease-out' },
      { transform: 'translateY(8px)', offset: .9, easing: 'ease-in-out' },
      { transform: 'translateY(0)' },
    ], ucus);
    patiGolgesi.animate([
      { opacity: 1 }, { opacity: .35, offset: .42 }, { opacity: 1, offset: .83 }, { opacity: 1 },
    ], ucus);
    if (z === 'boing') { boingKalan = ms; ses('c-boing'); birKez('mn-boing'); void oynat(CINGIRAK.ezikCizgi, { x: 880, y: 700 }, 700, 300, KARE_MS.yay); kinoTepki('sasir', 800, 26); }
    else { havadaKalan = ms * 0.8; ses('c-yay', 0.8, 1.1); kinoTepki('sevin', 500, 14); }
    zipla++;
    const sira = zipla;
    setTimeout(() => {
      if (!I.calisiyor() || asama() !== 'zipla') return;
      sayaciIlerlet(sira);
      if (sira === HEDEF) yon.hidden = true;
      tingir(1, 0.95 + sira * 0.06);
      void oynat(CINGIRAK.toz, { x: 880, y: 1000 }, 500, 200, KARE_MS.toz);
    }, sure(ms * 0.83));
    if (sayarak) { ziplaSay(zipla, ms); return; }
    if (zipla >= Z.zipla) setTimeout(ziplaBitti, sure(ms + 200));
  };
  function ziplaBitti() { if (I.calisiyor() && asama() === 'zipla') { sasirKalan = 700; ilerle(); if (!I.soruAcik()) ziplat(dokBuyutec); dinleBas = performance.now(); } }
  // ——————————————————————————— 5+ hedefli sayma: "tam üç kez"
  let inisZamani = 0, ziplaDur = 0, ziplaSonu: 'tam' | 'fazla' | null = null;
  function ziplaSay(n: number, ms: number) {
    clearTimeout(ziplaDur);
    if (n <= HEDEF) setTimeout(() => { if (I.calisiyor() && asama() === 'zipla') I.soyle(sayiSozu(n)); }, sure(ms * 0.9));
    if (n === HEDEF) {
      // üçte durdu mu: ZIPLA_DUR_MS boyunca yeni zıplatma yoksa küçük ödül
      ziplaDur = window.setTimeout(() => {
        if (!I.calisiyor() || asama() !== 'zipla' || zipla !== HEDEF) return;
        ziplaSonu = 'tam';
        ses('e-cin', 0.6, 1.3); parilti({ x: 880, y: 320 }, 260); kinoTepki('sevin', 900, 22); sevinKalan = 1100; tingir(0.8, 1.2);
        I.soyle(ZS.tam);
        setTimeout(ziplaBitti, sure(1700));
      }, sure(ms) + ZIPLA_DUR_MS);   // durma süresi oyunun kuralı (animasyon değil): test kipinde de gerçek süre
    } else if (n === HEDEF + 1) {
      // fazlası: dördüncü zıplayıştan sonra Mino komik biçimde yorulur (çöker, ağır ağır doğrulur)
      ziplaSonu = 'fazla';
      setTimeout(() => {
        if (!I.calisiyor() || asama() !== 'zipla') return;
        ezikKalan = 1400; ses('c-yay', 0.5, 0.6); kinoTepki('sasir', 900, 18);
        I.soyle(ZS.fazla);
        setTimeout(ziplaBitti, sure(2000));
      }, sure(ms * 0.95));
    }
  }
  addEventListener('pointerup', birak, { signal: I.iptal });
  addEventListener('pointercancel', birak, { signal: I.iptal });

  // ——————————————————————————— 3 · fermuar: tutamağı soldan sağa çek
  const tutamakKoy = () => ortala(tutamak, { x: ONLUK.fermuar.bas.x + (ONLUK.fermuar.son.x - ONLUK.fermuar.bas.x) * fermuar, y: ONLUK.fermuar.bas.y }, TUTAMAK_DUGMESI, TUTAMAK_DUGMESI);
  tutamakKoy();
  tutamak.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || fermuarTut || asama() !== 'fermuar') return;
    fermuarTut = { id: e.pointerId, t: performance.now(), x: I.noktaya(e).x }; fermuarHizi = 0;
    try { tutamak.setPointerCapture(e.pointerId); } catch { /* */ }
    ses('c-zip', 0.4, 1.2);
  });
  addEventListener('pointermove', e => {
    if (!fermuarTut || e.pointerId !== fermuarTut.id) return;
    const p = I.noktaya(e), an = performance.now(), dt = Math.max(1, an - fermuarTut.t);
    fermuarHizi = ortalamaHiz(fermuarHizi, Math.abs(p.x - fermuarTut.x) / dt, dt);
    fermuarTut.t = an; fermuarTut.x = p.x;
    if (sikisik !== null) {
      // sıkıştı: biraz geri alınınca kurtulur
      if (p.x <= sikisik - GERI_AL) {
        sikisik = null; sikistiR.hidden = true;
        yonGoster({ x: 1260, y: ONLUK.fermuar.bas.y }, 0);
        ses('c-zip', 0.7, 0.8); kinoTepki('sevin', 400, 12); fermuarHizi = 0;
      }
      return;
    }
    // oyunda fermuar sıkışmaz: geri çekip kurtarma ayrı ve anlaşılmayan bir işti
    if (TEST_MODU && p.x > tutamak.offsetLeft + TUTAMAK_DUGMESI / 2 && fermuarHizi > Z.fermuarHiz && fermuar > 0.05 && fermuar < 0.95) {
      sikisik = p.x;
      yonGoster({ x: ONLUK.fermuar.bas.x - 160, y: ONLUK.fermuar.bas.y }, 180);
      ortala(sikistiR, { x: tutamak.offsetLeft + TUTAMAK_DUGMESI / 2, y: ONLUK.fermuar.bas.y - 20 }, 300, 200); sikistiR.hidden = false; pop(sikistiR, 200);
      ses('c-sikis'); titret(tutamak); sasirKalan = 800; birKez('mn-sikisti'); kinoTepki('sasir', 600, 18);
      return;
    }
    fermuar = fermuarIlerleme(p, fermuar, ONLUK.fermuar);
    tutamakKoy();
    const dis = acikDis(fermuar);
    if (dis > sonDis) { sonDis = dis; ses('c-zip', 0.6, 0.85 + dis * 0.04); }
    cepY.goster(CEP_ACILIS[Math.floor(fermuar * (CEP_ACILIS.length - 1))]);
    if (fermuar >= 1) {
      fermuarTut = null;
      void oynat([CINGIRAK.disParilti], ONLUK.fermuar.son, 200, 200, 300);
      ohKalan = 900; tingir(0.9); soyle('mn-cep'); kinoTepki('sevin', 700, 20);
      void oynat(CINGIRAK.kirinti, ONLUK.top, 300, 300, KARE_MS.kirinti, { kay: -120 });
      ilerle(); ziplat(topCep);
    }
  }, { signal: I.iptal });
  const fermuarBirak = (e: PointerEvent) => { if (fermuarTut && e.pointerId === fermuarTut.id) fermuarTut = null; };
  addEventListener('pointerup', fermuarBirak, { signal: I.iptal });
  addEventListener('pointercancel', fermuarBirak, { signal: I.iptal });

  // ——————————————————————————— 4 · topu cepten yukarı çek
  topCep.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || cek || topCikti || asama() !== 'cikar') return;
    const y = I.noktaya(e).y;
    cek = { id: e.pointerId, t: e.timeStamp, y, basY: y, basAn: e.timeStamp }; cekHizi = 0;
    try { topCep.setPointerCapture(e.pointerId); } catch { /* */ }
    tingir(0.5, 1.2);
  });
  addEventListener('pointermove', e => {
    if (!cek || e.pointerId !== cek.id) return;
    const p = I.noktaya(e), an = e.timeStamp, dt = Math.max(1, an - cek.t);
    cekHizi = ortalamaHiz(cekHizi, Math.max(0, cek.y - p.y) / dt, dt); cek.t = an; cek.y = p.y;
    const boy = Math.max(0, cek.basY - p.y);
    // Oyuncak cebin ağzından çıkarken kapalı yarım topu uzatmak yerine
    // tam çizimi cebin ön dikişinin arkasından yukarı taşı.
    if (topCepR.getAttribute('src') !== I.adres(CINGIRAK.top)) topCepR.src = I.adres(CINGIRAK.top)!;
    topCepR.style.transform = `translateY(${-Math.min(boy, Z.cek)}px)`;
    topCep.style.clipPath = `inset(-260px 0 ${TOP_DUGMESI / 2 - 36}px)`;
    if (!cepTers && hizliCekis(cek.basY - p.y, an - cek.basAn, cekHizi, Z.cekHiz)) {
      cepTers = true; cepY.goster(CINGIRAK.cepTers);
      ses('c-kirinti'); void oynat(CINGIRAK.kirinti, { x: ONLUK.top.x, y: CEP.ust + CEP.y }, 300, 300, KARE_MS.kirinti, { kay: -160 });
      utanKalan = 900; birKez('mn-ters'); kinoTepki('sevin', 600, 18);
    }
    if (boy >= Z.cek) {
      cek = null; topCikti = true;
      topCep.hidden = true; topCepR.style.transform = ''; yon.hidden = true;
      ses('c-pop'); parilti(ONLUK.top, 200);
      void topUcur({x: ONLUK.top.x, y: ONLUK.top.y - Z.cek}, TOP_YERI, 420, 115, CINGIRAK.ucus).then(() => {
        if (!I.calisiyor()) return;
        topuKoy(TOP_YERI); topY.goster(CINGIRAK.topParla); setTimeout(() => topY.goster(CINGIRAK.top), sure(500));
        tingir(1, 1.1, TOP_YERI); ohKalan = 900; soyle('mn-top'); kinoTepki('sevin', 800, 24);
        if (cepTers) setTimeout(() => cepY.goster(CINGIRAK.cep[4]), sure(800));
        if (TEST_MODU) ilerle(); else gec('toka');
        ziplat(topR);
      });
    }
  }, { signal: I.iptal });
  function cebiBirak() {
    cek = null;
    topCepR.src = I.adres(CINGIRAK.topCep)!;
    topCepR.style.transform = '';
    topCep.style.clipPath = '';
    if (cepTers) { cepTers = false; cepY.goster(CINGIRAK.cep[4]); }
  }
  const cekBirak = (e: PointerEvent) => {
    if (!cek || e.pointerId !== cek.id) return;
    cebiBirak();
    if (e.type === 'pointerup') ziplat(topCep);
  };
  addEventListener('pointerup', cekBirak, { signal: I.iptal });
  addEventListener('pointercancel', cekBirak, { signal: I.iptal });

  // ——————————————————————————— 5 · ritim, 6 · fırlat: topa dokun / kaydır
  topR.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || topUcuyor) return;
    const a = asama();
    if (a === 'ritim' && ritimBitti) { tingir(0.6, 1.2, TOP_YERI); dansKalan = 400; return; }
    if (a === 'ritim') {
      const t = performance.now() - ritimBas;
      if (vurusta(t, Z.pencere)) {
        const vurus = Math.round(t / VURUS);
        if (vurus === sonIsabet) return;
        sonIsabet = vurus;
        isabet++;
        sayaciIlerlet(isabet);
        ses('c-tingir', 1, 0.9 + isabet * 0.08); topY.goster(CINGIRAK.topEzik); setTimeout(() => topY.goster(CINGIRAK.top), sure(120));
        void oynat(CINGIRAK.nota, { x: TOP_YERI.x + (Math.random() - 0.5) * 120, y: TOP_YERI.y - 120 }, 200, 200, KARE_MS.nota, { kay: 160 });
        dansKalan = 800; kinoTepki('sevin', 400, 12);
        if (isabet >= Z.ritim && !ritimBitti) { ritimBitti = true; soyle('mn-dans'); ses('e-cin', 0.6); setTimeout(() => { if (I.calisiyor()) { ilerle(); ziplat(topR); } }, sure(700)); }
      } else { ses('c-tik', 0.8); merakKalan = 500; titret(topR); }
      return;
    }
    if (a === 'firlat') {
      if (firlat) return;
      firlat = { id: e.pointerId, p: I.noktaya(e), t: performance.now() };
      try { topR.setPointerCapture(e.pointerId); } catch { /* */ }
      return;
    }
    if (a === 'toka' && !topBoyunda) { I.tut(topR, 'top', e); return; }
    hop(topR, 12, 200); tingir(0.5, 1.2, TOP_YERI);
  });
  let kisaAtis = 0;
  const atisBitti = (e: PointerEvent) => {
    if (!firlat || e.pointerId !== firlat.id) return;
    const f = firlat; firlat = null;
    const p = I.noktaya(e), sonuc = atis(f.p, p, performance.now() - f.t, Z.firlat);
    if (sonuc === 'yanlis') { titret(topR); ses('c-tik', 0.6); return; }
    // parmağı yavaş olan çocuk takılmasın: iki kısa atıştan sonra doğru yöne giden her atış ulaşır
    const ulasir = sonuc === 'tam' || kisaAtis >= 2;
    kisaAtis = ulasir ? 0 : kisaAtis + 1;
    void atisYap(ulasir);
  };
  addEventListener('pointerup', atisBitti, { signal: I.iptal });
  addEventListener('pointercancel', e => { if (firlat && e.pointerId === firlat.id) firlat = null; }, { signal: I.iptal });
  async function atisYap(tam: boolean) {
    topUcuyor = true; topR.hidden = true; yon.hidden = true;
    ses('c-vuus');
    if (!tam) {
      // zayıf atış: yuvarlanıp önünde durur; Mino uzanır, top geri yuvarlanır
      const orta = { x: (TOP_YERI.x + ONLUK.patiler.x) / 2 + 80, y: 880 };
      await topUcur(TOP_YERI, orta, 520, 60, CINGIRAK.yuvarlan, false, () => {
        ses('c-yuvarlan'); uzanKalan = 900; birKez('mn-kisa'); kinoTepki('sasir', 600, 14);
        return bekle(700);
      });
      if (!I.calisiyor()) return;
      await topUcur(orta, TOP_YERI, 520, 30, CINGIRAK.yuvarlan);
      if (!I.calisiyor()) return;
      yon.hidden = false;
      topUcuyor = false; topuKoy(TOP_YERI); topR.hidden = false; ziplat(topR);
      return;
    }
    await topUcur(TOP_YERI, ONLUK.patiler, 520, 300, CINGIRAK.ucus);
    if (!I.calisiyor()) return;
    ses('c-yakala'); tingir(0.9, 1, ONLUK.patiler); yakalaKalan = 900; if (atisNo === 0) soyle('mn-yakala'); kinoTepki('sevin', 600, 20);
    gec('yakala');
    minoBekliyor = true;
    tutulanTop.hidden = false;
    ziplat(dokEldiven);
    // Eldiveni alma hareketi kesilirse top Mino'nun patilerinde kalır.
    while (I.calisiyor()) {
      const eldiven = I.tutulan();
      if (eldiven?.ad === 'eldiven') {
        await bekle(350);
        if (I.tutulan() === eldiven) break;
      } else await bekle(120);
    }
    if (!I.calisiyor()) return;
    minoBekliyor = false;
    const yer = dusmeYeriC(C, atisNo);
    tutulanTop.hidden = true;
    yakalaKalan = 0;
    firlatKalan = 600; ses('c-vuus', 0.9, 1.1);
    ortala(golge, yer, 300, 140); golge.hidden = false;
    golge.animate([{ transform: 'scale(.3)', opacity: 0.3 }, { transform: 'scale(1)', opacity: 1 }], { duration: Z.dusme, fill: 'forwards' });
    await topUcur(ONLUK.patiler, yer, Z.dusme, 320, CINGIRAK.ucus, true);
    if (!I.calisiyor()) return;
    golge.hidden = true; golge.getAnimations().forEach(a => a.cancel());
    const h = I.tutulan();
    const tuttu = !!h && h.ad === 'eldiven' && yakaladiMi(I.ucNoktasi(h), yer, Z.yakalaR);
    if (tuttu && h) {
      atisNo++;
      eldivenY.goster(CINGIRAK.eldivenTuttu); ses('c-yakala'); tingir(1, 1.1, yer); parilti(yer, 220); kinoTepki('sevin', 700, 22); sevinKalan = 900;
      // Çocuk eldiveni bırakınca top o anda bulunduğu avuçtan yuvarlanır.
      // Uzun basılı tutarsa da aynı hareket kendi kendine tamamlanır.
      await new Promise<void>(birak => {
        yakalananTop = { tutus: h, birak };
        setTimeout(birak, sure(600));
      });
      yakalananTop = null;
      if (!I.calisiyor()) return;
      const avuc = I.ucNoktasi(h);
      eldivenY.goster(CINGIRAK.eldiven);
      if (I.tutulan() === h) I.birak(h);
      await topUcur(avuc, TOP_YERI, 400, 100, CINGIRAK.yuvarlan);
    } else {
      if (h?.ad === 'eldiven') { eldivenY.goster(CINGIRAK.eldivenKacti); setTimeout(() => eldivenY.goster(CINGIRAK.eldiven), sure(500)); }
      ses('c-sek'); kikirKalan = 900;
      await topUcur(yer, TOP_YERI, 600, 120, CINGIRAK.yuvarlan);
      if (h && I.tutulan() === h) I.birak(h);
    }
    if (!I.calisiyor()) return;
    topUcuyor = false; topuKoy(TOP_YERI);
    gec(atisNo >= Z.atis ? 'toka' : 'firlat');
    topR.hidden = false; ziplat(topR);
  }

  // ——————————————————————————— 8 · toka: topu boyna götür (kalkınca), tokaya basılı tut
  toka.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || tokaTut || asama() !== 'toka' || !topBoyunda || bagli) return;
    tokaTut = { id: e.pointerId, bas: performance.now(), ses: 0 };
    try { toka.setPointerCapture(e.pointerId); } catch { /* */ }
    ses('c-toka', 0.4, 1.4); merakKalan = 400;
  });
  toka.addEventListener('pointermove', e => {
    if (tokaTut?.id !== e.pointerId || uzak(I.noktaya(e), TOKA) <= TASMA_YARICAPI) return;
    tokaTut = null;
    halka.style.setProperty('--dolu', '0');
  });
  const tokaBirak = (e: PointerEvent) => {
    if (!tokaTut || e.pointerId !== tokaTut.id) return;
    tokaTut = null;
    if (bagli) return;
    // erken bırakıldı: toka açılır, yay gibi sıçrar; Mino kıkırdar
    halka.style.setProperty('--dolu', '0');
    if (e.type === 'pointercancel') return;
    erken = true;
    ses('c-yay', 0.7); titret(toka); kikirKalan = 600; kinoTepki('sasir', 400, 12);
  };
  addEventListener('pointerup', tokaBirak, { signal: I.iptal });
  addEventListener('pointercancel', tokaBirak, { signal: I.iptal });
  function dokunusuKes() {
    bas = null; fermuarTut = null; firlat = null; tokaTut = null;
    govde.style.transform = '';
    if (cek) cebiBirak();
    if (!bagli) halka.style.setProperty('--dolu', '0');
  }
  addEventListener('blur', dokunusuKes, { signal: I.iptal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dokunusuKes(); }, { signal: I.iptal });
  async function bagla() {
    bagli = true; tokaTut = null;
    ses('c-toka', 1); pop(toka, 200);
    await bekle(260);
    if (!I.calisiyor()) return;
    toka.hidden = true; halka.style.setProperty('--dolu', '0');
    tasmaY.goster(CINGIRAK.tasmaBagli);
    tasmaY.kutu.classList.add('cn-tasma-bagli');
    topBoyun.goster(CINGIRAK.cin[0]);
    void oynat([CINGIRAK.tasmaParla], BOYUN, 300, 300, 400);
    ses('c-cin'); tingir(1, 1.05, BOYUN); sevinKalan = 1400; soyle('mn-tasma'); kinoTepki('sevin', 900, 26);
    for (let i = 0; i < 3; i++) setTimeout(() => void oynat(CINGIRAK.kalp, { x: BOYUN.x + (Math.random() - 0.5) * 300, y: BOYUN.y - 200 }, 160, 160, KARE_MS.kalp, { kay: 160 }), sure(i * 160));
    await bekle(1100);
    if (!I.calisiyor()) return;
    if (!TEST_MODU) { gec('kutlama'); void I.kutla(); return; }
    // uzatma (DOKTOR-Y5-Y10-UZATMA, çizimsiz): "çıngırak sırası": Mino başını sallar, çıngırak her sallanışta çalar;
    // çocuk her "tıngır"da Mino'nun başına dokunup tempo tutar (yaşa göre 3–5 vuruş)
    tempoBekle = true; tempoAlani.hidden = false;
    sayaciKur(cevir('Çıngırağın sesi', 'Jingles'), TEMPO);
    I.asamaGec('toka');
    ziplat(tempoAlani);
  }
  const TEMPO = I.yas === '2-3' ? 3 : I.yas === '4' ? 4 : 5;
  let tempoBekle = false, tempo = 0;
  const tempoAlani = el('button', 'vk-katman cn-tempo'); tempoAlani.type = 'button'; tempoAlani.setAttribute('aria-label', 'Mino’nun başı'); tempoAlani.hidden = true;
  koy(tempoAlani, MINO_DUGMESI); I.yakin.append(tempoAlani);
  tempoAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || !tempoBekle) return;
    tempo++;
    sayaciIlerlet(tempo);
    topBoyun.goster(CINGIRAK.cin[tempo % 2]);
    tingir(0.9, 0.95 + tempo * 0.07, BOYUN); hop(govde, 14, 220); sevinKalan = 600; kinoTepki('sevin', 300, 10);
    void oynat(CINGIRAK.nota, { x: BOYUN.x + 130, y: BOYUN.y + 20 }, 120, 120, KARE_MS.nota);
    if (tempo >= TEMPO) {
      tempoBekle = false; tempoAlani.hidden = true;
      soyle('mn-dans'); ses('e-cin', 0.7, 1.3);
      setTimeout(() => { if (I.calisiyor()) { gec('kutlama'); void I.kutla(); } }, sure(900));
    }
  });

  // ——————————————————————————— aletleri ele alma
  I.aletDugmesi(dokBuyutec, 'buyutec', () => asama() === 'dinle', () => { if (!dinleBas) dinleBas = performance.now(); });
  I.aletDugmesi(dokEldiven, 'eldiven', () => asama() === 'yakala');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(cepSorusu, dokBuyutec, [dokEldiven], () => sesHedef);

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'zipla' ? [minoDugme] : a === 'dinle' ? [dokBuyutec] : a === 'fermuar' ? [tutamak] : a === 'cikar' ? [topCep] : a === 'ritim' || a === 'firlat' ? (topUcuyor ? [] : [topR])
      : a === 'yakala' ? (I.tutulan() ? [] : [dokEldiven]) : a === 'toka' ? (!topBoyunda ? [topR] : bagli ? (tempoBekle ? [tempoAlani] : []) : [toka]) : [];
  };

  // gizli sürpriz (vaka/gizli.ts): çıngıraklı topa hızlı üç dokunuş → top döner; Mino tıngır tıngır dans eder
  const gizli = gizliKino(I, () => { ses('c-tingir', 0.9, 1.1); hop(govde, 24, 300); kikirKalan = 900; setTimeout(() => { if (I.calisiyor()) soyle('mn-dans'); }, 300); }, () => topR);

  return {
    yaklasinca: () => { gec('zipla'); ziplat(minoDugme); if (sayarak) setTimeout(() => { if (I.calisiyor() && asama() === 'zipla' && zipla === 0) I.soyle(ZS.soru); }, sure(500)); },
    ornek: (bas: Nokta) => {
      switch (asama()) {
        case 'zipla': return [{ x: bas.x, y: bas.y + 120 }];
        case 'dinle': return dur(sesHedef, Z.dinleMs + 300);
        case 'fermuar': return sikisik === null ? [0.25, 0.5, 0.75, 1].map(o => ({ x: bas.x + (ONLUK.fermuar.son.x + 12 - bas.x) * o, y: bas.y })) : [{ x: bas.x - GERI_AL - 20, y: bas.y }];
        case 'cikar': return [{ x: bas.x, y: bas.y - 230 }];
        case 'firlat': return [ONLUK.patiler];
        case 'yakala': return [dusmeYeriC(C, atisNo)];
        case 'toka': return topBoyunda ? [] : [TOKA];
        default: return [];
      }
    },
    kutlamaYeri: { x: 880, y: 420 },
    siradaki,
    kinoSasirsin: () => boingKalan > 0,
    bosDokunus: (p: Nokta) => { if (cepteMi(p)) { tingir(0.4, 1.3); kikirKalan = 400; } },
    kalkinca: (t: Tutulan, iptalEdildi: boolean) => {
      if (t.ad === 'buyutec') ipucuTop.hidden = true;
      if (yakalananTop?.tutus === t) yakalananTop.birak();
      if (iptalEdildi) return false;
      if (t.ad === 'top' && asama() === 'toka') {
        const uc = I.ucNoktasi(t);
        if (uzak(uc, BOYUN) > TASMA_YARICAPI && uzak(uc, TOKA) > TASMA_YARICAPI) { kikirKalan = 500; return false; }
        topR.disabled = true; yon.hidden = true;
        void I.yerineKoy(t, { x: BOYUN.x, y: 683 }, 77 / TOP_BOYU, 180).then(() => {
          if (!I.calisiyor()) return;
          topBoyunda = true; topR.hidden = true; topBoyun.kutu.hidden = false; pop(topBoyun.kutu, 220);
          tingir(0.9, 1.05, BOYUN); kinoTepki('sevin', 500, 14);
          if (!TEST_MODU) { void bagla(); return; }
          toka.hidden = false; pop(toka, 220); ziplat(toka);
          I.asamaGec('toka');
        });
        return true;
      }
      return false;
    },
    kare: (dt: number, an: number, h: Tutulan | null, uc: Nokta | null) => {
      ezikKalan = Math.max(0, ezikKalan - dt); havadaKalan = Math.max(0, havadaKalan - dt); boingKalan = Math.max(0, boingKalan - dt); sasirKalan = Math.max(0, sasirKalan - dt);
      kikirKalan = Math.max(0, kikirKalan - dt); merakKalan = Math.max(0, merakKalan - dt); ohKalan = Math.max(0, ohKalan - dt); sevinKalan = Math.max(0, sevinKalan - dt);
      dansKalan = Math.max(0, dansKalan - dt); uzanKalan = Math.max(0, uzanKalan - dt); yakalaKalan = Math.max(0, yakalaKalan - dt); firlatKalan = Math.max(0, firlatKalan - dt); utanKalan = Math.max(0, utanKalan - dt);
      const a = asama();
      const dinliyor = a === 'dinle' && h?.ad === 'buyutec' && !!uc && uzak(uc, sesHedef) < 420;
      const poz = canli(basPozu({ asama: a, ezikKalan, havadaKalan, boingKalan, sasirKalan, kikirKalan, merakKalan, ohKalan, sevinKalan, dansKalan, uzanKalan, yakalaKalan: tutulanTop.hidden ? yakalaKalan : 1, firlatKalan, utanKalan, dinliyor, kirp: beklemeKaresi(an) === 'kirp', an }), a, an);
      if (poz !== pozSimdi) {
        const sessiz = poz === 'kirp' || pozSimdi === 'kirp' || (poz.startsWith('dans') && pozSimdi.startsWith('dans')) || poz === 'ezik' || poz === 'havada' || poz === 'boing';
        pozSimdi = poz; basY.goster(CINGIRAK.bas[poz]);
        if (!sessiz) govde.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6px)', offset: 0.4 }, { transform: 'translateY(0)' }], { duration: sure(200), easing: 'ease-out' });
      }
      // toka: basılı tutuldukça halka dolar; dolunca "çıt"
      if (tokaTut && !bagli) {
        const o = tokaDolumu(an - tokaTut.bas, Z.toka);
        const basamak = Math.floor(o * 3);
        if (basamak > tokaTut.ses && basamak < 3) { tokaTut.ses = basamak; I.tini(basamak / 3); }
        halka.style.setProperty('--dolu', o.toFixed(3));
        if (o >= 1) void bagla();
      }
      // ritim: Mino her vuruşta başını sallar, topun çevresinde ışık halkası
      if (a === 'ritim') {
        const zaman = Math.max(0, an - ritimBas);
        const no = Math.floor(zaman / VURUS);
        const vurusAcik = vurusta(zaman, Z.pencere);
        const kalan = VURUS - (zaman % VURUS);
        const yaklasma = vurusAcik ? 0 : (kalan - Z.pencere) / (VURUS - 2 * Z.pencere);
        vurusHalkasi.classList.toggle('cn-vur', vurusAcik);
        vurusHalkasi.style.setProperty('--ritim-olcek', (1 + 0.35 * yaklasma).toFixed(3));
        if (no !== vurusNo) { vurusNo = no; hop(govde, 14, 220); void oynat(CINGIRAK.ritim, TOP_YERI, 300, 300, KARE_MS.ritim); ses('c-tik', 0.25, 1.5); }
      }
      // ——— 2 · kaçan sesi büyüteçle takip et
      if (a === 'dinle' && !bulundu) {
        // oyunda ses hep cepten gelir: kaçan sesi kovalamak yerine cebi bulmak
        sesHedef = TEST_MODU ? sesYeri(an - dinleBas) : { x: ONLUK.top.x, y: ONLUK.top.y + 40 };
        dalga.style.transform = `translate3d(${(sesHedef.x - 150).toFixed(0)}px, ${(sesHedef.y - 150).toFixed(0)}px, 0)`;
        if (h?.ad === 'buyutec' && uc) {
          const yk = yakinlik(uc, sesHedef);
          dalga.hidden = yk < 0.55;
          if (!dalga.hidden) dalga.src = I.adres(CINGIRAK.sesDalga[Math.floor(an / KARE_MS.dalga) % 2]) ?? '';
          ipucuTop.hidden = false;
          ipucuTop.style.transform = 'translate(' + (sesHedef.x - uc.x) + 'px,' + (sesHedef.y - uc.y) + 'px)';
          if (an - sesAni > 1300 - 900 * yk) { sesAni = an; ses('c-tingir', 0.2 + 0.7 * yk, 0.9 + yk * 0.2); }
          const once = dinle;
          dinle = takipAdimi(dinle, uzak(uc, sesHedef), Z.dinleR, dt);
          if (once < Z.dinleMs * 0.5 && dinle >= Z.dinleMs * 0.5) { kikirKalan = 600; if (TEST_MODU) birKez('mn-dinle'); }
          if (dinle >= Z.dinleMs) {
            bulundu = true; dalga.hidden = true;
            tingir(1, 1, sesHedef); parilti(sesHedef, 220); ohKalan = 800; kinoTepki('sevin', 700, 22);
            I.birak(h); ipucuTop.hidden = true;
            ilerle(); fermuar = 0; tutamakKoy(); ziplat(tutamak);
          }
        } else {
          // Ses kapalıyken de çocuk cebin hangi tarafında arayacağını görür.
          dalga.hidden = (an - dinleBas) % 1350 > 620;
          if (!dalga.hidden) dalga.src = I.adres(CINGIRAK.sesDalga[Math.floor(an / KARE_MS.dalga) % 2]) ?? '';
        }
      }
    },
    test: {
      gizli: () => gizli.sayi(),
      nokta: (ad: string) => {
        const p: Record<string, Nokta> = {
          mino: { x: MINO_DUGMESI.sol + MINO_DUGMESI.g / 2, y: MINO_DUGMESI.ust + 120 }, ses: sesHedef, tutamak: { x: tutamak.offsetLeft + TUTAMAK_DUGMESI / 2, y: ONLUK.fermuar.bas.y },
          fermuarSon: ONLUK.fermuar.son, topCep: ONLUK.top, top: TOP_YERI, patiler: ONLUK.patiler, boyun: BOYUN, toka: TOKA,
          dusme: dusmeYeriC(C, atisNo),
        };
        return p[ad] ? I.ekrana(p[ad]) : null;
      },
      poz: () => pozSimdi,
      vurus: () => VURUS - ((performance.now() - ritimBas) % VURUS),
      sayim: () => ({ zipla, hedefZipla: Z.zipla, ziplaSonu, dinle, hedefDinle: Z.dinleMs, fermuar, sikisik: sikisik !== null, cepTers, topCikti, isabet, hedefRitim: Z.ritim, atisNo, hedefAtis: Z.atis, topUcuyor, minoBekliyor, topBoyunda, bagli, erken, boing: soylendi.has('mn-boing'), kisa: soylendi.has('mn-kisa'), sikisti: soylendi.has('mn-sikisti') }),
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
