import { cevir } from '../../src/dil';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { oyunSesi } from '../../alfabe/src/oyun-sesi';
import type { AtkiOlcusu } from './ders-olcu-mantik';

/** Aynı cetvel, iki atkı. Oyun görsellerinde ikisinin sol kenarı x=40, uzunlukları 396 ve 795 px. */
export function atkiyiOlc(
  alan: HTMLElement, istek: HTMLElement, kayit: AtkiOlcusu, resim: (ad: string) => string | undefined,
  dokun: (el: HTMLElement, fn: () => void) => void, sakla: () => void, bitir: () => void,
) {
  const panel = document.createElement('section');
  panel.className = 'do-atolye';
  alan.replaceChildren(panel);

  function dugme(yer: HTMLElement, metin: string, is: () => void) {
    const d = document.createElement('button');
    d.type = 'button';
    d.textContent = metin;
    dokun(d, is);
    yer.append(d);
    return d;
  }

  function atkiResmi(boy: 'kisa' | 'uzun') {
    const img = document.createElement('img');
    const url = resim('atki-' + boy);
    if (url) img.src = url;
    img.alt = '';
    img.draggable = false;
    return img;
  }

  function atkiniSec() {
    istek.textContent = cevir('Hangi atkıyı ölçelim?', 'Which scarf shall we measure?');
    panel.replaceChildren();
    const secim = document.createElement('div');
    secim.className = 'do-atki-secim';
    panel.append(secim);
    for (const boy of ['kisa', 'uzun'] as const) {
      const ad = boy === 'kisa' ? cevir('Kısa atkı', 'Short scarf') : cevir('Uzun atkı', 'Long scarf');
      const d = dugme(secim, ad, () => {
        kayit.atki = boy;
        kayit.birim = 0;
        sakla();
        cetveliAc();
      });
      d.prepend(atkiResmi(boy));
    }
  }

  function cetveliAc() {
    const boy = kayit.atki;
    if (!boy) return;
    const son = boy === 'kisa' ? 2 : 4;
    panel.replaceChildren();
    const tezgah = document.createElement('div');
    tezgah.className = 'do-olcum';
    tezgah.append(atkiResmi(boy));
    const cetvel = document.createElement('div');
    cetvel.className = 'do-cetvel';
    cetvel.setAttribute('role', 'group');
    cetvel.setAttribute('aria-label', cevir('Eşit ölçüler', 'Equal units'));
    const hucreler: HTMLButtonElement[] = [];
    tezgah.append(cetvel);
    const tuslar = document.createElement('div');
    tuslar.className = 'do-atki-tuslar';
    panel.append(tezgah, tuslar);

    function guncelle() {
      const dolu = kayit.birim;
      istek.textContent = dolu === son
        ? cevir('Atkın ' + son + ' ölçü uzunluğunda!', 'Your scarf is ' + son + ' units long!')
        : cevir('Sıradaki parçayı tak', 'Add the next piece');
      hucreler.forEach((h, i) => {
        h.classList.toggle('dolu', i < dolu);
        h.classList.toggle('sirada', i === dolu && i < son);
        h.disabled = i !== dolu || i >= son;
        h.textContent = i < dolu ? String(i + 1) : i === dolu && i < son ? '+' : '';
      });
      geri.disabled = dolu === 0;
      degistir.hidden = dolu !== son;
      ileri.hidden = dolu !== son;
    }
    for (let i = 0; i < 4; i++) {
      const hucre = dugme(cetvel, '', () => {
        if (i !== kayit.birim || i >= son) return;
        kayit.birim++;
        sakla();
        oyunSesi(kayit.birim === son ? 'birles' : 'miknatis');
        guncelle();
      });
      hucre.setAttribute('aria-label', cevir((i + 1) + '. ölçü', 'Unit ' + (i + 1)));
      // Kısa atkının bittiği çizgiden sonra cetvel de biter. Her hücreyi aynı genişlikte tut.
      hucre.style.visibility = i < son ? 'visible' : 'hidden';
      hucreler.push(hucre);
    }
    const geri = dugme(tuslar, '', () => {
      if (!kayit.birim) return;
      kayit.birim--;
      sakla();
      guncelle();
    });
    geri.className = 'do-geri-al';
    geri.innerHTML = CIZIM.geriAl;
    geri.setAttribute('aria-label', cevir('Son parçayı geri al', 'Remove the last piece'));
    const degistir = dugme(tuslar, cevir('Öteki atkı', 'Other scarf'), () => {
      kayit.atki = boy === 'kisa' ? 'uzun' : 'kisa';
      kayit.birim = 0;
      sakla();
      cetveliAc();
    });
    degistir.className = 'od-genis od-pembe';
    const ileri = dugme(tuslar, cevir('Bitir', 'Finish'), bitir);
    ileri.className = 'od-genis';
    ileri.insertAdjacentHTML('afterbegin', ISARET.onay);
    guncelle();
  }
  if (kayit.atki) cetveliAc(); else atkiniSec();
}
