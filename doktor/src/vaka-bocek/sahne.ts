// Minik Doktor · "Bulut'un Uğur Böceği" (sekiz adım; veri.ts başındaki senaryo). İskelet (masa, kamera, aletler, kapanış)
// vaka-kit'te; burada yakın planın katmanları, el hareketleri, böceğin yolları ve Bulut'un tepkileri.
// Böceğe hiçbir alet dokunmaz; kulağın içine hiçbir şey girmez. Çizimler Astra'dan (Paket Doktor-Y9, assets/doktor/bocek/);
// biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok. Büyüteç Y1'den aynen.
import { onYukleyici } from '../vaka-kit/onyukle';
import { dur } from '../vaka-kit/ornek';
import { cesitKur } from '../vaka-kit/cesit';
import { TEST_MODU } from '../../../src/ui/dom';
import { canliBekleme } from '../vaka-kit/canli-bekleme';
import './bocek.css';
import { VAKA, beklemeKaresi } from '../vaka/veri';
import { ortalamaHiz } from '../vaka-kit/ortak';
import { eksikCizimleri, el, hop, koy, ortala, pop, sure, titret, vakaBaslat, ziplat, type Iskelet, type Nokta, type Tutulan, type Yas } from '../vaka-kit/iskelet';
import {
  soyleyis,
  ACIK_YER, ALETLER, BANTLAR, BANT_TAMAM, BAS, BOCEK, BOCEK_BOYU, BOCEK_DOSYALAR, BOCEK_DUGMESI, DURGUN_HIZ, DURGUN_MS, EFEKTLER, KAPANIS, KARE_MS, KINO_BURUN, KINO_HAPSU,
  KULAK, KULAK_DUGMESI, KULAK_UCU, KULAK_UCU_DUGMESI, MASA, MERCEK, PAYLASILAN, PENCERE, PERVAZ, SOZLER, TUTAM_BOYU, bocekCesitSabit, bocekCesitSec, TUTAM_DUGMESI, ZORLUK,
  aralandiMi, bantAdimi, bantBaslangici, bantBul, bantOrani, basPozu, bulmaAdimi, gozdeMi, hiz, kacisYeri, kalpNoktasi, kulakPozu, kulaktaMi, penceredeMi, sallaAdimi,
  sallaBaslangici, sertMi, sonrakiAsama, ucusNoktasi, urkerMi, uzak,
  type Asama, type BasPozu, type SozAdi,
  DUSUNME_5,
} from './veri';

const UCUS = Array.from({ length: 8 }, (_, i) => `bocek-ucus-${i}`);
const YURUYUS = BOCEK.yuru.flatMap((ad, i) => [ad, `bocek-yuru-ara-${i}`]);
const OYUN_DOSYALARI = [...new Set([...BOCEK_DOSYALAR, ...UCUS, ...YURUYUS])];

/** bekleme odası için: çizimi gelmemiş vaka sıraya girmez */
export const eksikCizimler = (): string[] => eksikCizimleri('bocek', OYUN_DOSYALARI, PAYLASILAN);

/** her oynayışta değişen söyleyiş (veri.ts → SOZLER_2; test kipinde hep ilki) */
const soz = (ad: string) => (TEST_MODU ? ad : soyleyis(ad, Math.random));

export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}): void {
  vakaBaslat(kok, yas, secenek, {
    oyun: 'bocek', klasor: 'bocek', dusunme: DUSUNME_5, dosyalar: OYUN_DOSYALARI, paylasilan: PAYLASILAN,
    hasta: { ad: 'Bulut\'un kulağı', kutu: MASA.bulut, bekleme: [BOCEK.uzgun[0], BOCEK.uzgun[1]], kirp: BOCEK.uzgunKirp, sevinc: [BOCEK.sevinc[0], BOCEK.sevinc[1]], son: [BOCEK.son[0], BOCEK.son[1], BOCEK.son[0], BOCEK.son[1]],
      dokunma: MASA.kulak, dugme: KULAK_DUGMESI, gogus: MASA.gogus, yaklasma: MASA.yaklasma },
    cantaAletleri: [VAKA.buyutec, BOCEK.yaprak, BOCEK.firca], seritAletleri: [VAKA.buyutec, BOCEK.yaprak, BOCEK.firca],
    yakinFon: BOCEK.fon,
    sesler: [...Object.keys(SOZLER), ...Object.keys(SOZLER).map(a => a + '-2'), ...EFEKTLER, KINO_HAPSU],
    // Bulut'un klonu yok: girişte kıkırdaması duyulur, kapanışta böceğin vızıltısı
    sozler: { giris: soz('e-hihi'), canta: soz('bu-canta'), son: soz('bu-son'), sonSonra: 'u-vizz' },
    kapanis: KAPANIS,
  }, I => kurBocek(I));
}

type Bocek = { kutu: HTMLDivElement; r: HTMLImageElement; yer: Nokta; aci: number };

