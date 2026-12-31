// Resim dersi girişi: mağaza uygulamasında kilitliyse abonelik ekranı, değilse oyun (Müzik Odası ile aynı akış).
import { kilitli } from '../../src/engine/erisim';
import { anaMenuyeDon } from '../../src/uygulama';
import { sayfaAcildi } from '../../src/ui/gecis';
import { canliDugmeDegistir } from '../../src/ui/canli-dugme';
import { dinle, ev } from './dugmeler';

async function basla() {
  if (kilitli('resim')) {
    const oda = document.getElementById('oda')!, katman = document.createElement('div');
    oda.replaceChildren(); katman.className = 'mk-kok mk-kilit-katmani'; document.body.append(katman); sayfaAcildi();
    try {
      const [, ekran] = await Promise.all([import('../../src/abonelik/kilit'), import('../../src/abonelik/ekran')]);
      if (await ekran.kilitliIcerik(katman) && !kilitli('resim')) return location.reload();
    } finally { katman.remove(); }
    return anaMenuyeDon();
  }
  await (await import('./bahce')).bahceAc();
  sessionStorage.removeItem(DENEME);
}
/** Yarım kalan yükleme iki kez kendiliğinden yeniden denenir; yine olmazsa ev düğmesinin yanında yeniden yükle kalır. */
const DENEME = 'resim-deneme';

void basla().catch((hata) => {
  console.error('Resim dersi yüklenemedi', hata); const kac = +(sessionStorage.getItem(DENEME) ?? 0); if (kac < 2) { sessionStorage.setItem(DENEME, String(kac + 1)); return void window.setTimeout(() => location.reload(), 500 + kac * 1200); }
  sessionStorage.removeItem(DENEME); sayfaAcildi();
  ev.onclick = () => anaMenuyeDon(); canliDugmeDegistir(dinle, 'yeniden', 'Yeniden yükle'); dinle.onclick = () => location.reload();
});
