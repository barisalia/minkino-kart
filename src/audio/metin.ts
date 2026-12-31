import { cevir, ingilizce } from '../dil/tercih';
import metinler from '../../content/metinler.json';

export type MetinAnahtari = keyof typeof metinler;
const en: Record<MetinAnahtari, string | string[]> = {
  acilis: 'Hi! Let’s play!', yas_sor: 'How old are you?', yas_secildi: '{yas} years old! Great!',
  menu_bolumleri: ['Activities', 'Books', 'Games'], tema_sor: 'Choose a pack!', tema_kilitli: 'Collect {kalan} more cards!',
  tema_abonelik: 'This pack is part of Premium.', tema_basla: '{tema}! Here we go!',
  dogru: ['Well done!', 'Great!', 'Great job!', 'Bravo!', 'Very good!', 'Yes!', 'Amazing!'],
  tekrar_dene: ['Try again!', 'Look again!', 'Almost!', 'Let’s try again!'],
  ipucu_genel: 'Look at the glowing card!', eslestir_ipucu: 'Drag the card!',
  hafiza_eslesti: ['You found it!', 'A match!', 'Super!'], hafiza_bitti: 'You found them all!',
  hafiza_oyunu: 'Memory Match!', hafiza_sor: 'Find the matching cards!', say_dogru: '{sayi}!',
  tur_sonu: ['You played so well!', 'What a great round!', 'You did it!'], yildiz: '{yildiz} stars!',
  yeni_kartlar: 'New cards in your album!', tema_acildi: 'You unlocked {tema}!',
  album: 'This is your album!', album_bos: 'Play to collect more cards!', album_gri: 'You haven’t found this card yet.',
  kilit_cocuk: 'Ask a grown-up to unlock this.',
  yukleniyor: 'Getting ready',
};
export const seciliMetinler = ingilizce() ? en : metinler;

const TR_SAYILAR = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];
export const kaynakSayiAdi = (n: number) => TR_SAYILAR[n] ?? String(n);
const SAYI_ADLARI = ingilizce() ? ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'] : TR_SAYILAR;
export const sayiAdi = (n: number) => SAYI_ADLARI[n] ?? String(n);

/** metinler.json'dan bir cümle (dizi ise rastgele biri), {degisken} yerine konur. */
export function metin(anahtar: MetinAnahtari, degiskenler: Record<string, string | number> = {}): string {
  if (ingilizce()) {
    if (anahtar === 'yildiz' && degiskenler.yildiz === 'one') return 'One star!';
    if (anahtar === 'tema_kilitli' && degiskenler.kalan === 1) return 'Collect one more card!';
  }
  const v = seciliMetinler[anahtar];
  let s = Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  for (const [k, d] of Object.entries(degiskenler)) s = s.replaceAll(`{${k}}`, String(d));
  return s;
}

export function buyukHarfBas(s: string): string {
  return s.charAt(0).toLocaleUpperCase(cevir('tr', 'en')) + s.slice(1);
}
