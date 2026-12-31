/**
 * Kayan listenin altında devam varken görünen çizilmiş "aşağı" düğmesi (küçük telefon: kart ya da satır ekranın altında
 * kalınca devamı olduğu belli değildi, 25 Aralık). Dokununca liste kayar; sona gelince düğme kaybolur.
 * Yer: `kap` içinde; görünüşü çağıran ekranın css'inde (.kaydirma-ipucu). Liste taşınca `kap` .kayar sınıfını alır ve onu
 * korur (düğmeye ayrılan pay taşmayı bitirse bile düzen gidip gelmez).
 */
import yuvarlakYesil from '../../assets/ortak/dugme/yuvarlak-yesil.webp?url';
import okIsaret from '../../assets/ortak/dugme/isaret/ok.webp?url';
import { cevir } from '../dil/tercih';
import { h } from './dom';
import './kaydirma-ipucu.css';

export function kaydirmaIpucu(liste: HTMLElement, kap: HTMLElement): () => void {
  const dugme = h(
    'button.kaydirma-ipucu',
    { type: 'button', 'aria-label': cevir('Aşağı kaydır', 'Scroll down'), hidden: true },
    h('img.ki-zemin', { src: yuvarlakYesil, alt: '', draggable: 'false' }),
    h('img.ki-ok', { src: okIsaret, alt: '', draggable: 'false' }),
  );
  dugme.addEventListener('click', () => liste.scrollBy({ top: Math.round(liste.clientHeight * 0.8), behavior: 'smooth' }));
  const bak = () => {
    const tasan = liste.scrollHeight - liste.clientHeight;
    if (tasan > 12) kap.classList.add('kayar');
    dugme.hidden = tasan <= 12 || liste.scrollTop >= tasan - 12;
  };
  liste.addEventListener('scroll', bak, { passive: true });
  const izle = new ResizeObserver(bak);
  izle.observe(liste);
  for (const c of liste.children) izle.observe(c);
  kap.append(dugme);
  return () => { izle.disconnect(); dugme.remove(); };
}
