// Harf Atölyesi · "Ceren'le oku": çocuk, bitirdiği harflerden kurulan kısa cümleleri okur.
// Önce Ceren sözcükleri sırayla yakarak okur, sonra çocuk parlayan sözcüklere dokunur; son sözcükle birlikte cümle
// akıcı okunur ve sahne canlanır (ayrı "oynat" düğmesi yok, 14 Aralık: her an tek iş, tek hedef). Bağlantı noktası A (ekip/alfabe/YOL-HARITASI.md).
// Okuma kitaplığı (20 Kasım): beş ses grubunun cümleleri ve "Ceren'in Hikâye Defteri". Her ses grubu bitince bir öykü
// uyanır (5+); tur sonunda kitap olarak sunulur. Öykü sayfaları cümle gibi okunur, son sayfa "okuduğunu yaptır".
import './cumle-okuma.css';
import { cerenYuzu } from './konusma-dersi';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { kelimeResmi } from './kelime-resmi';
import { yasGrubu } from './yas-grubu';
import onayCizimi from '../../assets/ortak/dugme/onay.webp?url';
import { okuBulOyna, okuBulTurlari } from './oku-bul';
import { oyunSesi } from './oyun-sesi';
import { bosBekleyici, hopla, type Ipucu } from './bos-bekle';
import { cerenSevinsin, pariltiNokta } from './cila';
import { kitapParcasi, kivrimKareleri, ogedeOynat, kareOynat, oykuKatmanlari } from './a1-kareler';
import { acikOykuler, isaretleri, cumleDurumu, okunacaklar, oykuler, yaptirAcilir, sozcukKaydi, sozcukleri, type Cumle, type CumleYasi, type Oyku } from './cumle-okuma-kurallari';

// Astra'nın cümle sahneleri ve öykü sayfaları, dosya adıyla (cumle-01, cumle-01-sonra, oyku-1-4 …).
const cizimler = Object.fromEntries(Object.entries(import.meta.glob('../../assets/alfabe/{cumle,oyku}/*.webp', { eager: true, import: 'default' }) as Record<string, string>)
  .map(([yol, url]) => [yol.split('/').pop()!.replace(/\.webp$/, ''), url]));
const harfResimleri = import.meta.glob('../../assets/alfabe/[0-9][0-9].webp', { eager: true, import: 'default' }) as Record<string, string>;
// Astra'nın cümle sahneleri gelene kadar karakterin uygulamadaki onaylı çizimi (Şef salonu ve Hazırlık).
const kisiResimleri = import.meta.glob(['../../assets/sef/salon/{anne,baba,babaanne,kino}-portre-0.webp', '../../assets/sef/misafir/{dede,lokum,mino}-istek.webp',
  '../../assets/sef/salon/arkadaslar/bulut-0.webp', '../../assets/hazirlik/ders/zipzip-0.webp'], { eager: true, import: 'default' }) as Record<string, string>;
const kisiResmi = (ad: string) => Object.entries(kisiResimleri).find(([yol]) => yol.split('/').pop()!.startsWith(ad + '-'))?.[1];
const KAYIT = 'minkino-cumle-okuma-v1';
const TUR = 3;

export interface CumleOkumaBaglami {
  /** Ceren'in kaydını çalar; oynarken çalınan saniyeyi bildirir (cerenKonus ile aynı imza). */
  oku: (id: string, sonra?: () => void, oynarken?: (saniye: number) => void) => void;
  sustur: () => void;
  cikis: () => void;
  geri: HTMLButtonElement;
  baslik: HTMLElement;
  ilerleme: HTMLElement;
  bitenHarfler: string[];
  yas?: CumleYasi;
  /** Test kipi: "Okuduğunu yaptır" anı ve öyküler, Astra'nın kareleri gelmeden yer tutucuyla oynar. */
  yaptirYerTutucu?: boolean;
  /** Bu öyküyle doğrudan başla (oyku-1 …): haritada kale "yeni öykü" yıldızıyla açılınca; test kipinde de. */
  oyku?: string;
  /** Test kipi: "Oku ve bul" ısınmasını atla (false) */
  okuBul?: boolean;
  /** Hiç cümle açılmamışken parlayan harfe dokununca o harfin dersi açılır. */
  dersAc?: (harf: string) => void;
}

/** Sahnenin resmi: Astra'nın sahnesi; gelmediyse eski cümlelerde geçici resim, yenilerinde yok. */
/**
 * Sayfa çevirme (yönetici, 23 Kasım: "sayfa geçiş animasyonu"): eski kart yeni sayfanın üstünde, sol kenarı menteşe
 * gibi, kıvrılarak kalkar (0,62 sn); yenisi hafifçe öne gelir. Kâğıt sesi. Az hareket ayarında yok.
 */
