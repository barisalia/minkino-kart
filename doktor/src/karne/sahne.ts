// Minik Doktor · sağlık karnesi (senaryo veri.ts başında). Bekleme odasındaki karne kitabından açılır; geri düğmesi odaya döner.
// Sayfa sekmeleri kitabın altında: görünen hastaların portresi ve rozet sekmesi. Hasta sayfasında iyileşen her dertten bir çıkartma
// yuvasına oturur; bant seçilince portrenin köşesine yapışır; damgaya dokununca sayfaya basılır. Seçimler kayıtta kalır.
// Çizimlerden biri eksikse ekranda hiçbir görüntü olmaz (yer tutucu yok).
import '../vaka/vaka.css';
import './karne.css';
import '../vaka-kit/yerlesim.css';
import { cevir } from '../../../src/dil';
import { svg } from '../../../src/ui/dom';
import { rafiVar } from './raf-veri';
import { rafOyunu } from './raf';
import { TEST_MODU } from '../../../src/ui/dom';
import { CIZIM } from '../../../src/ui/ortak-dugme';
import { GERI_DUGMESI } from '../vaka-kit/dugme';
import { altEkran } from '../klinik/alt-ekran';
import { AD, GORUNEN_HASTALAR, KLINIK, kayitOku, KAYIT_ANAHTARI, type HastaAdi } from '../klinik/veri';
import { SERBEST } from '../serbest/veri';
import { efekt, konus, sesleriYukle } from '../ses';
import { kenarUzat, yildizEtkisi } from '../vaka/etki';
import { cevirUyarisi } from '../vaka/sahne';
import { SAHNE, type Kutu, type Nokta, type Yas } from '../vaka/veri';
import { hizaliOlcek, hizaUygula, yanlariIcedenDoldur } from '../vaka-kit/yerlesim';
import { ORTAK } from '../vaka-kit/ortak';
import {
  BANTLAR, BANT_DOKUNMA, BANT_SECIMI, BANT_SECIM_BOYU, BANT_YERI, CIKARTMA_CAP, CIKARTMA_YUVALARI, DAMGA_BOYU, DAMGA_IZI, DAMGA_YERI, KARNE, KARNE_ANAHTARI, KARNE_DOSYALAR,
  KARNE_SOZLERI, KONTROL_DAMGA, PORTRE, ROZETLER, ROZET_CAP, ROZET_YUVALARI, SAYFALAR, SEKMELER, SEKME_BOYU, bantSec, damgala, dertleri, karneOku, karneYaz, rozetler,
  type Bant, type KarneKaydi, type Sayfa,
} from './veri';
import { SIR_ANAHTARI, sirOku } from '../klinik/sirlar';

const karneDosyalari = import.meta.glob<string>('../../../assets/doktor/karne/*.webp', { eager: true, query: '?url', import: 'default' });
const klinikDosyalari = import.meta.glob<string>('../../../assets/doktor/klinik/*.webp', { eager: true, query: '?url', import: 'default' });
const serbestDosyalari = import.meta.glob<string>('../../../assets/doktor/serbest/*.webp', { eager: true, query: '?url', import: 'default' });
const vakaDosyalari = import.meta.glob<string>('../../../assets/doktor/vaka/*.webp', { eager: true, query: '?url', import: 'default' });
const adres = (ad: string): string | undefined => karneDosyalari[`../../../assets/doktor/karne/${ad}.webp`] ?? klinikDosyalari[`../../../assets/doktor/klinik/${ad}.webp`]
  ?? serbestDosyalari[`../../../assets/doktor/serbest/${ad}.webp`] ?? vakaDosyalari[`../../../assets/doktor/vaka/${ad}.webp`];
