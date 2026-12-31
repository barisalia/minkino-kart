// @ts-check
import { canliDugmeleriBagla } from '../../../src/ui/canli-dugme'
import { $, ileri, sesKur, soyle } from './ses.js'
import { bolumler } from '../asansor/ilerleme.mjs'
import { gorev, hamle } from './gorev.mjs'
import { piknik } from './piknik.js'
import { yon, ad, rota, konumGecerli, basla, bitti, ilerle, cozumler, duzelt } from './yol.mjs'
import sari from '../../../assets/matematik/kare-sari.webp?url'
import yildiz from '../../../assets/matematik/yeni-sekiller/yildiz.webp?url'

const sahne=$('sahne'), zemin=$('zemin'), git=/** @type {HTMLButtonElement} */ ($('git'))
/** @type {Record<string,string>} */
const kaynak=import.meta.glob('./resim/*.webp',{eager:true,query:'?url',import:'default'})
const url=isim=>kaynak['./resim/'+isim+'.webp']
const bekle=ms=>new Promise(r=>setTimeout(r,ms))
const plan=rota(ileri)
const bolum=bolumler('robot',ileri,kur,12)
let ek, kapat
const oklar=new Map(), yuvalar=[]
let tur, odalar, poz, yollar, hedef, tarif, hata, secim, deneme, kilit, oyuncular

