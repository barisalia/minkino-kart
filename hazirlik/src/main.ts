import { cevir, ingilizce } from '../../src/dil';
import { konus, sus } from '../../src/audio/konusma';
import { sesKokuAyarla } from '../../src/audio/kayit';
import { okulKonusani, okulSozleri } from './ingilizce-sozler';
import { erisimVarMi } from '../../src/abonelik/kilit';
import './stil.css';
import './sabah.css';
import ordek from '../../assets/hazirlik/kres/oyuncak-ordek-anne.webp?url';
import {giy,giyindi,ters,obur,type Taraf,type Pabuclar} from './pabuclar';
import {okulYolu} from './okul-yolu';
import evSesi from './ev-konusma-ritmi.json';
import {fonuBeklet} from '../../src/audio/muzik';
import {etkinlikler,panoBaslangici,yaziBaslangici} from './ders-programi';
import { TEST_MODU } from '../../src/ui/dom';
import { dersSorusu } from './sinif-etkinligi';
import { malzeme } from './malzemeler';
import { efekt, sesiAc, sessizeAlDegistir, tumSesKapaliMi } from '../../src/audio/ses';
import { durum } from '../../src/engine/ilerleme';
import { muzikKis } from '../../src/audio/motor';
import { anaMenuyeDon } from '../../src/uygulama';
import { arkaPlanDinle,geriDinle } from '../../src/kabuk/yon';
import { oku, sakla, yeni, ertesiSabah, icler, dersKisayolu, type Sabah } from './model';
import { dersFonu, dersGoster, okulArkadaslari } from './ders';
import { simge, ray, tahta, tepsi, tabak, askilik, katliPecete, acikPecete } from './cizim';
import { mataraResmi, kapakResmi, servisTakimi, dolumTezgahi, suBardagi } from './su-cizim';
import { kalanSandvic, isirilanMeyve } from './artanlar';
import { suIstasyonu } from './su-oyunu';
import {kresAc,kresMi,kresYonergesi,odaYolu} from './kres';
import {tamamla} from './kres-kaydi';
import { yolEli } from './yol-eli';
import { canliDugmeleriBagla } from '../../src/ui/canli-dugme';
import { okul } from './okul-cizim';
import { sirayaParlat } from './parlat';
import { okulGunu, okulFonu, okulSozu, bandoyuSustur } from './okul-gunu';

// Okul konuşmaları kendi paketinde, kilit sözü ana menünün kayıtlarında.
if (!ingilizce()) sesKokuAyarla('../ses/');

