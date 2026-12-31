import { kitapNoktasi, parmakYakala, type Nokta, type Sayfa, type Tanim } from './sahne';
import { efekt } from './ses';

type Yol = () => [Nokta, Nokta?] | null;
type Hareket = (x:number, y:number, dokunma:boolean, sure:number) => void;
const sinir = (x:number,a:number,b:number) => Math.max(a,Math.min(b,x));
function yer(e:HTMLElement,x:number,y:number) {
  e.style.left=x+'px'; e.style.top=y+'px';
}
function parca(s:Sayfa,ad:string,x:number,y:number,w:number,h:number,z=1) {
  const r=s.resim(ad.includes('/')?ad:'gosteri/'+ad,s.sahne);
  Object.assign(r.style,{width:w+'px',height:h+'px',zIndex:String(z),pointerEvents:'none'});
  yer(r,x,y); return r;
}
function salla(e:HTMLElement) {
  e.animate([{rotate:'0deg'},{rotate:'-10deg'},{rotate:'9deg'},{rotate:'0deg'}],320);
}
function sayfa(klasor:string,ad:string,kur:(s:Sayfa)=>Yol):Tanim {
  const tiyatro=klasor==='selam'||klasor==='yagmur';
  return {klasor,ad,W:1600,H:900,fon:tiyatro?'gosteri/tiyatro':'gosteri/fon',boyTam:true,enAz:[1600,615],kart:0,bitisUst:true,
    kur(s) {
      if(tiyatro){
        const seyirci=parca(s,'izleyen',0,0,468,145,7);
        const yan=parca(s,'izleyen',0,0,468,145,7);
        yan.style.scale='-1 1';
        s.yerlesince=()=>{
          const {x0,x1,y1}=s.gor;
          yer(seyirci,x0-90,y1-111);
          yer(yan,x1-378,y1-111);
        };
      }
      const yol=kur(s);
      function ipucu(){
        const p=yol();
        if(!s.basladi||s.bitti||!p||s.el.querySelector('.el'))return;
        if(p[1])void s.elGoster(s.ekranda(...p[0]),s.ekranda(...p[1]));
        else void s.elBas(...p[0]);
      }
      s.tekrarDinle=()=>{ipucu();return true};
      s.her(3500,()=>{if(performance.now()-s.sonIs>3200)ipucu()});
      return ()=>{s.sonra(900,()=>{if(!s.dokundu)ipucu()})};
    }};
}
// Tek parmak. İptal edilen sürükleme, bırakma veya başarı sayılmaz.
function tut(s:Sayfa,bas:(x:number,y:number)=>boolean,git:Hareket,son:Hareket,iptal:()=>void){
  let id=-1,a=0,b=0,t=0,oynadi=false;
  const konum=(e:PointerEvent)=>s.sahnede(...kitapNoktasi(e.clientX,e.clientY));
  s.el.addEventListener('pointerdown',e=>{
    if(!s.basladi||!e.isPrimary||id!==-1)return;
    s.el.querySelector('.el')?.remove();
    [a,b]=konum(e);
    if(!parmakYakala(e)){
      // Çok kısa bir dokunuşun up olayı da kuyruğa girmiş olabilir.
      if(s.t.klasor==='yagmur'&&bas(a,b))son(a,b,true,0);
      return;
    }
    if(!bas(a,b))return;
    t=performance.now();oynadi=false;id=e.pointerId;
  });
  function hareket(e:PointerEvent){
    if(id!==e.pointerId)return;
    if(!s.basladi||!s.yasiyor||e.type==='pointercancel'||e.type==='lostpointercapture'){id=-1;iptal();return}
    const [x,y]=konum(e);oynadi ||= Math.hypot(x-a,y-b)>26;s.sonIs=performance.now();
    if(e.type==='pointerup'){id=-1;son(x,y,!oynadi,performance.now()-t)}
    else git(x,y,!oynadi,performance.now()-t);
  }
  for(const olay of ['pointermove','pointerup','pointercancel','lostpointercapture'] as const)s.el.addEventListener(olay,hareket);
}
const perde=sayfa('perde','Perde sarktı',s=>{
  const tav=parca(s,'tavsan',734,305,250,405);
  const bez=parca(s,'sarkik',70,205,940,606,2),duz=parca(s,'gergin',50,205,980,606,2);
  const sabit=parca(s,'mandal',0,0,85,227,3),mandal=parca(s,'mandal',0,0,96,254,5);
  const pozlar=[[405,565],[458,552],[440,576],[445,585]].map(([w,h],i)=>{
    const r=parca(s,'kaldir'+i,[977,970,960,928][i],815-h,w,h,3);
    r.hidden=i!==0;return r;
  });
  let hareket=0;
  function kaldir(){
    const no=++hareket;
    pozlar.forEach((_,i)=>s.sonra(i*95,()=>{
      if(no===hareket)pozlar.forEach((r,j)=>r.hidden=j!==i);
    }));
  }
  let tur=0,sec=false,kilit=false;
  function sifirla(){
    sec=false;mandal.style.rotate='62deg';yer(mandal,1370,620);
    bez.hidden=false;duz.hidden=true;bez.style.scale=tur?'-1 1':'1';
    yer(sabit,tur?812:180,96);yer(tav,tur?135:696,321);tav.style.rotate=tur?'-12deg':'12deg';
    hareket++;pozlar.forEach((r,i)=>r.hidden=i!==0);kilit=false;
  }
  sifirla();
  function dogru(x:number,y:number){return y<710&&y>35&&(tur?x>75&&x<=570:x>=510&&x<1000)}
  tut(s,(x,y)=>{
    if(kilit||s.bitti||(!sec&&(x<1230||y<530)))return false;
    mandal.style.rotate='0deg';yer(mandal,x-48,y-168);efekt('al');return true;
  },(x,y)=>{
    yer(mandal,x-48,y-168);const yakin=dogru(x,y);
    duz.hidden=!yakin;bez.hidden=yakin;
  },(x,y,tap)=>{
    if(tap&&x>1200&&y>500){sec=true;yer(mandal,1350,510);return}
    kilit=true;sec=false;
    if(!dogru(x,y)){
      bez.hidden=false;duz.hidden=true;
      if(y<600&&x<1000){yer(mandal,tur?715:268,75);salla(sabit)}
      efekt('boing');salla(mandal);s.sonra(500,()=>{sifirla();kaldir()});return;
    }
    if(pozlar[3].hidden)kaldir();
    yer(mandal,tur?175:805,75);duz.hidden=false;bez.hidden=true;efekt('birak');
    tav.style.rotate='0deg';yer(tav,415,151);tav.animate([{translate:'0 250px'},{translate:'0 0'}],440);
    if(tur)s.sonra(680,()=>s.tamamla());
    else s.sonra(1200,()=>{tur=1;sifirla()});
  },sifirla);
  return ()=>kilit?null:[[1410,740],[tur?225:850,247]];
});

