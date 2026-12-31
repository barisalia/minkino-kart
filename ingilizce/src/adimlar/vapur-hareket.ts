import { h } from '../../../src/ui/dom';
import { cizim } from '../kit';
import { hayvanKaresi } from '../varlik';
import type { Yasam } from './ortak';

// P38'in duran pozundaki saydam alt pay. Dört kare de aynı tuvalde oynar.
const TABAN: Record<string, number> = { rabbit: 10, goat: 10, chicken: 5, fox: 10, frog: 5, owl: 10, bear: 10, squirrel: 10, hedgehog: 10,
  calf: 10, puppy: 10, duckling: 10, lamb: 10, chick: 10, foal: 10, kitten: 10 };
export const poz = (id: string, i: number) => hayvanKaresi(id, i)!;

export function figur(id: string) {
  const img = h('img', { src: poz(id, 0), alt: '', draggable: 'false' });
  img.style.setProperty('--pati-payi', (TABAN[id] ?? 0) + '%');
  // ezilme ve uzama patilerin bastığı çizgiden olur
  img.style.transformOrigin = '50% ' + (100 - (TABAN[id] ?? 0)) + '%';
  return img;
}

/** Son sefer: dalgacıklar kıyıdan bağımsız akar; iki kıyı arasını geçit çizimi doldurur (ufku ve rıhtımı iki resimle aynı yükseklikte). */
export function sonSeferSuyu(tekne: HTMLElement, son: boolean) {
  if (son) tekne.before(h('span.ing-vapur-gecit', { 'aria-hidden': 'true' }, cizim('oyun/vapur/gecit')));
  if (!tekne.parentElement?.querySelector('.ing-vapur-su')) {
    tekne.before(h('span.ing-vapur-su', { 'aria-hidden': 'true' }, cizim('oyun/vapur/dalga-0'), cizim('oyun/vapur/dalga-1'), cizim('oyun/vapur/dalga-2')));
  }
}

// object-fit:contain geniş gövdelerde eni, uzun gövdelerde boyu sınırlıyor.
function tuvalBoyu(kutu: DOMRect, img: HTMLImageElement) {
  return img.naturalWidth ? Math.min(kutu.height, kutu.width * img.naturalHeight / img.naturalWidth) : kutu.height;
}

/** İki pati konumu arasında, tepe noktası yüksek olan yüzeyin biraz üstünde kalan balistik yay. */
function ucusYolu(dx: number, dy: number, tasima: {x:number; y:number}, olcek: number, pay: number) {
  const fark = dy - tasima.y;
  const cikis = Math.sqrt(pay + Math.max(0, -fark));
  const inis = Math.sqrt(pay + Math.max(0, fark));
  const yay = (cikis + inis) ** 2;
  return Array.from({length: 13}, (_, i) => {
    const t = i / 12;
    const x = tasima.x + (dx - tasima.x) * t;
    const y = tasima.y + fark * t - yay * t * (1 - t);
    return { transform: `translate(${x}px,${y}px) scale(${1 + (olcek - 1) * t})` };
  });
}

function guverteTepkisi(tekne: HTMLElement, yer: DOMRect, agir: boolean, biniyor: boolean, ms: number) {
  const govde = tekne.getBoundingClientRect();
  const kol = (yer.left + yer.width / 2 - govde.left) / govde.width - .5;
  const yuk = (agir ? 1 : .65) * (biniyor ? 1 : -1);
  const salin = (k: number) => `translateY(${2.5 * yuk * k}%) rotate(${2 * kol * yuk * k}deg)`;
  tekne.animate([
    { transform: salin(0) }, { transform: salin(1), offset: .27 },
    { transform: salin(-.32), offset: .67 }, { transform: salin(0) },
  ], {duration: ms, easing:'ease-in-out'});
}

