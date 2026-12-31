// Lokum'un Hece Köprüsü (Hece Oyunu'nun üçüncü durağı; yönetici, 20 Kasım; Astra Harf-H9).
// Çocuk karşı kıyıya konacak resmi seçer, hece taşlarını istediği sırayla suya dizer. Lokum köprüden geçerken Ceren sözcüğü
// çocuğun dizdiği gibi tek nefeste okur ("vizce!"). Sıra doğruysa Lokum resme ulaşır. Yanlışsa son taş batar, Lokum cup diye
// suya düşer, kıyının dibinden başını uzatır ve karaya zıplar; yerinde olmayan taşlar kıyıya döner. Doğrusu söylenmez: çocuk
// taşların yerini değiştirip bulur, iki düşüşten sonra sıradaki doğru taş parlar. Ceza yok (23 Aralık 2026).
// Bir oturumda 3 sözcük (hece-koprusu-secim.ts). Yerler fon ölçüsünde (1672 × 941), brief'le birebir.
import sicramaResmi from '../../assets/alfabe/resimde-bul-3/01/sicrama.webp';
import { IKON } from './ikon';
import { An, azHareket, canlanmaCizimi, isikSac, kabaGore } from './canlanma';
import { bilinenHarfler } from './cumle-okuma-kurallari';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { kopruAdaylari, kopruOturumu, OTURUM_SOZCUK, secenekler, tersSesi, type KopruYasi } from './hece-koprusu-secim';
import { sahneEfekti } from './canli-sahne';
import { oyunSesi } from './oyun-sesi';
import { adSesi, parcaSesi } from './pano-sozcukleri';
import { type HavuzSozcugu } from './sozcuk-havuzu';
import { resimliSozcukler } from './sozcuk-kaynagi';
import { yanPanolariKur, yanTepsi } from './yan-pano';
import { bitisKutla } from './cila';
import { bosBekleyici } from './bos-bekle';
import { surukleBirak } from './surukle-birak';
import './hece-koprusu.css';

type Oku = (id: string, sonra?: () => void) => void;
const FON = { w: 1672, h: 941 };
const YUVA_Y = 630;
const YUVALAR: Record<number, number[]> = { 2: [767, 1003], 3: [650, 885, 1120] };
/** Lokum'un yerleri: köprü başı, resim seçilirken kartların solu, suya düşünce başını uzattığı yer (su çizgisi). */
const LOKUM_BAS = { x: 420, y: 700 }, LOKUM_SECIM = { x: 225, y: 700 }, LOKUM_SUDA = { x: 610, y: 800 }, SEHPA = { x: 1475, y: 700 }, LOKUM_VARIS = { x: 1352, y: 800 };
// Kıyıdaki hece taşları: sol kıyıda iki satır, iki sütun.
const TEPSI = [{ x: 105, y: 775 }, { x: 280, y: 775 }, { x: 105, y: 884 }];
const KAYIT = 'minkino-hece-kopru-v1';
const CIZIMLER = ['dere', 'tas', 'tas-bos', 'tas-su', 'halka-0', 'halka-1', 'halka-2', 'sehpa', 'lokum-0', 'lokum-1', 'lokum-2', 'lokum-3', 'lokum-dusus', 'lokum-islak', 'lokum-silkin-0', 'lokum-silkin-1'];
const cizim = (ad: string) => canlanmaCizimi('hece-koprusu/' + ad)!;

/** Bu yaşta ve bu harflerle oynanabilir sözcük sayısı (durak en az 3 sözcükle açılır). */
export function kopruSozcukSayisi(biten: string[], yas: KopruYasi) {
  return kopruAdaylari(resimliSozcukler(yas), bilinenHarfler(biten), yas).length;
}
export const kopruKarti = () => cizim('kart');

type Kayit = { tur: number; gorulen: Record<string, number> };
function kayitOku(): Kayit {
  try {
    const k = JSON.parse(dersKaydiniOku(KAYIT) || 'null');
    if (k && Number.isInteger(k.tur) && k.gorulen && typeof k.gorulen === 'object') return k;
  } catch { /* bozuk kayıt: baştan */ }
  return { tur: 0, gorulen: {} };
}

