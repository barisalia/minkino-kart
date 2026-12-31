import './ipucu-eli.css';
import el from '../../assets/ingilizce/ui/el.webp?url';

// Bütün uygulamanın ortak eli (14 Aralık, ikinci tur): hoplama bir saniye sürüyor, gözü başka yerde olan küçük çocuk
// kaçırıyordu; sürüklenecek parçanın nereye gideceği de hiç görünmüyordu. El, çocuk dokunana kadar yerinde kalır.
type Hedef = { getBoundingClientRect(): DOMRect };
/** `nereye` varsa el parçayı oraya taşır gibi gider. `izle` verilirse o noktanın peşinden yürür (yazılan çizginin ucu). */
export type ElYeri = { nereden: Hedef; nereye?: Hedef | null } | { izle: Element };

const UC_X = .42, UC_Y = 96 / 315, BOY = 1.41;
let resim: HTMLImageElement | undefined, hareket: Animation | undefined, kare = 0, sonYer: ElYeri | undefined;

export function elSakla() {
  sonYer = undefined;
  hareket?.cancel(); hareket = undefined;
  if (kare) { cancelAnimationFrame(kare); kare = 0; }
  if (resim) resim.hidden = true;
}
/** Tuval üstündeki bir nokta gibi öğesi olmayan hedefler için. */
export const nokta = (x: number, y: number): Hedef => ({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0) });

const gorunur = (h: Hedef) => {
  if (h instanceof Element && (!h.isConnected || (h instanceof HTMLButtonElement && h.disabled) || h.getClientRects().length === 0)) return false;
  return true;
};
export function elGoster(yer: ElYeri) {
  // Aynı yer yeniden istenirse el işine devam eder, baştan başlamaz.
  if (sonYer && 'nereden' in sonYer && 'nereden' in yer && sonYer.nereden === yer.nereden && sonYer.nereye === yer.nereye) return;
  if (sonYer && 'izle' in sonYer && 'izle' in yer && sonYer.izle === yer.izle) return;
  elSakla();
  if (!resim) {
    resim = new Image();
    resim.className = 'ipucu-eli'; resim.src = el; resim.alt = ''; resim.draggable = false;
    resim.setAttribute('aria-hidden', 'true');
    for (const olay of ['pointerdown', 'keydown']) document.addEventListener(olay, elSakla, true);
  }
  if (!resim.isConnected) document.body.append(resim);
  sonYer = yer;
  oynat();
}
function oynat() {
  const yer = sonYer, r = resim;
  if (!yer || !r) return;
  const ana = 'izle' in yer ? yer.izle : yer.nereden;
  if (!gorunur(ana)) { elSakla(); return; }
  hareket?.cancel(); hareket = undefined;
  r.hidden = false;
  const en = r.offsetWidth;
  // Parmak, hedefin ortasının biraz altına basar: üstündeki harf ve resim açık kalır.
  const uc = (h: Hedef, pay = .66) => { const k = h.getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height * pay]; };
  const konum = ([x, y]: number[]) => (x - en * UC_X) + 'px ' + (y - en * UC_Y) + 'px';
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('izle' in yer) {
    r.classList.toggle('ustten', false);
    const yuru = () => {
      if (sonYer !== yer) return;
      if (!gorunur(yer.izle)) { elSakla(); return; }
      r.style.translate = konum(uc(yer.izle, .5));
      kare = requestAnimationFrame(yuru);
    };
    yuru();
    return;
  }
  let a = uc(yer.nereden);
  // Hedef ekranın en altındaysa el kesilmesin diye yukarıdan uzanır; o zaman ucu üst kenara değer, harf açık kalır.
  const ustten = a[1] + en * BOY * .8 > innerHeight;
  r.classList.toggle('ustten', ustten);
  if (ustten) a = uc(yer.nereden, .2);
  const ilk = konum(a);
  if (yer.nereye && gorunur(yer.nereye)) {
    const son = konum(uc(yer.nereye));
    hareket = r.animate([
      { translate: ilk, opacity: 0 }, { translate: ilk, opacity: 1, offset: .12 }, { translate: ilk, scale: '.9', offset: .24 },
      { translate: son, scale: '.9', opacity: 1, offset: .78 }, { translate: son, scale: '1', opacity: 0 },
    ], { duration: azHareket ? 4200 : 2100, easing: 'ease-in-out', fill: 'both' });
  } else {
    hareket = r.animate([
      { translate: ilk, scale: '1' }, { translate: ilk, scale: '.86', offset: .35 }, { translate: ilk, scale: '1', offset: .7 }, { translate: ilk, scale: '1' },
    ], { duration: azHareket ? 4000 : 1000, easing: 'ease-in-out', fill: 'both' });
  }
  hareket.onfinish = oynat;
}
