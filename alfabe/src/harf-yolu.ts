import './harf-yolu.css';
import { sahneEfekti } from './canli-sahne';
import { finalSesi } from './final-ses';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import tuy from '../../assets/alfabe/gecit/24/tuy.webp?url';

const resimler = import.meta.glob<string>(['../../assets/alfabe/harf-yolu/*.webp','!../../assets/alfabe/harf-yolu/um-*.webp','!../../assets/alfabe/harf-yolu/um2.webp'],
  {eager:true,query:'?url',import:'default'});
const url = (ad:string) => ad === 'tuy' ? tuy : resimler['../../assets/alfabe/harf-yolu/'+ad+'.webp'];
export const yollar:Record<string,{ad:string;ses:string}> = {
  '03':{ad:'C ay beşiği',ses:'03'},
  '19':{ad:'Ö uykucu kurbağa',ses:'19'},
  '26':{ad:'Ü kurmalı ördek',ses:'26'},
  '27':{ad:'V kumdaki top',ses:'27'},
  '23':{ad:'Ş çiçeği',ses:'23'},
  '09':{ad:'Ğ yağmur havuzu',ses:'09'},
  '10':{ad:'H havuç köprüsü',ses:'10'},
  '07':{ad:'F fıskiye çoraplar',ses:'07'},
  '13':{ad:'J yengecin şapkası',ses:'13'},
  '05':{ad:'D deniz rüzgârı',ses:'05'},
  '20':{ad:'P büyüteci',ses:'20'},
  '02':{ad:'B gaga gagaya',ses:'02'},
  '04':{ad:'Ç çengeli',ses:'04'},
  '08':{ad:'G ayıcığın rafı',ses:'08'},
  '28':{ad:'Y kuş hamağı',ses:'28'},
  '29':{ad:'Z buz yolu',ses:'29'},
  '22':{ad:'S su hortumu',ses:'22'},
  '11':{ad:'I ışığı',ses:'11'}, '21':{ad:'R bilye yolu',ses:'21'},
  '14':{ad:'Kuşun yolu',ses:'k-yol'}, '25':{ad:'U rampası',ses:'25'}
};
type XY = [number,number];
const yumusak = (t:number) => t*t*(3-2*t);
function yer(e:HTMLElement,x:number,y:number) {
  e.style.left=x+'px'; e.style.top=y+'px';
}