/** Ayakta, çömelik, havada, inişte: gövdenin tuvale göre boyu (yüzde; çizimlerden ölçüldü). */
const BOYLAR: Record<string, readonly [number, number, number, number]> = {
  duck: [100, 78, 96, 93], cat: [100, 94, 93, 100], dog: [100, 96, 96, 100], rabbit: [80, 63, 76, 70], sheep: [100, 88, 95, 95],
  goat: [80, 68, 78, 73], chicken: [90, 78, 85, 80], cow: [100, 97, 94, 100], fox: [75, 61, 72, 67], frog: [90, 71, 90, 82],
  owl: [80, 71, 78, 80], bear: [74, 59, 74, 66], squirrel: [80, 71, 77, 77], hedgehog: [63, 55, 62, 59],
};
const boylari = (id: string) => BOYLAR[id] ?? [100, 90, 100, 95];
const sakinMi = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Pozu patiler yerinden oynamadan değiştirir: eski poz yarı yola kadar ezilir (ya da uzar), yeni poz aynı boydan başlayıp
 * kendi boyuna açılır. Böylece değişim karesinde baş yer değiştirmez (14 Aralık 2026, "uçan kareler").
 */
async function pozaGec(y: Yasam, img: HTMLImageElement, id: string, eski: number, yeni: number, ms: number): Promise<boolean> {
  if (sakinMi()) { img.src = poz(id, yeni); return y.acik; }
  const boy = boylari(id), r = Math.sqrt(boy[yeni] / boy[eski]);
  const ilk = img.animate([{ scale: `${1 / Math.sqrt(r)} ${r}` }], { duration: ms * .45, easing: 'ease-in', fill: 'forwards' });
  await ilk.finished.catch(() => {});
  if (!y.acik) return false;
  img.src = poz(id, yeni);
  const son = img.animate([{ scale: `${Math.sqrt(r)} ${1 / r}` }, { scale: '1 1' }], { duration: ms * .55, easing: 'cubic-bezier(.2,.8,.4,1)' });
  ilk.cancel();
  await son.finished.catch(() => {});
  return y.acik;
}

/** Yerinde sevinç: çömelir, zıplar, yumuşak iner. */
export async function sevin(y: Yasam, id: string, kutu: HTMLElement): Promise<void> {
  const img = kutu.querySelector('img');
  if (!img || sakinMi()) return;
  kutu.classList.remove('ing-vapur-nefes');
  if (!(await pozaGec(y, img, id, 0, 1, 170))) return;
  const ms = 430, tepe = kutu.offsetHeight * .3;
  img.src = poz(id, 2);
  havadaEsne(img, id, ms);
  const anim = kutu.animate(Array.from({ length: 13 }, (_, i) => ({ transform: `translateY(${-4 * tepe * (i / 12) * (1 - i / 12)}px)` })), { duration: ms });
  await anim.finished.catch(() => {});
  if (!y.acik) return;
  await inis(y, img, id, 110);
  kutu.classList.add('ing-vapur-nefes');
}

/** Havalanırken çömelik boydan uzar, inerken toparlanır. */
function havadaEsne(img: HTMLImageElement, id: string, ms: number) {
  const boy = boylari(id), alt = boy[1] / boy[2];
  img.animate([
    { scale: `${1 / Math.sqrt(alt)} ${alt}` }, { scale: '.97 1.05', offset: .24 }, { scale: '1 1', offset: .55 }, { scale: '.98 1.03' },
  ], { duration: ms, easing: 'linear' });
}

/** Patiler değince ezilir, sonra ayağa kalkar. */
async function inis(y: Yasam, img: HTMLImageElement, id: string, bekle: number): Promise<boolean> {
  img.src = poz(id, 3);
  const boy = boylari(id), ust = boy[2] / boy[3];
  img.animate([{ scale: `${1 / Math.sqrt(ust)} ${ust}` }, { scale: '1.07 .9', offset: .4 }, { scale: '1 1' }], { duration: bekle + 60, easing: 'ease-out' });
  if (!(await y.dur(bekle + 60))) return false;
  return pozaGec(y, img, id, 3, 0, 170);
}

