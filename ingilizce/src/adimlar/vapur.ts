import { h } from '../../../src/ui/dom';
import { kelimeBul } from '../icerik';
import { DUGME, cizim, dugme, ipucuKur, kisi } from '../kit';
import { konusmaDuyulur, tik } from '../ses';
import { figur, poz, sonSeferSuyu, yolcuAtla } from './vapur-hareket';
import { hedefeSurukle } from './vapur-surukle';
import { piknik } from './vapur-piknik';
import { yasam, type AdimKurucu } from './ortak';
import './vapur.css';

type Asama = 'tanisma' | 'anons' | 'secim' | 'binis' | 'seyir';
const kelime = (id: string) => 'en/w-' + id;

export const vapurKur: AdimKurucu<'vapur'> = (b, a) => {
  const y = yasam();
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sahne = h('section.ing-vapur', { 'aria-label': 'Hayvan Vapuru' });
  const tekne = h('div.ing-vapur-tekne');
  const govde = cizim('oyun/vapur/vapur')!;
  const yolcular = h('div.ing-vapur-yolcular');
  const pencere = h('div.ing-vapur-kaptan', {}, kisi('polly', '', []));
  const dalga = cizim('oyun/vapur/iz', 'ing-vapur-dalga')!;
  tekne.append(dalga, yolcular, govde, pencere);
  const rihtim = h('div.ing-vapur-rihtim');
  const durum = h('span.ing-vapur-soz', { 'aria-live': 'polite' });
  const biletler = h('div.ing-vapur-biletler');
  const pano = h('div.ing-vapur-pano', {}, durum, biletler);
  const asamalar = h('div.ing-vapur-seferler', { 'aria-label': 'Seferler' });
  const fon = cizim('oyun/vapur/iskele', 'ing-vapur-fon')!;
  sahne.append(fon, tekne, rihtim, pano, asamalar);
  b.alan.append(sahne);

  const tanidik = new Set<string>();
  let no = 0, sira = 0, yardim = false, hata = false;
  let asama: Asama = 'tanisma';
  let tasimalar: (() => void)[] = [];
  let secimler = new Map<string, HTMLButtonElement>();
  const sefer = () => a.seferler[no];
  const sonSefer = () => no === a.seferler.length - 1;
  const aktif = () => sefer().bilet[sira];
  function degistir(yeni: Asama) {
    asama = yeni;
    sahne.dataset.asama = yeni;
    if (yeni !== 'secim') tasimalar.forEach(birak => birak());
    // bekleyen çocuğa el biletteki hayvanı gösterir
    ipucuKur(yeni === 'secim' ? () => secimler.get(aktif()) : undefined, 5000, () => { yardim = true; });
    secimler.forEach(el => { el.disabled = yeni !== 'secim' || el.hidden; });
  }
  function adiniYaz(id: string) {
    const w = kelimeBul(id);
    durum.replaceChildren(h('strong', { lang: 'en' }, w?.en ?? id));
    if (w) durum.append(h('small', { lang: 'tr' }, w.tr));
  }
  function biletCiz(goster: boolean) {
    biletler.replaceChildren(...sefer().bilet.map((id, i) => {
      const yuva = h('span.ing-vapur-bilet', { 'aria-label': (i + 1) + '. yolcu' });
      yuva.classList.toggle('tamam', i < sira);
      yuva.classList.toggle('sirada', i === sira);
      if (goster || !konusmaDuyulur() || i < sira) {
        yuva.append(cizim('kelime/' + id)!);
        if (i >= sira) gosterilenBiletler.add(i);
      }
      else yuva.textContent = '•'.repeat(i + 1);
      return yuva;
    }));
  }
  const ipucu = dugme('ing-vapur-yardim', 'Biletteki hayvanı göster', () => {
    if (asama !== 'secim') return;
    yardim = true;
    biletCiz(true);
    void anons();
  }, h('span', { 'aria-hidden': 'true', html: DUGME.goz }), h('small', {}, 'Bilete bak'));
  pano.append(ipucu);

  async function anons(yavas = false) {
    if (asama !== 'secim' && asama !== 'anons') return;
    degistir('anons');
    durum.textContent = sira ? 'Sıradaki yolcu?' : 'Kim biniyor?';
    const sesli = konusmaDuyulur();
    if (!sesli) { yardim = true; biletCiz(true); }
    const s = sefer();
    const liste = b.yas === '2-3' ? [aktif()] : s.bilet.slice(sira);
    for (const id of liste) {
      const i = s.bilet.indexOf(id);
      const yer = biletler.children[i];
      yer?.classList.add('duyuluyor');
      if (!(await y.soyle(kelime(id) + (yavas ? '-yavas' : '')))) return;
      if (!(await y.dur(180))) return;
      yer?.classList.remove('duyuluyor');
    }
    degistir('secim');
  }
  b.tekrarla(() => { if (asama === 'secim') void anons(true); });

  async function sec(id: string, tasima?: { x: number; y: number }) {
    if (asama !== 'secim') return;
    degistir('binis');
    const el = secimler.get(id)!;
    if (id !== aktif()) {
      if (!hata) b.hata();
      hata = true;
      el.classList.add('tanimlanan');
      adiniYaz(id);
      if (!(await y.soyle(kelime(id)))) return;
      el.classList.remove('tanimlanan');
      yardim = true;
      biletCiz(true);
      degistir('anons');
      await anons();
      return;
    }
    if (hata || (!yardim && !gosterilenBiletler.has(sira))) b.cevap(id, !hata);
    adiniYaz(id);
    const koltuk = h('div.ing-vapur-koltuk', {}, figur(id));
    koltuk.style.left = (sefer().bilet.length === 1 ? 58 : 32 + 53 * sira / (sefer().bilet.length - 1)) + '%';
    koltuk.dataset.yolcu = id;
    koltuk.style.visibility = 'hidden';
    yolcular.append(koltuk);
    tik.dokun();
    const [bindi] = await Promise.all([yolcuAtla(y, id, el, koltuk, tasima, tekne), y.soyle(kelime(id))]);
    if (!bindi || !y.acik) return;
    tik.yapis();
    sira++;
    hata = false;
    yardim = !konusmaDuyulur();
    biletCiz(b.yas === '2-3' || no === 0);
    if (sira < sefer().bilet.length) {
      if (b.yas === '2-3') { degistir('anons'); await anons(); }
      else { durum.textContent = 'Sıradaki yolcu?'; degistir('secim'); }
      return;
    }
    degistir('seyir');
    durum.textContent = 'Vapur kalkıyor!';
    tik.nota(2);
    if (!(await y.dur(450))) return;
    tekne.classList.add('aciliyor');
    if (!(await y.dur(sakin ? 250 : sonSefer() ? 2400 : 1900))) return;
    if (sonSefer()) { await piknik(y, b, sahne, tekne, sefer().bilet, a.piknikSorulari); return; }
    no++;
    void seferKur();
  }
  async function seferKur() {
    sira = 0; yardim = false; hata = false;
    gosterilenBiletler.clear();
    tekne.classList.remove('aciliyor');
    tekne.classList.add('yanasiyor');
    y.sonra(() => tekne.classList.remove('yanasiyor'), 1100);
    yolcular.replaceChildren();
    rihtim.replaceChildren();
    tasimalar.forEach(birak => birak());
    tasimalar = [];
    secimler = new Map();
    const s = sefer();
    const onYuklemeler: Promise<unknown>[] = [];
    if (sonSefer()) {
      sahne.classList.add('ing-vapur-son');
      const karsi = cizim('oyun/vapur/piknik', 'ing-vapur-karsi')!;
      sahne.insertBefore(karsi, tekne);
      onYuklemeler.push(karsi.decode().catch(() => {}));
    }
    sonSeferSuyu(tekne, sonSefer());
    for (const id of s.iskele) {
      for (let i = 0; i < 4; i++) {
        const kare = new Image(); kare.src = poz(id, i);
        onYuklemeler.push(kare.decode().catch(() => {}));
      }
      const el = dugme('ing-vapur-hayvan', id, () => void sec(id), figur(id));
      el.dataset.hayvan = id;
      el.classList.add('ing-vapur-nefes');
      el.style.setProperty('--nefes', -s.iskele.indexOf(id) * .7 + 's');
      tasimalar.push(hedefeSurukle(el, tekne, sahne, tasima => void sec(id, tasima)));
      rihtim.append(el);
      secimler.set(id, el);
    }
    asamalar.replaceChildren(...a.seferler.map((_, i) => h(i <= no ? 'i.dolu' : 'i')));
    asamalar.setAttribute('aria-label', (no + 1) + ' / ' + a.seferler.length + ' sefer');
    biletCiz(no === 0 || b.yas === '2-3');
    degistir('tanisma');
    durum.textContent = 'Yolcular iskelede';
    await Promise.all(onYuklemeler);
    if (!y.acik) return;
    for (const id of s.iskele.filter(id => !tanidik.has(id))) {
      tanidik.add(id);
      const el = secimler.get(id)!;
      el.classList.add('tanimlanan');
      adiniYaz(id);
      if (!(await y.soyle(kelime(id))) || !(await y.dur(180))) return;
      el.classList.remove('tanimlanan');
    }
    if (no === 0 && !(await y.soyle('tr/c-bul-giris'))) return;
    degistir('anons');
    await anons();
  }
  const gosterilenBiletler = new Set<number>();
  void seferKur();
  return () => { tasimalar.forEach(birak => birak()); y.kapat(); sahne.getAnimations({ subtree: true }).forEach(a => a.cancel()); };
};
