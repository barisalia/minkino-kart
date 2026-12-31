export type Dil = 'tr' | 'en';
export const DIL_ANAHTARI = 'minkino-dil';

export function dilOku(): Dil {
  try {
    return localStorage.getItem(DIL_ANAHTARI) === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
}

// Bir sayfanın metinleri, sesleri ve oyun verileri aynı dilde kalmalı.
const dil = dilOku();
export const ingilizce = () => dil === 'en';
export const cevir = (tr: string, en: string) => ingilizce() ? en : tr;

export function dilSec(yeni: Dil) {
  if (yeni === dil) return;
  localStorage.setItem(DIL_ANAHTARI, yeni);
  sessionStorage.removeItem('minkino-menu-bolum');
  location.reload();
}

// Geri tuşu, dil değişmeden önceki oyunu tarayıcı önbelleğinden getirebilir.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('pageshow', e => {
    if (e.persisted && dilOku() !== dil) location.reload();
  });
}
