/** "Oyun hazırlanıyor" ekranı: oyunun kapağı soluk başlar, indikçe soldan sağa renklenir. Yalnız inmemiş oyun açılınca yüklenir. */
import './oyun-paketi.css';
import { ortak } from '../dil/ortak';
import { ingilizce } from '../dil/tercih';
import { h } from '../ui/dom';
import { yuvarlakDugme } from '../ui/ortak';
import { CIZIM } from '../ui/ortak-dugme';
import { paketYazisi, type PaketDurumu, type PaketOrtami, type PaketOyunu } from './oyun-paketi';
import pati from '../../assets/uygulama/oyun-kapaklari/pati.webp?url';
import sef from '../../assets/uygulama/oyun-kapaklari/sef.webp?url';
import doktor from '../../assets/uygulama/oyun-kapaklari/doktor.webp?url';

const cevir = (s: string) => (ingilizce() ? (ortak[s] ?? s) : s);
const KAPAK: Record<PaketOyunu, string> = { pati, sef, doktor };

export function hazirlaniyor(o: Pick<PaketOrtami, 'menuye'>, oyun: PaketOyunu, yeniden: () => void) {
  const baslik = h('h1.op-baslik', { 'aria-live': 'polite' });
  const aciklama = h('p.op-aciklama');
  const dugme = h('button.od-genis.op-dugme', { type: 'button' });
  dugme.addEventListener('click', yeniden);
  const kapak = h('div.op-kapak', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': cevir('Oyun hazırlanıyor') },
    h('img.op-soluk', { src: KAPAK[oyun], alt: '' }), h('img.op-renkli', { src: KAPAK[oyun], alt: '' }));
  document.body.append(h('div.mk-kok.op-perde', {}, yuvarlakDugme(CIZIM.geri, cevir('Geri'), o.menuye, 'op-geri'), h('div.op-ic', {}, kapak, baslik, aciklama, dugme)));
  let enCok = 0;
  return {
    yuzde: () => enCok,
    koy(d: PaketDurumu) {
      enCok = Math.max(enCok, d.yuzde); // geri gitmez: yeniden denemede kaldığı yerden sürer
      const y = paketYazisi(d);
      baslik.textContent = cevir(y.baslik);
      aciklama.textContent = cevir(y.aciklama);
      dugme.textContent = y.dugme ? cevir(y.dugme) : '';
      dugme.hidden = !y.dugme;
      kapak.classList.toggle('bekliyor', !!y.dugme);
      kapak.style.setProperty('--dolu', `${enCok}%`);
      kapak.setAttribute('aria-valuenow', String(enCok));
    },
  };
}
