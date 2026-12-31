// Beslenme yiyecekleri hazır çizimlerdir.
import ekmek from '../../assets/hazirlik/malzeme/ekmek.webp?url';
import marul from '../../assets/hazirlik/malzeme/marul.webp?url';
import domates from '../../assets/hazirlik/malzeme/domates.webp?url';
import peynir from '../../assets/hazirlik/malzeme/peynir.webp?url';
import elma from '../../assets/hazirlik/etkinlik/sergi-elma.webp?url';
import armut from '../../assets/hazirlik/etkinlik/sergi-armut.webp?url';
const cizimler:Record<string,string>={ekmek,marul,domates,peynir,elma,armut};
export const malzeme=(id:string):string|undefined=>cizimler[id];
