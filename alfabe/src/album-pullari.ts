import { ISARET_URL } from '../../src/ui/ortak-dugme';
import { azHareket, type An } from './canlanma';
import type { AlbumSozu } from './bulduklarim';
import { dersSesSeviyesi, oyunSesi } from './oyun-sesi';
import { kucukGrup } from './yas-grubu';
import { oburHavuzu } from './obur-tabaklari';
import { resimliSozcukler } from './sozcuk-kaynagi';
import { sahneyiYukle } from './resimde-bul-sahne';
import araba from '../../assets/ingilizce/kelime/car.webp';
import ayi from '../../assets/ingilizce/kelime/bear.webp';
import './album-pullari.css';

let resimler: Map<string,string> | undefined;
function pulResmi(soz: AlbumSozu) {
  if (soz.resim) return soz.resim;
  if (!resimler) {
    // Yeni bir sözcük seçmeyiz. Çocuğun zaten bulduğu adın bağımsız çizimini ararız.
    resimler = new Map([['Araba', araba], ['Ayı', ayi]]);
    for (const k of oburHavuzu()) if (k.resim) resimler.set(k.ad, k.resim);
    for (const k of resimliSozcukler('5+')) if (k.gorsel) resimler.set(k.ad, k.gorsel);
  }
  return resimler.get(soz.ad);
}

