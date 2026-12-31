import { KLINIK_GENIS, odaOlcegi } from './veri';
import { SAHNE, type Yas } from '../vaka/veri';
import { cevirUyarisi } from '../vaka-kit/cevir-uyarisi';
import { EV_DUGMESI, YENIDEN_DUGMESI } from '../vaka-kit/dugme';
import { cevir } from '../../../src/dil/tercih';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { anaMenuyeDon } from '../../../src/uygulama';
import logo from '../../../assets/uygulama/logo-minkino-asil.webp?url';
import './klinik.css';

// Oda için Dikenli Pati sahnesinin tamamını indirmeden aynı yaş gruplarını seç.
export function klinikYasi(): Yas {
  const y = new URLSearchParams(location.search).get('yas');
  if (y === '2-3' || y === '4' || y === '5+') return y;
  const m = menuYasiOku();
  return m === 2 || m === 3 ? '2-3' : m === 4 ? '4' : '5+';
}

/** Açılıştaki sabit resim ve canlı oda aynı kameradan görünür.
 * Lavabo x=-77'de başlar. İki tarafta 108 birimle dolaplar da kadraja girer. */
export function odayiYerlestir(kok: HTMLElement, sahne: HTMLElement) {
  const en = kok.clientWidth || innerWidth, boy = kok.clientHeight || innerHeight;
  const o = odaOlcegi(en, boy, { genislik: SAHNE.g + 216, pay: 18 });
  sahne.style.transform = `translate(${o.sol}px, ${o.ust}px) scale(${o.s})`;
  // Arka çizimde zemin y=542'de, asıl odada y=624'te. İki çizgiyi ayırmadan
  // üst ve alt boşluğu kaplayan en küçük eş oranlı büyütmeyi seç.
  const ust = o.ust / o.s;
  const carpan = Math.max(KLINIK_GENIS[0] / 1536, en / o.s / 1536, (624 + ust) / 542, (SAHNE.y - 624 + ust) / (1024 - 542));
  sahne.style.setProperty('--kl-cevre-en', Math.ceil(1536 * carpan) + 'px');
  return o;
}

/** Ev daha ilk andan çalışır. Ağ yavaşsa perde arkasında yükleme sürer. */
export function acilisGoster(kok: HTMLElement): HTMLButtonElement {
  const mevcut = kok.querySelector<HTMLButtonElement>(':scope > .vk-geri');
  if (mevcut && kok.querySelector(':scope > .kl-acilis')) return mevcut;
  kok.dataset.oyun = 'klinik';
  cevirUyarisi(kok);
  const geri = document.createElement('button');
  geri.type = 'button';
  geri.className = 'vk-geri';
  geri.setAttribute('aria-label', cevir('Geri', 'Back'));
  geri.innerHTML = EV_DUGMESI;
  geri.onclick = () => anaMenuyeDon();

  const sahne = document.createElement('div');
  sahne.className = 'kl-acilis';
  const perde = document.createElement('div');
  perde.className = 'kl-yukleniyor';
  const amblem = new Image();
  amblem.alt = 'Minkino';
  amblem.src = logo;
  const yeniden = document.createElement('button');
  yeniden.type = 'button';
  yeniden.hidden = true;
  yeniden.setAttribute('aria-label', cevir('Yeniden dene', 'Try again'));
  yeniden.innerHTML = YENIDEN_DUGMESI;
  yeniden.onclick = () => location.reload();
  perde.append(amblem, yeniden);
  sahne.append(perde);
  kok.prepend(sahne, geri);
  const boyutla = () => odayiYerlestir(kok, sahne);
  boyutla();
  const hata = () => { yeniden.hidden = false; };
  const gecikme = window.setTimeout(hata, 9000);
  addEventListener('resize', boyutla);
  kok.addEventListener('kl-yukleme-hatasi', hata);
  kok.addEventListener('kl-gorundu', () => {
    clearTimeout(gecikme);
    removeEventListener('resize', boyutla);
    kok.removeEventListener('kl-yukleme-hatasi', hata);
    sahne.remove();
  }, { once: true });
  return geri;
}

export function acilisHatasi(kok: HTMLElement): void {
  kok.dispatchEvent(new Event('kl-yukleme-hatasi'));
}

