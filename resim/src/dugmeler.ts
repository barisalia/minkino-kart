/** Köşedeki iki canlı düğme: ev ana menüye çıkar, dinle sözü tekrarlar. İşleri giris.ts verir; oyun hiç yüklenemezse ana.ts. */
import { canliDugme, canliDugmeSus } from '../../src/ui/canli-dugme';

export const ev = canliDugme('ev', { etiket: 'Ana ekran' }), dinle = canliDugme('dinle', { etiket: 'Tekrar dinle' });
ev.id = 'ev'; dinle.id = 'dinle';
/** Söz sürerken düğmeler kendiliğinden kıpırdamaz. */
export const sozSorusu = canliDugmeSus;
document.getElementById('oda')!.append(ev, dinle);
