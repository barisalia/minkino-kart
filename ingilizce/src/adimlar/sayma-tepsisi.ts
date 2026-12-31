import { h } from '../../../src/ui/dom';
import { kelimeBul, SAYI_KELIMELERI } from '../icerik';
import type { Ifade } from '../icerik2';
import { cizim, dugme, isaret, simgeDugme, ziplat } from '../kit';
import { konus, sesHazirla, sus, tik } from '../ses';
import './sayma-tepsisi.css';

/** Çocuk makinede kurduğu cümlenin pullarını kendi seçtiği sırayla sayar. */
export function saymaTepsisi(kok: HTMLElement, ifade: Ifade, kaynak: HTMLButtonElement) {
  const adet = ifade.g.adet!, nesne = ifade.g.k!;
  const sozcuk = kelimeBul(nesne);
  const sesler = SAYI_KELIMELERI.slice(0, adet).map(id => 'en/w-' + id);
  sesHazirla([ifade.ses, ...sesler]);
  const panel = h('dialog.ing-sayim', { 'aria-label': ifade.tr });
  const sayac = h('output.ing-sayim-sayac', { 'aria-live':'polite' }, '0 / ' + adet);
  const pullar = h('div.ing-sayim-pullar');
  const govde = h('div.ing-sayim-tepsi', {}, h('div.ing-sayim-kap', {}, cizim('oyun/tepsi', 'ing-sayim-tepsi-resmi'), pullar));
  let nesil = 0, acik = true, toplam = 0, cumleBekliyor = false;
  let kuyruk: Promise<unknown> = Promise.resolve();
  const dinle = dugme('ing-sayim-cumle od-genis', 'Cümleyi yeniden dinle', () => {
    if (!acik || cumleBekliyor) return;
    cumleBekliyor = true;
    const bu = nesil;
    kuyruk = kuyruk.then(async () => {
      if (acik && bu === nesil) await konus(ifade.ses);
      if (bu === nesil) cumleBekliyor = false;
    });
  }, isaret('dinle'), ifade.en);
  const kapat = () => {
    if (!acik) return;
    acik = false; nesil++; sus(); panel.close(); panel.remove();
    if (kaynak.isConnected) kaynak.focus({preventScroll:true});
  };
  const geri = simgeDugme('kapat','Tepsiyi kapat',kapat,'ing-sayim-kapat');
  const tekrarla = dugme('ing-sayim-tekrar od-genis od-pembe', 'Pulları yeniden say', () => {
    nesil++; sus(); toplam=0; cumleBekliyor=false; kuyruk=Promise.resolve(); sayac.value='0 / '+adet;
    pullar.querySelectorAll('button').forEach(d => {
      delete d.dataset.sayi;
      d.setAttribute('aria-label', 'Sayılmamış ' + (sozcuk?.tr ?? nesne));
      d.classList.remove('duyuluyor','bekliyor');
      d.querySelector('b')!.textContent='';
    });
    tekrarla.hidden=true;
  }, 'Yeniden say');
  tekrarla.hidden = true;
  for (let i=0; i<adet; i++) {
    const damga=h('b',{'aria-hidden':'true'});
    const pul = dugme('ing-sayim-pul', 'Sayılmamış ' + (sozcuk?.tr ?? nesne), () => {
      if (!acik || pul.classList.contains('bekliyor')) return;
      const yeni = !pul.dataset.sayi;
      const n = yeni ? ++toplam : Number(pul.dataset.sayi);
      pul.dataset.sayi = String(n);
      pul.classList.add('bekliyor');
      tik.dokun();
      const bu = nesil;
      kuyruk= kuyruk.then(async()=>{
        if (!acik || bu!==nesil) return;
        pul.classList.add('duyuluyor'); damga.textContent=String(n);
        pul.setAttribute('aria-label', n + ', yeniden dinle');
        if(yeni) sayac.value = n+' / '+adet;
        void ziplat(pul,sozcuk);
        await konus(sesler[n-1]);
        if (!acik || bu!==nesil) return;
        pul.classList.remove('duyuluyor','bekliyor');
        if (yeni && n===adet) { tekrarla.hidden=false; await konus(ifade.ses); }
      });
    }, cizim('kelime/'+nesne), damga);
    pullar.append(pul);
  }
  panel.append(h('div.ing-sayim-kart',{},h('header',{},dinle,sayac,geri),govde,tekrarla));
  panel.addEventListener('cancel',e=>{e.preventDefault();kapat();});
  panel.addEventListener('click',e=>{if(e.target===panel)kapat();});
  kok.append(panel);
  panel.showModal();
  dinle.focus({preventScroll:true});
  void konus(ifade.ses);
  return kapat;
}
