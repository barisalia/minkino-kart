// Batar mı, Yüzer mi? · doğru tahminin neden-sonuç tepkisi (14 Aralık). Çocuk yalnız "doğru" sesi duymaz, nedenini görür:
// - Batan eşya AĞIRDIR: suya güm diye girer, leğen esner, su iki yana sıçrar, yüzen komşular dalgada zıplar; dibe vurunca
//   içindeki hava iri kabarcıklarla yüzeye çıkıp patlar.
// - Yüzen eşyayı su YUKARI İTER: eşya dalar, altında hava kabarcıkları toplanır, yüzeyden hop diye fırlar ve halkaların
//   ortasında sallanır.
// Yalnız bugünkü çizimler (by-su-sicramasi) ve su halkası / kabarcık biçimleri; hareket azaltılmışsa yalnız sesler.
import { cizim, parca, yer } from './cizimler';
import { LEGEN, NESNE_BOY, SU_TABANI, SU_YUZEYI } from './kurallar';
import { AZ_HAREKET, bekle } from './sahne';
import { efekt } from './ses';
import type { Nesne } from '../deney-mantik';

/** Dibe çınlayarak vuran eşyalar; öbürleri tok ses çıkarır. */
const MADENI: readonly Nesne[] = ['anahtar', 'madeni-para'];
const sil = (a: Animation, e: Element) => void a.finished.then(() => e.remove(), () => e.remove());

/** Suyun yüzünde açılan halka (x: ortası, en: son genişliği, fon pikseli). */
export function halka(kok: HTMLElement, x: number, en = 220, gecikme = 0, sure = 730) {
  if (AZ_HAREKET) return;
  const iz = yer(document.createElement('i'), { x: x - en / 2, y: SU_YUZEYI + 4 - en * 0.083, w: en, h: en * 0.166 });
  iz.className = 'cm-yuzey-izi';
  kok.append(iz);
  sil(iz.animate([{ scale: '.2', opacity: 1 }, { scale: '1', opacity: 0 }], { duration: sure, delay: gecikme, easing: 'ease-out', fill: 'backwards' }), iz);
}
/** Su sıçraması; tabanı suyun yüzünde, boy 1 = bugünkü sıçrama. */
export function sicrama(kok: HTMLElement, x: number, boy = 1, gecikme = 0, egim = 0, arkada = false) {
  if (AZ_HAREKET) return;
  const w = 174 * boy, h = 123 * boy;
  const d = yer(parca('by-su-sicramasi', 'cm-sicrama'), { x: x - w / 2, y: SU_YUZEYI + 16 - h, w, h });
  d.style.transformOrigin = '50% 92%';
  // Sudan fırlayan eşyanın önünü kapatmasın: sıçrama eşyanın arkasında kalır.
  if (arkada) d.style.zIndex = '5';
  kok.append(d);
  sil(d.animate([
    { opacity: 0, scale: '.5 .25', rotate: '0deg' },
    { opacity: 1, scale: '1 1.08', rotate: egim + 'deg', offset: 0.34 },
    { opacity: 1, scale: '1.08 .84', rotate: egim + 'deg', offset: 0.6 },
    { opacity: 0, scale: '1.16 .4', rotate: egim + 'deg' },
  ], { duration: 560 + 190 * boy, delay: gecikme, easing: 'ease-out', fill: 'backwards' }), d);
}
/** Hava kabarcığı: (x, y)'den yüzeye salınarak çıkar, yüzeyde büyüyüp patlar ve küçük bir halka bırakır. */
function havaKabarcigi(kok: HTMLElement, x: number, y: number, boy: number, gecikme: number, sure: number, yan: number) {
  const b = yer(document.createElement('i'), { x: x - boy / 2, y: y - boy / 2, w: boy, h: boy });
  b.className = 'cm-kabarcik by-hava';
  kok.append(b);
  const yol = ((SU_YUZEYI + 8 - y) / boy) * 100, s = (yan / boy) * 100;
  const a = b.animate([
    { translate: '0% 0%', scale: '.3', opacity: 0 },
    { translate: s + '% ' + yol * 0.16 + '%', scale: '.85', opacity: 1, offset: 0.2 },
    { translate: -s * 0.7 + '% ' + yol * 0.55 + '%', scale: '.95', opacity: 1, offset: 0.58 },
    { translate: s * 0.3 + '% ' + yol + '%', scale: '1', opacity: 1, offset: 0.9 },
    { translate: s * 0.3 + '% ' + yol + '%', scale: '1.55', opacity: 0 },
  ], { duration: sure, delay: gecikme, easing: 'linear', fill: 'backwards' });
  sil(a, b);
  halka(kok, x + yan * 0.3, boy * 3.4, gecikme + sure * 0.88, 420);
}
/** Leğen ve içindeki su birlikte esner. */
function legenEsner(kok: HTMLElement) {
  if (AZ_HAREKET) return;
  for (const e of kok.querySelectorAll<HTMLElement>('.cm-legen-arka, .cm-su, .cm-su-zemini, .cm-legen-on')) {
    // Her katman kendi kutusunun yüzdesiyle değil, leğenin boyuyla oynar: aralarında boşluk açılmaz.
    const birim = (LEGEN.h / (parseFloat(e.style.height) * 9.41)) * 100;
    e.animate([
      { translate: '0 0' }, { translate: '0 ' + birim * 0.022 + '%', offset: 0.16 }, { translate: '0 ' + -birim * 0.018 + '%', offset: 0.42 },
      { translate: '0 ' + birim * 0.007 + '%', offset: 0.68 }, { translate: '0 0' },
    ], { duration: 520, easing: 'ease-out' });
  }
}
/** Suda duran öbür eşyalar dalgayla oynar: yakındaki önce ve daha çok. */
function komsularOynar(kok: HTMLElement, x: number, haric: HTMLElement, guc: number) {
  if (AZ_HAREKET) return;
  for (const e of kok.querySelectorAll<HTMLElement>('.cm-nesne.cm-yuzuyor')) {
    if (e === haric) continue;
    const ex = (parseFloat(e.style.left) + parseFloat(e.style.width) / 2) * 16.72, uzak = Math.abs(ex - x), yon = ex < x ? -1 : 1;
    const g = guc * Math.max(0.45, 1 - uzak / 900);
    e.animate([
      { translate: '0 0', rotate: '0deg' }, { translate: yon * 6 * g + '% ' + -26 * g + '%', rotate: yon * 13 * g + 'deg', offset: 0.28 },
      { translate: yon * 4 * g + '% ' + 9 * g + '%', rotate: -yon * 8 * g + 'deg', offset: 0.6 }, { translate: '0 0', rotate: '0deg' },
    ], { duration: 820, delay: uzak * 0.4, easing: 'ease-in-out' });
  }
}

