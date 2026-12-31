import {baslikAdlari} from './basliklar.js';
// Her dostun küçük askısı: başlık herkeste; köpek, kedi, tavşan ve kaplumbağada boyunluk ile özel dikim; kuşgillerde papyon ile kaptan şapkası.
const boyunluk={kopek:'Denizci fuları',kedi:'Mercan papyon',tavsan:'Havuç fuları',kaplumbaga:'Gölet papyonu'};
const ozelKesim={
 kopek:['Bulut gömleği','Pilot gömleği','Pusula gömleği','Yıldız gömleği','Çiçek gömleği','Yaprak gömleği'],
 kedi:['Çıngırak gömleği','Ressam gömleği','Sihirbaz gömleği','Damla gömleği','Çiçek gömleği','Güneş gömleği'],
 tavsan:['Yaprak gömleği','Elma gömleği','Çiçek gömleği','Havuç gömleği','Filiz gömleği','Filiz gömleği'],
 kus:['Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası'],
 civciv:['Kaptan şapkası','Kaptan şapkası','Kaptan şapkası'],
 ordek:['Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası','Kaptan şapkası'],
 kaplumbaga:['Çiçek fuları','Nehir fuları','Güneş fuları']
};
const kuslar=['kus','civciv','ordek'];
export function giysiAdi(model,key){
 if(key==='baslik')return baslikAdlari[model.tur];
 if(key==='imza')return ozelKesim[model.tur]?.[model.temel];
 if(key==='atki')return kuslar.includes(model.tur)?'Mercan papyon':undefined;
 return key==='fular'?boyunluk[model.tur]:undefined;
}
export const dolapta=(model,key)=>Boolean(giysiAdi(model,key));
