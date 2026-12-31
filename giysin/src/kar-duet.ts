import { efekt } from '../../src/audio/efekt';
import { cevir } from '../../src/dil';
import { h } from '../../src/ui/dom';
import { dugmeResmi } from './dugme';
import { cizim } from './kar-ciz';
import { dugmeSesi, kusKur, zamanlayici, type kinoKur } from './kar-hareket';
import { DUGMELER, type Dugme } from './kar-veri';
import './kar-duet.css';

type Adim = 'dinle' | 'sende' | 'ucus' | 'beste' | 'ikisi' | 'bitti';
type Kus = ReturnType<typeof kusKur>;

/** Sağdaki kuş fotoğrafın düğmelerini okur. Çocuğun cevabını sol dala konan kuş öğrenir. */
export function duetKur(
  el: HTMLElement, yer: HTMLElement, oyun: HTMLElement, sag: Kus, kino: ReturnType<typeof kinoKur>,
  desen: readonly Dugme[], onceki: readonly Dugme[] | undefined, kaydet: (ezgi: readonly Dugme[]) => void,
) {
  let adim: Adim = 'dinle';
  let yanit: Dugme[] = [];
  let beste: Dugme[] = [];
  let kayit = onceki;
  let arkada = false;
  let kapali = false;
  const saat = zamanlayici();
  const vurgu = zamanlayici();
  const govde = oyun.querySelectorAll<HTMLElement>('[data-dugme]');
  const gorev = h('div.ka-gorev', { role: 'status' });
  const iz = h('div.ka-iz', { 'aria-hidden': 'true' });
  const tuslar = h('div.ka-calgilar');
  const eylemler = h('div.ka-eylemler');
  const pano = h('div.ka-taraf.ka-eslik', {}, gorev, iz, tuslar, eylemler);
  const balon = h('div.ka-otuyor', { 'aria-hidden': 'true' });
  const sol = kusKur([], oyun, () => {
    if (!kapali && adim === 'ucus') yeniBeste();
  }, true);
  sol.el.hidden = true;
  sol.el.setAttribute('aria-label', cevir('Cevabını dinle', 'Hear your reply'));
  balon.hidden = true;
  oyun.append(sol.el, balon);
  yer.append(pano);
  el.dataset.adim = 'duet';
  const notaTuslari = DUGMELER.map(d => {
    const ad = d === 'dugme' ? cevir('Sarı düğme', 'Yellow button') : cevir('Mavi yıldız', 'Blue star');
    const b = h('button.ka-calgi', { type: 'button', 'data-nota': d, 'aria-label': ad, onclick: () => bas(d) }, cizim(d));
    tuslar.append(b);
    return b;
  });
  function dugme(id: string, ad: string, ikon: HTMLElement, is: () => void) {
    const b = h('button.ka-tus', { type: 'button', 'aria-label': ad, onclick: is }, ikon);
    b.classList.add('ka-' + id);
    eylemler.append(b);
    return b;
  }
  const dinle = dugme('duy', cevir('Yeniden dinle', 'Listen again'), dugmeResmi('yenidenDinle'), goster);
  const sil = dugme('sil', cevir('Son notayı geri al', 'Undo last note'), dugmeResmi('geriAl'), () => {
    if (adim !== 'beste') return;
    beste.pop();
    sustur();
    ciz();
  });
  const tekrar = dugme('yeni', cevir('Yeni ezgi çal', 'Play a new tune'), dugmeResmi('yenidenDene'), yeniBeste);

  function ciz() {
    el.dataset.duet = adim;
    const serbest = adim === 'beste';
    const son = adim === 'bitti' || adim === 'ikisi';
    const dizi = serbest ? beste : son ? (kayit ?? []) : desen;
    gorev.textContent = ({
      dinle: cevir('Kuşu dinle', 'Listen to the bird'),
      sende: cevir('Şimdi sen!', 'Your turn!'),
      ucus: cevir('Bir kuş daha!', 'Another bird!'),
      beste: cevir('Ezgin nasıl olsun?', 'Make up a tune'),
      ikisi: cevir('Birlikte!', 'Together!'),
      bitti: cevir('Ezgin kaydedildi!', 'Tune saved!'),
    })[adim];
    tuslar.hidden = son || adim === 'ucus';
    notaTuslari.forEach(b => { b.disabled = arkada || !(serbest || adim === 'sende'); });
    notaTuslari.forEach((b, i) => b.toggleAttribute('data-sirada', serbest ? i === beste.length % 2 : adim === 'sende' && DUGMELER[i] === desen[yanit.length]));
    eylemler.hidden = !(serbest || adim === 'sende' || adim === 'bitti');
    dinle.disabled = arkada;
    sil.hidden = !serbest || !beste.length;
    tekrar.hidden = adim !== 'bitti';
    sag.el.disabled = arkada || adim === 'ucus';
    sol.el.disabled = arkada || adim === 'ucus' || (serbest && !beste.length);
    iz.replaceChildren();
    for (let i = 0; i < desen.length; i++) {
      const d = dizi[i];
      const hucre = h('span');
      if (d) hucre.append(cizim(d));
      if (i < (serbest ? beste : yanit).length || son) hucre.classList.add('ka-tamam');
      if (i === (serbest ? beste : yanit).length && (serbest || adim === 'sende')) hucre.classList.add('ka-siradaki');
      iz.append(hucre);
    }
  }

  function sustur() {
    vurgu.dur();
    sag.ot(false);
    sol.ot(false);
    balon.hidden = true;
    for (const t of [...govde, ...notaTuslari, ...iz.children]) t.classList.remove('ka-yandi', 'ka-ipucu');
  }

  function nota(kus: Kus | null, d: Dugme, i: number) {
    if (arkada || kapali || document.hidden) return;
    sustur();
    dugmeSesi(d);
    if (kus) {
      kus.ot(true);
      balon.classList.toggle('ka-sol-nota', kus === sol);
      balon.replaceChildren(cizim(d));
      balon.hidden = false;
    }
    if (kus === sag || (!kus && adim === 'sende')) govde[i]?.classList.add('ka-yandi');
    if (!(adim === 'ikisi' && kus === sag)) iz.children[i]?.classList.add('ka-yandi');
    notaTuslari[DUGMELER.indexOf(d)].classList.add('ka-ipucu');
    vurgu.sonra(350, sustur);
  }

  function cal(kus: Kus, dizi: readonly Dugme[], bitir: () => void) {
    saat.dur();
    sustur();
    const aralik = desen.length === 2 ? 660 : 550;
    dizi.forEach((d, i) => saat.sonra(180 + i * aralik, () => nota(kus, d, i)));
    saat.sonra(180 + dizi.length * aralik, bitir);
  }

  function dinlet() {
    adim = 'dinle';
    ciz();
    cal(sag, desen, () => {
      adim = 'sende';
      ciz();
      bekle();
    });
  }

  function birlikte() {
    if (!kayit?.length) return;
    const cevap = kayit;
    adim = 'ikisi';
    ciz();
    cal(sag, desen, () => cal(sol, cevap, () => {
      adim = 'bitti';
      kino.goster();
      ciz();
    }));
  }

  function yeniBeste() {
    saat.dur();
    sustur();
    beste = [];
    adim = 'beste';
    ciz();
    if (!arkada) kino.goster();
  }

  function goster() {
    if (kapali || arkada || adim === 'ucus') return;
    kino.goster();
    if (adim === 'beste') {
      if (beste.length) cal(sol, [...beste], () => {});
      else cal(sag, desen, () => {});
    } else if (adim === 'bitti' || adim === 'ikisi') birlikte();
    else dinlet();
  }

  function ipucu() {
    if (arkada || kapali || adim !== 'sende') return;
    kino.goster();
    notaTuslari[DUGMELER.indexOf(desen[yanit.length])].classList.add('ka-ipucu');
    vurgu.sonra(1800, sustur);
  }

  function bekle() { saat.sonra(5400, ipucu); }

  function bas(d: Dugme) {
    if (kapali || arkada || document.hidden || !(adim === 'sende' || adim === 'beste')) return;
    saat.dur();
    sustur();
    const serbest = adim === 'beste';
    const hedef = serbest ? beste : yanit;
    if (!serbest && d !== desen[hedef.length]) {
      efekt.baloncuk();
      ipucu();
      bekle();
      return;
    }
    hedef.push(d);
    ciz();
    nota(null, d, hedef.length - 1);
    if (hedef.length < desen.length) {
      if (!serbest) bekle();
      return;
    }
    if (serbest) {
      kayit = [...beste];
      kaydet(kayit);
      adim = 'ikisi';
      ciz();
      saat.sonra(460, birlikte);
    } else {
      adim = 'ucus';
      ciz();
      saat.sonra(420, () => {
        sol.el.hidden = false;
        sol.gel();
      });
    }
  }

  function beklet(dur: boolean) {
    if (arkada === dur || kapali) return;
    arkada = dur;
    if (dur) {
      saat.dur();
      sustur();
      kino.dur();
      if (adim === 'ucus') {
        sol.dur();
        sol.el.hidden = false;
        adim = 'beste';
      }
      if (adim === 'ikisi') adim = 'bitti';
    }
    ciz();
    if (!dur && adim === 'dinle') dinlet();
    if (!dur && adim === 'sende') bekle();
  }

  sag.el.onclick = () => {
    if (arkada || kapali || adim === 'ucus') return;
    if (adim === 'bitti' || adim === 'beste') cal(sag, desen, () => {});
    else goster();
  };
  sol.el.onclick = () => {
    if (arkada || kapali || adim === 'ucus') return;
    if (adim === 'bitti' && kayit) cal(sol, kayit, () => {});
    else goster();
  };
  if (kayit) {
    sol.el.hidden = false;
    sol.dur();
    birlikte();
  } else dinlet();

  return { goster, beklet, kapat() {
    kapali = true;
    saat.dur();
    sustur();
    sol.dur();
    sag.dur();
    sol.el.remove();
    balon.remove();
    pano.remove();
    delete el.dataset.duet;
  } };
}
