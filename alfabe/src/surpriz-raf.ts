// Türkçe 1.2 · Sürpriz rafı: günlük sürprizlerde gelen 20 küçük eşya (surpriz-raf-veri.ts). Ceren'in sınıfından ve günün
// sözcüğü bitince açılır. Tam ekran: raf bütün görünür, ekranın kalanında çizimin kendi duvarı ve zemini sürer.
// Kazanılan eşyalar raf çizgisine oturur; gelmeyenlerin gözü boştur. Az önce gelen eşya önceki ekrandaki yerinden
// (büyük, ortada) kendi gözüne uçar ve oturunca zıplar. Dokunulan eşya kendi hareketini yapar.
import { TEST_MODU } from '../../src/ui/dom';
import { SURPRIZ_CIZIMLERI, SURPRIZ_ESYALARI, SURPRIZ_YERLERI } from './surpriz-raf-veri';
import { parilti, pariltiIzi } from './cila';
import { oyunSesi } from './oyun-sesi';
import { azHareket } from './canlanma';
import './surpriz-raf.css';

const dosyalar = import.meta.glob<string>('../../assets/alfabe/surpriz/*.webp', { eager: true, query: '?url', import: 'default' });
export const surprizCizimi = (ad: string) => dosyalar['../../assets/alfabe/surpriz/' + ad + '.webp'];
const kapali = () => TEST_MODU && typeof location !== 'undefined' && new URLSearchParams(location.search).get('surpriz') === '0';
/** Günlük sürpriz ve raf açık mı: bütün çizimler yerindeyse (test kipinde ?surpriz=0 kapatır). */
export const surprizAcik = () => !kapali() && SURPRIZ_CIZIMLERI.every((a) => !!surprizCizimi(a));

export type Kutu = { left: number; top: number; width: number; height: number };
export type SurprizRafSecenek = {
  esyalar: readonly string[];
  /** Az önce gelen eşya ve önceki ekrandaki yeri: oradan rafa uçar. */
  yeni?: { id: string; yer?: Kutu };
  /** Adının kaydı olan eşyaya dokununca. */
  oku?: (ses: string) => void;
};

export function surprizRafKur(kok: HTMLElement, o: SurprizRafSecenek): () => void {
  const zemin = surprizCizimi('raf-zemin');
  const kazanilan = SURPRIZ_ESYALARI.filter((e) => o.esyalar.includes(e.id));
  kok.classList.add('sr-kap');
  kok.innerHTML = '<div class="sr-yan" style="background-image:url(' + zemin + ')"></div>' +
    '<div class="sr-sahne" role="group" aria-label="Sürpriz rafı: ' + kazanilan.length + ' / ' + SURPRIZ_ESYALARI.length + '">' +
    '<img class="sr-zemin" src="' + zemin + '" alt="" draggable="false">' +
    kazanilan.map((e) => '<button type="button" class="sr-esya" data-id="' + e.id + '" data-hareket="' + e.hareket + '" style="left:' + SURPRIZ_YERLERI[e.id].x + '%;top:' + SURPRIZ_YERLERI[e.id].y +
      '%" aria-label="' + e.ad + '"><img src="' + surprizCizimi(e.id) + '" alt="" draggable="false"></button>').join('') + '</div>';
  const zamanlar: number[] = [], sonra = (ms: number, f: () => void) => { zamanlar.push(window.setTimeout(f, ms)); };
  const oynat = (b: HTMLElement, sinif = 'sr-oyna') => { b.classList.remove('sr-oyna', 'sr-otur'); void b.offsetWidth; b.classList.add(sinif); };
  let sonDokunus = performance.now();
  kok.querySelectorAll<HTMLButtonElement>('.sr-esya').forEach((b) => {
    const e = SURPRIZ_ESYALARI.find((x) => x.id === b.dataset.id)!;
    b.onclick = () => {
      sonDokunus = performance.now();
      oynat(b); parilti(b, 6); oyunSesi(e.hareket === 'zipla' ? 'geri' : e.hareket === 'sallan' ? 'kagit' : 'zil');
      if (e.ses) o.oku?.(e.ses);
    };
  });

  // Kimse dokunmazken ara sıra bir eşya kendi hareketini yapar: raf donuk durmasın.
  const kipirda = () => {
    const hepsi = [...kok.querySelectorAll<HTMLElement>('.sr-esya:not(.sr-bekle)')];
    if (hepsi.length && !document.hidden && performance.now() - sonDokunus > 3000) oynat(hepsi[Math.floor(Math.random() * hepsi.length)]);
    sonra(3400, kipirda);
  };
  if (!azHareket()) sonra(3400, kipirda);

  const yeni = o.yeni ? kok.querySelector<HTMLElement>('.sr-esya[data-id="' + o.yeni.id + '"]') : null;
  let ucan: HTMLImageElement | undefined;
  kok.dataset.evre = 'hazir';
  if (yeni) {
    yeni.classList.add('sr-yeni');
    const otur = () => {
      if (kok.dataset.evre === 'hazir') return;
      kok.dataset.evre = 'hazir';
      ucan?.remove(); yeni.classList.remove('sr-bekle');
      oynat(yeni, 'sr-otur'); parilti(yeni, 9); oyunSesi('kutu'); sonra(160, () => oyunSesi('parilti'));
    };
    if (!azHareket()) {
      kok.dataset.evre = 'ucuyor';
      yeni.classList.add('sr-bekle');
      const hedef = yeni.querySelector('img')!.getBoundingClientRect();
      const boy = Math.min(innerWidth, innerHeight) * .5;
      const bas = o.yeni!.yer ?? { left: (innerWidth - boy) / 2, top: (innerHeight - boy) / 2, width: boy, height: boy };
      ucan = document.createElement('img');
      ucan.className = 'sr-ucan'; ucan.src = surprizCizimi(o.yeni!.id); ucan.alt = ''; ucan.draggable = false;
      Object.assign(ucan.style, { left: bas.left + 'px', top: bas.top + 'px', width: bas.width + 'px', height: bas.height + 'px' });
      kok.append(ucan);
      const dx = hedef.left - bas.left, dy = hedef.top - bas.top, k = hedef.width / bas.width;
      // Önce yaylanıp havalanır, kavis çizip gözün biraz üstünden rafa iner.
      const yol = (x: number, y: number, s: number) => 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      const ara = 1 + (k - 1) * .55, yukari = Math.min(innerHeight * .1, 70);
      const uc = ucan.animate([
        { transform: yol(0, 0, 1), easing: 'ease-in-out' },
        { transform: yol(0, bas.height * .03, 1.04), offset: .16, easing: 'cubic-bezier(.45,0,.6,1)' },
        { transform: yol(dx * .55 , dy * .5 - yukari, ara), offset: .6, easing: 'cubic-bezier(.35,0,.5,1)' },
        { transform: yol(dx, dy - hedef.height * .2, k), offset: .88, easing: 'ease-in' },
        { transform: yol(dx, dy, k) },
      ], { duration: 1250, delay: 260, fill: 'both' });
      sonra(480, () => pariltiIzi(bas.left + bas.width / 2, bas.top + bas.height / 2, hedef.left + hedef.width / 2, hedef.top + hedef.height / 2, 7));
      uc.onfinish = otur;
      sonra(2200, otur);
    }
  }
  return () => { zamanlar.forEach(clearTimeout); ucan?.remove(); };
}
