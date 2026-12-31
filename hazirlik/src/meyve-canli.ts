import type {Istek,Nokta} from './meyve-hayvan-kaydi';
/** Tabaktaki parçaların dizilişinden bir hayvan çıkarır ve onu yürütür. Çizim bilmez; yalnız ölçü ve hareket. */
export type Mat=[number,number,number,number,number,number];
export const BIRIM:Mat=[1,0,0,1,0,0];
export const carp=(m:Mat,n:Mat):Mat=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
export const uygula=(m:Mat,x:number,y:number):Nokta=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
export function tersi(m:Mat):Mat{
  const d=m[0]*m[3]-m[1]*m[2]||1e-6;
  return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d];
}
export const yerlestir=(x:number,y:number,aci=0,sx=1,sy=sx):Mat=>{const c=Math.cos(aci),s=Math.sin(aci);return [c*sx,s*sx,-s*sy,c*sy,x,y]};
export interface Bicim {cevre:Nokta[];alan:number;ic:(x:number,y:number)=>boolean}
export interface Uye {p:Bicim;x:number;y:number;aci:number}
export type Gorev='govde'|'kanat'|'ayak'|'kulak'|'sus'|'halka';
export type Yuruyus='yurur'|'ziplar'|'ucar'|'yuzer'|'kivrilir'|'yuvarlanir';

