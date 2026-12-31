import {h} from '../../src/ui/dom';
import {dugme,ikon} from './gorsel';
import {dekorlar,type DekorId} from './dekor-verisi';
import type {Tepsiler} from './tepsi-fisleri';
import {ustalikRafi} from './restoran-ustaligi';
import {salla} from './hareket';
import {jetonSimge} from './tatli-dukkan';
import {efekt} from '../../src/audio/efekt';

const resimler=import.meta.glob<string>('../../assets/sef/dekor-magazasi/*.webp',{eager:true,query:'?url',import:'default'});
export const dekorResmi=(id:DekorId|'masa',sinif='')=>h('img',{src:resimler['../../assets/sef/dekor-magazasi/'+id+'.webp'],alt:'',class:sinif,draggable:false,decoding:'sync'});

export function dekorRafiniEkle(dukkan:HTMLElement,t:Tepsiler,kaydet:()=>void,yenile:()=>void,sesli:()=>boolean){
  const baslik=dukkan.querySelector('header')!;
  const ac=dugme('Restoran dekorlarını aç','dekor-magaza-ac',dekorResmi('cicek'));
  baslik.append(ac);
  ac.onclick=()=>{
    let satinAlindi=false;
    const panel=h('dialog.dekor-magazasi',{'aria-label':'Restoran dekorları'});
    const geri=dugme('Mağazaya dön','dekor-geri',ikon('geri'));
    geri.onclick=()=>panel.close();
    panel.addEventListener('close',()=>{panel.remove();if(satinAlindi)yenile();else ac.focus();},{once:true});
    const para=h('span.dekor-bakiye',{role:'status'});
    const yerler=h('div.dekor-salon',{'aria-hidden':true});
    const raf=h('div.dekor-raf');
    // Alınan süs raftan kalkar ve salondaki kendi yerine konur.
    const guncelle=(yeni?:DekorId)=>{
      para.replaceChildren(jetonSimge(),String(t.jeton));
      yerler.replaceChildren(...(t.dekorlar??[]).map(id=>dekorResmi(id,'salon-susu salon-'+id+(id===yeni?' dekor-kondu':''))));
      raf.querySelectorAll('.dekor-urun').forEach(x=>x.remove());
      for(const d of [...dekorlar].reverse()){
        if(t.dekorlar?.includes(d.id))continue;
        const yeter=t.jeton>=d.fiyat;
        const kart=dugme(d.ad+', '+d.fiyat+' jeton','dekor-urun',dekorResmi(d.id),h('span',{},jetonSimge(),String(d.fiyat)));
        kart.dataset.yeter=String(yeter);
        kart.onclick=()=>{
          if(t.dekorlar?.includes(d.id))return;
          if(t.jeton<d.fiyat){salla(kart,para);return;}
          satinAlindi=true;t.jeton-=d.fiyat;(t.dekorlar??=[]).push(d.id);kaydet();
          if(sesli())efekt.dogru();
          const cuzdan=baslik.querySelector('.tatli-cuzdan');
          if(cuzdan){cuzdan.lastChild!.textContent=String(t.jeton);cuzdan.setAttribute('aria-label',t.jeton+' jeton');}
          guncelle(d.id);
        };
        raf.prepend(kart);
      }
    };
    panel.append(yerler,geri,para,raf);
    if(t.ustalik.kazanilan.length){
      raf.append(ustalikRafi(t.ustalik,t.gun.no,()=>{satinAlindi=true;kaydet();},sesli,true));
    }
    dukkan.append(panel);guncelle();panel.showModal();
  };
}