function sayfaCevir(eski: HTMLElement, eskiKutu: DOMRect, sahneKutu: DOMRect, yeni: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const kopya = eski.cloneNode(true) as HTMLElement;
  kopya.classList.remove('co-kart'); kopya.classList.add('co-cevrilen');
  const olcek = sahneKutu.width / ((yeni.parentElement as HTMLElement | null)?.offsetWidth || sahneKutu.width);
  Object.assign(kopya.style, { left: (eskiKutu.left - sahneKutu.left) / olcek + 'px', top: (eskiKutu.top - sahneKutu.top) / olcek + 'px', width: eskiKutu.width / olcek + 'px', height: eskiKutu.height / olcek + 'px', margin: '0', aspectRatio: 'auto' });
  yeni.parentElement?.append(kopya);
  oyunSesi('kagit');
  // Astra'nın kıvrılan sayfa kareleri (Paket Harf-A1) varsa sayfa onlarla döner; eski kart yalnız söner.
  const kivrim = kivrimKareleri();
  if (kivrim) {
    ogedeOynat(yeni, kivrim, 1, 140);
    const s = kopya.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in' });
    s.onfinish = s.oncancel = () => kopya.remove();
    return;
  }
  const a = kopya.animate([
    // 2B kıvrılma (scaleX + skewY + gölge): 3B dönüşüm (perspective/rotateY) kardeşlerini dokunma sınamasından düşürüyordu,
    // çocuğun o anki dokunuşu sahneye gidiyordu (iPad, 23 Kasım).
    { transform: 'scaleX(1) skewY(0deg)', filter: 'brightness(1)', opacity: 1 },
    { transform: 'scaleX(.5) skewY(-3deg)', filter: 'brightness(.9)', opacity: 1, offset: .55 },
    { transform: 'scaleX(.04) skewY(-5deg)', filter: 'brightness(.78)', opacity: 0 },
  ], { duration: 620, easing: 'cubic-bezier(.45,.05,.4,1)' });
  a.onfinish = a.oncancel = () => kopya.remove();
  yeni.animate([{ transform: 'scale(.97)', filter: 'brightness(.94)' }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 620, easing: 'ease-out', composite: 'add' });
}

/** Dokunulan noktadaki nesne (üstteki önce; saydamlık örneği): sırası, yoksa -1. */
function degilenNesne(kart: HTMLElement, x: number, y: number): number {
  const l = [...kart.querySelectorAll<HTMLImageElement>('img.co-nesne:not(.co-nesne-2)')];
  for (let i = l.length - 1; i >= 0; i--) if (nesneyeDegdi(l[i], x, y)) return Number(l[i].dataset.nesne);
  return -1;
}
/** Nesne katmanının dokunulan noktası boş değil mi (resim kartla aynı oranda). */
const nesneTuvali = new WeakMap<HTMLImageElement, CanvasRenderingContext2D | null>();
function nesneyeDegdi(n: HTMLImageElement, x: number, y: number): boolean {
  if (!n.naturalWidth) return false;
  if (!nesneTuvali.has(n)) {
    const t = document.createElement('canvas'); t.width = n.naturalWidth; t.height = n.naturalHeight;
    const c = t.getContext('2d', { willReadFrequently: true });
    c?.drawImage(n, 0, 0);
    nesneTuvali.set(n, c);
  }
  const c = nesneTuvali.get(n);
  if (!c) return false;
  const k = n.getBoundingClientRect();
  const ix = Math.round(((x - k.left) / k.width) * n.naturalWidth), iy = Math.round(((y - k.top) / k.height) * n.naturalHeight);
  // parmak payı: noktanın çevresindeki 9 örnekten biri doluysa değmiş sayılır
  for (const dx of [-14, 0, 14]) for (const dy of [-14, 0, 14]) {
    const px = ix + dx, py = iy + dy;
    if (px < 0 || py < 0 || px >= n.naturalWidth || py >= n.naturalHeight) continue;
    try { if (c.getImageData(px, py, 1, 1).data[3] > 40) return true; } catch { return false; }
  }
  return false;
}
/** Nesne kendi hareket pozuna geçip yaylanır, pırıltı ve parıltı sesi; 0,8 sn sonra döner. */
function nesneKipirdat(kart: HTMLElement, sira: number) {
  const [n1, n2] = kart.querySelectorAll<HTMLImageElement>('img.co-nesne[data-nesne="' + sira + '"]');
  if (!n1 || !n2) return;
  n1.hidden = true; n2.hidden = false;
  oyunSesi('parilti');
  n2.animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.06) rotate(-2deg)', offset: .3 }, { transform: 'scale(.98) rotate(1.5deg)', offset: .65 }, { transform: 'scale(1) rotate(0)' }], { duration: 620, easing: 'ease-out' });
  window.setTimeout(() => { n2.hidden = true; n1.hidden = false; }, 800);
}

/** Jöle dokunuşu: dokunulan noktanın çevresi (yumuşak kenarlı daire) büyüyüp yaylanır; dokunulan nesne kıpırdar gibi. */
function jole(kart: HTMLElement, x: number, y: number) {
  const resimler = kart.querySelectorAll<HTMLImageElement>('img.co-resim');
  const kaynak = resimler[resimler.length - 1];
  if (!kaynak) return;
  kart.querySelector('.co-jole')?.remove();
  const k = kart.getBoundingClientRect();
  const px = ((x - k.left) / k.width) * 100, py = ((y - k.top) / k.height) * 100;
  const j = document.createElement('img');
  j.className = 'co-jole'; j.src = kaynak.currentSrc || kaynak.src; j.alt = ''; j.draggable = false;
  const maske = 'radial-gradient(circle at ' + px + '% ' + py + '%, #000 0, #000 13%, transparent 21%)';
  j.style.setProperty('mask-image', maske); j.style.setProperty('-webkit-mask-image', maske);
  j.style.transformOrigin = px + '% ' + py + '%';
  kart.append(j);
  const a = j.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: .3 }, { transform: 'scale(.95)', offset: .6 }, { transform: 'scale(1.04)', offset: .8 }, { transform: 'scale(1)' }], { duration: 560, easing: 'ease-out' });
  a.onfinish = a.oncancel = () => j.remove();
}

