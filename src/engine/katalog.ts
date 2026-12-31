import kartlarJson from '../../content/kartlar.json';
import temalarJson from '../../content/temalar.json';
import type { IcerikDosyasi, Kart, KartGirdi, KartRef, Soru, Tema, Yas } from './types';

import { ingilizce } from '../dil/tercih';
import { ingilizceSoru, kartMetni } from '../dil/kartlar';

const kaynak = (kartlarJson as { kartlar: Kart[] }).kartlar;
const temalar = (temalarJson as { temalar: Tema[] }).temalar;
const kullan = (k: { tema: string }) => k.tema !== 'harfler';
export const KARTLAR: Kart[] = ingilizce()
  ? kaynak.filter(kullan).map(k => ({ ...k, ad: kartMetni(k.ad), ses: k.ses && kartMetni(k.ses) }))
  : kaynak;
export const TEMALAR: Tema[] = ingilizce()
  ? temalar.filter(t => t.id !== 'harfler').map(t => ({ ...t, ad: kartMetni(t.ad) }))
  : temalar;

// Pazar, cümle kalıplarını eşleştirmek için kaynak adı kullanır.
export function kaynakKart(id: string) {
  return ingilizce() ? kaynak.find(k => k.id === id) : kart(id);
}

const kartMap = new Map(KARTLAR.map((k) => [k.id, k]));

const dosyalar = import.meta.glob<IcerikDosyasi>('../../content/sorular/*/*.json', {
  eager: true,
  import: 'default',
});

/** yaş-tema → sorular */
const havuz = new Map<string, Soru[]>();
const icerik = ingilizce()
  ? Object.values(dosyalar).filter(kullan).map(d => ({ ...d, sorular: d.sorular.map(ingilizceSoru) }))
  : Object.values(dosyalar);
for (const d of icerik) havuz.set(`${d.yas}-${d.tema}`, d.sorular);

export function tumIcerikDosyalari(): IcerikDosyasi[] {
  return icerik;
}

export function kart(id: string): Kart | undefined {
  return kartMap.get(id);
}

export function temaBul(id: string): Tema | undefined {
  return TEMALAR.find((t) => t.id === id);
}

export function sorular(yas: Yas, tema: string): Soru[] {
  return havuz.get(`${yas}-${tema}`) ?? [];
}

/** Albümde yer alan kartlar (tema sırasına göre). */
export function albumKartlari(tema: string): Kart[] {
  return KARTLAR.filter((k) => k.tema === tema && k.album !== false);
}

export function refCoz(g: KartGirdi): KartRef {
  return typeof g === 'string' ? { kart: g } : g;
}
