import { baglam, kanalDuzeyi, konus, konusuyor, sesYukle, sozDurumu } from '../ses';
import type { Iskelet } from '../vaka-kit/iskelet';
import { TEST_MODU } from '../../../src/ui/dom';
import { ingilizce } from '../../../src/dil';

// Giriş ve boşta kalma ipucu ortak kitten gelir. Onları da sonuna kadar dinle.
function kanalBosalinca(iptal: AbortSignal): Promise<void> {
  if (!konusuyor() || iptal.aborted) return Promise.resolve();
  return new Promise(bitir => {
    function kontrol() {
      if (!iptal.aborted && konusuyor()) return;
      sozDurumu.removeEventListener('degis', kontrol);
      iptal.removeEventListener('abort', kontrol);
      bitir();
    }
    sozDurumu.addEventListener('degis', kontrol);
    iptal.addEventListener('abort', kontrol);
  });
}

// Normal konuşma kanalında hız ayarı yok. Taklidi aynı çözülen kayıttan
// çal, ikinci taklidi kaynağın gerçek bitişinde başlat. Çıkışta ikisini de kes.
async function taklit(I: Iskelet, ad: string, hiz: number) {
  if (TEST_MODU && !location.search.includes('sesli')) return;
  if (ingilizce()) return konus(ad);
  const kayit = await sesYukle(ad);
  if (!kayit || !I.calisiyor() || !kanalDuzeyi('konusma')) return;
  const c = baglam(), kaynak = c.createBufferSource(), ses = c.createGain();
  kaynak.buffer = kayit;
  kaynak.playbackRate.value = hiz;
  ses.gain.value = .72 * kanalDuzeyi('konusma');
  kaynak.connect(ses).connect(c.destination);
  await new Promise<void>(bitir => {
    const dur = () => kaynak.stop();
    I.iptal.addEventListener('abort', dur, { once: true });
    kaynak.onended = () => {
      I.iptal.removeEventListener('abort', dur);
      kaynak.disconnect(); ses.disconnect(); bitir();
    };
    kaynak.start();
  });
}

export function konusmaSirasi(I: Iskelet) {
  let sira = Promise.resolve(), sonKino = 'kp-yavas', taklitte = false;
  const ekle = (is: () => Promise<void>) => {
    sira = sira.then(async () => {
      await kanalBosalinca(I.iptal);
      if (I.calisiyor()) await is();
    });
    return sira;
  };
  return {
    soyle: (ad: string, gerekli = () => true) => ekle(async () => {
      if (!gerekli()) return;
      await konus(ad, () => { if (ad.startsWith('kp-')) sonKino = ad; });
    }),
    tekrarla: (baslat: () => void, bitir: () => void) => {
      if (taklitte) return;
      const ad = sonKino;
      taklitte = true;
      void ekle(async () => {
        baslat();
        await taklit(I, ad, 1.45);
        if (!I.calisiyor()) return;
        await taklit(I, ad, 1.5);
        if (I.calisiyor()) bitir();
      }).finally(() => { taklitte = false; });
    },
    taklitte: () => taklitte,
    bitince: () => sira,
  };
}
