import { h } from '../../../src/ui/dom';
import { DUGME, cizim, dugme, hareket, ipucuKur, kisi, salla } from '../kit';
import { konusmaDuyulur } from '../ses';
import type { Ifade } from '../icerik2';
import { yasam, type AdimKurucu } from './ortak';
import { hedefeSurukle } from './vapur-surukle';
import { manavTorbasi } from './manav-torba';
import './manav.css';

export const manavKur: AdimKurucu<'tarif'> = (b, a) => {
  const y = yasam();
  const sahne = h('section.ing-manav', { 'aria-label': 'Manav' });
  const raf = h('div.ing-manav-raf');
  const { torba, koy } = manavTorbasi();
  const yazi = h('strong', { 'aria-live': 'polite' });
  const ipucu = h('span.ing-manav-ipucu');
  const musteri = kisi('polly', 'ing-manav-polly', ['sevin']);
  let tur = 0, hata = 0, hazir = false;
  let suruklemeler: (() => void)[] = [];
  const hedef = () => a.sorular[tur].hedef;
  function dinlet(yavas = false) {
    if (!hazir) return;
    if (!konusmaDuyulur()) resmiGoster();
    const f = hedef();
    void y.soyle(yavas && f.yavas ? f.yavas : f.ses);
  }
  const tekrar = dugme('ing-manav-ses', 'Siparişi yeniden dinle', () => dinlet(), h('span', { html: DUGME.hoparlor }));
  const yavas = dugme('ing-manav-yavas', 'Siparişi yavaş dinle', () => dinlet(true), h('span', { html: DUGME.yavas }));
  const balon = h('div.ing-manav-balon', {}, ipucu, yazi, tekrar, yavas);
  sahne.append(cizim('oyun/manav/tezgah')!, musteri, balon, raf, torba);
  b.alan.replaceChildren(sahne);
  b.tekrarla(dinlet);

  function resmiGoster() { ipucu.replaceChildren(cizim('kelime/' + hedef().g.k)!); }
  function kilitle(deger: boolean) {
    hazir = !deger;
    sahne.dataset.hazir = String(hazir);
    for (const d of raf.querySelectorAll('button')) d.setAttribute('aria-disabled', String(deger));
  }
  async function siparis() {
    suruklemeler.forEach(birak => birak());
    suruklemeler = [];
    const soru = a.sorular[tur];
    hata = 0;
    yazi.textContent = soru.hedef.en;
    ipucu.replaceChildren();
    if (b.yas === '2-3' || !konusmaDuyulur()) resmiGoster();
    raf.replaceChildren(...soru.secenekler.map(f => {
      const d = dugme('ing-manav-urun', f.g.k!, () => void sec(f, d), cizim('kelime/' + f.g.k));
      suruklemeler.push(hedefeSurukle(d, torba, sahne, fark => void sec(f, d, fark)));
      return d;
    }));
    kilitle(true);
    if (!(await y.soyle(soru.hedef.ses))) return;
    kilitle(false);
    ipucuKur(() => (hazir ? raf.children[soru.secenekler.findIndex(f => f.id === soru.hedef.id)] as HTMLElement : null), 5000, () => { hata ||= 1; });
  }
  async function sec(f: Ifade, d: HTMLButtonElement, fark = { x: 0, y: 0 }) {
    if (!hazir) return;
    kilitle(true);
    if (f.id !== hedef().id) {
      if (hata++ === 0) b.hata();
      salla(d);
      if (hata >= 2 || !konusmaDuyulur()) resmiGoster();
      if (await y.soyle('en/w-' + f.g.k, hedef().ses)) kilitle(false);
      return;
    }
    ipucuKur(undefined);
    const ad = f.g.k!;
    const kaynak = d.querySelector('img')!.getBoundingClientRect();
    koy(ad, kaynak, fark);
    if (!(await y.soyle('en/w-' + ad)) || !(await y.dur(570))) return;
    if (++tur < a.sorular.length) { void siparis(); return; }
    sahne.classList.add('ing-manav-teslim');
    yazi.textContent = 'Thank you!';
    ipucu.replaceChildren();
    void hareket('polly', 'sevin');
    if ((await y.soyle('en/g-thank-you')) && await y.dur(750)) b.bitti();
  }
  void siparis();
  return () => { suruklemeler.forEach(birak => birak()); y.kapat(); };
};
