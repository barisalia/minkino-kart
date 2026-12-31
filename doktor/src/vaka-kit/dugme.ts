// Minik Doktor'un ev, geri ve yeniden düğmesi: Astra'nın ortak takımı (assets/ortak/dugme). Yuvarlak, kontur ve gölge çizimdedir.
import ev from '../../../assets/ortak/dugme/ev.webp?url';
import geri from '../../../assets/ortak/dugme/geri.webp?url';
import yeniden from '../../../assets/ortak/dugme/yeniden-dene.webp?url';
import './dugme.css';

const resim = (adres: string) => `<img class="dr-dugme" src="${adres}" alt="" draggable="false">`;
/** Yalnız ana menüye çıkan düğme (bekleme odası); hastadan odaya dönen düğme geri okudur */
export const EV_DUGMESI = resim(ev);
export const GERI_DUGMESI = resim(geri);
export const YENIDEN_DUGMESI = resim(yeniden);
/** Vaka sonundaki büyük yeniden oyna düğmesi: boyu sahneyle ölçeklenir, yalnız resmin adresi kullanılır */
export const TEKRAR_DUGMESI = yeniden;
