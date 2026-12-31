/**
 * "Artık Premium'sun!" kutlaması: Premium yeni açılınca bir kez, tam ekran. Ne zaman gösterileceğine src/engine/erisim.ts
 * karar verir (yeniAcildiMi); burada yalnız gösterilir ve işaret silinir.
 * - Satın alma ve sayfa açıkken kullanılan hediye kodu: Premium sayfası (ekran.ts) açar.
 * - Hediye koduyla dışarıdan gelen: ana menü açılınca (uygulama/src/main.ts → kutlamaDene).
 */
import '../styles/ana.css';
import './abonelik.css';
import { efekt } from '../audio/ses';
import { kutlamaBekliyorMu, kutlamaGosterildi } from '../engine/erisim';
import { h, sure } from '../ui/dom';
import { konfetiPatlat } from '../ui/konfeti';
import { dokunusKorumasi } from './koruma';
import { ekipFotografi } from './kahraman';
import { vitrin } from './vitrin';

/** Kutlamayı açar; "Haydi oynayalım" denince (ya da geri tuşuyla) kapanır */
export function kutlamaAc(kok: HTMLElement): Promise<void> {
  kutlamaGosterildi();
  return new Promise((coz) => {
    const zamanlar: number[] = [];
    const basla = h('button.od-genis.kt-basla', { type: 'button' }, 'Haydi oynayalım');
    const el = h(
      'div.kt-perde.yeni',
      { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'kt-baslik' },
      h(
        'div.kt-ic',
        {},
        ekipFotografi(),
        h(
          'div.kt-yazi',
          {},
          h('h1.kt-baslik', { id: 'kt-baslik', tabindex: '-1' }, 'Artık Premium’sun!'),
          h('p.kt-alt', {}, 'Bütün oyunlar, hikâyeler ve çizgi filmler açıldı.'),
          vitrin('kt-kapaklar'),
          basla,
        ),
      ),
    );
    let bitti = false;
    const kapat = () => {
      if (bitti) return;
      bitti = true;
      document.removeEventListener('keydown', klavye, true);
      zamanlar.forEach(clearTimeout);
      el.classList.add('cikiyor');
      window.setTimeout(() => el.remove(), sure(250));
      coz();
    };
    // Esc ve Android geri tuşu yalnız kutlamayı kapatır (altındaki Premium sayfası kendi kapanır)
    const klavye = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      kapat();
    };
    document.addEventListener('keydown', klavye, true);
    basla.addEventListener('click', () => {
      efekt.secim();
      kapat();
    });
    dokunusKorumasi(el);
    kok.append(el);
    el.querySelector<HTMLElement>('.kt-baslik')?.focus({ preventScroll: true });
    efekt.konfeti();
    const patla = (x: number, y: number) => konfetiPatlat(el, innerWidth * x, innerHeight * y, 60);
    patla(0.5, 0.3);
    zamanlar.push(window.setTimeout(() => patla(0.15, 0.4), 500), window.setTimeout(() => patla(0.85, 0.4), 950));
  });
}

/** Bekleyen kutlama varsa ve ekranda başka pencere yoksa gösterir (ana menü) */
export function kutlamaDene(kok: HTMLElement): void {
  if (!kutlamaBekliyorMu() || document.querySelector('.ab-perde, .kt-perde, .ym-yas-katman, .ik-perde')) return;
  void kutlamaAc(kok);
}