const cevresi=(u:Uye)=>{const c=Math.cos(u.aci),s=Math.sin(u.aci);return u.p.cevre.map(([x,y])=>[u.x+c*x-s*y,u.y+s*x+c*y] as Nokta)};
const icinde=(u:Uye,x:number,y:number)=>{const c=Math.cos(u.aci),s=Math.sin(u.aci),a=x-u.x,b=y-u.y;return u.p.ic(c*a+s*b,-s*a+c*b)};
/** İki parça arasındaki boşluk (üst üsteyse 0), birbirine en yakın noktaları ve değme yeri */
export function temas(a:Uye,b:Uye){
  const A=cevresi(a),B=cevresi(b);let en=1e9,p:Nokta=[a.x,a.y],q:Nokta=[b.x,b.y];
  for(const m of A)for(const n of B){const d=(m[0]-n[0])**2+(m[1]-n[1])**2;if(d<en){en=d;p=m;q=n}}
  const ic=[...A.filter(n=>icinde(b,...n)),...B.filter(n=>icinde(a,...n))];
  if(ic.length)return {bosluk:0,binen:ic.length/(A.length+B.length),a:p,b:q,yer:[ic.reduce((t,n)=>t+n[0],0)/ic.length,ic.reduce((t,n)=>t+n[1],0)/ic.length] as Nokta};
  return {bosluk:Math.sqrt(en),binen:0,a:p,b:q,yer:[(p[0]+q[0])/2,(p[1]+q[1])/2] as Nokta};
}
export const BINDIRME=16;
/** a parçasını en yakın komşusuna, konturları birbirine binecek kadar yaklaştırır. */
export function degdir(a:Uye,otekiler:Uye[],enCok=1e9){
  for(let tur=0;tur<4;tur++){
    let en=1e9,t:ReturnType<typeof temas>|undefined;
    for(const b of otekiler){const n=temas(a,b);if(!n.bosluk)return true;if(n.bosluk<en){en=n.bosluk;t=n}}
    if(!t||en>enCok)return false;
    const k=(en+BINDIRME)/en;a.x+=(t.b[0]-t.a[0])*k;a.y+=(t.b[1]-t.a[1])*k;
  }
  return true;
}
export interface Duzen {
  govde:number;gorev:Gorev[];ust:number[];mil:Nokta[];yon:Nokta[];sira:number[];
  yuruyus:Yuruyus;dik:boolean;zincir:number[];capi:number;enlik:number;yariEn:number;ustu:number;alti:number;
  sol:number;sag:number;ayak:number;kulaklar:number[];yamuk:number;
}
/** Üyelerin yerleri gövdenin ortasına göre değildir; kur() sonunda hepsi gövdeye göre okunur. */
export function kur(u:Uye[],istek?:Istek,gozlu:number[]=[]):Duzen{
  const top=u.reduce((t,a)=>t+a.p.alan,0),mx=u.reduce((t,a)=>t+a.x*a.p.alan,0)/top,my=u.reduce((t,a)=>t+a.y*a.p.alan,0)/top;
  let govde=0,en=-1;
  u.forEach((a,i)=>{const n=a.p.alan*(gozlu.includes(i)?2.4:1)/(1+(Math.hypot(a.x-mx,a.y-my)/190)**2);if(n>en){en=n;govde=i}});
  const g=u[govde],gorev:Gorev[]=[],ust=u.map(()=>-1),mil=u.map(a=>[a.x-g.x,a.y-g.y] as Nokta),yon=u.map(()=>[0,1] as Nokta),sira=[govde];
  // Her parça, gövdeye zincirle bağlı en yakın parçaya tutunur.
  while(sira.length<u.length){
    let e=1e9,kim=-1,kime=-1,yer:Nokta=[0,0];
    u.forEach((a,i)=>{if(sira.includes(i))return;for(const j of sira){const t=temas(a,u[j]),d=t.bosluk+(j===govde?0:4);if(d<e){e=d;kim=i;kime=j;yer=t.yer}}});
    if(kim<0)break;
    ust[kim]=kime;mil[kim]=[yer[0]-g.x,yer[1]-g.y];sira.push(kim);
  }
  let sol=0,sag=0,ayak=0;const kulaklar:number[]=[];
  u.forEach((a,i)=>{
    if(i===govde){gorev[i]='govde';return}
    const dx=a.x-g.x,dy=a.y-g.y,l=Math.hypot(a.x-g.x-mil[i][0],a.y-g.y-mil[i][1]);
    yon[i]=l>12?[(a.x-g.x-mil[i][0])/l,(a.y-g.y-mil[i][1])/l]:[dx/(Math.hypot(dx,dy)||1),dy/(Math.hypot(dx,dy)||1)];
    const t=temas(a,g);
    if(t.binen>.6||icinde(g,a.x,a.y))gorev[i]='sus';
    else if(Math.abs(dx)>=Math.abs(dy)*(istek==='tavsan'&&dy<0?1.25:.8)){gorev[i]='kanat';if(dx<0)sol+=a.p.alan;else sag+=a.p.alan}
    else if(dy>0){gorev[i]='ayak';ayak++}else{gorev[i]='kulak';kulaklar.push(a.p.alan)}
  });
  // Uzun dizi: en az üç parça, hepsi bir hizada.
  const N=u.flatMap(cevresi),x0=Math.min(...N.map(n=>n[0])),x1=Math.max(...N.map(n=>n[0])),y0=Math.min(...N.map(n=>n[1])),y1=Math.max(...N.map(n=>n[1]));
  const enlik=x1-x0,boyluk=y1-y0,dik=boyluk>enlik,dizi=u.length>=3&&Math.max(enlik,boyluk)>Math.min(enlik,boyluk)*2.1;
  const zincir=u.map((_,i)=>i).sort((a,b)=>dik?u[a].y-u[b].y:u[a].x-u[b].x);
  const yamuk=sol&&sag?1-Math.min(sol,sag)/Math.max(sol,sag):0;
  let yuruyus:Yuruyus;
  if(istek==='kelebek'&&sol&&sag)yuruyus='ucar';
  else if(istek==='balik'&&!sol!==!sag)yuruyus='yuzer';
  else if(istek==='tavsan'&&kulaklar.length>=2)yuruyus='ziplar';
  else if(dizi){yuruyus='kivrilir';u.forEach((_,i)=>{if(i!==govde)gorev[i]='halka'})}
  else if(ayak>=2)yuruyus='yurur';
  else if(ayak===1)yuruyus='ziplar';
  else if(sol&&sag)yuruyus='ucar';
  else if(sol||sag)yuruyus='yuzer';
  else if(kulaklar.length>=2)yuruyus='ziplar';
  else yuruyus='yuvarlanir';
  return {govde,gorev,ust,mil,yon,sira,yuruyus,dik,zincir,enlik,yariEn:Math.max(...N.map(n=>Math.abs(n[0]-g.x))),ustu:g.y-y0,alti:y1-g.y,capi:Math.max(...N.map(n=>Math.hypot(n[0]-g.x,n[1]-g.y))),sol,sag,ayak,kulaklar,yamuk};
}
export function istekOldu(d:Duzen,istek:Istek){
  const es=(a:number,b:number)=>a>0&&b>0&&Math.min(a,b)/Math.max(a,b)>.68;
  if(istek==='kelebek')return es(d.sol,d.sag);
  if(istek==='balik')return d.yuruyus==='yuzer';
  if(istek==='tavsan')return d.kulaklar.length>=2&&es(d.kulaklar[0],d.kulaklar[1]);
  return d.yuruyus==='kivrilir';
}
/** Komik karşılama hangi sözle olur? */
export function halSozu(d:Duzen){return d.yuruyus==='yuvarlanir'?'yuvarlanir':d.yuruyus==='ziplar'&&d.ayak===1?'ziplar':d.yuruyus==='ucar'&&d.yamuk>.32?'yamuk':null}