const damlalar = new WeakMap<Sayfa,HTMLImageElement>();
function damla(s:Sayfa,x:number,y:number,mesafe:number,ms:number){
  let kaynak=damlalar.get(s);
  if(!kaynak){kaynak=s.resim('birikinti/damla');damlalar.set(s,kaynak)}
  const r=kaynak.cloneNode() as HTMLImageElement;
  Object.assign(r.style,{width:'42px',height:'62px',zIndex:'4',pointerEvents:'none'});
  yer(r,x-21,y);s.sahne.append(r);
  r.animate([{translate:'0 0'},{translate:'0 '+mesafe+'px'}],ms).onfinish=()=>r.remove();
}
function cicek(s:Sayfa,x:number,y:number){
  const sol=parca(s,'boru/cicek-solgun',x-82,y-200,164,200),ac=parca(s,'boru/cicek-mutlu',x-63,y-247,126,247,2);
  ac.hidden=true;
  return ()=>{sol.hidden=true;ac.hidden=false;salla(ac);efekt('hop');return ac};
}
const yagmur=sayfa('yagmur','Yağmuru kim yapacak?',s=>{
  parca(s,'bulut',554,88,705,218);
  parca(s,'kino',366,353,253,340).style.scale='-1 1';
  const tav=parca(s,'tavsan',1208,365,224,364);
  const ac=[660,900,1130].map(x=>cicek(s,x,788));
  const cubuk=parca(s,'cubuk',245,151,110,605,3);
  const taneler=Array.from({length:12},(_,i)=>parca(s,'kay/top-kirmizi',267+i%3*23,682-Math.floor(i/3)*22,21,21,4));
  let say=0,kilit=false;
  function dondur(a:number){
    cubuk.style.rotate=a+'deg';
    taneler.forEach(r=>{r.style.transformOrigin=(300-r.offsetLeft)+'px '+(454-r.offsetTop)+'px';r.style.transform='rotate('+a+'deg)'});
  }
  tut(s,(x,y)=>!s.bitti&&!kilit&&Math.abs(x-300)<145&&y>100&&y<820,
    (x,y)=>dondur(sinir((x-300)*.36,-80,80)),
    (x,y,tap,ms)=>{
      const hizli=!tap&&ms<390,sure=hizli?620:1560;kilit=true;
      const derece=parseFloat(cubuk.style.rotate)||0;
      dondur(0);efekt('hisir',hizli?1.4:.85);
      cubuk.animate([{rotate:derece+'deg'},{rotate:(derece<0?-180:180)+'deg'}],360);

      taneler.forEach((r,i)=>{
        const a=r.offsetTop,b=887-a;
        const dx=300-r.offsetLeft,dy=454-a;
        r.style.transformOrigin=dx+'px '+dy+'px';
        r.animate([{rotate:derece+'deg'},{rotate:(derece<0?-180:180)+'deg'}],360);
        s.sonra(355,()=>{yer(r,579-r.offsetLeft,a);r.animate([{top:b+'px'},{top:a+'px'}],{duration:sure*.62,delay:i*sure*.031,fill:'backwards'})});
      });
      for(let i=0;i<(hizli?30:16);i++)s.sonra(360+i*sure/(hizli?30:16),()=>{
        damla(s,615+(i*173)%625,258,330,hizli?260:520);if(i%7===0)efekt('damla',1+i/60,.5);
      });
      if(hizli)s.sonra(450,()=>salla(tav));
      s.sonra(600+sure,()=>{ac[say++]();kilit=false;s.el.dataset.cicek=String(say);if(say===3)s.tamamla()});
    },()=>dondur(0));
  return ()=>kilit?null:[[300,682],[543,341]];
});
const semsiye=sayfa('semsiye','Şemsiyem peşimde',s=>{
  const tav=parca(s,'tavsan',230,438,220,357,3),siper=parca(s,'siper',859,118,524,404,2);
  const ac=cicek(s,1319,824);
  const kokla=[[318,572],[380,540],[455,474],[348,587]].map(([w,h],i)=>{
    const r=parca(s,'kokla'+i,[1030,1070,1078,1075][i],795-h*.625,w*.625,h*.625,3);
    r.hidden=true;return r;
  });
  const adimlar=[[373,369],[347,540],[399,459],[311,548]].map(([w,h],i)=>{
    const r=parca(s,'adim'+i,0,0,w*.66,h*.66,3);r.hidden=true;return r;
  });
  let x=1121,hedef=340,kilit=false,sec=false;
  function kay(q:number){x=sinir(q,262,1338);yer(siper,x-262,118)}
  s.her(220,()=>{if(s.bitti)return;
    for(const a of [x-243,x+243])damla(s,a,371,380,510);
    for(const a of [hedef-49,hedef+49])if(Math.abs(a-x)>247)damla(s,a,58,413,450);
  });
  tut(s,(a,b)=>!kilit&&!s.bitti&&(sec||Math.abs(a-x)<300&&b<557),
    a=>kay(a),(a,b,tap)=>{
      if(!sec&&tap){sec=true;salla(siper);return}
      sec=false;kay(a);
      if(Math.abs(x-hedef)>185){efekt('damla');salla(tav);return}
      kay(hedef);efekt('hop');kilit=true;
      if(hedef===340){
        hedef=1130;yer(tav,1020,438);
        tav.hidden=true;
        for(let i=0;i<8;i++)s.sonra(i*95,()=>{
          const a=i%4,r=adimlar[a];
          adimlar.forEach(e=>e.hidden=e!==r);
          yer(r,340+395*Math.floor(i/4)+[0,112,265,395][a]-parseFloat(r.style.width)/2,795-parseFloat(r.style.height)-[0,44,88,0][a]);
          if(a===0)efekt('hop');
        });
        s.sonra(760,()=>{adimlar[3].hidden=true;tav.hidden=false;kilit=false});
      }else{
        tav.hidden=true;
        kokla.forEach((_,i)=>s.sonra([0,95,190,530][i],()=>{
          kokla.forEach((r,j)=>r.hidden=j!==i);
        }));
        s.sonra(490,()=>{
          const r=ac();
          r.animate([{translate:'0 0'},{translate:'20px -135px'}],{duration:320,fill:'forwards'});
        });
        s.sonra(880,()=>s.tamamla());
      }
    },()=>{sec=false});
  return ()=>kilit?null:[[x,237],[hedef,237]];
});
export const gosteri=[perde,yagmur,semsiye];

