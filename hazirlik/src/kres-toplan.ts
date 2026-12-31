import type {Sabah} from './model';
import type {Bolge,KosedekiIsler,Tasima} from './kres-servis';
import {type Kose} from './kres-kaydi';
import {tup,firca,katliKagit,otomobil} from './kres-oyuncaklari';
import {okul,kap} from './okul-cizim';
import {tabak,katliPecete} from './cizim';
import {suBardagi} from './su-cizim';
import {efekt} from '../../src/audio/efekt';

type Alan='yemek'|'atolye'|'oyuncak'|'dogadan'|'muzik'|'kitap';
type Resim=(ad:string)=>string;
type Esya={id:string;ad:string;resim:string};
const evler:Record<Kose,Alan>={
  cicekci:'dogadan',beste:'muzik','serbest-resim':'atolye',
  blok:'oyuncak',boyahane:'atolye','su-masasi':'dogadan',kagit:'atolye',bahce:'dogadan',paylas:'yemek','meyve-hayvan':'yemek',gosteri:'muzik',muzik:'muzik',
  kolye:'atolye',pano:'atolye',harf:'atolye',beslenme:'yemek',lavabo:'yemek',oyku:'kitap',cember:'oyuncak',
};
const aileler:Record<Alan,string>={yemek:'Beslenme tepsisi',atolye:'Sanat kutusu',oyuncak:'Oyun sepeti',dogadan:'Doğa köşesi',muzik:'Çalgı kutusu',kitap:'Kitap rafı'};
function esyalar(s:Sabah,res:Resim):Record<Alan,Esya[]>{
  const e=(id:string,ad:string,resim:string)=>({id,ad,resim});
  return {
    yemek:[e('bardak','Bardak',suBardagi(0)),e('pecete','Peçete',katliPecete)],
    atolye:[e('firca','Fırça',firca),e('boya','Boya tüpü',tup(s.kres.boyalar[0]||'sari')),e('kabuk','Deniz kabuğu',res('etkinlik/deniz-0')),e('boncuk','Boncuk',res('etkinlik/deniz-2')),e('kalem','Pastel boya',res('etkinlik/kalemlik-0')),e('kagit','Katlama kâğıdı',katliKagit(0,s.kres.gemiRengi))],
    oyuncak:[e('kare','Oyuncak araba',otomobil(undefined,false,s.kres.arabaRengi)),e('ucgen','Oyuncak kayık',res('kres/oda-kayik')),e('gunes','Konuşma taşı',okul('konusma-tasi'))],
    dogadan:[e('suluk','Sulama kabı',okul('sulama-kabi')),e('tohum','Tohum',okul('tohum')),e('tas','Deney taşı',res('kres/deney-tas')),e('yaprak','Yaprak',res('kres/deney-yaprak'))],
    muzik:[e('marakas','Marakas',res('etkinlik/muzik-1')),e('davul','Davul',res('etkinlik/muzik-0'))],
    kitap:[e('oyku','Zıpzıp’ın öykü kitabı',kitap(res('kres/oyku-0-kapak'))),e('masal','Mino’nun masal kitabı',kitap(res('kres/oyku-1-kapak')))],
  };
}
const kitap=(ic:string)=>'<span class="kres-kitap">'+ic+'</span>';
// Eşyalar kutunun ağzından içeri girer: arka yüz, eşya, ön yüz; ön yüzde kutuya ne konacağını gösteren resim.
const kasa=(no:number,ornek:string,icindekiler:string[])=>'<span class="kres-duzen-kasa">'+
  kap('kutu-'+no,'kutu-'+no+'-on','<span class="kres-duzen-dolgu">'+icindekiler.map(a=>'<i>'+a+'</i>').join('')+'</span>')+'<span class="kres-duzen-etiket">'+ornek+'</span></span>';
type Toplan={s:Sabah;bolge:Bolge;tasinabilir:Tasima;secili:()=>string|undefined;aktar:(id:string)=>void;res:Resim;
  is:KosedekiIsler;yenile:()=>void;ileri:(id:string,ad:string,yap:()=>void)=>void};
export function toplanAc({s,bolge,tasinabilir,secili,aktar,res,is,yenile,ileri}:Toplan){
  const k=s.kres,gruplar=esyalar(s,res);
  const tamListe=(Object.keys(gruplar) as Alan[]).flatMap(alan=>gruplar[alan].map(esya=>({alan,esya})));
  if(!k.duzenPlani.length){
    const alanlar=[...new Set(k.biten.map(c=>evler[c]))].slice(-3);
    while(alanlar.length<2)alanlar.push(alanlar.includes('atolye')?'oyuncak':'atolye');
    const secilen=alanlar.flatMap(alan=>{
      const esya=gruplar[alan];
      if(alan==='atolye'&&!k.biten.includes('boyahane')&&!k.biten.includes('serbest-resim'))return k.biten.includes('kolye')?esya.slice(2,4):esya.slice(4,6);
      if(alan==='dogadan'&&!k.biten.includes('bahce'))return esya.slice(2,4);
      if(alan==='oyuncak'&&k.biten.includes('cember'))return [esya[0],esya[2]];
      return esya.slice(0,2);
    });
    const dizim=secilen.length===6?[2,5,0,3,1,4]:[2,0,3,1];
    k.duzenPlani=dizim.map(i=>secilen[i].id);
    if(s.toplanan.length)k.duzenBitti=k.duzenPlani.slice(0,Math.min(k.duzenPlani.length,new Set(s.toplanan).size));
    is.kaydet();
  }
  const olan=tamListe.filter(e=>k.duzenPlani.includes(e.esya.id));
  const gunAlanlari=[...new Set(olan.map(e=>e.alan))];
  const etiketler:Record<Alan,string>={yemek:tabak,atolye:firca,oyuncak:otomobil(undefined,false,k.arabaRengi),dogadan:res('kres/deney-yaprak'),muzik:res('etkinlik/muzik-1'),kitap:kitap(res('kres/oyku-0-kapak'))};
  gunAlanlari.forEach((alan,i)=>{
    const x=gunAlanlari.length===3?21+29*i:32+36*i,hedef='kutu-'+alan;
    const dolgu=olan.filter(e=>e.alan===alan&&k.duzenBitti.includes(e.esya.id)).map(e=>e.esya.resim);
    bolge(hedef,aileler[alan],kasa(i+1,etiketler[alan],dolgu),[x,42,26,42],()=>{
      if(secili())aktar(hedef);else is.soyle('kres_kutu_'+alan);
    },'kres-duzen-hedef',[x,47,gunAlanlari.length===3?31:40,19]);
  });
  k.duzenPlani.forEach((id,i)=>{
    const d=olan.find(v=>v.esya.id===id);
    if(!d||k.duzenBitti.includes(id))return;
    const n=k.duzenPlani.length;
    tasinabilir('duzen-'+id,d.esya.ad,d.esya.resim,[19+i*(62/(n-1)),82,12,18],
      [22+(i%3)*28,67+Math.floor(i/3)*14,20,11],['kutu-'+d.alan],()=>{
        k.duzenBitti.push(id);efekt.yapis();yenile();
        if(k.duzenBitti.length===n)is.soyle('kres_duzen_bitti');
      });
  });
  if(olan.every(d=>k.duzenBitti.includes(d.esya.id)))ileri('vedaya','Arkadaşlarınla vedalaş',()=>is.gir('ev-yolu'));
}