/** karnenin kullandığı bütün çizimler: kendi çizimleri (odadaki kitap hariç), portreler, çıkartmalar, bantlar, damga */
const KULLANILAN: readonly string[] = [
  KARNE.fon, KARNE.rozetFon, ...ROZETLER.map(r => KARNE.rozet[r]), ...GORUNEN_HASTALAR.map(h => SERBEST.portre[h]),
  ...GORUNEN_HASTALAR.flatMap(h => dertleri(h).map(v => KLINIK.cikartma[v])), ...BANTLAR, 'damga', 'damga-basili', 'damga-izi', ORTAK.yildiz, ORTAK.pof[1],
];
/** eksik çizimler (ikinci dalganın çıkartması isteğe bağlı: çizimi yoksa o yuva gösterilmez) */
export const eksikCizimler = (): string[] => KULLANILAN.filter(ad => !adres(ad) && !/^cikartma-(.+-(hickirik|usume|sakiz|kontrol|bal|polen|ses)|arda)$/.test(ad));
export const KARNE_HAZIR = (): boolean => eksikCizimler().length === 0 && KARNE_DOSYALAR.every(ad => !!adres(ad));

const el = <K extends keyof HTMLElementTagNameMap>(etiket: K, sinif: string): HTMLElementTagNameMap[K] => { const e = document.createElement(etiket); e.className = sinif; return e; };
const koy = (e: HTMLElement, k: Kutu) => { Object.assign(e.style, { left: k.sol + 'px', top: k.ust + 'px', width: k.g + 'px', height: k.y + 'px' }); };
const ortala = (e: HTMLElement, p: Nokta, g: number, y: number) => koy(e, { sol: p.x - g / 2, ust: p.y - y / 2, g, y });
/** çizimin dört köşesi saydam mı (kitap saydam zeminde mi çizilmiş) */
function koseSaydam(r: HTMLImageElement | undefined): boolean {
  if (!r?.naturalWidth) return false;
  // dört köşenin kendi pikselleri (küçültmek ortalama alır, kitabı da katar)
  const t = document.createElement('canvas'); t.width = 4; t.height = 1; const g = t.getContext('2d', { willReadFrequently: true })!;
  const w = r.naturalWidth, h = r.naturalHeight;
  [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].forEach(([x, y], i) => g.drawImage(r, x, y, 1, 1, i, 0, 1, 1));
  const v = g.getImageData(0, 0, 4, 1).data;
  return v[3] < 40 && v[7] < 40 && v[11] < 40 && v[15] < 40;
}
const sure = (ms: number) => (TEST_MODU ? 1 : ms);
const pop = (e: HTMLElement, ms = 240) => e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.14)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: sure(ms), easing: 'ease-out', composite: 'add' });

export function baslat(kok: HTMLElement, secenek: { bitince?: () => void; sayfa?: Sayfa; yas?: Yas } = {}): void {
  kok.replaceChildren();
  kok.dataset.oyun = 'karne';
  cevirUyarisi(kok);
  const geri = el('button', 'vk-geri'); geri.type = 'button'; geri.setAttribute('aria-label', cevir('Geri', 'Back')); geri.innerHTML = GERI_DUGMESI;
  const oturum = altEkran(geri, secenek.bitince);
  kok.append(geri);
  const eksik = eksikCizimler();
  if (eksik.length) { kok.dataset.durum = 'eksik'; kok.dataset.eksik = String(eksik.length); console.info(`Karne: ${eksik.length} çizim bekleniyor:`, eksik.join(', ')); return; }
  kok.dataset.durum = 'yukleniyor';
  const adlar = KULLANILAN.filter(ad => !!adres(ad));
  const resimler = adlar.map(ad => { const r = new Image(); r.src = adres(ad)!; return r.decode().catch(() => undefined).then(() => r); });
  void Promise.all([Promise.all(resimler), sesleriYukle([...Object.keys(KARNE_SOZLERI), 'e-cin', 'e-tik', 'e-pat', 'z-cikartma', 'd-damga'])]).then(([r]) =>
    oturum.kur(() => kur(kok, new Map(adlar.map((ad, i) => [ad, r[i]])), oturum, secenek.yas ?? '4', secenek.sayfa)));
}