const yuzde = (x: number, y: number) => ({ left: (x / FON.w * 100) + '%', top: (y / FON.h * 100) + '%' });
const heceSesi = (s: HavuzSozcugu, i: number) => s.heceSesleri[i] ?? parcaSesi(s.heceler[i]);

export function heceKoprusuKur(alan: HTMLElement, oku: Oku, biten: string[], yas: KopruYasi): () => void {
  const an = new An();
  let kapali = false;
  const kayit = kayitOku();
  const kaynak = resimliSozcukler(yas);
  const adaylar = kopruAdaylari(kaynak, bilinenHarfler(biten), yas);
  // Her turda iki resimden biri seçilsin diye bir sözcük fazla gelir.
  const oturum = kopruOturumu(adaylar, kayit.gorulen, OTURUM_SOZCUK + 1);
  const toplam = Math.min(OTURUM_SOZCUK, oturum.length);
  let kalan = [...oturum];
  // Sahne, resimleri çözülmeden görünmez (en çok 2 sn): parça parça belirmesin.
  const cozul = (src: string) => { const r = new Image(); r.src = src; return r.decode().catch(() => {}); };
  const resimlerHazir = Promise.race([Promise.all([...CIZIMLER.map(cizim), sicramaResmi, ...oturum.map(s => s.gorsel)].map(cozul)), new Promise(r => setTimeout(r, 2000))]);
  kayit.tur++;

  const kok = document.createElement('section');
  kok.className = 'hk-kopru';
  kok.setAttribute('aria-label', 'Lokum’un Hece Köprüsü');
  kok.innerHTML = '<div class="hk-sahne"><img class="hk-fon" src="' + cizim('dere') + '" alt="" draggable="false">' +
    '<div class="hk-sehpa" style="left:' + yuzde(SEHPA.x, SEHPA.y).left + ';top:' + yuzde(SEHPA.x, SEHPA.y).top + '"><img src="' + cizim('sehpa') + '" alt="" draggable="false">' +
    '<img class="hk-resim" alt="" draggable="false"></div>' +
    '<img class="hk-lokum" src="' + cizim('lokum-0') + '" alt="Lokum" draggable="false">' +
    '<button type="button" class="hk-dinle at-ses" aria-label="Sözcüğü yeniden dinle">' + IKON.hoparlor + '</button>' +
    '<p class="hk-durum" role="status"></p></div>';
  alan.replaceChildren(kok);
  const sahne = kok.querySelector<HTMLElement>('.hk-sahne')!, lokum = kok.querySelector<HTMLImageElement>('.hk-lokum')!;
  const resim = kok.querySelector<HTMLImageElement>('.hk-resim')!, durum = kok.querySelector<HTMLElement>('.hk-durum')!;
  const dinle = kok.querySelector<HTMLButtonElement>('.hk-dinle')!;
  // Telefonda sahnenin iki yanı: solda kıyı tepsisi (taşlar 64 px'ten iri), sağda Ceren ve büyük dinle düğmesi.
  yanPanolariKur(kok, dinle, { tepsi: true });
  // Kıyıdaki taşlar: tepsi görünüyorsa orada alt alta, görünmüyorsa (iPad, dikey) fonun kıyısında 2 × 2.
  const taslariYerlestir = () => {
    const tepsi = yanTepsi(kok);
    const kiyida = [...kok.querySelectorAll<HTMLButtonElement>('.hk-tas:not(.hk-suda)')];
    kiyida.forEach((b) => {
      const i = Number(b.dataset.sira);
      // Tepsi telefonda solda dikey (taşlar alt alta), iPad'de sahnenin altında yatay (taşlar yan yana).
      if (tepsi) { b.classList.add('hk-tepside');
        const yatay = tepsi.clientWidth > tepsi.clientHeight, adet = Number(kok.dataset.tas) || 4;
        Object.assign(b.style, yatay ? { left: ((i + .5) / adet * 100) + '%', top: '50%' } : { left: '50%', top: ((i + .5) / Math.max(4, adet) * 100) + '%' }); if (b.parentElement !== tepsi) tepsi.append(b); }
      else { b.classList.remove('hk-tepside'); Object.assign(b.style, yuzde(TEPSI[i].x, TEPSI[i].y)); if (b.parentElement !== sahne) sahne.append(b); }
    });
  };
  new ResizeObserver(() => { if (!kapali) taslariYerlestir(); }).observe(kok);
  const lokumYeri = (x: number, y: number) => Object.assign(lokum.style, yuzde(x, y));
  let pozSirasi = 0;
  const kare = (n: number | 'dusus' | 'islak' | 'silkin-0' | 'silkin-1') => {
    pozSirasi++;
    lokum.src = cizim('lokum-' + n);
    // Silkinirken kulaklar ve damlalar yana taşar: o iki çizimin tuvali 1,5 kat geniştir.
    lokum.classList.toggle('hk-silkin', typeof n === 'string' && n.startsWith('silkin'));
    // Gölge ayağın altındadır: Lokum havadayken çizilmez.
    lokum.classList.toggle('hk-havada', n === 'dusus' || n === 2);
  };
  /** Sudan çıkan Lokum sağa sola silkinir; çocuk bu arada taş dizmeye başlayabilir, Lokum yola çıkarsa silkinme biter. */
  const silkin = (kez = 8) => {
    kare(kez % 2 ? 'silkin-1' : 'silkin-0');
    if (kez === 8 || kez === 4) sahneEfekti('su', .35);
    const sira = pozSirasi;
    an.sonra(95, () => { if (sira !== pozSirasi || kapali) return; if (kez > 1) silkin(kez - 1); else kare(0); });
  };
  const sesler = (ids: string[], sonra?: () => void) => {
    const [ilk, ...kalan] = ids;
    if (kapali) return;
    if (!ilk) { sonra?.(); return; }
    oku(ilk, () => sesler(kalan, sonra));
  };

  /** Oyunu ilerleten söz: söz bitince ya da kesilirse en geç `enCok` ms sonra, bir kez `sonra`. */
  const soyle = (ids: string[], enCok: number, sonra: () => void) => {
    let oldu = false;
    const bir = () => { if (!oldu && !kapali) { oldu = true; sonra(); } };
    sesler(ids, bir);
    an.sonra(enCok, bir);
  };
  // Lokum geçerken ya da suya düşerken "dinle" sözü kesmesin.
  const dinlenir = () => sahne.dataset.evre === 'sec' || sahne.dataset.evre === 'diz';
  // 5 sn sessizlikte önce kıyıdaki taşlar sırayla hoplar ve sözcük yeniden duyulur; çocuk yine beklerse el doğru taşı götürür.
  let sessizlik = 0;
  const bos = bosBekleyici(() => {
    if (sahne.dataset.evre === 'sec') sesler([...kok.querySelectorAll<HTMLElement>('.hk-aday')].map(b => adSesi(b.dataset.id!)));
    else if (simdiki) sesler([adSesi(simdiki.id)]);
    bos.kur();
  }, undefined, () => {
    const evre = sahne.dataset.evre;
    if (evre === 'diz') {
      if (sessizlik++) return ipucu();
      taslar.filter(b => !yerler.includes(b)).forEach((b, i) => an.sonra(i * 260, () => hopla(b)));
      return;
    }
    const el = kok.querySelector<HTMLElement>(evre === 'bitti' ? '.hk-yeniden' : '.hk-aday');
    if (!el) return;
    hopla(el);
    return { nereden: el };
  });
  let simdiki: HavuzSozcugu | undefined;
  let yuvalar: HTMLImageElement[] = [], taslar: HTMLButtonElement[] = [];
  /** Yuvalardaki taşlar, soldan sağa (boş yuva: null). */
  let yerler: (HTMLButtonElement | null)[] = [];
  let kurulan = 0, dusus = 0;
  const heceninSesi = (h: string) => {
    const s = [simdiki, ...oturum].find(x => x?.heceler.includes(h));
    return s ? heceSesi(s, s.heceler.indexOf(h)) : parcaSesi(h);
  };
  /** Sıradaki doğru taş ve yeri; önü yanlış taşla doluysa önce o taş gösterilir. */
  const ipucu = () => {
    const s = simdiki;
    if (!s) return;
    const i = s.heceler.findIndex((h, n) => yerler[n]?.dataset.hece !== h);
    const el = yerler[i] ?? taslar.find(b => !yerler.includes(b) && b.dataset.hece === s.heceler[i]);
    if (!el) return;
    hopla(el);
    return { nereden: el, nereye: yerler[i] ? null : yuvalar[i] };
  };
  const hopla = (el: HTMLElement) => { if (!azHareket()) an.hareket(el, [{ translate: '0 0' }, { translate: '0 -16px', offset: .3 }, { translate: '0 0', offset: .5 }, { translate: '0 -9px', offset: .72 }, { translate: '0 0' }], { duration: 950, easing: 'ease-out' }); };
  const evreyeGec = (e: string) => {
    sahne.dataset.evre = e;
    yuvalar.forEach((y, i) => { y.classList.toggle('hk-siradaki', e === 'diz' && i === yerler.indexOf(null)); y.classList.toggle('hk-dolu', !!yerler[i]); y.src = cizim(yerler[i] ? 'tas-su' : 'tas-bos'); });
    // İki düşüşten sonra yalnız sıradaki doğru taş parlar; ondan önce hepsi sırayla, çocuk kendi denesin.
    const bosYer = yerler.indexOf(null), yardim = e === 'diz' && dusus > 1 && yerler.every((b, i) => !b || b.dataset.hece === simdiki?.heceler[i]);
    const dogruTas = yardim ? taslar.find(b => !yerler.includes(b) && b.dataset.hece === simdiki!.heceler[bosYer]) : undefined;
    taslar.forEach(b => {
      const kiyida = !yerler.includes(b);
      b.classList.toggle('hk-kenarda', e !== 'diz' && kiyida);
      b.classList.toggle('hk-cagir', e === 'diz' && kiyida && !dogruTas);
      b.classList.toggle('hk-dogru', b === dogruTas);
    });
  };
  /** Lokum kendi zıplama kareleriyle bir yerden ötekine atlar. */
  const atla = (nereden: { x: number; y: number }, nereye: { x: number; y: number }, boy: number, sonra: () => void, islak = false) => {
    if (azHareket()) { lokumYeri(nereye.x, nereye.y); sonra(); return; }
    kare(2);
    const a = an.hareket(lokum, [yuzde(nereden.x, nereden.y), { ...yuzde((nereden.x + nereye.x) / 2, Math.min(nereden.y, nereye.y) - boy), offset: .5 }, yuzde(nereye.x, nereye.y)],
      { duration: 460, easing: 'ease-in-out', fill: 'forwards' });
    a.finished.then(() => {
      // Yer stile yazılınca hareket bırakılır; kalırsa yeni sözcükte Lokum karşı kıyıda görünüyordu.
      lokumYeri(nereye.x, nereye.y); a.cancel(); kare(3);
      an.sonra(110, () => { kare(islak ? 'islak' : 0); if (islak) an.sonra(260, silkin); });
      sonra();
    }, () => {});
  };

  /** Çocuk karşı kıyının resmini seçer; seçtiği sözcüğün hecesi kadar taşlı köprü kurulur. */
  function secimKur() {
    if (kapali) return;
    if (kurulan >= toplam) { bitis(); return; }
    const ikisi = secenekler(kalan);
    if (ikisi.length < 2) { sozcukKur(ikisi[0]); return; }
    simdiki = undefined; yerler = []; taslar.forEach(b => b.remove()); yuvalar.forEach(y => y.remove()); taslar = []; yuvalar = [];
    evreyeGec('sec');
    lokumYeri(LOKUM_SECIM.x, LOKUM_SECIM.y); kare(0);
    resim.classList.add('hk-yok'); durum.textContent = '';
    const kap = document.createElement('div');
    kap.className = 'hk-secim'; kap.setAttribute('role', 'group'); kap.setAttribute('aria-label', 'Lokum hangi resme gitsin?');
    for (const s of ikisi) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hk-aday'; b.dataset.id = s.id;
      b.setAttribute('aria-label', s.ad);
      b.innerHTML = '<img src="' + s.gorsel + '" alt="" draggable="false"><span>' + ('<img src="' + cizim('tas') + '" alt="" draggable="false">').repeat(s.heceler.length) + '</span>';
      b.onclick = () => {
        if (kapali || sahne.dataset.evre !== 'sec') return;
        sahne.dataset.evre = 'secildi';
        bos.sifirla(); oyunSesi('parilti');
        const r = b.querySelector('img')!.getBoundingClientRect();
        kap.remove();
        sozcukKur(s, r);
      };
      kap.append(b);
    }
    sahne.append(kap);
    dinle.onclick = () => { if (dinlenir()) sesler(ikisi.map(s => adSesi(s.id))); };
    bos.sifirla(); bos.kur();
    sesler([...(kurulan === 0 ? ['kopru-giris'] : []), ...ikisi.map(s => adSesi(s.id))]);
  }

  function sozcukKur(s: HavuzSozcugu, nereden?: DOMRect) {
    if (kapali) return;
    kayit.gorulen[s.id] = kayit.tur;
    try { dersKaydiniYaz(KAYIT, JSON.stringify(kayit)); } catch { /* kayıt yazılamasa da oyun sürer */ }
    kalan = kalan.filter(x => x !== s); kurulan++;
    simdiki = s; dusus = 0; sessizlik = 0;
    sahne.dataset.sozcuk = s.id; sahne.dataset.heceler = s.heceler.join(' ');
    kok.querySelectorAll('.hk-yuva,.hk-tas').forEach(e => e.remove());
    if (nereden) atla(LOKUM_SECIM, LOKUM_BAS, 90, () => {}); else { lokumYeri(LOKUM_BAS.x, LOKUM_BAS.y); kare(0); }
    resim.src = s.gorsel; resim.alt = s.ad; resim.classList.remove('hk-acildi', 'hk-yok');
    if (nereden && !azHareket()) {
      // Seçilen resim karşı kıyıdaki sehpaya uçar.
      const h = resim.getBoundingClientRect();
      if (h.width) an.hareket(resim, [{ opacity: 1, filter: 'none', transform: 'translate(' + (nereden.left + nereden.width / 2 - h.left - h.width / 2) + 'px,' + (nereden.top + nereden.height / 2 - h.top - h.height / 2) + 'px) scale(' + nereden.width / h.width + ')' },
        { opacity: 1, filter: 'none', transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' });
    }
    const xler = YUVALAR[s.heceler.length] ?? YUVALAR[3];
    yuvalar = s.heceler.map((_, i) => {
      const y = document.createElement('img');
      y.className = 'hk-yuva'; y.src = cizim('tas-bos'); y.alt = ''; y.draggable = false;
      Object.assign(y.style, yuzde(xler[i], YUVA_Y));
      sahne.append(y); return y;
    });
    yerler = s.heceler.map(() => null);
    // Kıyıdaki taşlar: sözcüğün heceleri, karışık.
    const tasHeceler = s.heceler.map(h => ({ h, r: Math.random() })).sort((a, b) => a.r - b.r).map(x => x.h);
    taslar = tasHeceler.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hk-tas'; b.dataset.hece = h; b.dataset.sira = String(i);
      b.style.setProperty('--sira', String(i)); b.style.setProperty('--adet', String(tasHeceler.length));
      b.setAttribute('aria-label', h + ' hecesi');
      b.innerHTML = '<img src="' + cizim('tas') + '" alt="" draggable="false"><span>' + h + '</span>';
      Object.assign(b.style, yuzde(TEPSI[i].x, TEPSI[i].y));
      surukleBirak(b, () => yuvalar, () => koy(b, enYakinYuva(b)), bas => {
        // Sudaki taş kıyıya sürüklenirse kıyıya döner; kıyıdaki taş yerine kayar.
        if (!yerler.includes(b) || sahne.dataset.evre !== 'diz') return false;
        koy(b, undefined, bas); return true;
      });
      b.onclick = () => koy(b);
      sahne.append(b); return b;
    });
    kok.dataset.tas = String(taslar.length);
    evreyeGec('diz');
    taslariYerlestir(); bos.sifirla(); bos.kur();
    durum.textContent = '';
    dinle.onclick = () => { if (dinlenir()) sesler([adSesi(s.id)]); };
    sesler([adSesi(s.id), ...(kurulan === 1 ? ['kopru-diz'] : [])]);
  }

  const orta = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function enYakinYuva(b: Element) {
    const o = orta(b), u = yuvalar.map(y => { const h = orta(y); return Math.hypot(h.x - o.x, h.y - o.y); });
    return u.indexOf(Math.min(...u));
  }
  /** Taş eski yerinden yenisine kavis çizerek uçar; `bas` taşınmadan önce ölçülmüş orta noktasıdır. */
  function ucur(b: HTMLElement, bas: { x: number; y: number }, son: { x: number; y: number }) {
    if (azHareket()) return;
    const x = bas.x - son.x, y = bas.y - son.y;
    an.hareket(b, [{ transform: 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(1)' },
      { transform: 'translate(calc(-50% + ' + x * .45 + 'px), calc(-50% + ' + (y * .45 - 60) + 'px)) scale(1.05)', offset: .55 },
      { transform: 'translate(-50%,-50%) scale(1.06,.9)', offset: .85 }, { transform: 'translate(-50%,-50%)' }], { duration: 420, easing: 'cubic-bezier(.3,.6,.4,1)' });
  }
  function kiyiyaDon(liste: HTMLButtonElement[], bas?: { x: number; y: number }) {
    const once = liste.map(b => bas ?? orta(b));
    for (const b of liste) { const i = yerler.indexOf(b); if (i >= 0) yerler[i] = null; b.classList.remove('hk-suda'); }
    taslariYerlestir();
    liste.forEach((b, i) => ucur(b, once[i], orta(b)));
  }

  /** Taş suya konur. `hedef` yoksa (dokunuş) ilk boş yuvaya gider; sudaki taşa dokununca taş kıyıya döner. */
  function koy(b: HTMLButtonElement, hedef?: number, birakilan?: { x: number; y: number }) {
    const s = simdiki;
    if (!s || kapali || sahne.dataset.evre !== 'diz' || b.disabled) return;
    const eskiYer = yerler.indexOf(b);
    if (hedef === undefined && eskiYer >= 0) { kiyiyaDon([b], birakilan); oyunSesi('damla'); evreyeGec('diz'); bos.sifirla(); bos.kur(); return; }
    const i = hedef ?? yerler.indexOf(null);
    if (i < 0 || i === eskiYer) return;
    // Uçarken yeniden dokunulursa taş geri dönmesin.
    b.disabled = true; an.sonra(450, () => { b.disabled = false; });
    const bas = orta(b), yuva = yuvalar[i], son = orta(yuva);
    if (eskiYer >= 0) yerler[eskiYer] = null;
    const oradaki = yerler[i];
    if (oradaki) kiyiyaDon([oradaki]);
    yerler[i] = b; b.classList.add('hk-suda');
    // Tepsideki taş sahneye geçer; uçuş tepsideki yerinden başlar.
    if (b.parentElement !== sahne) { b.classList.remove('hk-tepside'); sahne.append(b); }
    Object.assign(b.style, { left: yuva.style.left, top: yuva.style.top });
    ucur(b, bas, son);
    const h = kabaGore(sahne, yuva);
    an.sonra(azHareket() ? 0 : 380, () => { oyunSesi('damla'); halka(h.cx, h.cy); });
    const dolu = !yerler.includes(null);
    evreyeGec(dolu ? 'gecis' : 'diz');
    bos.sifirla();
    if (!dolu) bos.kur();
    sessizlik = 0;
    // Köprü tamamlanınca geçiş sesin bitmesini en çok 1,2 sn bekler.
    if (dolu) soyle([heceninSesi(b.dataset.hece!)], 1200, () => gecis(s)); else sesler([heceninSesi(b.dataset.hece!)]);
  }

  function halka(x: number, y: number, kay = 18) {
    if (azHareket()) return;
    const k = an.ekle(sahne, document.createElement('img'));
    k.className = 'hk-halka'; k.alt = ''; k.draggable = false; k.src = cizim('halka-0');
    Object.assign(k.style, { left: x + 'px', top: (y + kay) + 'px' });
    [1, 2].forEach(n => an.sonra(n * 130, () => { k.src = cizim('halka-' + n); }));
    an.hareket(k, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .6 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1.1)' }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => an.kaldir(k), () => {});
  }

  /** Lokum taşların üstünden zıplar. Doğruysa sehpaya ulaşır; yanlışsa son taşta sözcük dizildiği gibi okunur ve Lokum suya düşer. */
  function gecis(s: HavuzSozcugu) {
    if (kapali) return;
    const dizili = yerler.map(b => b!.dataset.hece!), dogru = dizili.every((h, i) => h === s.heceler[i]);
    // Lokum taşın arka kenarına konar: hece okunur kalır.
    const duraklar = [...(YUVALAR[s.heceler.length] ?? YUVALAR[3]).map(x => ({ x, y: YUVA_Y - 34 })), ...(dogru ? [LOKUM_VARIS] : [])];
    let nerede = LOKUM_BAS;
    const zipla = (i: number) => {
      if (kapali) return;
      const hedef = duraklar[i];
      if (!hedef) { durum.textContent = dizili.join('') + '!'; soyle([tersSesi(dizili)], 2200, () => dus(s, nerede)); return; }
      kare(1);
      an.sonra(azHareket() ? 0 : 130, () => atla(nerede, hedef, 150, () => {
        nerede = hedef;
        if (dogru && i === duraklar.length - 1) { varis(s); return; }
        // Lokum konunca taş suya hafifçe gömülüp çıkar.
        sahneEfekti('hop', .6);
        if (!azHareket()) an.hareket(yerler[i]!, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-44%)', offset: .4 }, { transform: 'translate(-50%,-50%)' }], { duration: 260 });
        an.sonra(azHareket() ? 0 : 200, () => zipla(i + 1));
      }));
    };
    zipla(0);
  }

  /** Suya düşüş: taş ve Lokum su çizgisinin altına iner, su sıçrar; Lokum kıyının dibinden başını uzatır, sonra karaya zıplar. */
  function dus(s: HavuzSozcugu, nerede: { x: number; y: number }) {
    if (kapali) return;
    sahne.dataset.evre = 'dustu';
    dusus++;
    const topla = () => {
      if (kapali) return;
      const yanlislar = yerler.filter((b, i): b is HTMLButtonElement => !!b && b.dataset.hece !== s.heceler[i]);
      yanlislar.forEach(b => b.classList.remove('hk-batti'));
      kiyiyaDon(yanlislar);
      evreyeGec('diz');
      durum.textContent = '';
      bos.sifirla(); bos.kur();
    };
    const soz = [dusus === 1 ? 'kopru-islandi' : 'kopru-yine'];
    const tas = yerler[yerler.length - 1]!;
    if (azHareket()) { sahneEfekti('su'); lokumYeri(LOKUM_BAS.x, LOKUM_BAS.y); topla(); sesler(soz); return; }
    // Resim aşağı kayarken su çizgisi yerinde durur: n, çizimin su altında kalan yüzdesi.
    // Başı sudan çıkarken eğri kulakları da kapsar (kafa).
    const kafa = [50, 44] as const;
    // Suya giren kenar düz değil, belindeki halkanın (.hk-bel) ön çizgisi boyunca eğridir.
    const batik = (n: number, orta = 59.5, en = 35.2) => ({ transform: 'translate(-50%,' + (n - 95) + '%)', clipPath: 'polygon(-20% -30%,120% -30%,120% ' + (100 - n) + '%,' +
      Array.from({ length: 13 }, (_, i) => i * Math.PI / 12).map(a => (orta + en * Math.cos(a)).toFixed(2) + '% ' + (100 - n + 8.1 * Math.sin(a)).toFixed(2) + '%').join(',') + ',-20% ' + (100 - n) + '%)' });
    kare('dusus');
    an.hareket(tas, [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(-50%,-10%)', opacity: 0 }], { duration: 300, easing: 'ease-in' }).finished.then(() => tas.classList.add('hk-batti'), () => {});
    const dalis = an.hareket(lokum, [batik(5, ...kafa), { ...batik(-7, ...kafa), offset: .32, easing: 'ease-in' }, batik(100, ...kafa)], { duration: 620, easing: 'ease-out', fill: 'forwards' });
    an.sonra(400, () => {
      sahneEfekti('su'); sahneEfekti('in', .5);
      const n = noktasi(nerede.x, YUVA_Y);
      const su = an.ekle(sahne, document.createElement('img'));
      su.className = 'hk-sicrama'; su.alt = ''; su.draggable = false; su.src = sicramaResmi;
      Object.assign(su.style, { left: n.x + 'px', top: n.y + 'px' });
      // Yalnız su çizgisinin üstü görünür: su Lokum'un battığı yerden taç gibi yükselir.
      an.hareket(su, [{ opacity: 1, transform: 'translate(-50%,-62%) scale(.3,.2)' }, { opacity: 1, transform: 'translate(-50%,-62%) scale(1,1.15)', offset: .4 }, { opacity: 1, transform: 'translate(-50%,-62%) scale(1.1,.8)', offset: .7 }, { opacity: 0, transform: 'translate(-50%,-62%) scale(1.2,.2)' }],
        { duration: 620, easing: 'ease-out', fill: 'forwards' }).finished.then(() => an.kaldir(su), () => {});
      halka(n.x, n.y, 0);
    });
    dalis.finished.then(() => an.sonra(420, () => {
      dalis.cancel(); lokumYeri(LOKUM_SUDA.x, LOKUM_SUDA.y); kare('islak');
      const suda = noktasi(LOKUM_SUDA.x, LOKUM_SUDA.y), su = { x: suda.x + lokum.offsetWidth * .095, y: suda.y + lokum.offsetHeight * .05 }, suHalkasi = () => halka(su.x, su.y, 0);
      sahneEfekti('lap', .8); suHalkasi();
      // Lokum suda durdukça belini halka sarar: arka yarısı gövdenin arkasında, ön yarısı önünde.
      const bel = ['hk-halka hk-bel', 'hk-halka hk-bel hk-bel-on'].map(sinif => {
        const k = an.ekle(sahne, document.createElement('img'));
        k.className = sinif; k.alt = ''; k.draggable = false; k.src = cizim('halka-2');
        Object.assign(k.style, { left: su.x + 'px', top: su.y + 'px' });
        an.hareket(k, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1', offset: .14 }, { scale: '1.02', offset: .4 }, { scale: '1', offset: .65 }, { scale: '1.02', offset: .85 }, { opacity: 1, scale: '1' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
        return k;
      });
      const cikis = an.hareket(lokum, [batik(100, ...kafa), { ...batik(62, ...kafa), offset: .14 }, { ...batik(48), offset: .2 }, { ...batik(56), offset: .4 }, { ...batik(50), offset: .65 }, { ...batik(55), offset: .85 }, batik(50)], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
      // Söz Lokum başını uzatınca başlar; o sürerken Lokum karaya çıkar, taşlar döner.
      sesler(soz);
      cikis.finished.then(() => {
        bel.forEach(k => an.kaldir(k)); cikis.cancel(); sahneEfekti('su', .7); suHalkasi();
        atla(LOKUM_SUDA, LOKUM_BAS, 200, topla, true);
      }, () => {});
    }), () => {});
  }
  /** Fon ölçüsündeki nokta, sahnenin pikselinde. */
  const noktasi = (x: number, y: number) => ({ x: x / FON.w * sahne.clientWidth, y: y / FON.h * sahne.clientHeight });

  function varis(s: HavuzSozcugu) {
    if (kapali) return;
    sahne.dataset.evre = 'vardi';
    resim.classList.add('hk-acildi');
    oyunSesi('parilti');
    const r = kabaGore(sahne, resim);
    isikSac(an, sahne, r.cx, r.cy, { uzaklik: r.w * .8, boy: Math.max(16, r.w * .22) });
    durum.textContent = s.ad + '!';
    soyle([adSesi(s.id)], 2500, () => an.sonra(700, secimKur));
  }

  function bitis() {
    if (kapali) return;
    sahne.dataset.evre = 'bitti';
    const son = document.createElement('div');
    son.className = 'hk-son';
    son.innerHTML = '<p>Lokum her seferinde karşıya geçti!</p><div>' +
      '<button type="button" class="at-basla hk-yeniden"><span>Yeni köprü</span>' + IKON.oyna + '</button></div>';
    sahne.append(son);
    bitisKutla(sahne);
    son.querySelector<HTMLButtonElement>('.hk-yeniden')!.onclick = () => { kapat(); kapali = false; birakYeni = heceKoprusuKur(alan, oku, biten, yas); };
    bos.sifirla(); bos.kur();
    sesler(['good']);
    son.querySelector<HTMLButtonElement>('.hk-yeniden')!.focus({ preventScroll: true });
  }

  let birakYeni: (() => void) | undefined;
  function kapat() { kapali = true; bos.kapat(); an.durdur(); }
  if (!oturum.length) {
    sahne.dataset.evre = 'bos';
    durum.textContent = 'Biraz daha harf öğrenince Lokum’la köprü kuracağız.';
  } else {
    kok.classList.add('hk-bekliyor');
    void resimlerHazir.then(() => { kok.classList.remove('hk-bekliyor'); secimKur(); });
  }
  return () => { kapat(); birakYeni?.(); };
}