export function yolKur(alan:HTMLElement,id:string,iz:number,sakla:(i:number)=>void,bitir:()=>void) {
  const sahne=document.createElement('section'), plan=document.createElement('div');
  const panorama=id==='14'||id==='11'||id==='25';
  const yeni=['05','20','02','04','08','10','07','13'].includes(id);
  const gece=['27','26','19','03','23','09'].includes(id);
  const resimli=yeni||gece||id==='28'||id==='29'||id==='22';
  sahne.className='hyo'; plan.className='hyo-plan';
  if(panorama)sahne.classList.add('hyo-genis');
  if(resimli)sahne.classList.add('hyo-resimli');
  sahne.dataset.cilaYok=''; sahne.setAttribute('aria-label',yollar[id].ad);
  sahne.append(plan); alan.replaceChildren(sahne);
  let kapali=false, kare=0, saat=0, olcek=1, komut='', tutan:number|undefined;
  let etkin:HTMLButtonElement[]=[];
  const harfli=gece||['21','22','28','29'].includes(id);
  let tamamlandi=false;
  let ses=finalSesi(sahne,yollar[id].ses,()=>harfli||yeni?'big':id==='14'?komut||undefined:'model');
  // -model yalnız örnek sözcük. Tamamlanınca harfin adını da söyleyen kayda geç.
  function harfiDuyur(){
    if(tamamlandi)return;
    tamamlandi=true;
    ses.kapat();
    ses=finalSesi(sahne,'bul-yeni-'+id,()=>'0');
    ses.soyle('0');
  }
  if(yeni&&!iz)ses.soyle('big',()=>!iz);
  function boyut(){
    const w=sahne.clientWidth,h=sahne.clientHeight;
    olcek=panorama?Math.max(h/941,w/2823):Math.min(w/1672,h/941);
    yer(plan,(w-1672*olcek)/2,(h-941*olcek)/2);
    plan.style.transform='scale('+olcek+')';
  }
  const goz=new ResizeObserver(boyut); goz.observe(sahne); boyut();
  function resim(ad:string,x=0,y=0,w=1672,h=941,ana:HTMLElement=plan) {
    const e=new Image(w,h); e.alt=''; e.draggable=false; e.src=url(ad);
    yer(e,x,y); ana.append(e); return e;
  }
  function dugme(ad:string,x:number,y:number,w:number,h:number) {
    const e=document.createElement('button');
    e.type='button'; e.disabled=true; e.setAttribute('aria-label',ad);
    e.style.width=w+'px'; e.style.height=h+'px'; yer(e,x,y); plan.append(e);
    return e;
  }
  function hareket(ms:number,ciz:(t:number)=>void){
    return new Promise<void>(bitti=>{
      const bas=performance.now();
      function oyna(an:number){
        if(kapali)return;
        const t=Math.min(1,Math.max(0,(an-bas)/ms)); ciz(t);
        if(t===1)bitti(); else kare=requestAnimationFrame(oyna);
      }
      oyna(bas);
    });
  }
  function dur(){
    izci?.remove();izci=undefined;
    clearTimeout(saat); elSakla(); komut=''; tutan=undefined;
    etkin.forEach(e=>e.disabled=true); etkin=[];
  }
  let izci:HTMLElement|undefined;
  function bekle(ad:string,liste:HTMLButtonElement[],hedef?:XY,yol?:XY[]){
    dur(); etkin=liste; etkin.forEach(e=>e.disabled=false);
    sahne.dataset.adim=komut=ad;
    if(harfli){if(ad==='harf')harfiDuyur();}
    else if(id!=='14'){if(ad==='harf'&&!resimli)ses.soyle('model');}
    else if(ad==='harf')ses.soyle(ad); else ses.soyle(ad,()=>komut===ad);
    function goster(){
      const r=plan.getBoundingClientRect();
      if(tutan===undefined){
        if(yol){
          izci?.remove();izci=document.createElement('div');
          plan.append(izci);
          izci.animate(yol.map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),{duration:2100,iterations:Infinity});
          elGoster({izle:izci});
        }else elGoster({nereden:liste[0],nereye:hedef?nokta(r.left+hedef[0]*olcek,r.top+hedef[1]*olcek):null});
      }
      saat=window.setTimeout(goster,3600);
    }
    saat=window.setTimeout(goster,1300);
  }
  function surukle(e:HTMLButtonElement,goster:(dx:number,dy:number)=>void,
    uygun:(dx:number,dy:number)=>boolean,tamam:()=>void) {
    let x=0,y=0;
    e.onpointerdown=p=>{
      if(tutan!==undefined||p.button!==0)return;
      izci?.remove();izci=undefined;
      elSakla(); tutan=p.pointerId; x=p.clientX; y=p.clientY; e.setPointerCapture(tutan);
    };
    e.onpointermove=p=>{
      if(tutan===p.pointerId&&e.hasPointerCapture(p.pointerId))goster((p.clientX-x)/olcek,(p.clientY-y)/olcek);
    };
    e.onlostpointercapture=e.onpointercancel=p=>{
      if(tutan===p.pointerId){tutan=undefined;goster(0,0);}
    };
    e.onpointerup=p=>{
      if(tutan!==p.pointerId||!e.hasPointerCapture(p.pointerId))return;
      tutan=undefined;
      const dx=(p.clientX-x)/olcek,dy=(p.clientY-y)/olcek;
      if(uygun(dx,dy)){dur();tamam();}else goster(0,0);
    };
    e.onclick=p=>{if(!p.detail&&!e.disabled&&tutan===undefined){dur();tamam();}};
  }
  // Hızlı sürüklemeden sonra Edge ilk dokunuşun click olayını atlayabiliyor.
  function dokun(e:HTMLButtonElement,is:()=>void){
    let bas:PointerEvent|undefined;
    e.onpointerdown=p=>{if(p.isPrimary&&p.button===0)bas=p;};
    e.onpointercancel=()=>{bas=undefined;};
    e.onpointerup=p=>{
      if(p.pointerType!=='touch'||p.pointerId!==bas?.pointerId)return;
      const yakin=Math.hypot(p.clientX-bas.clientX,p.clientY-bas.clientY)<18;
      bas=undefined;
      if(yakin&&!e.disabled)is();
    };
    e.onclick=()=>{if(!e.disabled)is();};
  }
  async function son(){
    if(kapali)return;
    sahne.dataset.adim='son'; 
    await hareket(1500,()=>{}); await ses.bekle(); if(!kapali)bitir();
  }
  function genis(ad:string){
    return resim(ad,(1672-2823)/2,0,2823,941);
  }
  function kusYolu(){
    genis('bahce');
    const tepki=genis('bahce-bos'); tepki.hidden=true;
    const hap=[360,350,393,350].map((w,i)=>{
      const h=Math.round(w*[625,653,550,655][i]/480);
      const p=resim('hap'+i,[199,209,189,209][i],881-h,w,h);
      p.hidden=true;return p;
    });
    const tahtalar=[0,1].map(i=>{
      const e=dugme('Tahta '+(i+1),755,681+i*89,490,88);
      resim('k-tahta',0,15,490,58,e); e.style.transformOrigin='0 44px';
      return e;
    });
    const pim=genis('bahce'); pim.style.clipPath='circle(28px at 1282px 588px)';
    const kus=dugme('Kuş',1270,655,212,200);
    const kareler=[193,154,193,193,169,184,137,180].map((h,i)=>{
      const w=Math.round(h*290/[397,302,337,315,252,290,242,352][i]);
      return resim('kus'+i,106-w/2,200-h,w,h,kus);
    });
    function poz(i:number,x:number,y:number){
      yer(kus,x-106,y-200); kareler.forEach((e,j)=>e.hidden=i!==j);
    }
    poz(0,1376,855);
    genis('bahce').style.clipPath='polygon(52% 21%,57% 22%,61% 21%,60% 29%,53% 29%)';
    const t=resim('tuy',0,0,75,57);t.hidden=true;
    function tak(e:HTMLElement,i:number){
      yer(e,715,539); e.style.transform='rotate('+(i===0?-44:36)+'deg) scaleX('+(i===0?1.04:0.93)+')';
    }
    function sira(){
      if(iz===2){bekle('harf',[kus]);return;}
      bekle(iz?'devam':'basla',tahtalar.slice(iz),[715,583]);
    }
    tahtalar.forEach((e,i)=>{
      if(i<iz)tak(e,i);
      surukle(e,(dx,dy)=>yer(e,755+dx,681+i*89+dy),
        (dx,dy)=>dy< -48 && Math.abs(142+i*89+dy)<135 && dx<90 && dx> -610,
        ()=>{
          tak(e,iz);
          const j=tahtalar.indexOf(e);
          [tahtalar[iz],tahtalar[j]]=[e,tahtalar[iz]];
          sakla(++iz); sira();
        });
    });
    dokun(kus,async()=>{
      dur(); sahne.dataset.adim='hop'; await ses.bekle(); if(kapali)return;
      const yol:XY[]=[[1376,855],[1100,829],[912,690],[740,563],[891,366],[1042,209]];
      for(let i=1;i<yol.length;i++){
        const [x,y]=yol[i-1],[a,b]=yol[i];
        if(i===4)kus.style.transform='scaleX(-1)';
        await hareket(667,f=>{
          const p=yumusak(Math.max(0,Math.min(1,(f-.16)/.62)));
          poz(Math.min(7,Math.floor(f*8)),x+(a-x)*p,y+(b-y)*p-Math.sin(p*Math.PI)*(i===5?36:80));
        });
      }
      t.hidden=false;
      await hareket(1050,f=>{yer(t,922-541*f,186+352*f+50*Math.sin(f*6.28));});
      t.hidden=true; tepki.hidden=false;
      await hareket(380,f=>hap.forEach((e,j)=>e.hidden=j!==Math.min(3,Math.floor(4*f))));
      void son();
    });
    sira();
  }
  function rampa(){
    genis('kaykay');
    for(const x of [460,940])resim('ayak',x-70,569,140,329);
    const govde=resim('rampa',405,365,590,530);
    govde.style.clipPath='inset(0 0 260px 0)';
    const yay=dugme('Rampanın alt kıvrımı',1040,669,590,260);
    resim('rampa',0,-270,590,530,yay).style.clipPath='inset(270px 0 0 0)';
    const tilki=dugme('Zıpzıp kaykayla kaysın',330,55,260,310);
    tilki.style.transformOrigin='130px 310px';
    const oran=[562,434,416,351,391,413,518,543,514,484,482,489];
    const merkez=[.49,.44,.45,.42,.44,.49,.47,.46,.51,.50,.47,.52];
    const pozlar=[178,216,216,227,208,203,189,183,204,207,207,197].map((w,i)=>{
      const h=Math.round(w*oran[i]/340);
      return resim('kay'+i,130-w*merkez[i],310-h,w,h,tilki);
    });
    const sapka=resim('sapka',800,95,132,84);
    sapka.hidden=true;
    function poz(i:number,x:number,y:number,a:number){
      pozlar.forEach((p,j)=>p.hidden=i!==j);
      yer(tilki,x-130,y-310);
      tilki.style.transform='rotate('+a+'deg)';
    }
    poz(0,460,370,0);
    function tak(){
      yay.hidden=true; govde.style.clipPath='none'; sakla(1);
      bekle('harf',[tilki]);
    }
    surukle(yay,(dx,dy)=>yer(yay,1040+dx,669+dy),
      (dx,dy)=>Math.abs(dx+635)<180&&Math.abs(dy)<154,tak);
    dokun(tilki,async()=>{
      dur(); sahne.dataset.adim='kay'; await ses.bekle(); if(kapali)return;
      await hareket(1100,t=>{
        const i=Math.min(11,Math.floor(t*12));
        if(t<.25){
          const p=yumusak(t*4);
          poz(i,460+57*p,370+255*p*p,90*p);
        }else if(t<.5){
          const a=(t-.25)*4*Math.PI;
          poz(i,700-183*Math.cos(a),625+178*Math.sin(a),90-180*(t-.25)*4);
        }else if(t<2/3){
          const p=(t-.5)*6;
          poz(i,883+53*p*p,625-260*p,-90+90*p*p);
        }else{
          const p=(t-2/3)*3;
          sapka.hidden=false;yer(sapka,904-220*p,89+80*p*p);
          poz(i,936+338*p,365-112*p*(1-p),-12*Math.sin(Math.PI*p));
        }
      });
      void son();
    });
    if(iz)tak();else bekle('basla',[yay],[700,765]);
  }
  function cicek(){
    const fon=dizi('23-ilk','23-su','23-gul','23-hapsu');
    const vana=resim('23-gul');
    const kino=dizi(...Array.from({length:8},(_,i)=>'23-kino-'+i));
    kino(-1);
    const cek=dugme('Vananın ucunu aşağı ve sola kıvır',1000,640,280,240);
    const kokla=dugme('Çiçeği koklat',538,474,256,303);
    function kivir(t:number){
      vana.hidden=t===0;
      vana.style.clipPath='inset(632px 403px 50px '+(1120-145*t)+'px)';
    }
    function ac(){
      fon(1);kivir(1);sakla(1);bekle('harf',[kokla]);
    }
    let indi=false;
    cek.addEventListener('pointerdown',()=>{if(tutan===undefined)indi=false;},{capture:true});
    surukle(cek,(x,y)=>{
      if(y>32&&Math.abs(x)<110)indi=true;
      kivir(indi&&y>0?Math.min(1,Math.max(0,-x/119)):0);
    },(x,y)=>indi&&x< -68&&y>5,ac);
    dokun(kokla,async()=>{
      dur();vana.hidden=true;fon(2);
      await hareket(200,t=>kino(Math.min(2,Math.floor(t*3))));
      fon(3);sahneEfekti('ruzgar',.6);
      await hareket(420,t=>{
        const i=3+Math.min(4,Math.floor(t*5));
        // Yalnız 3–5'te yanağın önündeki yapraklar alt katmandan gelir.
        fon(i<=5?3:2);kino(i);
      });
      kino(-1);fon(2);void son();
    });
    if(iz)ac();else{fon(0);kivir(0);bekle('basla',[cek],undefined,[[1136,736],[1144,814],[1080,835],[1002,785]]);}
  }
  function yagmur(){
    const fon=dizi('09-ilk','09-yay','09-havuz');
    const damla=resim('09-damla',1015,157,32,50);
    const dus=damla.animate([{transform:'translate(128px,0)'},{transform:'translate(0,286px)'}],
      {duration:920,iterations:Infinity,easing:'ease-in'});
    const eg=dugme('Pembe şeridin ortasını aşağı çek',817,38,425,190);
    const dok=dugme('Havuzu yağmurla doldur',800,12,460,204);
    const ordek=[223,165,173,223].map((h,i)=>{
      const w=[84,99,90,83][i],boy=Math.round(h*w/220);
      const e=resim('09-ordek'+i,0,0,w,boy);e.hidden=true;return e;
    });
    function yay(t:boolean){fon(t?1:0);damla.hidden=t;}
    function tak(){
      yay(true);dus.cancel();sakla(1);bekle('harf',[dok]);
    }
    surukle(eg,(x,y)=>yay(y>36&&Math.abs(x)<185),(x,y)=>y>79&&Math.abs(x)<185,tak);
    dokun(dok,async()=>{
      dur();damla.hidden=false;
      await hareket(290,t=>yer(damla,1014,-48+117*t*t));
      damla.hidden=true;fon(2);sahneEfekti('hop');
      await hareket(400,t=>{
        const i=Math.min(3,Math.floor(t*4));
        ordek.forEach((e,j)=>{e.hidden=j!==i;if(!e.hidden)yer(e,930+108*yumusak(t),116-e.height);});
      });
      void son();
    });
    if(iz)tak();else{yay(false);bekle('basla',[eg],[1030,285]);}
  }
  function havuc(){
    const fon=dizi('h-kopru','h-uzat');
    const tut=resim('h-tut'),sonuc=resim('h-yaprak');
    tut.hidden=sonuc.hidden=true;
    tut.style.clipPath=sonuc.style.clipPath='polygon(0 0,100% 0,100% 100%,65% 100%,65% 52%,0 52%)';
    fon(0);
    const bos=resim('h-bos',602,452,440,78);
    const cek=dugme('Köprüyü sağ direğe uzat',505,380,214,195);
    const kuzu=dugme('Kuzuyu karşıya geçir',377,213,260,250);
    kuzu.style.transformOrigin='50% 100%';
    const pozlar=[327,323,292,316].map((h,i)=>{
      const boy=Math.round(h*260/340);
      const e=resim('h-kuzu'+i,0,250-boy,260,boy,kuzu);
      e.hidden=i!==0;return e;
    });
    function uzat(t:number){
      bos.hidden=t===1;
      bos.style.clipPath='inset(0 0 0 '+t*416+'px)';
      yer(cek,505+405*t,380);
    }
    function hazir(){
      uzat(1);sakla(1);bekle('harf',[kuzu]);
    }
    surukle(cek,(x,y)=>uzat(Math.abs(y)<150?Math.min(1,Math.max(0,x/405)):0),
      (x,y)=>x>305&&Math.abs(y)<150,hazir);
    dokun(kuzu,async()=>{
      dur();kuzu.classList.remove('hat-parla');sahne.dataset.adim='kos';sahneEfekti('hop');
      await hareket(400,t=>{
        const i=Math.min(3,Math.floor(t*4));
        pozlar.forEach((e,j)=>e.hidden=j!==i);
        yer(kuzu,377+290*yumusak(t),213-(i===2?14:0));
        if(t>=.5)fon(1);
      });
      kuzu.hidden=true;tut.hidden=false;
      await hareket(250,()=>{});
      if(kapali)return;
      sonuc.hidden=false;sahneEfekti('tik');void son();
    });
    if(iz)hazir();else bekle('basla',[cek],[1020,480]);
  }
  function fiskiye(){
    resim('f-askilik');
    const asili=resim('f-asili');
    const ufur=resim('f-balina');ufur.hidden=true;
    ufur.style.clipPath='inset(0 790px 0 0)';
    const mandal=resim('f-mandal');mandal.hidden=true;
    const suruler=[[1503,143],[1419,478]].map(([x,y])=>
      [260,340,347,352].map((w,i)=>{
        const h=Math.round([343,267,276,270][i]*w/385);
        const merkez=Math.round([320,241,238,233][i]*w/385);
        const e=resim('f-sis'+i,x-merkez,y,w,h);
        e.hidden=true;return e;
      }));
    const tasi=dugme('Islak çorabı kısa kola geçir',574,450,215,270);
    tasi.style.transformOrigin='130px 0';
    resim('f-corap',20,0,170,242,tasi);
    const uzat=dugme('Çorabı sağa kaydır',918,415,231,302);
    const ust=dugme('Üst çoraba üfle',1320,60,285,322);
    const alt=dugme('Alt çoraba üfle',1240,390,286,349);
    function kaydir(x:number){
      const f=Math.max(0,Math.min(1,x/378));
      asili.hidden=f===0;
      asili.style.clipPath='inset(415px '+(630-310*f)+'px 465px 985px)';
      yer(tasi,574+325+378*f,447);
      yer(uzat,918+378*f,415);
    }
    function tak(){
      sakla(1);kaydir(0);bekle('as',[uzat],[1410,560]);
    }
    function hazir(){
      sakla(2);tasi.hidden=true;
      asili.style.clipPath='none';asili.hidden=false;
      bekle('harf',[ust]);
    }
    asili.hidden=true;
    surukle(tasi,(x,y)=>yer(tasi,574+Math.min(360,Math.max(-60,x)),450+Math.max(-150,Math.min(170,y))),
      (x,y)=>x>210&&x<475&&Math.abs(y)<140,tak);
    surukle(uzat,kaydir,(x,y)=>x>277&&Math.abs(y)<160,hazir);
    [ust,alt].forEach((e,j)=>dokun(e,async()=>{
      dur();sahneEfekti('ruzgar',.5);ufur.hidden=mandal.hidden=false;
      mandal.style.clipPath='inset(0 0 '+(j?0:554)+'px 980px)';
      await hareket(400,t=>{
        suruler[j].forEach((p,i)=>p.hidden=i!==Math.min(3,Math.floor(t*4)));
      });
      if(kapali)return;
      if(j)void son();else bekle('alt',[alt]);
    }));
    if(iz===1)tak();else if(iz===2)hazir();else bekle('basla',[tasi],[1030,557]);
  }
  function yengec(){
    resim('j-iskele');
    const kanca=resim('j-kanca');
    const cek=dugme('Çubuğun ucunu sola ve yukarı kıvır',740,621,266,283);
    const kaldir=dugme('Şapkayı yukarı kaldır',170,278,420,246);
    const sapka=resim('j-sapka',180,497,400,228);
    const selam=[0,1,2,4].map(i=>{
      const e=resim('j-yengec'+i,207,201,346,313);e.hidden=true;return e;
    });
    function kivir(f:number){
      kanca.hidden=f===0;
      kanca.style.clipPath=f===1?'none':'inset('+(700-210*f)+'px 752px 0 '+(830-510*f)+'px)';
      yer(sapka,180,497-222*Math.max(0,(f-.7)/.3));
    }
    let solda=false;
    function tut(){kivir(1);sakla(1);bekle('harf',[kaldir],[380,170]);}
    cek.addEventListener('pointerdown',()=>{if(tutan===undefined)solda=false;},{capture:true});
    surukle(cek,(x,y)=>{
      if(x< -220&&y> -115)solda=true;
      kivir(Math.max(0,Math.min(.7,-x/600))+(solda&&x< -300?Math.min(.3,Math.max(0,-y/600)):0));
    },(x,y)=>solda&&x< -330&&y< -100,tut);
    function cevir(f:number){
      sapka.style.transform='translateY('+(-140*Math.sin(f*Math.PI))+'px) rotate('+180*f+'deg)';
    }
    let oran=0;
    surukle(kaldir,(_,y)=>{oran=Math.max(0,Math.min(.5,-y/320));cevir(oran);},
      (x,y)=>Math.abs(x)<180&&y< -90,async()=>{
        sahne.dataset.adim='selam';sahneEfekti('hop');
        await hareket(320,t=>cevir(oran+(1-oran)*yumusak(t)));
        sapka.hidden=true;
        await hareket(400,t=>selam.forEach((e,i)=>e.hidden=i!==Math.min(3,Math.floor(t*4))));
        void son();
      });
    if(iz)tut();else{kivir(0);bekle('basla',[cek],undefined,[[870,754],[708,831],[510,822],[385,742],[381,569]]);}
  }
  function yelken(){
    resim('d-deniz');
    const tekne=document.createElement('div');plan.append(tekne);yer(tekne,405,30);
    const rulo=resim('d-kapali',0,0,830,844,tekne);
    const acik=resim('d-tekne',0,0,830,838,tekne);
    const kulak=[315,374,434,363].map((w,i)=>{
      // Sağ üst hücre, alt sıradaki kulağın başladığı 535. satırdan önce biter.
      const h=Math.round(w*[527,441,379,491][i]/470);
      return resim('d-kino'+i,383-w,689-h,w,h,tekne);
    });
    const poz=(i:number)=>kulak.forEach((e,j)=>e.hidden=i!==j);
    poz(0);
    const bas=dugme('Sağa yay çizerek yelkeni aç',710,10,280,240);
    const es=dugme('Rüzgârı sağa sürükle',580,169,665,440);
    let dondu=false;
    function ac(f:number){
      rulo.hidden=f===1;acik.hidden=f===0;
      acik.style.clipPath=f===1?'none':'inset(0 0 '+(100-100*f)+'% 0)';
      rulo.style.clipPath='inset('+100*f+'% 0 0 0)';
    }
    function hazir(){
      ac(1);iz=1;sakla(1);bekle('harf',[es],[1240,390]);
    }
    surukle(bas,(x,y)=>{
      if(!x&&!y)dondu=false;
      if(x>220&&y>45&&y<435)dondu=true;
      ac(Math.min(.97,Math.max(0,dondu?y/530:x/900)));
    },(x,y)=>dondu&&Math.abs(x)<214&&y>370,hazir);
    let tur=0;
    surukle(es,()=>{},(x,y)=>x>155&&Math.abs(y)<245,async()=>{
      sahne.dataset.adim='es';sahneEfekti('ruzgar',.6);
      const sonTur=++tur===2;
      await hareket(400,t=>{
        yer(tekne,(sonTur?484:405)+(sonTur?229:79)*yumusak(t),30-10*Math.sin(t*Math.PI));
        const i=Math.min(3,Math.floor(t*4));
        poz(sonTur?3-i:i);
      });
      if(sonTur){await ses.bekle();void son();}
      else{yer(es,659,169);bekle('esinti',[es],[1300,390]);}
    });
    if(iz)hazir();else{
      ac(0);
      bekle('basla',[bas],undefined,[[840,120],[1030,135],[1170,235],[1215,390],[1160,545],[1030,629],[850,664],[850,664]]);
    }
  }
  function dizi(...adlar:string[]){
    const kareler=adlar.map(ad=>resim(ad));
    return (n:number)=>kareler.forEach((e,i)=>e.hidden=i!==n);
  }
  function buyutec(){
    const cerceve=dizi('p-ilk','p-dar','p-orta','p-acik');
    const kulak=resim('p-kino',0,0,831,941),selam=resim('p-selam'),gul=resim('p-gul');
    kulak.hidden=selam.hidden=gul.hidden=true;
    const cevir=dugme('Büyüteci sağa çevir',779,24,245,446);
    const noktalar:XY[]=[[1222,250],[1175,335],[1290,324]];
    // Edge yakın dokunuşu tek etkin düğmeye taşıyabilir. Üç hedef de
    // sahnede kalsın, basılan noktanın gerçekten sırada olduğunu denetle.
    let siradaki=0;
    const benekler=noktalar.map(([x,y],i)=>{
      const e=dugme('Benek '+(i+1),x-54,y-53,108,106);
      const im=resim('p-acik',54-x,53-y,1672,941,e);
      im.style.clipPath='circle(32px at '+x+'px '+y+'px)';
      e.hidden=true;return e;
    });
    function ac(f:number){
      cerceve(f<.12?0:f<.48?1:f<.84?2:3);
    }
    function sira(i:number){
      siradaki=i;
      benekler.forEach(e=>e.hidden=false);
      bekle(i?'benek'+i:'harf',[benekler[i],...benekler.filter((_,j)=>i!==j)]);
    }
    function tak(){
      ac(1);iz=1;sakla(1);sira(0);
    }
    surukle(cevir,(x)=>ac(Math.min(.99,Math.max(0,x/405))),
      (x,y)=>x>270&&Math.abs(y)<320,tak);
    benekler.forEach((e,i)=>dokun(e,async()=>{
      if(i!==siradaki)return;
      sahneEfekti('tik');
      if(i<2){sira(i+1);return;}
      dur();benekler.forEach(b=>b.hidden=true);sahne.dataset.adim='selam';
      await hareket(400,t=>{
        const j=Math.min(3,Math.floor(t*4));
        kulak.hidden=j!==1;selam.hidden=j!==2;gul.hidden=j!==3;
      });
      await ses.bekle();void son();
    }));
    if(iz)tak();else{ac(0);bekle('basla',[cevir],[1390,282]);}
  }
  function raf(){
    resim('g-raf');
    const bakis=resim('g-acik',0,0,1672,712);
    bakis.style.clipPath='inset(0 1036px 0 0)';
    const kol=resim('g-acik',0,0,1672,712);
    const cek=dugme('Rafı sola çek',1140,421,281,250);
    const oyuncak=dugme('Ayıcığı rafa oturt',878,443,160,239);
    const oturus=[1,2,3].map(i=>resim('g-ayicik-'+i,0,0,160,239,oyuncak));
    const otur=(n:number)=>oturus.forEach((e,i)=>e.hidden=i!==n);
    otur(2);
    const papyon=resim('g-papyon',42,111,76,36,oyuncak);
    function ac(f:number){
      kol.hidden=f===1;
      kol.style.clipPath='inset(440px '+(288+345*f)+'px 132px 1000px)';
    }
    function tasi(f:number){
      yer(oyuncak,878+242*f,443-172*f-78*Math.sin(f*Math.PI));
      oyuncak.style.transform='rotate('+(180+180*f)+'deg)';
    }
    let oran=0;
    function hazir(){
      ac(1);tasi(0);bekle('harf',[oyuncak],[1198,383]);
    }
    surukle(cek,dx=>ac(Math.min(1,Math.max(0,-dx/185))),
      (dx,dy)=>dx< -118&&Math.abs(dy)<130,()=>{
        sahneEfekti('tik');iz=1;sakla(1);hazir();
      });
    surukle(oyuncak,(dx,dy)=>{
      oran=Math.min(1,Math.max(0,Math.min(dx/242,-dy/185)));
      tasi(oran);
    },(dx,dy)=>dx>115&&dx<400&&dy< -100&&dy> -346,async()=>{
      await hareket(260,t=>{
        otur(t*260<87?0:t*260<173?1:2);
        tasi(oran+(1-oran)*yumusak(t));
      });
      bakis.hidden=true;sahneEfekti('hop');
      await hareket(850,t=>{
        papyon.style.transform='translateY('+(-126*Math.sin(t*Math.PI))+'px) rotate('+360*yumusak(t)+'deg)';
      });
      await ses.bekle();void son();
    });
    if(iz)hazir();else{ac(0);tasi(0);bekle('basla',[cek],[1030,524]);}
  }
  function cengel(){
    resim('c-iskele');
    const gul=resim('c-gul',0,0,720,941);
    const ip=resim('c-kanca',780,0,540,665);
    ip.style.clipPath='inset(0 0 608px 0)';
    const uzanti=resim('c-kanca',780,51,540,665);
    uzanti.style.clipPath=ip.style.clipPath;
    const yay=resim('c-yay',780,0,540,552),kanca=resim('c-kanca',780,0,540,665);
    const sepet=Array.from({length:19},(_,i)=>{
      const e=resim('c-ordek'+String(i).padStart(2,'0'),901,696,218,206);
      e.style.transformOrigin='109px 31px';return e;
    });
    const cek=dugme('Aşağı çek ve sola kıvır',914,373,317,219);
    const salla=dugme('Sepeti salla',860,594,300,263);
    function kaldir(y:number,takildi:boolean,n=0){
      yay.hidden=takildi;kanca.hidden=!takildi;
      yer(takildi?kanca:yay,780,y);
      sepet.forEach((e,i)=>{e.hidden=i!==n;yer(e,901,takildi?617+y:696);});
    }
    let indi=false;
    async function tak(){
      gul.hidden=false;
      if(!iz){
        sahneEfekti('tik');
        await hareket(420,t=>kaldir(79*(1-yumusak(t)),true,Math.min(4,Math.floor(t*5))));
        if(kapali)return;
        iz=1;sakla(1);
      }
      kaldir(0,true,4);bekle('harf',[salla]);
    }
    cek.addEventListener('pointerdown',()=>{if(tutan===undefined)indi=false;},{capture:true});
    surukle(cek,(dx,dy)=>{
      if(dy<22)indi=false;
      if(dy>65&&Math.abs(dx)<65)indi=true;
      const bagli=indi&&dx< -48&&dy>=65;
      kaldir(bagli?79:Math.min(79,Math.max(0,dy)),bagli);
    },(dx,dy)=>indi&&dy>=65&&dx< -48,()=>void tak());
    dokun(salla,async()=>{
      dur();sahneEfekti('hop');
      await hareket(1400,t=>{
        const i=Math.min(18,5+Math.floor(t*14));
        sepet.forEach((e,j)=>{
          e.hidden=j!==i;
          e.style.transform='rotate('+Math.sin(t*Math.PI*2)*(1-.4*t)*28+'deg)';
        });
      });
      await ses.bekle();void son();
    });
    gul.hidden=true;kaldir(0,false);
    if(iz)void tak();else bekle('basla',[cek],undefined,[[1070,495],[1070,597],[1065,620],[1005,622],[958,592]]);
  }
  function gagalar(){
    const fon=dizi('b-ilk','b-ara','b-tunek','b-ot');
    const ac=dugme('Üst tüneği sağa aç',770,42,249,334);
    const kat=[dugme('Sarı civciv',880,102,324,278),dugme('Mavi civciv',880,422,333,277)];
    const kuslar=[[339,272,303,307],[327,266,295,301]].map((boy,j)=>boy.map((h,i)=>{
      const w=Math.round(204*250/h);
      return resim((j?'b-mavi':'b-sari')+i,0,0,w,204);
    }));
    function poz(j:number,i:number,x:number,y:number){
      kuslar[j].forEach((e,k)=>{
        e.hidden=i!==k;
        if(!e.hidden)yer(e,x-e.width/2,y-204);
      });
    }
    function asagi(f:number){
      fon(f<.19?0:f<.76?1:2);
      poz(0,f<.19?-1:0,964,675);
      poz(1,f<.19?-1:0,1124,675);
    }
    let duyulan=0,oynuyor=false;
    async function ot(j:number){
      duyulan|=1<<j;
      if(oynuyor)return;
      oynuyor=true;
      dur();sahne.dataset.adim='ot';
      // İkinci parmak aynı anda diğer kuşa da dokunabilir.
      kat.forEach(e=>e.disabled=false);etkin=kat;
      sahneEfekti('kus');
      await hareket(400,t=>{
        const i=Math.min(3,Math.floor(t*4));
        poz(0,j===0||duyulan===3?i:0,1037,362);
        poz(1,j===1||duyulan===3?i:0,1054,675);
        if(duyulan===3&&i>=2)fon(3);
      });
      if(kapali)return;
      if(duyulan===3){
        dur();fon(3);poz(0,2,1037,362);poz(1,2,1054,675);
        await ses.bekle();void son();
      }else{
        poz(0,0,1037,362);poz(1,0,1054,675);
        oynuyor=false;bekle('diger',[kat[1-j],kat[j]]);
      }
    }
    kat.forEach((e,j)=>{
      e.onpointerdown=p=>{if(p.button===0&&!e.disabled)void ot(j);};
      e.onclick=p=>{if(!p.detail&&!e.disabled)void ot(j);};
    });
    async function tak(){
      fon(2);
      if(!iz){
        sahne.dataset.adim='hop';sahneEfekti('hop');
        await hareket(400,t=>{
          const f=yumusak(t);
          poz(0,Math.min(3,Math.floor(t*4)),964+73*f,675-313*f-50*Math.sin(f*Math.PI));
          poz(1,0,1124-70*f,675);
        });
        if(kapali)return;
        iz=1;sakla(1);
      }
      poz(0,0,1037,362);poz(1,0,1054,675);
      bekle('harf',kat);
    }
    surukle(ac,x=>asagi(x/300),(x,y)=>x>198&&Math.abs(y)<226,tak);
    if(iz)void tak();else{asagi(0);bekle('basla',[ac],[1250,202]);}
  }
  function hamak(){
    resim('y-fon');
    const gul=resim('y-gul');gul.hidden=true;
    const dal=dugme('Çatal dalı gövdeye tak',1080,487,450,351);
    resim('dal',0,0,450,351,dal);
    const yuva=dugme('Kuşları hamağa yatır',1020,70,640,260);
    const mavi=[142,155,149,143].map((w,i)=>resim('mavi'+i,0,0,w,Math.round(w*[222,184,206,185][i]/215),yuva));
    const pembe=[131,144,124,119].map((w,i)=>resim('pembe'+i,0,0,w,Math.round(w*[238,209,253,250][i]/215),yuva));
    resim('hamak',140,100,360,97,yuva);
    function uc(i:number,t:number){
      for(const grup of [mavi,pembe]){
        grup.forEach((p,j)=>p.hidden=j!==i);
        const p=grup[i], sol=grup===mavi;
        const x=154+166*t;
        yer(p,(sol?x-p.width:640-x),116-p.height*.48-24*Math.sin(Math.PI*t)-17*t);
      }
    }
    uc(0,0);
    function tak(){
      yer(dal,604,48);sakla(1);bekle('harf',[yuva]);
    }
    surukle(dal,(x,y)=>yer(dal,1080+x,487+y),
      (x,y)=>Math.abs(x+476)<163&&Math.abs(y+439)<168,tak);
    dokun(yuva,async()=>{
      dur();sahne.dataset.adim='uc';
      await hareket(400,t=>{
        const f=yumusak(t);
        yer(yuva,1020-511*f,70-64*f);
        uc(Math.min(3,Math.floor(t*4)),f);
      });
      gul.hidden=false;
      void son();
    });
    if(iz)tak();else bekle('basla',[dal],[829,224]);
  }
  function kizak(){
    resim('z-fon');
    const buz=resim('buz',295,296,1240,493);
    const cek=dugme('Buzu sol alt köşeye uzat',1315,200,272,192);
    const kay=dugme('Pengueni kaydır',1315,70,220,240);
    kay.style.transformOrigin='110px 240px';
    const pozlar=[316,304,278,311,316,293,271,247,327,328,316,316].map((boy,i)=>{
      const h=Math.round(220*boy/310);
      const p=resim('kizak'+(1+Math.floor(i/4))+'-'+i%4,0,240-h,220,h,kay);
      p.hidden=i!==0;return p;
    });
    function uzat(t:number){
      buz.style.clipPath='inset(0 0 0 '+(100-100*t)+'%)';
      yer(cek,1315-1170*t,200+470*t);
    }
    function tak(){
      uzat(1);cek.hidden=true;sakla(1);bekle('harf',[kay]);
    }
    surukle(cek,(x,y)=>uzat(Math.max(0,Math.min(1,-x/1170,y/470+.12))),
      (x,y)=>x< -867&&y>290&&Math.abs(y+.4*x)<195,tak);
    dokun(kay,async()=>{
      dur();sahne.dataset.adim='kay';
      await hareket(1100,t=>{
        const i=Math.min(11,Math.floor(t*12));
        pozlar.forEach((p,j)=>p.hidden=i!==j);
        const f=yumusak(Math.max(0,Math.min(1,(t-.12)/.61)));
        const x=1425-1234*f;
        const egim=Math.min(1,f*9,(1-f)*10);
        yer(kay,x-110,Math.min(783,310+45*egim+(1425-x)*.397)-240);
        kay.style.transform='rotate('+(-21.6*egim)+'deg)';
      });
      void son();
    });
    if(iz)tak();else{uzat(0);bekle('basla',[cek],[280,766]);}
  }
  function hortum(){
    const kareler=Array.from({length:7},(_,i)=>resim('s'+i));
    function goster(n:number){
      kareler.forEach((e,j)=>e.hidden=n!==j);
    }
    const ust=dugme('Hortumu üst kayanın üzerine çek',881,420,368,192);
    const alt=dugme('İkinci kıvrımı sağa çek',698,457,345,215);
    const su=dugme('Musluğu aç',1360,10,290,223);
    function sira(){
      goster(iz);
      if(iz===0)bekle('basla',[ust],[830,211]);
      else if(iz===1)bekle('devam',[alt],[1380,702]);
      else bekle('harf',[su]);
    }
    function ilerle(){sakla(++iz);sira();}
    surukle(ust,(x,y)=>goster(y< -125&&x<95?1:0),
      (x,y)=>y< -160&&x<95&&x> -600,ilerle);
    surukle(alt,(x,y)=>goster(x>245&&y> -72?2:1),
      (x,y)=>x>320&&y> -72&&y<370,ilerle);
    dokun(su,async()=>{
      dur();sahne.dataset.adim='su';
      await hareket(400,t=>goster(3+Math.min(3,Math.floor(t*4))));
      void son();
    });
    sira();
  }
  function rayVeIsik(isik:boolean){
    if(isik)genis('magara');else resim(arka);
    const sonuc=isik?genis('aydinlik'):resim('r-son'); sonuc.hidden=true;
    const [x,y]=isik?[1260,785]:[1370,810];
    const [a,b]=isik?[835,456]:[743,618];
    const parca=dugme(isik?'Işık çubuğu':'Kırmızı ray',0,0,isik?122:390,isik?666:126);
    if(isik)resim('bar',28,0,66,666,parca);
    else resim('ray',0,28,390,70,parca);
    function tasi(dx:number,dy:number){
      yer(parca,x+dx-parca.offsetWidth/2,y+dy-parca.offsetHeight/2);
      const p=Math.max(0,Math.min(1,dx/(a-x)));
      parca.style.transform='rotate('+(isik?77*(1-p):44*p)+'deg)';
    }
    tasi(0,0);
    const bas=dugme(isik?'Işığı yak':'Bilyeyi bırak',isik?760:514,isik?108:410,150,isik?665:160);
    if(!isik)resim('bilye',42,44,78,78,bas).style.clipPath='circle(49%)';
    function tak(){
      tasi(a-x,b-y); sakla(1); bekle('harf',[bas]);
    }
    surukle(parca,tasi,(dx,dy)=>Math.abs(x+dx-a)<170&&Math.abs(y+dy-b)<185,tak);
    bas.onclick=async()=>{
      dur(); sahne.dataset.adim='ac';await ses.bekle();if(kapali)return;
      if(!isik){
        await hareket(660,t=>yer(bas,514+308*t*t,410+208*t*t));
        await hareket(260,t=>yer(bas,822+134*t,618-61*t-78*Math.sin(Math.PI*t)));
      }
      bas.hidden=parca.hidden=true;sonuc.hidden=false;
      plan.querySelectorAll<HTMLElement>('.hyo-kenar').forEach(e=>{
        e.style.backgroundImage='url('+sonuc.src+')';
      });
      void son();
    };
    if(iz)tak();else bekle('basla',[parca],[a,b]);
  }
  function besik(){
    resim('03-fon');
    const ay=resim('03-ay',158,21,738,800),ayi=document.createElement('div');
    plan.append(ayi);
    const pozlar=Array.from({length:13},(_,i)=>{
      const ad=i<5?'03-yakala-'+(i+1):'03-salla-'+(i-4);
      const e=resim(ad,0,0,355,382,ayi);
      if(i>=9){
        // Takke dışarı taşarken gövde ayla aynı eksende sallanır.
        e.style.transformOrigin='355px 312px';
        e.style.transform='scale('+[1.025,1.055,1.095,1.14][i-9]+')';
      }
      return e;
    });
    const poz=(n:number)=>pozlar.forEach((e,i)=>e.hidden=i!==n);
    const uyku=dizi('03-uyku','03-acik','03-son');uyku(-1);
    const takke=resim('03-takke',310,400,226,258);takke.hidden=true;
    const yay=dugme('Ayın ucundan sola, aşağı ve sağa dön',570,38,346,256);
    const salla=dugme('Ayıcığı salla',250,273,644,528);
    let sol=false,alt=false;
    function yakala(t:number,n=0){
      poz(n);
      ay.style.clipPath='inset(0 0 '+(51*(1-t))+'% 0 round 0 0 0 '+(65*(1-t))+'px)';
      ay.style.transform='rotate('+(18*(1-t))+'deg)';
      yer(ayi,440-96*t,420-102*t);
    }
    function hazir(){yakala(1,4);sakla(1);bekle('harf',[salla]);}
    surukle(yay,(x,y)=>{
      if(!x&&!y)sol=alt=false;
      if(x< -212&&y<390)sol=true;
      if(sol&&x< -180&&y>250)alt=true;
      yakala(sol?Math.min(.54,Math.max(0,y/990)):0);
    },(x,y)=>alt&&x> -233&&y>395,async()=>{
      await hareket(420,t=>yakala(.54+.46*yumusak(t),Math.min(4,Math.floor(t*5))));hazir();
    });
    dokun(salla,async()=>{
      dur();
      await hareket(790,t=>{
        poz(Math.min(12,5+Math.floor(t*8)));
        const aci=12*Math.sin(t*2*Math.PI);
        for(const e of [ay,ayi]){
          e.style.transformOrigin=(527-e.offsetLeft)+'px '+(421-e.offsetTop)+'px';
          e.style.transform='rotate('+aci+'deg)';
        }
      });
      ay.hidden=ayi.hidden=true;uyku(0);await hareket(390,()=>{});
      uyku(1);takke.hidden=false;
      await hareket(840,t=>{
        yer(takke,310+982*t,404-180*t-269*Math.sin(Math.PI*t));
        takke.style.transform='rotate('+(t-1)*105+'deg)';
      });
      takke.hidden=true;uyku(2);void son();
    });
    if(iz)hazir();else{yakala(0);bekle('basla',[yay],undefined,[[751,148],[490,119],[299,290],[247,464],[385,645],[670,734]]);}
  }
  function kurba(){
    resim('19-uyku');
    const goz=resim('19-uyan'),balon=resim('19-balon',682,349,278,261);
    balon.hidden=true;balon.style.transformOrigin='left bottom';
    const sasir=resim('19-sevinc');sasir.hidden=true;sasir.style.clipPath='inset(50% 17% 39% 72%)';
    // Kanat açıklığı yerine mavi başı hizala. İlk dört poz gözlerde de kullanılıyor.
    const olcu=[
      [216,100,127,138],[92,154,99,41],[145,112,132,44],[197,103,128,129],
      [168,112,132,105],[106,122,137,46],[128,113,133,43],[172,109,131,110]
    ];
    const kanat=olcu.map(([h,w],i)=>resim((i<4?'19-sinek':'19-ara')+(i%4),0,0,w,Math.round(h*w/180)));
    const ucus=[0,4,1,5,2,6,3,7];
    const sol=dugme('Sineği ilk göz kapağına indir',264,142,244,224);
    const sag=dugme('Öbür göze hoplat',350,176,220,257);
    const ufle=dugme('Baloncuk üfle',533,170,313,353);
    function kon(x:number,y:number,i=0){
      kanat.forEach((e,j)=>{
        e.hidden=i!==j;
        if(i===j){
          const [,w,cx,cy]=olcu[i];
          yer(e,x+17-cx*w/180,y-38-cy*w/180);
        }
      });
    }
    function adim(n:number){
      sakla(n);goz.hidden=!n;goz.style.clipPath=n===1?'inset(0 66.2% 0 0)':'none';
      if(!n){kon(380,305);bekle('basla',[sol],[466,388]);}
      else if(n===1){kon(463,298);bekle('ikinci',[sag],[671,377]);}
      else{kon(672,295);bekle('harf',[ufle]);}
    }
    [sol,sag].forEach((b,i)=>{
      const x=i?463:380,y=i?298:305,hedef=i?672:463;
      surukle(b,(dx,dy)=>kon(Math.max(84,Math.min(1588,x+dx)),Math.max(130,Math.min(i&&dx<140?298:396,y+dy))),(dx,dy)=>Math.abs(x+dx-hedef)<(i?105:78)&&dy>(i?-55:25)&&dy<200,async()=>{
        await hareket(320,t=>kon(hedef+9*Math.sin(t*12),391-21*Math.sin(t*Math.PI),Math.min(3,Math.floor(t*4))));
        adim(i+1);
      });
    });
    dokun(ufle,async()=>{
      dur();balon.hidden=sasir.hidden=false;
      await hareket(800,t=>{
        // Balonun ağzı (682,610) sabit. Sağ göz ve sineğin iniş hattı açık kalır.
        balon.style.transform='rotate(17deg) scale('+yumusak(t)+')';
        kon(672+210*yumusak(t),295+112*yumusak(t)-110*Math.sin(t*Math.PI),ucus[Math.min(7,Math.floor(t*8))]);
      });void son();
    });
    adim(iz);
  }
  function bilyeler(){
    resim('26-fon');
    const gul=resim('26-sevinc');gul.style.clipPath='inset(0 56% 0 0)';
    const top=[1372,1528].map(x=>resim('26-nokta',x-67,695,134,134));
    const tut=[1372,1528].map((x,i)=>dugme(i?'Sağ noktayı yukarı it':'Sol noktayı yukarı it',x-78,630,156,255));
    const cevir=dugme('Ördeğin tekerlerini döndür',852,220,315,435);
    const pedal=[0,4,1,5,2,6,3,7];
    const poz=[215,216,218,218,214,215,223,213].map((h,i)=>{
      const w=[148,148,148,148,150,149,145,151][i];
      return resim((i<4?'26-oyuncak':'26-ara')+(i%4),0,0,w,Math.round(h*w/200));
    });
    function ordek(t:number,k=0){
      const aci=t<=1?19*t:19+161*yumusak(t-1);
      poz.forEach((e,i)=>{
        e.hidden=i!==k;
        yer(e,1015-e.width/2,694-e.height-15*Math.min(1,t)-196*Math.max(0,t-1));
        e.style.transform='rotate('+aci+'deg)';
      });
    }
    function sira(n:number){
      gul.hidden=n<2;ordek(n);
      if(n===2)bekle('harf',[cevir]);
      else bekle(n?'ikinci':'basla',[tut[n]],[n?1192:837,101]);
    }
    tut.forEach((b,i)=>{
      const x=i?1461:1305,hedef=i?1125:770;
      if(iz>i)yer(top[i],hedef,34);
      surukle(b,(dx,dy)=>yer(top[i],Math.max(0,Math.min(1538,x+dx)),Math.max(0,Math.min(807,695+dy))),
        (dx,dy)=>dy< -385&&Math.abs(x+dx-hedef)<225,async()=>{
          const a=top[i].offsetLeft,y=top[i].offsetTop;
          await hareket(260,t=>yer(top[i],a+(hedef-a)*yumusak(t),y+(34-y)*yumusak(t)));
          await hareket(400,t=>ordek(i+t,Math.min(3,Math.floor(4*t))));
          sakla(i+1);sira(i+1);
        });
    });
    dokun(cevir,async()=>{
      dur();sahneEfekti('hop');
      await hareket(800,t=>ordek(2,pedal[Math.min(7,Math.floor(t*8))]));void son();
    });
    sira(iz);
  }
  function kum(){
    resim('27-fon');
    // İki poz aynı sahili ve alt kesimi paylaşır.
    const bak=resim('27-bekle',959,169,705,772),gul=resim('27-sevinc',959,169,705,772);
    gul.hidden=true;
    const kol=resim('27-kanat',-178,829,700,52);kol.style.transformOrigin='right center';
    const pim=resim('27-fon');pim.style.clipPath='inset(87% 66.6% 5.1% 29.1% round 38px)';
    const top=resim('27-top',0,0,288,288);
    const fok=[374,168,287,194].map((h,i)=>{
      const w=[245,331,286,319][i],e=resim('27-fok'+i,0,0,w,Math.round(h*w/330));e.hidden=true;return e;
    });
    const cek=dugme('Sol kanadı yukarı kaldır',4,646,424,288),bas=dugme('Foku topa çağır',316,323,420,405);
    let oran=0;
    function yatir(t:number){
      oran=t;
      const a=t*1.037,d=371-87*t*t*t;
      kol.style.transform='rotate('+a+'rad)';
      top.style.transform='rotate('+(1.4*t-1)+'rad)';
      yer(top,378-d*Math.cos(a)+169*Math.sin(a),711-d*Math.sin(a)-169*Math.cos(a)+99*Math.max(0,1-t*6));
    }
    function tak(){yatir(1);sakla(1);bekle('harf',[bas]);}
    surukle(cek,(_,dy)=>yatir(Math.max(0,Math.min(1,-dy/465))),
      (dx,dy)=>dy< -239&&Math.abs(dx)<367,async()=>{
        const ilk=oran;await hareket(275,t=>yatir(ilk+(1-ilk)*yumusak(t)));tak();
      });
    dokun(bas,async()=>{
      dur();sahneEfekti('hop');
      await hareket(400,t=>{
        const i=Math.min(3,Math.floor(t*4));
        fok.forEach((e,j)=>{
          e.hidden=i!==j;
          if(i===j)yer(e,783-260*t-e.width/2,385-54*Math.sin(Math.PI*t)-e.height);
        });
      });
      bak.hidden=true;gul.hidden=false;void son();
    });
    if(iz)tak();else{
      yatir(0);
      bekle('basla',[cek],[190,333]);
      let iptal=false;
      cek.addEventListener('pointerdown',()=>{iptal=true;},{once:true});
      void hareket(680,t=>{
        if(iptal||komut!=='basla')return;
        yer(top,208-201*yumusak(t),542+99*Math.pow(t,3));
        top.style.transform='rotate('+(-t)+'rad)';
      });
    }
  }
  const arka='r-fon';
  // Kadraj dışında karakteri yinelemeden yalnız dekorun kenarını uzat.
  if(!panorama&&!resimli)for(const konum of ['left','right','top','bottom']){
    const kenar=document.createElement('div');
    kenar.className='hyo-kenar hyo-'+konum;
    kenar.style.backgroundImage='url('+url(arka)+')';
    kenar.style.backgroundPosition=konum;
    plan.prepend(kenar);
  }
  const durDavet=dokunDaveti(sahne,()=>id==='20'?etkin.slice(0,1):etkin,{ilk:320,ara:1800,dursun:()=>tutan!==undefined||!etkin.length});
  switch(id){
    case '03':besik();break;
    case '19':kurba();break;
    case '26':bilyeler();break;
    case '27':kum();break;
    case '23':cicek();break;
    case '09':yagmur();break;
    case '10':havuc();break;
    case '07':fiskiye();break;
    case '13':yengec();break;
    case '05':yelken();break;
    case '20':buyutec();break;
    case '02':gagalar();break;
    case '04':cengel();break;
    case '08':raf();break;
    case '22':hortum();break;
    case '29':kizak();break;
    case '28':hamak();break;
    case '14':kusYolu();break;
    case '25':rampa();break;
    default:rayVeIsik(id==='11');
  }
  return ()=>{kapali=true;dur();durDavet();goz.disconnect();cancelAnimationFrame(kare);ses.kapat();};
}

