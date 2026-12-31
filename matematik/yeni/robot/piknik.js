// İkinci piknik, ilk altı bölümle aynı robotları ve temas animasyonlarını kullanır.
import { $, ileri, soyle } from './ses.js'
import { ad, yon, basla, duzelt } from './yol.mjs'
import { yollar, ilerleme, tamam, ac } from './gorev.mjs'

export function piknik(g,kayit,ui){
  const {sahne,git,oklar,yuvalar,oyuncular,koy,resim,sari,bolum,yer,yerles,adimAt,varis,etkin}=ui
  const dinle=$('dinle')
  const eski=[git,dinle,...oklar.values(),...yuvalar].map(t=>[t,t.onclick])
  const {no,serit}=g
  sahne.dataset.piknik=String(no)
  const not=document.createElement('div')
  not.id='yolNotu'
  sahne.append(not)
  const el=resim(sahne,'/assets/ortak/dugme/el.webp','')
  el.id='el'
  el.hidden=true
  const ekOklar=[]
  if(g.tekrar&&!serit)for(const t of oklar.values()){
    ekOklar.push(resim(t.querySelector('span'),'ok','yon ikiz'))
  }
  // Durakları yalnız Kino'nun halısında göster. Mila'nın yatay ekseni ters.
  const alan=oyuncular[0].kisi.parentElement
  const izler=g.ara.map((p,i)=>{
    const iz=resim(alan,g.al?'sepet':sari,g.al?'esya':'isaret')
    koy(iz,p,g.odalar[0].en,.92)
    if(g.al||g.ara.length===1)return [iz]
    const sayi=resim(alan,'/assets/matematik/asansor2/rakam-'+(i+1)+'.webp','isaret siraNo')
    koy(sayi,p,g.odalar[0].en,.8)
    return [iz,sayi]
  })
  let ara=0,donen=0,bas=basla(g.odalar),sec=-1,deneme=0,tarif=[],zaman
  let secenek,uzunluk,kilit=true
  function durum(){
    sahne.dataset.ara=String(ara)
    izler.forEach((grup,i)=>grup.forEach(t=>{
      t.hidden=i<ara
      t.classList.toggle('sirada',i===ara)
    }))
    if(g.al){
      oyuncular[0].normal=ara?'t0-2':'kino'
      oyuncular[0].adim=ara?'t':'y'
    }
  }
  function kalan(){
    secenek=yollar(g,bas,ara,donen)
    uzunluk=secenek[0].length
    if(serit)secenek=secenek.filter(y=>y.length===uzunluk)
  }
  function yukle(){
    const p=kayit?.bas
    if(Array.isArray(p)&&p.length===bas.length&&p.every((k,i)=>
        Array.isArray(k)&&k.length===2&&k.every(Number.isInteger)&&
        k[0]>=0&&k[0]<g.odalar[i].en&&k[1]>=0&&k[1]<3&&!g.odalar[i].esya[k.join()])){
      const a=Number.isInteger(kayit.ara)&&kayit.ara>=0&&kayit.ara<=g.ara.length?kayit.ara:0
      const d=g.donus&&kayit.donen===1?1:0
      const uygun=g.donus?d===1&&p[0].join()==='0,0':
        serit?no===12&&a>0&&p[0].join()===g.ara[a-1].join():
        !g.tekrar
      if(uygun&&(!g.ayna||p[0][0]+p[1][0]===2&&p[0][1]===p[1][1])&&!tamam(g,p,a)){
        bas=p;ara=a;donen=d
      }
    }
    kalan()
    if(g.bozuk)tarif=g.bozuk.slice()
    const t=kayit?.tarif
    if(serit&&Array.isArray(t)&&t.length<=uzunluk&&t.every(k=>Object.hasOwn(yon,k))&&
        (!g.bozuk||t.length===uzunluk&&t.filter((k,i)=>k!==g.bozuk[i]).length<=1)){
      tarif=t
      if(Number.isInteger(kayit.sec)&&kayit.sec>=0&&kayit.sec<t.length)sec=kayit.sec
    }
    if(kayit?.deneme>0)deneme=1
    durum()
    yerles(bas)
  }
  function mesaj(){
    not.replaceChildren()
    if(g.gidis||no===10&&!serit){
      const gidis=g.gidis??['sag','sag']
      not.append(g.gidis?'Gidiş':'İki adım')
      gidis.forEach((k,i)=>{
        const kat=document.createElement('span')
        kat.dataset.yon=k
        not.append(kat)
        const ok=resim(kat,'ok','yon')
        ok.alt=ad[k]
        if(i>=gidis.length-donen)kat.style.opacity='.35'
      })
      not.append(g.gidis?'Geri dön':'Tek tuş')
      return
    }
    not.textContent={
      7:ileri?'Önce 1, sonra 2, sonra sepet':'Önce sarı kareye uğra',
      9:deneme||sec>=0?'Tek oku değiştir':'Dene, bozuk oku bul',
      10:ileri?'İlk iki ok iki kez çalışır':'Bir dokunuş, iki adım',
      11:'Sağ ve sol aynada ters',
      12:ileri?['Önce 1 ve 2, sonra yıldızlar','Şimdi 2, sonra yıldızlar','Şimdi yıldızlara'][ara]:
        (ara?'Sepeti Mila’ya götür':'Önce sepeti al')
    }[no]
  }
  function goster(adim=-1){
    const acik=g.tekrar?ac(g,tarif):tarif
    yuvalar.forEach((t,i)=>{
      const j=g.tekrar?.[i]??i
      const ok=acik[i]
      t.dataset.yon=ok||''
      t.querySelector('.yon').hidden=!ok
      t.classList.toggle('simdi',adim===i)
      t.classList.toggle('secili',!kilit&&sec===j)
      t.classList.toggle('kopya',!!g.tekrar&&g.tekrar.indexOf(j)!==i)
      t.classList.toggle('salla',!kilit&&!ileri&&no===9&&!!deneme&&sec===j)
      t.ariaLabel=(i+1)+'. adım '+(ad[ok]||'boş')
      t.disabled=kilit||!ok
    })
  }
  function oneri(){
    if(!serit)return oklar.get(secenek[0][0])
    const {sira,yol}=duzelt(secenek,tarif)
    if(sec>=0)return oklar.get(yol[sec])
    if(g.bozuk&&!deneme||sira===-1)return git
    if(sira<tarif.length)return yuvalar[g.tekrar?.indexOf(sira)??sira]
    return oklar.get(yol[sira])
  }
  function ipucu(){
    if(kilit)return
    const t=oneri()
    if(!t||t.disabled)return
    const r=t.getBoundingClientRect()
    el.dataset.kim=t.ariaLabel
    el.style.left=(r.left+r.width*.47)/innerWidth*100+'%'
    el.style.top=(r.top+r.height*.48)/innerHeight*100+'%'
    el.hidden=false
  }
  function sustur(){
    clearTimeout(zaman)
    el.hidden=true
  }
  function sakla(){
    bolum.sakla({bas,ara,donen,tarif,sec,deneme})
  }
  function secim(){
    kilit=false
    etkin('sec')
    mesaj()
    dinle.hidden=false
    git.disabled=!serit||tarif.length!==uzunluk
    git.classList.toggle('ipucu',!git.disabled&&sec===-1)
    for(const t of oklar.values()){
      t.disabled=serit&&tarif.length===uzunluk&&sec===-1
      t.classList.remove('ipucu')
    }
    sustur()
    goster()
    sakla()
    zaman=setTimeout(ipucu,ileri?(deneme?4100:5800):2200)
  }
  function komut(k){
    if(kilit)return
    if(!serit)return yuru([k])
    if(sec>=0){
      if(g.bozuk)tarif=g.bozuk.slice()
      tarif[sec]=k
      sec=-1
    }else if(tarif.length<uzunluk)tarif.push(k)
    secim()
  }

  async function yuru(plan){
    if(kilit)return
    kilit=true
    sustur()
    dinle.hidden=true
    git.disabled=true
    for(const t of oklar.values())t.disabled=true
    etkin('yuru')
    const yol=ac(g,plan)
    let onceki=ara,carpti=false,yanlis=false,kes=0
    for(let i=0;i<yol.length;i++){
      goster(i)
      carpti=await adimAt(yol[i])
      if(carpti)break
      if(g.donus&&yol[i]!==g.donus[donen+i]){
        yanlis=true
        break
      }
      const yeni=ilerleme(g,yer(),ara)
      if(yeni!==ara){
        ara=yeni
        durum()
        if(no===12&&serit){
          // Tamamlanan duraktan devam ederken sadece kalan komutlar düzenlenir.
          bas=yer()
          onceki=ara
          kes=i+1
          bolum.sakla({bas,ara,donen,tarif:plan.slice(kes),sec:-1,deneme})
        }
      }
      if(tamam(g,yer(),ara)&&(!g.tekrar||i===yol.length-1))return varis()
    }
    if(!serit&&!carpti&&!yanlis&&!g.tekrar){
      bas=yer()
      if(g.donus)donen++
      deneme=0
      if(g.al&&ara>onceki)soyle('a04')
    }else{
      deneme++
      ara=onceki
      if(!carpti){
        soyle('b06')
        await new Promise(resolve=>setTimeout(resolve,600))
      }
    }
    kalan()
    if(serit){
      tarif=tarif.slice(kes,kes+uzunluk)
      const fark=duzelt(secenek,tarif).sira
      sec=no===9&&ileri?-1:fark<tarif.length?fark:-1
      if(no===9&&!ileri&&sec>=0)soyle('b05')
    }
    durum()
    yerles(bas)
    secim()
  }
  for(const [k,t] of oklar)t.onclick=()=>komut(k)
  yuvalar.forEach((t,i)=>t.onclick=()=>{
    if(kilit)return
    const j=g.tekrar?.[i]??i
    sec=sec===j?-1:j
    secim()
  })
  git.onclick=()=>yuru(tarif)
  dinle.onclick=()=>{
    if(kilit)return
    ipucu()
    const t=oneri()
    if(t===git)soyle('b08')
    else if(no===9&&!ileri&&deneme&&sec>=0)soyle('b05')
    else if(no===9||g.tekrar&&!serit)soyle('b06')
    else soyle(serit?'a03':'a02')
  }
  yukle()
  secim()
  soyle(g.ayna?'a06':no===9?'b08':serit?'a03':no===10?'a01':g.al&&ara?'a04':'a02')
  return ()=>{
    sustur()
    delete sahne.dataset.piknik
    delete sahne.dataset.ara
    for(const [t,fn] of eski)t.onclick=fn
    for(const t of yuvalar)t.classList.remove('kopya')
    for(const t of [el,not,...ekOklar])t.remove()
  }
}
