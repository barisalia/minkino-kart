import {uykuYerleri} from './uyku-yerleri.js';
import gozYerleri from '../assets/pati-yeni/uyku/akici/yer.json';
import {ozgunBoya,renkUyar} from './kopekler.js';

const pozlar = import.meta.glob('../assets/pati-yeni/uyku/*.webp',{eager:true,query:'?url',import:'default'});
const araPozlar = import.meta.glob('../assets/pati-yeni/uyku/akici/*.webp',{eager:true,query:'?url',import:'default'});

const renkler = import.meta.glob('../assets/pati-yeni/uyku/renk/*.webp',{eager:true,query:'?url',import:'default'});
const cizim = ad => pozlar['../assets/pati-yeni/uyku/'+ad+'.webp'];
const renk = ad => renkler['../assets/pati-yeni/uyku/renk/'+ad+'.webp'];

/** Oturan köpeğin kulağına ve kuyruğuna uyan yatan çizim. Fındık, Bulut ve Tarçın'ın başı ile gövdesi aynıdır,
 * yalnız kulakları ve kuyrukları ayrılır; birbirlerinin çizimini kullanırlar. */
const kaliplar = {'sarkik-uzun':'findik','dik-kivrik':'bulut','dik-uzun':'tarcin','sarkik-kivrik':'findik-sarkik-kivrik'};
const siralar = {findik:0,bulut:1,tarcin:2,zeytin:3,pamuk:4,golge:5};
export function yatanKalip({tip,kulakTip,kuyruk}) {
  const bicim = kulakTip+'-'+kuyruk;
  if (tip in {findik:1,bulut:1,tarcin:1}) return kaliplar[bicim];
  // Zeytin yatarken kuyruğunu önüne kıvırır; kuyruğun iki biçimi de böyle durur.
  if (tip === 'zeytin') return kulakTip === 'sarkik' ? tip : 'zeytin-dik';
  return bicim === (tip === 'pamuk' ? 'sarkik-kivrik' : 'dik-uzun') ? tip : tip+'-'+bicim;
}
// Sarkık kulak kadraja sığsın diye küçük çizilenler: öbür köpeklerle aynı boya büyür, sağ altı yerinde kalır.
const buyut = {'findik-sarkik-kivrik':1/.932,'golge-sarkik-uzun':1/.924,'golge-sarkik-kivrik':1/.924};
function tekCizim(model,yer,kareler) {
  const [ilk,...nefes] = kareler;
  const url=araPozlar['../assets/pati-yeni/uyku/akici/goz-'+yer+'.webp'];
  const goz=nefes.length===5&&url?`<span class="uyku-goz" style="top:${gozYerleri[yer]/6.4}%;background-image:url(${url})"></span>`:'';
  return `<div class="cizili-uyku tek${nefes.length ? ' nefesli' : ''}${nefes.length === 2 ? ' uc-kare' : ''} uyku-${model.tur}" data-yer="${yer}" role="img" aria-label="${model.ad} uyuyor">${ilk}${nefes.join('')}${goz}</div>`;
}
const kareler = (tur,temel) => [0,1,2,3,4,5].map(i => cizim(tur+'-'+(temel ? temel+'-'+i : i))).filter(Boolean)
  .map((url,i) => `<img src="${url}" alt="" class="uyku-karesi${i ? ' nefes' : ''}">`);
