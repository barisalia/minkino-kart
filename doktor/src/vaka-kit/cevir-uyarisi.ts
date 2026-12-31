// Minik Doktor · dik ekranda "yan çevir" uyarısı (uygulamanın öbür oyunlarındaki işaret). Bilerek hafif: açılış katmanı
// (klinik/acilis.ts) onu ağır modüllerden önce gösterir; yoksa dik tablette ilk saniyede yarım bir oda parlayıp geçiyordu.
import './cevir-uyarisi.css';
import telefonYatir from '../../../assets/doktor/oda/telefon-yatir.webp?url';
import { cevir } from '../../../src/dil/tercih';

/** Bir kez eklenir; görünüşü cevir-uyarisi.css (iPad) ve vaka.css'te (telefon). */
export function cevirUyarisi(kok: HTMLElement): void {
  if (document.querySelector('.vk-cevir')) return;
  const c = document.createElement('div');
  c.className = 'vk-cevir';
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', cevir('Oynamak için yan çevir', 'Turn sideways to play'));
  c.append(Object.assign(new Image(), { src: telefonYatir, alt: '' }));
  kok.after(c);
}
