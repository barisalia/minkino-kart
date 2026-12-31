// İki oyun aynı son düğmelerini kullanır. Eski tur ve kardeş oyun kayıtları ayrı kalır.
export function bolumler(ad,buyuk,ac,sonNo=6){
  const anahtar='minkino-'+ad+'-bolum-'+(buyuk?'buyuk':'kucuk')
  function oku(){
    try{
      const veri=JSON.parse(localStorage.getItem(anahtar))
      if(sonNo>6&&veri?.no===6&&veri.tamam===true)return {no:7}
      if(Number.isInteger(veri?.no)&&veri.no>=1&&veri.no<=sonNo)return veri
    }catch{}
    return {no:1}
  }
  const sahne=document.getElementById('sahne'), son=document.getElementById('son')
  const tekrar=document.getElementById('tekrar'), dinle=document.getElementById('dinle')
  function dugme(id,resim,etiket){
    const b=document.createElement('button'), i=new Image()
    b.id=id
    b.ariaLabel=etiket
    i.src='/assets/ortak/dugme/'+resim+'.webp'
    i.alt=''
    b.append(i)
    return b
  }
  const geri=dugme('onceki','onceki','Önceki bölüm')
  const ileri=dugme('sonraki','ileri','Sonraki bölüm')
  son.prepend(geri)
  son.append(ileri)
  son.style.gap='1.2dvh'
  tekrar.ariaLabel='Bölümü tekrar oyna'
  let no, kapali=false
  addEventListener('pagehide',()=>{kapali=true})
  addEventListener('pageshow',()=>{kapali=false})
  function yaz(veri){
    const once=oku()
    if(kapali||no<once.no)return
    if(once.tamam)veri.tamam=true
    try{localStorage.setItem(anahtar,JSON.stringify(veri))}catch{}
  }
  function sec(n,kayit){
    no=n
    son.hidden=true
    geri.hidden=n===1
    ileri.ariaLabel=n===sonNo?'İlk bölüme dön':'Sonraki bölüm'
    sahne.dataset.bolum=String(n)
    ac(n-1,kayit)
  }
  geri.onclick=()=>sec(no-1)
  tekrar.onclick=()=>sec(no)
  ileri.onclick=()=>sec(no===sonNo?1:no+1)
  return {
    basla(){
      const veri=oku()
      sec(veri.no,veri.ara)
    },
    sakla(ara){yaz({no,ara})},
    bitir(){
      yaz({no:Math.min(sonNo,no+1),tamam:no===sonNo})
      sahne.dataset.phase='ended'
      dinle.hidden=true
      son.hidden=false
    }
  }
}
