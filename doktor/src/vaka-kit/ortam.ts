// Minik Doktor · vaka içi oda sesi (KALITE-KURALLARI: 1 sn'den uzun sessizlik yok). Bekleme odasının dikişsiz saat tıkırtısı
// (kl-oda-ortam, −36,6 LUFS) vakada da çok kısık çalar; ara sıra uzaktan bir kuş (kl-kus). Sahne sayfadan kalkınca, uygulama arka
// plandayken ya da dikey telefonda ("yan çevir") susar. Müzik değil; yeni ses yok (bekleme odasının sesleri).
import { dongu, efekt } from '../ses';
import { DIKEY_SORGU } from './yerlesim';
import { muzikDongusu } from '../muzik';

/** konuşmanın (−14 LUFS) çok altında; bekleme odasındakinden biraz kısık */
export const VAKA_ORTAM_KAZANC = 0.45;
export const VAKA_KUS_ARASI = [11000, 20000] as const;

/** sahne kalktığında kendiliğinden durur; dönen işlev elle durdurur */
export function vakaOrtami(sahne: HTMLElement): () => void {
  const dikey = matchMedia(DIKEY_SORGU);
  let dur: (() => void) | null = null, bitti = false, sonrakiKus = performance.now() + 7000;
  const kare = (an: number) => {
    if (bitti) return;
    if (!sahne.isConnected && sahne.dataset.ortamBasladi) { durdur(); return; }
    if (sahne.isConnected) sahne.dataset.ortamBasladi = '1';
    const iste = sahne.isConnected && !document.hidden && !dikey.matches;
    if (iste && !dur) { const a = dongu('kl-oda-ortam', VAKA_ORTAM_KAZANC, 1.2), b = muzikDongusu('dr-muayene'); dur = () => { a(); b(); }; }
    else if (!iste && dur) { dur(); dur = null; }
    if (iste && an >= sonrakiKus) { sonrakiKus = an + VAKA_KUS_ARASI[0] + Math.random() * (VAKA_KUS_ARASI[1] - VAKA_KUS_ARASI[0]); efekt('kl-kus', 0.6 + Math.random() * 0.25, 0.9 + Math.random() * 0.25); }
    requestAnimationFrame(kare);
  };
  function durdur() { bitti = true; dur?.(); dur = null; }
  requestAnimationFrame(kare);
  return durdur;
}
