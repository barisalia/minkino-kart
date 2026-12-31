import { kilitli } from '../../src/engine/erisim';
import { anaMenuyeDon } from '../../src/uygulama';
import { sayfaAcildi } from '../../src/ui/gecis';
import evResmi from '../../assets/ortak/dugme/ev.webp';
import yenidenResmi from '../../assets/ortak/dugme/yeniden-dene.webp';
import { ingilizce } from '../../src/dil/tercih';
import { muzikMetni } from './dil';
import { canliDugmeleriBagla } from '../../src/ui/canli-dugme';
import './oda.css';

const oda = document.querySelector<HTMLElement>('#oda')!;
document.documentElement.lang = ingilizce() ? 'en' : 'tr';
document.title = muzikMetni('Müzik Odası') + ' · Minkino';
for(const bolge of [oda,...oda.querySelectorAll('[aria-label]')]){
  bolge.setAttribute('aria-label',muzikMetni(bolge.getAttribute('aria-label')!));
}
async function basla() {
  if (kilitli('muzik-odasi')) {
    canliDugmeleriBagla();
    oda.replaceChildren();
    oda.dataset.durum = 'kilitli';
    const katman = document.createElement('div');
    katman.className = 'mk-kok mk-kilit-katmani';
    document.body.append(katman);
    sayfaAcildi();
    try {
      const [, ekran] = await Promise.all([import('../../src/abonelik/kilit'), import('../../src/abonelik/ekran')]);
      if (await ekran.kilitliIcerik(katman) && !kilitli('muzik-odasi')) return location.reload();
    } finally { katman.remove(); }
    return anaMenuyeDon();
  }
  const { oyunuAc } = await import('./oyun');
  await oyunuAc(oda);
  sayfaAcildi();
  requestAnimationFrame(() => canliDugmeleriBagla());
}

void basla().catch(hata => {
  console.error('Müzik Odası yüklenemedi', hata);
  sayfaAcildi();
  const geri = document.createElement('button');
  geri.className = 'oda-aleti';
  geri.innerHTML = `<img draggable="false" alt="" src="${evResmi}">`;
  geri.setAttribute('aria-label',muzikMetni('Ana menü'));
  geri.onclick = anaMenuyeDon;
  const tekrar = document.createElement('button');
  tekrar.className = 'oda-aleti';
  tekrar.innerHTML = `<img draggable="false" alt="" src="${yenidenResmi}">`;
  tekrar.setAttribute('aria-label',muzikMetni('Yeniden yükle'));
  tekrar.onclick = () => location.reload();
  oda.classList.add('yenile');
  oda.replaceChildren(geri,tekrar);
});
