import {cevir} from '../../../src/dil';
import {meyveler,type Meyve} from './tarif';

export function sepet(a:unknown):Meyve[]|undefined{
  return Array.isArray(a)&&a.length>0&&a.length<=3&&a.every(t=>meyveler.includes(t))?a.slice():undefined;
}
/** Üç yuvalı meyveli krep. İki seçimde çocuk A B A dizisini kurar. */
export function siparis(a:Meyve[]){
  return {
    meyveler:[a[0],a[1]??a[0],a[2]??a[0]],
    cumle:cevir('Seçtiğin meyveleri krebe koy','Put your fruit on the crepe')
  };
}
export const ingilizceYardim={
  karisim:'Add flour, milk and an egg. Whisk the batter.',
  dok:'Pour the batter into the pan.',
  yay:'Tilt the pan three ways.',
  cevir:'Slide the spatula under the crepe, lift and flip.',
  ikinci:'Cook the other side. Lift the crepe onto the plate.',
  meyve:'Put three pieces of fruit on the crepe.',
  katla:'Fold your crepe.',
  servis:'Slide the plate onto the tray, or tap the bell.',
  son:'Enjoy!'
};
