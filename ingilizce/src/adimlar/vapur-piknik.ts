import { h } from '../../../src/ui/dom';
import { DUGME, cizim, dugme, ipucuKur } from '../kit';
import { karistir } from '../plan';
import { konusmaDuyulur, tik } from '../ses';
import { figur, sevin, yolcuAtla } from './vapur-hareket';
import type { AdimBaglami, Yasam } from './ortak';

/** Son vapur gerçekten karşı kıyıya yanaşır. Çocuk binen yolcuları bu kez biletsiz hatırlar. */
export async function piknik(y: Yasam, b: AdimBaglami, sahne: HTMLElement, tekne: HTMLElement, yolcular: string[], sorulacak: string[]) {
  const kiyidakiler = h('div.ing-vapur-rihtim.ing-piknik-yolcular');
  const durum = h('strong', { 'aria-live': 'polite' }, 'Piknik adasına geldik!');
  const sorular = h('div.ing-piknik-secimler');
  const pano = h('div.ing-piknik-pano', {}, durum, sorular);
  const secenekler = karistir(yolcular, Math.random);
  let etkin = false, hata = false, ipucu = false, tur = 0;
  const hedef = () => sorulacak[tur];
  const istasyon = new Map<string, HTMLElement>();
  const cagri = () => b.yas === '2-3' || ipucu ? 'en/q-' + hedef() : 'en/g-whats-missing';
  const gorunurIpucu = () => {
    const yer = istasyon.get(hedef());
    if (yer && !konusmaDuyulur()) {
      ipucu = true;
      yer.classList.add('ing-piknik-golge');
    }
  };
  const tekrar = () => { if (etkin) { gorunurIpucu(); void y.soyle(cagri()); } };
  b.tekrarla(tekrar);
  const yardim = dugme('ing-piknik-ipucu', konusmaDuyulur() ? 'Hayvanın İngilizce adını dinle' : 'Hayvanın gölgesini göster', () => {
    if (!etkin) return;
    ipucu = true;
    gorunurIpucu();
    void y.soyle('en/w-' + hedef());
  }, h('span', { 'aria-hidden': 'true', html: DUGME.ipucu }), h('small', {}, 'İpucu'));
  pano.append(yardim);
  // Kıyı görüntüsü, yolcular ve su yerinde kalsın. Yalnızca geride kalan iskeleyi kaldır.
  sahne.querySelectorAll('.ing-vapur-fon,.ing-vapur-gecit,.ing-vapur-rihtim,.ing-vapur-pano,.ing-vapur-seferler').forEach(el => el.remove());
  tekne.classList.remove('aciliyor');
  sahne.dataset.asama = 'varis';
  sahne.querySelector('.ing-vapur-karsi')!.className = 'ing-vapur-fon';
  sahne.append(kiyidakiler, pano);
  tekne.classList.add('yanasiyor');
  if (!(await y.dur(1100))) return;
  tekne.classList.remove('yanasiyor');
  for (const id of yolcular) {
    const yer = h('div.ing-vapur-hayvan', { 'data-piknik': id }, figur(id));
    yer.style.visibility = 'hidden';
    kiyidakiler.append(yer);
    istasyon.set(id, yer);
  }
  for (const id of yolcular) {
    const koltuk = tekne.querySelector<HTMLElement>('[data-yolcu="' + id + '"]')!;
    if (!(await yolcuAtla(y, id, koltuk, istasyon.get(id)!, undefined, tekne))) return;
  }
  // hepsi kıyıda: sırayla sevinirler
  await Promise.all(yolcular.map(async (id, i) => { if (await y.dur(i * 130)) await sevin(y, id, istasyon.get(id)!); }));
  if (!y.acik) return;
  async function soru() {
    etkin = false;
    hata = false; ipucu = false;
    sorular.replaceChildren();
    sahne.dataset.asama = 'gozlem';
    durum.textContent = 'Yolculara bak';
    if (tur === 0 && !(await y.soyle('tr/c-eksik-giris'))) return;
    if (!(await y.dur(tur ? 1100 : 450))) return;
    const yer = istasyon.get(hedef())!;
    yer.classList.add('kayip');
    durum.textContent = 'Kim eksik?';
    for (const id of secenekler) {
      const dug = dugme('ing-piknik-bilet', id, () => void sec(id), cizim('kelime/' + id));
      dug.dataset.bilet = id;
      sorular.append(dug);
    }
    if (!(await y.soyle(cagri()))) return;
    etkin = true;
    sahne.dataset.asama = 'hatirla';
    goster();
  }
  const goster = () => ipucuKur(() => (etkin ? sorular.querySelector(`[data-bilet="${hedef()}"]`) : null), 5000, () => { ipucu = true; });
  async function sec(id: string) {
    if (!etkin) return;
    etkin = false;
    sahne.dataset.asama = 'kontrol';
    if (id !== hedef()) {
      if (!hata) b.hata();
      hata = true;
      if (!(await y.soyle('en/w-' + id, 'en/q-' + hedef()))) return;
      ipucu = true;
      etkin = true; sahne.dataset.asama = 'hatirla';
      return;
    }
    ipucuKur(undefined);
    if (hata || !ipucu) b.cevap(id, !hata);
    istasyon.get(id)!.classList.remove('kayip', 'ing-piknik-golge');
    durum.textContent = id;
    tik.nota(tur + 2);
    if (!(await y.soyle('en/w-' + id)) || !(await y.dur(550))) return;
    if (++tur < sorulacak.length) { void soru(); return; }
    b.bitti();
  }
  void soru();
}