/** Ağır eşya suya değdiği an. */
export function agirGiris(kok: HTMLElement, x: number, el: HTMLElement) {
  efekt('tasma', 0.55);
  sicrama(kok, x, 1.5);
  sicrama(kok, x - 120, 0.8, 70, -20);
  sicrama(kok, x + 120, 0.8, 70, 20);
  halka(kok, x, 300);
  halka(kok, x, 420, 150, 900);
  legenEsner(kok);
  komsularOynar(kok, x, el, 1);
}
/** Ağır eşya dibe vurduğu an: tok ses, eşya bir kez seker, içindeki hava kabarcık kabarcık çıkar. */
export async function dibeVurdu(kok: HTMLElement, n: Nesne, el: HTMLElement, x: number, y: number) {
  efekt(MADENI.includes(n) ? 'klank' : 'tak', 0.6);
  if (AZ_HAREKET) return;
  el.animate([
    { translate: '0 0', scale: '1 1' }, { translate: '0 2%', scale: '1.08 .9', offset: 0.15 }, { translate: '0 -9%', scale: '.97 1.04', offset: 0.45 },
    { translate: '0 0', scale: '1.04 .96', offset: 0.78 }, { translate: '0 0', scale: '1 1' },
  ], { duration: 460, easing: 'ease-out' });
  efekt('kabarcik', 0.8);
  // İri olanlar önce, eşyanın iki yanından ve tepesinden.
  ([[-40, 42, 0, 950, 14], [32, 56, 110, 1050, -16], [2, 32, 280, 900, 12], [-22, 48, 400, 1000, -13], [48, 30, 540, 880, 10], [-50, 28, 660, 860, 9], [12, 38, 780, 920, -12]] as const)
    .forEach(([dx, boy, gec, sure, yan]) => havaKabarcigi(kok, x + dx, y - 34, boy, gec, sure, yan));
  // Ceren sonucu eşya dibe oturunca söyler; kabarcıklar o konuşurken çıkmayı sürdürür.
  await bekle(360);
}
/** Yüzen eşya: su yukarı iter. Dalar, altında hava birikir, hop diye çıkar; halkaların ortasında sallanmaya başlar. */
export async function suItti(kok: HTMLElement, el: HTMLElement, x: number) {
  if (AZ_HAREKET) { efekt('blup'); el.classList.add('cm-yuzuyor'); return; }
  sicrama(kok, x, 0.85);
  halka(kok, x, 220);
  efekt('blup', 0.8);
  // Dalış: suyun yarısına kadar; derine inen eşya altındaki havayla yavaşlar.
  const dal = el.animate([
    { translate: '0 0', scale: '1 1', easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: '0 62%', scale: '1.05 .95', offset: 0.36, easing: 'cubic-bezier(.5,0,.8,.5)' },
    { translate: '0 -44%', scale: '.95 1.07', offset: 0.64, easing: 'ease-in-out' }, { translate: '0 12%', scale: '1.05 .95', offset: 0.84, easing: 'ease-in-out' },
    { translate: '0 0', scale: '1 1' },
  ], { duration: document.documentElement.dataset.hizli ? 1 : 1200 });
  const alt = SU_YUZEYI + NESNE_BOY * 0.95;
  ([[-52, 32, 80, 600, -8], [46, 38, 130, 620, 9], [-14, 44, 190, 660, 7], [22, 28, 260, 600, -7], [-70, 26, 340, 620, -10], [68, 30, 400, 640, 10]] as const)
    .forEach(([dx, boy, gec, sure, yan]) => havaKabarcigi(kok, x + dx, Math.min(alt, SU_TABANI - 20), boy, gec, sure, yan));
  efekt('kabarcik', 0.6);
  void bekle(610).then(() => {
    if (!el.isConnected) return;
    efekt('sek', 0.7);
    sicrama(kok, x, 1.35, 0, 0, true);
    komsularOynar(kok, x, el, 0.6);
  });
  void bekle(1010).then(() => { if (el.isConnected) { halka(kok, x, 260); halka(kok, x, 380, 130, 860); } });
  void dal.finished.then(() => el.classList.add('cm-yuzuyor'), () => undefined);
  // Sonuç sözü eşya yüzeye oturmaya başlarken gelir.
  await bekle(860);
}
/** Sıçrama çizimi ilk kullanımda takılmasın. */
export const tepkiOnYukle = () => { const u = cizim('by-su-sicramasi'); if (u) { const i = new Image(); i.src = u; void i.decode().catch(() => undefined); } };