function kurBocek(I: Iskelet) {
  // 14 Aralık: oyunda böcek kaçıp durmaz, hızlı yaklaşınca da küsmez; bul · arala · yaprağa al · uçur · tara
  const Z = TEST_MODU ? ZORLUK[I.yas] : { ...ZORLUK[I.yas], kacis: 0, yavas: 99, sarsinti: 99, yaklasMs: 300, bulMs: Math.min(550, ZORLUK[I.yas].bulMs) };
  // her oynayışta değişen (DOKTOR-PLAN madde 11; veri.ts → bocekCesitSec): böceğin saklandığı tutam, tutamların yeri, selam dizilişi
  // önceki oynayıştan en az üç belirgin farkla (vaka-kit/cesit.ts → cesitKur; kitin çanta düzeni de her seferinde değişir: toplam ≥ 4)
  const C = I.cesitli ? cesitKur('bocek', r => bocekCesitSec(r), I.rast, 3) : bocekCesitSabit();
  // Soldaki tutam en uç rastlantıda bile yanağa taşmasın.
  const TUT = C.tutamYerleri.map(p => ({ x: Math.max(782, p.x), y: Math.min(614, p.y) }));
  const taramaSirasi = [0, 2, 1] as const;
  // Yeni fonda pervazın cam aralığı 1394…1870, üst kenarı 518.
  const SEL = C.selamYerleri.map(p => ({ x: 1632 + (p.x - 1750) * 1.13, y: 464 }));
  const { resim, yigin, ses, kinoTepki, oynat, parilti } = I;
  const soyle = (ad: SozAdi | typeof KINO_HAPSU) => I.soyle(soz(ad));
  // ——————————————————————————— durum
  let bocekTutam = C.bocekTutam, gizli = true, mesgul = false, kacis = 0, bul = 0, gozBirikim = 0, gozAni = -1e9;
  let yaklas = 0, saklanKalan = 0, yapraktaSakli = false, durgun = 0, bantlar = BANTLAR.map(() => bantBaslangici()), bantBitti = BANTLAR.map(() => false), tersAni = -1e9;
  let salla = sallaBaslangici(), sallaBas: { id: number; y: number } | null = null, sertKalan = 0, ucus: { id: number; y: number } | null = null;
  let selamDokunulan = [false, false, false], elHizi = 0;
  let sallaKalan = 0, korKalan = 0, irkilKalan = 0, sasirKalan = 0, kikirKalan = 0, gidikKalan = 0, ohhKalan = 0;
  let kipirtiAni = performance.now() + 900, dalAni = 0, dalKaresi = 0, sesAni = 0, izAni = 0, yaprakKareAni = 0, yaprakKaresi = 0, pozSimdi: BasPozu = 'uzgun';
  const soylendi = new Set<string>();
  const birKez = (ad: SozAdi) => { if (soylendi.has(ad)) return; soylendi.add(ad); soyle(ad); };

  // ——————————————————————————— yakın plan katmanları (fonun üstünde, alttan üste)
  const y = I.yakin;
  const dalY = yigin(BOCEK.dal, 'vk-katman bc-dal'); koy(dalY.kutu, PENCERE);
  const basY = yigin(Object.values(BOCEK.bas), 'vk-fon vk-tam vk-soluk');
  const canli = canliBekleme<BasPozu>({ uzgun: [['uzgun', 2200], ['merak', 1100]], mutlu: [['mutlu', 2100], ['gulen', 1200], ['mutlu', 1400], ['kikir', 800]] }, 'gulen', () => hop(basY.kutu, 14, 280));
  const kulakY = yigin(Object.values(BOCEK.kulak), 'vk-fon vk-tam bc-kulak');
  const tam = () => { const d = el('div', 'vk-katman bc-yuva'); koy(d, { sol: 0, ust: 0, g: 2048, y: 1152 }); return d; };
  const bocekArka = tam(), bocekOn = tam();
  // Yaprak yaklaşınca böcek üstte kalır. Sakin beklerken kalbi büyür.
  const guven = resim(BOCEK.kalp[0], 'vk-katman bc-guven');
  ortala(guven, { x: ACIK_YER.x, y: ACIK_YER.y - 137 }, 128, 128);
  guven.hidden = true;
  bocekOn.append(guven);
  let tiniBasamagi = 0;
  function guveniKapat() {
    guven.hidden = true;
    tiniBasamagi = 0;
    yaklas = 0;
    bocekOn.classList.remove('bc-yaprak-ustu');
    bocek.r.style.scale = '';
  }
  const tutamlar = TUT.map((p, i) => {
    const b = el('button', 'vk-katman bc-tutam'); b.type = 'button'; b.setAttribute('aria-label', 'Tüy tutamı ' + (i + 1));
    ortala(b, p, TUTAM_DUGMESI, TUTAM_DUGMESI);
    const yg = yigin([BOCEK.tutam, BOCEK.tutamAralik, BOCEK.tutamDik], 'bc-tutam-resmi');
    Object.assign(yg.kutu.style, { left: `${(TUTAM_DUGMESI - TUTAM_BOYU) / 2}px`, top: `${(TUTAM_DUGMESI - TUTAM_BOYU) / 2}px`, width: TUTAM_BOYU + 'px', height: TUTAM_BOYU + 'px' });
    b.append(yg.kutu);
    return { b, y: yg, aralikSonu: 0 };
  });
  const tutamKati = tam(); tutamKati.classList.add('bc-tutam-kati'); tutamKati.append(...tutamlar.map(t => t.b));
  const bocek: Bocek = { kutu: el('div', 'vk-katman bc-bocek'), r: resim(BOCEK.otur[0]), yer: TUT[bocekTutam], aci: 0 };
  bocek.kutu.style.width = bocek.kutu.style.height = BOCEK_BOYU + 'px'; bocek.kutu.append(bocek.r);
  const kulakUcu = el('button', 'vk-katman bc-kulak-ucu'); kulakUcu.type = 'button'; kulakUcu.setAttribute('aria-label', 'Kulağın ucu'); ortala(kulakUcu, KULAK_UCU, KULAK_UCU_DUGMESI, KULAK_UCU_DUGMESI); kulakUcu.hidden = true;
  const pervazYaprak = resim(BOCEK.yaprakPervazda, 'vk-katman bc-pervaz'); ortala(pervazYaprak, { x: PERVAZ.x, y: PERVAZ.y + 30 }, 400, 300); pervazYaprak.hidden = true;
  const saymaYeri = { x: PERVAZ.x - 58, y: PERVAZ.y - 62 };
  const bocekDugme = el('button', 'vk-katman bc-bocek-dugmesi'); bocekDugme.type = 'button'; bocekDugme.setAttribute('aria-label', 'Uğur böceği'); ortala(bocekDugme, saymaYeri, 300, 300); bocekDugme.hidden = true;
  const selamlar = SEL.map((p, i) => {
    const b = el('button', 'vk-katman bc-selam'); b.type = 'button'; b.setAttribute('aria-label', 'Uğur böceği ' + (i + 1)); ortala(b, p, BOCEK_DUGMESI, BOCEK_DUGMESI); b.hidden = true;
    const adlar = i === 1 ? [...BOCEK.selam, ...BOCEK.kanat, ...UCUS] : i === 0 ? [...BOCEK.arkadasA, BOCEK.arkadasAUc] : [...BOCEK.arkadasB, BOCEK.arkadasBUc];
    const yg = yigin(adlar, 'bc-selam-resmi'); b.append(yg.kutu);
    return { b, y: yg, i };
  });
  // büyütecin camı: sahnenin bir kopyası, camın ortasında büyütülmüş
  const mercek = el('div', 'vk-katman bc-mercek'); mercek.style.width = mercek.style.height = MERCEK.cap + 'px'; mercek.hidden = true;
  const mIc = el('div', 'bc-mercek-ic');
  const mFon = resim(BOCEK.fon, 'vk-fon'), mBas = resim(BOCEK.bas.uzgun, 'vk-fon'), mKulak = resim(BOCEK.kulak.dagik, 'vk-fon');
  const mBocek = resim(BOCEK.otur[0], 'vk-katman'); mBocek.style.width = mBocek.style.height = BOCEK_BOYU + 'px';
  const mTutam = TUT.map(p => { const r = resim(BOCEK.tutam, 'vk-katman'); ortala(r, p, TUTAM_BOYU, TUTAM_BOYU); return r; });
  mIc.append(mFon, mKulak, mBas, mBocek, ...mTutam); mercek.append(mIc);
  y.append(dalY.kutu, kulakY.kutu, basY.kutu, pervazYaprak, bocekArka, tutamKati, bocekOn, bocekDugme, ...selamlar.map(s => s.b), kulakUcu);
  I.etkiKati.append(mercek);
  // şerit: büyüteç (Y1), yaprak, fırça
  const dokBuyutec = I.dokDugmesi(0, VAKA.buyutec, 'Büyüteç');
  const dokYaprak = I.dokDugmesi(1, BOCEK.yaprak, 'Yeşil yaprak');
  const dokFirca = I.dokDugmesi(2, BOCEK.firca, 'Yumuşak fırça');
  // eldeki aletler
  const yaprakY = yigin([BOCEK.yaprak, ...BOCEK.yaprakBocekli, BOCEK.yaprakSaklanmis, ...BOCEK.yaprakSalla], 'vk-alet-yigin');
  I.aletEkle('buyutec', ALETLER.buyutec, [resim(VAKA.buyutec)], VAKA.buyutec);
  I.aletEkle('yaprak', ALETLER.yaprak, [yaprakY.kutu], BOCEK.yaprak);
  I.aletEkle('firca', ALETLER.firca, [resim(BOCEK.firca)], BOCEK.firca);

  const asama = () => I.asama() as Asama;
  const gec = (a: Asama) => { I.asamaGec(a); kulakUcu.hidden = a !== 'salla'; };
  const ilerle = () => gec(sonrakiAsama(asama()));

  // ——————————————————————————— böcek
  const bocekKoy = (p: Nokta, aci = bocek.aci) => {
    bocek.yer = p; bocek.aci = aci;
    bocek.kutu.style.transform = `translate3d(${(p.x - BOCEK_BOYU / 2).toFixed(1)}px, ${(p.y - BOCEK_BOYU / 2).toFixed(1)}px, 0) rotate(${aci.toFixed(0)}deg)`;
  };
  const bocekKare = (ad: string) => { const a = I.adres(ad) ?? ''; if (bocek.r.getAttribute('src') !== a) bocek.r.src = a; };
  /** tutamın arkasında (gizli) ya da önünde (görünür) */
  const bocekGizle = (g: boolean) => { gizli = g; (g ? bocekArka : bocekOn).append(bocek.kutu); };
  bocekGizle(true); bocekKoy(TUT[bocekTutam]); bocekKare(BOCEK.otur[0]);
  /** böcek bir yerden bir yere yürür (kareler, yönüne döner); söner ya da vaka kapanırsa yarıda kalır */
  function bocekYuru(hedef: Nokta, ms: number, kareler: readonly string[] = YURUYUS, kareMs: number = KARE_MS.yuru, sesli = true, hareketliHedef?: () => Nokta): Promise<void> {
    const bas = bocek.yer, t0 = performance.now(), sureMs = sure(ms);
    const aci = (Math.atan2(hedef.y - bas.y, hedef.x - bas.x) * 180) / Math.PI;
    let tik = 0;
    return new Promise(bitti => {
      const adim = (an: number) => {
        if (!I.calisiyor()) { bitti(); return; }
        const gecen = Math.max(0, an - t0);
        const t = Math.min(1, gecen / sureMs), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const son = hareketliHedef?.() ?? hedef;
        bocekKoy({ x: bas.x + (son.x - bas.x) * e, y: bas.y + (son.y - bas.y) * e }, aci);
        bocekKare(kareler[Math.floor(gecen / kareMs) % kareler.length]);
        if (sesli && an - tik > 180) { tik = an; ses('u-tikir', 0.5, 0.9 + Math.random() * 0.3); }
        if (t >= 1) { bocekKoy(son, 0); bitti(); return; }
        requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    });
  }
  /** bir yol boyunca uçuş (kanat kareleri) */
  function uc(yol: (t: number) => Nokta, ms: number, r: HTMLElement, kareler: readonly string[], goster: (ad: string) => void, yari = BOCEK_BOYU / 2): Promise<void> {
    const t0 = performance.now(), sureMs = sure(ms);
    let once = yol(0), vz = 0;
    return new Promise(bitti => {
      const adim = (an: number) => {
        if (!I.calisiyor()) { bitti(); return; }
        const gecen = Math.max(0, an - t0);
        const t = Math.min(1, gecen / sureMs), p = yol(t);
        const aci = (Math.atan2(p.y - once.y, p.x - once.x) * 180) / Math.PI; once = p;
        r.style.transform = `translate3d(${(p.x - yari).toFixed(1)}px, ${(p.y - yari).toFixed(1)}px, 0) rotate(${(aci * 0.25).toFixed(0)}deg)`;
        goster(kareler[Math.floor(gecen / KARE_MS.uc) % kareler.length]);
        if (an - vz > 260) { vz = an; ses('u-vizz', 0.35, 1 + Math.random() * 0.2); }
        if (t >= 1) { bitti(); return; }
        requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    });
  }
  const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, sure(ms)));
  const kareler = async (adlar: readonly string[], sureler: readonly number[]) => {
    for (const [i, ad] of adlar.entries()) {
      if (!I.calisiyor()) return;
      bocekKare(ad); await bekle(sureler[i]);
    }
  };
  const bakSureleri = [190, 80, 150] as const;

  // ——————————————————————————— 2 · tüyleri arala
  let tutamTut: { id: number; bas: number; i: number } | null = null;
  tutamlar.forEach((t, i) => t.b.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan()) return;
    const a = asama();
    if (a !== 'arala') { if (a === 'bul' || a === 'yaprak' || a === 'tasi') { titret(t.b); gidikKalan = 500; ses('e-hihi', 0.4, 1.2); } return; }
    if (mesgul || tutamTut) return;
    tutamTut = { id: e.pointerId, bas: I.noktaya(e).x, i };
    try { t.b.setPointerCapture(e.pointerId); } catch { /* pencere olayları yeter */ }
    ses('u-hisir', 0.4, 1.2);
  }));
  addEventListener('pointermove', e => {
    if (!tutamTut || e.pointerId !== tutamTut.id || !aralandiMi(tutamTut.bas, I.noktaya(e).x)) return;
    const { i } = tutamTut;
    tutamTut = null;
    void arala(i);
  }, { signal: I.iptal });
  const tutamBirak = (e: PointerEvent) => { if (tutamTut?.id === e.pointerId) tutamTut = null; };
  addEventListener('pointerup', tutamBirak, { signal: I.iptal });
  addEventListener('pointercancel', tutamBirak, { signal: I.iptal });
  async function arala(i: number) {
    const t = tutamlar[i];
    t.y.goster(BOCEK.tutamAralik); pop(t.y.kutu, 200);
    ses('u-hisir', 0.9, 0.9 + Math.random() * 0.2);
    t.aralikSonu = performance.now() + 1100;
    const buAcilis = t.aralikSonu;
    setTimeout(() => { if (t.aralikSonu === buAcilis && asama() !== 'firca') t.y.goster(BOCEK.tutam); }, sure(1100));
    if (i !== bocekTutam || !gizli) {
      void oynat(BOCEK.tuyUcusan, TUT[i], 300, 300, KARE_MS.bak * 2, { kay: 120, kayX: (Math.random() - 0.5) * 120 });
      gidikKalan = 600; ses('e-hihi', 0.45, 1.1);
      return;
    }
    // böcek göründü: bakar, sonra ya kaçar ya da açığa çıkıp oturur
    mesgul = true;
    bocekGizle(false); bocekKoy(TUT[i], 0);
    sasirKalan = 600; ses('u-cik', 0.9); kinoTepki('sasir', 600, 16);
    await kareler(BOCEK.bak, bakSureleri);
    if (!I.calisiyor()) return;
    if (kacis < Z.kacis) {
      kacis++;
      kikirKalan = 900; if (kacis === 1) soyle('bu-kacti'); else ses('e-hihi', 0.7);
      const j = kacisYeri(bocekTutam, kacis, C.kacisYonu);
      await bocekYuru(TUT[j], 650);
      tutamlar[j].y.goster(BOCEK.tutam);
      bocekTutam = j; bocekGizle(true); bocekKare(BOCEK.otur[0]);
      titret(tutamlar[j].b); kipirtiAni = performance.now() + 700;
      mesgul = false;
      return;
    }
    // yoruldu: açıkta oturur, yüzünü temizler
    await bocekYuru(ACIK_YER, 700);
    bocekTutam = -1;
    ses('u-cik', 0.6, 1.2); kinoTepki('sevin', 500, 14);
    mesgul = false;
    ilerle(); if (!I.soruAcik()) ziplat(dokYaprak);
  }

  // ——————————————————————————— 5 · uçur: pervazdaki böceği yukarı doğru çek
  // uzatma (DOKTOR-Y5-Y10-UZATMA, çizimsiz): uçmadan önce "benekleri say": böceğe her dokunuşta bir benek parlar
  // (2–3 yaş 3, 4 yaş 5, 5+ yaş 7); hepsi sayılınca böcek kanatlarını açmaya hazır
  const BENEK = !TEST_MODU ? 0 : I.yas === '2-3' ? 3 : I.yas === '4' ? 5 : 7;
  let benek = 0;
  // yuru-0 üstten görünüşü, 200 px görselde ölçülen yedi benek.
  // Sıra merkezden başlayıp karşılıklı çiftlerle ilerliyor.
  const benekler = [[82, 100], [86, 64], [85, 138], [55, 78], [57, 125], [115, 78], [114, 125]];
  const benekKati = el('div', 'vk-katman bc-benekler');
  const isiklar = benekler.slice(0, BENEK).map(([x, y]) => {
    const isik = resim(VAKA.yildiz, 'vk-katman');
    ortala(isik, { x: x * 1.5, y: y * 1.5 }, 38, 38);
    benekKati.append(isik);
    return isik;
  });
  function saymayaBasla() {
    bocek.kutu.classList.add('bc-sayim');
    bocek.kutu.append(benekKati);
    bocekKoy(saymaYeri, 0); bocekKare(BOCEK.yuru[0]);
    isiklar[0]?.classList.add('bc-bekliyor');
    if (!BENEK) { benekKati.remove(); bocekKare(BOCEK.kanat[2]); bocek.kutu.classList.add('bc-hazir'); }
  }
  bocekDugme.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'ucur' || mesgul || ucus) return;
    if (benek < BENEK) {
      const isik = isiklar[benek++];
      isik.classList.replace('bc-bekliyor', 'bc-sayildi');
      pop(isik, 200);
      isiklar[benek]?.classList.add('bc-bekliyor');
      I.tini(benek / BENEK); kinoTepki('sevin', 300, 8);
      if (benek === BENEK) {
        ses('u-cik', 0.8); ohhKalan = 700;
        setTimeout(() => {
          if (!I.calisiyor() || mesgul || asama() !== 'ucur' || ucus) return;
          benekKati.remove();
          bocekKare(BOCEK.kanat[2]);
          bocek.kutu.classList.add('bc-hazir');
        }, sure(580));
      }
      return;
    }
    if (!TEST_MODU) { void ucur(); return; }
    ucus = { id: e.pointerId, y: I.noktaya(e).y };
    try { bocekDugme.setPointerCapture(e.pointerId); } catch { /* */ }
    benekKati.remove();
    bocek.kutu.classList.add('bc-hazir');
    bocekKare(BOCEK.kanat[2]); ses('u-vizz', 0.4, 1.3);
  });
  addEventListener('pointermove', e => {
    if (!ucus || e.pointerId !== ucus.id) return;
    if (ucus.y - I.noktaya(e).y < 100) return;
    ucus = null;
    void ucur();
  }, { signal: I.iptal });
  const ucusBitir = (e: PointerEvent) => { if (ucus && e.pointerId === ucus.id) { ucus = null; ziplat(bocekDugme); } };
  addEventListener('pointerup', ucusBitir, { signal: I.iptal });
  addEventListener('pointercancel', ucusBitir, { signal: I.iptal });
  // Kino ekran oranına göre yukarı kayar, şaşırdığında da başını kaldırır.
  // Ayaklar tam burun üstünde kalsın. Yüzdeki nokta kino-sasir çiziminden.
  let burunda = false;
  function burunTemasi(): Nokta {
    if (!I.kinoYakin) return KINO_BURUN;
    const k = I.kinoYakin.getBoundingClientRect(), z = y.getBoundingClientRect();
    if (!z.width || !k.width) return KINO_BURUN;
    const birim = 2048 / z.width;
    return { x: (k.left - z.left + .548 * k.width) * birim, y: (k.top - z.top + .405 * k.height) * birim - 59 };
  }
  async function ucur() {
    mesgul = true;
    bocekDugme.hidden = true;
    bocekGizle(false);
    bocek.kutu.classList.remove('bc-hazir', 'bc-sayim');
    bocekKoy(saymaYeri, 0);
    ses('u-vizz', 0.9);
    await kareler(BOCEK.kanat, [120, 75, 105]);
    // odada bir tur, Kino'nun burnuna
    bocekOn.style.zIndex = '5';
    const konus = burunTemasi();
    await uc(t => ucusNoktasi(t, saymaYeri, konus), 1500, bocek.kutu, UCUS, bocekKare);
    burunda = true;
    bocekKare(BOCEK.burun); bocekKoy(burunTemasi(), 0);
    kinoTepki('sasir', 1500, 22); kikirKalan = 1200; ses('e-hihi', 0.7);
    await bekle(650);
    soyle(KINO_HAPSU);
    await bekle(260);
    kinoTepki('sasir', 600, 40);
    // hapşırıkla havalanır, pencereden gider; Bulut el sallar
    sallaKalan = 2200; soyle('bu-gule');
    burunda = false;
    const kalkis = bocek.yer, son = { x: 1740, y: 90 };
    await uc(t => ({ x: kalkis.x + (son.x - kalkis.x) * t - Math.sin(t * Math.PI) * 225, y: kalkis.y + (son.y - kalkis.y) * t }), 1300, bocek.kutu, UCUS, bocekKare);
    bocekOn.style.zIndex = '';
    bocek.kutu.hidden = true;
    pervazYaprak.hidden = true;
    parilti(son, 220); ses('u-cin', 0.7);
    // Her tarama sırasına ayrı bir kabarık tutam. Bitmiş sırayı geri getirme.
    tutamlar.forEach((t, j) => {
      const i = taramaSirasi[j];
      t.b.hidden = i >= Z.bant;
      if (t.b.hidden) return;
      t.y.goster(BOCEK.tutam);
      t.b.style.pointerEvents = 'none';
      t.b.style.scale = '.72';
      ortala(t.b, { x: [785, 1090, 932][i], y: BANTLAR[i].y }, TUTAM_DUGMESI, TUTAM_DUGMESI);
    });
    mesgul = false;
    ilerle(); ziplat(dokFirca);
  }

  // ——————————————————————————— 7 · kulağın ucunu salla
  kulakUcu.addEventListener('pointerdown', e => {
    if (e.button !== 0 || I.tutulan() || asama() !== 'salla' || sallaBas) return;
    sallaBas = { id: e.pointerId, y: I.noktaya(e).y };
    salla = { ...salla, uc: null, tepe: null, yon: 0 };
    try { kulakUcu.setPointerCapture(e.pointerId); } catch { /* */ }
    ses('u-flap', 0.4, 1.2);
  });
  addEventListener('pointermove', e => {
    if (!sallaBas || e.pointerId !== sallaBas.id || asama() !== 'salla') return;
    const v = I.noktaya(e).y, once = salla.sayi;
    salla = sallaAdimi(salla, v);
    if (sertKalan <= 0) kulakY.goster(BOCEK.kulak[kulakPozu(v - sallaBas.y)]);
    if (sertMi(sallaBas.y, v) && sertKalan <= 0) {
      sallaKalan = 0; sertKalan = 900; korKalan = 900; kulakY.goster(BOCEK.kulak.gozde); ses('u-flap', 1, 0.8); birKez('bu-kor'); kinoTepki('sevin', 700, 20);
      return;
    }
    if (salla.sayi > once) {
      ses('u-flap', 0.9, 0.9 + salla.sayi * 0.08); hop(kulakY.kutu, 8, 200);
      if (salla.sayi === 1) soyle('bu-flap');
      kikirKalan = 500;
      if (salla.sayi >= Z.salla) {
        sallaBas = null; kulakY.goster(BOCEK.kulak.tarali); pop(kulakY.kutu, 260); parilti(KULAK_UCU, 220); ses('e-cin', 0.6); kinoTepki('sevin', 700, 22);
        gec('selam'); void selam();
      }
    }
  }, { signal: I.iptal });
  const sallaBitir = (e: PointerEvent) => { if (sallaBas && e.pointerId === sallaBas.id) { sallaBas = null; if (sertKalan <= 0) kulakY.goster(BOCEK.kulak.tarali); } };
  addEventListener('pointerup', sallaBitir, { signal: I.iptal });
  addEventListener('pointercancel', sallaBitir, { signal: I.iptal });

  // ——————————————————————————— 8 · teşekkür: üç uğur böceği pervaza konar; her birine dokun, kalp çizip uçarlar
  async function selam() {
    mesgul = true;
    soyle('bu-selam');
    for (const s of selamlar) {
      const p = SEL[s.i], bas = { x: 1980 + s.i * 30, y: -80 };
      s.b.hidden = false; s.b.style.pointerEvents = 'none'; s.b.style.left = '0px'; s.b.style.top = '0px';
      const ucK = s.i === 1 ? UCUS : [s.i === 0 ? BOCEK.arkadasAUc : BOCEK.arkadasBUc];
      await uc(t => ({ x: bas.x + (p.x - bas.x) * t, y: bas.y + (p.y - bas.y) * t + Math.sin(t * Math.PI * 2) * 30 }), 650, s.b, ucK, s.y.goster, BOCEK_DUGMESI / 2);
      s.b.style.transform = ''; ortala(s.b, p, BOCEK_DUGMESI, BOCEK_DUGMESI);
      s.y.goster(s.i === 1 ? BOCEK.selam[0] : s.i === 0 ? BOCEK.arkadasA[0] : BOCEK.arkadasB[0]);
      s.b.style.pointerEvents = '';
      ses('u-pervaz', 0.5, 1.1 + s.i * 0.1);
      pop(s.b, 220);
    }
    mesgul = false;
    selamlar.forEach(s => ziplat(s.b));
  }
  selamlar.forEach(hedef => hedef.b.addEventListener('pointerdown', e => {
    // Büyük parmak hedeflerinin örtüştüğü yerde en yakın böceği seç.
    const p = I.noktaya(e);
    const s = selamlar.reduce((a, b) => uzak(SEL[a.i], p) <= uzak(SEL[b.i], p) ? a : b);
    if (e.button !== 0 || asama() !== 'selam' || mesgul || selamDokunulan[s.i]) return;
    selamDokunulan[s.i] = true;
    const kanat = s.i === 1 ? BOCEK.kanat : s.i === 0 ? [BOCEK.arkadasA[1]] : [BOCEK.arkadasB[1]];
    void (async () => { for (const k of kanat) { s.y.goster(k); await bekle(KARE_MS.kanat); } })();
    ses('u-cin', 0.9, 1 + selamDokunulan.filter(Boolean).length * 0.12);
    void oynat(BOCEK.kalp, { x: SEL[s.i].x, y: SEL[s.i].y - 90 }, 160, 160, KARE_MS.kalp, { kay: 150 });
    kikirKalan = 700; kinoTepki('sevin', 500, 14);
    if (selamDokunulan.every(Boolean)) void selamUcus();
  }));
  async function selamUcus() {
    mesgul = true;
    await bekle(400);
    sallaKalan = 2400; ses('u-vizz', 0.9);
    const merkez = { x: 1632, y: 300 };
    await Promise.all(selamlar.map(s => {
      s.b.style.left = '0px'; s.b.style.top = '0px'; s.b.style.pointerEvents = 'none';
      const ucK = s.i === 1 ? UCUS : [s.i === 0 ? BOCEK.arkadasAUc : BOCEK.arkadasBUc];
      const ilk = SEL[s.i], kay = s.i / 3;
      return uc(t => {
        if (t < 0.15) { const u = t / 0.15, h = kalpNoktasi(kay, merkez, 150); return { x: ilk.x + (h.x - ilk.x) * u, y: ilk.y + (h.y - ilk.y) * u }; }
        if (t < 0.8) return kalpNoktasi(kay + (t - 0.15) / 0.65, merkez, 150);
        const u = (t - 0.8) / 0.2, h = kalpNoktasi(kay + 1, merkez, 150); return { x: h.x + (2100 - h.x) * u, y: h.y + (-120 - h.y) * u };
      }, 2200, s.b, ucK, s.y.goster, BOCEK_DUGMESI / 2);
    }));
    selamlar.forEach(s => { s.b.hidden = true; });
    if (!I.calisiyor()) return;
    gec('kutlama'); void I.kutla();
  }

  // ——————————————————————————— aletleri ele alma
  I.aletDugmesi(dokBuyutec, 'buyutec', () => asama() === 'bul', () => { mercek.hidden = false; });
  I.aletDugmesi(dokYaprak, 'yaprak', () => asama() === 'yaprak' && !mesgul, () => { yaprakY.goster(BOCEK.yaprak); yaklas = 0; });
  I.aletDugmesi(dokFirca, 'firca', () => asama() === 'firca');
  // 5+ "Hangi alet?" (vaka-kit/dusunme.ts; veri.ts → DUSUNME_5): soru aşaması gelince açılır; yanlış alet hastaya uçar, işe yaramaz
  I.hangiAlet(DUSUNME_5[0], dokBuyutec, [dokYaprak, dokFirca], () => TUT[Math.max(0, bocekTutam)], () => hop(basY.kutu, 8, 180));
  // 5+ "Önce hangisi?": sonraki aşamanın aleti önce seçilirse işe yaramaz, Kino sırayı söyler
  I.hangiAlet(DUSUNME_5[1], dokYaprak, [dokFirca], () => TUT[Math.max(0, bocekTutam)], () => hop(basY.kutu, 8, 180));

  const siradaki = (): HTMLElement[] => {
    const a = asama();
    return a === 'bul' ? [dokBuyutec] : a === 'arala' ? (mesgul ? [] : [tutamlar[Math.max(0, bocekTutam)].b]) : a === 'yaprak' ? [dokYaprak] : a === 'tasi' ? []
      : a === 'ucur' ? [bocekDugme] : a === 'firca' ? [dokFirca] : a === 'salla' ? [kulakUcu] : a === 'selam' ? selamlar.filter(s => !selamDokunulan[s.i]).map(s => s.b) : [];
  };

  /** büyütecin camı: sahnenin kopyasını camın ortasına göre büyütür */
  function mercekCiz(uc: Nokta) {
    const k = MERCEK.buyutme, r = MERCEK.cap / 2;
    mercek.style.transform = `translate3d(${(uc.x - r).toFixed(1)}px, ${(uc.y - r).toFixed(1)}px, 0)`;
    mIc.style.transform = `translate(${(r - uc.x * k).toFixed(1)}px, ${(r - uc.y * k).toFixed(1)}px) scale(${k})`;
    const es = (a: HTMLImageElement, ad: string) => { const s = I.adres(ad) ?? ''; if (a.getAttribute('src') !== s) a.src = s; };
    es(mBas, BOCEK.bas[pozSimdi]); es(mKulak, kulakY.simdi());
    tutamlar.forEach((t, i) => es(mTutam[i], t.y.simdi()));
    mBocek.src = bocek.r.src; mBocek.style.transform = bocek.kutu.style.transform; mBocek.hidden = bocek.kutu.hidden;
    // gizliyken böcek tutamların altında kalır
    if (gizli && mBocek.nextSibling !== mTutam[0]) mIc.insertBefore(mBocek, mTutam[0]); else if (!gizli && mIc.lastChild !== mBocek) mIc.append(mBocek);
  }

  return {
    yaklasinca: () => { gec('bul'); if (!I.soruAcik()) ziplat(dokBuyutec); kipirtiAni = performance.now() + 600; },
    ornek: (bas: Nokta) => {
      switch (asama()) {
        case 'bul': return dur(TUT[Math.max(0, bocekTutam)], Z.bulMs + 900);
        case 'arala': return [{ x: bas.x - 180, y: bas.y }];
        // yaprak böceğin yanında bekler, böcek binince aynı yürüyüşle pencereye gider
        case 'yaprak': return [...dur(bocek.yer, Z.yaklasMs + 900), ...dur(PERVAZ, 400)];
        case 'tasi': return dur(PERVAZ, 400);
        case 'ucur': return benek < BENEK || !TEST_MODU ? [] : [{ x: bas.x, y: Math.max(80, bas.y - 200) }];
        case 'firca': {
          return BANTLAR.filter((_, i) => i < Z.bant && !bantBitti[i]).flatMap(bant => [{ x: bant.sol, y: bant.y }, { x: bant.sag, y: bant.y }]);
        }
        case 'salla': return [{ x: bas.x, y: bas.y - 140 }, { x: bas.x, y: bas.y + 140 }];
        default: return [];
      }
    },
    kutlamaYeri: { x: KULAK.x, y: KULAK.y - 60 },
    siradaki,
    kinoSasirsin: () => irkilKalan > 0,
    bosDokunus: (p: Nokta) => {
      if (kulaktaMi(p)) { hop(kulakY.kutu, 6, 200); gidikKalan = 500; ses('e-hihi', 0.4, 1.2); }
      else if (uzak(p, BAS.yuz) < 260) { hop(basY.kutu, 8, 200); kikirKalan = 400; ses('e-tik', 0.4, 1.4); }
    },
    kalkinca: (t: Tutulan) => {
      if (t.ad === 'buyutec') mercek.hidden = true;
      if (t.ad === 'yaprak') guveniKapat();
      if (t.ad === 'yaprak' && asama() === 'tasi') {
        // taşırken bırakılırsa böcek yapraktan inip kulağa geri yürür
        const p = I.ucNoktasi(t);
        yaprakY.goster(BOCEK.yaprak); yapraktaSakli = false;
        bocek.kutu.hidden = false; bocekGizle(false); bocekKoy(p, 0);
        mesgul = true;
        void bocekYuru(ACIK_YER, 700).then(() => { mesgul = false; bocekKare(BOCEK.otur[0]); });
        kikirKalan = 600; ses('u-cik', 0.6);
        I.asamaGec('yaprak');
        return false;
      }
      return false;
    },
    kare: (dt: number, an: number, h: Tutulan | null, uc: Nokta | null, yol: number) => {
      if (burunda) bocekKoy(burunTemasi(), 0);
      sallaKalan = Math.max(0, sallaKalan - dt); korKalan = Math.max(0, korKalan - dt); irkilKalan = Math.max(0, irkilKalan - dt); sasirKalan = Math.max(0, sasirKalan - dt);
      kikirKalan = Math.max(0, kikirKalan - dt); gidikKalan = Math.max(0, gidikKalan - dt); ohhKalan = Math.max(0, ohhKalan - dt); saklanKalan = Math.max(0, saklanKalan - dt);
      if (sertKalan > 0) {
        sertKalan -= dt;
        if (sertKalan <= 0) kulakY.goster(BOCEK.kulak.tarali);
      }
      // Yalnız göze düşen poz yüzün önünden geçer.
      kulakY.kutu.style.zIndex = kulakY.simdi() === BOCEK.kulak.gozde ? '1' : '';
      const a = asama();
      // Pervazda kendi sırasını bekleyen kırmızı böcek arada bir el sallar.
      if (a === 'selam' && !mesgul && !selamDokunulan[1]) {
        selamlar[1].y.goster(BOCEK.selam[Math.floor(an / KARE_MS.selam) % 8 === 1 ? 1 : 0]);
      }
      elHizi = h && uc ? ortalamaHiz(elHizi, hiz(yol, dt), dt) : 0;
      const v = elHizi;
      const yakinda = !!h && !!uc && ((a === 'bul' && h.ad === 'buyutec' && kulaktaMi(uc)) || (a === 'yaprak' && h.ad === 'yaprak' && uzak(uc, bocek.yer) < 400));
      const poz = canli(basPozu({ asama: a, sallaKalan, korKalan, irkilKalan, sasirKalan, kikirKalan, gidikKalan, ohhKalan, tasiyor: a === 'tasi' && h?.ad === 'yaprak', yakinda, kirp: beklemeKaresi(an) === 'kirp', an }), a, an);
      if (poz !== pozSimdi) {
        const sessiz = poz === 'kirp' || pozSimdi === 'kirp' || poz.startsWith('kasin') || pozSimdi.startsWith('kasin') || (poz.startsWith('salla') && pozSimdi.startsWith('salla'));
        pozSimdi = poz; basY.goster(BOCEK.bas[poz]);
        if (!sessiz) basY.kutu.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6px)', offset: 0.4 }, { transform: 'translateY(0)' }], { duration: sure(200), easing: 'ease-out' });
      }
      // pencerenin dışındaki dal sallanır
      if (an - dalAni > KARE_MS.dal) { dalAni = an; dalKaresi = 1 - dalKaresi; dalY.goster(BOCEK.dal[dalKaresi]); }
      // böceğin saklandığı tutam ara ara kıpırdar ("tıkır tıkır")
      if ((a === 'bul' || a === 'arala' || a === 'giris' || a === 'canta') && gizli && bocekTutam >= 0 && !mesgul && an >= kipirtiAni) {
        kipirtiAni = an + 1300 + Math.random() * 600;
        const t = tutamlar[bocekTutam];
        t.y.kutu.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: sure(320) });
        void oynat(BOCEK.kipirti, TUT[bocekTutam], 300, 300, KARE_MS.kipirti);
        ses('u-tikir', 0.35, 1 + Math.random() * 0.2);
        if (a !== 'giris' && Math.random() < 0.35) { gidikKalan = 500; ses('e-hihi', 0.25, 1.2); }
      }
      // açıkta oturan böcek yüzünü temizler (iki kare)
      if (a === 'yaprak' && !gizli && !mesgul && saklanKalan <= 0 && h?.ad !== 'yaprak') bocekKare(BOCEK.otur[Math.floor(an / KARE_MS.otur) % 2]);
      if (!h || !uc) return;
      // ——— 1 · büyüteçle bul
      if (h.ad === 'buyutec' && a === 'bul') {
        mercekCiz(uc);
        gozBirikim = gozdeMi(uc) ? gozBirikim + dt : 0;
        if (gozBirikim > 250 && an - gozAni > 3000) { gozAni = an; irkilKalan = 800; ses('e-hihi', 0.7); birKez('bu-goz'); kinoTepki('sevin', 700, 18); }
        bul = bulmaAdimi(bul, uzak(uc, TUT[bocekTutam]), Z.bulR, dt);
        if (bul >= Z.bulMs) {
          bul = -1e9;
          mesgul = true;
          void (async () => {
            const tp = TUT[bocekTutam];
            bocekGizle(false); bocekKoy({ x: tp.x + 40, y: tp.y - 80 }, -20);
            sasirKalan = 900; ses('u-cik', 1); soyle('bu-buldun'); kinoTepki('sasir', 700, 20); parilti(tp, 200);
            await kareler(BOCEK.bak, bakSureleri);
            await bocekYuru(tp, 260, YURUYUS, KARE_MS.yuru, false);
            bocekGizle(true); bocekKoy(tp, 0); bocekKare(BOCEK.otur[0]);
            mesgul = false;
            if (I.tutulan()?.ad === 'buyutec') I.birak(I.tutulan()!);
            mercek.hidden = true;
            ilerle(); ziplat(tutamlar[bocekTutam].b);
          })();
        }
        return;
      }
      // ——— 3 · yaprağı yavaşça yaklaştır
      if (h.ad === 'yaprak' && a === 'yaprak' && !mesgul) {
        const d = uzak(uc, bocek.yer);
        bocekOn.classList.add('bc-yaprak-ustu');
        if (saklanKalan > 0) { yaklas = 0; return; }
        if (urkerMi(d, v, Z.yavas)) {
          guven.hidden = true; tiniBasamagi = 0;
          bocek.r.style.scale = '';
          saklanKalan = 1100; yaklas = 0;
          void kareler(BOCEK.saklan, [95, 145]);
          ses('u-saklan', 0.9); irkilKalan = 700; birKez('bu-sakla'); kinoTepki('sasir', 500, 14);
          return;
        }
        yaklas = d <= Z.yaklasR ? yaklas + dt : Math.max(0, yaklas - dt);
        const yakinlik = Math.max(0, Math.min(1, (460 - d) / (460 - Z.yaklasR)));
        const bekleme = Math.min(1, yaklas / Z.yaklasMs);
        const acele = v > Z.yavas * 0.8 && d < 460;
        bocekKare(acele ? BOCEK.saklan[0] : yakinlik > 0 ? BOCEK.bak[bekleme > .55 ? 2 : 0] : BOCEK.otur[Math.floor(an / KARE_MS.otur) % 2]);
        bocek.r.style.scale = yakinlik > 0 && uc.x < bocek.yer.x - 30 ? '-1 1' : '';
        guven.hidden = acele || yakinlik === 0;
        guven.style.scale = String(.42 + .36 * yakinlik + .54 * bekleme);
        if (!guven.hidden && yakinlik === 1 && tiniBasamagi < 1) { I.tini(.28); tiniBasamagi = 1; }
        if (!guven.hidden && bekleme > .55 && tiniBasamagi === 1) { I.tini(.65); tiniBasamagi = 2; }
        if (yaklas >= Z.yaklasMs) {
          mesgul = true;
          guven.hidden = true;
          bocek.r.style.scale = '';
          // Parmak iniş sırasında kalkarsa boş bir yaprakla taşıma adımına geçme.
          void bocekYuru(uc, 420, YURUYUS, KARE_MS.yuru, true, () => I.tutulan() === h ? I.ucNoktasi(h) : ACIK_YER).then(() => {
            guveniKapat();
            mesgul = false;
            if (!I.calisiyor() || I.tutulan() !== h) return;
            const hedef = I.ucNoktasi(h);
            bocek.kutu.hidden = true;
            yaprakY.goster(BOCEK.yaprakBocekli[0]);
            ses('u-yaprak', 0.9); soyle('bu-yaprak'); kinoTepki('sevin', 600, 18); parilti(hedef, 180);
            yapraktaSakli = false; durgun = 0;
            gec('tasi');
          });
        }
        return;
      }
      // ——— 4 · sarsmadan taşı
      if (h.ad === 'yaprak' && a === 'tasi') {
        if (!yapraktaSakli && v > Z.sarsinti) {
          yapraktaSakli = true; durgun = 0;
          yaprakY.goster(BOCEK.yaprakSaklanmis);
          ses('u-saklan', 0.9); irkilKalan = 600; kinoTepki('sasir', 500, 14);
          h.kutu.animate([{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: sure(300), composite: 'add' });
          return;
        }
        if (yapraktaSakli) {
          durgun = v < DURGUN_HIZ ? durgun + dt : 0;
          if (an - yaprakKareAni > 160 && v > DURGUN_HIZ) { yaprakKareAni = an; yaprakKaresi = 1 - yaprakKaresi; yaprakY.goster(BOCEK.yaprakSalla[yaprakKaresi]); }
          if (durgun >= DURGUN_MS) { yapraktaSakli = false; yaprakY.goster(BOCEK.yaprakBocekli[0]); ses('u-cik', 0.6, 1.2); }
          return;
        }
        if (yol > 2 && an - yaprakKareAni > 220) { yaprakKareAni = an; yaprakKaresi = 1 - yaprakKaresi; yaprakY.goster(BOCEK.yaprakBocekli[yaprakKaresi]); }
        if (penceredeMi(uc)) {
          void I.yerineKoy(h, PERVAZ, 0.8, 200).then(() => {
            pervazYaprak.hidden = false; pop(pervazYaprak, 220);
            bocek.kutu.hidden = false; bocekGizle(false); saymayaBasla();
            bocekDugme.hidden = false;
            ses('u-pervaz', 0.8); kinoTepki('sevin', 600, 18); ohhKalan = 700;
            dokYaprak.hidden = true;
            gec('ucur'); ziplat(bocekDugme);
          });
        }
        return;
      }
      // ——— 6 · fırçala: kökten uca
      if (h.ad === 'firca' && a === 'firca') {
        const i = bantBul(uc);
        if (i < 0 || i >= Z.bant || !h.ucOnce) return;
        const r = bantAdimi(bantlar[i], i, h.ucOnce, uc);
        if (r.ters) {
          if (an - tersAni > 900) {
            tersAni = an;
            tutamlar.forEach(t => { t.y.goster(BOCEK.tutamDik); pop(t.y.kutu, 200); });
            setTimeout(() => { if (asama() === 'firca') tutamlar.forEach(t => t.y.goster(BOCEK.tutam)); }, sure(900));
            gidikKalan = 800; ses('e-hihi', 0.7); birKez('bu-ters'); kinoTepki('sevin', 500, 14);
          }
          return;
        }
        bantlar[i] = r.d;
        if (yol > 3 && an - izAni > KARE_MS.iz) { izAni = an; void oynat(BOCEK.fircaIz, uc, 400, 200, KARE_MS.iz); }
        if (yol > 3 && an - sesAni > 300) { sesAni = an; ses('u-firca', 0.7, 0.9 + Math.random() * 0.2); }
        if (!bantBitti[i] && bantOrani(bantlar[i], i) >= BANT_TAMAM) {
          bantBitti[i] = true;
          const duzelen = tutamlar[taramaSirasi[i]].b;
          duzelen.animate([{ opacity: 1, translate: '0px' }, { opacity: 0, translate: '55px' }], { duration: sure(220), fill: 'forwards' });
          void oynat(BOCEK.tuyParilti, { x: (BANTLAR[i].sol + BANTLAR[i].sag) / 2, y: BANTLAR[i].y }, 300, 300, KARE_MS.parilti);
          ses('e-cin', 0.4, 1 + i * 0.1); ohhKalan = 600;
        }
        if (bantBitti.slice(0, Z.bant).every(Boolean)) {
          kulakY.goster(BOCEK.kulak.tarali); pop(kulakY.kutu, 240);
          tutamKati.classList.add('bc-bitti');
          for (let k = 0; k < 3; k++) setTimeout(() => void oynat(BOCEK.tuyParilti, { x: KULAK.x + (k - 1) * 220, y: KULAK.y - 60 + k * 40 }, 300, 300, KARE_MS.parilti), sure(k * 140));
          soyle('bu-firca'); ohhKalan = 1200; kinoTepki('sevin', 700, 20);
          I.birak(h);
          if (!TEST_MODU) { setTimeout(() => { if (I.calisiyor()) { gec('kutlama'); void I.kutla(); } }, sure(900)); return; }
          ilerle(); ziplat(kulakUcu);
        }
      }
    },
    test: {
      nokta: (ad: string) => {
        const p: Record<string, Nokta> = {
          bocek: bocek.yer, gizlenen: TUT[Math.max(0, bocekTutam)], acik: ACIK_YER, pervaz: PERVAZ, kulakUcu: KULAK_UCU, goz: BAS.goz, kino: KINO_BURUN,
          ...Object.fromEntries(TUT.map((t, i) => ['tutam' + i, t])),
          ...Object.fromEntries(BANTLAR.flatMap((b, i) => [['bant' + i + 'sol', { x: b.sol + 10, y: b.y }], ['bant' + i + 'sag', { x: b.sag - 10, y: b.y }]])),
          ...Object.fromEntries(SEL.map((s, i) => ['selam' + i, s])),
        };
        return p[ad] ? I.ekrana(p[ad]) : null;
      },
      poz: () => pozSimdi,
      kulak: () => kulakY.simdi(),
      sayim: () => ({ benek, benekHedef: BENEK, bocekTutam, gizli, mesgul, kacis, hedefKacis: Z.kacis, yapraktaSakli, bantlar: bantlar.map((b, i) => bantOrani(b, i)), hedefBant: Z.bant, salla: salla.sayi, hedefSalla: Z.salla, selam: selamDokunulan.filter(Boolean).length, saklandi: soylendi.has('bu-sakla'), goz: gozAni > 0, ters: tersAni > 0, kor: soylendi.has('bu-kor') }),
    },
  };
}

/** oda boştayken sıradaki vakayı önyükler (vaka-kit/onyukle.ts): çizimler çözülür, sesler yüklenir; sahne kurulmaz */
export const onYukle = onYukleyici(baslat);