const files=import.meta.glob<string>('../../assets/hazirlik/*.webp',{eager:true,query:'?url',import:'default'});
const voices=import.meta.glob<string>('../../assets/hazirlik/ses/*.mp3',{eager:true,query:'?url',import:'default'});
const sozcukZamanlari=import.meta.glob<{bas:number;son:number}[]>('../../assets/hazirlik/ses/yazi_*_ses.json',{eager:true,import:'default'});
const url=(n:string)=>malzeme(n)??files['../../assets/hazirlik/'+n+'.webp'];
const img=(n:string)=>'<img draggable="false" alt="" src="'+url(n)+'">';
const stage=document.querySelector<HTMLElement>('#sahne')!, bg=document.querySelector<HTMLElement>('#fon')!, nav=document.querySelector<HTMLElement>('#kontrol')!;
let s=oku(), voice:HTMLAudioElement|undefined, locked=false;
const el=yolEli(document.querySelector<HTMLElement>('#oyun')!,stage,()=>s,()=>locked,()=>{if(kresMi(s.sahne)&&(!voice||voice.paused))speak(kresYonergesi(s))});
let odaKesfiniKapat:(()=>void)|undefined;
let suyuDurdur: (()=>void) | undefined;
let hareketSonu = 0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const short=matchMedia('(max-aspect-ratio: 1/1)');
type Pos=[number,number,number,number];
type Action={key:string; name:string; to?:string; landing?:string; run:()=>void; pati?:(yer:Taraf)=>Action|undefined};
const actions=new Map<string,Action>();
// Dokunarak odayı değiştirince mobil tarayıcı eski parmağın click olayını
// yeni odadaki aynı koordinata gönderebilir. Yalnız basıldığı düğme çalışsın.
let basilanDugme:Element|null=null;
stage.addEventListener('pointerdown',e=>{basilanDugme=(e.target as Element).closest('button')},true);
stage.addEventListener('click',e=>{
  if(e.detail<=0)return;
  const b=(e.target as Element).closest('button');
  if(b?.closest('.kres')&&b!==basilanDugme){e.preventDefault();e.stopImmediatePropagation()}
},true);
let evDudakKaresi=0;
let okuma: Promise<void> | undefined;
function stopVoice() {
  if (okuma) { okuma = undefined; sus(); }
  cancelAnimationFrame(evDudakKaresi);evDudakKaresi=0;delete stage.dataset.evAgiz;
  delete stage.dataset.sesOynuyor;
  delete stage.dataset.konusan;
  delete stage.dataset.duyulan;
  if (!voice) return;
  voice.pause();
  voice = undefined;
  muzikKis(false);
}
function speak(id: string, sonra?:()=>void) {
  stopVoice();
  if (ingilizce() && id !== 'kino_kikirdi') {
    if (!durum.i.ayarlar.konusma || !okulSozleri[id]) return;
    stage.dataset.sesOynuyor = 'evet';
    const karakter = okulKonusani(id);
    stage.dataset.konusan = karakter === 'ogretmen' ? 'ceren' : karakter;
    const bu = okuma = konus(okulSozleri[id], { karakter });
    void bu.then(() => {
      if (bu !== okuma) return;
      okuma = undefined;
      stopVoice();
      sonra?.();
    });
    return;
  }
  const url = voices['../../assets/hazirlik/ses/' + id + '.mp3'];
  if (!durum.i.ayarlar.konusma || !url) return;
  const clip = new Audio(url);
  voice = clip;
  clip.volume = durum.i.ayarlar.seviye;
  const finish = () => { if (voice === clip) stopVoice() };
  const agiz=(evSesi.sesler as Record<string,string>)[id];
  if(agiz&&!reduced.matches&&s.sahne==='veda'){
    // Ses dosyasındaki gerçek durakları izle. Zamanlayıcıyla ikinci bir
    // oynatım başlatma: kayıt donarsa çizim de aynı anda bekler.
    let son='';
    const izle=()=>{if(voice!==clip||document.hidden)return;
      const poz=agiz[Math.floor(clip.currentTime*1000/evSesi.adimMs)]??'0';
      if(son!==poz){stage.dataset.evAgiz=poz;son=poz}
      evDudakKaresi=requestAnimationFrame(izle);
    };
    clip.addEventListener('playing',izle,{once:true});
  }
  const zaman=sozcukZamanlari['../../assets/hazirlik/ses/'+id+'.json'];
  if(zaman){
    const izle=()=>{
      if(voice!==clip)return;
      const t=clip.currentTime,i=zaman.findIndex(({bas,son})=>t>=bas&&t<son+.12);
      stage.dataset.duyulan=i>=0?String(i):t<zaman[0].bas?'harf':t>zaman[zaman.length-1].son?'raf':'';
    };
    clip.addEventListener('timeupdate',izle);clip.addEventListener('playing',izle,{once:true});
  }else if(id.startsWith('yazi_ad_')){
    clip.addEventListener('playing',()=>{if(voice===clip)stage.dataset.duyulan=id.slice(8)},{once:true});
  }
  clip.addEventListener('playing', () => { if (voice === clip) {stage.dataset.sesOynuyor="evet";stage.dataset.konusan=id.startsWith('anne_')?'anne':id.startsWith('mino_')?'mino':id.startsWith('zip_')?'zipzip':id.startsWith('kino_')?'kino':'ceren';muzikKis(true)} }, { once: true });
  clip.addEventListener('ended', () => { if(voice===clip){stopVoice();sonra?.()} }, { once:true });
  clip.addEventListener('error', finish, { once: true });
  void clip.play().catch(hata=>{
    if(voice===clip&&id==='basla'&&hata?.name==='NotAllowedError')girisEngellendi=true;
    finish();
  });
}
const gezilenOdalar=new Set<string>();
function sabahSozu(kod:string,yedek?:string){
  const ad='kino_sabah_'+kod;
  if(!ingilizce()&&voices['../../assets/hazirlik/ses/'+ad+'.mp3'])speak(ad);
  else if(yedek)speak(yedek);
}
function enter(n:Sabah['sahne']){
  const once=s.sahne;
  if(once==='muzik'&&n!=='muzik')bandoyuSustur();
  s.sahne=n;
  stopVoice();
  if(n==='oda')gezilenOdalar.clear();
  if(n==='anasinifi'||n==='oyun-odasi'){
    if(gezilenOdalar.has(n)){efekt.sayfa();return}
    gezilenOdalar.add(n);
  }
  const line:Record<string,string>={oda:'basla',mutfak:'mutfak',kutu:'kutu',matara:'matara',canta:'canta',aski:'aski',sofra:'sofra',tat:'son',topla:'topla',ders:'ders',cizgi:'cizgi',yuvarlak:'yuvarlak',resim:'balon',etkinlik:dersSorusu(s),...okulSozu};
  if(n==='anasinifi'&&once==='paylas'&&s.kres.biten.length===2){speak('kres_zil');return}
  if(kresMi(n)){speak(kresYonergesi(s));return}
  if(n==='canta'){sabahSozu('canta','canta');return}
  if(line[n])speak(line[n],n==='resim'?()=>{if(s.sahne==='resim')speak('balondan_sonra')}:undefined);
}
function piece(id:string,art:string,pos:Pos,portrait?:Pos,action?:Action,cls=''){
 const el=document.createElement(action?'button':'div'); const [x,y,w,h]=short.matches&&portrait?portrait:pos;
 el.className='piece '+cls;el.dataset.id=id;Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});el.innerHTML=art;
 if(action){el.setAttribute('aria-label',action.name);el.dataset.action=action.key;if(action.to)el.dataset.varis=action.landing??action.to;actions.set(action.key,action)}else el.setAttribute('aria-hidden','true');
 stage.append(el);return el;
}
const item=(n:string,pos:Pos,p?:Pos,a?:Action,cls='')=>piece(n,img(n),pos,p,a,cls);
function action(key:string,name:string,run:()=>void,to?:string,landing?:string):Action{return {key,name,run,to,landing}}
function nextIcon(a:Action,icon='ok'){piece('ileri','<span class="disk">'+simge(icon)+'</span>',[91,84,11,17],[86,87,19,13],a,'round')}
const kino=()=>s.renk||'pijama';
function layer(id: string, index: number) {
  return '<img alt="" draggable="false" class="kat kat-'+id+'" style="--i:'+index+'" src="'+url(id)+'">';
}
function stack(closed: boolean, fillings = s.ic) {
  const layers = ['ekmek', ...fillings];
  if (closed) layers.push('ekmek');
  return '<span class="stack">'+layers.map(layer).join('')+'</span>';
}
function bento(food:boolean,fruit:boolean){
  return '<span class="box">'+img('bento-acik')+
    '<span class="inbread" data-id="sandvic-gozu">'+(food?stack(true):'')+'</span>'+
    '<span class="infruit" data-id="meyve-gozu">'+(fruit&&s.meyve?img(s.meyve):'')+'</span></span>';
}
const backgrounds:Record<Sabah['sahne'],string>={basla:'oda',oda:'oda',mutfak:'mutfak',kutu:'mutfak',matara:'mutfak',canta:'mutfak',aski:'sinif',sofra:'sinif',tat:'sinif',topla:'sinif','kutuyu-kaldir':'sinif',son:'sinif',ders:'derslik',cizgi:'derslik',yuvarlak:'derslik',resim:'derslik',etkinlik:'derslik','ders-zili':'derslik',paylas:'kres','meyve-hayvan':'kres',gosteri:'kres','ev-yolu':'kres',cicekci:'kres',lavabo:'kres',oyku:'kres',cember:'kres',ek:'okul',muzik:'okul',kolye:'okul',toplan:'kres',veda:'kres','okul-kapisi':'kres',golet:'kres','yelken-parkuru':'kres',anasinifi:'kres','oyun-odasi':'kres',blok:'kres',boyahane:'kres','kendi-resmim':'kres','su-masasi':'kres',kagit:'kres',bahce:'kres'};
const current=(id:string)=>stage.querySelector<HTMLElement>('[data-id="'+id+'"]');
function suAlani(evde: boolean, pos: Pos, dik: Pos) {
  const alan = piece('su-alani','',pos,dik);
  suyuDurdur = suIstasyonu(alan,{
    evde, miktar: evde?s.su:s.bardak,
    kaydet(miktar) {
      if (evde) s.su=miktar; else s.bardak=miktar;
      sakla(s);
    },
    tamamla:render,
  });
}
function cantaResmi(acik: boolean, cepDolu: boolean, su=1) {
  const sise = cepDolu ? '<span class="cep-sise">'+mataraResmi('cepteki-su',su)+'</span>' : '';
  return '<span class="sirt-cantasi">'+sise+img(acik?'canta-acik':'canta')+'</span>';
}
function pabuclariGoster(p:Pabuclar){
  // Giyilen taraftaki parmakları ayakkabının içerisinde bırak.
  const patiler=piece('patiler',img('sabah-pati')+img('sabah-pati'),[50,0,100,51],undefined,undefined,'sabah-patiler');
  const [sol,sag]=patiler.querySelectorAll('img');
  sol.style.clipPath='inset(0 50% '+(p.sol?'31%':'0')+' 0)';
  sag.style.clipPath='inset(0 0 '+(p.sag?'31%':'0')+' 50%)';
  patiler.removeAttribute('aria-hidden');
  const cift=!!p.sol&&!!p.sag;
  for(const yer of ['sol','sag'] as const){
    const patiX=yer==='sol'?22:78;
    patiler.append(piece('pati-'+yer,'',[patiX,81,51,48]));
  }
  // Dokunma önce boş patiyi, sürükleme bırakılan patiyi seçer.
  for(const yon of ['sol','sag'] as const){
    const yer=p.sol===yon?'sol':p.sag===yon?'sag':undefined;
    function birak(taraf:Taraf){
      const yeni=giy(p,yon,taraf);
      if(yeni===p)return;
      const ad=yon==='sol'
        ? cevir('Sola bakan pabucu giydir','Put on the shoe that points left.')
        : cevir('Sağa bakan pabucu giydir','Put on the shoe that points right.');
      const secim=action('pabuc-'+yon,yer?cevir('Pabucu öteki patiye al','Move the shoe to the other paw.'):ad,()=>{
        s.pabuclar=yeni;
        if(yeni.sol&&yeni.sag&&ters(yeni))sabahSozu('ters','kino_kikirdi');
        else {if(giyindi(yeni))stopVoice();efekt.yapis()}
      },'patiler','pati-'+taraf);
      secim.pati=birak;
      return secim;
    }
    const a=yer===yon?undefined:birak(yer?obur(yer):p.sol?'sag':'sol');
    const x=(yer==='sol'?22:78)+(yon==='sol'?-2:2);
    const el=piece('pabuc-'+yon,img('sabah-pabuc'),yer?[x,81,52,49]:[yon==='sol'?32:68,72,28,25],undefined,a,cift&&ters(p)?'burun-buruna':'');
    if(yer){
      el.style.setProperty('--it',yer==='sol'?'5%':'-5%');
      patiler.append(el);
    }
    if(yon==='sag')el.querySelector('img')!.style.scale='-1 1';
  }
  if(giyindi(p))hareketSonu=window.setTimeout(()=>{
    s.pabuclar=undefined;sakla(s);render();
  },820);
}
function sofraPortresi(tok: boolean) {
  const ad = tok ? 'tok-'+s.renk : kino();
  const oran = tok ? .947 : .695;
  const sanat = '<span class="sofra-portresi" style="--oran:'+oran+'">'+img(ad)+
    '<span data-id="agiz" style="left:'+(tok?56:60)+'%;top:'+(tok?44:33)+'%"></span></span>';
  return piece(ad,sanat,tok?[35,43,41,61]:[35,52,40,90],tok?[32,37,54,48]:[32,46,56,80],undefined,'portre-alani');
}
let donenNesne: 'meyve' | 'bardak' | undefined;
// Meyvenin sağ yanağı, bardağın sol kenarı dudağa değer.
function dudakTemasi(nesne:'meyve'|'bardak',boy:number) {
  return nesne==='meyve' ? {x:-boy*.19,y:boy*.18,aci:-12} : {x:boy*.24,y:boy*.18,aci:16};
}
function birakmaHareketi() {
  const id=donenNesne;
  donenNesne=undefined;
  if(!id || reduced.matches) return;
  const agiz=current('agiz'), nesne=current(id==='meyve'?'artan-meyve':'yudum-bardagi');
  const cizim=nesne?.querySelector<HTMLElement|SVGElement>('svg,img');
  if(!agiz || !nesne || !cizim) return;
  const a=agiz.getBoundingClientRect(), b=cizim.getBoundingClientRect();
  const temas=dudakTemasi(id,Math.min(b.width,b.height));
  const x=a.left+a.width/2-b.left-b.width/2+temas.x, y=a.top+a.height/2-b.top-b.height/2+temas.y;
  cizim.animate([
    {transform:'translate('+x+'px,'+y+'px) rotate('+temas.aci+'deg) scale(.78)'},
    {transform:'translate(0,0) scale(1)'},
  ],{duration:330,easing:'ease-out'});
}
function tadinaBak(neyin:'meyve'|'bardak') {
  if(neyin==='meyve') s.meyveIsirildi=true; else s.yudumAldi=true;
  donenNesne=neyin;
  efekt.dokunma();
  if(s.meyveIsirildi && s.yudumAldi) enter('topla');
}
function kalanlariGoster() {
  const toplaniyor=s.sahne==='topla';
  const portre=sofraPortresi(true);
  piece('masa',okul('masa-ortu'),[50,85,106,52],[50,84,106,68],undefined,'masa');
  piece('serili-pecete',acikPecete,[28,80,43,28],[48,83,70,24]);
  piece('tabak',tabak,[28,79,35,21],[48,82,56,20]);
  const meyve=s.meyve!;
  const kutuDolu=s.kalanPaketlendi;
  const kutu='<span class="box">'+img('bento-acik')+
    '<span class="inbread" data-id="sandvic-gozu">'+(kutuDolu?kalanSandvic(s.ic):'')+'</span>'+
    '<span class="infruit" data-id="artan-meyve">'+(s.meyveIsirildi?isirilanMeyve(meyve):'')+'</span></span>';
  piece('okul-kutusu',kutu,[78,76,37,35],[73,61,48,27]);
  if(kutuDolu)item('bento-kapali',[27,77,23,21],[48,81,38,18],
    action('okul-kutusu-kapat','Beslenme kutusunun kapağını tak',()=>{efekt.yapis();enter('kutuyu-kaldir')},'okul-kutusu'),'ipucu');
  if(!kutuDolu)piece('kalan-sandvic',kalanSandvic(s.ic),[24,75,15,17],[37,79,25,14],
    toplaniyor?action('kalani-sakla','Kalan sandviçi kutusuna al',()=>{s.kalanPaketlendi=true;efekt.yapis()},'okul-kutusu','sandvic-gozu'):undefined);
  if(!s.meyveIsirildi)item(meyve,[36,75,9,14],[58,80,16,12],
    action('meyve-isir',meyve==='elma'?'Kino’ya elmasını ver':'Kino’ya armudunu ver',()=>tadinaBak('meyve'),portre.dataset.id,'agiz'));
  piece('okul-matarasi',mataraResmi('ogun-sonu',.55),[56.6,62.5,9,24],[12,60,13,18],undefined,'pasif');
  piece('yudum-bardagi',suBardagi(s.yudumAldi ? .35 : 1),[51,79,11,16],[33,62,17,12],
    !s.yudumAldi?action('bir-yudum','Kino’ya bir yudum su ver',()=>tadinaBak('bardak'),portre.dataset.id,'agiz'):undefined);
  birakmaHareketi();
}
function askiDonanimi(){
  const yuva=piece('askilik','<div class="aski-tahtasi">'+askilik+'</div>',[71,30,39,27],[71,33,53,19]);
  yuva.removeAttribute('aria-hidden');
  yuva.classList.add('aski-alani');
  const tahta=yuva.firstElementChild!;
  return {
    hedef(){tahta.append(piece('yildiz','',[27,78,40,70]))},
    canta(acik:boolean,su:number){
      const boy=acik?155:146;
      tahta.append(piece('asili-canta',cantaResmi(acik,true,su),[27,77+boy/2,54,boy],undefined,undefined,'aski-cantasi'));
    },
    kutu(al:Action){tahta.append(item('bento-kapali',[27,145,32,45],undefined,al,'ipucu'))},
  };
}
function kutuyuAskiyaKaldir() {
  const bitti=s.sahne==='son';
  item(kino(),[25,60,33,69],[25,63,42,52],undefined,'karakter');
  const aski=askiDonanimi();
  aski.canta(!bitti,.55);
  if(bitti){
    nextIcon(action('derse-gir','Kino ile sınıfa geç',()=>{tamamla(s.kres,'beslenme');enter('anasinifi')}),'ileri');
    return;
  }
  item('bento-kapali',[41,80,24,24],[36,82,40,23],
    action('kutuyu-kaldir','Kutuyu yıldızlı çantaya geri koy',()=>{efekt.yapis();enter('son')},'asili-canta'));
}
function sinifaDon(){stopVoice();enter(odaYolu(s.sahne));sakla(s);render()}
function koseDon(){const b=document.createElement('button');b.className='koseye-don';b.type='button';b.setAttribute('aria-label','Sınıf köşelerine dön');b.innerHTML=simge('geri');b.onclick=sinifaDon;stage.append(b)}
/** İlk 2 okul günü ücretsiz; sonraki gün premium (src/engine/erisim.ts → hazirlik/gun-N) */
function gunAcik(){return erisimVarMi('hazirlik/gun-'+((s.kres?.gun??1)+1),document.body)}
function render(){
 el.yenilendi();
 fonuBeklet(s.sahne==='muzik'||s.sahne==='gosteri'||(s.sahne==='etkinlik'&&etkinlikler[s.ders.tur]?.tur==='ritim'));
 odaKesfiniKapat?.();odaKesfiniKapat=undefined;
 suyuDurdur?.();
 suyuDurdur=undefined;
 clearTimeout(hareketSonu);
 const hali=s.sahne==='oda'&&s.pabuclar;
 const yol=s.sahne==='canta'&&s.yolda;
 const once=bg.dataset.name;
 actions.clear();stage.replaceChildren();stage.dataset.sahne=s.sahne;
 if(yol){
   bg.dataset.name='yol';
   odaKesfiniKapat=okulYolu(stage,s.renk!,()=>{
     s.yolda=false;enter('okul-kapisi');sakla(s);render();
   });
   if(!reduced.matches)stage.animate([{opacity:.3},{opacity:1}],{duration:340});
   return;
 }
 const name=hali?'sabah-hali':backgrounds[s.sahne];
 if(name==='kres'){bg.dataset.name=name;bg.style.backgroundImage='none';odaKesfiniKapat=kresAc(stage,s,{yeniGun:()=>{if(!gunAcik())return;s=ertesiSabah(s);enter('oda');sakla(s);render()},gir:n=>{enter(n);sakla(s);render()},soyle:speak,sus:stopVoice,kaydet:()=>sakla(s)});
   if(once==='yol'&&!reduced.matches)stage.animate([{opacity:.4},{opacity:1}],{duration:360});
   return;
 }
 if(bg.dataset.name!==name){bg.dataset.name=name;bg.style.backgroundImage='url("'+(name==='derslik'?dersFonu:name==='okul'?okulFonu:url(name))+'")';if(!reduced.matches)stage.parentElement!.animate([{opacity:.75},{opacity:1}],{duration:320})}
 if(hali){pabuclariGoster(hali);return}
 if(name==='derslik'){
   dersGoster(stage,s,{ilerle:n=>{efekt.sayfa();enter(n);sakla(s);render()},ses:speak,sesiDurdur:stopVoice,kaydet:()=>sakla(s),dokun:sesiAc,okulaDon:dersKisayolu?undefined:()=>{tamamla(s.kres,s.ders.tur===panoBaslangici?'pano':'harf');sinifaDon()},
     bastan:()=>{if(dersKisayolu){location.assign(location.pathname);return} s=yeni();enter('oda');sakla(s);render()}});
   if(!dersKisayolu)koseDon();
   return;
 }
 if(name==='okul')okulGunu({s,kaydet:()=>sakla(s),parca:(id,art,pos,dik,eylem,cls)=>piece(id,art,pos,dik,eylem as Action|undefined,cls),eylem:action,
   ileri:(e,ikon)=>nextIcon(e as Action,ikon),gir:enter,soyle:speak,kino:img(s.renk||'yesil'),bastan:()=>{if(!gunAcik())return;s=ertesiSabah(s);enter('oda')},yenile:()=>{sakla(s);render()}});
 if(name==='okul'&&['ek','muzik','kolye','toplan'].includes(s.sahne))koseDon();
 if(s.sahne==='sofra'||s.sahne==='tat'||s.sahne==='topla')okulArkadaslari(stage);
 // Duvar düğmesi gardırop açıldığında da aynı yerde kalır.
 const hirka:Pos=[71,21,34,56], hirkaDik:Pos=[73,29,41,39];
 if(s.sahne==='basla'||s.sahne==='oda')
  item('sabah-kanca',hirka,hirkaDik,undefined,'sabah-asma sabah-kanca');
 if(s.sahne==='basla'){
  item('pijama',[28,57,37,74],[24,63,45,57],undefined,'karakter');
  // Aynı varlığın metal boynu ve parlayan kumaşı aynı eksende hareket eder.
  const sari=img('aski-sari');
  piece('aski-sari',sari+sari,hirka,hirkaDik,action('basla',cevir('Hırkaya dokun, kıyafetleri aç','Tap the cardigan to see your clothes.'),()=>{
    // Giriş sorusu seçenekler açılırken kesilmez veya başa sarmaz.
    s.sahne='oda';gezilenOdalar.clear();efekt.secim();
  }),'sabah-asma sabah-hirka');
 }
 if(s.sahne==='oda'){
  piece('ray',ray,[73,30,49,68],[71,37,56,55],undefined,'sabah-asma sabah-ray');
  item(kino(),[28,57,37,74],[24,63,45,57],undefined,'karakter');
  for(const [i,r] of (['yesil','sari'] as const).entries())piece('giysi-'+r,s.renk===r?'<span class="secim-isareti">'+simge('ok')+'</span>':img('aski-'+r),[62+i*21,30,17,32],[59+i*23,37,21,24],s.renk===r?undefined:action(r,r==='yesil'?'Yeşil tişörtü giy':'Sarı hırkayı giy',()=>{stopVoice();efekt.secim();
    if(!s.renk){s.pabuclar={};sabahSozu('pabuc')}
    s.renk=r;},kino()),'sabah-asma sabah-giysi');
  if(s.renk)piece('ileri','<span class="disk">'+simge('ileri')+'</span>',[73,69,11,17],[71,69,19,13],action('mutfaga','Mutfağa geç',()=>enter('mutfak')),'round');
 }
 if(s.sahne==='mutfak'){
  piece('tahta',tahta,[29,72,48,47],[50,51,88,37]);
  piece('tepsi',tepsi,[75,72,43,47],[50,80,92,32]);
  const boardPos: Pos = [29,71,27,30], phoneBoardPos: Pos = [50,51,48,24];
  const topFilling = s.ic.at(-1);
  piece('ekmektaban',stack(false,s.ic.slice(0,-1)),boardPos,phoneBoardPos);
  if (topFilling) {
    const names = { marul:'Marulu', domates:'Domatesi', peynir:'Peyniri' };
    const art = '<span class="stack">'+layer(topFilling,s.ic.length)+'</span>';
    piece('ust-malzeme',art,boardPos,phoneBoardPos,action('geri-al',names[topFilling]+' tepsiye geri koy',()=>{
      s.ic.pop();
      efekt.dokunma();
    },'tepsi','yuva-'+topFilling));
  }
  const menu=[...icler,'ekmek'] as const;
  menu.forEach((v,i)=>{const top=v==='ekmek',used=!top&&s.ic.includes(v);const ready=top?s.ic.length>0:!used;
   const p:Pos=[65+(i%2)*19,62+Math.floor(i/2)*20,14,17],pp:Pos=[20+i*20,80,17,14];
   if(used){piece('yuva-'+v,'<span class="bosluk">'+img(v)+'</span>',p,pp);return}
   item(v,p,pp,ready?action(v,top?'Ekmeği kapat':({marul:'Marul koy',domates:'Domates koy',peynir:'Peynir koy'}[v]),()=>{if(v==='ekmek'){enter('kutu')}else{s.ic.push(v);efekt.nota(s.ic.length)}},'ekmektaban'):undefined,top&&!ready?'bekle':'');
  });
 }
 if(s.sahne==='kutu'){
  const done=s.paket&&!!s.meyve;
  piece('kutu',bento(s.paket,!!s.meyve),[32,72,51,44],[50,52,84,33],done?action('kapat','Kutunun kapağını kapat',()=>{efekt.yapis();enter('matara')}):undefined);
  if(!s.paket)piece('sandvic',stack(true),[72,61,30,30],[29,80,36,18],action('paket','Sandviçi kutuya koy',()=>{s.paket=true;efekt.yapis()},'kutu','sandvic-gozu'));
  if(!s.meyve)(['elma','armut'] as const).forEach((m,i)=>item(m,[63+i*19,86,13,20],[61+i*22,81,17,18],action(m,m==='elma'?'Elma seç':'Armut seç',()=>{s.meyve=m;efekt.secim()},'kutu','meyve-gozu')));
  if(done)item('bento-kapali',[72,68,33,37],[50,80,57,25],action('kapak','Kutuyu kapat',()=>{efekt.yapis();enter('matara')},'kutu'),'ipucu');
 }
 if(s.sahne==='matara'){
  const pos:Pos=[48,63,77,72], dik:Pos=[50,62,100,59];
  if(s.su<1) suAlani(true,pos,dik);
  else {
    const kapat = action('matara-kapat','Matara kapağını tak',()=>{efekt.yapis();enter('canta')},'sise-agzi');
    actions.set(kapat.key,kapat);
    const hazir=piece('dolu-matara','<div class="dolum-cerceve">'+dolumTezgahi(1)+
      '<span class="sise-agzi" data-id="sise-agzi"></span><span class="sise-govdesi"></span><button class="matara-kapagi" aria-label="Matara kapağını tak" data-action="matara-kapat">'+kapakResmi+'</button></div>',pos,dik,undefined,'matara-dolu');
    hazir.removeAttribute('aria-hidden');
    // Kapak küçük: şişenin kendisine dokunmak da kapağı takar.
    hazir.querySelector('.sise-govdesi')!.addEventListener('click',()=>{if(!locked){sesiAc();deliver(hazir.querySelector<HTMLElement>('.matara-kapagi')!,kapat)}});
  }
 }
 if(s.sahne==='canta'){
  const hazir=s.kutuCantada&&s.mataraCepte&&!s.ordekCantada;
  const cantayiKapat=()=>{s.cantaKapali=true;stopVoice();efekt.yapis()};
  const canta=piece('canta-acik',cantaResmi(!s.cantaKapali,s.mataraCepte),[70,65,36,64],[69,59,48,44],
    hazir&&!s.cantaKapali?action('cantayi-kapat',cevir('Kapağı indirip çantanı kapat','Fold the flap down to close your bag.'),cantayiKapat):undefined,s.cantaKapali?'kapandi':'');
  const ic=canta.querySelector<HTMLElement>('.sirt-cantasi')!;
  if(!s.kutuCantada)item('bento-kapali',[21,77,29,28],[26,82,42,22],
    action('cantaya','Beslenme kutusunu çantaya koy',()=>{s.kutuCantada=true;efekt.yapis()},'canta-acik','canta-agzi'));
  if(!s.mataraCepte)piece('matara',mataraResmi('cantaya-giren'),[43,72,13,36],[14,55,19,26],
    action('cebe','Mataranı çantanın yan cebine koy',()=>{s.mataraCepte=true;efekt.secim()},'canta-acik','cep-hedef'));
  ic.append(piece('cep-hedef','',[94,60,18,36]),piece('canta-agzi','',[50,42,70,22]));
  if(!s.cantaKapali){
    if(s.kutuCantada)ic.append(piece('cepte-kutu',img('bento-kapali'),[50,48,60,31],undefined,undefined,'sabah-kutu'));
    const yer:Pos=[21,50,15,19],dik:Pos=[36,55,20,16];
    const oyuncak='<img draggable="false" alt="" src="'+ordek+'">';
    if(s.ordekCantada){
      canta.removeAttribute('aria-hidden');
      piece('ordek-yeri','',yer,dik);
      ic.append(piece('ordek',oyuncak,[50,35,46,39],undefined,
        action('ordek-cikar',cevir('Oyuncak ördeği çantadan çıkar','Take the toy duck out of the bag.'),()=>{stopVoice();s.ordekCantada=false;efekt.secim()},'ordek-yeri'),'sabah-ordek'));
    }else{
      piece('ordek',oyuncak,yer,dik,hazir?undefined:action('ordek-koy',cevir('Oyuncak ördeği çantaya koy','Put the toy duck in the bag.'),()=>{
        s.ordekCantada=true;sabahSozu('ordek','kino_kikirdi');
      },'canta-acik','canta-agzi'),'sabah-oyuncak');
    }
  }else hareketSonu=window.setTimeout(()=>{
    s.yolda=true;sakla(s);sabahSozu('yol');render();
  },650);
 }
 if(s.sahne==='aski'){
  item(kino(),[24,59,32,71],[24,62,41,52],undefined,'karakter');
  const aski=askiDonanimi();
  aski.hedef(); 
  if(!s.asili)piece('canta',cantaResmi(false,true),[43,78,22,38],[42,80,32,28],action('as','Çantayı yıldızlı askıya as',()=>{s.asili=true;efekt.yapis()},'yildiz'));
  else {nextIcon(action('sinifa-gir','Sınıfa git',()=>enter('anasinifi')),'ileri');aski.canta(true,1);
   aski.kutu(action('beslenme','Çantadan beslenme kutunu al',()=>enter('sofra')));}
 }
 if(s.sahne==='tat'||s.sahne==='topla') kalanlariGoster();
 if(s.sahne==='kutuyu-kaldir'||s.sahne==='son') kutuyuAskiyaKaldir();
 if(s.sahne==='sofra'){
  sofraPortresi(false);
  piece('masa',okul('masa-ortu'),[50,85,106,52],[50,84,106,68],undefined,'masa');
  if(!s.peceteSerili){
    item('bento-kapali',[80,76,34,31],[73,61,46,24]);
    piece('sofra-yeri','<span class="serme-yeri">'+acikPecete+'</span>',[33,78,37,23],[48,83,70,24]);
    piece('pecete',katliPecete,[21,77,26,22],[23,62,36,16],action('pecete-ser','Peçeteyi masaya ser',()=>{
      s.peceteSerili=true;efekt.sayfa();
    },'sofra-yeri'),'ipucu');
  } else {
  piece('serili-pecete',acikPecete,[28,80,43,28],[48,83,70,24]);
  piece('tabak',tabak,[28,79,35,21],[48,82,56,20]);
  if(s.bardak<1)suAlani(false,[56,68,21,28],[23,60,34,20]);
  else piece('bardak',servisTakimi(1),[56,68,21,28],[23,60,34,20],undefined,'pasif');
  if(!s.acik)item('bento-kapali',[80,75,34,31],[73,61,46,24],action('ac','Beslenme kutunu aç',()=>{s.acik=true;efekt.secim()}),'ipucu');
  else {
   piece('acikkutu',bento(false,false),[80,75,36,32],[73,61,48,26]);
   if(!s.meyveTabakta)item(s.meyve!,[88,75,6.6,11.5],[85.5,61,10,10],action('meyve-servis','Meyveyi tabağa al',()=>{s.meyveTabakta=true;efekt.yapis()},'tabak'));
   else item(s.meyve!,[35.5,75.5,8.5,13.5],[60,80,14,11]);
   if(!s.serviste)piece('sandvic',stack(true),[74,75,18,19],[66,61.5,19,11],action('servis','Sandviçi tabağa al',()=>{s.serviste=true;efekt.yapis()},'tabak'));
   else piece('sandvic',stack(true),[24,75,15,17],[38,79,26,15],s.meyveTabakta && s.bardak===1?action('ye','Kino’ya bir lokma ver',()=>{efekt.dogru();enter('tat')},kino(),'agiz'):undefined,s.meyveTabakta&&s.bardak===1?'ipucu':'');
  }
  }
 }
}
function control(name:string,icon:string,run:()=>void){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.innerHTML=simge(icon);b.onclick=run;nav.append(b);return b}
control('Ana menü','ev',()=>{stopVoice();anaMenuyeDon()});const mute=control('Sesi kapat','ses-acik',()=>{sesiAc();sessizeAlDegistir();if(tumSesKapaliMi()){stopVoice();suyuDurdur?.()}else sabahSorusu();soundIcon()});function soundIcon(){mute.innerHTML=simge(tumSesKapaliMi()?'sessiz':'ses-acik');mute.setAttribute('aria-label',tumSesKapaliMi()?'Sesi aç':'Sesi kapat')}soundIcon();
function perform(a:Action){a.run();sakla(s);render();locked=false;stage.inert=false}
type Grab={id:number;el:HTMLElement;a:Action;x:number;y:number;ghost?:HTMLElement};
let grab:Grab|undefined;
function floating(el:HTMLElement){const r=el.getBoundingClientRect(),g=document.createElement('div');g.className='ucan';g.innerHTML=el.innerHTML;Object.assign(g.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});document.body.append(g);return g}
function endGrab(){grab?.ghost?.remove();grab?.el.classList.remove('elde');grab?.el.style.removeProperty('translate');stage.querySelector('.hedef')?.classList.remove('hedef');grab=undefined}
function deliver(el:HTMLElement,a:Action,g?:HTMLElement){if(locked)return;const target=a.to&&current(a.to);if(!target||reduced.matches){g?.remove();perform(a);return}locked=true;stage.inert=true;
 const destination = (a.landing && current(a.landing)) || target;
 const sprite=g||floating(el),from=sprite.getBoundingClientRect(),to=destination.getBoundingClientRect();const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
 el.classList.add('elde');sprite.style.transform='none';sprite.style.left=from.left+'px';sprite.style.top=from.top+'px';
 const lokma = a.key==='bir-yudum' ? 'bardak' : a.key==='meyve-isir' ? 'meyve' : undefined;
 const temas = lokma ? dudakTemasi(lokma,Math.min(from.width,from.height)) : {x:0,y:0,aci:0};
 const varis = 'translate('+(dx+temas.x)+'px,'+(dy+temas.y)+'px) rotate('+temas.aci+'deg) scale('+(a.pati?1:.78)+')';
 if(a.pati&&s.pabuclar?.sol&&s.pabuclar.sag){
   const diger=stage.querySelector<HTMLElement>('.burun-buruna:not(.elde)');
   if(diger){
     const sola=diger.dataset.id==='pabuc-sol';
     diger.animate([{translate:'0 0'},{translate:(sola?'-54%':'54%')+' 60%'},{translate:(sola?'-108%':'108%')+' 0'}],
       {duration:270,easing:'ease-in-out',fill:'forwards'});
   }
 }
 sprite.animate([{transform:'translate(0,0) scale(1)'},{transform:varis}],{duration:270,easing:'cubic-bezier(.23,.75,.3,1)',fill:'forwards'}).finished.then(()=>{sprite.remove();perform(a)});
}
let girisEngellendi=false;
function sabahSorusu(){
 if((s.sahne==='basla'||s.sahne==='oda')&&!s.renk&&!locked&&!voice&&!okuma&&!document.hidden&&!tumSesKapaliMi()){
   girisEngellendi=false;
   speak('basla');
 }
}
stage.addEventListener('click',e=>{
 if(!(e.target as Element).closest('button,dialog'))sabahSorusu();
});
stage.addEventListener('pointerdown',e=>{const el=(e.target as Element).closest<HTMLElement>('button[data-action]');if(!el||locked||grab||e.button!==0)return;const a=actions.get(el.dataset.action!)!;sesiAc();if(a.key==='basla'&&girisEngellendi)sabahSorusu();el.setPointerCapture(e.pointerId);grab={id:e.pointerId,el,a,x:e.clientX,y:e.clientY}});
stage.addEventListener('pointermove',e=>{const q=grab;if(!q||q.id!==e.pointerId)return;let dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(q.a.key==='cantayi-kapat'){q.el.style.translate='0 '+Math.min(5,Math.max(0,dy/8))+'px';return}
 if(!q.a.to)return;
 if(!q.ghost&&Math.hypot(dx,dy)>8){q.ghost=floating(q.el);q.el.classList.add('elde');current(q.a.to)?.classList.add('hedef')}if(q.ghost)q.ghost.style.transform='translate('+dx+'px,'+dy+'px)'});
