import {cevir} from '../../../src/dil';
import { h } from '../../../src/ui/dom';
import { dugme } from '../gorsel';
import { jest, merkez, type Nokta } from '../hareket';
import { adlar, olcu, sekiller, type Asama, type Hamur, type Yas } from './tarif';
import { koy, nesne, ekmek } from './cizim';
import {suDok} from './su-dok';
import { gecir, parlat, tasi, yumusat, type Oyun } from './hareket';

export interface Tezgah extends Oyun {
  m:Hamur; yas:Yas; kaydet:()=>void; git:(a:Asama)=>void;
  say:(deger:number,hedef:number)=>void; baslik:(s:string)=>void;
}

function kase(o:Tezgah) {
  const k=h('div.be-kase',{},nesne('kase-ici','be-tam'));
  o.sahne.append(k);
  return k;
}
export function su(o:Tezgah) {
  suDok(o,kase(o));
}
export function karistir(o:Tezgah) {
  const {m}=o;
  const son=olcu[o.yas].donus;
  const k=kase(o);k.classList.add('be-ortada');
  const karisim=['su-gol','un-su','un-yumusak','hamur-karisik'].map(ad=>nesne(ad,'be-karisim'));
  karisim.forEach(el=>{el.hidden=true;});
  const b=dugme(cevir('Kaşıkla karıştır','Stir with the spoon'),'be-cevir',...karisim,nesne('kasik','be-kasik'));
  k.append(b);
  const kasik=b.lastElementChild as HTMLElement;
  let aci=m.donus*2*Math.PI, basAci=aci, ilk:number|undefined, sonSes=-1000, islem=false, bas=0;
  const ciz=([donus,aci]:readonly number[])=>{
    const oran=donus/son;
    const i=oran<.12?0:oran<.42?1:oran<.77?2:3;
    // Tek opak çizim. Kaşık döndükçe önce su yayılsın, sonra hamur toplansın.
    const boy=oran<.48?.5368+oran*.47:.7624-(oran-.48)*.405;
    gecir(karisim,i);
    karisim.forEach((el,j)=>{el.style.scale=String(boy/.78);el.style.rotate=(j?aci:0)+'rad';});
    const cap=boy*.36;
    koy(kasik,{x:50+Math.cos(aci)*cap*100,y:50+Math.sin(aci)*cap*85});
    kasik.style.rotate=22+Math.cos(aci)*10+'deg';
  };
  const yaklas=yumusat([m.donus,aci],ciz,o.gecerli);
  function yap(hemen=false) {
    const oran=m.donus/son;
    yaklas([m.donus,aci],hemen);
    o.say(oran*4,4);
    if(performance.now()-sonSes>325&&oran>0){o.ses('karistir',oran);sonSes=performance.now();}
  }
  function yon(p:Nokta) {
    const a=merkez(b);
    return Math.hypot(p.x-a.x,p.y-a.y)<b.clientWidth*.09?undefined:Math.atan2(p.y-a.y,p.x-a.x);
  }
  async function bitir(){
    o.ses('ding');
    await o.bekle(110);
    await o.hareket(kasik,[{opacity:1},{transform:'translate(55%,-35%)',opacity:0}],265);
    const top=nesne('hamur-yumak','be-karisim');
    top.hidden=true;top.style.scale='.67';b.append(top);
    await top.decode().catch(()=>{});
    gecir([...karisim,top],karisim.length);
    await o.hareket(top,[{scale:'.71'},{scale:'.65'},{scale:'.67'}],240);
    await o.bekle(360);o.git('ac');
  }
  const tik=()=>o.kilitle(async()=>{
    const bas=m.donus;
    const miktar=Math.min(.5,son-bas);
    for(let i=1;i<=20;i++){
      await o.bekle(29);m.donus=Math.min(son,bas+miktar*i/20);aci+=miktar*Math.PI/10;yap();
    }
    if(m.donus>=son)await bitir();else {o.kaydet();o.ipucu(b,b,'daire');}
  });
  jest(b,{
    basla:p=>{ilk=yon(p);islem=false;bas=m.donus;basAci=aci;},
    tasi:p=>{
      const a=yon(p);
      if(a!==undefined&&ilk!==undefined&&m.donus<son){
        const fark=Math.atan2(Math.sin(a-ilk),Math.cos(a-ilk));
        aci+=fark;
        m.donus=Math.min(son,m.donus+Math.min(.75,Math.abs(fark))/(2*Math.PI));
        islem=true;yap();
      }
      ilk=a;
    },
    birak:(_p,_a,kisa)=>{if(m.donus>=son)o.kilitle(bitir);else if(kisa&&!islem)tik();else {o.kaydet();o.ipucu(b,b,'daire');}},
    iptal:()=>{m.donus=bas;aci=basAci;yap();o.ipucu(b,b,'daire');},klavye:tik
  });
  yap(true);o.ipucu(b,b,'daire');
}
function tahta(o:Oyun) {
  const t=h('div.be-tahta',{},nesne('taban','be-tam'));
  o.sahne.append(t);return t;
}
export function ac(o:Tezgah){
  merdane(o,()=>o.git('kalip'));
}
type Acma=Oyun&Pick<Tezgah,'yas'|'say'|'kaydet'>&{m:{merdane:number}};
export function merdane(o:Acma,sonraki:()=>void){
  const {m}=o,adet=olcu[o.yas].merdane;
  const t=tahta(o);
  const hamur=h('span.be-hamur',{},...['yumak','yassi','acik'].map(ad=>nesne('hamur-'+ad,'be-tam')));
  const b=dugme(cevir('Merdaneyi ileri geri yuvarla','Roll back and forth'),'be-yuvarla',hamur,nesne('merdane','be-merdane'));
  t.append(b);
  const a=b.lastElementChild as HTMLElement,acilan=[...hamur.children] as HTMLElement[];
  acilan.forEach(el=>{el.hidden=true;});
  const konum=(say:number)=>say%2===0?72:28;
  function gorunum(oran:number) {
    hamur.style.width=(49+oran*39)+'%';
    const i=oran<.22?0:oran<.68?1:2;
    gecir(acilan,i);
    hamur.style.height=(49+oran*39-6*Math.sin(oran*Math.PI))+'%';
  }
  // El kaldırılmadan yapılan tam dönüşleri ayrı ayrı say. Yön değiştiğinde
  // tahta üzerindeki yeri ve açılan hamurun genişliğini koru. Parmağın
  // ekrandan ayrılmasına kadar bunların tamamı geri alınabilen bir önizleme.
  let tam=m.merdane,mevcut=konum(tam),enFazla=tam,son=0,basladi=false;
  const yaklas=yumusat([mevcut,tam],([yer,acilma])=>{a.style.top=yer+'%';gorunum(acilma/adet);},o.gecerli);
  function koyYer(yer:number,acilma:number,hemen=false){
    mevcut=yer;
    yaklas([yer,acilma],hemen);
  }
  function ipucu(){
    const yon=konum(m.merdane)>50?cevir('Yukarı yuvarla','Roll up'):cevir('Aşağı yuvarla','Roll down');
    b.setAttribute('aria-description',yon);
    o.ipucu(a,b,'merdane');
  }
  function sabitle(hemen=false){
    tam=enFazla=m.merdane;basladi=false;
    koyYer(konum(tam),tam,hemen);o.say(tam,adet);
    ipucu();
  }
  function tasiMerdane(y:number){
    if(tam>=adet)return;
    const degisim=(y-son)*100/b.clientHeight;
    son=y;
    const ilk=konum(tam);
    const yer=Math.max(28,Math.min(72,mevcut+degisim));
    const oran=Math.abs(yer-ilk)/44;
    if(oran>.12&&!basladi){basladi=true;o.ses('ac');}
    enFazla=Math.max(enFazla,tam+oran);
    // Küçük ekranda parmağın genişliği kadar pay bırak. WebView son
    // birkaç pikseli dönüş hareketiyle birleştirse de uç kaçmasın.
    if(oran>=.90){
      tam++;enFazla=tam;
      o.say(tam,adet);o.ses('sira',tam/adet);
      koyYer(konum(tam),tam);
    }else koyYer(yer,enFazla);
  }
  function birak(kisa:boolean){
    const pay=Math.abs(mevcut-konum(tam))/44;
    const say=tam<adet&&(kisa||pay>=.36)?tam+1:tam;
    if(say===m.merdane&&mevcut===konum(tam)&&enFazla===tam){sabitle();return;}
    o.kilitle(async()=>{
      const ilk=mevcut,hedef=konum(say),yol=Math.abs(hedef-ilk);
      if(!basladi&&say>tam)o.ses('ac');
      const n=Math.ceil(yol/3.7);
      for(let i=1;i<=n;i++){
        const t=1-(1-i/n)**2;
        koyYer(ilk+(hedef-ilk)*t,enFazla+(say-enFazla)*t);
        await o.bekle(22);
      }
      if(say>tam)o.ses('sira',say/adet);
      m.merdane=say;
      if(say>=adet){
        koyYer(hedef,say);o.say(say,adet);
        await o.hareket(a,[{opacity:1},{transform:'translateX(105%)',opacity:0}],345);sonraki();
      }else{o.kaydet();sabitle();}
    });
  }
  jest(b,{
    basla:p=>{son=p.y;},
    tasi:p=>tasiMerdane(p.y),
    birak:(p,_u,kisa)=>{tasiMerdane(p.y);birak(kisa);},
    iptal:()=>sabitle(),klavye:()=>birak(true)
  });
  sabitle(true);
}
export function kalip(o:Tezgah){
  const t=tahta(o);t.classList.add('be-sol');
  const acik=nesne('hamur-acik','be-acik');t.append(acik);
  sekiller.forEach((s,i)=>{
    const b=dugme(adlar[s]+cevir(' kalıbı',' cutter'),'be-kalip',nesne('kalip-'+s,'be-tam'));
    b.dataset.sekil=s;koy(b,{x:71+(i%2)*16,y:46+Math.floor(i/2)*30});
    tasi(o,b,t,async()=>{
      const sekil=b.firstElementChild as HTMLElement;
      const oran=t.clientWidth*.78/b.clientWidth;
      await o.hareket(sekil,[{scale:'1'},{scale:String(oran*1.04),offset:.78},{scale:String(oran)}],520,'ease-in-out');
      o.ses('kalip');
      o.m.sekil=s;
      const kesik=ekmek(o.m,false);
      t.append(kesik);
      await o.hareket(acik,[{opacity:1},{opacity:0}],250);
      await o.hareket(sekil,[{scale:String(oran)},{scale:String(oran*1.08),opacity:0}],285);
      parlat(o,{x:53,y:40});await o.bekle(390);o.git('susle');
    });
    if(!i)o.ipucu(b,t);
  });
}
