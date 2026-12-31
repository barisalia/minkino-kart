import { h } from '../../../src/ui/dom';
import { kelimeBul, soru } from '../icerik';
import { DUGME, SUS, cizim, dugme, kareleriHazirla, kareZipla, kisi, salla } from '../kit';
import { efektCal, efektDuyulur, konusmaDuyulur, sus, tik } from '../ses';
import { yasam, type AdimKurucu } from './ortak';
import { figur } from './vapur-hareket';
import './sesli-kutu.css';

const isim = (id: string) => kelimeBul(id)!;
const soz = (id: string) => 'en/w-' + id;

function kutuResmi() {
  return h('span.ing-sk-kutu', {}, cizim('kapak/kutu-govde', 'ing-sk-govde'),
    h('span.ing-sk-ic'), cizim('kapak/kutu-kapak', 'ing-sk-kapak'));
}

export const sesliKutuKur: AdimKurucu<'seslikutu'> = (b, a) => {
  const y = yasam();
  const alan = h('section.ing-sesli-kutu', { 'aria-label': 'Kim bu?' });
  const durum = h('strong', { lang: 'en', 'aria-live': 'polite' });
  const ipucu = h('span.ing-sk-ipucu');
  const pano = dugme('ing-sk-pano', 'Soruyu yeniden dinle', () => { if (etkin) void sor(true); },
    h('span.ing-sk-simge', { html: SUS.hoparlor }), durum, ipucu);
  const sahne = h('div.ing-sk-orta');
  const sira = h('div.ing-sk-sira');
  const izler = h('div.ing-sk-izler', { 'aria-label': 'Bulunan hayvanlar' });
  for (const t of a.turlar) izler.append(h('i', { 'data-iz': t.hedef }));
  alan.append(cizim('sahne/ciftlik', 'ing-sk-fon')!, kisi('polly', 'ing-sk-polly', []), pano, sahne, sira, izler);
  b.alan.replaceChildren(alan);

  let no = 0, etkin = false, hata = 0, yardim = false;
  const tur = () => a.turlar[no];
  const gorselIpucu = () => { yardim = true; ipucu.replaceChildren(figur(tur().hedef)); };
  const duyuluyor = new Set<string>();
  const kutular = new Map<string, HTMLElement>();
  function kutuAc(kutu: HTMLElement, id: string) {
    const ic = kutu.querySelector<HTMLElement>('.ing-sk-ic')!;
    ic.replaceChildren(figur(id));
    kutu.classList.add('acik');
    void kareZipla(ic, isim(id));
  }
  function hazir(deger: boolean) {
    etkin = deger;
    alan.dataset.hazir = String(deger);
    pano.setAttribute('aria-disabled', String(!deger));
    for (const d of sira.querySelectorAll('button')) d.setAttribute('aria-disabled', String(!deger));
  }

  async function sor(yavas = false) {
    const t = tur(), id = t.hedef;
    const guncel = y.yeniAkis();
    kutular.forEach(k => k.classList.remove('sesli','onizle'));
    if (t.kutudanBul) {
      if (!konusmaDuyulur()) gorselIpucu();
      if (!(await y.soyle(yavas ? soz(id) + '-yavas' : 'en/q-' + id)) || !guncel()) return;
      if (no === 1 && !duyuluyor.size) {
        alan.classList.add('ing-sk-dinlemeyi-goster');
        await y.soyle('en/g-listen');
      }
    } else {
      if (!konusmaDuyulur() && !efektDuyulur()) gorselIpucu();
      if (!(await y.soyle('en/g-who-is-it')) || !guncel()) return;
      const kutu = sahne.querySelector('.ing-sk-kutu');
      kutu?.classList.add('sesli');
      if (efektDuyulur()) await efektCal('efekt/' + id);
      if (!guncel()) return;
      kutu?.classList.remove('sesli');
      if (b.yas === '2-3' || yavas || !efektDuyulur()) await y.soyle(soz(id) + (yavas ? '-yavas' : ''));
    }
  }

  async function kutuyuDinle(id: string, kutu: HTMLElement) {
    if (!etkin) return;
    const guncel = y.yeniAkis();
    sus();
    alan.classList.remove('ing-sk-dinlemeyi-goster');
    kutular.forEach(k => k.classList.remove('sesli', 'onizle'));
    kutu.classList.add('sesli');
    duyuluyor.add(id);
    if (efektDuyulur()) await efektCal('efekt/' + id);
    else if (konusmaDuyulur()) await y.soyle(soz(id));
    else {
      yardim = true;
      kutu.querySelector('.ing-sk-ic')!.replaceChildren(figur(id));
      kutu.classList.add('onizle');
      await y.dur(1050);
    }
    if (guncel()) kutu.classList.remove('sesli', 'onizle');
  }

  function kur() {
    const t = tur();
    hata = 0; yardim = false;
    duyuluyor.clear(); kutular.clear();
    alan.classList.remove('ing-sk-dinlemeyi-goster');
    ipucu.replaceChildren(); sira.replaceChildren(); sahne.replaceChildren();
    alan.dataset.tur = t.kutudanBul ? 'kutular' : 'resimler';
    durum.textContent = t.kutudanBul ? soru(isim(t.hedef)) : 'Who is it?';
    kareleriHazirla(t.hayvanlar.map(isim));
    if (!t.kutudanBul) {
      const kutu = kutuResmi();
      sahne.append(dugme('ing-sk-tek', 'Kutudaki sesi yeniden dinle', () => { if (etkin) void sor(true); }, kutu));
      for (const id of t.hayvanlar) {
        const d = dugme('ing-sk-hayvan', isim(id).en, () => void sec(id, d), figur(id));
        d.dataset.hayvan = id;
        sira.append(d);
      }
    } else {
      t.hayvanlar.forEach((id, i) => {
        const yer = i === 0 ? 'Soldaki' : i === t.hayvanlar.length - 1 ? 'Sağdaki' : 'Ortadaki';
        const kutu = kutuResmi();
        const ac = dugme('ing-sk-ac', yer + ' kutuyu aç', () => void sec(id, ac), kutu);
        const dinle = dugme('ing-sk-dinle', yer + ' kutunun sesini dinle', () => void kutuyuDinle(id,kutu),
          h('span', { html: DUGME.hoparlor }));
        const durak = h('div.ing-sk-durak', {}, ac, dinle);
        kutular.set(id,kutu); sira.append(durak);
      });
    }
    hazir(true);
    void sor();
  }

  async function sec(id: string, d: HTMLButtonElement) {
    if (!etkin) return;
    hazir(false);
    y.yeniAkis(); sus();
    alan.classList.remove('ing-sk-dinlemeyi-goster');
    sahne.querySelector('.ing-sk-kutu')?.classList.remove('sesli');
    const t = tur();
    const kutu = kutular.get(id) ?? sahne.querySelector<HTMLElement>('.ing-sk-kutu')!;
    kutular.forEach(k => k.classList.remove('sesli','onizle'));
    if (id !== t.hedef) {
      if (hata++ === 0) b.hata();
      salla(d);
      if (t.kutudanBul) kutuAc(kutu,id);
      if (!(await y.soyle(soz(id))) || !(await y.dur(180))) return;
      kutu.classList.remove('acik');
      if (hata >= 2) gorselIpucu();
      hazir(true);
      void sor();
      return;
    }
    // Dinlemeden rastgele açılan bir sandık bağımsız İngilizce cevabı sayılmaz.
    if (t.kutudanBul && duyuluyor.has(id) && (hata || !yardim)) b.cevap(id,!hata);
    kutuAc(kutu,id);
    durum.textContent = isim(id).en;
    ipucu.replaceChildren();
    tik.yapis();
    if (!(await y.dur(240)) || !(await y.soyle(soz(id)))) return;
    izler.children[no].replaceChildren(figur(id));
    if (!(await y.dur(540))) return;
    if (++no === a.turlar.length) { b.bitti(); return; }
    kur();
  }
  b.tekrarla(() => { if (etkin) void sor(true); });
  kur();
  return () => { y.kapat(); sus(); };
};
