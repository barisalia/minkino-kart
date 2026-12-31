import {css,type Rgb} from './kase';
import {tuval,type Parca} from './sahne';
export function boyaCiz(g: CanvasRenderingContext2D, i: HTMLImageElement, r: Rgb) { const { width: w, height: h } = g.canvas; if (!i.naturalWidth) return; g.drawImage(i, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = css(r); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0, w, h); }
/** Tek renkli parçayı (damla, iz) çocuğun rengine boyar: beyaz çizilmiştir, siyah çizgisi kalır. */
export function boyali(p: Parca, r: Rgb) {
  const i = p.ic.querySelector('img')!; void i.decode().then(() => {
    const [c, g] = tuval(i.naturalWidth, i.naturalHeight, true); boyaCiz(g, i, r); c.style.width = '100%'; i.replaceWith(c);
  });
}
