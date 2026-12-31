/**
 * Kino'nun Çiftliği (1.2 planı madde 3; yönetici 25 Kasım 2026). Veri: ../ciftlik-veri.ts · stil: ./ciftlik.css (önek ing-cf-).
 *
 * Sınıfın büyük penceresinden bahçeye çıkılır: çiftlik alanında çocuğun derste tanıştığı 12 hayvan durur.
 *   - Hayvana dokun: bugünkü zıplama kareleri, kendi sesi, Polly adını söyler.
 *   - İsteği olan hayvanın başında balon (yem, su ya da top): dokununca üç seçenekli tepsi açılır; çocuk doğru şeyi
 *     hayvana sürükler (ya da dokunur, kendi uçar). Yanlış yem komik reddedilir: hayvan başını çevirir, yem geri seker.
 *   - Sepet: bütün yemler; istediği hayvana istediğini götürür.
 *   - Ay düğmesi: gece olur; dokunulan hayvan uyur, Polly "Good night, cow!" der. Güneş düğmesi sabahı getirir.
 *   - Gölgedeki hayvan: Kino "Hadi derste tanışalım!" der, ders kartı onu öğreten derse götürür.
 * Çizimler (Astra, Paket İngilizce-Çiftlik) geldikçe kendiliğinden bağlanır: alan fonu `ciftlik/alan-ciftlik(-gece)`, hayvanın
 * ve iPad eşi `-uzun`, yeme kareleri `ciftlik/<ad>-ye-0/1`, ret karesi `ciftlik/<ad>-ret`, uyku karesi `ciftlik/<ad>-uyku`, yemler
 * `ciftlik/yem-<ad>`. Gelene dek: sahne fonu
 * `sahne/ciftlik`, kelime çizimleri ve CSS hareketi.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import {
  CIFTLIK_HAYVANLARI, KINO_CIFTLIK, RET_SESLERI, YEMLER, bekleyenIstek, bostaAdimi, ciftlikOku, ciftlikYaz, cumleSesi, gunuAc,
  hepsiBittiMi, istekBitir, istekYemi, karsilarMi, ogrenildiMi, ver, yemBul, type CiftlikHayvani, type CiftlikKaydi, type Sonuc,
} from '../ciftlik-veri';
import { kelimeBul, type Kelime } from '../icerik';
import { dersAdi } from '../icerik2';
import { gunDamgasi, oku } from '../ilerleme';
import { ipucuKur, isaret, cikartmaResmi, cizim, dugme, hareket, kareleriHazirla, kareZipla, kisi, kutla, sesVeAd, simgeDugme, yildizYagmuru, DUGME } from '../kit';
import { konus, sesAcikMi, sus, tik } from '../ses';
import { resim } from '../varlik';
import { gorunenKutu, temasGolgesi } from '../sahne-ekran';
import type { DersParametresi } from './ders';
import { kutuSesiVar } from '../adimlar/sesli-kutu-veri';
import './ciftlik.css';

// köpeğin kemiği: Astra'nın yem çizimi gelene dek Minik Doktor'un kemik çıkartması
const kemik = Object.values(import.meta.glob<string>('../../../assets/doktor/vaka/cikartma-kemik.webp', { eager: true, query: '?url', import: 'default' }))[0];

const azHareket = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const bekle = (ms: number) => new Promise<void>((r) => window.setTimeout(r, TEST_MODU ? Math.min(ms, 20) : ms));

export const yemResmi = (id: string): string | undefined => resim(`ciftlik/yem-${id}`) ?? resim(`kelime/${id}`) ?? (id === 'bone' ? kemik : undefined);
const hayvanKaresi = (id: string, ad: string): string | undefined => resim(`ciftlik/${id}-${ad}`);

export interface CiftlikGezinme { ana(): void; ders(p: DersParametresi): void }

export function ciftlikEkrani(kok: HTMLElement, git: CiftlikGezinme): () => void {
  const ilerleme = oku();
  const ogrenilen = CIFTLIK_HAYVANLARI.filter((x) => ogrenildiMi(ilerleme, x)).map((x) => x.id);
  let kayit: CiftlikKaydi = gunuAc(ciftlikOku(), gunDamgasi(Date.now()), ogrenilen);
  ciftlikYaz(kayit);
  let canli = true, gece = false, mesgul = false, retNo = 0, ayirZaman = 0;
  const uyuyan = new Set<string>();
  let sonHayvan: string | undefined;
  let sesSirasi = 0;
  let tasimayiBirak: (() => void) | undefined;

  // ---------------------------------------------------------------- üst şerit
  const sayac = h('div.ing-sayac.ing-cf-sayac', { 'aria-label': `${kayit.yildiz} yıldız` }, cizim('ui/yildiz'), h('strong', {}, String(kayit.yildiz)));
  const geceDugmesi = dugme('ing-cf-gece-dugme', 'Gece olsun', () => geceyeGec(!gece), h('span.ing-cf-ay', { html: DUGME.ay }), h('span.ing-cf-gunes', {}, cizim('kelime/sun')));
  const ust = h('header.ing-ust', {},
    simgeDugme('geri', 'Ana ekrana dön', () => git.ana(), 'ing-geri'),
    h('div.ing-ust-orta', {}, h('h1.ing-baslik', {}, 'Kino’nun Çiftliği')),
    h('div.ing-ust-sag', {}, sayac, geceDugmesi),
  );
  if (ilerleme.dersler['ciftlik-1']) {
    ust.lastElementChild!.prepend(dugme('ing-cf-sesli-kutu od-genis', 'Kim bu?', () => { tik.sec(); git.ders({ tur:'seslikutu', ilkHayvan:sonHayvan }); },
      h('span', { 'aria-hidden':'true' }, cizim('kapak/kutu-govde'), cizim('kapak/kutu-kapak')), 'Kim bu?'));
  }

  // ---------------------------------------------------------------- sahne
  // iPad gibi uzun ekranda (4:3) fonun -uzun eşi; gece fonu gece düğmesiyle
  const uzun = () => kok.clientWidth / Math.max(1, kok.clientHeight) < 1.55;
  const alanFonu = (ad: string) => (uzun() && resim(`ciftlik/${ad}-uzun`)) || resim(`ciftlik/${ad}`);
  const fonAdresi = () => (gece && alanFonu('alan-ciftlik-gece')) || alanFonu('alan-ciftlik') || resim('sahne/ciftlik');
  const fon = h('img.ing-cf-fon', { src: fonAdresi() ?? '', alt: '', draggable: 'false' });
  // fon kutusu fonun "cover" yerleşimini taşır: ahır ve ağaç fonun ufkuna (fonun %59'u) her ekranda aynı yerde oturur.
  // Astra'nın alan fonu (ahır ve çit içinde) gelince bu geçici parçalar konmaz.
  const fonKutu = h('div.ing-cf-fonkutu', {}, fon);
  if (!resim('ciftlik/alan-ciftlik')) {
    const ahir = resim('kapak/ahir-govde'), agac = resim('kelime/tree'), cit = resim('ciftlik/cit');
    // Astra'nın tek başına çiti (Paket İngilizce-Çiftlik eki) gelince ufuk boyunca, ahır ve ağaçların önünde uzanır
    if (cit) { const c = h('div.ing-cf-cit', { 'aria-hidden': 'true' }); c.style.backgroundImage = `url("${cit}")`; fonKutu.append(c); }
    // her parçanın tabanında tek temas gölgesi (parçanın kendi eninde)
    const golge = (sol: number, en: number) => h('span.ing-cf-zemin-golge', { 'aria-hidden': 'true', style: `left:${sol}%;width:${en}%` });
    if (ahir) fonKutu.append(golge(16, 15.5), h('img.ing-cf-ahir', { src: ahir, alt: '', draggable: 'false' }));
    if (agac) fonKutu.append(golge(75.5, 5), h('img.ing-cf-agac', { src: agac, alt: '', draggable: 'false' }), golge(86.6, 3.6), h('img.ing-cf-agac.ing-cf-agac-2', { src: agac, alt: '', draggable: 'false' }));
    for (const img of fonKutu.querySelectorAll<HTMLImageElement>('.ing-cf-ahir, .ing-cf-agac')) img.addEventListener('load', () => ayaklariOturt(img), { once: true });
  }
  const alan = h('div.ing-cf-alan');
  const perde = h('div.ing-cf-perde', { 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, i) => {
    const y = h('i.ing-cf-yildizcik');
    y.style.cssText = `left:${(i * 37 + 7) % 96 + 2}%;top:${(i * 23 + 5) % 34 + 3}%;--g:${(i % 5) * 0.35}s`;
    return y;
  }));
  const tepsi = h('div.ing-cf-tepsi', { role: 'group', 'aria-label': 'Yemler', hidden: true });
  const sahne = h('section.ing-cf', { 'data-gece': 'false' }, fonKutu, perde, alan, tepsi);
  kok.append(ust, sahne);

  const soyle = (...idler: string[]) => {
    if (!canli) return Promise.resolve(false);
    sesSirasi++;
    sahne.dataset.soz = idler[idler.length - 1];
    return konus(...idler);
  };

  // Kino: alanın solunda durur, Türkçe yol gösterir (konuşma balonu ve kendi sesi)
  const kinoBalon = h('p.ing-cf-soz', { 'aria-live': 'polite' });
  const dersKarti = h('div.ing-cf-ders-yeri');
  const kino = dugme('ing-cf-kino', 'Kino', () => { tik.dokun(); void hareket('kino', 'selam'); kinoSoyle(gece ? 'gece' : bekleyenVar() ? 'istek' : 'sepet'); }, kisi('kino'));
  alan.append(h('div.ing-cf-kino-yeri', {}, kino), dersKarti);
  const kinoGovde = kino.querySelector<HTMLImageElement>('img');
  if (kinoGovde) { const g = temasGolgesi(kinoGovde, (0.15 * 16) / (0.52 * 9)); g.classList.add('ing-cf-golge'); kino.prepend(g); }
  // 26 Kasım (yönetici): 3–4 yaş okumaz; Kino'nun sözü yalnız sesli gelir, ekranda yazı yok (balon sahneye eklenmez)
  let balonZaman = 0;
  const KINO_YAZI = KINO_CIFTLIK;

  function kinoSoyle(...anahtarlar: string[]) {
    kinoBalon.textContent = anahtarlar.map((a) => KINO_YAZI[a]).join(' ');
    window.clearTimeout(balonZaman);
    kinoBalon.classList.remove('ing-cf-soz-gel', 'ing-cf-soz-git'); void kinoBalon.offsetWidth; kinoBalon.classList.add('ing-cf-soz-gel');
    const metin = kinoBalon.textContent;
    return soyle(...anahtarlar.map((a) => `tr/kino-cf-${a}`)).then((tam) => {
      if (canli && !TEST_MODU) balonZaman = window.setTimeout(() => { if (kinoBalon.textContent === metin) kinoBalon.classList.add('ing-cf-soz-git'); }, tam ? 1600 : 3200);
      return tam;
    });
  }

  /**
   * Ayakları zemine oturt (26 Kasım, oturtma): çizim kutunun dibine hizalanır ve tuvalin alttaki saydam payı kadar aşağı
   * kayar; görünen ayaklar kutunun dibinde (sıranın zemininde) durur. Hayvanın kutusu (b) verilirse temas gölgesi ayakların
   * altına, istek balonu başın üstüne sabit boşlukla bağlanır.
   */
  function ayaklariOturt(img: HTMLImageElement, b?: HTMLElement) {
    void gorunenKutu(img, img.naturalWidth / Math.max(1, img.naturalHeight) || 1).then((m) => {
      if (!m || !img.isConnected) return;
      const kutuOran = b ? 1 : img.clientWidth / Math.max(1, img.clientHeight);
      const oran = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boyF = kutuOran > oran ? 1 : kutuOran / oran, enF = kutuOran > oran ? oran / kutuOran : 1;
      img.style.objectPosition = '50% 100%';
      img.style.translate = `0 ${((1 - m.alt) * boyF * 100).toFixed(2)}%`;
      if (!b) return;
      const ayak = (m.sol + m.sag) / 2, en = (m.sag - m.sol) * enF;
      const g = b.querySelector<HTMLElement>(':scope > .ing-cf-golge');
      if (g) { g.style.setProperty('--gx', `${(0.5 + (ayak - 0.5) * enF) * 100}%`); g.style.setProperty('--gw', `${en * 0.8 * 100}%`); g.style.setProperty('--gy', '100%'); g.hidden = false; }
      // başın üstü: kutunun dibinden görünen boy kadar yukarı, artı sabit boşluk
      b.style.setProperty('--bas-x', `${(0.5 + (m.tepeX - 0.5) * enF) * 100}%`);
      b.style.setProperty('--bas-y', `${((m.alt - m.ust) * boyF * 100).toFixed(2)}%`);
      // görünen yüzün yeri (kutunun oranıyla): balonlar buna binmez; görünen boyun üst %55'i, görünen enin tamamı
      const ust = 1 - (m.alt - m.ust) * boyF, sol = 0.5 + (m.sol - 0.5) * enF, sag = 0.5 + (m.sag - 0.5) * enF;
      b.dataset.yuz = [sol, ust, sag, ust + (m.alt - m.ust) * boyF * 0.55].map((v) => v.toFixed(3)).join(',');
      // başın yeri belli oldu: balonlar yeniden ayrılır (hepsi ölçülünce bir kez)
      window.clearTimeout(ayirZaman);
      ayirZaman = window.setTimeout(() => { if (canli) balonlariAyir(); }, 60);
    });
  }

  // ---------------------------------------------------------------- hayvanlar
  const kelime = (id: string) => kelimeBul(id) as Kelime;
  const hayvanEl = new Map<string, HTMLButtonElement>();
  for (const x of CIFTLIK_HAYVANLARI) {
    const w = kelime(x.id);
    const acik = ogrenilen.includes(x.id);
    const resimEl = cikartmaResmi(w, 'ing-cf-resim');
    const b = dugme('ing-cf-hayvan', acik ? `${w.en}, ${w.tr}` : 'Henüz tanışmadık', () => hayvanaDokun(x), resimEl, h('span.ing-cf-zzz', { 'aria-hidden': 'true' }, h('i', {}, 'z'), h('i', {}, 'z'), h('i', {}, 'Z')));
    b.dataset.hayvan = x.id;
    b.dataset.sira = x.yer[1] >= 94 ? 'on' : x.yer[1] >= 82 ? 'orta' : 'arka';
    // alttan bağlı: küçük ekranda en az 64 piksele büyüyen hayvan yukarı uzar, ayakları ekranın altında kesilmez
    b.style.cssText = `left:${x.yer[0]}%;--alt:${100 - x.yer[1]}%;height:${x.yer[2]}%;--nefes:${2.4 + (x.yer[0] % 7) * 0.13}s;--gecik:-${(x.yer[0] % 5) * 0.4}s;z-index:${Math.round(x.yer[1])}`;
    if (!acik) b.classList.add('golge');
    // ayaklarının altında tek temas gölgesi (çizimin tabanından ölçülür; 26 Kasım oturtma işi)
    const govde = resimEl.querySelector('img');
    if (govde) { govde.dataset.duran = govde.src; b.prepend(h('span.ing-sh-golge.ing-cf-golge', { 'aria-hidden': 'true', hidden: true })); ayaklariOturt(govde, b); }
    hayvanEl.set(x.id, b);
    alan.append(b);
  }
  kareleriHazirla(ogrenilen.map(kelime));
  for (const y of YEMLER) { const a = yemResmi(y.id); if (a) new Image().src = a; }

  // istek balonları
  function balonlariKur() {
    for (const [id, b] of hayvanEl) {
      b.querySelector('.ing-cf-istek')?.remove();
      const i = bekleyenIstek(kayit, id);
      if (!i || gece) { delete b.dataset.istek; continue; }
      b.dataset.istek = i.tur;
      const adres = yemResmi(istekYemi(i));
      b.append(h('span.ing-cf-istek', { 'aria-hidden': 'true' }, adres ? h('img', { src: adres, alt: '', draggable: 'false' }) : null));
    }
    sahne.dataset.istek = String(kayit.istekler.filter((x) => !x.bitti).length);
    requestAnimationFrame(() => requestAnimationFrame(balonlariAyir));
  }
  /**
   * Balon başka bir hayvanın yüzüne binmesin (26 Kasım, yönetici): başın üstü doluysa sağına, soluna, sonra gövdenin yanına
   * (sağ alt, sol alt) geçer.
   * Görünen yüz yaklaşık olarak hayvan kutusunun üst %60'ı.
   */
  function balonlariAyir() {
    const yuzler = [...hayvanEl.values()].map((b) => {
      const r = b.getBoundingClientRect();
      const [sl, ut, sg, al] = (b.dataset.yuz ?? '0.12,0,0.88,0.6').split(',').map(Number);
      return { b, l: r.left + r.width * sl, t: r.top + r.height * ut, r: r.left + r.width * sg, bb: r.top + r.height * al };
    });
    // Kino da yerinde durur, balon onun arkasında kalmasın
    const k = kok.querySelector('.ing-cf-kino')?.getBoundingClientRect();
    const engeller = [...yuzler, ...(k ? [{ b: null, l: k.left, t: k.top + k.height * 0.2, r: k.right, bb: k.bottom }] : [])];
    const ortusme = (el: HTMLElement, sahip: HTMLElement) => {
      const r = el.getBoundingClientRect();
      let alan = 0;
      for (const y of engeller) if (y.b !== sahip) alan += Math.max(0, Math.min(r.right, y.r) - Math.max(r.left, y.l)) * Math.max(0, Math.min(r.bottom, y.bb) - Math.max(r.top, y.t));
      return alan;
    };
    for (const b of hayvanEl.values()) {
      const balon = b.querySelector<HTMLElement>('.ing-cf-istek');
      if (!balon) continue;
      let enIyi = '', enAz = Infinity;
      for (const yan of ['', 'sag', 'sol', 'sag-alt', 'sol-alt']) {
        if (yan) balon.dataset.yan = yan; else delete balon.dataset.yan;
        const o = ortusme(balon, b);
        if (o < enAz) { enAz = o; enIyi = yan; }
        if (o === 0) break;
      }
      if (enIyi) balon.dataset.yan = enIyi; else delete balon.dataset.yan;
    }
  }

  const bekleyenVar = () => kayit.istekler.some((x) => !x.bitti);

  // ---------------------------------------------------------------- dokunma
  function hayvanaDokun(x: CiftlikHayvani) {
    if (mesgul) return;
    const sira = ++sesSirasi;
    const b = hayvanEl.get(x.id)!, w = kelime(x.id);
    if (!ogrenilen.includes(x.id)) { golgeyeDokun(x, b); return; }
    sonHayvan = kutuSesiVar(x.id) ? x.id : undefined;
    if (gece) { uyut(x.id); return; }
    const istek = bekleyenIstek(kayit, x.id);
    if (istek) {
      tik.sec();
      tepsiAc(x.id, [istekYemi(istek), ...yanlislar(x.id, istekYemi(istek))]);
      void soyle(cumleSesi(x.id, istek.tur));
      return;
    }
    tik.dokun();
    sus();
    void kareZipla(b, w);
    hop(b);
    void sesVeAd(w, (...idler) => sira === sesSirasi ? soyle(...idler) : Promise.resolve(false), `en/w-${x.id}`);
  }

  function golgeyeDokun(x: CiftlikHayvani, b: HTMLElement) {
    tik.dokun();
    b.classList.remove('ing-cf-merak'); void b.offsetWidth; b.classList.add('ing-cf-merak');
    const ilk = kelime(CIFTLIK_HAYVANLARI.find((y) => y.ders.uniteId === x.ders.uniteId)!.id);
    const kart = dugme('ing-cf-ders od-genis', `Derse git: ${dersAdi(x.ders.uniteId, x.ders.no)}`, () => { tik.sec(); git.ders({ tur: 'ders', uniteId: x.ders.uniteId, no: x.ders.no }); },
      cikartmaResmi(ilk, 'ing-cf-ders-resim'), h('span', {}, h('strong', {}, 'Derse git'), h('small', {}, `Çiftlik · ${dersAdi(x.ders.uniteId, x.ders.no)}`)), isaret('oynat'));
    kart.dataset.ders = `${x.ders.uniteId}-${x.ders.no + 1}`;
    dersKarti.replaceChildren(kart);
    void hareket('kino', 'selam');
    void kinoSoyle(ogrenilen.length ? 'golge' : 'bos');
  }

  const hop = (b: HTMLElement) => { b.classList.remove('ing-cf-hop'); void b.offsetWidth; b.classList.add('ing-cf-hop'); };

  /** doğru yemin yanına iki yanlış yem (yalnız yemlerden; su ve top karışmasın) */
  function yanlislar(hayvan: string, dogru: string): string[] {
    const l = YEMLER.filter((y) => y.tur === 'yem' && y.id !== dogru && ver(hayvan, y.id) === 'ret').map((y) => y.id);
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, 2);
  }

  // ---------------------------------------------------------------- tepsi ve sürükleme
  let tepsiHedefi: string | undefined;
  function tepsiAc(hedef: string | undefined, yemler: string[]) {
    tasimayiBirak?.();
    tepsiHedefi = hedef;
    const sira = hedef ? [...yemler].sort(() => Math.random() - 0.5) : yemler;
    tepsi.replaceChildren(
      ...sira.map((id) => {
        const y = yemBul(id)!;
        const adres = yemResmi(id);
        const d = h('button.ing-cf-yem', { type: 'button', 'aria-label': `${y.en}, ${y.tr}`, 'data-yem': id },
          adres ? h('img', { src: adres, alt: '', draggable: 'false' }) : h('span.ing-yer-tutucu', {}, y.tr), h('small', { lang: 'en-US' }, y.en)) as HTMLButtonElement;
        surukle(d, id);
        return d;
      }),
      simgeDugme('kapat', 'Kapat', () => tepsiKapat(), 'ing-cf-tepsi-kapat'),
    );
    tepsi.hidden = false;
    tepsi.dataset.hedef = hedef ?? '';
    sahne.classList.toggle('ing-cf-hedefli', !!hedef);
    for (const [id, b] of hayvanEl) b.classList.toggle('ing-cf-secili', id === hedef);
    eliKur();
  }
  function tepsiKapat() {
    tasimayiBirak?.();
    tepsi.hidden = true; tepsi.replaceChildren(); tepsiHedefi = undefined;
    sahne.classList.remove('ing-cf-hedefli');
    for (const b of hayvanEl.values()) b.classList.remove('ing-cf-secili');
  }

  /**
   * Bekleyen çocuğa el (14 Aralık): tepsi bir hayvan için açıksa onun istediği yemi, değilse istek balonu olan hayvanı
   * gösterir; hiç hayvanı yoksa ders kartını. Gece ve istekler bitince el yok (serbest oyun).
   */
  function eliKur() {
    ipucuKur(() => {
      if (!canli || mesgul || gece) return null;
      const aciksa = tepsiHedefi && bekleyenIstek(kayit, tepsiHedefi);
      if (aciksa) return tepsi.querySelector(`[data-yem="${istekYemi(aciksa)}"]`);
      for (const [id, b] of hayvanEl) if (ogrenilen.includes(id) && bekleyenIstek(kayit, id)) return b;
      return dersKarti.firstElementChild;
    }, 5000);
  }

  /** ekran noktasının altındaki uyanık, tanışılmış hayvan (parmak payıyla) */
  function hayvanBul(px: number, py: number): HTMLButtonElement | null {
    let en: HTMLButtonElement | null = null, enUzak = Infinity;
    for (const [id, b] of hayvanEl) {
      if (!ogrenilen.includes(id) || uyuyan.has(id)) continue;
      const r = b.getBoundingClientRect(), pay = r.width * 0.12;
      if (px < r.left - pay || px > r.right + pay || py < r.top - pay || py > r.bottom + pay) continue;
      const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
      if (d < enUzak) { enUzak = d; en = b; }
    }
    return en;
  }

  function surukle(el: HTMLElement, yemId: string) {
    const yemiSec = () => {
      if (mesgul || !canli) return;
      if (tepsiHedefi) { void besle(tepsiHedefi, yemId, el); return; }
      tik.dokun();
      el.classList.remove('ing-cf-hop'); void el.offsetWidth; el.classList.add('ing-cf-hop');
      void soyle(yemBul(yemId)!.ses);
    };
    el.addEventListener('click', e => { if (e.detail === 0) yemiSec(); });
    el.addEventListener('pointerdown', (e) => {
      if (mesgul || !e.isPrimary || e.button !== 0 || tasimayiBirak) return;
      e.preventDefault();
      const bx = e.clientX, by = e.clientY;
      let tasiyor = false, ustteki: HTMLElement | null = null, hayalet: HTMLElement | null = null;
      try { el.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ }
      const kaydir = (m: PointerEvent) => {
        if (m.pointerId !== e.pointerId) return;
        if (!tasiyor && Math.hypot(m.clientX - bx, m.clientY - by) < 10) return;
        if (!tasiyor) {
          tasiyor = true;
          const img = el.querySelector('img'), r = (img ?? el).getBoundingClientRect();
          hayalet = h('div.ing-cf-hayalet', { 'aria-hidden': 'true' }, img ? h('img', { src: img.src, alt: '' }) : null);
          hayalet.style.width = `${r.width * 1.15}px`; hayalet.style.height = `${r.height * 1.15}px`;
          sahne.append(hayalet);
          el.classList.add('ing-cf-tasiniyor');
          tik.dokun();
        }
        hayalet!.style.translate = `${m.clientX}px ${m.clientY}px`;
        const alt = hayvanBul(m.clientX, m.clientY);
        if (alt !== ustteki) { ustteki?.classList.remove('ing-cf-hedefte'); alt?.classList.add('ing-cf-hedefte'); ustteki = alt; }
      };
      const temizle = () => {
        el.removeEventListener('pointermove', kaydir);
        el.removeEventListener('pointerup', birak);
        el.removeEventListener('pointercancel', iptal);
        el.removeEventListener('lostpointercapture', iptal);
        el.classList.remove('ing-cf-tasiniyor');
        ustteki?.classList.remove('ing-cf-hedefte');
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        tasimayiBirak = undefined;
      };
      const vazgec = () => { temizle(); hayalet?.remove(); };
      const iptal = (u: PointerEvent) => { if (u.pointerId === e.pointerId) vazgec(); };
      const birak = (u: PointerEvent) => {
        if (u.pointerId !== e.pointerId) return;
        temizle();
        if (!tasiyor) {
          // dokunma: tepsi bir hayvan için açıldıysa yem kendisi uçar; sepette adı söylenir
          yemiSec();
          return;
        }
        const alt = hayvanBul(u.clientX, u.clientY);
        const hy = hayalet!;
        if (alt) void besle(alt.dataset.hayvan!, yemId, hy).then(() => hy.remove());
        else geriUc(hy, el).then(() => hy.remove());
      };
      el.addEventListener('pointermove', kaydir);
      el.addEventListener('pointerup', birak);
      el.addEventListener('pointercancel', iptal);
      el.addEventListener('lostpointercapture', iptal);
      tasimayiBirak = vazgec;
    });
  }

  // ---------------------------------------------------------------- uçuşlar
  const merkez = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  /** hayvanın ağız yeri: çizimin üst üçte biri */
  const agiz = (b: HTMLElement) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.36 }; };

  function uc(kaynak: HTMLElement, hedef: { x: number; y: number }, son: { olcek: number; saydam?: boolean }, sure = 520): Promise<void> {
    const img = kaynak.querySelector('img');
    if (!img || azHareket() || TEST_MODU) return Promise.resolve();
    const a = img.getBoundingClientRect(), m = merkez(a);
    const ucan = h('div.ing-cf-hayalet.ing-cf-ucan', { 'aria-hidden': 'true' }, h('img', { src: img.src, alt: '' }));
    ucan.style.width = `${a.width}px`; ucan.style.height = `${a.height}px`; ucan.style.translate = `${m.x}px ${m.y}px`;
    sahne.append(ucan);
    if (kaynak.classList.contains('ing-cf-hayalet')) kaynak.style.visibility = 'hidden';
    const dx = hedef.x - m.x, dy = hedef.y - m.y;
    return new Promise((coz) => {
      const ucus = ucan.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.5}px),calc(-50% + ${dy * 0.5 - 60}px)) scale(${(1 + son.olcek) / 2 + 0.1})`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${son.olcek})`, opacity: son.saydam ? 0 : 1 },
      ], { duration: sure, easing: 'cubic-bezier(.4,0,.3,1)' });
      ucus.oncancel = ucus.onfinish = () => { ucan.remove(); coz(); };
    });
  }
  function geriUc(kaynak: HTMLElement, yuva: HTMLElement): Promise<void> {
    const r = (yuva.querySelector('img') ?? yuva).getBoundingClientRect();
    return uc(kaynak, merkez(r), { olcek: 0.9 }, 380);
  }

  // ---------------------------------------------------------------- besleme
  async function besle(hayvan: string, yemId: string, kaynak: HTMLElement | null): Promise<void> {
    const b = hayvanEl.get(hayvan);
    if (!b || mesgul || !ogrenilen.includes(hayvan) || uyuyan.has(hayvan)) return;
    mesgul = true;
    sahne.dataset.mesgul = 'true';
    const sonuc: Sonuc = ver(hayvan, yemId);
    const w = kelime(hayvan);
    const yuva = kaynak && !kaynak.classList.contains('ing-cf-hayalet') ? kaynak : tepsi.querySelector<HTMLElement>(`[data-yem="${yemId}"]`);
    try {
      if (sonuc === 'ret') {
        // yanlış yem: yem hayvanın burnuna kadar gider, hayvan başını çevirir ("ııı!"), yem tepsiye geri seker
        if (kaynak) await uc(kaynak, agiz(b), { olcek: 0.7 }, 420);
        if (!canli) return;
        b.dataset.son = 'ret';
        b.classList.remove('ing-cf-ret'); void b.offsetWidth; b.classList.add('ing-cf-ret');
        const ret = hayvanKaresi(hayvan, 'ret'), img = b.querySelector<HTMLImageElement>('.ing-cf-resim img');
        const duran = img?.dataset.duran ?? img?.src;
        if (ret && img) img.src = ret;
        tik.firt();
        if (kaynak && yuva) { const kopya = h('div.ing-cf-hayalet', {}, h('img', { src: kaynak.querySelector('img')?.src ?? '', alt: '' })); const a = agiz(b); kopya.style.cssText = `width:${(kaynak.querySelector('img') ?? kaynak).getBoundingClientRect().width * 0.7}px;height:${(kaynak.querySelector('img') ?? kaynak).getBoundingClientRect().height * 0.7}px;translate:${a.x}px ${a.y}px`; sahne.append(kopya); void geriUc(kopya, yuva).then(() => kopya.remove()); }
        if (yuva) { yuva.classList.remove('ing-cf-sek'); void yuva.offsetWidth; yuva.classList.add('ing-cf-sek'); }
        await sesVeAd(w, soyle, RET_SESLERI[retNo++ % RET_SESLERI.length]);
        if (ret && img && duran) img.src = duran;
        return;
      }
      // doğru: yem ağza uçar ve kaybolur, hayvan yer (kareleri varsa onlarla, yoksa çiğneme hareketi)
      if (kaynak) await uc(kaynak, agiz(b), { olcek: 0.25, saydam: true }, 520);
      if (!canli) return;
      b.dataset.son = sonuc;
      tik.yapis();
      b.classList.remove('ing-cf-yiyor', 'ing-cf-iciyor', 'ing-cf-oynuyor'); void b.offsetWidth;
      b.classList.add(sonuc === 'yedi' ? 'ing-cf-yiyor' : sonuc === 'icti' ? 'ing-cf-iciyor' : 'ing-cf-oynuyor');
      if (sonuc === 'oynadi') { void kareZipla(b, w); top(b); }
      else void yemeKareleri(b, hayvan);
      const istek = bekleyenIstek(kayit, hayvan);
      const karsiladi = !!istek && karsilarMi(istek, yemId);
      if (karsiladi) {
        const s = istekBitir(kayit, hayvan);
        kayit = s.kayit; ciftlikYaz(kayit);
        b.querySelector('.ing-cf-istek')?.classList.add('ing-cf-istek-bitti');
        kutla(b);
        tepsiKapat();
      }
      await soyle(cumleSesi(hayvan, sonuc));
      if (karsiladi && canli) {
        await yildizUcur(b);
        if (!canli) return;
        balonlariKur();
        if (hepsiBittiMi(kayit)) {
          yildizYagmuru();
          void hareket('kino', 'sevin');
          await soyle('en/cf-hepsi');
          await kinoSoyle('bitti', 'yarin');
        } else await soyle('en/cf-yildiz');
      }
    } finally {
      mesgul = false;
      delete sahne.dataset.mesgul;
      if (canli) eliKur();
    }
  }

  async function yemeKareleri(b: HTMLElement, hayvan: string) {
    const img = b.querySelector<HTMLImageElement>('.ing-cf-resim img');
    const k0 = hayvanKaresi(hayvan, 'ye-0'), k1 = hayvanKaresi(hayvan, 'ye-1');
    if (!img || !k0 || !k1 || azHareket()) return;
    const duran = img.dataset.duran ?? img.src;
    for (let i = 0; i < 6; i++) { if (!img.isConnected) return; img.src = i % 2 ? k1 : k0; await bekle(160); }
    img.src = duran;
  }

  /** topla oynar: top hayvanın önünde iki kez seker */
  function top(b: HTMLElement) {
    const adres = yemResmi('ball');
    if (!adres || azHareket()) return;
    const t = h('img.ing-cf-top', { src: adres, alt: '', draggable: 'false' });
    b.append(t);
    window.setTimeout(() => t.remove(), TEST_MODU ? 50 : 1500);
  }

  async function yildizUcur(b: HTMLElement) {
    const adres = resim('ui/yildiz');
    const hedef = sayac.querySelector('img') ?? sayac;
    if (adres && !azHareket() && !TEST_MODU) {
      const y = h('div.ing-cf-hayalet.ing-cf-ucan', {}, h('img', { src: adres, alt: '' }));
      const a = agiz(b), r = hedef.getBoundingClientRect();
      y.style.cssText = `width:${r.width * 2}px;height:${r.height * 2}px;translate:${a.x}px ${a.y - r.height * 2}px`;
      sahne.append(y);
      await uc(y, merkez(r), { olcek: 0.5 }, 700);
      y.remove();
    }
    if (!canli) return;
    sayac.querySelector('strong')!.textContent = String(kayit.yildiz);
    sayac.setAttribute('aria-label', `${kayit.yildiz} yıldız`);
    sayac.classList.remove('ing-cf-hop'); void sayac.offsetWidth; sayac.classList.add('ing-cf-hop');
    tik.dogru();
  }

  // ---------------------------------------------------------------- gece
  function geceyeGec(ac: boolean) {
    if (mesgul) return;
    tik.sec();
    gece = ac;
    uyuyan.clear();
    tepsiKapat();
    dersKarti.replaceChildren();
    sahne.dataset.gece = String(gece);
    fon.src = fonAdresi() ?? '';
    geceDugmesi.setAttribute('aria-label', gece ? 'Sabah olsun' : 'Gece olsun');
    for (const b of hayvanEl.values()) {
      b.classList.remove('ing-cf-uyudu');
      const img = b.querySelector<HTMLImageElement>('.ing-cf-resim img');
      if (img?.dataset.duran) img.src = img.dataset.duran;
    }
    balonlariKur();
    if (gece) void kinoSoyle('gece');
    else void soyle('en/cf-sabah');
    eliKur();
  }
  function uyut(id: string) {
    const b = hayvanEl.get(id)!;
    if (uyuyan.has(id)) { b.classList.remove('ing-cf-horla'); void b.offsetWidth; b.classList.add('ing-cf-horla'); return; }
    tik.dokun();
    uyuyan.add(id);
    b.classList.add('ing-cf-uyudu');
    // uyku karesi (Astra) varsa hayvan gözünü kapatıp kıvrılır; sabah duruşa döner
    const uyku = hayvanKaresi(id, 'uyku'), img = b.querySelector<HTMLImageElement>('.ing-cf-resim img');
    if (uyku && img) img.src = uyku;
    sahne.dataset.uyuyan = String(uyuyan.size);
    void soyle(cumleSesi(id, 'gece')).then((tam) => {
      if (tam && ogrenilen.every((x) => uyuyan.has(x))) void soyle('en/cf-gece').then((t) => { if (t) void kinoSoyle('uyudu'); });
    });
  }

  // ---------------------------------------------------------------- sepet
  const sepetResmi = h('span.ing-cf-sepet-resim', {}, ...['carrot', 'apple', 'fish'].map((id) => { const a = yemResmi(id); return a ? h('img', { src: a, alt: '', draggable: 'false' }) : null; }));
  const sepet = dugme('ing-cf-sepet', 'Yem sepeti', () => {
    if (gece || mesgul) return;
    tik.sec();
    if (!tepsi.hidden && !tepsiHedefi) { tepsiKapat(); return; }
    tepsiAc(undefined, YEMLER.map((y) => y.id));
    void kinoSoyle('sepet');
  }, sepetResmi, h('small', {}, 'Yemler'));
  sahne.append(sepet);
  if (!ogrenilen.length) sepet.hidden = true;

  // ---------------------------------------------------------------- boşta canlılık
  // her hayvan sürekli nefes alır (CSS); üstüne 0,45–0,9 sn arayla biri kıpırdar: ekranda 1 sn'den uzun durgunluk olmaz
  let bostaNo = 0, onceki: string | undefined, bostaZaman = 0;
  const bostaDongu = () => {
    if (!canli) return;
    const a = bostaAdimi(CIFTLIK_HAYVANLARI.map((x) => x.id), onceki);
    if (!a) return;
    onceki = a.hayvan;
    const b = hayvanEl.get(a.hayvan);
    if (b && !mesgul) {
      const sinif = uyuyan.has(a.hayvan) ? 'ing-cf-b-horla' : !ogrenilen.includes(a.hayvan) ? 'ing-cf-b-kipir' : `ing-cf-b-${a.hareket}`;
      b.classList.remove('ing-cf-b-kipir', 'ing-cf-b-hopla', 'ing-cf-b-salla', 'ing-cf-b-don', 'ing-cf-b-horla'); void b.offsetWidth;
      b.classList.add(sinif);
      sahne.dataset.bosta = String(++bostaNo);
    }
    bostaZaman = window.setTimeout(bostaDongu, a.bekle);
  };
  bostaZaman = window.setTimeout(bostaDongu, 600);

  // ---------------------------------------------------------------- açılış
  balonlariKur();
  if (!ogrenilen.length) {
    // hiç hayvan yok: bütün çiftlik gölge, Kino derse çağırır (ders kartı hemen görünür)
    golgeyeDokun(CIFTLIK_HAYVANLARI[0], hayvanEl.get(CIFTLIK_HAYVANLARI[0].id)!);
  } else if (sesAcikMi()) {
    const ilk = !kayit.tanisildi;
    window.setTimeout(() => {
      if (!canli || mesgul || sesSirasi > 0) return;
      void hareket('kino', 'selam');
      void kinoSoyle(...(ilk ? ['hos'] : []), ...(bekleyenVar() ? ['istek'] : ['sepet']));
    }, 400);
  } else {
    kinoBalon.textContent = KINO_YAZI[bekleyenVar() ? 'istek' : kayit.tanisildi ? 'sepet' : 'hos'];
  }
  if (ogrenilen.length && !kayit.tanisildi) { kayit = { ...kayit, tanisildi: true }; ciftlikYaz(kayit); }

  eliKur();

  if (TEST_MODU) {
    (window as unknown as { __ciftlik: unknown }).__ciftlik = {
      kayit: () => kayit,
      ogrenilen,
      besle: (hayvan: string, yem: string) => besle(hayvan, yem, null),
    };
  }

  return () => { canli = false; ipucuKur(undefined); tasimayiBirak?.(); window.clearTimeout(bostaZaman); window.clearTimeout(balonZaman); window.clearTimeout(ayirZaman); };
}

