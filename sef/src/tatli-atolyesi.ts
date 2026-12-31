import {sutlacHazirlamaPuani,type SutlacTaslagi,type SutlacDeseni,type SutlacPorsiyonu} from './sutlac-tarifi';
import {sutlacTezgahi} from './sutlac-tezgahi';
import {tatliSiparisPuani} from './tatli-siparisi';
import {dondurmaTatSec,dondurmaKepcele,kepceIziniOku,type KepceIzi} from './dondurma-kepcesi';
import {kekFisRozeti,kekOrnegi,kekPorsiyonunuOku,kekSusle,minikKek,type KekFisi,type KekPorsiyonu} from './minik-kek';
import {istenenKrema,kalipBas,kurabiyeSusle,kurabiyeDizisi,kremaFisi,kurabiyeOrnegi,kurabiyeTepsisiniOku,type KurabiyeTepsisi} from './kurabiye-tepsisi';
import {cigTart,tartIstegi,tartDiziliminiOku,tartIsteginiOku,type TartIstegi,type TartDilimi,meyveliTartGorseli} from './tart-tarifi';
import {kekHamurunuDok,kekKalibi,kremaIziniOku,tartKremasiniYay,type KremaNoktasi} from './pastane-krema';
import { h } from '../../src/ui/dom';
import { dugme, ikon } from './gorsel';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {hareketRehberi,isaretliYol} from './rehber';
import {izIsle,pisir} from './tatli-hareket';
import {tartSusle,tartKenariniYap} from './tatli-tart';
import {tatliRehberDugmesi} from './tatli-rehber';
import {susBul} from './susleme-katalog';
import {tatliSunumTezgahi,susIstegiRozeti} from './tatli-sunumu';
import {tatliResmi} from './tatli-gorsel';
import {kurabiyeSekliniOku,kalipAdi,type KurabiyeSekli,tabakRengi,dondurmaTadiniOku,type DondurmaTadi,type TabakRengi,type TatliCesidi} from './tatli-ekonomi';
import './tatli-atolyesi.css';

