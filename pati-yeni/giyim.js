import {baslikYerleri} from './basliklar.js';
import {kiyafetYeri,yanYeri} from './kiyafet-yerleri.js';
import {giysiAdi} from './dolap.js';
import {urunler} from './urunler.js';

// Çizilmiş kıyafetler: <tür>-<gövde>-<kıyafet>.webp ya da türün ortak çizimi <tür>-<kıyafet>.webp; yeri gövdenin yüzdesiyle kiyafet-yerleri.js'te.
const cizilmis=import.meta.glob('../assets/pati-yeni/kiyafet/*.webp',{eager:true,query:'?url',import:'default'});
function yerlestir(im,yer){
 const [sol,ust,en,boy]=yer;
 Object.assign(im.style,{left:sol+'%',top:ust+'%',width:en+'%',height:boy+'%',right:'auto',bottom:'auto'});
}
// Her türün kendi şapkası; köpek ile ördeğin kasketi gövdeye göre renklenir. Kuşgillerin özel kıyafeti kaptan şapkasıdır.
const turSapkasi={kedi:'bere',kus:'bere',tavsan:'hasir',civciv:'hasir',hamster:'firinci',kirpi:'palamut',geko:'kasif',kaplumbaga:'nilufer',balik:'tac',beta:'tac'};
const dosya=ad=>cizilmis['../assets/pati-yeni/kiyafet/'+ad+'.webp'];
function baslikResmi(model){return dosya(model.tur+'-'+model.temel+'-baslik')||dosya(turSapkasi[model.tur]);}
// balığın tacı, balık çiziminin tuvalinde yerine oturmuş hâliyle
const balikTaci=model=>dosya(model.tur+'-'+model.temel+'-tac')||dosya(model.tur+'-tac');
const kuslar=['kus','civciv','ordek'];
export function giysiCizimi(model,id){
 if(id==='baslik')return baslikResmi(model);
 if(kuslar.includes(model.tur))return dosya(id==='imza'?'kaptan':'papyon');
 return dosya(model.tur+'-'+model.temel+'-'+id)||dosya(model.tur+'-'+id);
}

export function hayvanIsigi(model){
 const ozel={Bronz:'koru','Gümüş':'ay','Altın':'gunes'}[model.madalya];
 if(ozel)return ozel;
 const uzunAile=['kopek','kedi'].includes(model.tur);
 const oran=model.index/(uzunAile?47:17);
 return oran>=.72?'isildayan':oran>=.36?'kivilcim':'';
}

export function isikKatmani(tip){
 if(!tip)return '';
 return `<span class="pati-isigi isik-${tip}" aria-hidden="true"><i></i><i></i><i></i></span>`;
}

// Normal baş çiziminde piksel olarak [çene merkezi, alt sınır, papyon eni, tuval eni, tuval boyu].
// Aynı iskeletin renkleri bu noktayı paylaşır. Ölçümler 82/olcum.json'da.
const boyun={
 kopek:[[259,538,146,518,538],[259,538,151,518,538],[259,538,157,518,538],
        [265,402,163,540,405],[235,427,139,540,430],[164,449,118,416,452]],
 kedi:[[207,377,110,420,377],[214,356,95,420,357],[179,398,72,420,398],
       [220,370,106,420,371],[223,356,100,420,357],[216,388,99,420,388]],
 tavsan:[[158,420,96,300,420],[210,292,101,420,346],[173,419,101,344,420],
         [231,420,112,401,420],[193,355,108,420,373],[209,419,88,375,420]]
};
function basaTak(face,dog,im,sinif){
 const mount=document.createElement('span');
 mount.className=(dog?'parca kafa ':'yuz ')+sinif;
 mount.setAttribute('aria-hidden','true');
 mount.append(im);
 if(dog)face.parentElement.append(mount);
 else face.after(mount);
}
export function papyonTak(slot,model,src){
 const yer=boyun[model.tur]?.[model.temel];
 const face=slot.querySelector('.kafa.normal,img.yuz');
 if(!yer||!face)return;
 const [x,y,en,w,h]=yer;
 const im=new Image();
 im.className='takili-papyon';
 im.alt='Papyon';
 im.src=src;
 basaTak(face,model.tur==='kopek',im,'papyon-yeri');
 // Başla birlikte döner. Bakım hareketlerinde kopyalanan resme sabit konum yazma.
 const style=im.parentElement.style;
 style.setProperty('--papyon-x',100*x/w+'%');
 style.setProperty('--papyon-y',100*(y+2)/h+'%');
 style.setProperty('--papyon-en',100*en/w+'%');
}

export function giydir(slot,id,model){
 if(slot.querySelector('.cizili-uyku,.sergi-hayvan.hareket-uyu')||slot.closest('.bakim-sahne.hareket-uyu'))return;
 const body=slot.querySelector('.govde,img.beden');
 const face=slot.querySelector('.kafa.normal,img.yuz');
 if(id==='baslik'){
  const fish=slot.querySelector('img.butun-balik');
  const hat=new Image();
  hat.alt='';
  if(fish){
   hat.src=balikTaci(model);
   hat.className='butun-balik balik-taci';
   fish.after(hat);
   return;
  }
  if(!face)return;
  const dog=model.tur==='kopek';
  const [x,y,width]=baslikYerleri[model.tur][model.temel];
  hat.src=baslikResmi(model);
  hat.className='bas-sapkasi';
  Object.assign(hat.style,{left:x+'%',bottom:(100-y)+'%',width:width+'%'});
  basaTak(face,dog,hat,'sapka-yeri');
  return;
 }
 if(!body||!face)return;
 const im=new Image();
 im.className='giyili giyili-'+id;
 im.src=giysiCizimi(model,id);
 yerlestir(im,kiyafetYeri(model,id));
 im.alt=giysiAdi(model,id);
 const crowns = {
  ordek: [51, 41, 51, 45, 50, 40],
  kus: [52, 49, 57, 30, 48, 49],
  civciv: [55, 55, 55]
 };
 if (crowns[model.tur] && id==='imza') {
  im.removeAttribute('style');
  im.className = 'bas-sapkasi';
  im.style.left = crowns[model.tur][model.temel] + '%';
  basaTak(face,false,im,'sapka-yeri');
  return;
 }
 const dog=model.tur==='kopek';
 const kat=document.createElement('span');
 kat.className=dog?'giyim-kalibi':'beden giyim-kalibi';
 if(dog){
  body.append(kat);
 }else{
  body.after(kat);
 }
 // Köpek ve kedi yürürken bütün gövde yandan çizime döner; kıyafet de iki adımın üstüne yandan oturur.
 if(slot.closest('.sergi-yeri,.mini-kahraman')&&['kopek','kedi'].includes(model.tur)){
  const adim=document.createElement('span');
  adim.className=dog?'adim-giysisi':'beden adim-giysisi';
  for(let kare=0;kare<2;kare++){
   const resim=new Image();
   resim.alt='';
   resim.src=dosya(model.tur+'-'+model.temel+'-'+id+'-yan')||giysiCizimi(model,id);
   yerlestir(resim,yanYeri(model,id,kare));
   adim.append(resim);
  }
  kat.after(adim);
 }
 const kumas=document.createElement('span');
 kumas.className='giyim-kumasi';
 kat.append(kumas);kumas.append(im);
}