const anaYerler={findik:[0,5,13,17],tekir:[0,5,10,17]};
const araAdres=(ad,i)=>araPozlar['../assets/pati-yeni/uyku/akici/'+ad+'-'+i+'.webp'];
function dortPoz(model,kok,yer) {
  // Okşama da aynı yatışı kullanır. Seçili dostun bakım odasında, poz işaretleri
  // değişirken bir kez oynar. Son poz yine dördüncü ana resimdir.
  const mayisma=Array.from({length:17},(_,i)=>{
    const n=anaYerler[kok].indexOf(i);
    const url=n<0?araAdres(kok,i):cizim(kok+'-'+n);
    return `<span class="mayisma" style="--sira:${i};--poz:url(${url})"></span>`;
  }).join('');
  return `<div class="cizili-uyku ${kok}" data-yer="${yer}" role="img" aria-label="${model.ad} uyuyor">${[0,1,2,3].map(i =>
    `<img src="${cizim(kok+'-'+i)}" alt="" class="uyku-karesi">`).join('')}${mayisma}</div>`;
}
function yatanKopek(model,kopek) {
  const kalip = yatanKalip(kopek), sira = siralar[kalip], yer = 'kopek-'+(sira ?? kalip);
  // Çizimin kendi köpeği: renk katı gerekmez.
  if (kopek.tip === kalip && ozgunBoya(kopek)) return sira ? tekCizim(model,yer,kareler('kopek',sira)) : dortPoz(model,'findik',yer);
  // Siyah çizgi üstte, düz renk katı altında: scripts/pati-kopek-uyku-renkleri.py
  const kat = renk(kalip+'-'+kopek.desen+'-'+kopek.tuy.slice(1).toLowerCase());
  if (!kat || !renkUyar(kopek)) return '';
  const cizgiler = [0,1,2,3,4,5].map(i => renk('cizgi-'+kalip+'-'+i)).filter(Boolean), n = cizgiler.length;
  const boy = buyut[kalip] ? `;scale:${buyut[kalip].toFixed(4)};transform-origin:98.3% 99.3%` : '';
  // Üç çizgili biçimlerin renk katında iki kare var: ortanca çizgi birincinin rengini kullanır.
  const kat2 = n === 3, en = kat2 ? 2 : n, sag = i => kat2 ? (i > 1 ? 100 : 0) : n > 1 ? i/(n-1)*100 : 0;
  return tekCizim(model,yer,cizgiler.map((url,i) =>
    `<img src="${url}" alt="" class="uyku-karesi renkli${i ? ' nefes' : ''}" style="background:url(${kat}) ${sag(i)}% 0/${en*100}% 100% no-repeat${boy}">`));
}
export function uykuCizimi(model,kopek) {
  if (model.tur === 'kopek') return yatanKopek(model,kopek);
  const yer = model.tur+'-'+model.temel;
  if (model.tur === 'kedi' && model.temel === 0) return dortPoz(model,'tekir',yer);
  const hepsi = kareler(model.tur,model.temel);
  return hepsi.length ? tekCizim(model,yer,hepsi) : '';
}
/** Çizimin adresleri: dost odaya girerken insin, yatınca bir an renksiz görünmesin. */
export const uykuAdresleri = html => [...new Set([...html.matchAll(/src="([^"]+)"|(?:background|background-image):\s*url\(([^)]+)\)/g)].map(m => m[1]||m[2]))];

// Uyuyan dostun üstü: ilk dokunuşta battaniye, ikincide uyku başlığı. Sabaha kadar bahçede de üstünde kalır.
const ortulenler=new Map();
export const ortuSayisi=id=>ortulenler.get(id)||0;
export const sabahOldu=()=>ortulenler.clear();
function ortuKoy(kutu,model,parca){
  const yer=uykuYerleri[kutu.dataset.yer],renk=model.index%2,im=new Image();
  im.src=pozlar['../assets/pati-yeni/uyku/'+parca+'-'+(renk+1)+'.webp'];im.alt='';im.className='uyku-'+parca;
  const [sol,ust,en,boy]=yer[parca][renk];
  Object.assign(im.style,{left:sol+'%',top:ust+'%',width:en+'%',height:boy+'%'});
  if(parca==='ortu')im.style.setProperty('--kabar',yer.nefes||1);
  kutu.append(im);
  return im;
}
export function ortuleriKoy(kutu,model){
  ['ortu','sapka'].slice(0,ortuSayisi(model.id)).forEach(parca=>ortuKoy(kutu,model,parca));
}
export function ustunuOrt(kutu,model){
  const kac=ortuSayisi(model.id);
  if(kac>1)return false;
  ortulenler.set(model.id,kac+1);
  const im=ortuKoy(kutu,model,kac?'sapka':'ortu');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    im.style.animationPlayState='paused';
    im.animate(kac?[
      {transform:'translate(18%,-95%) rotate(16deg)',opacity:0},{transform:'translate(13%,-75%) rotate(13deg)',opacity:1,offset:.12},
      {transform:'translateY(4%) scale(1.05,.9)',offset:.68},{transform:'translateY(-2%) scale(.98,1.04)',offset:.85},{transform:'none'}
    ]:[
      {transform:'translate(10%,-70%) rotate(9deg) scale(1.06,.92)',opacity:0},{transform:'translate(8%,-56%) rotate(8deg) scale(1.07,.93)',opacity:1,offset:.1},
      {transform:'translateY(2%) scale(1.05,.94)',offset:.7},{transform:'scale(.985,1.025)',offset:.86},{transform:'none'}
    ],{duration:kac?520:620,easing:'ease-out'}).finished.finally(()=>{im.style.animationPlayState='';}).catch(()=>{});
  }
  return true;
}

// Dört ana çizim yerinde kalır. Yatağa geçerken seçili dostun ara pozlarını çöz.
async function kivrilma(kutu,ana) {
  const ad=kutu.classList.contains('findik')?'findik':'tekir';
  const anaSira=anaYerler[ad];
  const dizi=Array.from({length:18},(_,i)=>{
    const eski=anaSira.indexOf(i);
    if(eski!==-1)return ana[eski];
    const im=new Image();
    im.alt='';im.className='uyku-karesi';
    im.src=araAdres(ad,i);
    return im;
  });
  try{await Promise.all(dizi.map(im=>im.decode()));}catch{return;}
  if(!kutu.isConnected||kutu.querySelector('.uyku-ortu'))return;
  const hareket=matchMedia('(prefers-reduced-motion: reduce)');
  if(hareket.matches)return;
  // İlk ve son poz daha sakin. Sonuncu çizim 1680 ms'de yatakta kalır.
  const zaman=[120,110,100,90,85,110,100,90,90,90,90,90,95,95,100,105,120];
  const ek=dizi.filter(im=>!im.parentNode);
  for(const im of dizi){im.style.animation='none';im.style.opacity='0';}
  kutu.append(...ek);
  let i=0,son=performance.now()+zaman[0];
  dizi[0].style.opacity='1';
  function adim(t){
    if(!kutu.isConnected||hareket.matches||kutu.querySelector('.uyku-ortu')||i===17){
      ek.forEach(im=>im.remove());
      for(const im of ana)im.style.removeProperty('opacity');
      return;
    }
    if(t>=son){
      dizi[i].style.opacity='0';
      dizi[++i].style.opacity='1';
      if(i<17)son=Math.max(t+65,son+zaman[i]);
    }
    requestAnimationFrame(adim);
  }
  requestAnimationFrame(adim);
}

export async function uykuyaGec(sahne,eskiYatak) {
  if (!sahne || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const yatak=sahne.querySelector('.yatak');
  if(eskiYatak && yatak){
    const yeni=yatak.getBoundingClientRect();
    const x=eskiYatak.left+eskiYatak.width/2-yeni.left-yeni.width/2;
    const y=eskiYatak.bottom-yeni.bottom;
    const baslangic=`translate(${x}px,${y}px) scale(${eskiYatak.width/yeni.width})`;
    for(const kat of sahne.querySelectorAll('.yatak,.yatak-kenari,.buyuk')){
      kat.animate([{transform:baslangic,transformOrigin:'50% 100%'},{transform:'none',transformOrigin:'50% 100%'}],{duration:480,easing:'cubic-bezier(.2,.65,.3,1)'});
    }
  }
  const kutu=sahne.querySelector('.cizili-uyku:not(.tek)');
  const resimler = [...sahne.querySelectorAll('.uyku-karesi')];
  kutu?.classList.add('uyku-hazirlik');
  try { await Promise.all([...resimler,...uykuAdresleri(sahne.querySelector('.cizili-uyku')?.outerHTML||'').map(src=>Object.assign(new Image(),{src}))].map(img=>img.decode())); }
  catch { kutu?.classList.remove('uyku-hazirlik');return; }
  if (!sahne.isConnected) return;
  if(kutu&&resimler.length===4)await kivrilma(kutu,resimler);
  kutu?.classList.remove('uyku-hazirlik');
  if(kutu?.querySelector('.uyku-ortu'))return;
  if(sahne.isConnected)sahne.classList.add('yeni-uyku');
}
