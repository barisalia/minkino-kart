import {jest,zaman,type Nokta} from './hareket';
import {servisKompozisyonu,yarimYerleri,type KrepParcasi,type KrepKizarmasi} from './krep-fisi';

interface Katlama {
  yuz:HTMLElement;taban:HTMLImageElement;kat:HTMLButtonElement;
  parcalar:KrepParcasi[];kizarma:KrepKizarmasi;
  yari:string;son:string;ikinci:boolean;
  baslat:()=>boolean;bitir:()=>void;
}
const aralik=(v:number)=>Math.min(1,Math.max(0,v));
const yumusak=(v:number)=>{const t=aralik(v);return t*t*(3-2*t);};
const gec=(a:number,b:number,t:number)=>a+(b-a)*t;

// Krebin tezgâhtaki ölçüleri (yüzün yüzdesi): daire 97 enindedir, yarım krep çizimi 45,13 boyunda ve ortadadır.
const YARICAP=48.5,YARIM_BOY=45.13,YARIM_UST=50-YARIM_BOY/2;
const KULAH_ORANI=673/720;
type Kare=[number,number,number,number];
const carp=([a,b,c,d]:Kare,[e,f,g,h]:Kare):Kare=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h];
const don=(der:number):Kare=>{const r=der*Math.PI/180,k=Math.cos(r),s=Math.sin(r);return [k,-s,s,k];};
/** Külah çiziminin iki düz kenarını, krebin üst kenarına (en) ve kat yerine (boy) oturtur. */
const oturt=(en:number,boy:number):Kare=>[-1.114*en,-.197*en,-.499*boy,-1.202*boy];

/** Kat yeri krebin kenarından ortasına yürür; kıvrılan kanat hep kendi konturuyla kat yerinden sarkar,
 *  bu yüzden hiçbir anda düz kesilmiş yarım krep görünmez. Parmak geri çekilince krep açılır.
 *  Düğmelerin dokunma alanı yerinde kalır. Sunuma kadar aynı üç dilim kullanılır. */
