import {arkadasAgizlari,karakterAdlari,type RestoranKarakteri} from './restoran-karakterleri';
import {h} from '../../src/ui/dom';
import {mimikleriBagla} from './restoran-mimik';
import {yemeKaresi} from './yeme-kareleri';
import './restoran-oyuncusu.css';

const arkadasPozlari=import.meta.glob<string>('../../assets/sef/salon/arkadaslar/*.webp',{eager:true,query:'?url',import:'default'});
/** Kötü pişmiş lokmada buruşan yüzler. */
const tepkiPozlari=import.meta.glob<string>('../../assets/sef/sofra-tepki/*-{eksi,eksi-kapali,eksi-konus}.webp',{eager:true,query:'?url',import:'default'});
const eksiYuz=(kim:RestoranKarakteri,ad:''|'-kapali'|'-konus'='')=>tepkiPozlari['../../assets/sef/sofra-tepki/'+kim+'-eksi'+ad+'.webp'];
/** Kötü lokmadan sonra konuk yeni lokmaya dek gülümsemez. */
const tatEvresi=(oyuncu:HTMLElement,evre:string,puan:number)=>{
  if(evre==='yaklas')delete oyuncu.dataset.begenmedi;
  else if(evre==='tepki'&&puan<2)oyuncu.dataset.begenmedi='';
};
type YemeYuzu='kapali'|'acik'|'cigne'|'mutlu'|'eksi'|'konus';
function tadimIfadesi<T extends string>(oyuncu:HTMLElement,istenen:T){
  if(!('begenmedi' in oyuncu.dataset)||istenen.startsWith('eksi'))return istenen;
  return istenen==='konus'||istenen==='acik'?'eksi-konus' as const:'eksi-kapali' as const;
}
/** Mila, Tavşan, Zıpzıp ve Bulut aynı oturuşta yer: yemeğe bakar, ağzını açar, çiğner, sevinir, kötü lokmada yüzünü buruşturur. */
function arkadasinYemesi(oyuncu:HTMLElement,kim:RestoranKarakteri,resim:HTMLImageElement,hazirla:boolean){
  const yuzu=(ad:YemeYuzu)=>arkadasPozlari['../../assets/sef/salon/arkadaslar/'+kim+'-ye-'+ad+'.webp'];
  if(hazirla)for(const src of [...(['kapali','acik','cigne','mutlu','eksi'] as const).map(yuzu),eksiYuz(kim,'-kapali'),eksiYuz(kim,'-konus')])void kareyiHazirla(src);
  let saat=0;
  function ciz(...yuzler:[YemeYuzu,number?][]){
    const [[istenen,ms],...kalan]=yuzler;
    const ifade=tadimIfadesi(oyuncu,istenen);
    const ad=ifade==='konus'?'cigne':ifade;
    clearTimeout(saat);oyuncu.dataset.yuz=ad;
    const src=ad==='eksi-konus'?eksiYuz(kim,'-konus'):ad==='eksi-kapali'?eksiYuz(kim,'-kapali'):yuzu(ad);
    if(resim.getAttribute('src')!==src)resim.src=src;
    if(kalan.length)saat=window.setTimeout(()=>ciz(...kalan as [YemeYuzu,number?][]),ms);
  }
  const oturuyor=()=>oyuncu.dataset.poz==='otur';
  // Ağzı açık yüz sevinçli çizilmiştir; kötü lokmanın tepkisi arasında görünmez.
  const jest=mimikleriBagla(oyuncu,kim,ad=>ciz([ad]));
  oyuncu.addEventListener('restoran-yemege-bak',()=>{if(oturuyor()){delete oyuncu.dataset.begenmedi;ciz(['kapali']);}});
  oyuncu.addEventListener('restoran-yuz',e=>{
    if(!oturuyor()||oyuncu.dataset.tadim)return;
    jest.dur();
    const ad=(e as CustomEvent).detail as string;
    ciz([ad as YemeYuzu]);
  });
  oyuncu.addEventListener('restoran-tat',e=>{
    if(!oturuyor())return;
    const {evre,puan,elde,sira,kare}=(e as CustomEvent).detail;
    tatEvresi(oyuncu,evre,puan);
    if(evre==='tepki'&&puan!==2&&sira===2)return;
    jest.dur();
    if(evre==='bitir'){delete oyuncu.dataset.tadim;ciz(['kapali']);return;}
    oyuncu.dataset.tadim=evre;
    if(kare!==undefined){clearTimeout(saat);oyuncu.dataset.yuz='ye-'+kare;resim.src=yemeKaresi(kim,kare);return;}
    if(evre==='yaklas')ciz(...(elde?[['acik']]:[['kapali',335],['acik']]) as [YemeYuzu,number?][]);
    else if(evre==='temas'||sira===0){
      ciz(['cigne']);
    }else if(sira===1&&puan!==2){
      void jest.baslat(puan>=3?'sevinc':'eksi');
    }else{
      ciz([puan>=3?'mutlu':'kapali']);
    }
  });
}
export function arkadasPozu(kim:'tavsan'|'seftali'|'bulut',i=kim==='seftali'?7:5){
  return arkadasPozlari['../../assets/sef/salon/arkadaslar/'+kim+'-'+i+'.webp'];
}
/** Öbür yan salona geçilince konuklar geç belirmesin: oturan pozları önceden çözülür. */
export function arkadaslariHazirla(){
  for(const src of [arkadasPozu('tavsan'),arkadasPozu('seftali'),arkadasPozu('bulut'),arkadasPozlari['../../assets/sef/salon/arkadaslar/zipzip-0.webp']])void kareyiHazirla(src);
}
const olculer={
  mino:{ad:'Mino',boy:38,baldir:.19,agiz:[.591,.491],bas:[.277,.156,.736,.548]},
  lokum:{ad:'Lokum',boy:27,baldir:.18,agiz:[.605,.513],bas:[.188,.150,.809,.558]},
  babaanne:{ad:'Babaanne Nazlı',boy:52,baldir:.24,agiz:[.566,.545],bas:[.279,.255,.716,.592]},
  baba:{ad:'Baba Murat',boy:55,baldir:.26,agiz:[.480,.416],bas:[.289,.177,.713,.469]},
  dede:{ad:'Dede Hasan',boy:53,baldir:.25,agiz:[.462,.431],bas:[.264,.119,.733,.489]},
  kino:{ad:'Kino',boy:40,baldir:.22,agiz:[.574,.400],bas:[.220,.102,.778,.458]},
  anne:{ad:'Anne',boy:55,baldir:.26,agiz:[.490,.390],bas:[.308,.211,.630,.419]},
};
const adresler=import.meta.glob<string>('../../assets/sef/salon/oyuncular/*.webp',{eager:true,query:'?url',import:'default'});
const oturmaTemasi=[0,.04,.12,.43,.87,1];
const hazirlanan=new Map<string,Promise<void>>();
function kareyiHazirla(src:string){
  let bekle=hazirlanan.get(src);
  if(!bekle){
    const resim=new Image();resim.src=src;
    bekle=resim.decode().catch(()=>{hazirlanan.delete(src);});
    hazirlanan.set(src,bekle);
  }
  return bekle;
}
function kaynak(kim:RestoranKarakteri,eylem:'yuru'|'otur'|'tat'|'yudum'|'cigne'|'durum',i:number){
  return adresler['../../assets/sef/salon/oyuncular/'+kim+'-'+eylem+'-'+i+'.webp'];
}