export type TatliId = TatliCesidi;
export interface TatliTaslagi {firinSuresi?:number;sutlac?:SutlacTaslagi;kepceIzi?:KepceIzi[];tartKenarIzi?:number;kepceOrani?:number;kek?:KekPorsiyonu;kurabiye?:KurabiyeTepsisi;tartDilimleri?:TartDilimi[];sekil?:KurabiyeSekli;kekDolumu?:number;tartKremaIzi?:KremaNoktasi[];adim:number;yanlis:number;yanlisSecimler?:string[];surum?:2;tabak?:TabakRengi;tartYerleri?:number[];sus?:string;fazlaPisti?:boolean;cigTart?:boolean;tat?:DondurmaTadi}
export const tatliAdlari: Record<TatliId,string> = {
  sutlac:'Tarçınlı Sütlaç',kurabiye:'Kalıplı Kurabiye', dondurma:'Çilekli Dondurma', 'minik-kek':'Minik Kek', 'meyveli-tart':'Meyveli Tart',
};
const resimler=import.meta.glob<string>([
  '../../assets/sef/kurabiye/*.webp','../../assets/sef/tatli/*.webp','../../assets/sef/firin/{merdane,hamur,hamur-acik,firin,tepsi}.webp',
  '../../assets/sef/krep/{cilek,armut,kiraz,cirpici,karisim-kasesi,karisim-once,karisim-son}.webp','../../assets/sef/nesneler/kasik.webp',
  '../../assets/kino-otobus/{kepce,kulah,kap-cilek,kap-vanilya,kap-cikolata,top-cilek,top-cikolata,top-vanilya}.webp',
  '../../assets/pasta/{kalip-yildiz-1,kalip-kalp-1,kalip-yuvarlak-1,cupcake-kalip}.webp',
],{eager:true,query:'?url',import:'default'});
function resim(yol:string,sinif=''){
  return h('img',{src:resimler['../../assets/'+yol+'.webp'],class:sinif,alt:'',draggable:false});
}
export function tatliHazirla(id:TatliId,bitir:(puan:1|2|3,renk:TabakRengi,fazlaPisti?:boolean,sus?:string,tat?:DondurmaTadi,sekil?:KurabiyeSekli,tart?:TartDilimi[],kurabiye?:KurabiyeTepsisi,kek?:KekPorsiyonu,hazirlamaPuani?:1|2|3,sutlac?:SutlacPorsiyonu)=>void,geri:()=>void,
  opts:{misafir?:SiparisMisafiri;sutlacIstegi?:SutlacDeseni;taslak?:TatliTaslagi;kaydet?:(taslak:TatliTaslagi)=>void;vitrin?:boolean;susIstegi?:string;istenenTat?:DondurmaTadi;kekIstegi?:KekFisi;istenenSekil?:KurabiyeSekli;tartIstegi?:TartIstegi;sesli?:()=>boolean}={}):HTMLElement {
  if(id==='sutlac'){
    return sutlacTezgahi({misafir:opts.misafir,taslak:opts.taslak?.sutlac,istek:opts.vitrin?undefined:opts.sutlacIstegi??'yildiz',sesli:opts.sesli??(()=>false),geri,
      kaydet:sutlac=>opts.kaydet?.({surum:2,adim:sutlac.adim,yanlis:0,sutlac}),
      teslim:sutlac=>{
        const temel=sutlacHazirlamaPuani(sutlac);
        const puan=opts.vitrin?temel:tatliSiparisPuani(id,{puan:temel,sutlac},{sutlacIstegi:opts.sutlacIstegi});
        bitir(puan,'beyaz',false,undefined,undefined,undefined,undefined,undefined,undefined,temel,sutlac);
      }});
  }
  const sahne=h('section.tatli-tezgahi',{'aria-label':tatliAdlari[id],'data-tatli':id});
  const asamalar=id==='dondurma'?3:5;
  const tamSayi=(n:number|undefined,max:number)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n!)):0;
  // Match completed steps from saves made before stamping and baking were introduced.
  const eskiSira=id==='kurabiye'?[0,1,4,5]:id==='minik-kek'?[0,2,3,4,5]:[0,1,2,3];
  let adim=opts.taslak?.surum===2?tamSayi(opts.taslak.adim,asamalar):eskiSira[tamSayi(opts.taslak?.adim,eskiSira.length-1)];
  let yanlis=tamSayi(opts.taslak?.yanlis,2),tamam=false;
  let fazlaPisti=opts.taslak?.fazlaPisti===true&&id!=='dondurma';
  let cig=id==='meyveli-tart'&&(opts.taslak?.cigTart===true||cigTart(opts.taslak?.tartDilimleri));
  let firinSuresi=opts.taslak?.firinSuresi===undefined?undefined:tamSayi(opts.taslak.firinSuresi,9000);
  let firiniDuraklat:(()=>void)|undefined;
  let sus=susBul(opts.taslak?.sus)?.id;
  let renk:TabakRengi=tabakRengi(opts.taslak?.tabak);
  let sekil=kurabiyeSekliniOku(opts.taslak?.sekil);
  const istenenSekil=kurabiyeSekliniOku(opts.istenenSekil);
  const kurabiye=adim===5&&!opts.taslak?.kurabiye?kurabiyeOrnegi(istenenSekil):kurabiyeTepsisiniOku(opts.taslak?.kurabiye,adim>=3?3:0);
  let tat=dondurmaTadiniOku(opts.taslak?.tat);
  const kekIstegi=opts.kekIstegi??'cilek';
  const kek=opts.taslak?.kek?kekPorsiyonunuOku(opts.taslak.kek):adim>=4?kekOrnegi(kekIstegi):kekPorsiyonunuOku();
  if(!opts.taslak?.kek&&adim===4)kek.meyveler.fill(null);
  let kepceIzi=kepceIziniOku(opts.taslak?.kepceIzi);
  let kepceOrani=Math.max(0,Math.min(1,Number(opts.taslak?.kepceOrani)||0));
  const eskiYerler=Array.isArray(opts.taslak?.tartYerleri)?[...new Set(opts.taslak.tartYerleri.filter(i=>Number.isInteger(i)&&i>=0&&i<5))]:[];
  // Older versions plated automatically once all five numbered slots were filled.
  if(id==='meyveli-tart'&&adim===4&&eskiYerler.length===5&&!opts.taslak?.tartDilimleri)adim=5;
  let tartDilimleri=tartDiziliminiOku(opts.taslak?.tartDilimleri)??(eskiYerler.length?eskiYerler.map(i=>tartIstegi()[i]):adim===5?tartIstegi():[]);
  const tartFisi=tartIsteginiOku(opts.tartIstegi);
  let kekDolumu=Number.isFinite(opts.taslak?.kekDolumu)?Math.max(0,Math.min(1,opts.taslak!.kekDolumu!)):0;
  let tartKenarIzi=tamSayi(opts.taslak?.tartKenarIzi,31);
  let tartKremaIzi=kremaIziniOku(opts.taslak?.tartKremaIzi);
  const kaydet=()=>opts.kaydet?.({surum:2,adim,yanlis,...(firinSuresi!==undefined?{firinSuresi}:{}),...(id==='kurabiye'?{sekil,kurabiye}:{}),tabak:renk,sus,...(id==='dondurma'?{tat,kepceOrani,kepceIzi}:{}),...(fazlaPisti?{fazlaPisti}:{}),...(cig?{cigTart:true}:{}),...(id==='meyveli-tart'?{tartDilimleri,tartKremaIzi,tartKenarIzi}: {}),...(id==='minik-kek'?{kekDolumu,kek}:{})});
  const geriTus=dugme(opts.vitrin?'Pastaneye dön':'Tepsiye dön','ta-geri',ikon('geri'));
  geriTus.onclick=()=>{firiniDuraklat?.();isaret.kapat();geri();};
  const fis=h('div.ta-fis',{'aria-label':tatliAdlari[id]},tatliResmi(id,opts.istenenTat,opts.vitrin?sekil:istenenSekil));
  if(id==='minik-kek')fis.replaceChildren(...(opts.vitrin?[minikKek(kek,fazlaPisti)]:[minikKek(kekOrnegi(kekIstegi)),kekFisRozeti(kekIstegi)]));
  if(id==='kurabiye'&&!opts.vitrin)fis.replaceChildren(kurabiyeDizisi(istenenSekil,kurabiyeOrnegi(istenenSekil)),kremaFisi(istenenSekil));
  fis.hidden=!!opts.vitrin;
  if(opts.misafir)fis.prepend(misafirResmi(opts.misafir,'istek'));
  const isaret=hareketRehberi(sahne,()=>isaretliYol(sahne),()=>!tamam);
  const calisma=h('div.ta-calisma');
  const araclar=h('div.ta-araclar');
  const duyuru=h('span.ta-duyuru',{'aria-live':'polite'});
  sahne.append(geriTus,tatliRehberDugmesi(id,()=>adim,opts.sesli??(()=>false),opts.vitrin||!!opts.istenenTat&&opts.istenenTat!=='cilek',()=>opts.vitrin||istenenSekil!=='yildiz'||sekil!=='yildiz'),fis,calisma,araclar,duyuru);
  /** Çiğ alınan tartın kabuğu krema sürülürken de çiğdir. */
  const cigKabuk=(yol:string,sinif='')=>resim(({'sef/tatli/tart-bos':'sef/tatli/tart-cig','sef/tatli/tart-kremali':'sef/tatli/tart-kremali-cig'} as Record<string,string>)[yol]??yol,sinif);
  function sonraki(){adim++;kaydet();ciz();}
  function firinaVer(once:HTMLElement,sonra:HTMLElement,yanik?:string){
    const firin=pisir(once,sonra,resim,pisme=>{
      firinSuresi=undefined;firiniDuraklat=undefined;fazlaPisti=pisme==='fazla';
      // Çiğ çıkan tatlı süslenir, sunulur ve öyle görünür. Kekin çiğliği kendi farkında sayılır.
      if(id==='kurabiye')kurabiye.cig=pisme==='cig';
      if(id==='minik-kek')kek.cig=pisme==='cig';
      if(id==='meyveli-tart')cig=pisme==='cig';
      if(fazlaPisti||pisme==='cig'&&(id!=='minik-kek'||opts.vitrin))yanlis=Math.min(2,yanlis+1);
      adim++;kaydet();
      return ciz;
    },'sef/kurabiye/firin-tepsisi',
    firinSuresi,sure=>{firinSuresi=sure;kaydet();},yanik&&resimler['../../assets/'+yanik+'.webp']);
    calisma.append(firin.alan);firiniDuraklat=firin.duraklat;
  }
  function ciz(){
    fis.querySelector('.sus-istek-rozeti')?.remove();
    calisma.replaceChildren();araclar.replaceChildren();fis.querySelector('.ta-istek')?.remove();
    sahne.dataset.adim=String(adim);
    if(id==='meyveli-tart')sahne.dataset.fazlaPisti=String(fazlaPisti);
    if(id==='dondurma'&&opts.vitrin)fis.replaceChildren(tatliResmi(id,adim?tat:'cilek'));
    if(id==='meyveli-tart'&&!opts.vitrin)fis.replaceChildren(...(opts.misafir?[misafirResmi(opts.misafir,'istek')]:[]),meyveliTartGorseli(tartIstegi(tartFisi)));
    if(id==='minik-kek'&&opts.vitrin)fis.replaceChildren(minikKek(kek,fazlaPisti));
    if(adim===asamalar){
      const bitti=()=>{
        if(tamam)return;
        tamam=true;isaret.kapat();
        const temelPuan=Math.max(1,3-yanlis) as 1|2|3;
        const puan=opts.vitrin?temelPuan:tatliSiparisPuani(id,
          {puan:temelPuan,tat,sekil,kurabiye,kek,tart:tartDilimleri},
          {dondurmaIstegi:opts.istenenTat,kurabiyeIstegi:istenenSekil,kekFisi:kekIstegi,tartIstegi:tartFisi});
        bitir(puan,renk,fazlaPisti,sus,
          id==='dondurma'?tat:undefined,id==='kurabiye'?sekil:undefined,id==='meyveli-tart'?tartDilimleri:undefined,id==='kurabiye'?kurabiye:undefined,id==='minik-kek'?kek:undefined,temelPuan);
      };
      // Bilgi meyvelerle birlikte tabağa gider: tart tepside ve sofrada da çiğ kalır.
      if(cig)tartDilimleri=tartDilimleri.map(d=>({...d,cig:true}));
      const {sunum,secimler}=tatliSunumTezgahi(id,renk,s=>{sus=s;kaydet();},bitti,opts.susIstegi,tat,sekil,id==='meyveli-tart'?tartDilimleri:undefined,id==='kurabiye'?kurabiye:undefined,id==='minik-kek'?kek:undefined,fazlaPisti);
      const rozet=opts.susIstegi&&susIstegiRozeti(opts.susIstegi);if(rozet)fis.append(rozet);
      araclar.append(secimler);calisma.append(sunum);
      duyuru.textContent='Tatlı hazır.';return;
    }
    if(id==='kurabiye'){
      if(adim===0)calisma.append(izIsle('merdane',resim('sef/firin/hamur'),resim('sef/kurabiye/hamur'),resim,sonraki));
      if(adim===1){
        calisma.append(resim('sef/kurabiye/hamur'));
        if(!opts.vitrin)fis.append(h('span.ta-istek',{},resim('pasta/kalip-'+istenenSekil+'-1')));
        for(const tip of ['kalp','yildiz','yuvarlak'] as const){
          const kalip=dugme(kalipAdi[tip]+' kalıp','ta-sec',resim('pasta/kalip-'+tip+'-1'));
          if(tip===(opts.vitrin?'yildiz':istenenSekil))kalip.dataset.el='';
          kalip.onclick=()=>{sekil=tip;sonraki();};araclar.append(kalip);
        }
      }
      if(opts.vitrin&&adim>1)fis.firstElementChild?.replaceWith(kurabiyeDizisi(sekil,kurabiye));
      sahne.dataset.sekil=sekil;
      if(adim===2)calisma.append(kalipBas(sekil,kurabiye,kaydet,sonraki));
      if(adim===3)firinaVer(kurabiyeDizisi(sekil,kurabiye,true),kurabiyeDizisi(sekil,kurabiye));
      if(adim===4)kurabiyeSusle(calisma,araclar,sekil,kurabiye,kaydet,sonraki,opts.vitrin?undefined:istenenKrema(istenenSekil));
    }else if(id==='dondurma'){
      if(adim===0)calisma.append(dondurmaTatSec(secim=>{
        tat=secim;kepceOrani=0;kepceIzi=[];sonraki();
      },opts.vitrin?undefined:dondurmaTadiniOku(opts.istenenTat)));
      else calisma.append(dondurmaKepcele(tat,adim===2,kepceOrani,kepceIzi,
        (oran,iz)=>{kepceOrani=oran;kepceIzi=iz;kaydet();},
        ()=>{adim=2;kepceOrani=1;kaydet();sahne.dataset.adim='2';},
        sonraki
      ));
    }else if(id==='meyveli-tart'){
      if(adim===0)calisma.append(izIsle('merdane',resim('sef/firin/hamur'),resim('sef/firin/hamur-acik'),resim,sonraki));
      if(adim===1)calisma.append(tartKenariniYap(resim,tartKenarIzi,n=>{tartKenarIzi=n;kaydet();},sonraki));
      if(adim===2)firinaVer(resim('sef/tatli/tart-cig','ta-tart-cig'),resim('sef/tatli/tart-bos','ta-tart-pismis'));
      if(adim===3)calisma.append(tartKremasiniYay(cig?cigKabuk:resim,tartKremaIzi,iz=>{tartKremaIzi=iz;kaydet();},sonraki));
      if(adim===4)tartSusle(calisma,araclar,resim,[...tartDilimleri],opts.vitrin?undefined:tartFisi,yer=>{tartDilimleri=yer;kaydet();},sonraki,fazlaPisti,cig);
    }else{
      if(adim===0){
        const cirp=izIsle('cirp',resim('sef/krep/karisim-once'),resim('sef/krep/karisim-son'),resim,sonraki);
        cirp.prepend(resim('sef/krep/karisim-kasesi','ta-cirp-kasesi'));calisma.append(cirp);
      }
      if(adim===1)calisma.append(kekHamurunuDok(kekDolumu,n=>{kekDolumu=n;kaydet();},sonraki));
      if(adim===2)firinaVer(kekKalibi(),resim('sef/tatli/kek-sade','ta-kek-pismis'),'sef/tatli/kek-yanik');
      if(adim===3||adim===4)kekSusle(calisma,araclar,kek,adim===3,kaydet,sonraki,opts.vitrin?undefined:kekIstegi,fazlaPisti);
    }
  }
  ciz();isaret.planla();return sahne;
}