function resim(yer,ad,sinif){
  const i=new Image()
  i.alt=''
  i.src=url(ad)??ad
  i.className=sinif
  yer.append(i)
  return i
}
function tus(yer,ad){
  const t=document.createElement('button')
  t.disabled=true
  t.setAttribute('aria-label',ad)
  yer.append(t)
  return t
}
function tuslar(){
  sahne.classList.toggle('minik',!ileri)
  $('serit').hidden=git.hidden=!ileri
  for(const kod of Object.keys(yon)){
    const t=tus($('oklar'),ad[kod])
    t.className='ok'
    t.dataset.yon=kod
    resim(t,'kart','taban')
    const kat=document.createElement('span')
    t.append(kat)
    resim(kat,'kart','kapak')
    resim(kat,'ok','yon')
    t.onclick=()=>dokun(kod)
    oklar.set(kod,t)
  }
  $('oklar').append(git)
  for(let i=0;i<6;i++){
    const t=tus($('yuvalar'),String(i+1))
    resim(t,sari,'isikkare')
    resim(t,'ok','yon').hidden=true
    t.onclick=()=>{
      secim=secim===i?hata:i
      serit()
      etkin()
    }
    yuvalar.push(t)
  }
  for(const t of [git,...oklar.values()]){
    t.onpointerdown=()=>{
      t.classList.add('bas')
      setTimeout(()=>t.classList.remove('bas'),175)
    }
  }
  git.onclick=yurut
  canliDugmeleriBagla()
}
function serit(simdi=-1){
  yuvalar.forEach((t,i)=>{
    const ok=tarif[i]
    t.dataset.yon=ok||''
    t.querySelector('.yon').hidden=!ok
    t.classList.toggle('simdi',simdi===i)
    t.classList.toggle('secili',!kilit && i===secim && i!==hata)
    t.classList.toggle('salla',i===hata)
    t.setAttribute('aria-label',(i+1)+'. adım '+(ad[ok]||'boş'))
    t.disabled=kilit||!ok
  })
}
function etkin(durum='sec'){
  kilit=durum!=='sec'
  sahne.dataset.phase=durum
  if(ek)return
  git.disabled=kilit||!ileri||tarif.length<4||hata>=0
  git.classList.toggle('ipucu',!git.disabled&&tarif.length>=hedef)
  for(const t of oklar.values()){
    t.disabled=kilit||(ileri && tarif.length===6 && secim<0)
    t.classList.remove('ipucu')
  }
  if(!kilit)bolum.sakla(ileri?{tarif,hata,secim,deneme}:{poz,deneme})
  if(!kilit && deneme>=2){
    const ipucu=ileri?duzelt(yollar,tarif).yol[secim<0?tarif.length:secim]:cozumler(odalar,6,poz)[0]?.[0]
    oklar.get(ipucu)?.classList.add('ipucu')
  }
  serit()
}
function koy(el,p,en,taban=.94){
  const [x,y]=p
  el.style.left=(x+.5)*100/en+'%'
  el.style.top=(y+taban)*100/3+'%'
}
function halilar(){
  zemin.replaceChildren()
  const cift=(ileri||!!ek)&&tur===2
  sahne.classList.toggle('cift',cift)
  let alan
  oyuncular=odalar.map(({en,son,esya},i)=>{
    if(i===0||cift){
      alan=document.createElement('div')
      alan.className='alan'+(en===3?' uc':'')
      alan.style.setProperty('--sutun',en)
      zemin.append(alan)
      resim(alan,en===3?'kucuk':'hali','hali')
    }
    const iz=resim(alan,sari,'iz')
    const nesneler={}
    for(const [k,ad] of Object.entries(esya)){
      const obje=resim(alan,ad,'esya '+ad)
      koy(obje,k.split(',').map(Number),en,.9)
      nesneler[k]=obje
    }
    const nesne=resim(alan,['sepet','bekle',yildiz][tur],'hedef'+(tur===1?' bekle':''))
    koy(nesne,son,en,.92)
    const normal=i?'mila':tur===1?'t0-2':'kino'
    const kisi=resim(alan,normal,'oyuncu')
    kisi.alt=i?'Mila':'Kino'
    const canta=resim(alan,'sepet','elde')
    canta.hidden=true
    const duvar=resim(alan,'duvaruc','esik')
    duvar.hidden=true
    return {iz,nesneler,nesne,kisi,canta,duvar,normal,en,adim:i?'m':tur===1?'t':'y'}
  })
}
function kare(o,ad,p,oran=1){
  const {kisi,en}=o
  kisi.src=url(ad)
  kisi.style.setProperty('--oran',oran)
  kisi.dataset.poz=ad
  koy(kisi,p,en)
}
function izle(o,p){
  koy(o.iz,p,o.en,.98)
  o.iz.dataset.kare=p.join()
}
function durus(){
  oyuncular.forEach((o,i)=>{
    kare(o,o.normal,poz[i])
    izle(o,poz[i])
    o.canta.hidden=true
    o.duvar.hidden=true
    o.kisi.style.removeProperty('scale')
    for(const n of Object.values(o.nesneler))n.hidden=false
  })
}
function kur(index,kayit){
  kapat?.()
  kapat=null
  ek=index>=6?gorev(index+1,ileri):null
  const n=ek?ek.tur:index%3
  sahne.classList.toggle('minik',!ileri&&!ek?.serit&&!ek?.ayna)
  $('serit').hidden=git.hidden=ek?!ek.serit:!ileri
  tur=n
  const fon=/** @type {HTMLImageElement} */ ($('fon'))
  fon.src=url(n===2?'oda-acik':'oda-pencere')
  sahne.dataset.durak=String(n+1)
  $('son').hidden=true
  odalar=ek?ek.odalar:plan[index]
  poz=basla(odalar)
  if(ek){
    halilar()
    kapat=piknik(ek,kayit,{sahne,git,oklar,yuvalar,oyuncular,koy,resim,sari,bolum,
      yer:()=>poz,yerles:p=>{poz=p;durus()},adimAt,varis,etkin})
    return
  }
  yollar=cozumler(odalar,6)
  hedef=yollar[0].length
  tarif=[]
  hata=secim=-1
  deneme=Number.isInteger(kayit?.deneme)&&kayit.deneme>0?kayit.deneme:0
  if(ileri&&Array.isArray(kayit?.tarif)&&kayit.tarif.length<=6&&kayit.tarif.every(k=>Object.hasOwn(yon,k))){
    tarif=kayit.tarif
    const gecerli=i=>Number.isInteger(i)&&i>=0&&i<tarif.length
    hata=gecerli(kayit.hata)?kayit.hata:-1
    secim=gecerli(kayit.secim)?kayit.secim:hata
  }else if(!ileri&&konumGecerli(odalar,kayit?.poz))poz=kayit.poz
  halilar()
  durus()
  etkin()
  if(hata>=0){soyle('b05');return}
  if(n===0){soyle('a01');soyle(ileri?'a03':'a02')}
  if(n===1)soyle('a04')
  if(n===2){soyle('a05');soyle('a06')}
}
// Süreyi her karede baştan saymak yerine tüm hareketi tek saatle oynat.
// Uzun bir arka plan beklemesinden sonra çizimler atlanmaz.
async function canlandir(n,ciz){
  let saat=performance.now()
  for(let i=0;i<n;i++){
    ciz(i)
    saat=Math.max(saat,performance.now()-12)+1000/12
    await bekle(saat-performance.now())
  }
}
const sekiz=(ad,i)=>ad+Math.floor(i/4)+'-'+i%4
async function adimAt(ok){
  const {konum,engel}=ek?hamle(ek,poz,ok):ilerle(odalar,poz,ok)
  const sinir=engel.includes('duvar')
  const bas=poz
  if(!sinir){
    await canlandir(8,j=>{
      oyuncular.forEach((o,i)=>{
        const p=bas[i].map((x,k)=>x+(konum[i][k]-x)*(j+1)/8)
        const oran=[.99,.972,1.01,1.02,.99,.972,1.01,1.02][j]
        kare(o,sekiz(o.adim,j),p,oran)
        if(j===4)izle(o,konum[i])
      })
    })
  }
  poz=konum
  durus()
  if(engel.some(Boolean)){
    await saka(engel,ok)
    return true
  }
  return false
}
async function saka(engel,ok){
  const n=engel.includes('duvar')?engel.indexOf('duvar'):engel.findIndex(Boolean)
  const neden=engel[n]
  const o=oyuncular[0], p=poz[0], obje=o.nesneler[p.join()]
  const ad={minder:'dus',kutu:'bas',legen:'ordek',duvar:'duvar'}[neden]
  sahne.dataset.engel=neden
  etkin('saka')
  // İkinci halıda engel yalnız Mila'nın önündeyse Kino'nun boş karesine tepki koyma.
  if(n===1){
    const mila=oyuncular[1], nesne=mila.nesneler[poz[1].join()]
    nesne?.animate([{translate:'-50% -100%'},{translate:'-50% -125%'},{translate:'-50% -100%'}],450)
    await Promise.all([soyle('c05'),canlandir(4,j=>kare(mila,'msas-'+j,poz[1]))])
    durus()
    delete sahne.dataset.engel
    return
  }
  if(tur===1&&o.adim==='t'){
    o.canta.hidden=false
    koy(o.canta,[p[0]+(p[0]?-.49:.49),p[1]],o.en,.99)
  }
  if(neden==='duvar'){
    const sol=ok==='sol'||(ok!=='sag'&&p[0]===0)
    if(sol)o.kisi.style.scale='-1 1'
    o.duvar.hidden=false
    o.duvar.style.scale=sol?'-1 1':'1'
    koy(o.duvar,[p[0]+(sol?-.39:.39),p[1]],o.en)
  }
  if(neden==='legen')obje.style.zIndex='4'
  if(neden==='kutu')obje.style.zIndex='4'
  const ses=soyle(n||tur===2? 'c05':{minder:'b01',legen:'b02',kutu:'b03',duvar:'b04'}[neden])
  await canlandir(8,j=>{
    if(ad==='dus'&&j===4)obje.hidden=true
    const isim=['dus','bas'].includes(ad)?sekiz(ad,j):ad+'-'+j%4
    const oran={dus:[1,.93,.81,.95,.88,.67,.59,.61],ordek:[1,.90,1,.97]}[ad]
    kare(o,isim,p,oran?.[j%oran.length]??1)
    if(tur===2)kare(oyuncular[1],'msas-'+Math.floor(j/2),poz[1])
    if(neden==='legen'&&j<3)koy(o.kisi,p,o.en,.66)
    if(neden==='legen'&&j===3)obje.style.removeProperty('z-index')
    if(ad==='bas'&&j>=4)koy(o.kisi,[p[0]-(j-3)*.045,p[1]],o.en)
  })
  if(neden==='minder')soyle('c04')
  await Promise.all([ses,bekle(450)])
  if(ad==='dus'||ad==='bas'){
    await canlandir(4,j=>{
      if(obje)obje.hidden=false
      kare(o,sekiz(ad,3-j),p,ad==='dus'?[.95,.81,.93,1][j]:1)
    })
  }
  if(obje)obje.style.removeProperty('z-index')
  durus()
  delete sahne.dataset.engel
}
// Duruş resimlerinde anten merkezleri (124,18) / 265×395 ve (109.5,18) / 221×395.
function yildiziAl(o,i){
  const y=o.nesne
  const a=y.getBoundingClientRect()
  koy(y,poz[i],o.en)
  y.style.setProperty('--kayma',i?'calc(-.004 * var(--en))':'calc(-.033 * var(--en))')
  y.classList.add('anten')
  const b=y.getBoundingClientRect()
  const x=a.x-b.x+(a.width-b.width)/2, dy=a.y-b.y+(a.height-b.height)/2
  const dis=(i?1:-1)*o.kisi.getBoundingClientRect().width*.75
  return y.animate([
    {transform:'translate('+x+'px,'+dy+'px)'},
    {transform:'translate('+dis+'px,'+dy*.57+'px) rotate(20deg)',offset:.42},
    {transform:'translate('+dis*.64+'px,'+dy*.13+'px) rotate(-15deg)',offset:.75},
    {transform:'none'}
  ],{duration:480,easing:'ease-in-out'}).finished
}
async function varis(){
  etkin('varis')
  if(tur===0){
    oyuncular[0].nesne.hidden=true
    kare(oyuncular[0],'t0-2',poz[0])
    await bekle(750)
  }else if(tur===1){
    const o=oyuncular[0]
    kare(o,'kino',[poz[0][0]+.83,poz[0][1]])
    o.canta.hidden=false
    koy(o.canta,[.32,poz[0][1]],o.en,1)
    await Promise.all([soyle('c01'),bekle(800)])
  }else{
    await Promise.all(oyuncular.map(yildiziAl))
    await soyle('c02')
    await soyle('c03')
  }
  etkin('ended')
  bolum.bitir()
}
async function dokun(ok){
  if(kilit)return
  if(ileri){
    if(secim>=0){
      tarif[secim]=ok
      if(secim===hata)hata=-1
      secim=hata
    }else if(tarif.length<6)tarif.push(ok)
    etkin()
    return
  }
  etkin('adim')
  const yanlis=await adimAt(ok)
  if(bitti(odalar,poz))return varis()
  if(yanlis){deneme++;soyle('b06')}
  else deneme=0
  etkin()
}
async function yurut(){
  if(kilit||git.disabled)return
  etkin('yuru')
  poz=basla(odalar)
  durus()
  await bekle(210)
  for(let i=0;i<tarif.length;i++){
    serit(i)
    const carpti=await adimAt(tarif[i])
    if(carpti){
      deneme++
      hata=secim=i
      etkin()
      soyle('b05')
      return
    }
    if(bitti(odalar,poz))return varis()
  }
  const fark=duzelt(yollar,tarif)
  if(fark.sira===tarif.length && tarif.length<6){
    secim=-1
    soyle('b07')
  }else{
    deneme++
    hata=secim=fark.sira
    soyle('b05')
  }
  etkin()
}
tuslar()
sesKur(()=>kilit||ek?null:hata>=0?'b05':!ileri?'a02':tarif.length>=hedef?'b08':'a03')
Promise.all([...Object.values(kaynak),sari,yildiz].map(src=>{
  const i=new Image()
  i.src=src
  return i.decode().catch(()=>{})
})).then(()=>bolum.basla())