export function pullariKur(alan: HTMLElement, id: string, defter: {foto: HTMLElement; sozler: AlbumSozu[]},
  an: An, yapisanlar: Map<string, number>, sustur: () => void) {
  const {foto, sozler} = defter;
  const album = alan.querySelector<HTMLElement>('.ka-album')!;
  const kart = album.querySelector<HTMLButtonElement>('.ka-kart')!;
  const alt = album.querySelector<HTMLElement>('.ka-kumanda')!;
  const davet = document.createElement('button');
  davet.type = 'button';
  davet.className = 'ka-pul-davet';
  const isaret = (adres: string) => '<img src="' + adres + '" alt="" draggable="false">';
  davet.innerHTML = '<i aria-hidden="true">' + isaret(ISARET_URL.dinle) + '</i><span></span>';
  alt.insertBefore(davet, alt.querySelector('.ka-sonra'));
  const etiket = davet.querySelector('span')!;
  const simge = davet.querySelector('i')!;
  const aciklama = album.querySelector('h1')!;
  const eskiBaslik = aciklama.textContent;
  const tepsi = document.createElement('div');
  tepsi.className = 'ka-pullar';
  let sira = yapisanlar.get(id) ?? 0;
  let hareket = false;
  const yardim = () => kucukGrup || !dersSesSeviyesi('konusma');
  const adYaz = () => {
    if (tepsi.isConnected) simge.replaceChildren(kart.querySelector('img')!.cloneNode());
    else simge.innerHTML = dersSesSeviyesi('konusma') ? isaret(ISARET_URL.dinle) : isaret(ISARET_URL.goz);
    etiket.textContent = tepsi.isConnected ? 'Karta dön' : sira === 2 ? 'Bir daha' :
      sira === 1 ? 'Devam et' : dersSesSeviyesi('konusma') ? 'Dinle, bul' : 'Eşini bul';
  };
  adYaz();

  // Ayrı resmi olmayan nesneler için iki pul da çocuğun kendi sahnesini kullanır.
  // Fotoğrafın tamamı kalır, yalnız aranan nesnenin çevresi aydınlanır.
  const cizimler = sozler.map(pulResmi);
  function pul(i: number) {
    const parca = document.createElement('i');
    parca.className = 'ka-pul';
    parca.setAttribute('aria-hidden','true');
    if (cizimler.every(Boolean)) {
      const resim = new Image();
      resim.src = cizimler[i]!; resim.alt = ''; resim.draggable = false;
      parca.append(resim);
    } else {
      const sahne = foto.cloneNode(true) as HTMLElement;
      if (!sahne.firstElementChild) {
        void sahneyiYukle(id).then(svg => { if (sahne.isConnected) sahne.innerHTML = svg; },
          () => { sahne.textContent = sozler[i].ad; });
      }
      sozler[i].goster(sahne);
      parca.append(sahne);
    }
    return parca;
  }

  function tamamla() {
    tepsi.replaceWith(kart);
    album.classList.remove('ka-pul-oyna');
    aciklama.textContent = eskiBaslik;
    for (const soz of sozler) {
      soz.dugme.disabled = false;
      soz.dugme.classList.remove('ka-secili','ka-yuva');
      soz.dugme.onclick = () => soz.dinle(true);
    }
    adYaz();
  }
  function sor(ipucu: boolean) {
    const hedef = sozler[sira];
    if (!hedef || !tepsi.isConnected) return;
    for (const soz of sozler) soz.dugme.disabled = soz !== hedef;
    hedef.dinle(ipucu, dersSesSeviyesi('konusma') > 0);
    for (const sec of tepsi.querySelectorAll('button')) {
      sec.classList.toggle('ka-pul-yardim', ipucu && sec.getAttribute('aria-label') === hedef.ad);
    }
  }
  function secim(i: number, sec: HTMLButtonElement) {
    if (hareket || !tepsi.isConnected || sira >= 2) return;
    if (i !== sira) {
      oyunSesi('geri');
      sor(true);
      return;
    }
    hareket = true;
    sustur();
    const soz = sozler[i];
    soz.goster(foto);
    const bas = sec.firstElementChild!.getBoundingClientRect();
    sec.classList.add('ka-verildi');
    sec.classList.remove('ka-pul-yardim');
    const damga = pul(i);
    soz.dugme.firstElementChild!.replaceWith(damga);
    soz.dugme.classList.remove('ka-yuva');
    const son = damga.getBoundingClientRect();
    yapisanlar.set(id, ++sira);
    const sure = azHareket() ? 0 : 420;
    if (sure) {
      const x = bas.left-son.left+(bas.width-son.width)/2;
      const y = bas.top-son.top+(bas.height-son.height)/2;
      const olcek = bas.width/son.width;
      an.hareket(damga, [
        {transform:'translate('+x+'px,'+y+'px) scale('+olcek+') rotate(-6deg)'},
        {transform:'translate('+x*.5+'px,'+(y*.5-16)+'px) scale('+(olcek+1)*.5+') rotate(6deg)'},
        {transform:'scale(1.1)'},{transform:'none'}
      ], {duration:sure, easing:'ease-out'});
    }
    oyunSesi('kagit');
    const bitir = () => {
      hareket = false;
      if (!tepsi.isConnected) return;
      if (sira < 2) { oyunSesi('birles'); sor(yardim()); }
      else {
        oyunSesi('parilti');
        if (tepsi.contains(document.activeElement)) davet.focus({preventScroll:true});
        tamamla();
      }
    };
    if (sure) an.sonra(sure, bitir); else bitir();
  }
  for (let i=0; i<sira; i++) sozler[i].dugme.firstElementChild!.replaceWith(pul(i));
  davet.onclick = () => {
    if (hareket) return;
    sustur();
    if (tepsi.isConnected) { tamamla(); return; }
    if (sira === 2) {
      sira = 0;
      yapisanlar.delete(id);
      for (const soz of sozler) {
        soz.dugme.firstElementChild!.remove();
        soz.dugme.insertAdjacentHTML('afterbegin', isaret(ISARET_URL.dinle));
      }
    }
    album.classList.add('ka-pul-oyna');
    aciklama.textContent = dersSesSeviyesi('konusma') ? 'Hangi sözcüğü duydun?' : 'Aynı resmi bul';
    tepsi.replaceChildren();
    kart.replaceWith(tepsi);
    adYaz();
    // Pul sırası değişebilir. Ceren her zaman çocuğun bulma sırasını izler.
    for (const i of Math.random() < .5 ? [1,0] : [0,1]) {
      const sec = document.createElement('button');
      sec.type = 'button';
      sec.setAttribute('aria-label',sozler[i].ad);
      sec.append(pul(i));
      if (i < sira) sec.classList.add('ka-verildi');
      sec.onclick = () => secim(i, sec);
      tepsi.append(sec);
      const satir = sozler[i].dugme;
      satir.classList.toggle('ka-yuva', i >= sira);
      satir.onclick = () => { if (!hareket) sor(true); };
    }
    sor(yardim());
  };
}