function kur(kok: HTMLElement, cozulmus: Map<string, HTMLImageElement>, oturum: ReturnType<typeof altEkran>, yas: Yas, ilkSayfa?: Sayfa) {
  const resim = (ad: string, sinif = ''): HTMLImageElement => { const r = el('img', sinif); r.src = adres(ad) ?? ''; r.alt = ''; r.draggable = false; r.decoding = 'sync'; return r; };
  const sahne = el('div', 'vk-sahne kr-sahne');
  const tasma = { yan: 0, dik: 0 };
  // iPad'de (4:3) kitabın üstünde geniş bir pay kalır: sekmeler oraya, kitabın üstüne çıkar (boş bant olmaz); geniş ekranda kitabın altında
  const sekmeYeri = (s: Sayfa): Nokta => tasma.dik >= SEKME_BOYU + 60 ? { x: SEKMELER[s].x, y: -tasma.dik / 2 } : SEKMELER[s];
  const boyutla = () => {
    const o = hizaliOlcek(kok.clientWidth || innerWidth, kok.clientHeight || innerHeight); hizaUygula(sahne, o); tasma.yan = o.sol / o.s; tasma.dik = o.ustPay;
    for (const [a, d] of sekmeler) ortala(d, sekmeYeri(a), SEKME_BOYU, SEKME_BOYU);
    kok.dataset.sekme = tasma.dik >= SEKME_BOYU + 60 ? 'ust' : 'alt';
  };
  const boyutDinle = () => { if (sahne.isConnected) boyutla(); };
  addEventListener('resize', boyutDinle);
  const ses = (ad: string, k = 1, h = 1) => efekt(ad, k, h);

  // kayıtlar: iyileşen vakalar (bekleme odası), karne seçimleri, gizli sürprizler
  const oku = <T>(a: string, f: (m: string | null) => T): T => { try { return f(localStorage.getItem(a)); } catch { return f(null); } };
  const iyilesen = oku(KAYIT_ANAHTARI, kayitOku).iyilesen;
  let karne: KarneKaydi = oku(KARNE_ANAHTARI, karneOku);
  const kaydet = () => { try { localStorage.setItem(KARNE_ANAHTARI, karneYaz(karne)); } catch { /* özel pencere */ } };
  const kazanilan = rozetler({ iyilesen, seri: karne.seri, sirSayisi: oku(SIR_ANAHTARI, sirOku).length, cantaAcildi: karne.canta });

  const gorunum = el('div', 'vk-gorunum kr-gorunum');
  const fon = resim(KARNE.fon, 'vk-fon'), rozetFon = resim(KARNE.rozetFon, 'vk-fon');
  const sayfaKati = el('div', 'vk-katman kr-sayfa'); koy(sayfaKati, { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y });
  const etkiKati = el('div', 'vk-katman kr-etki');
  const yildizlar = yildizEtkisi(() => resim(ORTAK.yildiz, 'vk-katman vk-yildiz-p'), sure, tasma);
  const havuz = yildizlar.havuz(etkiKati, 24);
  const parilti = (p: Nokta, boy = 180) => { const r = resim(ORTAK.pof[1], 'vk-katman vk-pof'); ortala(r, p, boy, boy); etkiKati.append(r); void r.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: sure(380), easing: 'ease-out' }).finished.then(() => r.remove(), () => r.remove()); };
  const sekmeler = new Map(SAYFALAR.map(s => {
    const d = el('button', 'vk-katman kr-sekme'); d.type = 'button'; d.dataset.sayfa = s; d.setAttribute('aria-label', s === 'rozet' ? 'Rozetler' : AD[s]);
    d.append(resim(s === 'rozet' ? ORTAK.yildiz : SERBEST.portre[s]));
    return [s, d] as const;
  }));
  gorunum.append(fon, rozetFon, sayfaKati, ...sekmeler.values(), etkiKati);
  // Kitap çizimleri saydam zeminliyse karne odanın üstünde açılır: arkada bekleme odası, hafif kararmış ve bulanık (oda fonu).
  // Eski (turuncu zeminli) çizimlerle bugünkü gibi kalır; saydamlık köşeden ölçülür, kod değişmeden yeni çizime geçer.
  const saydam = koseSaydam(cozulmus.get(KARNE.fon)) && koseSaydam(cozulmus.get(KARNE.rozetFon));
  kok.dataset.zemin = saydam ? 'oda' : 'cizim';
  if (saydam && adres(KLINIK.fon)) { const oda = el('div', 'kr-oda'); oda.style.backgroundImage = `url("${adres(KLINIK.fon)}")`; kok.prepend(oda); }
  // kenar payları o an görünen sayfanın çiziminden boyanır (rozet sayfasının turuncusu ayrı tonda: dikiş olmasın)
  const kenarlar = (ad: string) => { if (saydam) return; gorunum.querySelector('.vk-tasma')?.remove(); const r = cozulmus.get(ad), k = { sol: 0, ust: 0, g: SAHNE.g, y: SAHNE.y }; kenarUzat(gorunum, [[r, k]]); yanlariIcedenDoldur(gorunum, r, k); };
  kenarlar(KARNE.fon);
  sahne.append(gorunum);
  kok.append(sahne);
  boyutla();

  const oynanan = new Set<string>();
  const rafAnahtari = 'minkino-doktor-raf-v1-' + yas;
  try {
    const kayit = JSON.parse(localStorage.getItem(rafAnahtari) ?? '[]');
    if (Array.isArray(kayit)) for (const v of iyilesen) if (kayit.includes(v)) oynanan.add(v);
  } catch { /* Karnenin asıl kaydı ayrı. */ }
  let raftanDon: (() => void) | undefined;
  oturum.geriOncesi(() => {
    if (!raftanDon) return false;
    raftanDon();
    return true;
  });
  let acik = true;
  let tanitim = 0, oneri = 0;
  let bantHatirlatildi = false;
  let sayfa: Sayfa = ilkSayfa ?? (GORUNEN_HASTALAR.find(h => dertleri(h).some(v => iyilesen.includes(v))) ?? 'zipzip');
  function sayfaGoster(s: Sayfa, gecis = true) {
    sayfa = s;
    kok.dataset.sayfa = s;
    for (const [a, d] of sekmeler) d.classList.toggle('kr-secili', a === s);
    fon.hidden = s === 'rozet'; rozetFon.hidden = s !== 'rozet'; kenarlar(s === 'rozet' ? KARNE.rozetFon : KARNE.fon);
    sayfaKati.replaceChildren();
    if (s === 'rozet') rozetSayfasi(); else hastaSayfasi(s);
    if (gecis) void sayfaKati.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: sure(260), easing: 'ease-out' });
  }
  function hastaSayfasi(h: HastaAdi) {
    const portre = resim(SERBEST.portre[h], 'vk-katman kr-portre'); ortala(portre, PORTRE, PORTRE.cap, PORTRE.cap); sayfaKati.append(portre);
    // iyileşen dertlerin çıkartmaları; iyileşmemiş yuva boş kalır (fonun kesik çizgili yuvası)
    dertleri(h).forEach((v, i) => {
      if (!iyilesen.includes(v) || !cozulmus.has(KLINIK.cikartma[v])) return;
      const c = resim(KLINIK.cikartma[v], 'vk-katman kr-cikartma'); c.dataset.vaka = v; ortala(c, CIKARTMA_YUVALARI[i], CIKARTMA_CAP, CIKARTMA_CAP); sayfaKati.append(c);
      if (!rafiVar(v)) return;
      const oyna = el('button','vk-katman kr-oyna od-rozet');
      oyna.type = 'button';
      oyna.dataset.vaka = v;
      oyna.setAttribute('aria-label', AD[h] + ' · ' + cevir('Rafta ne eksik?', 'What is missing?') + ' ' + (i+1));
      ortala(oyna,CIKARTMA_YUVALARI[i],CIKARTMA_CAP,CIKARTMA_CAP);
      const simge = () => {
        oyna.dataset.tamam = String(oynanan.has(v));
        oyna.replaceChildren(svg(oynanan.has(v) ? CIZIM.yildiz : CIZIM.oynat));
      };
      simge();
      oyna.addEventListener('click', () => {
        if (raftanDon || !acik) return;
        window.clearTimeout(tanitim);
        window.clearTimeout(oneri);
        // Defteri sahneden çıkar. Geri dönüşte sayfa düğmeleri tekrar doğrudan dokunma alır.
        sahne.hidden = true;
        const kapat = rafOyunu(kok,v,yas,() => {
          oynanan.add(v);
          simge();
          try { localStorage.setItem(rafAnahtari, JSON.stringify([...oynanan])); } catch { /* Özel pencere */ }
        }, () => raftanDon?.());
        raftanDon = () => {
          kapat();
          raftanDon = undefined;
          sahne.hidden = false;
          oyna.focus({preventScroll:true});
        };
      });
      sayfaKati.append(oyna);
    });
    // seçili bant portrenin köşesinde
    const secili = karne.bant[h];
    if (secili) bantYapistir(secili, false);
    // bandı henüz seçilmemiş sayfada Kino bir kez hatırlatır (karne her açılışta en çok bir kez)
    else if (!bantHatirlatildi) {
      bantHatirlatildi = true;
      oneri = window.setTimeout(() => {
        if (!acik || sayfa !== h || karne.bant[h]) return;
        void konus('kl-bant-sec');
        for (const x of sayfaKati.querySelectorAll<HTMLElement>('.kr-bant-sec')) pop(x, 300);
      }, sure(2600));
    }
    // bant seçimi
    for (const b of BANTLAR) {
      const d = el('button', 'vk-katman kr-bant-sec'); d.type = 'button'; d.dataset.bant = b; d.setAttribute('aria-label', 'Bant');
      ortala(d, BANT_SECIMI[b], BANT_DOKUNMA.g, BANT_DOKUNMA.y); const br = resim(b); Object.assign(br.style, { position: 'absolute', left: '0', top: (BANT_DOKUNMA.y - BANT_SECIM_BOYU.y) / 2 + 'px', width: BANT_SECIM_BOYU.g + 'px', height: BANT_SECIM_BOYU.y + 'px' }); d.append(br);
      d.classList.toggle('kr-secili', secili === b);
      d.addEventListener('pointerdown', e => { if (e.button !== 0) return; bantSecildi(h, b, d); });
      sayfaKati.append(d);
    }
    // kontrol damgası: kontrol ziyareti biten hastanın sayfasında, portrenin sağ üstünde (pati izi ve küçük yıldız)
    if ((karne.kontrol ?? []).includes(h)) {
      const kd = el('div', 'vk-katman kr-kontrol'); ortala(kd, KONTROL_DAMGA, KONTROL_DAMGA.boy, KONTROL_DAMGA.boy); kd.dataset.kontrol = h;
      const iz = resim('damga-izi'); Object.assign(iz.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', rotate: '-12deg' });
      const y = resim(ORTAK.yildiz); Object.assign(y.style, { position: 'absolute', right: '-14px', top: '-14px', width: KONTROL_DAMGA.yildiz + 'px', height: KONTROL_DAMGA.yildiz + 'px' });
      kd.append(iz, y); sayfaKati.append(kd);
    }
    // damga
    if (karne.damga.includes(h)) { const iz = resim('damga-izi', 'vk-katman kr-damga-izi'); ortala(iz, DAMGA_IZI, DAMGA_BOYU, DAMGA_BOYU); sayfaKati.append(iz); }
    const damga = el('button', 'vk-katman kr-damga'); damga.type = 'button'; damga.setAttribute('aria-label', 'Damga');
    ortala(damga, DAMGA_YERI, DAMGA_BOYU, DAMGA_BOYU); damga.append(resim('damga'));
    damga.addEventListener('pointerdown', e => { if (e.button !== 0) return; void damgaBas(h, damga); });
    sayfaKati.append(damga);
  }
  function bantYapistir(b: Bant, yeni: boolean) {
    sayfaKati.querySelector('.kr-bant')?.remove();
    const r = resim(b, 'vk-katman kr-bant'); ortala(r, BANT_YERI, BANT_YERI.g, BANT_YERI.y2); r.style.rotate = BANT_YERI.aci + 'deg';
    sayfaKati.append(r);
    if (yeni) { pop(r, 300); parilti(BANT_YERI, 220); }
  }
  function bantSecildi(h: HastaAdi, b: Bant, d: HTMLElement) {
    karne = bantSec(karne, h, b); kaydet();
    for (const x of sayfaKati.querySelectorAll<HTMLElement>('.kr-bant-sec')) x.classList.toggle('kr-secili', x === d);
    pop(d, 220); ses('z-cikartma', 0.8);
    bantYapistir(b, true);
  }
  async function damgaBas(h: HastaAdi, d: HTMLElement) {
    if (!acik || raftanDon || d.dataset.basili) return;
    d.dataset.basili = '1';
    const guncel = () => acik && !raftanDon && sayfa === h && d.parentElement === sayfaKati;
    const dx = DAMGA_IZI.x - DAMGA_YERI.x, dy = DAMGA_IZI.y - DAMGA_YERI.y;
    await d.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy - 60}px` }], { duration: sure(320), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => undefined);
    if (!guncel()) { d.getAnimations().forEach(a => a.cancel()); delete d.dataset.basili; return; }
    d.replaceChildren(resim('damga-basili'));
    await d.animate([{ translate: `${dx}px ${dy - 60}px` }, { translate: `${dx}px ${dy}px` }], { duration: sure(120), easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined);
    if (!guncel()) {
      d.getAnimations().forEach(a => a.cancel());
      d.replaceChildren(resim('damga'));
      delete d.dataset.basili;
      return;
    }
    ses('d-damga', 0.8); ses('e-pat', 0.6);
    sayfaKati.querySelector('.kr-damga-izi')?.remove();
    const iz = resim('damga-izi', 'vk-katman kr-damga-izi'); ortala(iz, DAMGA_IZI, DAMGA_BOYU, DAMGA_BOYU); sayfaKati.insertBefore(iz, d); pop(iz, 260);
    yildizlar.sac(havuz, DAMGA_IZI, 8, 200, 56);
    karne = damgala(karne, h); kaydet();
    d.replaceChildren(resim('damga'));
    await d.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: sure(300), easing: 'ease-out', fill: 'forwards' }).finished.catch(() => undefined);
    d.getAnimations().forEach(a => a.cancel());
    delete d.dataset.basili;
  }
  function rozetSayfasi() {
    ROZETLER.forEach((r, i) => {
      if (!kazanilan.includes(r)) return;
      const im = resim(KARNE.rozet[r], 'vk-katman kr-rozet'); im.dataset.rozet = r; ortala(im, ROZET_YUVALARI[i], ROZET_CAP, ROZET_CAP);
      im.addEventListener('pointerdown', () => { pop(im, 300); parilti(ROZET_YUVALARI[i], 240); ses('e-cin', 0.7, 1 + i * 0.05); });
      sayfaKati.append(im);
    });
  }
  for (const [s, d] of sekmeler) d.addEventListener('pointerdown', e => { if (e.button !== 0) return; pop(d, 220); ses('e-tik', 0.6, 1.2); if (s !== sayfa) sayfaGoster(s); });

  sayfaGoster(sayfa, false);
  sahne.style.opacity = '0.01';
  const ilkResimler = [...sahne.querySelectorAll<HTMLImageElement>('img')].filter(r => !r.hidden);
  void Promise.race([
    Promise.all(ilkResimler.map(r => r.decode().catch(() => undefined))),
    new Promise<void>(r => setTimeout(r, TEST_MODU ? 20 : 350)),
  ]).then(() => {
    if (!acik) return;
    sahne.style.opacity = ''; kok.dataset.durum = 'hazir';
    void sahne.animate([{ opacity: 0, transform: sahne.style.transform + ' translateY(30px)' }, { opacity: 1, transform: sahne.style.transform }], { duration: sure(300), easing: 'ease-out' });
    tanitim = window.setTimeout(() => void konus('kl-karne'), sure(300));
  });

  if (TEST_MODU) {
    const m = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    (window as unknown as Record<string, unknown>).__karne = {
      sayfa: () => sayfa, sekme: (s: Sayfa) => m(sekmeler.get(s)!), bant: (b: Bant) => { const d = sayfaKati.querySelector(`.kr-bant-sec[data-bant="${b}"]`); return d ? m(d) : null; },
      damga: () => { const d = sayfaKati.querySelector('.kr-damga'); return d ? m(d) : null; },
      cikartmalar: () => [...sayfaKati.querySelectorAll<HTMLElement>('.kr-cikartma')].map(c => c.dataset.vaka),
      rozetler: () => [...sayfaKati.querySelectorAll<HTMLElement>('.kr-rozet')].map(c => c.dataset.rozet), kayit: () => karne, kazanilan: () => [...kazanilan],
    };
  }
  return () => {
    acik = false;
    raftanDon?.();
    window.clearTimeout(tanitim);
    window.clearTimeout(oneri);
    removeEventListener('resize', boyutDinle);
    if (TEST_MODU) delete (window as unknown as Record<string, unknown>).__karne;
  };
}