export function krebiKatla({yuz,taban,kat,parcalar,kizarma,yari,son,ikinci,baslat,bitir}:Katlama){
  const parca=[...yuz.querySelectorAll<HTMLImageElement>('.kr-parca')];
  const yer=yarimYerleri(parcalar);
  const ust=taban.cloneNode() as HTMLImageElement;
  ust.src=ikinci?son:yari;
  ust.classList.remove('kr-yarim');
  ust.alt='';ust.hidden=true;
  Object.assign(ust.style,{zIndex:'2',pointerEvents:'none',inset:'auto',objectFit:'fill',transformOrigin:'0 100%'});
  yuz.append(ust);
  const sira=parcalar.map((_,i)=>i).sort((a,b)=>parcalar[a].x-parcalar[b].x);
  const tabak=servisKompozisyonu(parcalar,kizarma);
  const hedef=tabak.slice(2);
  const oran=112/84/.98;
  let ilerleme=0,kapaniyor=false;
  /** İlk kat: üst kenar aşağı iner. Kanat, dairenin kat yerinin üstünde kalan parçası kadardır. */
  function ilkKat(t:number,topla:number){
    const kivrim=gec(50-YARICAP,50,t),pay=kivrim-(50-YARICAP);
    const en=2*Math.sqrt(Math.max(0,YARICAP**2-(kivrim-50)**2));
    taban.style.clipPath=t>0?'inset('+(kivrim-.9)/.97+'% 0 0 0)':'none';
    Object.assign(ust.style,{left:50-en/2+'%',width:en+'%',
      top:gec(kivrim,YARIM_UST,topla)+'%',height:gec(pay,YARIM_BOY,topla)+'%'});
    for(const [i,f] of parca.entries()){
      const p=parcalar[i],q=yumusak((t-.35)/.65),boy=gec(22,15,q);
      // Dilimler kat yerinin gerisinde kalmaz; kanadın altında dizilir, krep ortaya kayınca ağzından görünür.
      const y=Math.max(gec(p.y,59,q),t>0?kivrim+boy/2:0);
      f.style.left=gec(p.x,yer[i],q)+'%';
      f.style.top=gec(y,28,topla)+'%';
      f.style.width=f.style.height=boy+'%';
    }
  }
  /** İkinci kat: sağ uç sola gelir. Külah çizimi kat yerine oturur, sonra tabaktaki duruşuna döner. */
  function ikinciKat(t:number,topla:number){
    const kivrim=gec(50+YARICAP,50,t);
    taban.style.clipPath=t>0?'inset(0 '+(98.5-kivrim)/.97+'% 0 0)':'none';
    // Sona doğru kanat alttaki kenarı da örter; alttaki yarım kaybolurken sıçrama olmaz.
    const ort=1+.17*yumusak((t-.55)/.45);
    const en=(50+YARICAP-kivrim)*ort/YARICAP;
    const boy=YARIM_BOY*Math.sqrt(Math.max(0,1-((kivrim-50)/YARICAP)**2))*ort/YARICAP;
    const ilk=oturt(en,boy),orta=[YARICAP/2,-YARICAP*KULAH_ORANI/2];
    const kay=(m:Kare)=>[m[0]*orta[0]+m[1]*orta[1],m[2]*orta[0]+m[3]*orta[1]];
    const sonBoy=tabak[1].boy*oran*100/YARICAP;
    const sonKare=don(tabak[1].don).map(n=>n*sonBoy) as Kare;
    const ters=ilk.map((n,i)=>gec(-n,sonKare[i],topla)) as Kare;
    const m=carp(don(180+180*topla),ters);
    const [ix,iy]=kay(ilk),[mx,my]=kay(m);
    const x=gec(kivrim+.4+ix,50+(tabak[1].x-.5)*100*oran,topla)-mx;
    const y=gec(YARIM_UST-.3+iy,50+(tabak[1].y-.5)*100*oran,topla)-my;
    Object.assign(ust.style,{left:x+'%',top:y-YARICAP*KULAH_ORANI+'%',width:YARICAP+'%',height:YARICAP*KULAH_ORANI+'%',
      transform:'matrix('+[m[0],m[2],m[1],m[3],0,0].map(n=>n.toFixed(5)).join(',')+')'});
    for(const [i,f] of parca.entries()){
      const dest=hedef[sira.indexOf(i)];
      f.style.left=gec(Math.min(yer[i],kivrim-8),50+(dest.x-.5)*100*oran,topla)+'%';
      const iceri=28+11*yumusak(t*3.1);
      f.style.top=gec(iceri,50+(dest.y-.5)*100*oran,topla)+'%';
      f.style.width=f.style.height=gec(15,dest.boy*100*oran,topla)+'%';
      f.style.rotate=gec((i-1)*12,dest.don,topla)+'deg';
      f.style.zIndex=topla?'3':'';
      // Kenarın içine kayan dilimler rulonun ağzına gelince görünür.
      f.style.opacity=t<.32?'1':String(yumusak((topla-.55)/.45));
    }
  }
  function ciz(t:number,topla=0){
    ilerleme=t;
    yuz.dataset.katOrani=String(Math.round(t*100));
    taban.hidden=topla>0;
    ust.hidden=t<.01;
    // Ok, işini anlatıp çekilir; katlanan krebin üstünde asılı kalmaz.
    kat.style.opacity=String(1-yumusak(t*5));
    (ikinci?ikinciKat:ilkKat)(t,topla);
  }
  ciz(0);
  const yol=(p:Nokta,u:Nokta)=>ikinci?u.x-p.x:p.y-u.y;
  const sifir=()=>{if(!kapaniyor)ciz(0);};
  function kapat(){
    if(kapaniyor||!baslat())return;
    kapaniyor=true;kat.remove();
    let sonAn=performance.now(),gecen=0;
    const ilk=ilerleme;
    const sure=zaman(620*(1-ilk)),duzen=zaman(ikinci?475:310);
    function kare(an:number){
      if(!yuz.isConnected)return;
      gecen+=Math.max(0,Math.min(50,an-sonAn));
      sonAn=an;
      const t=gec(ilk,1,yumusak(gecen/sure));
      const q=yumusak((gecen-sure)/duzen);
      ciz(t,q);
      if(gecen>=sure+duzen+zaman(110))bitir();else requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  }
  jest(kat,{
    tasi:(p,u)=>{
      const mesafe=yol(p,u),boy=yuz.getBoundingClientRect().width;
      if(!kapaniyor&&boy>0)ciz(Math.min(.91,aralik(mesafe/(boy*.64))));
    },
    birak:(p,u,tik)=>{if(tik||yol(p,u)>12)kapat();else sifir();},
    iptal:sifir,klavye:kapat
  });
}