const bilet=sayfa('bilet','Biletin yarısı sende',s=>{
  const kisi=parca(s,'saklambac/lokum-durur',80,350,293,416);
  const kino=parca(s,'kino',47,335,321,431);kino.hidden=true;
  parca(s,'cop/kutu',1235,505,322,255);
  const yarilar=[0,1].map(()=>parca(s,'bilet',334,231,932,440,2));
  const delikler=Array.from({length:7},()=>parca(s,'kay/top-kirmizi',0,0,36,36,4));
  let tur=0,yon=0,say=0,kilit=false;
  const nokta=(i:number):Nokta=>[800+(tur?Math.round(Math.sin(i*Math.PI/3)*88):0),289+i*54];
  function hazir(){
    const hat=delikler.map((r,i)=>{
      const [x,y]=nokta(i);yer(r,x-18,y-18);r.hidden=false;
      return (x-334)+'px '+(y-231)+'px';
    }).join(',');
    yarilar.forEach((r,i)=>{
      const dis=i?'100%':'0%';
      r.style.clipPath='polygon('+dis+' 0%, 50% 0%,'+hat+',50% 100%,'+dis+' 100%)';
      r.style.translate='';
    });
    kisi.hidden=!!tur;kino.hidden=!tur;kilit=false;yon=say=0;
  }
  hazir();
  function ac(i:number){
    delikler[i].hidden=true;efekt('hisir',1+say*.07);
    say++;
    yarilar.forEach((r,j)=>r.style.translate=(j?1:-1)*say*2+'px 0');
    if(say<7)return;
    kilit=true;
    yarilar.forEach((r,j)=>{
      r.style.transformOrigin=(j?'75%':'25%')+' 50%';
      r.animate([{scale:'1',translate:r.style.translate},{scale:'.32',translate:(j?'366px 153px':'-350px 112px')}],{duration:670,fill:'forwards',easing:'ease-in-out'});
    });
    s.sonra(760,()=>{
      efekt('birak');
      if(tur){s.tamamla();return}
      yarilar.forEach(r=>r.getAnimations().forEach(a=>a.cancel()));tur++;hazir();
    });
  }
  let once:Nokta|null=null;
  function izle(x:number,y:number){
    if(kilit||s.bitti)return;
    if(!yon){
      if(Math.abs(x-800)>100)return;
      if(y>=184&&y<341)yon=1;else if(y>559&&y<=715)yon=-1;else return;
    }
    const [a,b]=once??[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/18));
    for(let i=1;i<=n&&!kilit;i++){
      const k=yon===1?say:6-say,[u,v]=nokta(k);
      if(Math.hypot(a+(x-a)*i/n-u,b+(y-b)*i/n-v)<49)ac(k);
    }
    once=[x,y];
  }
  tut(s,(x,y)=>{once=null;izle(x,y);return !kilit},izle,izle,()=>{once=null});
  return ()=>kilit?null:[nokta(yon===-1?6-say:say),nokta(yon===-1?Math.max(0,5-say):Math.min(6,1+say))];
});

