import {efekt} from '../../src/audio/efekt';
import {restoranKarakterleri,type SiparisMisafiri} from './restoran-karakterleri';
import {hareket,zaman} from './hareket';
import {servisTepkisiniCal} from './misafir';
import {birLokma} from './restoran-tadim';
import {musteriyeYaklas} from './salon-kamera';
import type {Parca} from './tepsi-fisleri';

/* Tepsi yanlış konuğun önüne konunca: merakla bir lokma alır, yüzü buruşur, "bu benim değil" der ve tepsiyi iter.
 * Aynı masadaki ya da aynı salondaki sahibine kayarak gider; sahibi öbür salondaysa arabaya biner, araba oraya yuvarlanır.
 * Sahibi sevinir ve servis oradan sürer. Yıldız ve kazanç eksilmez. */
export async function yanlisKonuk(sahne:HTMLElement,tepsi:HTMLElement,parca:Parca,yanlis:SiparisMisafiri,sahibi:SiparisMisafiri,sesli:()=>boolean,obur?:{yon:1|-1;gec:()=>void}):Promise<void>{
  if('yanlisKonuk' in sahne.dataset)return;
  sahne.dataset.yanlisKonuk='';
  const bekle=(ms:number)=>new Promise<void>(r=>{window.setTimeout(r,zaman(ms));});
  const burada=()=>sahne.isConnected&&tepsi.isConnected;
  const figur=(kim:string)=>sahne.querySelector<HTMLElement>('.restoran-oyuncusu[data-karakter="'+kim+'"]');
  const govde=(kim:string)=>figur(kim)?.querySelector<HTMLElement>('.restoran-oyuncu-bedeni>img')??undefined;
  const yuz=(kim:string,ad:string)=>figur(kim)?.dispatchEvent(new CustomEvent('restoran-yuz',{detail:ad}));
  const oyna=(kim:string,kareler:Keyframe[],ms:number)=>{const g=govde(kim);return g?hareket(g,kareler,ms):Promise.resolve();};
  const kat=()=>sahne.offsetWidth?sahne.getBoundingClientRect().width/sahne.offsetWidth||1:1;
  const kutu=(e:Element)=>{const s=sahne.getBoundingClientRect(),r=e.getBoundingClientRect(),k=kat();return {x:(r.left+r.width/2-s.left)/k,y:(r.top-s.top)/k,en:r.width/k,boy:r.height/k};};
  const ben=restoranKarakterleri[yanlis],o=restoranKarakterleri[sahibi];
  tepsi.style.translate='';tepsi.classList.remove('servis-elde');sahne.removeAttribute('data-tabak-elde');
  const ev=kutu(tepsi),araba=sahne.querySelector<HTMLElement>('.yan-araba');
  let simdi={x:0,y:0};
  const yaz=(n:{x:number;y:number},don=0)=>'translate('+n.x+'px,'+n.y+'px) rotate('+don+'deg)';
  /** Konuğun önündeki yer: yan salonda kendi masasının üstü, ana salonda aynı masanın onun tarafı. */
  function onu(kim:string){
    const f=figur(kim);if(!f)return simdi;
    const masa=f.closest('.yan-salon-masa')?.querySelector('img.yan-sofra');
    if(!masa){const b=kutu(f.querySelector('.restoran-oyuncu-bedeni')!);return {x:b.x-ev.x,y:0};}
    const m=kutu(masa);return {x:m.x-ev.x,y:m.y+m.boy*.31-(ev.y+ev.boy)};
  }
  async function kay(son:{x:number;y:number},ms:number,yay=0,don=0){
    const bas=simdi;simdi=son;
    const orta={x:(bas.x+son.x)/2,y:Math.min(bas.y,son.y)-yay};
    await hareket(tepsi,yay?[{transform:yaz(bas)},{transform:yaz(orta,don),offset:.5},{transform:yaz(son)}]:[{transform:yaz(bas)},{transform:yaz(son)}],ms);
    tepsi.style.transform=yaz(son);
    void hareket(tepsi,[{scale:'1'},{scale:'1.03 .94'},{scale:'1'}],150);
  }
  const ses=(is:()=>void)=>{if(sesli())is();};

  // 1. Tepsi önüne konur; merakla bakar, ağzını açar.
  yuz(ben,'mutlu');
  await kay(onu(ben),300,ev.boy*.5);
  if(!burada())return;
  ses(()=>efekt.tink());
  let uzaklas=musteriyeYaklas(sahne,ben,{kat:1.8});
  await bekle(480);
  if(!burada())return;
  await birLokma(sahne,tepsi,parca,ben);
  if(!burada())return;
  // 2. Yüzü buruşur, titrer, sahibinin adını söyler gibi başını sallar.
  yuz(ben,'eksi');
  if(sesli()&&!servisTepkisiniCal(yanlis,'yanlis'))efekt.kilitNazik();
  await oyna(ben,[{transform:'none'},{transform:'scale(.86,1.06)'}],200);
  await oyna(ben,Array.from({length:11},(_,i)=>({transform:'scale(.86,1.06) translateX('+(i%2?-1.6:1.6)+'%)'})),720);
  yuz(ben,'acik');
  await oyna(ben,[{transform:'scale(.86,1.06)'},{transform:'scale(1.16,.88)',offset:.3},{transform:'scale(.96,1.05)',offset:.65},{transform:'none'}],440);
  if(!burada())return;
  // 3. Tepsiyi iter.
  const burdaMi=!!figur(o),arabaYeri={x:0,y:0};
  const varis=burdaMi?onu(o):arabaYeri,yon=varis.x>=simdi.x?1:-1;
  yuz(ben,'kapali');
  void oyna(ben,[{transform:'none'},{transform:'translateX('+-5*yon+'%) rotate('+-4*yon+'deg)',offset:.3},{transform:'translateX('+9*yon+'%) rotate('+7*yon+'deg)',offset:.6},{transform:'none'}],760);
  await bekle(300);
  ses(()=>efekt.ucus());
  if(burdaMi){
    void uzaklas();uzaklas=musteriyeYaklas(sahne,o,{kat:1.8});
    yuz(o,'acik');
    // İki masanın arasında araba varsa tepsi önce onun rafına basar.
    if(sahne.dataset.araba==='ortada'){await kay(arabaYeri,330,ev.boy*1.1,8*yon);await kay(varis,330,ev.boy*1.1,8*yon);}
    else await kay(varis,araba?430:380,araba?ev.boy*1.3:0,6*yon);
  }else{
    void uzaklas();
    await kay(arabaYeri,380,ev.boy*1.2,8*yon);
    if(obur&&araba&&burada()){
      // Geniş telefonda ekran sahneden uzundur; araba gerçekten ekranın dışına çıkar.
      const dis=(n:number)=>n*(Math.max(sahne.offsetWidth,innerWidth)/2+sahne.offsetWidth*.24)*obur.yon;
      const yuru=(a:number,b:number,ms:number)=>Promise.all([tepsi,araba].map(e=>hareket(e,[{transform:'translateX('+dis(a)+'px)'},{transform:'translateX('+dis(b)+'px)'}],ms)));
      await bekle(160);ses(()=>efekt.ucus());
      await yuru(0,1,620);
      if(!burada())return;
      obur.gec();yuz(o,'acik');
      await yuru(-1,0,680);
      if(!burada())return;
      uzaklas=musteriyeYaklas(sahne,o,{kat:1.8});
      await kay(onu(o),360,ev.boy*1.1);
    }
  }
  if(!burada())return;
  // 4. Sahibi sevinir.
  yuz(o,'mutlu');ses(()=>efekt.eslesti());
  await oyna(o,[{transform:'none'},{transform:'translateY(-9%) scale(.98,1.03)'},{transform:'translateY(0) scale(1.04,.96)'},{transform:'translateY(-5%) scale(.99,1.02)'},{transform:'none'}],620);
  delete sahne.dataset.yanlisKonuk;
}