export function restoranOyuncusu(kim:RestoranKarakteri,mod:'gelis'|'otur'|'cikis',bitir?:()=>void,kapida=false){
  function arkadasYuzunuYerlestir(oyuncu:HTMLElement,id:keyof typeof arkadasAgizlari){
    const beden=oyuncu.querySelector<HTMLElement>('.restoran-oyuncu-bedeni')!;
    const [x,y]=arkadasAgizlari[id];
    for(const hedef of [oyuncu,beden]){
      hedef.dataset.agizX=String(x);
      hedef.dataset.agizY=String(y);
    }
    beden.style.setProperty('--bas-sol',(x-.23)*100+'%');
    beden.style.setProperty('--bas-ust',(y-.29)*100+'%');
    beden.style.setProperty('--bas-en','46%');
    beden.style.setProperty('--bas-boy','37%');
  }
  if(kim==='tavsan'||kim==='seftali'||kim==='bulut'){
    const son=kim==='seftali'?7:5;
    const pozlar=Array.from({length:son+1},(_,i)=>arkadasPozu(kim,i));
    const resim=h('img',{src:pozlar[mod==='gelis'?0:son],alt:'',draggable:false});
    const oyuncu=h('div.restoran-oyuncusu.salon-oyun-arkadasi',{
      role:'img','aria-label':karakterAdlari[kim],'data-karakter':kim,'data-poz':mod==='gelis'?'yerles':'otur'
    },h('span.restoran-oyuncu-bedeni',{},resim));
    arkadasYuzunuYerlestir(oyuncu,kim);arkadasinYemesi(oyuncu,kim,resim,!kapida);
    if(mod!=='otur'){
      const bitis=()=>{
        oyuncu.dataset.poz='otur';oyuncu.hidden=mod==='cikis';
        resim.src=pozlar[son];bitir?.();
      };
      if(matchMedia('(prefers-reduced-motion:reduce)').matches){queueMicrotask(bitis);}
      else void Promise.all(pozlar.map(kareyiHazirla)).then(()=>{
        let bas:number|undefined,onceki=-1;
        function oynat(an:number){
          if(!oyuncu.isConnected)return;
          bas??=an;
          const i=Math.min(son,Math.floor((an-bas)/125));
          if(i!==onceki){resim.src=pozlar[mod==='cikis'?son-i:i];onceki=i;}
          if(i===son)bitis();else requestAnimationFrame(oynat);
        }
        requestAnimationFrame(oynat);
      });
    }
    return oyuncu;
  }
  if(kim==='zipzip'){
    const resim=h('img',{src:new URL('../../assets/sef/salon/arkadaslar/zipzip-0.webp',import.meta.url).href,alt:'',draggable:false});
    const oyuncu=h('div.restoran-oyuncusu.salon-yeni-konuk',{role:'img','aria-label':karakterAdlari[kim],'data-karakter':kim,'data-poz':'otur'},
      h('span.restoran-oyuncu-bedeni',{},resim));
    arkadasYuzunuYerlestir(oyuncu,kim);arkadasinYemesi(oyuncu,kim,resim,!kapida);
    if(mod!=='otur')queueMicrotask(()=>{oyuncu.hidden=mod==='cikis';bitir?.();});
    return oyuncu;
  }
  const olcu=olculer[kim];
  const oyuncu=h('div.restoran-oyuncusu',{role:'img','aria-label':olcu.ad,'data-karakter':kim});
  const poz=h('img',{alt:'',draggable:false});
  const beden=h('span.restoran-oyuncu-bedeni',{},poz);oyuncu.append(beden);
  const [sol,ust,sag,alt]=olcu.bas;
  beden.style.setProperty('--bas-sol',sol*100+'%');
  beden.style.setProperty('--bas-ust',ust*100+'%');
  beden.style.setProperty('--bas-en',(sag-sol)*100+'%');
  beden.style.setProperty('--bas-boy',(alt-ust)*100+'%');
  for(const hedef of [oyuncu,beden]){
    hedef.dataset.agizX=String(olcu.agiz[0]);
    hedef.dataset.agizY=String(olcu.agiz[1]);
  }
  oyuncu.style.setProperty('--oyuncu-boy',olcu.boy+'%');
  const oturanY='calc(var(--misafir-oturak-y,63.5%) + '+(olcu.boy*olcu.baldir)+'%)';
  const kareSayisi=kim==='kino'?8:6;
  const otur=(i:number)=>kaynak(kim,'otur',i);
  const yuruyus=Array.from({length:kareSayisi},(_,i)=>kaynak(kim,'yuru',i));
  const oturma=Array.from({length:6},(_,i)=>otur(i));
  const mimikler={kapali:kaynak(kim,'tat',0),acik:kaynak(kim,'tat',1),mutlu:kaynak(kim,'tat',2),konus:kaynak(kim,'tat',3),
    eksi:eksiYuz(kim),'eksi-kapali':eksiYuz(kim,'-kapali'),'eksi-konus':eksiYuz(kim,'-konus')};
  if(!kapida)for(const src of Object.values(mimikler))void kareyiHazirla(src);
  const yudum=kim==='lokum'?Array.from({length:4},(_,i)=>kaynak(kim,'yudum',i)):[];
  const cigne=kim==='mino'?Array.from({length:6},(_,i)=>kaynak(kim,'cigne',i)):[];
  /** Dürümü iki eliyle tutup ısıran on kare; `elde` dilimin elindeki yeri (çizimin genişliğine ve boyuna oranla). */
  const elde=kim==='mino'?[.58,.64]:kim==='dede'?[.458,.554]:undefined;
  const durum=elde?Array.from({length:10},(_,i)=>kaynak(kim,'durum',i)):[];
  if(elde){oyuncu.dataset.elX=String(elde[0]);oyuncu.dataset.elY=String(elde[1]);}
  function durumYe(...kareler:number[]){
    const [i,...kalan]=kareler;
    oyuncu.dataset.yuz='durum-'+i;goster(durum[i]);
    if(kalan.length)tadimZamani=window.setTimeout(()=>durumYe(...kalan),100);
  }
  let tadimZamani:number|undefined;
  /** Yemek önüne gelince ağzı kapalıyken yemeğe bakar (aşağı bakan çizimi olan konuklar). */
  const yemegeBakan=cigne[0]??yudum[0];
  function mimik(istenen:keyof typeof mimikler){
    const ifade=tadimIfadesi(oyuncu,istenen);
    const bakiyor=ifade==='kapali'&&'yemegeBakar' in oyuncu.dataset&&yemegeBakan;
    oyuncu.dataset.yuz=ifade;goster(bakiyor||mimikler[ifade]);
  }
  const tepki=mimikleriBagla(oyuncu,kim,mimik);
  oyuncu.addEventListener('restoran-yemege-bak',()=>{delete oyuncu.dataset.begenmedi;oyuncu.dataset.yemegeBakar='';if(oyuncu.dataset.poz==='otur')mimik('kapali');});
  oyuncu.addEventListener('restoran-yuz',e=>{
    const ifade=(e as CustomEvent).detail;
    if(!oyuncu.dataset.tadim&&oyuncu.dataset.poz==='otur'&&Object.hasOwn(mimikler,ifade)){
      tepki.dur();mimik(ifade as keyof typeof mimikler);
    }
  });
  oyuncu.addEventListener('restoran-tat',e=>{
    if(oyuncu.dataset.poz!=='otur')return;
    const {evre,icecek,puan,elde,sira,parca,kare,lokma}=(e as CustomEvent).detail;
    tatEvresi(oyuncu,evre,puan);
    // Elde tutulan dürümde ve bardakta nesne teması kendi kareleriyle sürer.
    const eldePozu=parca==='durum'&&durum.length;
    // Tam puan sevindirir, en düşük puan yüz buruşturur.
    const oynar=!eldePozu&&evre==='tepki'&&puan!==2;
    if(oynar&&sira===2)return;
    tepki.dur();
    clearTimeout(tadimZamani);
    if(evre==='bitir'){delete oyuncu.dataset.tadim;mimik('kapali');return;}
    oyuncu.dataset.tadim=evre;
    if(lokma){oyuncu.dataset.yuz=(icecek?'yudum-':'lokma-')+kare;goster(lokma);return;}
    if(kare!==undefined){oyuncu.dataset.yuz='ye-'+kare;goster(yemeKaresi(kim,kare));return;}
    if(oynar&&sira===1){void tepki.baslat(puan>=3?'sevinc':'eksi');return;}
    if(parca==='durum'&&durum.length&&!(evre==='tepki'&&sira===2&&puan<3)){
      if(evre==='yaklas')durumYe(...(elde?[1,2]:[0,0,1,2]));
      else if(evre==='temas')durumYe(3);
      else if(sira===0)durumYe(4,5,6,5,6,5,6);
      else if(puan<2)mimik('eksi');
      else if(puan===2)durumYe(7);
      else durumYe(...(sira===1?[8,9,9,8,9,9]:[8]));
      return;
    }
    if(!icecek&&kim==='babaanne'&&(evre==='temas'||evre==='tepki')){
      const i=evre==='temas'||sira===0?4:puan>=3?2:5;
      oyuncu.dataset.yuz='tat-'+i;goster(kaynak(kim,'tat',i));return;
    }
    if(!icecek&&cigne[0]){
      const ciz=(i:number)=>{oyuncu.dataset.yuz='cigne-'+i;goster(cigne[i]);};
      if(evre==='yaklas'&&!elde){ciz(0);tadimZamani=window.setTimeout(()=>ciz(1),335);}
      else if(evre==='yaklas')ciz(1);
      else if(evre==='temas')ciz(2);
      else if(sira===0)ciz(3);
      else ciz(puan>=3?4:5);
      return;
    }
    if(icecek&&yudum.length){
      const yudumPozu=(i:number)=>{oyuncu.dataset.yuz='yudum-'+i;goster(yudum[i]);};
      if(evre==='yaklas'&&!elde){yudumPozu(0);tadimZamani=window.setTimeout(()=>yudumPozu(1),335);}
      else if(evre==='yaklas'||evre==='temas')yudumPozu(1);
      else if(sira===0)yudumPozu(2);
      else if(sira===1&&puan>=3)yudumPozu(3);
      else mimik('kapali');
      return;
    }
    if(evre==='yaklas'){
      const hazir=()=>mimik(icecek?'konus':'acik');
      if(elde)hazir();
      else{mimik('kapali');tadimZamani=window.setTimeout(hazir,335);}
    }else if(evre==='temas'){
      mimik(icecek?'konus':'kapali');
    }else if(evre==='tepki'){
      if(sira===0)mimik(icecek?'kapali':'konus');
      else if(sira===1)mimik(puan>=3?'mutlu':'kapali');
      else mimik(puan>=3?'mutlu':'konus');
    }
  });
  function goster(src:string){if(src&&poz.getAttribute('src')!==src)poz.src=src;}
  function dinlen(){
    oyuncu.dataset.poz='otur';beden.style.left='var(--misafir-x,57%)';beden.style.top=oturanY;
    beden.style.scale='1';oyuncu.dataset.yuz='kapali';goster(mimikler.kapali);
  }
  const ayriliyor=mod==='cikis';
  if(mod==='otur'||ayriliyor)dinlen();
  if(mod==='otur')return oyuncu;
  if(!ayriliyor){
    beden.style.left='var(--misafir-kapi-x,15%)';beden.style.top='var(--misafir-kapi-y,68%)';
    beden.style.scale='.84';oyuncu.dataset.poz='yuru';goster(yuruyus[0]);
  }
  const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const adimMs=kim==='lokum'?102:127;
  const hazir=Promise.all([...yuruyus,...oturma].map(kareyiHazirla));
  requestAnimationFrame(async()=>{
    await hazir;
    if(!oyuncu.isConnected)return;
    if(sakin){if(ayriliyor)oyuncu.hidden=true;else dinlen();bitir?.();return;}
    const boy=oyuncu.getBoundingClientRect();
    const nokta=(ad:string,yedek:number)=>parseFloat(getComputedStyle(oyuncu).getPropertyValue(ad))||yedek;
    const x1=nokta('--misafir-kapi-x',15),x2=nokta('--misafir-x',57);
    const y1=nokta('--misafir-kapi-y',68),y2=nokta('--misafir-zemin-y',80);
    const oturak=nokta('--misafir-oturak-y',63.5)+olcu.boy*olcu.baldir;
    const donguMesafesi=boy.height*olcu.boy/100*.52;
    const turSayisi=Math.max(1,Math.round(Math.abs(x2-x1)*boy.width/100/donguMesafesi));
    const yurumeMs=turSayisi*kareSayisi*adimMs;
    let gecen=0,once=performance.now();
    function oyna(simdi:number){
      if(!oyuncu.isConnected)return;
      if(!document.hidden)gecen+=Math.min(simdi-once,80);
      once=simdi;
      const yerlesmeMs=6*136+200;
      const kareAni=ayriliyor?Math.max(0,yurumeMs+yerlesmeMs-gecen):gecen;
      if(kareAni<yurumeMs){
        const t=kareAni/yurumeMs;
        oyuncu.dataset.poz=ayriliyor?'ayril':'yuru';
        beden.style.left=x1+(x2-x1)*t+'%';beden.style.top=y1+(y2-y1)*t+'%';
        beden.style.scale=String(.84+t*.16);
        const adimAni=ayriliyor?gecen-yerlesmeMs:kareAni;
        poz.style.transform=ayriliyor?'scaleX(-1)':'';
        if(ayriliyor&&kareAni<220)beden.style.opacity=String(kareAni/220);
        goster(yuruyus[Math.floor(adimAni/adimMs)%kareSayisi]);
      }else{
        const oturmaAni=(kareAni-yurumeMs)/136;
        const i=Math.min(5,Math.floor(oturmaAni));
        const ara=Math.min(1,oturmaAni-i);
        const yukselme=oturmaTemasi[i]+(oturmaTemasi[Math.min(5,i+1)]-oturmaTemasi[i])*ara;
        oyuncu.dataset.poz=ayriliyor?'kalk':'yerles';beden.style.left=x2+'%';beden.style.scale='1';
        beden.style.top=y2+(oturak-y2)*yukselme+'%';goster(oturma[i]);
      }
      if(gecen>=yurumeMs+yerlesmeMs){if(ayriliyor)oyuncu.hidden=true;else dinlen();bitir?.();return;}
      requestAnimationFrame(oyna);
    }
    requestAnimationFrame(oyna);
  });
  return oyuncu;
}
