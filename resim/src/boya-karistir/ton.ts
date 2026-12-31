import { damlalariSirala, karisimBul, type AnaBoya } from './renkler';

type Boya = readonly AnaBoya[];

// Aynı ana boyanın tekrarı aileyi değiştirmez. İki farklı boyada oranı koru:
// fıstık yeşili ile nane arasındaki fark yalnız beyaz miktarı değildir.
export function aile(b: Boya): string {
  const renk = damlalariSirala(b.filter(x => x !== 'beyaz'));
  if (!renk.length || !karisimBul(b)) return '';
  return renk.every(x => x === renk[0]) ? renk[0] : renk.join('+');
}

export function aciklik(b: Boya): number {
  return b.length ? b.filter(x => x === 'beyaz').length / b.length : 0;
}

export function dahaAcik(aday: Boya, ornek: Boya): boolean {
  const a = aile(aday);
  return !!a && a === aile(ornek) && aciklik(aday) > aciklik(ornek);
}

export function arasinda(aday: Boya, a: Boya, b: Boya): boolean {
  return (dahaAcik(aday, a) && dahaAcik(b, aday)) ||
    (dahaAcik(aday, b) && dahaAcik(a, aday));
}
