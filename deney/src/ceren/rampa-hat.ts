// Her oyuncağın tabanı aynı tahta doğrusu üzerinde hareket eder. Yerel x
// tahtayı izler. Daire, merkezinin aldığı yol / yarıçap kadar döner.
import type { RNesne } from '../deney-mantik';
import type { Nokta } from './kurallar';

export const ALT: Nokta = {x:1380,y:870};
export const X = 600;
export const KALINLIK = 36;
export const BOY = {
  'top': {w:139,h:139},
  'oyuncak-araba': {w:228,h:112},
  'kup-kutu': {w:131,h:132}
} satisfies Record<RNesne, {w:number;h:number}>;

export function hat(y: number) {
  const dx = ALT.x-X, dy = ALT.y-y;
  const uzunluk = Math.hypot(dx,dy);
  const aci = Math.atan2(dy,dx);
  return { uzunluk, aci, cos:dx/uzunluk, sin:dy/uzunluk };
}
export function ray(y:number, tur:RNesne) {
  const {cos,sin,aci,uzunluk} = hat(y);
  const {w,h} = BOY[tur];
  const bas = w/2+46;
  const son = uzunluk-w/2-5;
  const uzaklik = KALINLIK/2+h/2-1;
  const nokta = (s:number) => ({x:X+s*cos+uzaklik*sin, y:y+s*sin-uzaklik*cos});
  return { m:nokta(bas), b:nokta(son), aci, donus:tur==='top' ? (son-bas)/(h/2):0 };
}

