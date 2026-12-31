// Beslenmeden artanlar: Astra'nın ısırılmış çizimleri. Dört malzemede ısırık aynı yerdedir, katlar döndürülmeden dizilir.
import ekmek from '../../assets/hazirlik/malzeme/ekmek-isirik.webp?url';
import marul from '../../assets/hazirlik/malzeme/marul-isirik.webp?url';
import domates from '../../assets/hazirlik/malzeme/domates-isirik.webp?url';
import peynir from '../../assets/hazirlik/malzeme/peynir-isirik.webp?url';
import elma from '../../assets/hazirlik/malzeme/elma-isirik.webp?url';
import armut from '../../assets/hazirlik/malzeme/armut-isirik.webp?url';
import type { Ic, Meyve } from './model';

const katlar:Record<Ic,string>={marul,domates,peynir};
const meyveler:Record<Meyve,string>={elma,armut};

export function kalanSandvic(ic:Ic[]) {
  const dizi=[ekmek,...ic.map(id=>katlar[id]),ekmek];
  return '<span class="artan-sandvic" style="--n:'+(dizi.length-1)+'">'+dizi.map((src,i)=>'<img alt="" draggable="false" style="--i:'+i+'" src="'+src+'">').join('')+'</span>';
}

export function isirilanMeyve(meyve:Meyve) {
  return '<img alt="" draggable="false" class="artan-meyve" src="'+meyveler[meyve]+'">';
}
