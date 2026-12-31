import kesit from './seviyeler.json';

/** Gerçek sürahi çiziminden alınmış eğim ve yüzey değerlerinin ara konumları. */
export function surahiKonumu(surahi:HTMLElement,ic:HTMLElement,akis:HTMLElement){
  const s=kesit.satirlar;
  surahi.style.setProperty('--sm-x',kesit.agizX*100+'%');
  surahi.style.setProperty('--sm-y',kesit.agizY*100+'%');
  const yuzey=ic.querySelector<HTMLElement>('.sm-icecek')!;
  return (doluluk:number,egim:number,akiyor:boolean)=>{
    const pay=.5-.5*Math.cos(Math.PI*egim);
    const n=doluluk/5,i=Math.min(19,Math.floor(n));
    const ara=(a:number,b:number)=>a+(b-a)*(n-i);
    const ac=8+(ara(s[i].aci,s[i+1].aci)-8)*pay;
    const j=Math.min(7,Math.floor(pay*8));
    const yukseklik=(d:number[])=>d[j]+(d[j+1]-d[j])*(pay*8-j);
    const y=ara(yukseklik(s[i].derinlik),yukseklik(s[i+1].derinlik));
    surahi.style.transform='translate('+(1-pay)*7+'cqh,'+(pay-1)*17+'cqh) rotate('+-ac+'deg)';
    yuzey.style.transform='rotate('+ac+'deg) translateY('+y*100+'%)';
    akis.hidden=!akiyor;
    akis.style.height=(40.25-doluluk*.2542)+'cqh';
  };
}
