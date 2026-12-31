// İki dost yan yana gelince oynar: çocuk birini tutup öbürünün yanına bırakır, oyun ikiliye göre değişir.
// Yalnız eldeki gerçek çizimler yer değiştirir ya da öbür yana döner; hiçbir çizim esnemez, bükülmez.
import './ikili.css';
import {efekt} from '../src/audio/efekt';
import {sesMotorunuAc} from '../src/audio/motor';
import {dostSesi,kikirti,sesleriHazirla} from './sevme-ses.js';
import {sakaPozu} from './saka-pozu.js';
import topResmi from '../assets/pati-yeni/nesneler/top.webp?url';
import kabarcikResmi from '../assets/pati-yeni/nesneler/kabarcik-kucuk.webp?url';
import elResmi from '../assets/ortak/dugme/el.webp?url';

const {PI,sin,cos,min,max,abs}=Math;
const yumusak=p=>p*p*(3-2*p);
const ara=(a,b,p)=>a+(b-a)*p;
// Sol altta dükkân, mama ve banyo düğmeleri durur; oyun onların sağında geçer.
const SOL=27;
const YOL='pati-yeni-ikili-oynandi';
const oynandi=()=>{try{return !!localStorage.getItem(YOL);}catch{return true;}};
let elGosterildi=false;

