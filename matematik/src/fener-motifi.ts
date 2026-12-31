import {cevir} from '../../src/dil';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';

export type MotifKaydi={tur:number;secimler:number[]};

/** Bir motifin harflerini başka kuklalarla çalar. AAB seçildiyse yeni ilk iki ses de aynı kalır. */
export function motifAtolyesi(
  sahne:HTMLElement, pano:HTMLElement, masa:HTMLElement, motif:readonly number[], ornek:readonly number[],
  adlar:readonly string[], simge:(nota:number)=>string, kayit:MotifKaydi,
  sakla:()=>void, ses:(nota:number)=>void, bitti:()=>void, hareketAz:boolean,
){
  const boy=motif.length;
  let saat=0, kapali=false, dinliyor=false, odakli=false;
  const cevaplar=kayit.secimler;
  // Eski bir kayıt yarım ya da başka turdan kalmışsa doğru oynanmış kısmı koru.
  function beklenen(i: number) {
    const ilk = motif.indexOf(motif[i % boy]);
    return ilk < i ? cevaplar[ilk] : undefined;
  }
  function uygun(nota: number, i: number) {
    const once = beklenen(i);
    return once === undefined ? !cevaplar.slice(0, i).includes(nota) : once === nota;
  }
  const hata = cevaplar.findIndex((n, i) => i >= boy * 2 || !uygun(n, i));
  if (hata >= 0) { cevaplar.splice(hata); sakla(); }
  const turuBitirdi=()=>cevaplar.length===boy*2;
  const bas=document.createElement('div');bas.className='fm-bas';
  const yazi=document.createElement('strong'), ornekSerit=document.createElement('div');
  ornekSerit.className='fm-ornek';ornekSerit.setAttribute('aria-label',cevir('Örnek grup','Model group'));
  for(const nota of ornek){const s=document.createElement('span');s.innerHTML=simge(nota);ornekSerit.append(s);}
  bas.append(ornekSerit,yazi);sahne.append(bas);
  pano.replaceChildren();masa.replaceChildren();pano.classList.add('fm-pano');masa.classList.add('fm-masa');
  const hucreler:HTMLElement[]=[];
  for(let grup=0;grup<2;grup++){
    const cerceve=document.createElement('div');cerceve.className='nota-grubu';
    for(let i=0;i<boy;i++){
      const hucre=document.createElement('span');hucre.className='ritim-yuvasi';cerceve.append(hucre);hucreler.push(hucre);
    }
    pano.append(cerceve);
  }
  function dugme(yer:HTMLElement,ad:string,ic:string,eylem:()=>void,cls:string){
    const el=document.createElement('button');el.type='button';el.setAttribute('aria-label',ad);
    el.innerHTML=ic;el.className=cls;el.onclick=eylem;yer.append(el);return el;
  }
  const yardim=document.createElement('div');yardim.className='fm-alt';sahne.append(yardim);
  const ileri=dugme(yardim,'','',()=>{if(!kapali)bitti();},'fm-bitir od-genis');
  const dinle=dugme(yardim,cevir('Kendi dizimi çal','Play my pattern'),ISARET.oynat+cevir('Çal','Play'),dinlet,'fm-dinle od-genis');
  const geri=dugme(yardim,cevir('Son kuklayı geri al','Undo the last puppet'), CIZIM.geriAl,()=>{
    if(dinliyor||!cevaplar.length)return;
    cevaplar.pop();sakla();ciz();
  },'fm-geri');
  const ipucu=()=>yazi.textContent=cevaplar.length<boy?
    cevir('İlk grubu sen kur','Build your first group'):cevir('Kendi grubunu tekrarla','Repeat your own group');
  function ciz(){
    for(const hucre of [...ornekSerit.children,...hucreler])hucre.classList.remove('fm-ipucu');
    for(const [i,hucre] of hucreler.entries()){
      hucre.classList.toggle('bos-nota',i>=cevaplar.length);hucre.classList.toggle('sirada',i===cevaplar.length);
      hucre.innerHTML=i<cevaplar.length?simge(cevaplar[i]):'';
    }
    if(turuBitirdi())yazi.textContent=cevir('İki grup da aynı!','Both groups match!');
    else ipucu();
    masa.inert=dinliyor||turuBitirdi();geri.disabled=dinliyor||!cevaplar.length;dinle.disabled=dinliyor||!cevaplar.length;
    ileri.disabled=dinliyor;
    ileri.innerHTML=turuBitirdi()?ISARET.onay+cevir('Bitir','Finish'):ISARET.ileri+cevir('Geç','Skip');
    ileri.setAttribute('aria-label',turuBitirdi()?cevir('Gösteriyi bitir','Finish the show'):cevir('Kendi gösterimi geç','Skip my puppet show'));
    if(odakli && turuBitirdi())dinle.focus({preventScroll:true});
  }
  function dinlet(){
    if(dinliyor||!cevaplar.length||kapali)return;
    dinliyor=true;ciz();let i=0;
    function cal(){
      if(kapali)return;
      for(const h of hucreler)h.classList.remove('vurus');
      if(i===cevaplar.length){dinliyor=false;ciz();return;}
      hucreler[i].classList.add('vurus');ses(cevaplar[i]);i++;
      saat=window.setTimeout(cal,i%boy===0?720:520);
    }
    cal();
  }
  function sec(nota:number){
    if(kapali||dinliyor||turuBitirdi())return;
    const i=cevaplar.length,konum=i%boy,ilk=motif.indexOf(motif[konum]);
    const once=beklenen(i);
    if(!uygun(nota,i)){
      const rehber=once!==undefined?hucreler[ilk]:ornekSerit.children[konum];
      for(const el of [...ornekSerit.children,...hucreler])el.classList.toggle('fm-ipucu',el===rehber);
      yazi.textContent=once!==undefined?cevir('Burada aynı kukla tekrar ediyor','The same puppet repeats here'):cevir('Buraya farklı bir kukla seç','Choose a different puppet here');
      if(!hareketAz)rehber.animate([{outline:'3px solid #ffb241'},{outline:'3px solid #194e66'}],{duration:650});
      return;
    }
    cevaplar.push(nota);sakla();ses(nota);ciz();
  }
  for(const [i,ad] of adlar.entries())dugme(masa,ad,simge(i),()=>sec(i),'parca muzik-tusu fm-tus');
  const klavye=()=>{odakli=true;},dokunma=()=>{odakli=false;};
  sahne.addEventListener('keydown',klavye);sahne.addEventListener('pointerdown',dokunma);
  ciz();
  return {dinlet,kapat(){
    kapali=true;clearTimeout(saat);sahne.removeEventListener('keydown',klavye);sahne.removeEventListener('pointerdown',dokunma);
  }};
}