stage.addEventListener('pointerup',e=>{const q=grab;if(!q||q.id!==e.pointerId)return;const g=q.ghost,el=q.el;let a=q.a;if(g&&a.to){const r=current(a.to)!.getBoundingClientRect(),slop=Math.min(25,r.width*.18);if(e.clientX<r.left-slop||e.clientX>r.right+slop||e.clientY<r.top-slop||e.clientY>r.bottom+slop){endGrab();return}
   if(a.pati){
     const sec=a.pati(e.clientX<r.left+r.width/2?'sol':'sag');
     if(!sec){endGrab();return}
     a=sec;
   }
 }
 const asagiKapatti = a.key==='cantayi-kapat' && e.clientY-q.y>18 && Math.abs(e.clientX-q.x)<el.clientWidth*.6;
 if(!g&&!asagiKapatti&&Math.hypot(e.clientX-q.x,e.clientY-q.y)>18){endGrab();return}
 q.ghost=undefined;endGrab();deliver(el,a,g)});
stage.addEventListener('pointercancel',endGrab);stage.addEventListener('lostpointercapture',e=>{if(grab?.id===e.pointerId)endGrab()});
stage.addEventListener('click',e=>{if(e.detail!==0||locked)return;const el=(e.target as Element).closest<HTMLElement>('button[data-action]');if(!el)return;sesiAc();deliver(el,actions.get(el.dataset.action!)!)});
short.addEventListener('change',()=>{endGrab();if(!locked)render()});
let belgeGizli=document.hidden,kabukGizli=false,oyunBekliyor=false;
function gorunurluk(){
  const gizli=belgeGizli||kabukGizli;if(gizli===oyunBekliyor)return;oyunBekliyor=gizli;
  if(gizli){endGrab();stopVoice();suyuDurdur?.();bandoyuSustur();window.dispatchEvent(new Event('hazirlik-mola'))}
  else if(!locked)render();
}
document.addEventListener('visibilitychange',()=>{belgeGizli=document.hidden;gorunurluk()});
arkaPlanDinle(arkada=>{kabukGizli=arkada;gorunurluk()});
window.addEventListener('pagehide',()=>{suyuDurdur?.();stopVoice()});
function yerelGiris(){
  if(document.querySelector('.kres-yerel-menu'))return;
  stopVoice();const menu=document.createElement('dialog');menu.className='kres-yerel-menu';
  menu.setAttribute('aria-label','Oyuna ara verildi');let ayriliyor=false;
  window.dispatchEvent(new Event('hazirlik-mola'));
  for(const [ad,ikon,yer] of [['Kaldığın yere dön','ileri',''],['Ana sınıfına gir','ev','kres'],['Sabah hazırlığına git','yenile','sabah']]){
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',ad);b.innerHTML=yer==='kres'?img('sinif'):yer==='sabah'?img('oda'):simge(ikon);
    b.onclick=()=>{ayriliyor=!!yer;menu.close();if(!yer)return;const hedef=new URL(location.href);hedef.search=yer==='kres'?'?ders=kres':'';location.assign(hedef.href)};
    menu.append(b);
  }
  menu.addEventListener('close',()=>{menu.remove();if(!ayriliyor)window.dispatchEvent(new Event('hazirlik-moladan-don'))},{once:true});document.body.append(menu);menu.showModal();
}
window.addEventListener('anaokulu-yerel-menu',yerelGiris);
geriDinle(()=>{
  const diyalog=[...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1);
  if(diyalog){
    const geri=new Event('cancel',{cancelable:true});
    if(diyalog.dispatchEvent(geri)&&diyalog.open)diyalog.close();
    return true;
  }
  stopVoice();anaMenuyeDon();return true;
});
canliDugmeleriBagla();
sirayaParlat(stage,'.piece[data-action]:not(.round,.sabah-hirka,.sabah-oyuncak)');
render();
sabahSorusu();
// Harf dersine doğrudan girilince Ceren Öğretmen defteri açtırır; boş yere dokununca yineler.
const defteriAcalim=()=>{if(s.sahne==='ders-zili'&&s.ders.tur===yaziBaslangici&&!TEST_MODU&&!voice&&!okuma)speak('zil_defter')};
window.setTimeout(defteriAcalim,600);
stage.addEventListener('click',e=>{if(!(e.target as Element).closest('button,dialog'))defteriAcalim()});
