// Minik Doktor · serbest muayene: dev doktor çantası (senaryo veri.ts başında). Bekleme odasındaki dev çantadan açılır; geri
// düğmesi odaya döner. Hedef yok, yanlış yok: alet sürüklenir ya da dokunulur (küçük çocuk için alet kendisi uçup uygun yere
// gider), hasta tepki verir; ufaklar alınınca Kino alkışlar; bant konduğu yere yapışır.
// Çizimler Astra'dan (Paket Doktor-1.2-C, assets/doktor/serbest/); biri eksikse ekranda hiçbir görüntü olmaz, yer tutucu yok.
import { kareyiHizala } from '../vaka-kit/hiza';
import '../vaka/vaka.css';
import './serbest.css';
import { TEST_MODU } from '../../../src/ui/dom';
import { GERI_DUGMESI } from '../vaka-kit/dugme';
import { altEkran } from '../klinik/alt-ekran';
import { AD, GIZLI_HASTALAR, gelSozu, type HastaAdi } from '../klinik/veri';
import { muzikDongusu } from '../muzik';
import { dongu as sesDongusu, efekt, konus, konusuyor, sesleriYukle, sus } from '../ses';
import { kenarUzat, yildizEtkisi } from '../vaka/etki';
import { cevirUyarisi } from '../vaka/sahne';
import { SAHNE, type Kutu, type Nokta } from '../vaka/veri';
import { ipucuMerdiveni } from '../vaka-kit/ipucu';
import '../vaka-kit/yerlesim.css';
import { DIKEY_SORGU, UZUN_FON_KUTU, hizaliOlcek, hizaUygula, uzunFonAdi, yanlariIcedenDoldur } from '../vaka-kit/yerlesim';
import { ORTAK } from '../vaka-kit/ortak';
import {
  ALETLER, ALET_ADI, ALMA_YARICAPI, BANTLAR, GORUNEN_HASTALAR, HASTALAR, BOLGELER, BOLMELER, BOLME_BOYU, HASTA_KUTU, ILK_HASTA, KINO_KUTU, PORTRELER, PORTRE_BOYU, SERBEST, SERBEST_DOSYALAR,
  SERBEST_EFEKTLERI, SERBEST_SOZLERI, UFAK_BOYU, alir, bekleKaresi, bolgeBul, tepki, ufaklariDagit,
  type AletAdi, type Bolge, type Poz, type Tepki, type UfakYer,
} from './veri';

const serbestDosyalari = import.meta.glob<string>('../../../assets/doktor/serbest/*.webp', { eager: true, query: '?url', import: 'default' });
const vakaDosyalari = import.meta.glob<string>('../../../assets/doktor/vaka/*.webp', { eager: true, query: '?url', import: 'default' });
const adres = (ad: string): string | undefined => serbestDosyalari[`../../../assets/doktor/serbest/${ad}.webp`] ?? vakaDosyalari[`../../../assets/doktor/vaka/${ad}.webp`];
const ETKI_CIZIMLERI = [ORTAK.yildiz, ORTAK.pof[1]];
export const eksikCizimler = (): string[] => [...SERBEST_DOSYALAR, ...ETKI_CIZIMLERI].filter(ad => !adres(ad));

