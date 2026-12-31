import type {Boya,BoyaIzi,Karisim} from './kres-kaydi';
import {okul,okulKat,okulUrl} from './okul-cizim';

// Fırça, kâse, leğen, araba, tüp, saksı, zil ve boya masası Astra'nın çizimleri (assets/hazirlik/oyuncak).
const kaynak=import.meta.glob<string>('../../assets/hazirlik/oyuncak/*.webp',{eager:true,query:'?url',import:'default'});
const cizim=(ad:string)=>{const u=kaynak['../../assets/hazirlik/oyuncak/'+ad+'.webp'];if(!u)throw new Error('Oyuncak çizimi yok: '+ad);return u};
const resim=(ad:string)=>'<img src="'+cizim(ad)+'" alt="" draggable="false">';
const kat=(ad:string,x:number,y:number,w:number,h:number)=>'<image href="'+cizim(ad)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const tuval=(w:number,h:number,ic:string)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" fill="none">'+ic+'</svg>';

export const renk:Record<Boya|Karisim,string>={sari:'#ffd046',mavi:'#3c9de0',kirmizi:'#f16b61',yesil:'#77bb58',mor:'#a280c4',turuncu:'#f69b46'};
export const parcaAd=['Daire','Kare','Üçgen'];
export const arabaAd=['Ahşap gövde','Camlı kabin','Ön tekerlek','Arka tekerlek'];
export const kaportalar=[
  {ad:'Mercan',ana:'#fc5a55'},
  {ad:'Deniz mavisi',ana:'#54b4f0'},
  {ad:'Fıstık yeşili',ana:'#96d054'}
] as const;
export const boyaKavanozu=(i:number)=>okul('kavanoz-'+i);
// Gövde, kabin ve iki teker ayrı katman; teker kendi ortasında döner.
export const tekerY=82.25;
const teker=(x:number,iz:string)=>'<g class="oto-teker" data-mil="'+x+'">'+kat('oto-teker'+iz,x-21,tekerY-21,42,42)+'</g>';
const otoParca=(renk:number|'iz')=>{
  const iz=renk==='iz'?'-iz':'';
  return [kat('oto-govde-'+(renk==='iz'||kaportalar[renk]?renk:0),0,0,190,108),kat('oto-kabin'+iz,0,0,190,108),teker(143.6,iz),teker(42.25,iz)];
};
const otoView=['4 44 184 44','37 8 114 43','122.6 61.25 42 42','21.25 61.25 42 42'];
export function otoTek(i:number,renk=0){return tuval(190,108,otoParca(renk)[i]).replace('0 0 190 108',otoView[i])}
export function otomobil(yerler:number[]=[0,1,2,3],kilavuz=false,renk=0){
  const izler=otoParca('iz');
  return tuval(190,108,otoParca(renk).map((p,i)=>yerler.includes(i)?p:kilavuz?'<g opacity=".40">'+izler[i]+'</g>':'').join(''));
}
export const tup=(c:Boya)=>resim('tup-'+c);
export function kase(c:Boya|Karisim|'bos',ikinci:Boya|undefined,oran=0){
  const yuz=ikinci&&oran<12?'boya-'+c+'-'+ikinci+'-'+(oran<4?0:oran<8?1:2):'boya-'+c;
  // Kâsenin içi boş kesik; boyanın yüzü arkadan görünür.
  return tuval(180,112,okulKat(yuz,15,17.5,150,47)+kat('kase',0,0,180,112));
}
// Resim kalıpları: çizgi katmanı üstte, boya kalıbın saydamlık maskesiyle kesilir. Mor kelebek, yeşil yaprak, turuncu papatya.
const kalip=(ad:string)=>okulKat(ad,0,0,118,108);
/** Noktanın boyanan alanın içinde olup olmadığını kalıbın kendi pikselinden söyler */
export function kalipAlani(c:Karisim){
  let veri:Uint8ClampedArray|undefined;
  const im=new Image();im.src=okulUrl('kalip-'+c+'-maske');
  void im.decode().then(()=>{
    const t=document.createElement('canvas');t.width=118;t.height=108;
    const x=t.getContext('2d',{willReadFrequently:true})!;x.drawImage(im,0,0,118,108);veri=x.getImageData(0,0,118,108).data;
  }).catch(()=>{});
  return (p:[number,number])=>!veri||veri[(Math.min(107,p[1])*118+Math.min(117,p[0]))*4+3]>90;
}
let baskiNo=0;
export function boyaYolu(iz:BoyaIzi){return iz.length===1?'M'+iz[0].join(' ')+'l.01 .01':'M'+iz.map(p=>p.join(' ')).join('L')}
export function baski(c:Karisim,boyali=true,izler?:BoyaIzi[],kod?:string){
  const mask=kod??'boya-kalibi-'+(++baskiNo),cizili=!!izler?.length;
  const boya=cizili||(izler&&!boyali)?izler!.map(iz=>'<path d="'+boyaYolu(iz)+'"/>').join(''):boyali?'<path d="M0 54H118" stroke-width="110"/>':'';
  return tuval(118,108,'<defs><mask id="'+mask+'" maskUnits="userSpaceOnUse" x="0" y="0" width="118" height="108">'+kalip('kalip-'+c+'-maske')+'</mask></defs>'+kalip('kalip-'+c+'-maske')+
    '<g class="kres-firca-izleri" mask="url(#'+mask+')" stroke="'+renk[c]+'" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">'+boya+'</g>'+kalip('kalip-'+c+'-cizgi'));
}
export const firca=resim('firca');
export const fircaResmi=(c:Boya|Karisim)=>cizim(c==='kirmizi'?'firca':'firca-'+c);
export const boyaliFirca=(c:Karisim)=>resim('firca-'+c);
// Kâsede dönen fırça: kılı boyanın içinde, sapı yukarıda; ucu boyanın yüzünde küçük bir daire çizer.
export const fircaYeri=(donus:number)=>'translate('+(90+36*Math.cos(donus*Math.PI/6)).toFixed(1)+'px,'+(43+9*Math.sin(donus*Math.PI/6)).toFixed(1)+'px)';
export const karanFirca=(c:Boya|Karisim,donus:number)=>'<svg class="kres-karan-firca" viewBox="0 0 180 112" aria-hidden="true"><g style="transform:'+fircaYeri(donus)+'"><image href="'+fircaResmi(c)+'" width="56" height="106" transform="translate(52 4) rotate(180)"/></g></svg>';
export const renkMasasi=tuval(210,108,kat('renk-masasi',0,0,210,108)+'<g class="kres-kaptaki-firca">'+kat('renk-masasi-sap',0,0,210,108)+'</g>');
/** Katlanacak kâğıdın çizimi: 0 düz, 1 üçgen, 2 elmas; renk 0 mercan, 1 turkuaz, 2 sarı */
export const kagitAdlari=['Mercan','Turkuaz','Sarı'];
export const katliKagit=(kat:number,renk:number)=>okul('kagit-'+kat+'-'+renk);
export const legen=resim('legen');
// Fidan toprağın ortasından büyür; dördüncü günde tepesinde çiçek açar.
export function saksi(yas:number,tohum:boolean){
  let bitki='';
  if(yas>0){
    const boy=[.6,.8,.88][Math.min(yas,3)-1];
    bitki='<g transform="translate(65 71) scale('+boy+') translate(-65 -71)">'+kat('fidan',28,13.5,75,59)+'</g>'+(yas===3?okulKat('cicek-bas',46,2,38,36):'');
  }
  return tuval(130,130,kat('saksi',0,0,130,130)+(tohum&&yas<=0?okulKat('tohum',58,63,14,14):'')+bitki);
}
export const zil=resim('zil');