export function cumleResmi(c: Cumle): { src: string; gecici: boolean } | undefined {
  const sahne = cizimler[c.id];
  if (sahne) return { src: sahne, gecici: false };
  if (!c.gecici) return undefined;
  const src = c.gecici.startsWith('harf:') ? harfResimleri['../../assets/alfabe/' + c.gecici.slice(5) + '.webp']
    : c.gecici.startsWith('kisi:') ? kisiResmi(c.gecici.slice(5)) : kelimeResmi(c.gecici);
  return src ? { src, gecici: true } : undefined;
}

/** "Okuduğunu yaptır" anının sonra karesi (cumle-NN-sonra, oyku-N-4-sonra); yoksa an gerçek oyunda görünmez. */
export function sonraResmi(c: Cumle): string | undefined {
  return cizimler[c.id + '-sonra'];
}
/** Çokgenin (yüzde) kapsayan dikdörtgeni: dokunma düğmesinin yeri. */
function kutusu(points: string) {
  const n = points.trim().split(/\s+/).map((p) => p.split(',').map(Number));
  const xs = n.map((p) => p[0]), ys = n.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

export function cumleOkumaKarti(): string {
  return '<button class="at-hece-karti at-oyun-karti at-cumle-ac" type="button" aria-label="Ceren\'le oku"><span class="at-cumle-kart-yazi">Ceren\'le oku</span></button>';
}

/** Okunan öykü sayısı (Ceren'in sınıfındaki kitaplık, oda.ts). */
export const okunanOykuSayisi = () => kaydiOku().oykuler.length;
/** Okunmayı bekleyen öykü var mı (haritada kitap kalesinin "yeni öykü" işareti). */
/** Okunmayı bekleyen ilk öykü (kale yıldızı yanarken dokununca doğrudan açılır). */
export const ilkOkunmamisOyku = (bitenHarfler: string[], yas: CumleYasi) => { const okunan = kaydiOku().oykuler; return acikOykuler(bitenHarfler, yas, false, okunan).find((o) => !okunan.includes(o.id))?.id; };
export const okunmamisOykuVar = (bitenHarfler: string[], yas: CumleYasi) => { const okunan = kaydiOku().oykuler; return acikOykuler(bitenHarfler, yas, false, okunan).some((o) => !okunan.includes(o.id)); };
/** Bu harf bitince yeni bir öykü açıldı mı (bölge sonunda kitap kaleye uçar). */
export const yeniOykuAcildi = (oncekiBiten: string[], bitenHarfler: string[], yas: CumleYasi) => {
  const okunan = kaydiOku().oykuler, once = new Set(acikOykuler(oncekiBiten, yas, false, okunan).map((o) => o.id));
  return acikOykuler(bitenHarfler, yas, false, okunan).some((o) => !once.has(o.id));
};
function kaydiOku(): { okunan: string[]; oykuler: string[] } {
  try {
    const k = JSON.parse(dersKaydiniOku(KAYIT) ?? '{}');
    const liste = (x: unknown) => (Array.isArray(x) ? x.filter((y: unknown) => typeof y === 'string') : []);
    return { okunan: liste(k.okunan), oykuler: liste(k.oykuler) };
  } catch { return { okunan: [], oykuler: [] }; }
}
function okunanYaz(id: string, oyku = false) {
  const k = kaydiOku(), liste = oyku ? k.oykuler : k.okunan;
  if (!liste.includes(id)) liste.push(id);
  dersKaydiniYaz(KAYIT, JSON.stringify(k.oykuler.length ? k : { okunan: k.okunan }));
}

export function cumleOkumaKur(alan: HTMLElement, b: CumleOkumaBaglami): () => void {
  let kapandi = false;
  const zamanlar: number[] = [];
  let kurSayaci = 0;
  // Hedef kendini gösterir: 5 sn sessizlikte (bos-bekle.ts) o anın tek hedefi hoplar, 12 sn'de Ceren bir daha söyler.
  let bos: ReturnType<typeof bosBekleyici> | undefined;
  const bosKapat = () => { bos?.kapat(); bos = undefined; };
  const bosKur = (goster: () => Ipucu, hatirlat: () => void = () => {}) => { bosKapat(); bos = bosBekleyici(() => { hatirlat(); bos?.kur(); }, undefined, goster); bos.kur(); };
  const bekle = (ms: number, f: () => void) => { zamanlar.push(window.setTimeout(() => { if (!kapandi) f(); }, ms)); };
  const oku = (id: string, sonra?: () => void, oynarken?: (saniye: number) => void) => b.oku(id, () => { if (!kapandi) sonra?.(); }, oynarken);
  const yas = b.yas ?? yasGrubu;
  const yonergeDuyuldu = new Set<string>();
  const yonerge = (id: string, sonra: () => void) => { if (yonergeDuyuldu.has(id)) { sonra(); return; } yonergeDuyuldu.add(id); oku(id, sonra); };
  // "Okuduğunu yaptır" (5+ yaş): yalnız önce ve sonra kareleri geldiyse (test kipinde yer tutucuyla da).
  const yaptirHazir = (c: Cumle) => yaptirAcilir(c, yas, (ad) => !!cizimler[ad.replace(/\.webp$/, '')], !!b.yaptirYerTutucu, !!oyku);

  const sahne = document.createElement('section');
  sahne.className = 'co-sahne';
  sahne.setAttribute('aria-label', 'Ceren\'le oku');
  alan.replaceChildren(sahne);

  // Tur: ya bir öykünün dört sayfası ya da üç cümle (önce okunmamışlar; hepsi okunduysa baştan).
  let tur: Cumle[] = [];
  let oyku: Oyku | undefined;
  let sira = 0;

  function cumleTuru() {
    oyku = undefined;
    b.baslik.textContent = 'Ceren\'le oku';
    const hepsi = okunacaklar(b.bitenHarfler, yas), okunan = kaydiOku().okunan;
    tur = [...hepsi.filter((c) => !okunan.includes(c.id)), ...hepsi.filter((c) => okunan.includes(c.id))].slice(0, TUR);
    sira = 0;
    if (!tur.length) { bosGoster(); return; }
    // Isınma: "Oku ve bul" (oku-bul.ts), turda bir kez; okunabilir sözcük yoksa atlanır.
    const okuBul = b.okuBul === false || isindi ? [] : okuBulTurlari(b.bitenHarfler, yas);
    isindi = true;
    if (okuBul.length) {
      b.baslik.textContent = 'Oku ve bul';
      okuBulOyna({ sahne, oku: (id, sonra) => oku(id, sonra), sustur: b.sustur, bekle, ilerleme: b.ilerleme, cerenYuzu: cerenYuzu('co-ceren'), bosKur, bosKapat }, okuBul, () => { b.baslik.textContent = 'Ceren\'le oku'; cumleKur(tur[0]); });
      return;
    }
    cumleKur(tur[0]);
  }
  let isindi = false;
  function oykuTuru(o: Oyku) {
    b.sustur();
    anlamaBitti = false;
    oyku = o;
    b.baslik.textContent = o.baslik;
    tur = o.sayfalar;
    sira = 0;
    sahne.dataset.oyku = o.id;
    cumleKur(tur[0]);
  }

  function bosGoster() {
    sahne.dataset.evre = 'bos';
    // Boş durum kırık görünmesin: en yakın cümle için kalan harfler ve Ceren'in sözü (cumle-kart-bos).
    const eksik = cumleDurumu(b.bitenHarfler, yas).eksikHarfler;
    sahne.innerHTML = cerenYuzu('co-ceren') + '<div class="co-bos"><p>Önce birkaç harf daha öğrenelim, sonra birlikte okuyacağız.</p>' +
      (eksik.length ? '<p class="co-eksik" aria-label="Kalan harfler: ' + eksik.join(', ') + '">' + eksik.map((h, i) => i === 0 && b.dersAc
        ? '<button type="button" class="co-eksik-ilk" aria-label="' + h + ' harfini öğren"><b>' + h + '</b></button>' : '<b>' + h + '</b>').join('') + '</p>' : '') + '</div>';
    // Çıkmaz ekran olmasın: ilk harf parlar, dokununca o harfin dersi açılır.
    const ilk = sahne.querySelector<HTMLButtonElement>('.co-eksik-ilk');
    if (ilk) { ilk.onclick = () => { kapat(); b.dersAc!(eksik[0]); }; bosKur(() => hopla(ilk)); }
    oku('cumle-kart-bos');
  }

  function ilerlemeCiz() {
    // Harf Atölyesi'nin adım noktaları (stil.css .at-adim): okunan ve o anki cümle dolu, o anki bir kez zıplar.
    b.ilerleme.innerHTML = '<span class="at-adim co-adim">' + tur.map((_, i) => '<i class="' + (i < sira ? 'at-dolu' : i === sira ? 'at-dolu at-simdi' : '') + '"></i>').join('') + '</span>';
    b.ilerleme.setAttribute('aria-label', (sira + 1) + (oyku ? '. sayfa, ' : '. cümle, ') + tur.length + (oyku ? ' sayfadan' : ' cümleden'));
  }

  function cumleKur(c: Cumle) {
    const sozler = sozcukleri(c.metin), isaretler = isaretleri(c.metin);
    const resim = cumleResmi(c);
    // Öykü sayfası katmanları (Paket Harf-A1): nesnesiz zemin + dokununca kıpırdayan nesne (geçici resimde yok).
    const katman = resim && !resim.gecici ? oykuKatmanlari(c.id) : undefined;
    // Sayfa çevirme: önceki sayfanın kartı (varsa) yeni sayfanın üstünde sol kenarından kıvrılıp kalkar.
    const eskiKart = sahne.querySelector<HTMLElement>('.co-kart');
    const eskiKutu = eskiKart?.getBoundingClientRect(), sahneKutu = sahne.getBoundingClientRect();
    bosKapat();
    sahne.dataset.evre = 'ceren';
    sahne.dataset.cumle = c.id;
    // Bu sayfanın geç kalan geri çağrıları (Ceren'in okuması, bekleme) yeni sayfada çalışıp bir sayfayı atlatmasın:
    // her ilerleme, sahne hâlâ bu sayfadaysa olur (sayfa çevirme ve sustur yarışında sayfa 3 atlanıyordu, 23 Kasım).
    const buKur = ++kurSayaci;
    const buSayfa = () => kurSayaci === buKur && sahne.dataset.cumle === c.id;
    sahne.innerHTML =
      '<div class="co-kart"' + (resim?.gecici ? ' data-gecici="true"' : '') + (!resim ? ' data-yer-tutucu="true"' : '') + '>' +
      (katman ? '<img class="co-resim" alt="" draggable="false" src="' + katman.zemin + '">' + katman.nesneler.map((n, i) => '<img class="co-nesne" data-nesne="' + i + '" alt="" draggable="false" src="' + n.dur + '"><img class="co-nesne co-nesne-2" data-nesne="' + i + '" alt="" draggable="false" src="' + n.hareket + '" hidden>').join('')
        : resim ? '<img class="co-resim" alt="" draggable="false" src="' + resim.src + '">' : '') +
      // Sayfa köşesi kıvrımı ve sallanan ayraç kaldırıldı (yönetici, 26 Kasım: "fazla süs"; köşe kıvrımı Ceren'in arkasına biniyordu,
      // ayraç resmin üstüne iniyordu). Resim sade, kâğıt kenarları yalnız düz katman.
      '</div>' +
      cerenYuzu('co-ceren') +
      // Noktalama (virgül dahil) önündeki sözcük taşının hemen ardında, taşın dışında. Yazı boyu cümlenin uzunluğuna göre:
      // dört sözcük de tek satırda kalsın (--n sözcük, --h harf sayısı; cumle-okuma.css → .co-cumle).
      '<p class="co-cumle" role="group" aria-label="' + (oyku ? 'Sayfa' : 'Cümle') + ': ' + c.metin + '" style="--n:' + sozler.length + ';--h:' + sozler.join('').length + '">' +
      sozler.map((s, i) => '<span class="co-dilim"><button class="co-soz" type="button" data-sira="' + i + '">' + s + '</button>' +
        (isaretler[i] ? '<span class="co-son" aria-hidden="true">' + isaretler[i] + '</span>' : '') + '</span>').join('') + '</p>';
    const sozDugmeleri = [...sahne.querySelectorAll<HTMLButtonElement>('.co-soz')];
    // Telefonda resmin iki yanı boş kalmasın: aynı sahnenin bulanık hâli zemine (yalnız CSS süzgeci; cumle-okuma.css).
    if (resim) sahne.style.setProperty('--co-arka', 'url("' + resim.src + '")'); else sahne.style.removeProperty('--co-arka');
    // Resme dokununca resim "boing" diye kıpırdar (kalite denetimi 22 Kasım, kural 5, 7); yaptır anında kendi işi var.
    const kartEl = sahne.querySelector<HTMLElement>('.co-kart')!;
    kartEl.addEventListener('pointerdown', (e) => {
      if (sahne.dataset.evre === 'yaptir' || sahne.dataset.evre === 'yapildi' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const n = katman ? degilenNesne(kartEl, e.clientX, e.clientY) : -1;
      if (n >= 0) nesneKipirdat(kartEl, n); else jole(kartEl, e.clientX, e.clientY);
    });
    if (eskiKart && eskiKutu && eskiKutu.width) sayfaCevir(eskiKart, eskiKutu, sahneKutu, kartEl);
    ilerlemeCiz();

    // Cümle kaydı çalarken sözcükler, kaydın zaman damgalarına göre sırayla yanar.
    /** Sözcüğe dokununca (ya da bütün cümle okunurken sırası gelince) resim o sözcüğün yerinde tepki verir: jöle ve düz halka. */
    const sozTepkisi = (i: number) => {
      const yer = c.dokun?.[i];
      if (!yer || !buSayfa()) return;
      const k = kartEl.getBoundingClientRect();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) jole(kartEl, k.left + (yer[0] / 100) * k.width, k.top + (yer[1] / 100) * k.height);
      kartEl.querySelectorAll('.co-yer-halka').forEach((h) => h.remove());
      const h = document.createElement('i');
      h.className = 'co-yer-halka'; h.setAttribute('aria-hidden', 'true');
      h.style.left = yer[0] + '%'; h.style.top = yer[1] + '%';
      kartEl.append(h);
      sahne.dataset.tepki = String(i);
      window.setTimeout(() => h.remove(), 900);
    };
    let sonYanan = -1;
    const yak = (i: number, birak = false) => {
      sozDugmeleri.forEach((d, j) => d.classList.toggle('co-yanik', birak ? j <= i : j === i));
      // Bütün cümle okunurken her sözcük yanınca resim o yerde canlanır.
      if (sahne.dataset.evre === 'canli' && i !== sonYanan && i >= 0 && i < sozler.length) { sonYanan = i; sozTepkisi(i); }
    };
    const izle = (birak: boolean) => (saniye: number) => {
      const z = c.zamanlar ?? [];
      let i = 0;
      while (i + 1 < z.length && z[i + 1] <= saniye * 1000) i++;
      yak(i, birak);
    };
    // 1 · Ceren okur: akıcı cümle kaydı, sözcükler sesle birlikte yanar. Zaman bilgisi yoksa sözcük sözcük.
    function cerenOkur(i: number) {
      if (!buSayfa() || sahne.dataset.evre !== 'ceren') return;
      if (c.zamanlar?.length === sozler.length) {
        yak(0);
        oku(c.id, () => { yak(-1); bekle(250, cocukDokunur); }, izle(false));
        return;
      }
      yak(i);
      if (i >= sozDugmeleri.length) { cocukDokunur(); return; }
      oku(sozcukKaydi(sozler[i]), () => bekle(120, () => cerenOkur(i + 1)));
    }
    // 2 · Çocuk sözcüklere dokunur; sıradaki sözcük parlar. Sırayı bozarsa da sözcük okunur, ceza yok. Ceren'in okuması
    // beklenmez: çocuk erken dokunursa sıra hemen ona geçer.
    const siradaki = () => sozDugmeleri.find((x) => x.dataset.okundu !== 'true');
    const isaretle = () => { const s = siradaki(); sozDugmeleri.forEach((x) => x.classList.toggle('co-siradaki', x === s)); };
    const goster = () => { const s = siradaki(); if (s) return hopla(s); };
    function cocukDokunur(erken = false) {
      if (!buSayfa() || sahne.dataset.evre !== 'ceren') return;
      sahne.dataset.evre = 'cocuk';
      isaretle();
      bosKur(goster, () => oku('cumle-yonerge-sen'));
      if (!erken) yonerge('cumle-yonerge-sen', () => {});
    }
    for (const d of sozDugmeleri) {
      d.onclick = () => {
        if (!buSayfa()) return;
        if (sahne.dataset.evre === 'ceren') { b.sustur(); cocukDokunur(true); }
        if (sahne.dataset.evre !== 'cocuk') return;
        b.sustur();
        bos?.sifirla(); bos?.kur();
        sozDugmeleri.forEach((x) => x.classList.toggle('co-yanik', x === d));
        d.dataset.okundu = 'true';
        isaretle();
        sozTepkisi(Number(d.dataset.sira));
        const hepsi = !siradaki();
        // Son sözcüğün kaydı kesilmesin: bütün cümle, sözcük okunduktan sonra akar.
        oku(sozcukKaydi(sozler[Number(d.dataset.sira)]), () => {
          d.classList.remove('co-yanik');
          if (hepsi && sahne.dataset.evre === 'cocuk' && buSayfa()) butunCumle();
        });
      };
    }
    // 3 · Bütün cümle: son sözcükten sonra kendiliğinden akıcı okunur, sahne canlanır.
    function butunCumle() {
      bosKapat();
      sozDugmeleri.forEach((d) => { d.disabled = true; });
      sahne.dataset.evre = 'canli';
      yak(0, true);
      oku(c.id, () => {
        yak(sozler.length, true);
        if (!oyku) okunanYaz(c.id);
        if (!buSayfa()) return;
        if (yaptirHazir(c)) bekle(500, () => { if (buSayfa()) yaptir(); }); else bekle(900, () => { if (buSayfa()) sonraki(); });
      }, izle(true));
    }
    // 4 · Okuduğunu yaptır: Ceren "Şimdi yaptıralım!" der; çocuk sahnede cümlenin işini yapan yere dokunur, cümle
    // sahnede gerçekleşir (önce → sonra karesi). Dokunulacak yer baştan halkalıdır; başka yere dokunursa halka hoplar ve
    // cümle bir kez daha okunur.
    function yaptir() {
      const y = c.yaptir!, k = kutusu(y.points), sonra = sonraResmi(c);
      const kart = sahne.querySelector<HTMLElement>('.co-kart')!;
      sahne.dataset.evre = 'yaptir';
      if (!sonra) kart.dataset.yerTutucu = 'true';
      kart.insertAdjacentHTML('beforeend',
        '<svg class="co-bolge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="' + y.points + '"/></svg>' +
        '<button class="co-hedef" type="button" aria-label="' + y.hedef + '" style="left:' + k.x + '%;top:' + k.y + '%;width:' + k.w + '%;height:' + k.h + '%"><i aria-hidden="true"></i></button>');
      let oldu = false;
      const halka = kart.querySelector<HTMLElement>('.co-hedef i')!;
      const jol = (): Ipucu => { hopla(halka); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const r = kart.getBoundingClientRect(); jole(kart, r.left + (k.x + k.w / 2) / 100 * r.width, r.top + (k.y + k.h / 2) / 100 * r.height); } return halka; };
      bosKur(jol, () => oku('cumle-yaptir'));
      kart.querySelector<HTMLButtonElement>('.co-hedef')!.onclick = (e) => {
        e.stopPropagation();
        if (oldu) return;
        oldu = true;
        bosKapat();
        b.sustur();
        sahne.dataset.evre = 'yapildi';
        kart.querySelectorAll('.co-bolge,.co-hedef').forEach((x) => x.remove());
        if (sonra) kart.insertAdjacentHTML('beforeend', '<img class="co-resim co-sonra" alt="" draggable="false" src="' + sonra + '">');
        // Tempo (22 Kasım): çocuk cümleyi az önce iki kez duydu (Ceren'in okuyuşu, kendi "bütün cümle"si). Sahne
        // canlanırken üçüncü kez okunmaz: sözcükler yanar, parıltı çalar, sahnenin "sonra" hâli görülünce sonraki sayfa.
        yak(sozler.length, true);
        oyunSesi('parilti');
        bekle(1600, () => { if (buSayfa()) sonraki(); });
      };
      kart.onclick = () => {
        if (oldu) return;
        b.sustur();
        jol();
        bos?.sifirla(); bos?.kur();
        yak(-1);
        oku('cumle-yaptir-tekrar', () => { yak(0, true); oku(c.id, () => yak(sozler.length, true), izle(true)); });
      };
      oku('cumle-yaptir');
    }
    function sonraki() { sira++; if (sira < tur.length) cumleKur(tur[sira]); else bitir(); }
    yonerge('cumle-yonerge-ben', () => cerenOkur(0));
    // Ceren okurken de sözcüklere dokunulabilir; ses hiç başlamazsa sıra yine çocuğa geçer.
    bekle(9000, () => cocukDokunur());
  }

  // Tur sonu: kaç cümle okundu; açık öyküler kitap olarak (yeni uyananın üstünde "Yeni" parıltısı).
  // Öykü sonu "anladın mı?" (21 Kasım): Ceren öyküden bir cümleyi okur, cümle yazılı durur, çocuk iki resimden onu anlatanı
  // seçer (iki soru; yanlışta ceza yok, doğru resim hoplar). "Sıraya diz" kaldırıldı (14 Aralık): sayfaların çoğu birbirine
  // benziyor ve bir sıra anlatmıyordu; çocuk doğru sırayı bilemezdi.
  let anlamaBitti = false;
  const karis = <T,>(l: T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sayfaResmi = (s: Cumle) => { const r = cumleResmi(s); return r ? '<img src="' + r.src + '" alt="" draggable="false">' : '<span class="co-sayfa-yer">' + s.metin + '</span>'; };
  const salla = (e: HTMLElement) => { e.classList.remove('co-salla'); void e.offsetWidth; e.classList.add('co-salla'); };
  // Öbür resim başka bir öyküdendir ve cümleyle ortak sözcüğü yoktur: aynı öykünün sayfaları birbirine benziyor, "Anne ile
  // lale" ikisine de uyuyordu (14 Aralık).
  const kokler = (s: Cumle) => s.metin.toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter((x) => x.length > 2).map((x) => x.slice(0, 4));
  const digerResim = (o: Oyku, dogru: Cumle): Cumle => {
    const k = new Set(kokler(dogru));
    const uygun = oykuler.filter((x) => x.grup !== o.grup).flatMap((x) => x.sayfalar).filter((x) => cumleResmi(x) && !kokler(x).some((y) => k.has(y)));
    return karis(uygun)[0] ?? karis(o.sayfalar.filter((x) => x !== dogru))[0];
  };
  function anlama(o: Oyku, sonra: () => void) {
    b.ilerleme.innerHTML = '';
    const sorular = karis(o.sayfalar.map((_, i) => i)).slice(0, 2);
    let no = 0;
    function soru() {
      if (no >= sorular.length) { bosKapat(); sonra(); return; }
      const dogru = o.sayfalar[sorular[no]];
      const diger = digerResim(o, dogru);
      sahne.dataset.evre = 'hangi';
      sahne.dataset.hedef = dogru.id;
      sahne.dataset.soru = String(no);
      sahne.innerHTML = cerenYuzu('co-ceren') + '<div class="co-anlama"><p class="co-anlama-baslik">' + dogru.metin + '</p><div class="co-sayfalar">' +
        karis([dogru, diger]).map((x) => '<button type="button" class="co-sayfa" data-sayfa="' + x.id + '" aria-label="Sayfa resmi">' + sayfaResmi(x) + '</button>').join('') + '</div></div>';
      let bitti = false;
      const hedef = sahne.querySelector<HTMLElement>('.co-sayfa[data-sayfa="' + dogru.id + '"]')!;
      const goster = () => hopla(hedef);
      sahne.querySelectorAll<HTMLButtonElement>('.co-sayfa').forEach((d) => {
        d.onclick = () => {
          if (bitti) return;
          b.sustur();
          if (d !== hedef) {
            oyunSesi('geri');
            salla(d);
            hedef.classList.add('co-parla');
            bos?.sifirla(); bos?.kur();
            oku(dogru.id); bekle(420, goster);
            return;
          }
          bitti = true; bosKapat();
          oyunSesi('birles');
          d.classList.add('co-dogru');
          no++;
          bekle(1000, soru);
        };
      });
      // Çocuk Ceren'i beklemeden de seçebilir.
      const sor = () => oku(dogru.id, () => { sahne.dataset.bekliyor = 'true'; });
      sahne.dataset.bekliyor = 'false';
      bosKur(goster, () => oku(dogru.id));
      if (no === 0) oku('cumle-oyku-hangi', sor); else sor();
    }
    soru();
  }

  function bitir() {
    if (oyku && !anlamaBitti) { anlamaBitti = true; anlama(oyku, bitir); return; }
    sahne.dataset.evre = 'bitti';
    ilerlemeCiz();
    if (oyku) okunanYaz(oyku.id, true);
    const okunanOykuler = kaydiOku().oykuler;
    const kitaplar = acikOykuler(b.bitenHarfler, yas, !!b.yaptirYerTutucu, okunanOykuler).filter((o) => o.id !== oyku?.id);
    // Bitiş: okunan öykünün kapağı iri bir kitap olarak döner gelir, Ceren sevinir. Yanında tek bir sıradaki öykü durur
    // (14 Aralık: on kitaplık liste ekrana sığmıyor, hangisine dokunulacağı belli olmuyordu): önce okunmamış olan, hepsi
    // okunduysa listede bundan sonra gelen. Öykü yoksa tek "tamam" düğmesi haritaya döner.
    const yeri = oyku ? oykuler.findIndex((x) => x.id === oyku!.id) : -1;
    const sonrakiOyku = kitaplar.find((o) => !okunanOykuler.includes(o.id)) ?? kitaplar.find((o) => oykuler.indexOf(o) > yeri) ?? kitaplar[0];
    const yeni = !!sonrakiOyku && !okunanOykuler.includes(sonrakiOyku.id);
    const bitenKapak = oyku ? cizimler[oyku.sayfalar[0].id] : [...tur].reverse().map((s) => cizimler[s.id] ?? cumleResmi(s)?.src).find(Boolean);
    sahne.innerHTML = cerenYuzu('co-ceren') + '<div class="co-bitti' + (bitenKapak ? ' co-bitti-kitapli' : '') + '" role="status">' +
      (bitenKapak ? '<div class="co-bitti-kitap' + (kitapParcasi('kapak') ? ' co-kapakli' : '') + '"' + (kitapParcasi('kapak') ? ' style="--kapak:url(&quot;' + kitapParcasi('kapak') + '&quot;)"' : '') + '><img src="' + bitenKapak + '" alt="" draggable="false">' +
        (kitapParcasi('rozet') ? '<img class="co-bitti-rozet co-rozet-resim" src="' + kitapParcasi('rozet') + '" alt="" draggable="false">' : '<span class="co-bitti-rozet" aria-hidden="true">★</span>') + '</div>' : '') +
      '<div class="co-bitti-yan"><p>' + (oyku ? oyku.baslik + ' öyküsünü okudun!' : tur.length + ' cümle okudun!') + '</p>' +
      (sonrakiOyku ? '<div class="co-kitaplar">' + [sonrakiOyku].map((o) => {
        const kapak = cizimler[o.sayfalar[0].id];
        return '<button type="button" class="co-kitap co-kitap-sonraki" data-oyku="' + o.id + '"' + (okunanOykuler.includes(o.id) ? '' : ' data-yeni="true"') +
          ' aria-label="Öykü: ' + o.baslik + '">' + (kapak ? '<img src="' + kapak + '" alt="" draggable="false">' : '') + '<span>' + o.baslik + '</span></button>';
      }).join('') + '</div>' : '<button class="co-cikis" type="button" aria-label="Rafa dön"><img src="' + onayCizimi + '" alt="" draggable="false"></button>') + '</div></div>';
    const cikis = sahne.querySelector<HTMLButtonElement>('.co-cikis');
    if (cikis) cikis.onclick = () => { kapat(); b.cikis(); };
    bosKur(() => { const h = sahne.querySelector<HTMLElement>('.co-kitap, .co-cikis'); if (h) return hopla(h); });
    sahne.querySelectorAll<HTMLButtonElement>('.co-kitap').forEach((d) => {
      d.onclick = () => { const o = oykuler.find((x) => x.id === d.dataset.oyku); if (o) oykuTuru(o); };
    });
    oku('cumle-yonerge-bitti', () => { if (yeni) oku('cumle-oyku-uyandi'); });
    const kitapEl = sahne.querySelector('.co-bitti-kitap');
    if (kitapEl) bekle(380, () => { const r = kitapEl.getBoundingClientRect(); pariltiNokta(r.left + r.width / 2, r.top + r.height / 2, 12, Math.max(r.width, r.height) * 0.75); cerenSevinsin();
      const kirpinti = kitapParcasi('kirpinti'); if (kirpinti) kareOynat([kirpinti], r.left + r.width / 2, r.top + r.height / 2, Math.max(r.width, r.height) * 1.5, 900); });
  }

  function kapat() {
    if (kapandi) return;
    kapandi = true;
    bosKapat();
    zamanlar.forEach((z) => clearTimeout(z));
    b.sustur();
  }
  const baslangic = b.oyku ? oykuler.find((o) => o.id === b.oyku) : undefined;
  if (baslangic) oykuTuru(baslangic); else cumleTuru();
  return kapat;
}