const el = <K extends keyof HTMLElementTagNameMap>(etiket: K, sinif: string): HTMLElementTagNameMap[K] => { const e = document.createElement(etiket); e.className = sinif; return e; };
const koy = (e: HTMLElement, k: Kutu) => { Object.assign(e.style, { left: k.sol + 'px', top: k.ust + 'px', width: k.g + 'px', height: k.y + 'px' }); };
const ortala = (e: HTMLElement, p: Nokta, g: number, y: number) => koy(e, { sol: p.x - g / 2, ust: p.y - y / 2, g, y });
const sure = (ms: number) => (TEST_MODU ? 1 : ms);
const bekle = (ms: number) => new Promise<void>(r => setTimeout(r, TEST_MODU ? Math.min(ms, 30) : ms));
const pop = (e: HTMLElement, ms = 220) => e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.14)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' });
const hop = (e: HTMLElement | null | undefined, px = 20, ms = 260) => { e?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-px}px)`, offset: 0.4 }, { transform: 'translateY(0)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' }); };
/** dokunulan aletin kendiliğinden gittiği bölge (küçük çocuk sürüklemeden de oynasın) */
const KENDI_BOLGESI: Readonly<Record<AletAdi, Bolge>> = {
  stetoskop: 'govde', termometre: 'pati', buyutec: 'yuz', sabun: 'pati', sunger: 'yuz', havlu: 'govde',
  buz: 'bas', yelpaze: 'yuz', firca: 'agiz', ayna: 'yuz', bant: 'pati', cimbiz: 'bas',
};
/** elde tutulan aletin boyu ve parmağın üstüne kayması (parmak aleti örtmesin) */
const EL_BOYU = 260, PARMAK_USTU = 90;
/** aletin hastaya değerken yinelenen tepkisinin aralığı (ovalama, yelpazeleme) */
const SURTME_ARASI = 420;
const ORTAM_KAZANC = 0.6;

export interface SerbestSecenek { /** geri düğmesi (bekleme odasından açılınca odaya döner) */ bitince?: () => void; }

export function baslat(kok: HTMLElement, secenek: SerbestSecenek = {}): void {
  kok.replaceChildren();
  kok.dataset.oyun = 'serbest';
  delete kok.dataset.asama;
  cevirUyarisi(kok);
  const geri = el('button', 'vk-geri'); geri.type = 'button'; geri.setAttribute('aria-label', 'Geri'); geri.innerHTML = GERI_DUGMESI;
  const oturum = altEkran(geri, secenek.bitince);
  kok.append(geri);
  const eksik = eksikCizimler();
  if (eksik.length) { kok.dataset.durum = 'eksik'; kok.dataset.eksik = String(eksik.length); console.info(`Serbest muayene: ${eksik.length} çizim bekleniyor:`, eksik.join(', ')); return; }
  kok.dataset.durum = 'yukleniyor';
  const gizli = new Set(GIZLI_HASTALAR.flatMap(h => [...Object.values(SERBEST.hasta[h]), SERBEST.portre[h]]));
  const adlar = [...SERBEST_DOSYALAR.filter(ad => !gizli.has(ad)), ...ETKI_CIZIMLERI, ...(adres(uzunFonAdi(SERBEST.fon)) ? [uzunFonAdi(SERBEST.fon)] : [])];
  const resimler = adlar.map(ad => { const r = new Image(); r.src = adres(ad)!; return r.decode().catch(() => undefined).then(() => r); });
  void Promise.all([Promise.all(resimler), sesleriYukle([...Object.keys(SERBEST_SOZLERI), ...SERBEST_EFEKTLERI, ...GORUNEN_HASTALAR.map(gelSozu), 'e-cin', 'e-tik', 'e-pof', 'kl-oda-ortam'])])
    .then(([r]) => oturum.kur(() => kur(kok, geri, new Map(adlar.map((ad, i) => [ad, r[i]])))));
}

function kur(kok: HTMLElement, geri: HTMLButtonElement, cozulmus: Map<string, HTMLImageElement>): () => void {
  const resim = (ad: string, sinif = ''): HTMLImageElement => { const r = el('img', sinif); r.src = adres(ad) ?? ''; r.alt = ''; r.draggable = false; r.decoding = 'sync'; return r; };
  const yigin = (adlar: readonly string[], sinif: string) => {
    const kutu = el('div', sinif + ' vk-yigin');
    const kareler = new Map(adlar.map(ad => [ad, resim(ad)] as const));
    for (const [ad, r] of kareler) kareyiHizala(r, ad, 'serbest');
    kutu.append(...kareler.values());
    let simdi = '';
    const goster = (ad: string) => { if (ad === simdi || !kareler.has(ad)) return; kareler.get(simdi)?.classList.remove('vk-gorunur'); kareler.get(ad)!.classList.add('vk-gorunur'); simdi = ad; };
    goster(adlar[0]);
    return { kutu, goster, simdi: () => simdi };
  };

  // ——————————————————————————— sahne: ekrana sığar (sol sütun ve çanta hiç kırpılmaz), kalan kenarlar fonun kenarıyla uzar
  const sahne = el('div', 'vk-sahne sb-sahne');
  let S = 1;
  const tasma = { yan: 0, dik: 0 };
  let portreYerlestir: () => void = () => {};
  const boyutla = () => {
    // iPad'de çanta ekranın alt kenarına oturur (altta boş bant yok); pay üstte, duvar uzar (vaka-kit/yerlesim.ts)
    const o = hizaliOlcek(kok.clientWidth || innerWidth, kok.clientHeight || innerHeight);
    S = o.s; hizaUygula(sahne, o);
    tasma.yan = o.sol / o.s; tasma.dik = o.ustPay;
    portreYerlestir();
  };
  const boyutDinle = () => { if (sahne.isConnected) boyutla(); };
  addEventListener('resize', boyutDinle);
  const noktaya = (e: PointerEvent): Nokta => { const r = sahne.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; };
  const ses = (ad: string, kazanc = 1, hiz = 1) => efekt(ad, kazanc, hiz);

  const gorunum = el('div', 'vk-gorunum sb-gorunum');
  // iPad'in uzun fonu (varsa): duvar üstte uzar
  const uzunAd = uzunFonAdi(SERBEST.fon), uzun = cozulmus.has(uzunAd);
  const fon = uzun ? resim(uzunAd, 'vk-katman vk-uzun-fon') : resim(SERBEST.fon, 'vk-fon');
  if (uzun) koy(fon, UZUN_FON_KUTU);
  // hasta: dokuz poz × görünen hastalar tek yığında (geçiş anında çözülmüş; ilk gösterimde donma yok)
  const hastaY = yigin(GORUNEN_HASTALAR.flatMap(h => Object.values(SERBEST.hasta[h])), 'vk-katman sb-hasta'); koy(hastaY.kutu, HASTA_KUTU);
  const carsaf = resim(SERBEST.carsaf, 'vk-katman sb-carsaf'); koy(carsaf, HASTA_KUTU);
  const ufakKati = el('div', 'vk-katman sb-ufaklar'); koy(ufakKati, { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y });
  const kinoY = yigin([...SERBEST.kino.bekle, SERBEST.kino.goster, SERBEST.kino.sevin, SERBEST.kino.alkis], 'vk-katman sb-kino'); koy(kinoY.kutu, KINO_KUTU);
  const canta = resim(SERBEST.canta, 'vk-fon sb-canta');
  const hastaDugmesi = el('button', 'vk-katman sb-hasta-dugme'); hastaDugmesi.type = 'button'; hastaDugmesi.setAttribute('aria-label', 'Hasta');
  koy(hastaDugmesi, { sol: HASTA_KUTU.sol + HASTA_KUTU.g * 0.08, ust: HASTA_KUTU.ust, g: HASTA_KUTU.g * 0.84, y: HASTA_KUTU.y * 0.95 });
  const aletler = new Map(ALETLER.map(a => {
    const d = el('button', 'vk-katman sb-bolme'); d.type = 'button'; d.dataset.alet = a; d.setAttribute('aria-label', ALET_ADI[a]);
    ortala(d, BOLMELER[a], BOLME_BOYU.g, BOLME_BOYU.y);
    const r = resim(SERBEST.alet[a]); d.append(r);
    return [a, d] as const;
  }));
  const portreler = new Map(GORUNEN_HASTALAR.map(h => {
    const d = el('button', 'vk-katman sb-portre'); d.type = 'button'; d.dataset.hasta = h; d.setAttribute('aria-label', AD[h]);
    ortala(d, PORTRELER[h], PORTRE_BOYU, PORTRE_BOYU);
    d.append(resim(SERBEST.portre[h]));
    return [h, d] as const;
  }));
  /**
   * Telefon (yatay 844 × 390, 932 × 430): tek sütunda portre 42 pt kalıyordu (en az 64 pt gerekir; ölçüm 26 Kasım). İki sütun da sığmıyor:
   * çentiğin güvenli payı (47–59 pt, iki yanda) ile çantanın sol kenarı arasında ~116 pt var. Telefonda sütun yerine: sol üstte şimdiki
   * hastanın iri portresi (88 pt, güvenli payın içinde); dokununca bütün arkadaşların iri portreleri (96 pt) açılır, seçince kapanır.
   * iPad'de (ölçek büyük) bugünkü tek sütun kalır.
   */
  const seciciDugme = el('button', 'sb-secici-dugme'); seciciDugme.type = 'button'; seciciDugme.setAttribute('aria-label', 'Hasta seç'); seciciDugme.hidden = true;
  const seciciResim = el('img', ''); seciciResim.alt = ''; seciciResim.draggable = false; seciciDugme.append(seciciResim);
  const secici = el('div', 'sb-secici'); secici.hidden = true;
  const seciciPortreler = new Map(GORUNEN_HASTALAR.map(h => {
    const d = el('button', 'sb-secici-portre'); d.type = 'button'; d.dataset.hasta = h; d.setAttribute('aria-label', AD[h]);
    d.append(resim(SERBEST.portre[h]));
    return [h, d] as const;
  }));
  const sira1 = el('div', 'sb-secici-sira'), sira2 = el('div', 'sb-secici-sira');
  GORUNEN_HASTALAR.forEach((h, i) => (i < Math.ceil(GORUNEN_HASTALAR.length / 2) ? sira1 : sira2).append(seciciPortreler.get(h)!));
  secici.append(sira1, sira2);
  let telefonKipi = false;
  const seciciKapat = () => { secici.hidden = true; };
  const seciciAc = () => {
    if (elde) return;
    secici.hidden = false; ses('e-cit', 0.6);
    [...seciciPortreler.values()].forEach((d, i) => d.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: sure(260), delay: sure(i * 35), easing: 'ease-out', fill: 'backwards' }));
  };
  seciciDugme.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.stopPropagation(); pop(seciciDugme, 240); seciciAc(); });
  secici.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.stopPropagation(); if (e.target === secici || (e.target as Element).classList.contains('sb-secici-sira')) seciciKapat(); });
  for (const [h, d] of seciciPortreler) d.addEventListener('pointerdown', e => {
    if (e.button !== 0) return; e.stopPropagation();
    pop(d, 220); seciciKapat();
    if (h === hasta) { tepkiVer({ poz: 'mutlu', ms: 800, ses: 'sb-hihi' }, bolgeMerkezi('yuz'), 0.8); return; }
    hastaGetir(h);
  });
  portreYerlestir = () => {
    // tek sütunda 64 pt'ye ulaşılamıyorsa telefon kipi
    const gereken = Math.ceil(68 / (S || 1));
    // eşik yedi portreye göre ölçüldü (HASTALAR): gizli hasta yüzünden iPad'in kipi değişmesin
    telefonKipi = gereken > PORTRE_BOYU && HASTALAR.length * gereken * 1.04 > SAHNE.y - 200;
    for (const [h, d] of portreler) { ortala(d, PORTRELER[h], PORTRE_BOYU, PORTRE_BOYU); d.hidden = telefonKipi; }
    seciciDugme.hidden = !telefonKipi;
    if (!telefonKipi) seciciKapat();
  };
  // elde tutulanın kareleri her alet için ayrı yığın (alet değişince src değişmesin: ilk gösterimde çözülmüş kalsın)
  const eller = new Map(ALETLER.map(a => { const y = yigin(SERBEST.el[a], 'vk-katman sb-tutulan'); y.kutu.hidden = true; return [a, y] as const; }));
  const etkiKati = el('div', 'vk-katman sb-etki');
  const yildizlar = yildizEtkisi(() => resim(ORTAK.yildiz, 'vk-katman vk-yildiz-p'), sure, tasma);
  const yildizHavuzu = yildizlar.havuz(etkiKati, 40);
  gorunum.append(fon, hastaY.kutu, ufakKati, carsaf, kinoY.kutu, canta, hastaDugmesi, ...aletler.values(), ...portreler.values(), ...[...eller.values()].map(y => y.kutu), etkiKati);
  kenarUzat(gorunum, [[cozulmus.get(uzun ? uzunAd : SERBEST.fon), uzun ? UZUN_FON_KUTU : { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y }], [cozulmus.get(SERBEST.canta), { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y }]]);
  yanlariIcedenDoldur(gorunum, cozulmus.get(uzun ? uzunAd : SERBEST.fon), uzun ? UZUN_FON_KUTU : { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y });
  sahne.append(gorunum);
  kok.append(sahne, seciciDugme, secici);
  boyutla();

  // ——————————————————————————— durum
  let calisiyor = true, hasta: HastaAdi = sonHasta ?? ILK_HASTA;
  let poz: { ad: Poz; son: number } | null = null, kino: { ad: string; son: number } | null = null;
  let ufaklar: { yer: UfakYer; r: HTMLImageElement }[] = [];
  let kabarciklar: HTMLImageElement[] = [];
  let bantSirasi = 0, temizlendi = false;
  let elde: { id: number; alet: AletAdi; y: ReturnType<typeof yigin>; p: Nokta; sonSurtme: number; kimlik: number; uzak: boolean; bas: Nokta } | null = null;
  const parilti = (p: Nokta, boy = 160) => {
    const r = resim(ORTAK.pof[1], 'vk-katman vk-pof'); ortala(r, p, boy, boy); etkiKati.append(r);
    void r.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: sure(380), easing: 'ease-out' }).finished.then(() => r.remove(), () => r.remove());
  };
  const kinoya = (ad: string, ms = 1000, px = 16) => { kino = { ad, son: performance.now() + ms }; hop(kinoY.kutu, px); };
  const bolgeMerkezi = (b: Bolge): Nokta => { const k = BOLGELER[b]; return { x: HASTA_KUTU.sol + (k.sol + k.g / 2) * HASTA_KUTU.g, y: HASTA_KUTU.ust + (k.ust + k.y / 2) * HASTA_KUTU.y }; };

  function hastaGetir(h: HastaAdi, ilk = false) {
    hasta = h; sonHasta = h;
    for (const [a, d] of portreler) d.classList.toggle('sb-secili', a === h);
    for (const [a, d] of seciciPortreler) d.classList.toggle('sb-secili', a === h);
    seciciResim.src = adres(SERBEST.portre[h]) ?? '';
    for (const u of ufaklar) u.r.remove();
    for (const k of kabarciklar) k.remove();
    kabarciklar = []; ufakKati.querySelectorAll('.sb-bant').forEach(b => b.remove());
    temizlendi = false; poz = null;
    hastaY.goster(SERBEST.hasta[h]['bekle-0']);
    ufaklar = ufaklariDagit(Math.random).map(yer => { const r = resim(SERBEST.ufak[yer.tur], 'vk-katman sb-ufak'); ortala(r, yer.p, UFAK_BOYU, UFAK_BOYU); r.style.rotate = `${Math.round(Math.random() * 60 - 30)}deg`; ufakKati.append(r); return { yer, r }; });
    kok.dataset.hasta = h; kok.dataset.ufak = String(ufaklar.length);
    if (!ilk) {
      void hastaY.kutu.animate([{ transform: 'translateY(60px) scale(.9)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.03)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: sure(420), easing: 'cubic-bezier(.2,.8,.3,1.1)' });
      ses('sb-hop', 0.7);
      void konus(gelSozu(h));
      kinoya(SERBEST.kino.goster, 1400);
    }
  }
  function tepkiVer(t: Tepki, p: Nokta, kazanc = 1) {
    poz = { ad: t.poz, son: performance.now() + t.ms };
    hastaY.goster(SERBEST.hasta[hasta][t.poz]);
    ses(t.ses, kazanc, 0.95 + Math.random() * 0.1);
    hop(hastaY.kutu, t.poz === 'gidik' ? 14 : 8, 240);
    if (t.etki === 'yildiz') yildizlar.sac(yildizHavuzu, p, 6, 150, 50);
    else if (t.etki === 'kalp') kalpAt();
    else if (t.etki === 'serin') hastaY.kutu.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], { duration: sure(360), iterations: 2 });
    else if (t.etki === 'ruzgar') hastaY.kutu.animate([{ skew: '0deg 0deg' }, { skew: '-3deg 0deg' }, { skew: '0deg 0deg' }], { duration: sure(500), easing: 'ease-in-out' });
  }
  function kalpAt() {
    const p = bolgeMerkezi('govde'), r = resim(SERBEST.kalp, 'vk-katman sb-kalp'); ortala(r, { x: p.x, y: p.y - 40 }, 150, 150); etkiKati.append(r);
    void r.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.15 }, { transform: 'scale(.95)', offset: 0.3 }, { transform: 'scale(1.15)', offset: 0.45 }, { transform: 'scale(.95)', offset: 0.6 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: sure(1500), easing: 'ease-in-out' }).finished.then(() => r.remove(), () => r.remove());
  }
  function kabarcikEkle(p: Nokta) {
    if (kabarciklar.length >= 9) return;
    const r = resim(SERBEST.kabarcik[kabarciklar.length % 3], 'vk-katman sb-kabarcik');
    const q = { x: p.x + (Math.random() - 0.5) * 120, y: p.y + (Math.random() - 0.5) * 90 };
    ortala(r, q, 120, 120); ufakKati.append(r); pop(r, 260);
    kabarciklar.push(r);
  }
  /** aletin ucu p'deyken: alabileceği ufakları alır, havlu ve sünger kabarcıkları siler */
  function topla(alet: AletAdi, p: Nokta): boolean {
    let aldi = false;
    for (const u of [...ufaklar]) {
      if (!alir(alet, u.yer.tur) || Math.hypot(u.yer.p.x - p.x, u.yer.p.y - p.y) > ALMA_YARICAPI) continue;
      ufaklar = ufaklar.filter(x => x !== u); aldi = true;
      ses('sb-al', 0.8, 1 + Math.random() * 0.15); parilti(u.yer.p, 150);
      void u.r.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'translateY(-80px) scale(.4) rotate(160deg)', opacity: 0 }], { duration: sure(380), easing: 'ease-in' }).finished.then(() => u.r.remove(), () => u.r.remove());
    }
    if (alet === 'havlu' || alet === 'sunger') for (const k of [...kabarciklar]) {
      const r = k.getBoundingClientRect(), s = sahne.getBoundingClientRect(), q = { x: (r.left + r.width / 2 - s.left) / S, y: (r.top + r.height / 2 - s.top) / S };
      if (Math.hypot(q.x - p.x, q.y - p.y) > 150) continue;
      kabarciklar = kabarciklar.filter(x => x !== k); aldi = true;
      void k.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: sure(220) }).finished.then(() => k.remove(), () => k.remove());
      ses('e-pof', 0.35, 1.4);
    }
    kok.dataset.ufak = String(ufaklar.length);
    if (aldi && !ufaklar.length && !temizlendi) {
      temizlendi = true;
      setTimeout(() => {
        if (!calisiyor) return;
        kinoya(SERBEST.kino.alkis, 1800, 24); void konus('sb-temiz'); ses('e-cin', 0.8);
        yildizlar.sac(yildizHavuzu, bolgeMerkezi('yuz'), 12, 260, 70);
        poz = { ad: 'mutlu', son: performance.now() + 1600 }; hastaY.goster(SERBEST.hasta[hasta].mutlu);
        // biraz sonra başka arkadaşlar da muayene olmak ister: portreler zıplar
        const h = hasta;
        setTimeout(() => {
          if (!calisiyor || hasta !== h || elde || konusuyor()) return;
          void konus('sb-sec');
          [...portreler].forEach(([a, d], i) => { if (a !== h) setTimeout(() => hop(d, 18, 260), sure(i * 90)); });
        }, sure(3200));
      }, sure(420));
    }
    return aldi;
  }
  /** alet hastaya uygulandı (bırakıldı ya da dokunulup kendisi gitti) */
  function uygula(alet: AletAdi, p: Nokta, b: Bolge) {
    const aldi = topla(alet, p);
    if (alet === 'sabun') { for (let i = 0; i < 3; i++) kabarcikEkle(p); }
    if (alet === 'bant') {
      const r = resim(SERBEST.bant[BANTLAR[bantSirasi++ % BANTLAR.length]], 'vk-katman sb-bant'); ortala(r, p, 150, 150);
      r.style.rotate = `${Math.round(Math.random() * 40 - 20)}deg`; ufakKati.append(r); pop(r, 280);
    }
    tepkiVer(aldi && alet === 'cimbiz' ? { poz: 'mutlu', ms: 900, ses: 'sb-cimbiz' } : tepki(alet, b), p);
  }

  // ——————————————————————————— alet: sürükle ya da dokun
  let kimlik = 0;
  for (const [a, d] of aletler) d.addEventListener('pointerdown', e => {
    if (e.button !== 0 || elde) return;
    d.setPointerCapture?.(e.pointerId);
    const y = eller.get(a)!, p = noktaya(e);
    elde = { id: e.pointerId, alet: a, y, p, sonSurtme: 0, kimlik: ++kimlik, uzak: false, bas: p };
    d.classList.add('sb-bos');
    y.kutu.hidden = false; y.goster(SERBEST.el[a][0]);
    tasi(p);
    pop(y.kutu, 200);
    ses('e-tik', 0.6, 1.2);
  });
  const tasi = (p: Nokta) => { if (!elde) return; elde.p = p; ortala(elde.y.kutu, { x: p.x, y: p.y - PARMAK_USTU }, EL_BOYU, EL_BOYU); };
  sahne.addEventListener('pointermove', e => {
    if (!elde || e.pointerId !== elde.id) return;
    const p = noktaya(e); tasi(p);
    if (Math.hypot(p.x - elde.bas.x, p.y - elde.bas.y) > 40) elde.uzak = true;
    const uc = { x: p.x, y: p.y - PARMAK_USTU }, b = bolgeBul(uc), an = performance.now();
    elde.y.goster(SERBEST.el[elde.alet][b ? Math.floor(an / 160) % 2 : 0]);
    // hastanın üstünde ovalarken tepki yinelenir (sabun köpürür, yelpaze eser, sünger siler)
    if (b && an - elde.sonSurtme > SURTME_ARASI) { elde.sonSurtme = an; uygula(elde.alet, uc, b); }
  });
  const birak = (e: PointerEvent) => {
    if (!elde || e.pointerId !== elde.id) return;
    const x = elde; elde = null;
    const uc = { x: x.p.x, y: x.p.y - PARMAK_USTU }, b = bolgeBul(uc);
    if (!x.uzak) {
      // dokunuş: alet kendisi uygun yere uçar, uygular, çantaya döner
      void kendisiGit(x.alet, x.y, uc);
      return;
    }
    if (b && performance.now() - x.sonSurtme > 160) uygula(x.alet, uc, b);
    void yerineDon(x.alet, x.y, uc);
  };
  const tutusuIptalEt = (e?: PointerEvent) => {
    if (!elde || (e && e.pointerId !== elde.id)) return;
    const { alet, y, id } = elde;
    elde = null;
    const d = aletler.get(alet)!;
    if (d.hasPointerCapture(id)) d.releasePointerCapture(id);
    y.kutu.hidden = true;
    d.classList.remove('sb-bos');
  };
  const odakGitti = () => tutusuIptalEt();
  const gorunurluk = () => { if (document.hidden) odakGitti(); };
  window.addEventListener('blur', odakGitti);
  document.addEventListener('visibilitychange', gorunurluk);
  sahne.addEventListener('pointerup', birak);
  sahne.addEventListener('pointercancel', tutusuIptalEt);
  async function kendisiGit(a: AletAdi, y: ReturnType<typeof yigin>, bas: Nokta) {
    const u = ufaklar.find(f => alir(a, f.yer.tur));
    const hedef = u ? u.yer.p : bolgeMerkezi(KENDI_BOLGESI[a]);
    await y.kutu.animate([{ translate: '0 0' }, { translate: `${hedef.x - bas.x}px ${hedef.y - bas.y}px` }], { duration: sure(380), easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished.catch(() => undefined);
    if (!calisiyor) return;
    for (let i = 0; i < 3; i++) { y.goster(SERBEST.el[a][i % 2 ? 0 : 1]); if (i === 0) uygula(a, hedef, bolgeBul(hedef) ?? KENDI_BOLGESI[a]); await bekle(170); }
    y.kutu.getAnimations().forEach(x => x.cancel());
    await yerineDon(a, y, hedef);
  }
  async function yerineDon(a: AletAdi, y: ReturnType<typeof yigin>, bas: Nokta) {
    const yuva = BOLMELER[a];
    ortala(y.kutu, bas, EL_BOYU, EL_BOYU);
    await y.kutu.animate([{ translate: '0 0', scale: '1' }, { translate: `${yuva.x - bas.x}px ${yuva.y - bas.y}px`, scale: '.75' }], { duration: sure(300), easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => undefined);
    y.kutu.hidden = true;
    const d = aletler.get(a)!; d.classList.remove('sb-bos'); pop(d, 220);
    ses('e-tik', 0.35, 0.9);
  }
  // hastaya doğrudan dokunuş: gıdıklanır (alet yoksa da tepki var)
  hastaDugmesi.addEventListener('pointerdown', e => {
    if (e.button !== 0 || elde) return;
    const p = noktaya(e), b = bolgeBul(p) ?? 'govde';
    parilti(p, 120);
    tepkiVer(b === 'bas' || b === 'yuz' ? { poz: 'mutlu', ms: 700, ses: 'sb-hihi' } : { poz: 'gidik', ms: 700, ses: 'sb-hihi' }, p, 0.8);
  });
  for (const [h, d] of portreler) d.addEventListener('pointerdown', e => {
    if (e.button !== 0 || elde) return;
    pop(d, 260);
    if (h === hasta) { tepkiVer({ poz: 'mutlu', ms: 800, ses: 'sb-hihi' }, bolgeMerkezi('yuz'), 0.8); return; }
    hastaGetir(h);
  });
  gorunum.addEventListener('pointerdown', e => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    const p = noktaya(e);
    ses('e-tik', 0.4, 1.35); parilti(p, 120);
    if (p.x >= KINO_KUTU.sol && p.x <= KINO_KUTU.sol + KINO_KUTU.g && p.y >= KINO_KUTU.ust && p.y <= KINO_KUTU.ust + KINO_KUTU.y) kinoya(SERBEST.kino.sevin, 700, 18);
    // kabarcığa dokununca patlar
    for (const k of [...kabarciklar]) {
      const r = k.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      kabarciklar = kabarciklar.filter(x => x !== k); ses('e-pof', 0.5, 1.3);
      void k.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: sure(200) }).finished.then(() => k.remove(), () => k.remove());
      break;
    }
  });

  // ——————————————————————————— ipucu merdiveni (vakalardakiyle aynı): ufak varsa cımbız, yoksa rastgele bir alet
  let ipucuAleti: AletAdi = 'stetoskop';
  const ipucu = ipucuMerdiveni({
    sahne, olcek: () => S, kapali: () => !calisiyor, mesgul: () => elde !== null, yakinda: () => true,
    hedefler: () => [aletler.get(ufaklar.length ? 'cimbiz' : ipucuAleti)!],
    varis: () => (ufaklar[0]?.yer.p ?? bolgeMerkezi('yuz')),
    ziplat: e => hop(e, 22, 300), parilti: (p, boy) => parilti(p, boy),
    kinoGosterir: () => { ipucuAleti = ALETLER[Math.floor(Math.random() * ALETLER.length)]; kinoya(SERBEST.kino.goster, 1400, 18); },
  });

  // ——————————————————————————— kare döngüsü
  const dikey = matchMedia(DIKEY_SORGU);
  let ortamDur: (() => void) | null = null;
  const kare = (an: number) => {
    if (!calisiyor || !sahne.isConnected) { ortamDur?.(); ortamDur = null; return; }
    const ortam = !document.hidden && !dikey.matches;
    if (ortam && !ortamDur) { const a = sesDongusu('kl-oda-ortam', ORTAM_KAZANC, 1.2), b = muzikDongusu('dr-serbest'); ortamDur = () => { a(); b(); }; }
    else if (!ortam && ortamDur) { ortamDur(); ortamDur = null; }
    if (poz && an < poz.son) hastaY.goster(SERBEST.hasta[hasta][poz.ad]);
    else { poz = null; hastaY.goster(SERBEST.hasta[hasta][bekleKaresi(hasta, an) ? 'bekle-1' : 'bekle-0']); }
    if (kino && an < kino.son) kinoY.goster(kino.ad);
    else { kino = null; kinoY.goster(SERBEST.kino.bekle[Math.floor(an / 640) % 2]); }
    ipucu.kare(an);
    requestAnimationFrame(kare);
  };

  // ——————————————————————————— açılış: çizimler çözülünce görünür
  hastaGetir(hasta, true);
  sahne.style.opacity = '0.01';
  void Promise.all([...sahne.querySelectorAll('img')].map(r => r.decode().catch(() => undefined)))
    .then(() => bekle(TEST_MODU ? 30 : 160))
    .then(() => {
      if (!calisiyor) return;
      sahne.style.opacity = ''; kok.dataset.durum = 'hazir';
      void sahne.animate([{ opacity: 0, transform: sahne.style.transform + ' translateY(40px)' }, { opacity: 1, transform: sahne.style.transform }], { duration: sure(320), easing: 'ease-out' });
      ses('sb-hop', 0.6);
      setTimeout(() => { if (calisiyor && !konusuyor()) { void konus('sb-hosgeldin'); kinoya(SERBEST.kino.goster, 2200, 18); } }, sure(350));
      requestAnimationFrame(kare);
    });

  if (TEST_MODU || new URLSearchParams(location.search).has('kayit')) {
    const m = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const ekrana = (p: Nokta) => { const r = sahne.getBoundingClientRect(); return { x: r.left + p.x * S, y: r.top + p.y * S }; };
    (window as unknown as Record<string, unknown>).__serbest = {
      hasta: () => hasta, poz: () => hastaY.simdi(), ufaklar: () => ufaklar.map(u => ({ tur: u.yer.tur, ...ekrana(u.yer.p) })),
      alet: (a: AletAdi) => m(aletler.get(a)!), portre: (h: HastaAdi) => m(portreler.get(h)!), telefonKipi: () => telefonKipi, seciciDugme: () => (seciciDugme.hidden ? null : m(seciciDugme)), seciciPortre: (h: HastaAdi) => (secici.hidden ? null : m(seciciPortreler.get(h)!)), bolge: (b: Bolge) => ekrana(bolgeMerkezi(b)),
      kabarcik: () => kabarciklar.length, bant: () => ufakKati.querySelectorAll('.sb-bant').length, olcek: () => S,
    };
  }
  void geri;
  return () => {
    calisiyor = false;
    ortamDur?.();
    ortamDur = null;
    sus();
    removeEventListener('resize', boyutDinle);
    window.removeEventListener('blur', odakGitti);
    document.removeEventListener('visibilitychange', gorunurluk);
    if (TEST_MODU) delete (window as unknown as Record<string, unknown>).__serbest;
  };
}
/** oturum boyunca son seçilen hasta (odaya dönüp yeniden açınca aynı arkadaş) */
let sonHasta: HastaAdi | null = null;
