// Minik Doktor · "Kuzu'nun Sökük Dikişi" (sekiz adım; veri.ts başındaki senaryo). Oyuncak tamiri: iğne, iplik, dikiş yok.
// İskelet (masa, kamera, aletler, kapanış) vaka-kit'te; burada yakın planın katmanları, el hareketleri ve Kuzu'nun tepkileri.
// Çizimler Astra'dan (Paket Doktor-Y8, assets/doktor/kuzu/); biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok.
import { daireIzi } from '../vaka-kit/ornek';
import { onYukleyici } from '../vaka-kit/onyukle';
import { cesitKur } from '../vaka-kit/cesit';
import { gizliKino } from '../vaka/gizli';
import { TEST_MODU } from '../../../src/ui/dom';
import './kuzu.css';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { canliBekleme } from '../vaka-kit/canli-bekleme';
import { eksikCizimleri, el, hop, koy, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  soyleyis,
  ALETLER, CIRT_TAMAM, DUGME_BOYU, EFEKTLER, FIYONK_CEK, GOZ, KAPANIS, KARE_MS, KOSELER, KOSE_DUGMESI, KULAK_YIRTIK, KURDELE, KURDELE_DUGMESI, KUZU, KUZU_DOSYALAR, MASA, PAMUK_BOYU,
  KARIN, SIKMA, SEC_DUGMESI, SEPET, SEPET_PAMUGU, SOKUK, SOKUK_DUGMESI, SOZLER, YAMA_BOYU, YAMA_TURLERI, YUN_BOYU, YUN_YARICAPI, kuzuCesitSabit, kuzuCesitSec, YAMA_ARALIGI, yamaRafYeri, YUZ, ZORLUK, aciFarki, cevirAdimi, cevirBaslangici,
  cirtAdimi, cirtBaslangici, cirtOrani, dolguKademesi, firladiMi, sagGecti, sokuktaMi, solGecti, sonrakiAsama, uzak, yamaYeri, yarimTur, yirtikta, yunBul, yuzPozu,
  type Asama, type SozAdi, type YamaTuru, type YuzPozu,
  DUSUNME_5,
} from './veri';

const PAMUK_ACIL = Array.from({ length: 8 }, (_, i) => `pamuk-acil-${i}`);
const OYUN_DOSYALARI = [...new Set([...KUZU_DOSYALAR, ...PAMUK_ACIL])];

/** bekleme odası için: çizimi gelmemiş vaka sıraya girmez */
export const eksikCizimler = (): string[] => eksikCizimleri('kuzu', OYUN_DOSYALARI);

/** her oynayışta değişen söyleyiş (veri.ts → SOZLER_2; test kipinde hep ilki) */
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'kuzu', klasor: 'kuzu', dusunme: DUSUNME_5, dosyalar: OYUN_DOSYALARI,
    hasta: { ad: 'Kuzu\'nun söküğü', kutu: MASA.kuzu, bekleme: [KUZU.uzgun[0], KUZU.uzgun[1]], kirp: KUZU.uzgunKirp, sevinc: [KUZU.sevinc[0], KUZU.sevinc[1]], son: [KUZU.son[0], KUZU.son[0], KUZU.son[1], KUZU.son[1]],
      // Yıldız kulakta asılı kalmasın, dört pozda da fiyonkun düğümünü izlesin.
      yildizNoktalari: {
        [KUZU.sevinc[0]]: { x: 387, y: 627 }, [KUZU.sevinc[1]]: { x: 383, y: 583 },
        [KUZU.son[0]]: { x: 388, y: 550 }, [KUZU.son[1]]: { x: 360, y: 555 },
      },
      dokunma: MASA.sokuk, dugme: SOKUK_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [KUZU.cirt, KUZU.dugme, KUZU.firca, KUZU.yama.kalp], seritAletleri: [KUZU.cirt, KUZU.dugme, KUZU.firca],
    yakinFon: KUZU.fon,
    sesler: [...Object.keys(SOZLER), ...Object.keys(SOZLER).map(a => a + '-2'), ...EFEKTLER],
    // Lokum'un klonu yok: girişte Kuzu'nun "mee"si; kapanışta "Mee!" ve dışarıdan Lokum'un "Kuzu'm!"u (yazılı)
    sozler: { giris: soz('kz-mee'), canta: 'lk-canta-2', son: soz('kz-mee'), sonSonra: 'lk-son' },
    kapanis: KAPANIS,
  }, I => kurKuzu(I));
}