/* ---------- çizimin gerçek kenarı ---------- */
const maskeler=new Map();
function maske(url){
 if(!maskeler.has(url))maskeler.set(url,(async()=>{
  const im=new Image();im.src=url;await im.decode();
  const c=document.createElement('canvas');c.width=c.height=64;
  const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(im,0,0,64,64);
  return k.getImageData(0,0,64,64).data;
 })().catch(hata=>{maskeler.delete(url);throw hata;}));
 return maskeler.get(url);
}
// Dostun ayak noktasına göre kenarları (piksel). `ust(dx)`: o hizada sırtın yüksekliği.
async function olc(h){
 const ayak=()=>{const k=h.el.getBoundingClientRect();return {x:k.left+k.width/2,y:k.bottom};};
 const resimler=[...h.el.querySelectorAll('.kukla-ic>img:not(.camur-katmani,.yan-bas,.saka-pozu),.kukla>.butun-balik:not(.camur-katmani)')];
 if(!resimler.length){
  const a=ayak(),k=[...h.el.querySelectorAll('.govde>.boya,.kafa.normal>.boya')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
  if(!k.length){const r=h.el.getBoundingClientRect();return {yari:r.width*.4,boy:r.height*.8,ust:()=>r.height*.8};}
  const boy=a.y-min(...k.map(r=>r.top));
  return {yari:(max(...k.map(r=>r.right))-min(...k.map(r=>r.left)))/2*.86,boy,ust:()=>boy};
 }
 const m=await Promise.all(resimler.map(async im=>({im,v:await maske(im.currentSrc||im.src)})));
 const a=ayak(),ayna=(parseFloat(h.el.style.getPropertyValue('--yon'))||1)<0;
 const parca=m.map(({im,v})=>({r:im.getBoundingClientRect(),v}));
 const dolu=(x,y)=>parca.some(({r,v})=>{
  let u=(x-r.left)/r.width;const w=(y-r.top)/r.height;if(ayna)u=1-u;
  return u>=0&&w>=0&&u<1&&w<1&&v[(Math.floor(w*64)*64+Math.floor(u*64))*4+3]>120;
 });
 const sol=min(...parca.map(p=>p.r.left)),sag=max(...parca.map(p=>p.r.right)),tepe=min(...parca.map(p=>p.r.top)),dip=max(...parca.map(p=>p.r.bottom));
 const sutun=[];
 for(let i=0;i<48;i++){
  const x=sol+(sag-sol)*(i+.5)/48;let u=null,d=null;
  for(let y=tepe;y<dip;y+=1.5)if(dolu(x,y)){u??=y;d=y;}
  if(u!==null)sutun.push({dx:x-a.x,ust:a.y-u,alt:a.y-d});
 }
 if(!sutun.length)return {yari:40,boy:90,ust:()=>60,alt:0};
 return {yari:max(abs(sutun[0].dx),abs(sutun.at(-1).dx)),boy:max(...sutun.map(s=>s.ust)),alt:min(...sutun.map(s=>s.alt)),
  ust:dx=>sutun.reduce((e,s)=>abs(s.dx-dx)<abs(e.dx-dx)?s:e).ust,sutun};
}

export function ikiliKur({alan,suru,nokta,yerlestir,yuzResmi}){
 const azalt=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const suda=!!alan.closest('.alan-golet');
 let tut=null,no=0,oyun=null,yuvalar=null;

 /* ---------- tek tek dostlar ---------- */
 const olcek=()=>{const r=alan.getBoundingClientRect();return {W:r.width,H:r.height,r};};
 const hayvan=h=>h.el.querySelector('.sergi-hayvan');
 const koy=(h,x,y,ust=0)=>{yerlestir(h,{x,y});if(ust)h.el.style.zIndex=String(Math.round(y)+ust);};
 const yuksel=(h,px)=>{h.hava=px;hayvan(h).style.translate=px?`0 ${-px}px`:'';};
 // Üst üste gelen iki dostun yerde tek gölgesi olur. Havadakinin (ikisi de yerdeyse arkadakinin) gölgesi
 // öbürünün ayağına değmeden solar, ayrılınca geri gelir. Yükselenin gölgesi küçülür, inerken büyür.
 function golgeler(){
  if(suda)return;
  const en=alan.offsetWidth?suru.map(h=>(h.en??=h.el.offsetWidth/alan.offsetWidth*42)*(.8+h.y*.0022)):[],pay=suru.map(()=>1),kat=suru.map(h=>1-.5*min(1,max(0,h.hava||0)/(alan.offsetHeight*.42)));
  for(let i=0;i<suru.length;i++)for(let j=i+1;j<suru.length;j++){
   const a=suru[i],b=suru[j];if(!a.oyunda&&!b.oyunda)continue;
   const ha=a.hava>2?a.hava:0,hb=b.hava>2?b.hava:0,w=(en[i]*kat[i]+en[j]*kat[j])/2,ayri=Math.hypot(a.x-b.x,(a.y-b.y)*(ha||hb?.4:1.2))/w;
   const gorunen=ha||hb?(ayri-.88)/.24:(ayri-.8)/.22,solan=ha!==hb?(ha>hb?i:j):a.y<=b.y?i:j;
   pay[solan]=min(pay[solan],max(0,min(1,gorunen)));
  }
  // Bir yuvanın önünden havalananın gölgesi yuvanın altında sahipsiz leke gibi kalıyordu: yükseldikçe solar.
  yuvalar??=[...alan.querySelectorAll('.alan-yatagi')].map(e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top),en:e.offsetWidth/alan.offsetWidth*50}));
  suru.forEach((h,i)=>{if(h.oyunda&&h.hava>2&&yuvalar.some(q=>abs(q.x-h.x)<q.en&&h.y>q.y&&h.y-q.y<34))pay[i]*=max(0,1-h.hava/(alan.offsetHeight*.13));});
  suru.forEach((h,i)=>{const v=Math.round(pay[i]*20)/20;if((h.golge??1)!==v){h.golge=v;h.el.style.setProperty('--golge',v);}
   const k=Math.round(kat[i]*100)/100;if((h.golgeBoy??1)!==k){h.golgeBoy=k;h.el.style.setProperty('--golge-boy',k);}});
 }
 const bak=(h,yon)=>{
  h.el.style.setProperty('--yon',String(yon*h.tabanYon));h.el.style.setProperty('--egim','0deg');
  h.el.dataset.bakis=yon>0?'sag':'sol';h.el.classList.add('yoneldi');
 };
 const onden=h=>h.el.classList.remove('yoneldi');
 function yuz(h,ad){
  if((h.yuzu||'normal')===ad)return;h.yuzu=ad;
  if(h.tur==='kopek'){h.el.dataset.yuz=ad;return;}
  const im=h.el.querySelector('.kukla-ic>.yuz:not(.camur-katmani,.yan-bas),.butun-balik:not(.camur-katmani)');
  if(im)im.src=yuzResmi(h.id,ad);
 }
 // Küçük su baloncuğu: verilen yerden yükselip kaybolur.
 function kabarcik(s,x,y,ust,yan,kat){
  const {W,H}=olcek(),im=new Image(),boy=W*.014*kat+6;im.src=kabarcikResmi;im.alt='';im.className='ikili-top';im.style.width=boy+'px';
  const X=x/100*W-boy/2,Y=y/100*H-ust-boy/2;im.style.zIndex='120';alan.append(im);s.temizle.push(()=>im.remove());
  im.animate([{transform:`translate(${X}px,${Y}px)`,opacity:1},{transform:`translate(${X+yan*W*.02}px,${Y-H*.13}px)`,opacity:1,offset:.88},{transform:`translate(${X+yan*W*.021}px,${Y-H*.14}px) scale(1.12)`,opacity:1,offset:.96},{transform:`translate(${X+yan*W*.021}px,${Y-H*.14}px) scale(0)`,opacity:1}],{duration:760,easing:'ease-out',fill:'both'}).finished.then(()=>im.remove(),()=>{});
 }
 const adim=(h,t)=>{h.el.classList.add('adimli');h.el.classList.toggle('ters-adim',Math.floor(t/150)%2===1);};
 const dur=h=>h.el.classList.remove('adimli','ters-adim');
 function duzelt(h){dur(h);onden(h);yuksel(h,0);yuz(h,'normal');}

 /* ---------- zaman ---------- */
 function kareler(ms,ciz){
  const benim=no;
  return new Promise((bitti,durdu)=>{
   let ilk;
   const kare=t=>{
    if(benim!==no||!alan.isConnected){durdu(new Error('oyun kesildi'));return;}
    ilk??=t;const p=min(1,(t-ilk)/ms);
    try{ciz(p,t-ilk);golgeler();}catch(hata){durdu(hata);return;}
    if(p<1)requestAnimationFrame(kare);else bitti();
   };
   requestAnimationFrame(kare);
  });
 }
 const bekle=ms=>kareler(ms,()=>{});
 const yuru=(h,x,y,ms)=>{
  const a={x:h.x,y:h.y};if(abs(x-a.x)>.5)bak(h,Math.sign(x-a.x));
  return kareler(ms,(p,t)=>{const e=yumusak(p);adim(h,t);koy(h,ara(a.x,x,e),ara(a.y,y,e));if(p===1)dur(h);});
 };
 const zipla=(h,ms,boy,x=h.x,y=h.y,ust=0)=>{
  const a={x:h.x,y:h.y};dur(h);
  return kareler(ms,p=>{koy(h,ara(a.x,x,p),ara(a.y,y,p),ust);yuksel(h,p===1?0:sin(p*PI)*boy);});
 };
 // Uzak dost da yakın dost da kısa sürede gelir.
 const sure=(h,x,y)=>{const {W,H}=olcek();return max(260,min(820,Math.hypot((x-h.x)*W,(y-h.y)*H)/100/(W*.55)*1000));};

 /* ---------- özel ikililer ---------- */
 const oyunlar={
  // Civciv ördeğin peşine takılır, geride kalınca ördek bekler.
  'civciv+ordek':async({ordek:o,civciv:c},s)=>{
   const rx=min(25,35-s.yy(c)),ry=10,cx=s.orta(rx+max(s.yy(o),s.yy(c))),cy=s.zemin-ry;
   const yer=a=>({x:cx+rx*cos(a),y:cy+ry*sin(a)});
   const ara0=min(1.35,(s.yy(o)+s.yy(c))*1.08/rx),bas=PI*.95;
   const a=yer(bas),b=yer(bas+ara0);
   await Promise.all([yuru(o,a.x,a.y,sure(o,a.x,a.y)),yuru(c,b.x,b.y,sure(c,b.x,b.y))]);
   dostSesi('ordek');
   let eskiO=bas,eskiC=bas+ara0,cagirdi=false;
   const D=2*PI;
   await kareler(3500,(p,t)=>{
    // Ördek %45'te durur, civciv yetişince yine yürür.
    const po=p<.44?p/.44*.5:p<.62?.5:.5+(p-.62)/.38*.5;
    const geri=p<.12?0:p<.44?(p-.12)/.32:p<.62?1-yumusak((p-.44)/.18):0;
    const ao=bas-D*yumusak(min(1,po*2))/2-(po>.5?D/2*yumusak((po-.5)*2):0),ac=ao+ara0*(1+geri*.75);
    const uo=yer(ao),uc=yer(ac);
    koy(o,uo.x,uo.y);koy(c,uc.x,uc.y);
    if(abs(ao-eskiO)>.002){const dx=uo.x-yer(eskiO).x;if(abs(dx)>.02)bak(o,Math.sign(dx));adim(o,t);}else{dur(o);if(p>.45&&p<.6){bak(o,Math.sign(uc.x-uo.x)||1);if(!cagirdi){cagirdi=true;dostSesi('ordek',{hiz:1.1});}}}
    if(abs(ac-eskiC)>.002){const dx=uc.x-yer(eskiC).x;if(abs(dx)>.02)bak(c,Math.sign(dx));adim(c,t*(geri>0&&p>.44?1.8:1));}else dur(c);
    eskiO=ao;eskiC=ac;
   });
   dur(o);dur(c);const son=o.x+(c.x>=o.x?1:-1)*(s.yy(o)+s.yy(c)+1);await yuru(c,son,o.y,260);bak(o,Math.sign(c.x-o.x)||1);bak(c,Math.sign(o.x-c.x)||1);
   await sevin2(c,o);
  },
  // Birdirbir: tavşan kolayca atlar, kirpi iki kez yerinde sıçrar, sonra top olup döne döne üstünden aşar.
  'kirpi+tavsan':async({tavsan:t,kirpi:k},s)=>{
   const en=max(s.yy(t),s.yy(k)),g=min(s.yy(t)+s.yy(k)+1.5,(98-SOL-2*en)/3),kac=4*g+2*en<=98-SOL?4:3;
   const x0=s.orta(g*kac/2+en)-g*kac/2,y=s.zemin,boy=max(s.t.boy,s.k.boy)*1.12,top=s.poz(k);
   await Promise.all([yuru(t,x0,y,sure(t,x0,y)),yuru(k,x0+g,y,sure(k,x0+g,y))]);
   bak(t,1);bak(k,1);await bekle(120);
   efekt.baloncuk();await zipla(t,620,boy,x0+2*g,y,3);yuz(t,'sevin');
   bak(t,-1);await bekle(110);
   await zipla(k,210,boy*.13);await zipla(k,230,boy*.2);await bekle(90);
   bak(t,1);
   if(top){
    efekt.pof();top.goster(true);await bekle(150);efekt.baloncuk();
    await Promise.all([zipla(k,700,boy*1.12,x0+3*g,y,3),kareler(700,p=>top.dondur(360*p))]);
    efekt.pof();await bekle(110);top.goster(false);yuz(k,'sevin');
   }else{efekt.baloncuk();yuz(k,'sevin');await zipla(k,700,boy*1.12,x0+3*g,y,3);}
   kikirti('kirpi');await bekle(90);
   if(kac===4){efekt.baloncuk();await zipla(t,600,boy,x0+4*g,y,3);bak(t,-1);bak(k,1);}else{bak(t,1);bak(k,-1);}
   await sevin2(k,t);
  },
  // Kenardan yuvarlanan top ikisinin arasında gidip gelir, sonunda yine yuvarlanıp gider.
  'kedi+kopek':async({kopek:d,kedi:c},s)=>{
   const {W,H}=olcek(),R=s.d.boy*.2;
   const top=new Image();top.src=topResmi;top.alt='';top.className='ikili-top';top.style.width=2*R+'px';
   try{await top.decode();}catch{return selam(d,c,s);}
   s.temizle.push(()=>top.remove());
   const px=v=>v/100*W,y=s.zemin,yer=y/100*H,disari=W*1.12+R;
   const bos=min(30,80-2*s.yy(d)-2*s.yy(c)),yarim=(bos+2*s.yy(d)+2*s.yy(c))/2,ox=s.orta(yarim);
   const dx=ox-yarim+s.yy(d),cx=ox+yarim-s.yy(c);
   const sol=px(dx+s.yy(d))+R*.9,sag=px(cx-s.yy(c))-R*.9;
   let konum={x:disari,y:yer},don=0;
   const topu=(x,yy,hava=0)=>{don+=(x-konum.x)/R*180/PI;konum={x,y:yy};top.style.transform=`translate(${x-R}px,${yy-2*R-hava}px) rotate(${don}deg)`;top.style.zIndex=String(Math.round(yy/H*100)+1);};
   topu(disari,yer);alan.append(top);
   const git=(x,yy,ms,hava=0,sek=1)=>{const a={...konum};return kareler(ms,p=>{const e=1-(1-p)**1.7;topu(ara(a.x,x,e),ara(a.y,yy,e),hava*abs(sin(p*PI*sek))*(1-p*.45));});};
   // Vuran dost iki adım ileri atılır, sonra yerine çekilir.
   const vur=async(h,yon,x)=>{await yuru(h,x+yon*2.2,y,150);efekt.baloncuk();};
   const cekil=(h,yon,x)=>kareler(260,(p,t)=>{adim(h,t);koy(h,ara(x+yon*2.2,x,yumusak(p)),y);if(p===1){dur(h);bak(h,yon);}});
   await Promise.all([yuru(d,dx,y,sure(d,dx,y)).then(()=>bak(d,1)),yuru(c,cx,y,sure(c,cx,y)).then(()=>bak(c,1))]);
   // Top kedinin arkasından gelir: kedi döner, topu köpeğe iter.
   await git(px(cx+s.yy(c))+R*.9,yer,520);
   efekt.baloncuk();await kareler(300,p=>topu(ara(px(cx+s.yy(c))+R*.9,sag,p),yer,sin(p*PI)*s.c.boy*1.4));
   bak(c,-1);await bekle(60);
   await vur(c,-1,cx);await Promise.all([cekil(c,-1,cx),git(sol,yer,620)]);
   // Köpek topu havaya diker, top kedinin başından seker.
   await vur(d,1,dx);yuz(d,'sevin');
   const bas={x:px(cx),y:yer};
   await Promise.all([cekil(d,1,dx),(async()=>{
    const a={...konum},tepe=s.c.boy;
    await kareler(620,p=>topu(ara(a.x,bas.x,p),yer,tepe*p+sin(p*PI)*s.d.boy*.55));
    efekt.baloncuk();yuz(c,'sevin');kikirti('kedi');
    await kareler(520,p=>topu(ara(bas.x,ara(sol,sag,.5),p),yer,tepe*(1-p)+sin(p*PI)*s.d.boy*.35));
   })()]);
   await Promise.all([zipla(d,300,s.d.boy*.12),bekle(120).then(()=>zipla(c,300,s.c.boy*.12))]);
   dostSesi('kopek');bak(d,1);bak(c,-1);
   await vur(d,1,dx);await Promise.all([cekil(d,1,dx),kareler(620,p=>topu(ara(ara(sol,sag,.5),disari,p),yer,sin(p*PI)*s.c.boy*1.3))]);
  },
  // Geko kabuğa çıkar, kaplumbağa onu gezdirir.
  'geko+kaplumbaga':async({kaplumbaga:k,geko:g},s)=>{
   const y=s.zemin,yol=min(24,70-4*s.yy(k)),x0=s.orta(yol/2+s.yy(k)+2)-yol/2,yan=s.yy(k)+s.yy(g)+1;
   // Geko kabuğun arka yanından yaklaşır; ekrana sığmıyorsa önce kaplumbağa kenardan uzak durur.
   const kx=min(98-s.yy(k)-yol,max(x0,SOL-8+yan+s.yy(g)));
   await Promise.all([yuru(k,kx,y,sure(k,kx,y)),yuru(g,kx-yan,y,sure(g,kx-yan,y))]);
   bak(k,1);bak(g,1);
   const {W}=olcek(),K=await olc(k),G=await olc(g);
   // Kabuğun ortası: sağa bakarken gövdenin sol yarısı.
   const orta=K.sutun.filter(a=>a.dx<K.yari*.1&&a.dx>-K.yari*.75),dx=orta.reduce((t,a)=>t+a.dx,0)/orta.length-K.yari*.12;
   const sirt=K.ust(dx)-G.alt-K.boy*s.otur;
   const bin=(yon,ek=0)=>{koy(g,k.x+yon*dx/W*100,k.y,2);yuksel(g,sirt+ek);};
   const a={x:g.x};
   efekt.baloncuk();
   await kareler(520,p=>{koy(g,ara(a.x,k.x+dx/W*100,p),k.y,2);yuksel(g,sirt*p+sin(p*PI)*K.boy*.5);});
   yuz(g,'sevin');bin(1);await bekle(160);
   const gez=(yon,hedef,ms)=>{const b=k.x;return kareler(ms,p=>{
    const e=yumusak(p),sek=p===1?0:abs(sin(p*PI*4))*K.boy*.035;
    koy(k,ara(b,hedef,e),y);yuksel(k,sek);bin(yon,sek);
   });};
   await gez(1,kx+yol,1500);
   kikirti('geko');yuz(k,'sevin');await bekle(220);
   bak(k,-1);bak(g,-1);bin(-1);
   await gez(-1,kx+yol*.35,1050);
   const b={x:g.x},iner=k.x+s.yy(k)+s.yy(g)+2.5;
   efekt.baloncuk();
   await kareler(460,p=>{koy(g,ara(b.x,iner,p),y,2);yuksel(g,p===1?0:sirt*(1-p)+sin(p*PI)*K.boy*.4);});
   bak(k,1);bak(g,-1);dostSesi('kaplumbaga');await bekle(420);
  },
  // Saklambaç: hamster köpeğin arkasında, köpek hep yanlış yana bakar.
  'hamster+kopek':async({kopek:d,hamster:m},s)=>{
   const y=s.zemin,x=s.orta(s.yy(d)+s.yy(m)*2),yan=s.yy(d)+s.yy(m)*.35,arka=y-3;
   await yuru(d,x,y,sure(d,x,y));onden(d);
   const giris=Math.sign(m.x-x)||1;
   await yuru(m,x+giris*(s.yy(d)+s.yy(m)),arka,sure(m,x+giris*(s.yy(d)+s.yy(m)),arka));
   const kay=(hedef,ms)=>{const a=m.x;bak(m,Math.sign(hedef-a)||1);return kareler(ms,(p,t)=>{adim(m,t);koy(m,ara(a,hedef,yumusak(p)),arka);if(p===1)dur(m);});};
   await kay(x,300);await bekle(180);
   for(const yon of [giris,-giris]){
    bak(d,yon);await bekle(140);
    yuz(m,'sevin');await kay(x-yon*yan,230);bak(m,yon);kikirti('hamster');await bekle(330);
    // Köpek öbür yana dönerken hamster çoktan saklanmıştır.
    await kay(x,170);
   }
   onden(d);await bekle(230);
   const boy=s.d.boy*.72;
   yuz(d,'sevin');dostSesi('hamster');
   await kareler(620,p=>{koy(m,x,arka);yuksel(m,p===1?0:min(1,sin(p*PI)*1.5)*boy);});
   dostSesi('kopek');
   await Promise.all([zipla(d,300,s.d.boy*.12),kay(x-giris*(s.yy(d)+s.yy(m)),320)]);
   bak(m,giris);await zipla(m,260,s.m.boy*.14);
  },
  // Taklitçi kuş: ördeğin her zıplayışını ve vaklamasını tekrar eder, sonra arkasına geçip kedi gibi miyavlar.
  'kus+ordek':async({kus:u,ordek:o},s)=>{
   const y=s.zemin,g=min(s.yy(u)+s.yy(o)+5,(98-SOL)/2.4),x=s.orta(g*1.2),ux=x-g/2,ox=x+g/2,boy=s.boy(o),kanat=s.poz(u);
   await Promise.all([yuru(u,ux,y,sure(u,ux,y)),yuru(o,ox,y,sure(o,ox,y))]);
   bak(u,1);bak(o,-1);await bekle(60);
   // Döne döne zıplar: havada arkasını döner, inmeden yine öne bakar.
   const don=(h,hiz,yon)=>{dostSesi('ordek',{hiz,sure:.32});let bakti=0;return kareler(360,p=>{const q=p>.22&&p<.74?-yon:yon;if(bakti!==q){bakti=q;bak(h,q);}yuksel(h,p===1?0:sin(p*PI)*boy*.42);});};
   const vak=(h,hiz,ust,ms)=>{dostSesi('ordek',{hiz,sure:.24});return zipla(h,ms,boy*ust);};
   // Kuşun zıplayışı uçuşa döner: yerden kesilince kanatlarını açar, konarken toplar.
   const uc=(hiz,ust,ms)=>{dostSesi('ordek',{hiz,sure:.24});return kareler(ms,p=>{const h=p===1?0:sin(p*PI);yuksel(u,h*boy*ust);kanat?.goster(p>.09&&p<.74);});};
   await don(o,1,-1);await bekle(70);await don(u,1.3,1);await bekle(70);
   // İkinci turda kuş ördeğin bitirmesini bile beklemez.
   await Promise.all([vak(o,1.05,.26,250).then(()=>bekle(180)).then(()=>vak(o,1.15,.5,330)),bekle(250).then(()=>vak(u,1.35,.26,250)).then(()=>bekle(230)).then(()=>uc(1.45,.62,480))]);
   // Ördek "bu ses nereden geldi" diye öbür yana döner; kuş sessizce dibine sokulur.
   bak(o,1);await bekle(90);
   const yakini=ox-(s.yy(u)+s.yy(o))*.86;await kareler(260,(p,t)=>{adim(u,t);koy(u,ara(ux,yakini,yumusak(p)),y);if(p===1)dur(u);});
   await bekle(110);
   yuz(u,'sevin');dostSesi('kedi',{sure:.7});await zipla(u,150,boy*.1);
   // Ördek ürküp havaya fırlar, inerken dönüp kuşu görür.
   const kon=min(98-s.yy(o),ox+g*.4),a={x:o.x};let dondu=false;efekt.firt();
   await kareler(700,p=>{koy(o,ara(a.x,kon,p),y,2);yuksel(o,p===1?0:sin(p*PI)*boy*1.25);if(p>.5&&!dondu){dondu=true;bak(o,-1);}});
   efekt.pof();await bekle(200);
   await sevin2(o,u);
  },
  // Kim kimi kovalıyor: halka çizerek hızlanırlar, aynı anda ters dönüp burun buruna toslarlar.
  'balik+beta':async({balik:b,beta:e},s)=>{
   const en=max(s.yy(b),s.yy(e)),rx=min(24,(96-SOL-2*en)/2),ry=9,cx=s.orta(rx+en),cy=s.zemin-ry-4;
   const yer=a=>({x:cx+rx*cos(a),y:cy+ry*sin(a)}),bas=PI,B=yer(bas),E=yer(bas+PI);
   await Promise.all([yuru(b,B.x,B.y,sure(b,B.x,B.y)),yuru(e,E.x,E.y,sure(e,E.x,E.y))]);
   dostSesi('balik');
   // Tam iki tur: altın balık solda, beta sağda biter.
   const TUR=4*PI;let kopuk=0;
   await kareler(2300,(p,t)=>{
    const a=bas+TUR*(p<.85?.92*(p/.85)**1.45:.92+.08*(1-(1-(p-.85)/.15)**2));
    for(const [h,q] of [[b,a],[e,a+PI]]){const k=yer(q);koy(h,k.x,k.y);const dx=-sin(q);if(abs(dx)>.12)bak(h,Math.sign(dx));}
    if(t>kopuk){kopuk=t+260;kabarcik(s,b.x,b.y,s.boy(b)*.6,.5,1.2);}
   });
   // İkisi de öbürü arkasında sanıp aynı anda ters döner.
   bak(b,-1);bak(e,1);await bekle(200);bak(b,1);bak(e,-1);efekt.firt();
   // Dudaklar yalnız birbirine değer: en, çizimin ekrandaki gerçek boyundan; ağızlar aynı hizaya iner.
   const olc=h=>{const r=h.el.querySelector('.butun-balik:not(.camur-katmani)').getBoundingClientRect(),{W,H}=olcek(),k=(.8+cy*.0022)/(.8+h.y*.0022);return {en:r.width*k/W*50,boy:r.height*k/H*100};};
   const B0=olc(b),E0=olc(e),bx=b.x,ex=e.x,y=cy,ye=cy+B0.boy*.1-E0.boy*.035,tos=B0.en+E0.en-.5;
   const hb=cx-tos*B0.en/(B0.en+E0.en),he=hb+tos,y0=b.y,y1=e.y;
   await kareler(330,p=>{koy(b,ara(bx,hb,p*p),ara(y0,y,p));koy(e,ara(ex,he,p*p),ara(y1,ye,p));});
   efekt.pof();dostSesi('beta');[[-.9,.88,-1.7,1.3],[-.4,.82,-1.2,2.4],[1,.95,.6,1.1],[2,.86,3,1.7],[.3,1.04,1.5,1.5],[-.2,1.06,-.8,1],[-.3,.3,-.4,.9],[.8,.24,2.6,1.2]].forEach(([dx,ust,yan,kat])=>kabarcik(s,hb+B0.en+dx,y,s.boy(b)*ust,yan,kat));
   // Burun buruna şaşkın bir an, sonra gözleri yumulup geri seker.
   await bekle(190);yuz(b,'uyku');yuz(e,'uyku');
   await kareler(380,p=>{const q=1-(1-p)**2;koy(b,hb-7*q,y);koy(e,he+7*q,ye);});
   await bekle(260);
   yuz(b,'sevin');yuz(e,'sevin');kikirti('balik');
   await Promise.all([zipla(b,320,16),bekle(130).then(()=>zipla(e,320,16))]);await bekle(160);
  },
 };
 async function sevin2(a,b){
  yuz(a,'sevin');yuz(b,'sevin');kikirti(a.tur);
  await Promise.all([zipla(a,300,18),bekle(150).then(()=>zipla(b,300,16))]);
  await bekle(140);
 }
 // Kendine özel oyunu olmayan ikililer yan yana gelip selamlaşır.
 async function selam(a,b,s){
  const g=s.yy(a)+s.yy(b)+1,[sol,sag]=a.x<=b.x?[a,b]:[b,a],y=suda?ara(a.y,b.y,.5):s.zemin,x=s.orta(g)-g/2;
  await Promise.all([yuru(sol,x,y,sure(sol,x,y)),yuru(sag,x+g,y,sure(sag,x+g,y))]);
  bak(sol,1);bak(sag,-1);
  yuz(a,'sevin');dostSesi(a.tur);await zipla(a,340,22);
  yuz(b,'sevin');await bekle(420);dostSesi(b.tur);await zipla(b,340,22);
  await bekle(420);
 }

 /* ---------- oyunun başı ve sonu ---------- */
 function eve(h){
  const benim=h.donus=(h.donus||0)+1,b=nokta(h.slot),a={x:h.x,y:h.y},uzak=Math.hypot(b.x-a.x,b.y-a.y);
  h.oyunda=true;yuz(h,'normal');yuksel(h,0);
  const son=()=>{koy(h,b.x,b.y);duzelt(h);h.el.classList.remove('oyunda');h.oyunda=false;golgeler();h.bekle=7000+Math.random()*9000;};
  if(uzak<.6||azalt)return son();
  if(abs(b.x-a.x)>.5)bak(h,Math.sign(b.x-a.x));
  const ms=sure(h,b.x,b.y);let ilk;
  const kare=t=>{
   if(benim!==h.donus||!alan.isConnected)return;
   ilk??=t;const p=min(1,(t-ilk)/ms),e=yumusak(p);
   adim(h,t-ilk);koy(h,ara(a.x,b.x,e),ara(a.y,b.y,e));golgeler();
   if(p<1)requestAnimationFrame(kare);else son();
  };
  requestAnimationFrame(kare);
 }
 function kes(haric){
  no++;
  if(!oyun)return;
  const {ikisi,temizle}=oyun;oyun=null;
  for(const f of temizle)f();
  for(const h of ikisi)if(h!==haric)eve(h);
 }
 const al=h=>{yuvalar=null;for(const o of suru)o.en=undefined;h.donus=(h.donus||0)+1;if(h.hedef!==null){h.slot=h.hedef;h.hedef=null;}h.hazirlik=0;h.oyunda=true;duzelt(h);h.el.classList.add('oyunda');};
 async function oyna(a,b){
  kes(a);al(a);al(b);
  const temizle=[];oyun={ikisi:[a,b],temizle};const benim=no;
  sesMotorunuAc();if([a.tur,b.tur].sort().join('+')==='kus+ordek')sesleriHazirla('kedi');
  try{localStorage.setItem(YOL,'1');}catch{/* gizli gezinme */}
  try{
   if(azalt){for(const h of [a,b])yuz(h,'sevin');dostSesi(a.tur);await bekle(1500);}
   else{
    const [A,B]=await Promise.all([olc(a),olc(b)]);
    if(benim!==no)return;
    const {W}=olcek(),olculer=new Map([[a,A],[b,B]]);
    const s={temizle,poz:h=>{const p=sakaPozu(hayvan(h));if(p)temizle.push(p.kaldir);return p;},zemin:suda?90:106,otur:.18,yy:h=>olculer.get(h).yari/W*100,boy:h=>olculer.get(h).boy,orta:yarim=>max(yarim+SOL,min(98-yarim,b.x))};
    const ad=[a.tur,b.tur].sort().join('+');
    if(oyunlar[ad]){
     const k={[a.tur]:a,[b.tur]:b};
     // Ölçülere oyunların içinde kısa adla ulaşılır.
     Object.assign(s,{t:olculer.get(k.tavsan),k:olculer.get(k.kirpi),d:olculer.get(k.kopek),c:olculer.get(k.kedi),m:olculer.get(k.hamster)});
     alan.dataset.ikili=ad;await oyunlar[ad](k,s);
    }else{alan.dataset.ikili='selam';await selam(a,b,s);}
   }
  }catch(hata){if(benim===no&&alan.isConnected)console.error(hata);}
  if(benim===no&&alan.isConnected){kes();alan.dataset.bitti=String(Number(alan.dataset.bitti||0)+1);}
 }

 /* ---------- tutup götürme ---------- */
 const uyanik=h=>!h.kilitli;
 function yakin(h){
  const {W,H}=olcek(),en=h.el.offsetWidth;let en1=null,uz=en*.95;
  for(const o of suru){
   if(o===h||!uyanik(o))continue;
   const m=Math.hypot((o.x-h.x)/100*W,((o.y-h.y)/100*H)*.8);
   if(m<uz){uz=m;en1=o;}
  }
  return en1;
 }
 function basla(e,h,dugme){
  if(tut||!uyanik(h)||e.button>0)return;
  tut={id:e.pointerId,h,dugme,x:e.clientX,y:e.clientY,tasiyor:false};
 }
 function tasi(e){
  if(!tut||tut.id!==e.pointerId)return;
  const {h}=tut,{W,H,r}=olcek();
  if(!tut.tasiyor){
   if(Math.hypot(e.clientX-tut.x,e.clientY-tut.y)<12)return;
   kes(h);al(h);tut.tasiyor=true;
   try{tut.dugme.setPointerCapture(e.pointerId);}catch{/* parmak çoktan kalkmış */}
   tut.dx=h.x/100*W+r.left-tut.x;tut.dy=h.y/100*H+r.top-tut.y;
   sesMotorunuAc();efekt.baloncuk();yuz(h,'sevin');yuksel(h,14);
   h.el.classList.add('elde-dost');alan.classList.add('dost-tasiniyor');
   for(const o of suru)if(o!==h){sesleriHazirla(o.tur);o.el.classList.toggle('oyun-adayi',uyanik(o));}
   sesleriHazirla(h.tur);
  }
  const x=max(2,min(98,(e.clientX+tut.dx-r.left)/W*100)),y=max(40,min(100,(e.clientY+tut.dy-r.top)/H*100));
  if(abs(x-h.x)>.4)bak(h,Math.sign(x-h.x));
  koy(h,x,y);h.el.style.zIndex='300';golgeler();
  const aday=yakin(h);
  for(const o of suru)o.el.classList.toggle('yakin-aday',o===aday);
 }
 function birak(e){
  // Parmak önce üstüne bastığı çizime bağlıdır; tutma düğmeye geçerken gelen kopuş bırakma sayılmaz.
  if(!tut||tut.id!==e.pointerId||(e.type==='lostpointercapture'&&e.target!==tut.dugme))return;
  const {h,dugme,tasiyor}=tut;tut=null;
  if(!tasiyor)return;
  h.el.classList.remove('elde-dost');alan.classList.remove('dost-tasiniyor');
  for(const o of suru)o.el.classList.remove('oyun-adayi','yakin-aday');
  yuksel(h,0);
  // Sürükleme bakım odasını açmasın.
  const yut=t=>{t.stopImmediatePropagation();t.preventDefault();};
  dugme.addEventListener('click',yut,{once:true,capture:true});setTimeout(()=>dugme.removeEventListener('click',yut,true),0);
  dugme.blur();
  const aday=e.type==='pointerup'?yakin(h):null;
  if(aday)void oyna(h,aday);else eve(h);
 }
 if(suru.filter(uyanik).length>1){
  for(const h of suru){
   const dugme=h.el.querySelector('.hayvana-git');
   dugme.addEventListener('pointerdown',e=>basla(e,h,dugme));
   dugme.addEventListener('pointermove',tasi);
   for(const ad of ['pointerup','pointercancel','lostpointercapture'])dugme.addEventListener(ad,birak);
   dugme.addEventListener('dragstart',e=>e.preventDefault());
  }
  if(!elGosterildi&&!oynandi()&&!azalt)setTimeout(()=>void yolGoster(),1500);
 }
 // El bir kez birini öbürüne götürür gibi yapar; çocuk dokununca çekilir.
 async function yolGoster(){
  const uygun=suru.filter(uyanik);
  if(!alan.isConnected||tut||oyun||elGosterildi)return;
  let a,b;
  for(const p of uygun)for(const q of uygun)if(!a&&p!==q&&oyunlar[[p.tur,q.tur].sort().join('+')]){a=p;b=q;}
  if(!a)return;
  elGosterildi=true;
  const im=new Image();im.src=elResmi;im.alt='';im.className='sevme-eli';im.setAttribute('aria-hidden','true');
  try{await im.decode();}catch{return;}
  if(!alan.isConnected||tut)return;
  const bit=new AbortController(),dur2=()=>{im.remove();bit.abort();};
  addEventListener('pointerdown',dur2,{capture:true,signal:bit.signal});
  document.body.append(im);
  const orta=h=>{const k=h.el.getBoundingClientRect();return {x:k.left+k.width/2,y:k.top+k.height*.6};};
  try{
   await kareler(3600,p=>{
    if(!im.isConnected)return;
    const A=orta(a),B=orta(b),q=(p*2)%1,e=q<.18?0:q>.8?1:yumusak((q-.18)/.62);
    im.style.opacity=q<.08?q/.08:q>.92?(1-q)/.08:1;
    // Yay çizerek gider; aradaki bakım düğmesini örtmez.
    im.style.transform=`translate(${ara(A.x,B.x,e)}px,${ara(A.y,B.y,e)-sin(e*PI)*im.offsetHeight*1.25}px) translate(-40%,0)`;
   });
  }catch{/* çocuk bir dostu tuttu */}
  dur2();
 }
 return {surer:()=>!!(tut?.tasiyor||oyun)};
}