/** İskele ve güverte arasında aynı patiyi esas al. Hedef, iniş karesine kadar saklı durur. */
export async function yolcuAtla(y: Yasam, id: string, nereden: HTMLElement, nereye: HTMLElement, tasima = { x: 0, y: 0 }, tekne?: HTMLElement) {
  const img = nereden.querySelector('img')!;
  const hedef = nereye.querySelector('img')!;
  const eski = nereden.getBoundingClientRect(), yeni = nereye.getBoundingClientRect();
  const boy = tuvalBoyu(eski, img);
  const olcek = tekne ? tuvalBoyu(yeni, img) / boy : yeni.height / eski.height;
  const dx = yeni.x + yeni.width / 2 - eski.x - eski.width / 2;
  const dy = yeni.bottom - eski.bottom;
  // Arşivdeki yan pozlar sola bakar. Yolcu güverteye de kıyıya da yol aldığı yöne bakarak iner.
  const ayna = id !== 'frog' && dx > 4 ? 'scaleX(-1)' : '';
  const sakin = sakinMi();
  const suruklendi = tasima.x !== 0 || tasima.y !== 0;
  nereden.classList.remove('ing-vapur-nefes');
  const donuyor = !sakin && !suruklendi && ayna !== img.style.transform;
  if (donuyor) {
    // Dönüş: incelip öbür yana açılır, bir karede ters dönmez.
    const incel = img.animate([{ scale: '.12 1.02' }], { duration: 70, easing: 'ease-in', fill: 'forwards' });
    await incel.finished.catch(() => {});
    if (!y.acik) return false;
    img.style.transform = ayna;
    const acil = img.animate([{ scale: '.12 1.02' }, { scale: '1 1' }], { duration: 90, easing: 'ease-out' });
    incel.cancel();
    await acil.finished.catch(() => {});
    if (!y.acik) return false;
  }
  img.style.transform = ayna;
  hedef.style.transform = ayna;
  const agir = id === 'cow' || id === 'bear';
  const sicrayan = id === 'rabbit' || id === 'frog';
  const sure = sicrayan ? 480 : agir ? 600 : 540;
  nereden.style.transform = 'translate(' + tasima.x + 'px,' + tasima.y + 'px)';
  if (!suruklendi) {
    if (!(await pozaGec(y, img, id, 0, 1, 180))) return false;
    if (!(await y.dur(sakin ? 20 : agir ? 90 : 50))) return false;
  }
  img.src = poz(id, 2);
  const sureMs = sakin ? 1 : suruklendi ? 300 : sure;
  const biniyor = tekne?.contains(nereye);
  if (!sakin && !suruklendi) havadaEsne(img, id, sureMs);
  // Havadaki pozun patisi tuvalin %4–7 üstünde. Kalkışta ve inişte patiler yüzeye değsin diye bu pay geri alınır.
  const alttan = TABAN[id] === 10 ? 17 : TABAN[id] === 5 ? 10 : ['duck','cat','dog'].includes(id) ? 4 : 5;
  img.style.translate = '0 ' + (tekne ? boy * alttan / 100 + 'px' : 'var(--pati-payi)');
  if (tekne) {
    nereden.classList.add('ing-vapur-ucusta');
    nereye.classList.add('ing-vapur-yaklasiyor');
    nereye.style.setProperty('--ucus', sureMs + 'ms');
    if (!sakin && !biniyor) guverteTepkisi(tekne, eski, agir, false, sureMs - 30);
  }
  const pay = eski.height * (suruklendi ? .08 : sicrayan ? .4 : agir ? .2 : .3);
  const anim = nereden.animate(ucusYolu(dx, dy, tasima, olcek, pay), { duration: sureMs, easing: 'linear', fill: 'forwards' });
  await anim.finished.catch(() => {});
  if (!y.acik) return false;
  // Yolcu indiği karede yer değiştirir: önce hedef görünür, aynı karede uçan gizlenir.
  hedef.src = poz(id, 3);
  nereye.style.visibility = '';
  nereden.hidden = true;
  anim.cancel();
  if (tekne) {
    nereye.classList.remove('ing-vapur-yaklasiyor');
    if (!sakin && biniyor) guverteTepkisi(tekne, yeni, agir, true, agir ? 560 : 460);
  }
  if (sakin) { hedef.src = poz(id, 0); return y.acik; }
  if (!(await inis(y, hedef, id, agir ? 150 : 110))) return false;
  nereye.classList.add('ing-vapur-nefes');
  return true;
}
