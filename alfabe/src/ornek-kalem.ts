import { kalemYollari } from './yollar';
// Kreşin boya kalemleri (Astra S31, 160×232, ucu yukarıda): iki derste aynı çizim
import mercan from '../../assets/hazirlik/okul/kalem-0.webp';
import turkuaz from '../../assets/hazirlik/okul/kalem-1.webp';
import mor from '../../assets/hazirlik/okul/kalem-2.webp';

/** Albüm kartının kalem rengi düğmeleri; sıra kartlar.ts murekkepler ile aynı */
export const kalemResimleri = [turkuaz, mercan, mor] as const;

// Yazan kalem: ucu (dosyada 80,9) çizginin üstünde, gövdesi sağ yukarıda
const kalem = '<g class="uc"><image href="' + turkuaz + '" width="160" height="232" transform="rotate(213) scale(.115) translate(-80 -9)"/></g>';

export function kalemiGoster(alan: HTMLElement | SVGGElement, harf: string, hareket: boolean, ses?:{araliklar:number[][]; zaman:()=>number}): () => void {
  const yollar = kalemYollari(harf);
  const cizim = yollar.map(d => '<path class="ornek-yol" d="' + d + '"/>').join('') +
    yollar.map(d => '<path class="ornek-kalem" d="' + d + '" pathLength="1"/>').join('') + kalem;
  alan.innerHTML = alan instanceof SVGGElement ? cizim :
    '<svg viewBox="0 0 100 132" aria-label="Ceren’in ' + harf + ' örneği">' + cizim + '</svg>';
  const cizgiler = Array.from(alan.querySelectorAll<SVGPathElement>('.ornek-kalem'));
  const uc = alan.querySelector<SVGGElement>('.uc')!;
  if (!hareket) {
    uc.style.display = 'none';
    return () => {};
  }

  const uzunluklar = cizgiler.map(c => c.getTotalLength());
  for (const cizgi of cizgiler) {
    cizgi.style.strokeDasharray = '1';
    cizgi.style.strokeDashoffset = '1';
  }
  let son = 0;
  const araliklar = ses?.araliklar ?? uzunluklar.map(uzunluk => {
    const bas = son, bitis = bas + Math.max(.64, uzunluk * .014);
    son = bitis + .24;
    return [bas,bitis];
  });
  const baslangic = performance.now();
  let sira = 0, animasyon = 0;
  function kare(simdi: number) {
    const zaman = ses ? ses.zaman() : (simdi-baslangic)/1000;
    while (sira < cizgiler.length && zaman >= araliklar[sira][1]) {
      cizgiler[sira++].style.strokeDashoffset = '0';
    }
    if (sira === cizgiler.length) { uc.style.display='none'; return; }
    const [bas,bitis] = araliklar[sira];
    const oran = Math.max(0, (zaman-bas)/(bitis-bas));
    const cizgi=cizgiler[sira], nokta=cizgi.getPointAtLength(oran*uzunluklar[sira]);
    cizgi.style.strokeDashoffset=String(1-oran);
    uc.style.display=zaman < bas ? 'none' : '';
    uc.setAttribute('transform','translate('+nokta.x+' '+nokta.y+')');
    animasyon=requestAnimationFrame(kare);
  }
  animasyon = requestAnimationFrame(kare);
  return () => cancelAnimationFrame(animasyon);
}