const HIZ:Record<Yuruyus,number>={yurur:135,ziplar:230,ucar:200,yuzer:175,kivrilir:105,yuvarlanir:230};
const sinir=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
export interface Sinir {enlik:number;boyluk:number;orta:number;kacis?:Nokta}
export class Hayvan {
  x=0;y=0;aci=0;vx=0;vy=0;faz=0;genlik=0;yukari=0;ezik=0;olcek=1;
  gidik=0;telas=0;silkin=0;cevrik=1;yon=1;t=0;
  private hedef:Nokta=[0,0];private bekle=.5;private ziplama=-1;private egim=0;
  /** Dışarıdan yönetilen an (kenardan bakma): kendi kendine gezmez. */
  elde=false;
  constructor(public duzen:Duzen){}
  yeniDuzen(d:Duzen){this.duzen=d}
  gidikla(){this.gidik=1;this.bekle=.55}
  git(x:number,y:number){this.hedef=[x,y];this.bekle=0}
  get hedefte(){return Math.hypot(this.hedef[0]-this.x,this.hedef[1]-this.y)<26}
  /** Parçaların en taşkın noktası tabağın içinde kalır; taşan hayvan içeri kayar. */
  tabaktaTut(noktalar:Nokta[],yaricap:number,dt:number){
    let en=0,x=0,y=0;for(const n of noktalar){const r=Math.hypot(n[0],n[1]);if(r>en){en=r;x=n[0]/r;y=n[1]/r}}
    if(en<=yaricap)return;
    const k=(en-yaricap)*(1-Math.exp(-dt*14)),v=this.vx*x+this.vy*y;
    this.x-=x*k;this.y-=y*k;if(v>0){this.vx-=x*v;this.vy-=y*v}
  }
  adim(dt:number,s:Sinir,rast:()=>number=Math.random){
    this.t+=dt;const d=this.duzen,y=d.yuruyus,hizi=HIZ[y]*(1+this.telas*.9);
    this.gidik=Math.max(0,this.gidik-dt/.95);this.silkin=Math.max(0,this.silkin-dt/.8);
    let ux=this.hedef[0]-this.x,uy=this.hedef[1]-this.y;const uzak=Math.hypot(ux,uy);
    if(!this.elde&&uzak<26){
      this.bekle-=dt;
      if(this.bekle<0){
        const r=Math.sqrt(.25+.75*rast()),a=rast()*Math.PI*2;
        let hx=Math.cos(a)*r*s.enlik,hy=Math.sin(a)*r*s.boyluk*(y==='yurur'||y==='kivrilir'?.7:1);
        if(Math.hypot(hx-this.x,hy+s.orta-this.y)<s.enlik*.7){hx=-hx;hy=-hy}
        if(s.kacis&&this.telas>.3){hx=hx*.5+s.kacis[0]*s.enlik*.6;hy=hy*.8+s.kacis[1]*s.boyluk*.6}
        this.hedef=[hx,hy+s.orta];this.bekle=(y==='ucar'||y==='yuzer'?.12:.55+rast()*.7)*(1-this.telas*.75);
      }
    }
    ux/=uzak||1;uy/=uzak||1;
    let v=uzak<26||this.gidik>.25?0:hizi*sinir(uzak/110,.28,1);
    if(y==='ziplar'){
      // Yer değiştirme yalnız havadayken olur; konunca ezilir.
      if(this.ziplama<0&&v>0)this.ziplama=0;
      if(this.ziplama>=0){this.ziplama+=dt/(.62-this.telas*.14);if(this.ziplama>=1)this.ziplama=v>0?0:-1}
      const z=this.ziplama,havada=z>.18&&z<.8?(z-.18)/.62:0;
      this.yukari=havada?4*105*havada*(1-havada):0;
      this.ezik=z<0?0:z<=.18?Math.sin(z/.18*Math.PI)*.13:z>=.8?Math.sin((z-.8)/.2*Math.PI)*.17:-.07*Math.sin(havada*Math.PI);
      v=havada?v:0;
    }else{
      this.ziplama=-1;this.ezik*=Math.exp(-dt*10);
      const h=y==='ucar'?38+15*Math.sin(this.t*3.1):y==='yurur'?Math.abs(Math.sin(this.faz))*9*this.genlik:0;
      this.yukari+=(h-this.yukari)*(1-Math.exp(-dt*(y==='ucar'?6:22)));
    }
    const yum=1-Math.exp(-dt*(y==='ziplar'?18:5.5));
    this.vx+=(ux*v-this.vx)*yum;this.vy+=(uy*v-this.vy)*yum;
    if(!this.elde){this.x+=this.vx*dt;this.y+=this.vy*dt}
    const hz=Math.hypot(this.vx,this.vy);
    this.genlik+=((y==='ucar'?1:this.gidik>.05?1:sinir(hz/70,y==='yuzer'?.45:0,1))-this.genlik)*(1-Math.exp(-dt*8));
    const devir={yurur:hz*.066,ziplar:7,ucar:15.5,yuzer:7+hz*.03,kivrilir:5.2+hz*.03,yuvarlanir:0}[y];
    this.faz+=dt*(devir+this.gidik*20+this.telas*4);
    let egim=0;
    if(y==='ucar')egim=sinir(this.vx/900,-.2,.2)+(d.yamuk>.32?(d.sol>d.sag?-1:1)*(.24+.12*Math.sin(this.t*4)):0);
    else if(y==='yurur')egim=Math.sin(this.faz)*.085*this.genlik;
    else if(y==='yuzer')egim=Math.sin(this.faz)*.06*this.genlik+sinir(this.vy/900,-.14,.14)*(d.sol?1:-1);
    if(y==='yuvarlanir'){
      // Yuvarlanan hayvan aldığı yol kadar döner.
      this.aci+=this.vx*dt/Math.max(90,d.capi*.8);this.egim=0;
    }else{
      this.egim+=(egim-this.egim)*(1-Math.exp(-dt*12));
      const fark=Math.atan2(Math.sin(this.aci),Math.cos(this.aci));this.aci=fark*Math.exp(-dt*7);
    }
    // Balığın kuyruğu hep arkada kalır: yön değişince kâğıt gibi döner.
    if(y==='yuzer'){if(Math.abs(this.vx)>28)this.yon=(d.sol?1:-1)*Math.sign(this.vx)}else this.yon=1;
    this.cevrik+=sinir(this.yon-this.cevrik,-dt*7,dt*7);
  }
  /** Gövdenin tabaktaki yeri */
  matris():Mat{
    const titre=this.gidik*this.gidik,sallan=titre*.17*Math.sin(this.t*40)+this.silkin*.12*Math.sin(this.t*46);
    const nefes=.014*Math.sin(this.t*2.6),ez=this.ezik+titre*.06*Math.sin(this.t*31)+nefes;
    const taban=this.duzen.capi*.6*this.olcek,c=Math.abs(this.cevrik)<.12?.12*Math.sign(this.cevrik||1):this.cevrik;
    return carp(yerlestir(this.x,this.y-this.yukari+taban*ez,this.aci+this.egim+sallan,this.olcek*(1+ez*.7),this.olcek*(1-ez)),[c,0,0,1,0,0]);
  }
  /** Her parçanın gövdeye göre hareketi; durağan yerinin önüne çarpılır. */
  pozlar(u:Uye[]):Mat[]{
    const d=this.duzen,g=u[d.govde],s=this.faz,G=this.genlik,cikti:Mat[]=u.map(()=>BIRIM);
    if(d.yuruyus==='kivrilir'){
      d.zincir.forEach((i,k)=>{const f=s-k*.95,a=Math.sin(f)*44*Math.max(.3,G),b=Math.cos(f)*9*G;cikti[i]=d.dik?yerlestir(a,b,Math.cos(f)*.07*G):yerlestir(b,a,Math.cos(f)*.07*G)});
      return cikti;
    }
    let ayakNo=0;
    for(const i of d.sira){
      if(i===d.govde)continue;
      const ust=cikti[d.ust[i]]??BIRIM,[mx,my]=d.mil[i],yan=u[i].x<g.x?-1:1;let don=0,uzat=1;
      switch(d.gorev[i]){
        case 'kanat':
          if(d.yuruyus==='yuzer'){don=Math.sin(s)*.36*G;uzat=1-.1*Math.abs(Math.cos(s))*G}
          else{const c=(1-Math.cos(s))/2;uzat=1-(d.yuruyus==='ucar'?.42:.16)*c*G;don=yan*(d.yuruyus==='ucar'?-.16:.13)*Math.sin(s)*G}
          break;
        case 'ayak':{const f=s+(ayakNo++%2)*Math.PI;don=(d.ayak===1?.1:.34)*Math.sin(f)*G;uzat=1-.14*Math.max(0,Math.cos(f))*G;break}
        case 'kulak':don=(.07*Math.sin(this.t*2.3+i*1.7)+.05*Math.sin(this.t*5.1+i)*Math.max(0,Math.sin(this.t*.9+i)))+yan*this.ezik*.9+this.gidik*.2*Math.sin(this.t*24+i);break;
        case 'sus':don=.05*Math.sin(this.t*3+i)+this.gidik*.12*Math.sin(this.t*30+i);break;
      }
      const a=Math.atan2(d.yon[i][1],d.yon[i][0]);
      cikti[i]=carp(ust,carp(yerlestir(mx,my,a+don,uzat,1),carp(yerlestir(0,0,-a),yerlestir(-mx,-my))));
    }
    return cikti;
  }
}
