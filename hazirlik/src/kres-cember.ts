import type {Sabah} from './model';
import {tamamla,type CemberKisi} from './kres-kaydi';
import type {Yer} from './kres';
import type {Bolge,KosedekiIsler,Tasima} from './kres-servis';
import {firca,otomobil} from './kres-oyuncaklari';
import {okul,kart} from './okul-cizim';
import {oykuKapak} from './kres-oyku';
import {efekt} from '../../src/audio/efekt';

type Cember={
  s:Sabah;bolge:Bolge;tasinabilir:Tasima;secili:()=>string|undefined;aktar:(id:string)=>void;
  res:(id:string)=>string;is:KosedekiIsler;yenile:()=>void;
};
const adlar={ceren:'Ceren Öğretmen',mino:'Mino',zipzip:'Zıpzıp',kino:'Kino'};
const yerler:Record<CemberKisi,[Yer,Yer]>={
  ceren:[[59,37,16,50],[68,32,28,30]],zipzip:[[25,60,22,44],[22,55,30,26]],
  mino:[[76,60,22,45],[78,55,30,27]],kino:[[47,72,24,46],[49,71,38,27]],
};
const tasYerleri:Record<CemberKisi,[Yer,Yer]>={
  ceren:[[59,40,6,8],[68,34,10,6]],zipzip:[[25,69,8,10],[22,62,12,6]],
  mino:[[76,69,8,10],[78,62,12,6]],kino:[[47,80,9,12],[48,77,16,8]],
};
export function cemberAc({s,bolge,tasinabilir,secili,aktar,res,is,yenile}:Cember){
  const k=s.kres,kim=k.konusanlar[k.konusanlar.length-1]??'ceren',tam=kim==='kino';
  const arkadasSozu=(kisi:CemberKisi)=>kisi==='ceren'?'kres_cember_ac':kisi==='kino'?'kino_cember_sec':
    kisi==='mino'?(k.gun%2?'mino_cember_boya':'mino_cember_oyku'):(k.gun%2?'zip_cember_su':'zip_cember_araba');
  const arkadasResmi=(kisi:CemberKisi)=>kisi==='mino'?(k.gun%2?firca:oykuKapak(res('kres/oyku-0-kapak'))):(k.gun%2?res('kres/oda-kayik'):otomobil());
  function dinle(kisi:CemberKisi){
    if(kisi===kim){is.soyle(arkadasSozu(kisi));return}
    if(kisi==='kino'&&k.konusanlar.length<2){is.soyle('kres_cember_bekle');return}
    is.soyle('kres_cember_tas');
  }
  for(const kisi of ['ceren','zipzip','mino','kino'] as const){
    const ad=kisi==='kino'?'kino-'+(s.renk||'yesil'):kisi;
    const pozlar=kisi==='ceren'?res('ders/ceren-0'):Array.from({length:4},(_,i)=>res('kres/cember-'+ad+'-'+i)).join('');
    bolge('oturan-'+kisi,adlar[kisi],'<span class="kres-oturan">'+pozlar+'</span>',yerler[kisi][0],()=>{
      if(secili()==='soz-tasi')aktar('oturan-'+kisi);else dinle(kisi);
    },'kres-cember-kisi',yerler[kisi][1]);
  }
  if(kim==='mino'||kim==='zipzip'){
    const m=kim==='mino',yer:Yer=m?[88,24,17,26]:[13,25,17,26],dik:Yer=m?[82,36,21,11]:[18,36,21,11];
    bolge('dusunce',adlar[kim]+' bugün ne yapmak istiyor?','<span class="kres-dusunce'+(m?' ters':'')+'">'+okul('dusunce','okul-balon-zemin')+'<span>'+arkadasResmi(kim)+'</span></span>',yer,()=>is.soyle(arkadasSozu(kim)),'',dik);
  }
  if(tam){
    const isler=k.gun%2?['boyahane','su-masasi','oyku'] as const:['oyku','blok','boyahane'] as const;
    const gorsel={boyahane:firca,'su-masasi':res('kres/oda-kayik'),blok:otomobil(undefined,false,k.arabaRengi),oyku:oykuKapak(res('kres/oyku-0-kapak'))};
    const hedefAd={boyahane:'Boya masasına git','su-masasi':'Su masasına git',blok:'Oyuncak araba yap',oyku:'Kitap köşesine git'};
    isler.forEach((n,i)=>bolge('git-'+n,hedefAd[n],kart(gorsel[n]),[13+16.5*i,20,14,22],()=>{
      tamamla(k,'cember');efekt.yapis();is.gir(n);
    },'kres-hatli',[24+26*i,18,21,12]));
    return;
  }
  const hedefler:CemberKisi[]=k.konusanlar.length<2?(['mino','zipzip'] as const).filter(kisi=>!k.konusanlar.includes(kisi)):['kino'];
  tasinabilir('soz-tasi','Güneş taşını bir arkadaşına ver',okul('konusma-tasi'),...tasYerleri[kim],hedefler.map(kisi=>'oturan-'+kisi),id=>{
    const kisi=id.slice(7) as CemberKisi;
    if(!hedefler.includes(kisi))return;
    k.konusanlar.push(kisi as Exclude<CemberKisi,'ceren'>);efekt.yapis();yenile();is.soyle(arkadasSozu(kisi));
  });
}
