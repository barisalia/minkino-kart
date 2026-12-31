import { geriDinle } from '../../../src/kabuk/yon';
import { anaMenuyeDon } from '../../../src/uygulama';
import { sus } from '../ses';

/**
 * Bekleme odasından açılan karne ve serbest muayene, ilk çizim yüklenmeden de
 * kapatılabilir. Kapanmış bir sahne geç yüklenip odanın üstüne yerleşemez.
 */
export function altEkran(geri: HTMLButtonElement, bitince?: () => void) {
  let kapandi = false;
  let birak: (() => void) | undefined;
  let once: (() => boolean) | undefined;
  function don() {
    if (kapandi || once?.()) return;
    kapandi = true;
    geri.disabled = true;
    dinlemeyiBirak();
    document.removeEventListener('keydown', tus);
    birak?.();
    sus();
    if (bitince) bitince();
    else anaMenuyeDon();
  }
  function tus(e: KeyboardEvent) {
    if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented) { e.preventDefault(); don(); }
  }
  const dinlemeyiBirak = geriDinle(() => { don(); return true; });
  geri.addEventListener('click', don);
  document.addEventListener('keydown', tus);
  return {
    geriOncesi(fn: () => boolean) { once = fn; },
    kur(baslat: () => () => void) {
      if (!kapandi && geri.isConnected) birak = baslat();
    },
  };
}
