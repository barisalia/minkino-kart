import { cevir } from '../../../src/dil/tercih';
import { ANA_RENKLER, RENK_ADI, type AnaRenk, type KarisimRengi } from '../deney-mantik';
import { cizim, parca, yer } from './cizimler';
import { type Kutu, type Nokta } from './kurallar';
import { AZ_HAREKET, bekle, kaydir, poz, type Sahne } from './sahne';
import { efekt, soyle } from './ses';
import { HAPSU } from './hareketler';

export const K = (x: number, y: number, w: number, h: number): Kutu => ({x,y,w,h});
export const RK_BARDAK = K(650,566,380,329), RK_SU = K(662,684,356,201), RK_AGIZ = K(620,407,440,490);
export const RK_SISE: Record<AnaRenk,Kutu> = {sari:K(113,685,124,210),mavi:K(269,685,124,210),kirmizi:K(425,685,124,210)};
export const RK_DAMLALIK = K(1060,682,112,213), RK_CUBUK = K(1185,668,100,227);
import { RENK_KODU, type Renk, type Pigment } from '../cicek';
export { RENK_KODU, type Pigment };
export const ad = (r:Pigment) => cevir(r==='kahve'?'kahverengi':RENK_ADI[r],
  {sari:'yellow',mavi:'blue',kirmizi:'red',yesil:'green',turuncu:'orange',mor:'purple',kahve:'brown'}[r]);

export function sisediz(kok:HTMLElement) {
  return Object.fromEntries(ANA_RENKLER.map(r=>{
    const e = yer(parca('rk-sise-'+r,'cm-rk-sise',ad(r)+cevir(' boya',' paint'),true),RK_SISE[r]) as HTMLButtonElement;
    e.dataset.renk=r;
    kok.append(e);
    return [r,e];
  })) as Record<AnaRenk,HTMLButtonElement>;
}

export function damla(r:Pigment) {
  const e=parca('rk-damla','cm-rk-damla');
  e.dataset.renk=r;
  e.style.setProperty('--boya',RENK_KODU[r]);
  e.style.setProperty('--maske','url("'+cizim('rk-damla')+'")');
  return e;
}

/** Kabın üzerindeki cam ve içindeki sıvı aynı yerel koordinatlarda hareket eder. */
export function bardakKur(kok:HTMLElement, k:Kutu, hedef?:KarisimRengi) {
  const kap=yer(document.createElement('button'),k);
  kap.type='button';
  kap.className='cm-parca rk-kap '+(hedef?'cm-rk2-kap':'rk-buyuk');
  kap.disabled=true;
  kap.setAttribute('aria-label',hedef ? ad(hedef)+cevir(' bardağı',' glass') : cevir('Büyük bardak','Large glass'));
  const cam=parca('rk-bardak','cm-rk-bardak');
  const su=document.createElement('div');
  su.className='cm-parca cm-rk-su';
  su.style.setProperty('--maske','url("'+cizim('rk-su')+'")');
  const yuzey=document.createElement('i');
  yuzey.className='rk-yuzey';
  su.append(yuzey);
  kap.append(su,cam);
  if(hedef){
    kap.dataset.hedef=hedef;
    kap.style.setProperty('--hedef',RENK_KODU[hedef]);
    const ornek=parca('rk-secim-'+hedef,'cm-rk2-hedef');
    kap.append(ornek);
  }
  kok.append(kap);
  let renkler:Pigment[]=[];
  function boya(r:Renk) {
    renkler=r==='su'?[]:[r];
    su.querySelectorAll('.rk-iz').forEach(e=>e.remove());
    if(r==='su')delete su.dataset.renk;
    else su.dataset.renk=r;
    su.style.setProperty('--boya',RENK_KODU[r]);
    su.style.setProperty('--oran','0');
    su.style.setProperty('--seviye','1');
  }
  boya('su');
  function ekle(r:Pigment, doluyor=false) {
    if(!renkler.length)boya(r);
    else {
      const iz=document.createElement('i');
      iz.className='rk-iz';
      iz.style.setProperty('--renk',RENK_KODU[r]);
      iz.dataset.renk=r;
      su.append(iz);
      renkler.push(r);
    }
    if(doluyor)su.style.setProperty('--seviye',String(renkler.length/3));
    if (!AZ_HAREKET) yuzey.animate([{scale:'1 .5'},{scale:'1 1.65'},{scale:'1 .85'},{scale:'1 1'}],{duration:470});
  }
  function karis(r:Pigment,oran:number) {
    su.style.setProperty('--sonuc',RENK_KODU[r]);
    su.style.setProperty('--oran',String(oran));
    if(oran>=1)boya(r);
  }
  /** Kartta ve elle çevirmede hep aynı boya geçişi. */
  async function calkala(r:Pigment) {
    efekt('girdap');
    const hizli=AZ_HAREKET||document.documentElement.dataset.hizli;
    if(!hizli)kap.animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'10deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:740});
    const bas=performance.now();
    while(!hizli && kap.isConnected && performance.now()-bas<735){
      karis(r,Math.min(.99,(performance.now()-bas)/740));
      await new Promise<void>(coz=>requestAnimationFrame(()=>coz()));
    }
    karis(r,1);
  }
  async function yika() {
    efekt('dok');
    su.style.setProperty('--seviye','0');
    await bekle(370);
    boya('su');
    await bekle(290);
  }
  return {kap,su,cam,k,boya,ekle,karis,calkala,yika};
}

export type Kap = ReturnType<typeof bardakKur>;
export async function akit(s:Sahne,renk:Pigment,bas:Nokta,son:Nokta,ms:number) {
  const d=damla(renk);
  yer(d,K(bas.x-19,bas.y-25,38,50));
  s.kok.append(d);
  await kaydir(d,bas,son,ms,0,'cubic-bezier(.52,.05,.8,.46)');
  d.remove();
  if(s.canli())efekt('sip');
}

/** Benek karakterin çerçevesinde, her çizimin burun ekseninde. */
export async function hapsir(s:Sahne,r:Pigment) {
  if(s.kino.querySelector('.cm-benek'))return;
  const e=document.createElement('i');
  e.className='cm-benek';
  e.style.background=RENK_KODU[r];
  s.kino.append(e);
  for(const [i,{x,y,ms,poz:kare}] of HAPSU.entries()){
    if(!s.canli() || i&&!s.kino.dataset.poz?.startsWith('hapsu'))break;
    e.style.left=x/520*100+'%'; e.style.top=y/440*100+'%';
    poz(s.kino,'kino-gozluk',kare);
    if(i===2)void soyle('cm-rk-hapsu');
    await bekle(ms);
  }
  e.remove();
  if(s.canli() && s.kino.dataset.poz?.startsWith('hapsu'))poz(s.kino,'kino-gozluk','bekle');
}

export function tarif(kok:HTMLElement,renkler:readonly Pigment[],hedef?:KarisimRengi) {
  const kutu=document.createElement('div');
  kutu.className=renkler.length?'rk-tarif':'rk-tarif rk-tek';
  for(const r of renkler){
    const d=damla(r);
    d.classList.add('rk-ornek');
    kutu.append(d);
  }
  if(hedef)kutu.append(parca('rk-secim-'+hedef,'rk-hedef'));
  kutu.setAttribute('aria-hidden','true');
  kok.append(kutu);
  return kutu;
}