const seyir=sayfa('seyir','Kulaklar görünüyor',s=>{
  parca(s,'gergin',530,183,807,520);
  const tav=parca(s,'tavsan',800,302,225,365,2);
  const sandalye=parca(s,'yilan/sandalye',668,380,488,697,3);
  const lokum=parca(s,'oturan',128,422,264,346,5);
  const dolu=parca(s,'cek/kino-oturur',665,308,500,540,4);dolu.hidden=true;
  const minder=[0,1].map(i=>parca(s,'ucan/minder',1270,494+i*163,239,149,4));
  minder.forEach(r=>r.hidden=true);
  let tur=0,kilit=false,adet=0,sec=-1,yeni=false;
  function bak(){
    yer(lokum,128,422-adet*106);yer(tav,800,302-adet*126);
    minder.forEach((r,i)=>yer(r,i<adet?140:1270,i<adet?690-i*106:494+i*163));
    if(adet===2){
      kilit=true;salla(lokum);efekt('hop');s.sonra(800,()=>s.tamamla());
    }
  }
  tut(s,(x,y)=>{
    if(kilit||s.bitti)return false;
    if(!tur)return x>600&&x<1200&&y>335;
    yeni=sec<0;
    if(yeni){
      if(x>1180&&y>428)sec=y<649?0:1;
      else if(x<490&&y>510&&adet)sec=adet-1;
      if(sec<0)return false;
      if(sec<adet)sec=adet-1;
      salla(minder[sec]);
    }
    return true;
  },(x,y)=>{
    if(tur)yer(minder[sec],x-120,y-70);
    else sandalye.style.translate='0 '+sinir(y-490,0,360)+'px';
  },(x,y,tap)=>{
    if(!tur){
      if(!tap&&y<595){sandalye.style.translate='';salla(sandalye);return}
      kilit=true;sandalye.style.transition='translate .3s';sandalye.style.translate='0 364px';efekt('gicir');salla(tav);
      s.sonra(1200,()=>{tur=1;dolu.hidden=false;minder.forEach(r=>r.hidden=false);kilit=false});return;
    }
    if(tap&&yeni&&sec>=adet)return;
    if(sec<adet&&(tap||x>530))adet--;
    else if(sec>=adet&&x<530){if(sec!==adet)[minder[0],minder[1]]=[minder[1],minder[0]];adet++}
    else salla(minder[sec]);
    sec=-1;efekt('birak');bak();
  },()=>{sec=-1;sandalye.style.translate=tur?'0 364px':'';bak()});
  return ()=>kilit?null:tur?[[1390,568+adet*163],[270,750-adet*106]]:[[883,473],[883,789]];
});

