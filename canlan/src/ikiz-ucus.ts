import { efekt } from '../../src/audio/ses';
import { cevir } from '../../src/dil';
import { ayni, ikizPlani, type Izgara } from './gok-tahtasi';
import { perde, type Nokta } from './rota';

type Tahta = {
  g: Izgara;
  yol: readonly Nokta[];
  iz: SVGSVGElement;
  dugme: (p: Nokta) => HTMLButtonElement;
  mesaj: HTMLElement;
  adet: HTMLElement;
  goster: () => void;
  bitti: () => void;
};

/** Oyun defterdeki noktaları yalnız okur. Çocuğun çizimi yeni bir soruya dönüşür. */
export function ikizUcus({ g, yol, iz, dugme, mesaj, adet, goster, bitti }: Tahta) {
  const { yatay, sorular, yansit, iz: es } = ikizPlani(yol, g);
  const w = g.sutun - 1, hgt = g.satir - 1;
  let sira = 0;
  let bekle = 0;
  let gecis = false;
  const aynasi = document.createElementNS('http://www.w3.org/2000/svg','polyline');
  aynasi.setAttribute('class', 'ikiz-yol');
  aynasi.setAttribute('vector-effect', 'non-scaling-stroke');
  const cizgi = (ad: string) => {
    const c = document.createElementNS('http://www.w3.org/2000/svg','line');
    c.setAttribute('class', ad);
    c.setAttribute('vector-effect', 'non-scaling-stroke');
    return c;
  };
  function bagla(c: SVGLineElement, [x,y]: Nokta, [a,b]: Nokta) {
    c.setAttribute('x1', String(x)); c.setAttribute('y1', String(y));
    c.setAttribute('x2', String(a)); c.setAttribute('y2', String(b));
  }
  const eksen = cizgi('ikiz-eksen');
  const ip = cizgi('ikiz-ip');
  bagla(eksen, yatay ? [-.4,hgt/2] : [w/2,-.4], yatay ? [w+.4,hgt/2] : [w/2,hgt+.4]);
  iz.append(aynasi, eksen, ip);

  function ipucu() {
    if (gecis || document.hidden || !sorular[sira]) return;
    goster();
    const { kaynak, hedef } = sorular[sira];
    bagla(ip, kaynak, hedef);
    dugme(hedef).classList.add('ikiz-bul');
  }

  function temizle() {
    window.clearTimeout(bekle);
    for (const {kaynak,hedef} of sorular) {
      dugme(kaynak).classList.remove('ikiz-kaynak');
      dugme(hedef).classList.remove('ikiz-bul','ikiz-es');
    }
    for (const p of es) dugme(p).classList.remove('ikiz-es');
  }
  function guncelle() {
    temizle();
    const soru = sorular[sira];
    adet.textContent = Math.min(sira + 1,sorular.length) + ' / ' + sorular.length;
    if (!soru) {
      iz.classList.add('ikiz-tam');
      for (const p of es) dugme(p).classList.add('ikiz-es');
      aynasi.setAttribute('points', es.map(p => p.join(',')).join(' '));
      mesaj.textContent = cevir('İkiz uçuş!', 'Twin flight!');
      return;
    }
    iz.classList.remove('ikiz-tam');
    aynasi.removeAttribute('points');
    const {kaynak,hedef} = soru;
    dugme(kaynak).classList.add('ikiz-kaynak');
    for (const onceki of sorular.slice(0,sira)) dugme(onceki.hedef).classList.add('ikiz-es');
    // Gösterilen yıldızdan aynaya kadar olan uzaklık, karşı tarafta aranacak uzaklık.
    const orta: Nokta = [(hedef[0]+kaynak[0])/2, (hedef[1]+kaynak[1])/2];
    bagla(ip, kaynak, gecis ? hedef : orta);
    if (gecis) {
      mesaj.textContent = cevir('İkiz yıldızlar!', 'Twin stars!');
      dugme(hedef).classList.add('ikiz-es','ikiz-bul');
      if (!document.hidden) bekle = window.setTimeout(() => {
        gecis = false;
        sira++;
        guncelle();
        if (!sorular[sira] && !document.hidden) bitti();
      }, 680);
    } else {
      mesaj.textContent = cevir('Aynadaki eşini bul', 'Find the reflection');
      if (!document.hidden) bekle = window.setTimeout(ipucu, g.satir === 3 ? 1600 : 4100);
    }
  }

  function sec(p: Nokta) {
    if (gecis || !sorular[sira] || document.hidden) return;
    const { hedef, kaynak } = sorular[sira];
    if (!ayni(hedef,p)) {
      if (ayni(kaynak,p)) efekt.nota(perde(kaynak[1], hgt));
      else efekt.baloncuk();
      ipucu();
      return;
    }
    efekt.nota(perde(hedef[1], hgt));
    gecis = true;
    guncelle();
  }
  guncelle();
  return {
    sec, ipucu, yansit, yatay, guncelle,
    tamam: () => sira === sorular.length,
    yeniden() { sira = 0; gecis = false; guncelle(); },
    kapat() {
      temizle();
      iz.classList.remove('ikiz-tam');
      aynasi.remove(); eksen.remove(); ip.remove();
    },
  };
}
