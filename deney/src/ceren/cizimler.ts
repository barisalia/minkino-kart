// Ceren'in Deney Masası · çizimler (Astra, Paket Deney-C1; teslim ekip/deney/ceren/, denetlenince assets/deney/ceren/).
// Kodla çizilmiş yedek şekil yoktur: çizimi olmayan parça boş kalır, adı data-ad'da yazar.
// Masanın uygulamada açılması için CEREN_MASA_CIZIMLERI'nin hepsi gerekir (hazir.ts).
import { FON, taban, type Kutu } from './kurallar';
import { coz, resimGoster } from '../coz';
export { coz, resimGoster };

// Rampanın topu maceraların aynı kırmızı topu, masa Ceren'in mevcut laboratuvarı.
import cizgiliTop from '../../../assets/deney/maceralar/top.webp';
import sulama from '../../../assets/matematik/tahterevalli/sulama-kabi.webp';
import gunes from '../../../assets/sef/smoothie/gunes.webp';
import cicek from '../../../assets/deney/maceralar/filiz.webp';
import tomurcuk from '../../../assets/deney/su-bahcesi/tomurcuk.webp';
import damla from '../../../assets/deney/maceralar/damla.webp';
import ay from '../../../assets/deney/maceralar/ay.webp';
import pati from '../../../assets/deney/ceren/el-ortak.webp';
import sariBoya from '../../../assets/deney/volkan/sise-sari.webp';
import maviBoya from '../../../assets/deney/volkan/sise-mavi.webp';
import kirmiziBoya from '../../../assets/deney/volkan/sise-kirmizi.webp';
import boyaDamlasi from '../../../assets/deney/volkan/damla.webp';
import damlalik from '../../../assets/deney/maceralar/damlalik.webp';
const hazirCizimler:Record<string,string> = {
  'rk-sise-sari':sariBoya, 'rk-sise-mavi':maviBoya, 'rk-sise-kirmizi':kirmiziBoya,
  'rk-damlalik':damlalik, 'rk-damla':boyaDamlasi,
  'rp-top':cizgiliTop, 'th-sulama-kabi':sulama, 'th-gunes':gunes,'th-filiz-3':cicek,
  'th-tomurcuk':tomurcuk,'th-damla':damla,'th-ay':ay,'th-ipucu':pati,
};
const yerel:Record<string,string> = {
  'mk-fon':'by-fon','mk-anahtar':'by-anahtar',
  // Hareketli tahmin iki sabit kart yerine gerçek mıknatısı, o anki nesneyle birlikte kullanır.
  'mk-rozet-ceker':'mk-miknatis','mk-rozet-cekmez':'mk-miknatis',
  'rp-fon':'by-fon','th-birikinti':'bz-su-birikintisi'};
const resimler = import.meta.glob<string>('../../../assets/deney/ceren/*.webp', { eager: true, query: '?url', import: 'default' });
export const cizim = (ad:string):string|undefined => hazirCizimler[ad] ?? resimler['../../../assets/deney/ceren/' + (yerel[ad] ?? ad) + '.webp'];

/** Fon pikseli kutusunu sahnenin yüzdesine yerleştirir. */
export function yer<T extends HTMLElement>(el: T, k: Kutu): T {
  el.style.left = (k.x / FON.w) * 100 + '%';
  el.style.top = (k.y / FON.h) * 100 + '%';
  el.style.width = (k.w / FON.w) * 100 + '%';
  el.style.height = (k.h / FON.h) * 100 + '%';
  return el;
}
/**
 * Masaya oturan çizimler (yönetici, 26 Kasım: "her nesne masanın üst yüzeyine otursun; altında tek, yumuşak, kenarı belirgin
 * bir temas gölgesi"): bu çizimlerin altında, görünen tabanın genişliğinde temas gölgesi çizilir (CSS .cm-yerde::after).
 */
const YERDE = new Set(['bz-tabak', 'bz-ilik-su-kabi', 'bz-buzluk', 'bz-kalip', 'bz-golgelik', 'bz-kum-saati', 'bz-semsiye', 'bz-tuzluk', 'by-legen-on', 'by-sepet', 'by-sepet-tasli', 'by-sepet-ordekli',
  'rk-bardak', 'rk-sise-sari', 'rk-sise-mavi', 'rk-sise-kirmizi', 'rk-cubuk', 'rk-damlalik', 'mk-tepsi', 'mk-miknatis', 'gl-tavsan', 'gl-fener-kapali', 'gl-fener-acik',
  'th-saksi', 'th-sulama-kabi', 'mz-bardak', 'mz-surahi', 'rp-top', 'rp-oyuncak-araba', 'rp-kup-kutu']);
/** Çizimin taban ölçüsünü öğeye yazar: temas gölgesi görünen tabanın altına oturur. */
function tabanYaz(el: HTMLElement, ad: string) {
  const t = taban(ad);
  el.classList.toggle('cm-yerde', !!t && YERDE.has(ad));
  if (!t) return;
  el.style.setProperty('--gx0', String(t[6])); el.style.setProperty('--gx1', String(t[7])); el.style.setProperty('--gy', String(t[5]));
}
export function parca(ad: string, sinif: string, etiket?: string, dugme = false): HTMLElement {
  const el = document.createElement(dugme ? 'button' : 'div');
  if (dugme) (el as HTMLButtonElement).type = 'button';
  el.className = 'cm-parca ' + sinif;
  if (etiket) el.setAttribute('aria-label', etiket); else el.setAttribute('aria-hidden', 'true');
  const url = cizim(ad);
  if (url) el.innerHTML = '<img src="' + url + '" alt="" draggable="false">';
  else el.dataset.ad = ad;
  tabanYaz(el, ad);
  return el;
}
/** Bir deneyin bütün çizimlerini sırayla önden çözer: kartlar, kuşlar, çıkartmalar ilk gösterildiği karede hazır olsun. */
export async function deneyiCoz(on: string, canli: () => boolean) {
  const adlar = new Set([...Object.keys(hazirCizimler), ...Object.keys(yerel), ...Object.keys(resimler).map((y) => y.split('/').pop()!.replace('.webp', ''))]);
  for (const ad of adlar) if (ad.startsWith(on + '-')) { if (!canli()) return; await coz(cizim(ad)); }
}
/** Çizimi değiştir (aynı öğe, başka kare). */
export function kareYap(el: HTMLElement, ad: string) {
  const url = cizim(ad);
  const eski = el.querySelector<HTMLImageElement>(':scope > img');
  if (url && eski) { el.replaceChildren(eski); resimGoster(eski, url); }
  else if (url) { el.innerHTML = '<img src="' + url + '" alt="" draggable="false">'; }
  else { el.innerHTML = ''; el.dataset.ad = ad; }
  tabanYaz(el, ad);
}

/** Leğendeki suyun arkasına düz renkli, su çiziminin biçiminde opak zemin (çizim yarı saydam; masanın arka kenarı içinden görünmesin). */
export function suZemini(k: Kutu): HTMLElement {
  const e = yer(document.createElement('i'), k);
  e.className = 'cm-su-zemini';
  const u = cizim('by-su');
  if (u) { e.style.maskImage = e.style.webkitMaskImage = 'url("' + u + '")'; }
  return e;
}