const selam=sayfa('selam','İki kişilik selam',s=>{
  parca(s,'kino',1116,226,242,325,1);
  parca(s,'sahne-on',240,445,1120,439,5);
  const kuklalar=[parca(s,'tavsan',0,0,206,334,3),parca(s,'erit/ordek-bekler',0,0,240,307,3)];
  kuklalar[1].style.scale='-1 1';
  const saplar=[0,1].map(()=>parca(s,'sap',0,0,90,478,2));
  const cicek=parca(s,'boru/cicek-mutlu',0,0,77,150,4);
  const durum=[0,0],merkez=[485,1115],yon=[1,-1];
  let sec=0,kilit=false,hediye:Animation|undefined;
  function goster(i:number,y:number,dx:number){
    const x=merkez[i]+dx;
    yer(saplar[i],x-45,y-390);yer(kuklalar[i],x-(i?120:103),y-(i?571:598));
    if(!i)yer(cicek,x+68,y-428);
  }
  const kanal=173;
  // Kırmızı tutamaklar oyuk önünde, kukla çubukları panelin arkasında.
  const top=merkez.map(x=>parca(s,'kay/top-kirmizi',x-52,787,104,104,6));
  function cek(i:number,y:number,dx:number){
    yer(top[i],merkez[i]+dx-52,y-52);goster(i,y+154,dx);
  }
  function yerlestir(i:number){cek(i,durum[i]?517:841,durum[i]===2?kanal*yon[i]:0)}
  yerlestir(0);yerlestir(1);
  tut(s,(x,y)=>{
    if(kilit||y<409||Math.abs(x-(x<800?485:1115))>258)return false;
    hediye?.cancel();sec=x<800?0:1;efekt('al');return true;
  },(x,y)=>cek(sec,sinir(y,517,841),y<600?yon[sec]*sinir((x-merkez[sec])*yon[sec],0,kanal):0),
  (x,y,tap)=>{
    const i=sec;
    durum[i]=tap?(durum[i]+1)%3:y<615&&(x-merkez[i])*yon[i]>48?2:0;
    yerlestir(i);efekt(durum[i]?'birak':'boing');
    if(!durum[i])salla(top[i]);
    if(!durum.every(d=>d===2))return;
    kilit=true;
    hediye=cicek.animate([{translate:'0 0'},{translate:'48px -82px'},{translate:'96px 0'}],{duration:650,fill:'forwards'});
    s.sonra(700,()=>kuklalar.forEach((r,j)=>r.animate([{rotate:'0deg'},{rotate:yon[j]*18+'deg'},{rotate:'0deg'}],490)));
    s.sonra(1300,()=>{if(!s.bitti)s.tamamla();kilit=false});
  },()=>yerlestir(sec));
  return ()=>{
    const i=durum.findIndex(d=>d!==2);
    return kilit||i<0?null:durum[i]?[[merkez[i],517],[merkez[i]+yon[i]*kanal,517]]:[[merkez[i],841],[merkez[i],517]];
  };
});
gosteri.push(bilet,seyir,selam);


