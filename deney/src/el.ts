import './el.css';
import { bekleyenEl, type ElYeri } from '../../matematik/src/bekleyen-el';

/** Deneylerin bekleyen eli: 4 saniye. Hedef ekranın altındaysa el kesilmesin diye yukarıdan uzanır. */
export function deneyEli(yer: () => ElYeri | null | undefined) {
  return bekleyenEl(document.body, () => {
    const y = yer();
    const r = y?.nereden?.getBoundingClientRect();
    if (r) {
      // Elin eni bekleyen-el.css ile aynı; parmak ucundan bileğe boyu eninin 1,41 katı.
      const en = Math.min(104, Math.max(52, innerWidth * 0.074));
      const altta = r.top + r.height * 0.72 + en * 1.41 > innerHeight;
      for (const el of document.querySelectorAll('.bekleyen-el')) el.classList.toggle('el-ustten', altta);
      // Yukarıdan uzanan elin ucu hedefin üst kenarına değer, hedefin resmi açık kalır.
      if (altta && y) {
        const asil = y.nereden!;
        const kayik = { getBoundingClientRect: () => { const k = asil.getBoundingClientRect(); return new DOMRect(k.left, k.top - k.height * 0.5, k.width, k.height); } };
        return { ...y, nereden: kayik as Element };
      }
    }
    return y;
  }, 4000);
}
