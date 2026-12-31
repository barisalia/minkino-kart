/**
 * "Yan çevir" uyarısı: yatay çizilmiş tek sahneli oyunlarda (Boya Karıştır, Müzik Odası) cihaz dik tutulunca
 * oyunun üstüne gelir. Oyun yerinde kalır; `degisti` ile durur ve yatayda kaldığı yerden sürer.
 */
import cevirResmi from '../../assets/ortak/telefonu-cevir.webp?url';
import { ingilizce } from '../dil/tercih';
import { canliDugme } from './canli-dugme';
import './yan-cevir.css';

const sorgu = matchMedia('(orientation: portrait)');
/** Cihaz şu an dik mi tutuluyor? */
export const dikMi = () => sorgu.matches;
/** Yön her değiştiğinde çağrılır. */
export function yonDegisince(f: (dik: boolean) => void) { sorgu.addEventListener('change', () => f(sorgu.matches)); }
/** Yatay tutulunca (zaten yataysa hemen) çözülür. */
export function yatayOlunca(): Promise<void> {
  if (!sorgu.matches) return Promise.resolve();
  return new Promise((tamam) => {
    const bak = () => { if (!sorgu.matches) { sorgu.removeEventListener('change', bak); tamam(); } };
    sorgu.addEventListener('change', bak);
  });
}
/** Uyarıyı kurar. `eve`: köşedeki ev düğmesi, doğrudan ana menüye çıkar. */
export function yanCevir(eve: () => void): void {
  const kap = document.createElement('div'), img = new Image(), ev = canliDugme('ev', { etiket: ingilizce() ? 'Home' : 'Ana ekran' });
  kap.className = 'yan-cevir';
  img.className = 'yan-cevir-resim'; img.draggable = false; img.src = cevirResmi;
  img.alt = ingilizce() ? 'Turn your device sideways to play' : 'Oynamak için cihazı yan çevir';
  ev.classList.add('yan-cevir-ev'); ev.addEventListener('click', eve);
  kap.append(img, ev); document.body.append(kap);
}
