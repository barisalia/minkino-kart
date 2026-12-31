import { h } from '../../src/ui/dom';
import { efekt } from '../../src/audio/efekt';
import { ekipFotografi } from '../../src/abonelik/kahraman';
import { ikon, ortakDugmeYap } from './gorsel';
import { sesIzni } from './ses-izni';
import { jetonSimge } from './tatli-dukkan';
import aksamGenis from '../../assets/sef/salon/restoran-aksami.webp?url';
import aksamUzun from '../../assets/sef/salon/restoran-aksami-uzun.webp?url';
import './restoran-gun-ekrani.css';

export function gunRozeti(gun:number,tamam:number,hedef:number):HTMLElement {
  const ilerleme=h('span.gun-masalar',{'aria-hidden':true});
  for(let masa=0;masa<hedef;masa++)ilerleme.append(h('i',{'data-dolu':masa<tamam?'evet':'hayir'}));
  return h('span.restoran-gun-rozeti',{role:'img','aria-label':gun+'. gün, '+hedef+' müşteriden '+tamam+' tanesi servis aldı'},
    ikon('ebeveyn'),h('b',{},String(gun)),ilerleme);
}

export function gunSonuEkrani(gun:number,jeton:number,baslat:()=>void):HTMLElement {
  const yeni=h('button.restoran-yeni-sabah',{type:'button','aria-label':(gun+1)+'. güne başla'},
    ikon('ileri'));
  ortakDugmeYap(yeni);
  const sayi=h('strong',{},jeton>0?'+0':'+0');
  const jetonKutusu=h('div.aksam-jetonu',{'aria-label':jeton+' jeton kazanıldı'},jetonSimge(),sayi);
  const fon=h('div.aksam-fon',{'aria-hidden':true},
    h('div.aksam-uzanti',{}),
    h('img.aksam-ev.aksam-ev-genis',{src:aksamGenis,alt:'',draggable:false,decoding:'sync'}),
    h('img.aksam-ev.aksam-ev-uzun',{src:aksamUzun,alt:'',draggable:false,decoding:'sync'}),
  );
  const ekip=h('div.aksam-ekip',{'aria-hidden':true},ekipFotografi());
  const kok=h('section.restoran-gun-sonu',{'aria-label':'Restoran gün sonu'},
    fon,
    ekip,
    h('div.aksam-kazanci',{},
      h('h2',{},gun+'. gün bitti'),
      jetonKutusu,
      yeni));

  let zamanlayici=0;
  let bitti=false;
  const tamamla=(sesCal:boolean)=>{
    if(bitti)return;
    bitti=true;
    window.clearTimeout(zamanlayici);
    sayi.textContent='+'+jeton;
    jetonKutusu.classList.remove('sayiyor');
    yeni.classList.add('ok-hazir');
    if(sesCal&&sesIzni('efekt'))efekt.dogru();
  };

  yeni.addEventListener('click',()=>{
    tamamla(false);
    yeni.disabled=true;
    baslat();
  },{once:true});

  const azHareket=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(jeton<=0){
    tamamla(false);
  }else if(azHareket){
    zamanlayici=window.setTimeout(()=>{
      if(!kok.isConnected)return;
      tamamla(true);
    },120);
  }else{
    const adimSayisi=Math.min(jeton,12);
    const aralik=Math.round(Math.max(68,Math.min(115,920/adimSayisi)));
    let adim=0;
    const ilerle=()=>{
      if(bitti||!kok.isConnected)return;
      adim++;
      const deger=Math.round((jeton*adim)/adimSayisi);
      sayi.textContent='+'+deger;
      jetonKutusu.classList.remove('sayiyor');
      void jetonKutusu.offsetWidth;
      jetonKutusu.classList.add('sayiyor');
      if(sesIzni('efekt'))efekt.nota(Math.min(10,adim-1));
      if(adim>=adimSayisi){
        zamanlayici=window.setTimeout(()=>{
          if(!kok.isConnected)return;
          tamamla(true);
        },110);
      }else{
        zamanlayici=window.setTimeout(ilerle,aralik);
      }
    };
    zamanlayici=window.setTimeout(ilerle,180);
  }

  return kok;
}