function kurKuzu(I: Iskelet) {
  // 14 Aralık: oyunda her onarım tek dokunuş: üç pamuk, bir yama, bir bant, bir düğme, kurdele, fırça. Köşeye basma, düğme çevirme
  // ve sıkma aynı onarımın tekrarlarıydı; yalnız akış testlerinde.
  const Z = TEST_MODU ? ZORLUK[I.yas] : { ...ZORLUK[I.yas], itHiz: 99, cirtHiz: 99, pamuk: Math.min(3, ZORLUK[I.yas].pamuk), yun: Math.min(3, ZORLUK[I.yas].yun), yunOv: Math.min(Math.PI * 1.4, ZORLUK[I.yas].yunOv) };
  // her oynayışta değişen (DOKTOR-PLAN madde 11; veri.ts → kuzuCesitSec): pamukların ve yün tutamlarının yeri, yamaların dizilişi
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const C = I.cesitli ? cesitKur('kuzu', r => kuzuCesitSec(r), I.rast, 3) : kuzuCesitSabit();
  const PAM = C.pamukYerleri, YUN = C.yunYerleri;
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: SozAdi) => I.soyle(soz(ad));
  // ——————————————————————————— durum
  const pamukYerinde = PAM.map(() => false);
  let itilen = 0, pamukHizi = 0, sepettenAlindi = false, secilen: YamaTuru | null = null, yamaKondu = false, yapisik = KOSELER.map(() => false);
  let cirt = cirtBaslangici(), cirtHizi = 0, kivrik = false, cevir = cevirBaslangici(), dugmeTakili = false, cevirTut: { id: number } | null = null, sonYarim = 0, dugmeBitti = false;
  let solTamam = false, sagTamam = false, kurdeleTut: { id: number; uc: 'sol' | 'sag' | 'fiyonk'; y: number } | null = null, bagli = false;
  const yunBitti = YUN.map(() => false), yunOv = YUN.map(() => 0), yunAci: (number | null)[] = YUN.map(() => null);
  let pofKalan = 0, meeKalan = 0, sasirKalan = 0, kikirKalan = 0, utanKalan = 0, gidikKalan = 0, merakKalan = 0, mutluKalan = 0, sesAni = 0, tozAni = 0, yuzSimdi: YuzPozu = 'uzgun';
  let geriCikti = false, firladi = false, kaydi = false, kivrildi = false;
  const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, sure(ms)));
  const mee = (kazanc = 1) => { ses('kz-mee', kazanc, 0.95 + Math.random() * 0.1); meeKalan = 700; void oynat(KUZU.mee, { x: YUZ.x - 120, y: YUZ.y - 160 }, 400, 300, KARE_MS.mee); };

  // ——————————————————————————— yakın plan katmanları (fonun üstünde, alttan üste)
  const y = I.yakin;
  const govdeY = yigin([...KUZU.govde, KUZU.govdePof, KUZU.govdeMee], 'vk-fon vk-tam', { g: 2048, y: 1152, kayma: { x: 6, y: 18 }, koyu: 0.28 });   // Kuzu yumuşak zemine otursun (kit → oturmaGolgesi)
  const yuzY = yigin(Object.values(KUZU.yuz), 'vk-katman kz-yuz'); ortala(yuzY.kutu, YUZ, 400, 400);
  const canli = canliBekleme<YuzPozu>({ uzgun: [['uzgun', 2400], ['merak', 1100]], mutlu: [['mutlu', 2200], ['gulen', 1100], ['mutlu', 1600], ['merak', 800]] }, 'gulen', () => hop(yuzY.kutu, 12, 260));
  // uzatma (DOKTOR-Y5-Y10-UZATMA, çizimsiz): yün kabarınca oyuncak Kuzu'yu karnından sık; yüz gizli sürprizin tetiği, sıkma yeri karın
  const sikAlani = el('button', 'vk-katman kz-sik'); sikAlani.type = 'button'; sikAlani.setAttribute('aria-label', 'Kuzu’yu sık'); sikAlani.hidden = true;
  ortala(sikAlani, KARIN, 380, 320);
  let sikBekle = false, sikilan = 0;
  const sokukR = resim(KUZU.sokuk, 'vk-katman kz-sokuk'); ortala(sokukR, SOKUK, 360, 300);
  const kulakSokuk = resim(KUZU.kulakSokuk, 'vk-katman kz-kulak-sokuk'); ortala(kulakSokuk, { x: (KULAK_YIRTIK.bas.x + KULAK_YIRTIK.son.x) / 2, y: (KULAK_YIRTIK.bas.y + KULAK_YIRTIK.son.y) / 2 }, 400, 200);
  const cirtR = resim(KUZU.cirtYarim, 'vk-katman kz-cirt-bant'); ortala(cirtR, { x: (KULAK_YIRTIK.bas.x + KULAK_YIRTIK.son.x) / 2 + 6, y: (KULAK_YIRTIK.bas.y + KULAK_YIRTIK.son.y) / 2 + 6 }, 400, 200);   /* üst köşesi baş yününün çizgisine değmesin */ cirtR.hidden = true;
  // kulak 35° aşağı eğik: söküğün ve bandın çizimleri yatay, kulağın boyunca döner (söküğün kendisi 6° eğik çizilmiş)
  kulakSokuk.style.rotate = '29deg'; cirtR.style.rotate = '35deg';
  const kurdeleY = yigin([KUZU.kurdeleSonuk, KUZU.kurdeleCozuk, KUZU.kurdeleBagli], 'vk-fon vk-tam kz-kurdele-kati');
  kurdeleY.kutu.style.transformOrigin = `${KURDELE.boyun.x}px ${KURDELE.boyun.y}px`;
  const yunler = YUN.map(p => { const r = yigin(KUZU.yun, 'vk-katman kz-yun'); ortala(r.kutu, p, YUN_BOYU, YUN_BOYU); r.kutu.hidden = true; return r; });   // fırça sırası gelince görünür (gec → kabart)
  const yamaYer = yigin([...Object.values(KUZU.yamaYerinde), ...Object.values(KUZU.yamaYapisik)], 'vk-katman kz-yama-yer'); ortala(yamaYer.kutu, SOKUK, 300, 300); yamaYer.kutu.hidden = true;
  const koseler = KOSELER.map((p, i) => { const b = el('button', 'vk-katman kz-kose'); b.type = 'button'; b.setAttribute('aria-label', 'Yamanın köşesi ' + (i + 1)); ortala(b, p, KOSE_DUGMESI, KOSE_DUGMESI); b.hidden = true; return b; });
  const gozR = el('button', 'vk-katman kz-goz'); gozR.type = 'button'; gozR.setAttribute('aria-label', 'Düğme göz'); ortala(gozR, GOZ, 240, 240); gozR.hidden = true;
  const gozY = yigin(KUZU.dugmeYerinde, 'kz-dolu kz-goz-resmi'); gozR.append(gozY.kutu);
  // Ok saat yönünü gösterir. Çocuk düğmeyi çevirdikçe halka dolar.
  const cevirRehberi = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  cevirRehberi.setAttribute('viewBox', '0 0 240 240');
  cevirRehberi.setAttribute('aria-hidden', 'true');
  cevirRehberi.classList.add('kz-cevir-rehberi');
  cevirRehberi.innerHTML = '<circle class="kz-cevir-iz" cx="120" cy="120" r="85"/><circle class="kz-cevir-dolgu" cx="120" cy="120" r="85" pathLength="100" transform="rotate(-90 120 120)" stroke-dasharray="0 100"/><path d="M 128 35 A 85 85 0 0 1 186 66 M 187 48 L 187 67 L 169 64"/>';
  const cevirDolgu = cevirRehberi.querySelector('.kz-cevir-dolgu')!;
  if (TEST_MODU) gozR.append(cevirRehberi);
  const pamuklar = PAM.map((p, i) => { const b = el('button', 'vk-katman kz-pamuk'); b.type = 'button'; b.setAttribute('aria-label', 'Pamuk ' + (i + 1)); ortala(b, p, 210, 210); b.append(resim(KUZU.pamuk[i], 'kz-dolu')); return b; });
  const sepet = el('button', 'vk-katman kz-sepet'); sepet.type = 'button'; sepet.setAttribute('aria-label', 'Pamuk sepeti'); koy(sepet, SEPET);
  const sepetY = yigin([KUZU.sepet, KUZU.sepetBos], 'kz-dolu'); sepet.append(sepetY.kutu);
  const yamaKonumu = (t: YamaTuru): Nokta => yamaRafYeri(C, t);
  const yamaButonlari = Object.fromEntries(YAMA_TURLERI.map(t => { const b = el('button', 'vk-katman kz-yama'); b.type = 'button'; b.setAttribute('aria-label', 'Yama: ' + { kalp: 'kalp', yildiz: 'yıldız', pati: 'pati' }[t]); ortala(b, yamaKonumu(t), YAMA_ARALIGI, SEC_DUGMESI); b.append(resim(KUZU.yama[t], 'kz-dolu')); return [t, b]; })) as Record<YamaTuru, HTMLButtonElement>;
  const isik = resim(KUZU.yamaIsik, 'vk-katman kz-isik'); isik.hidden = true;
  const boyunGorsel = { x: KURDELE.boyun.x, y: KURDELE.boyun.y + 34 };
  const kurdeleSol = el('button', 'vk-katman kz-kurdele'); kurdeleSol.type = 'button'; kurdeleSol.setAttribute('aria-label', 'Kurdelenin sol ucu'); kurdeleSol.append(resim(KUZU.kurdeleSol, 'kz-dolu'));
  const kurdeleSag = el('button', 'vk-katman kz-kurdele'); kurdeleSag.type = 'button'; kurdeleSag.setAttribute('aria-label', 'Kurdelenin sağ ucu'); kurdeleSag.append(resim(KUZU.kurdeleSag, 'kz-dolu'));
  const capraz = resim(KUZU.kurdeleCapraz, 'vk-katman kz-capraz'); ortala(capraz, { x: KURDELE.boyun.x, y: KURDELE.boyun.y + 56 }, 220, 165);   // boynun altında, uçlarla aynı incelikte: ağza taşmaz
  capraz.hidden = true;
  const fiyonk = el('button', 'vk-katman kz-fiyonk'); fiyonk.type = 'button'; fiyonk.setAttribute('aria-label', 'Fiyonk'); ortala(fiyonk, boyunGorsel, 260, 200); fiyonk.hidden = true;
  const fiyonkY = yigin(KUZU.kurdeleFiyonk, 'kz-dolu'); fiyonk.append(fiyonkY.kutu);
  ortala(kurdeleSol, KURDELE.sol, KURDELE_DUGMESI, KURDELE_DUGMESI); ortala(kurdeleSag, KURDELE.sag, KURDELE_DUGMESI, KURDELE_DUGMESI);
  y.append(govdeY.kutu, kurdeleY.kutu, sokukR, kulakSokuk, cirtR, ...yunler.map(r => r.kutu), yuzY.kutu, yamaYer.kutu, isik, sepet, ...Object.values(yamaButonlari), ...pamuklar, ...koseler, gozR, capraz, kurdeleSol, kurdeleSag, fiyonk, sikAlani);
  // şerit: cırt cırt bant, düğme göz, fırça
  const dokCirt = I.dokDugmesi(0, KUZU.cirt, 'Cırt cırt bant');
  const dokDugme = I.dokDugmesi(1, KUZU.dugme, 'Düğme göz');
  let dugmeYerlesiyor = false;
  const dokFirca = I.dokDugmesi(2, KUZU.firca, 'Yumuşak fırça');
  // eldeki aletler
  const pamukElY = yigin([...KUZU.pamuk, KUZU.sepetPamuk], 'vk-alet-yigin');
  const cirtElY = yigin([KUZU.cirt, KUZU.cirtKivrik], 'vk-alet-yigin');
  I.aletEkle('pamuk', ALETLER.pamuk, [pamukElY.kutu], KUZU.pamuk[0]);
  // Yıldız, pati ve kalp sürüklenirken her birinin gölgesi kendi biçiminde.
  for (const t of YAMA_TURLERI) I.aletEkle(KUZU.yama[t], ALETLER.yama, [resim(KUZU.yama[t])], KUZU.yama[t]);
  I.aletEkle('cirt', ALETLER.cirt, [cirtElY.kutu], KUZU.cirt);
  I.aletEkle('dugme', ALETLER.dugme, [resim(KUZU.dugme)], KUZU.dugme);
  I.aletEkle('firca', ALETLER.firca, [resim(KUZU.firca)], KUZU.firca);

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => {
    I.asamaGec(a);
    if (a === 'kabart') yunler.slice(0, Z.yun).forEach(r => { r.kutu.hidden = false; pop(r.kutu, 240); });   // yalnız fırçalanacak kıvrımlar; beden dolduktan sonra
    kurdeleSol.hidden = kurdeleSag.hidden = a !== 'kurdele' || bagli;
    dokCirt.hidden = !(['giris', 'canta', 'tikistir', 'sec', 'yama', 'kose', 'cirt'].includes(a));
    dokDugme.hidden = !(['giris', 'canta', 'tikistir', 'sec', 'yama', 'kose', 'cirt', 'dugme'].includes(a)) || dugmeTakili;
  };
  const ilerle = () => gec(sonrakiAsama(asama()));
  const dolgu = () => { const k = dolguKademesi(itilen, Z.pamuk); govdeY.goster(KUZU.govde[k]); if (!bagli) kurdeleY.goster(k < 2 ? KUZU.kurdeleSonuk : KUZU.kurdeleCozuk); };   // pamuğu eksikken başı yukarıda: kurdele de oraya uzanır

  // ——————————————————————————— 1 · pamukları söküğe tıkıştır (aletDugmesi ile ele alınır; kalkınca yerine mi diye bakılır)
  let tutulanPamuk = -1;
  pamuklar.forEach((b, i) => I.aletDugmesi(b, 'pamuk', () => asama() === 'tikistir' && !pamukYerinde[i], () => { tutulanPamuk = i; pamukElY.goster(KUZU.pamuk[i]); pamukHizi = 0; }));
  I.aletDugmesi(sepet, 'pamuk', () => asama() === 'tikistir' && Z.pamuk > PAM.length && !sepettenAlindi && pamukYerinde.every(Boolean), () => { tutulanPamuk = -2; pamukElY.goster(KUZU.sepetPamuk); pamukHizi = 0; });
  function pamukGeriCiksin() {
    // hızlı itildi: yerine giren bir pamuk karşı taraftan "pof" diye geri çıkar
    const i = pamukYerinde.findIndex(Boolean);
    if (i < 0) return;
    geriCikti = true;
    pamukYerinde[i] = false; itilen--; dolgu();
    pamuklar[i].hidden = false; pamuklar[i].animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.25)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: sure(320), easing: 'ease-out' });
    void oynat(PAMUK_ACIL, PAM[i], 240, 240, 60); ses('kz-pof');
    pofKalan = sure(300);
    sasirKalan = 900; mee(0.8); kinoTepki('sasir', 700, 18);
  }

  // ——————————————————————————— 2 · yama seç
  YAMA_TURLERI.forEach(t => yamaButonlari[t].addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || I.tutulan() || yamaKondu) return;
    // Yama söküğe oturana kadar çocuk başka birini alabilir.
    if (asama() === 'sec' || (asama() === 'yama' && secilen !== t)) {
      secilen = t; ortala(isik, yamaKonumu(t), 216, 216); isik.hidden = false; pop(yamaButonlari[t], 260); ses('kz-yama', 0.7, 1.1); mutluKalan = 700; kinoTepki('sevin', 500, 14);
      yamaYer.goster(KUZU.yamaYerinde[t]);
      gec('yama');
      if (TEST_MODU) ziplat(yamaButonlari[t]); else I.kendiGit(yamaButonlari[t]);
      return;
    }
    if (asama() !== 'yama') { titret(yamaButonlari[t]); ses('kz-yama', 0.3, 1.3); }
  }));
  YAMA_TURLERI.forEach(t => I.aletDugmesi(yamaButonlari[t], KUZU.yama[t], () => asama() === 'yama' && !yamaKondu && secilen === t));

  // ——————————————————————————— 4 · yamanın köşelerine bas
  koseler.forEach((b, i) => b.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'kose' || yapisik[i]) return;
    yapisik[i] = true; b.hidden = true;
    ses('kz-pit', 0.9, 0.9 + yapisik.filter(Boolean).length * 0.1);
    void oynat(KUZU.kosePit, KOSELER[i], 160, 160, KARE_MS.pit);
    yamaYer.kutu.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: sure(160) });
    mutluKalan = 500; kinoTepki('sevin', 400, 10);
    if (yapisik.every(Boolean)) yamaYapisti();
  }));
  function yamaYapisti() {
      yamaYer.goster(KUZU.yamaYapisik[secilen!]); pop(yamaYer.kutu, 260); parilti(SOKUK, 240);
      // Masaya dönünce sepetteki örnek kalp yerine çocuğun seçtiği şekli göster.
      const ornek = I.adres(KUZU.yama.kalp);
      const secim = I.adres(KUZU.yama[secilen!]);
      if (secim) for (const r of I.hub.querySelectorAll<HTMLImageElement>('.vk-hub-serit img')) {
        if (r.getAttribute('src') === ornek) r.src = secim;
      }
      const masaPozlari = [...KUZU.sevinc, ...KUZU.son];
      const yerler = [[730, 525], [725, 540], [730, 500], [725, 515]] as const;
      const kareler = I.hub.querySelectorAll<HTMLImageElement>('.vk-zipzip > img');
      masaPozlari.forEach((ad, i) => {
        const kare = Array.from(kareler).find(r => r.getAttribute('src') === I.adres(ad));
        if (!kare) return;
        const yama = resim(KUZU.yamaYapisik[secilen!], 'kz-masa-yamasi');
        const [x, y] = yerler[i];
        ortala(yama, { x, y }, 118, 118);
        kare.after(yama);
      });
      ses('e-cin', 0.6); soyle('lk-yama'); mee();
      gec('cirt'); if (!I.soruAcik()) ziplat(dokCirt);
  }

  // ——————————————————————————— 6 · düğmeyi saat yönünde çevir
  /** ters yöne çevirmeyi sürdüren çocukta ses ve yaylanma üst üste binmesin (ms) */
  const YAYLANMA_ARASI = 1400;
  let yaylanmaAni = -Infinity;
  gozR.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || cevirTut || asama() !== 'dugme' || !dugmeTakili || dugmeBitti) return;
    cevirTut = { id: e.pointerId };
    cevir = { ...cevir, aci: null };
    try { gozR.setPointerCapture(e.pointerId); } catch { /* */ }
    ses('kz-vida', 0.4, 1.3);
  });
  addEventListener('pointermove', e => {
    if (!cevirTut || e.pointerId !== cevirTut.id) return;
    cevir = cevirAdimi(cevir, I.noktaya(e));
    gozY.kutu.style.rotate = `${((cevir.toplam * 180) / Math.PI).toFixed(1)}deg`;
    cevirDolgu.setAttribute('stroke-dasharray', Math.min(100, Math.max(0, 100 * cevir.toplam / Z.dugme)) + ' 100');
    const yt = yarimTur(cevir.toplam);
    if (yt > sonYarim) { sonYarim = yt; ses('kz-vida', 0.8, 0.9 + yt * 0.06); void oynat(KUZU.vida, GOZ, 300, 300, KARE_MS.vida); gozY.goster(KUZU.dugmeYerinde[yt % 2]); kikirKalan = 400; }
    if (firladiMi(cevir)) { if (performance.now() - yaylanmaAni > YAYLANMA_ARASI) dugmeYaylandi(); else cevir = { ...cevir, ters: 0 }; }
    if (cevir.toplam >= Z.dugme) { cevirTut = null; dugmeTamam(); }
  }, { signal: I.iptal });
  function dugmeTamam() {
      dugmeBitti = true;
      parilti(GOZ, 220); ses('e-cin', 0.6); soyle('lk-goz'); mee(); mutluKalan = 1200; kinoTepki('sevin', 800, 24);
      ilerle(); ziplat(kurdeleSol);
  }
  const cevirBirak = (e: PointerEvent) => { if (cevirTut && e.pointerId === cevirTut.id) cevirTut = null; };
  addEventListener('pointerup', cevirBirak, { signal: I.iptal });
  addEventListener('pointercancel', cevirBirak, { signal: I.iptal });
  /** Ters çevrildi: düğme yay gibi esner, "pıt" der, yuvasında kalır. Emek kaybolmaz; çocuk parmağını kaldırmadan sürdürür.
   *  Önce fırlayıp tepsiye dönüyordu ve küçük bir kaza sürüklemesi takılmış düğmeyi geri düşürüyordu (14 Aralık). */
  function dugmeYaylandi() {
    yaylanmaAni = performance.now();
    firladi = true; cevir = { ...cevir, ters: 0 };
    ses('kz-firla', 0.7); void oynat([KUZU.dugmePit], GOZ, 300, 300, 260);
    gozY.kutu.animate([{ scale: '1' }, { scale: '1.28 .8', offset: 0.22 }, { scale: '.84 1.22', offset: 0.48 }, { scale: '1.1 .94', offset: 0.74 }, { scale: '1' }], { duration: sure(460), easing: 'ease-out' });
    sasirKalan = 700; mee(0.7); kinoTepki('sasir', 600, 16);
  }

  // ——————————————————————————— 7 · kurdele: uçları çaprazla, fiyonku çek
  const kurdeleBas = (uc: 'sol' | 'sag' | 'fiyonk') => (e: PointerEvent) => {
    if (e.button !== 0 || I.tutulan() || kurdeleTut || asama() !== 'kurdele' || bagli) return;
    kurdeleTut = { id: e.pointerId, uc, y: I.noktaya(e).y };
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* */ }
    ses('kz-kurdele', 0.4, 1.3);
  };
  kurdeleSol.addEventListener('pointerdown', kurdeleBas('sol'));
  kurdeleSag.addEventListener('pointerdown', kurdeleBas('sag'));
  fiyonk.addEventListener('pointerdown', kurdeleBas('fiyonk'));
  addEventListener('pointermove', e => {
    if (!kurdeleTut || e.pointerId !== kurdeleTut.id) return;
    const p = I.noktaya(e);
    if (kurdeleTut.uc === 'fiyonk') {
      const c = kurdeleTut.y - p.y;
      fiyonk.style.transform = `translateY(${-Math.max(0, Math.min(c, FIYONK_CEK))}px)`;
      if (c >= FIYONK_CEK) { kurdeleTut = null; void bagla(); }
      return;
    }
    const b = kurdeleTut.uc === 'sol' ? kurdeleSol : kurdeleSag;
    ortala(b, { x: p.x, y: KURDELE.sol.y + Math.min(60, Math.max(-60, p.y - KURDELE.sol.y)) }, KURDELE_DUGMESI, KURDELE_DUGMESI);
    if (kurdeleTut.uc === 'sol' && !solTamam && solGecti(p.x)) { solTamam = true; kurdeleTut = null; ses('kz-kurdele', 0.8); pop(b, 200); fiyonkHazir(); }
    else if (kurdeleTut.uc === 'sag' && !sagTamam && sagGecti(p.x)) { sagTamam = true; kurdeleTut = null; ses('kz-kurdele', 0.8, 1.1); pop(b, 200); fiyonkHazir(); }
  }, { signal: I.iptal });
  const kurdeleBirak = (e: PointerEvent) => {
    if (!kurdeleTut || e.pointerId !== kurdeleTut.id) return;
    const uc = kurdeleTut.uc; kurdeleTut = null;
    if (uc === 'sol' && !solTamam) { ortala(kurdeleSol, KURDELE.sol, KURDELE_DUGMESI, KURDELE_DUGMESI); kikirKalan = 500; ses('kz-kurdele', 0.4, 0.8); }
    if (uc === 'sag' && !sagTamam) { ortala(kurdeleSag, KURDELE.sag, KURDELE_DUGMESI, KURDELE_DUGMESI); kikirKalan = 500; ses('kz-kurdele', 0.4, 0.8); }
    if (uc === 'fiyonk') { fiyonk.style.transform = ''; ziplat(fiyonk); }
  };
  addEventListener('pointerup', kurdeleBirak, { signal: I.iptal });
  addEventListener('pointercancel', kurdeleBirak, { signal: I.iptal });
  function fiyonkHazir() {
    kinoTepki('sevin', 400, 12); utanKalan = 500;
    if (!solTamam || !sagTamam) return;
    kurdeleSol.hidden = kurdeleSag.hidden = true;
    capraz.hidden = false; pop(capraz, 220);
    // oyunda iki uç çaprazlanınca fiyonk kendisi bağlanır; düğüm çaprazın üstüne binmez, bagla() içinde yerine gelir
    if (!TEST_MODU) { setTimeout(() => { if (I.calisiyor() && !bagli) void bagla(); }, 520); return; }
    fiyonk.hidden = false; fiyonkY.goster(KUZU.kurdeleFiyonk[0]); pop(fiyonk, 240);
    ziplat(fiyonk);
    I.asamaGec('kurdele');
  }
  async function bagla() {
    bagli = true;
    capraz.hidden = true; fiyonk.hidden = false; fiyonkY.goster(KUZU.kurdeleFiyonk[0]);
    await bekle(KARE_MS.fiyonk);
    fiyonkY.goster(KUZU.kurdeleFiyonk[1]); ses('kz-kurdele', 1, 1.1);
    await bekle(KARE_MS.fiyonk * 2);
    fiyonk.hidden = true;
    kurdeleY.goster(KUZU.kurdeleBagli); pop(kurdeleY.kutu, 240); parilti(KURDELE.boyun, 220);
    ses('e-cin', 0.6); soyle('lk-kurdele'); mee(); mutluKalan = 1000; kinoTepki('sevin', 700, 22);
    ilerle(); ziplat(dokFirca);
  }

  // ——————————————————————————— aletleri ele alma
  I.aletDugmesi(dokCirt, 'cirt', () => asama() === 'cirt', () => { cirtElY.goster(KUZU.cirt); kivrik = false; cirtHizi = 0; });
  I.aletDugmesi(dokDugme, 'dugme', () => asama() === 'dugme' && !dugmeYerlesiyor && !dugmeTakili);
  I.aletDugmesi(dokFirca, 'firca', () => asama() === 'kabart');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokDugme, [dokCirt, dokFirca], () => GOZ);
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  I.hangiAlet(DUSUNME_5[1], dokCirt, [dokFirca], () => ({ x: (KULAK_YIRTIK.bas.x + KULAK_YIRTIK.son.x) / 2, y: (KULAK_YIRTIK.bas.y + KULAK_YIRTIK.son.y) / 2 }));

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    if (a === 'tikistir') { const kalan = pamuklar.filter((_, i) => !pamukYerinde[i]); return kalan.length ? kalan : (Z.pamuk > PAM.length && !sepettenAlindi ? [sepet] : []); }
    if (a === 'sec') return Object.values(yamaButonlari);
    if (a === 'yama') return secilen ? [yamaButonlari[secilen]] : [];
    if (a === 'kose') return koseler.filter((_, i) => !yapisik[i]);
    if (a === 'cirt') return [dokCirt];
    if (a === 'dugme') return dugmeYerlesiyor ? [] : dugmeTakili ? (TEST_MODU ? [gozR] : []) : [dokDugme];
    if (a === 'kurdele') return !solTamam ? [kurdeleSol] : !sagTamam ? [kurdeleSag] : TEST_MODU ? [fiyonk] : [];
    if (a === 'kabart') return sikBekle ? [sikAlani] : [dokFirca];
    return [];
  };

  // ——— uzatma · Kuzu'yu sık: her sıkışta gövde yumuşakça basılır, "mee" incelir; sonuncusunda kalpler ve kutlama
  sikAlani.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || !sikBekle) return;
    sikilan++;
    pofKalan = sure(180);
    ses('kz-mee', 0.8, 1 + sikilan * 0.12); meeKalan = 500; kikirKalan = 600; kinoTepki('sevin', 350, 10);
    void oynat(KUZU.kalp, { x: KARIN.x + 60, y: KARIN.y - 180 }, 140, 140, KARE_MS.kalp, { kay: 140 });
    if (sikilan >= SIKMA[I.yas]) {
      sikBekle = false; sikAlani.hidden = true; sikAlani.classList.remove('vk-sirada'); ses('e-cin', 0.6, 1.2);
      setTimeout(() => { if (I.calisiyor()) { gec('kutlama'); void I.kutla(); } }, sure(700));
    }
  }, { signal: I.iptal });

  // Göz, ağız ve tamir edilen parçalar da oyuncakla birlikte zıplar.
  const gizli = gizliKino(I, () => {
    ses('kz-mee', 0.9, 1.15); kikirKalan = 800;
    for (const katman of [govdeY.kutu, yuzY.kutu, kurdeleY.kutu, sokukR, kulakSokuk, cirtR, ...yunler.map(r => r.kutu), yamaYer.kutu, gozR, capraz, kurdeleSol, kurdeleSag, fiyonk]) {
      katman.animate([{ translate: '0 0' }, { translate: '0 -34px' }, { translate: '0 0' }], { duration: sure(340), easing: 'ease-out' });
    }
  }, () => yuzY.kutu);

  return {
    yaklasinca: () => { gec('tikistir'); pamuklar.forEach(ziplat); },
    ornek: (bas: Nokta) => {
      switch (asama()) {
        case 'tikistir': case 'yama': return [SOKUK];
        case 'cirt': return [KULAK_YIRTIK.bas, KULAK_YIRTIK.son];
        case 'dugme': return dugmeTakili ? daireIzi(GOZ, 90, 90) : [GOZ];
        case 'kurdele': return !solTamam ? [{ x: KURDELE.sag.x + 30, y: KURDELE.sag.y }] : !sagTamam ? [{ x: KURDELE.sol.x - 30, y: KURDELE.sol.y }] : [{ x: bas.x, y: bas.y - FIYONK_CEK }];
        case 'kabart': return sikBekle ? [] : YUN.filter((_, i) => i < Z.yun && !yunBitti[i]).flatMap(p => daireIzi(p, 62, 62));
        default: return [];
      }
    },
    kutlamaYeri: { x: 900, y: 480 },
    siradaki,
    kinoSasirsin: () => sasirKalan > 0,
    bosDokunus: (p: Nokta) => { if (uzak(p, YUZ) < 200 || sokuktaMi(p)) mee(0.6); },
    kalkinca: (t: Tutulan, iptalEdildi: boolean) => {
      const uc = I.ucNoktasi(t);
      if (iptalEdildi) return false;
      if (t.ad === 'pamuk' && asama() === 'tikistir') {
        if (!sokuktaMi(uc)) { ses('kz-pof', 0.4, 1.3); kikirKalan = 400; return false; }
        const i = tutulanPamuk;
        void I.yerineKoy(t, SOKUK, 0.3, 160).then(() => {
          if (i >= 0) { pamukYerinde[i] = true; pamuklar[i].hidden = true; } else { sepettenAlindi = true; sepetY.goster(KUZU.sepetBos); }
          itilen++; dolgu();
          if (itilen < Z.pamuk) I.tini(itilen / Z.pamuk);
          ses('kz-it', 0.9, 0.9 + itilen * 0.08); void oynat(KUZU.pamukParca, SOKUK, 300, 300, KARE_MS.parca, { kay: 60 });
          utanKalan = 500; kinoTepki('sevin', 400, 12);
          if (itilen >= Z.pamuk) {
            sokukR.classList.add('kz-kapandi'); ses('e-cin', 0.5); soyle('lk-pamuk'); mee();
            ilerle(); Object.values(yamaButonlari).forEach(ziplat);
          } else if (itilen >= PAM.length) ziplat(sepet);
        });
        return true;
      }
      if (secilen && t.ad === KUZU.yama[secilen] && asama() === 'yama') {
        const yer = yamaYeri(uc);
        if (yer === 'tam') {
          yamaKondu = true;
          const yama = yamaButonlari[secilen];
          void I.yerineKoy(t, SOKUK, 1, 180).then(() => {
            if (!I.calisiyor()) return;
            yama.hidden = true; isik.hidden = true;
            yamaYer.kutu.hidden = false; pop(yamaYer.kutu, 220); ses('kz-yama');
            if (!TEST_MODU) { yapisik.fill(true); kinoTepki('sevin', 500, 14); setTimeout(() => { if (I.calisiyor()) yamaYapisti(); }, 420); return; }
            koseler.forEach(b => { b.hidden = false; }); kinoTepki('sevin', 500, 14);
            ilerle(); koseler.forEach(ziplat);
          });
          return true;
        }
        if (yer === 'kayar') {
          // kaymış yama: kayıp düşer, yerine döner
          void oynat(KUZU.kayma, uc, 300, 300, KARE_MS.kayma * 2, { kay: -220, don: 40 });
          kaydi = true; ses('kz-kay'); kikirKalan = 700; kinoTepki('sasir', 500, 14);
        }
        return false;
      }
      if (t.ad === 'dugme' && asama() === 'dugme') {
        if (uzak(uc, GOZ) > 110) { ses('kz-pit', 0.4, 0.8); return false; }
        // Yerine uçtuğu 160 ms boyunca aynı düğme yeniden ele alınamaz.
        dugmeYerlesiyor = true;
        dokDugme.disabled = true;
        void I.yerineKoy(t, GOZ, 1, 160).then(() => {
          dugmeYerlesiyor = false;
          if (!I.calisiyor() || asama() !== 'dugme' || dugmeTakili) return;
          dugmeTakili = true; gozR.hidden = false; gozY.goster(KUZU.dugmeYerinde[0]); gozY.kutu.style.rotate = '0deg'; pop(gozR, 220);
          dokDugme.hidden = true; ses('kz-pit', 0.8); merakKalan = 800; kinoTepki('sevin', 400, 12);
          if (!TEST_MODU) {
            // takılan düğme kendi kendine bir tur döner ve yerine oturur
            ses('kz-vida', 0.8); void oynat(KUZU.vida, GOZ, 300, 300, KARE_MS.vida);
            gozY.kutu.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 620, easing: 'ease-in-out' });
            setTimeout(() => { if (I.calisiyor()) dugmeTamam(); }, 660);
            return;
          }
          I.asamaGec('dugme'); ziplat(gozR);
        });
        return true;
      }
      return false;
    },
    kare: (dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number) => {
      meeKalan = Math.max(0, meeKalan - dt); sasirKalan = Math.max(0, sasirKalan - dt); kikirKalan = Math.max(0, kikirKalan - dt); utanKalan = Math.max(0, utanKalan - dt);
      // Gerçek sıkışma ve seslenme pozları aynı göz yuvasına hizalı.
      // Hızlı ikinci dokunuşta eski bir zamanlayıcı pozu erken bitirmesin.
      pofKalan = Math.max(0, pofKalan - dt);
      if (pofKalan > 0) govdeY.goster(KUZU.govdePof);
      else if (meeKalan > 480) govdeY.goster(KUZU.govdeMee);
      else if (govdeY.simdi() === KUZU.govdeMee || govdeY.simdi() === KUZU.govdePof) dolgu();
      gidikKalan = Math.max(0, gidikKalan - dt); merakKalan = Math.max(0, merakKalan - dt); mutluKalan = Math.max(0, mutluKalan - dt);
      const a = asama();
      const poz = canli(yuzPozu({ asama: a, meeKalan, sasirKalan, kikirKalan, utanKalan, gidikKalan, merakKalan, mutluKalan, an }), a, an);
      if (poz !== yuzSimdi) { yuzSimdi = poz; yuzY.goster(KUZU.yuz[poz]); }
      if (!h || !uc) return;
      // ——— 1 · pamuk: hızlı itince karşı taraftan biri geri çıkar
      if (h.ad === 'pamuk' && a === 'tikistir') {
        pamukHizi = ortalamaHiz(pamukHizi, yol / Math.max(1, dt), dt);
        if (sokuktaMi(uc) && pamukHizi > Z.itHiz && pamukYerinde.some(Boolean) && an - sesAni > 1200) { sesAni = an; pamukGeriCiksin(); }
        if (sokuktaMi(uc)) merakKalan = 200;
        return;
      }
      // ——— 5 · cırt cırt: kulağın yırtığı boyunca; hızlıysa bant kıvrılır
      if (h.ad === 'cirt' && a === 'cirt') {
        cirtHizi = ortalamaHiz(cirtHizi, yol / Math.max(1, dt), dt);
        if (kivrik) { if (!yirtikta(uc)) { kivrik = false; cirtElY.goster(KUZU.cirt); cirt = cirtBaslangici(); cirtR.hidden = true; } return; }
        if (!yirtikta(uc)) return;
        if (cirtHizi > Z.cirtHiz && cirtOrani(cirt) > 0.1) {
          kivrik = true; kivrildi = true; cirtElY.goster(KUZU.cirtKivrik); ses('kz-kivril'); kikirKalan = 800; kinoTepki('sasir', 600, 16);
          cirtR.hidden = true;
          return;
        }
        cirt = cirtAdimi(cirt, uc);
        const o = cirtOrani(cirt);
        cirtR.hidden = o <= 0; cirtR.style.clipPath = `inset(0 ${((1 - o) * 100).toFixed(1)}% 0 0)`;
        if (yol > 3 && an - sesAni > 160) { sesAni = an; ses('kz-cirt', 0.7, 0.9 + o * 0.3); void oynat(KUZU.cirtIz, uc, 300, 200, KARE_MS.iz); gidikKalan = 300; }
        if (o >= CIRT_TAMAM) {
          cirtR.style.clipPath = ''; cirtR.src = I.adres(KUZU.cirtTamam) ?? ''; cirtR.hidden = false; kulakSokuk.classList.add('kz-kapandi');
          void oynat(KUZU.kulakSallan, KULAK_YIRTIK.son, 155, 118, KARE_MS.sallan);
          ses('e-cin', 0.6); soyle('lk-kulak'); mee(); kinoTepki('sevin', 700, 20);
          void I.yerineKoy(h, { x: (KULAK_YIRTIK.bas.x + KULAK_YIRTIK.son.x) / 2, y: KULAK_YIRTIK.bas.y }, 0.3, 160);
          dokCirt.hidden = true;
          ilerle(); if (!I.soruAcik()) ziplat(dokDugme);
        }
        return;
      }
      // ——— 8 · kabart: yün kıvrımlarında küçük daireler
      if (h.ad === 'firca' && a === 'kabart') {
        const i = yunBul(uc, yunBitti, Z.yun, YUN);
        if (i < 0) return;
        const aci = Math.atan2(uc.y - YUN[i].y, uc.x - YUN[i].x);
        if (uzak(uc, YUN[i]) < 25) return;
        const once = yunAci[i]; yunAci[i] = aci;
        if (once === null) return;
        const f = Math.abs(Math.max(-0.6, Math.min(0.6, aciFarki(once, aci))));
        yunOv[i] += f;
        if (an - tozAni > 160 && f > 0.02) { tozAni = an; void oynat(KUZU.toz, uc, 300, 300, KARE_MS.toz, { kay: 80 }); ses('kz-firca', 0.6, 0.9 + Math.random() * 0.2); gidikKalan = 400; }
        if (yunOv[i] >= Z.yunOv) {
          yunBitti[i] = true; yunler[i].goster(KUZU.yun[1]); pop(yunler[i].kutu, 240);
          void oynat([KUZU.yunParilti], YUN[i], 300, 300, 400); ses('kz-toz', 0.7); kikirKalan = 600; kinoTepki('sevin', 400, 12);
          if (yunBitti.slice(0, Z.yun).every(Boolean)) {
            dokFirca.classList.add('us-kullanildi');
            I.birak(h); mee(); ses('e-cin', 0.6);
            for (let k = 0; k < 3; k++) setTimeout(() => void oynat(KUZU.kalp, { x: YUZ.x + 200 + k * 120, y: YUZ.y - 200 }, 160, 160, KARE_MS.kalp, { kay: 160 }), sure(k * 160));
            setTimeout(() => { if (!I.calisiyor()) return; if (!TEST_MODU) { gec('kutlama'); void I.kutla(); return; } sikBekle = true; sikAlani.hidden = false; sikAlani.classList.add('vk-sirada'); ziplat(sikAlani); }, sure(900));
          }
        }
      }
    },
    test: {
      gizli: () => gizli.sayi(),
      nokta: (ad: string) => {
        const p: Record<string, Nokta> = {
          sokuk: SOKUK, karin: KARIN, sepet: SEPET_PAMUGU, goz: GOZ, yuz: YUZ, boyun: KURDELE.boyun, kurdeleSol: KURDELE.sol, kurdeleSag: KURDELE.sag, kulakBas: KULAK_YIRTIK.bas, kulakSon: KULAK_YIRTIK.son,
          ...Object.fromEntries(PAM.map((q, i) => ['pamuk' + i, q])), ...Object.fromEntries(KOSELER.map((q, i) => ['kose' + i, q])), ...Object.fromEntries(YUN.map((q, i) => ['yun' + i, q])),
          ...Object.fromEntries(YAMA_TURLERI.map(t => ['yama-' + t, yamaKonumu(t)])),
        };
        return p[ad] ? I.ekrana(p[ad]) : null;
      },
      yuz: () => yuzSimdi,
      sayim: () => ({ sikilan, sikBekle, itilen, hedefPamuk: Z.pamuk, sepettenAlindi, secilen, yamaKondu, yapisik: yapisik.filter(Boolean).length, cirt: cirtOrani(cirt), kivrik, dugmeTakili, cevir: cevir.toplam, hedefDugme: Z.dugme, dugmeBitti, solTamam, sagTamam, bagli, yun: yunBitti.filter(Boolean).length, hedefYun: Z.yun, geriCikti, firladi, kaydi, kivrildi }),
      cizimler: () => ({ pamukBoyu: PAMUK_BOYU, yamaBoyu: YAMA_BOYU, dugmeBoyu: DUGME_BOYU, yunYaricapi: YUN_YARICAPI }),
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
