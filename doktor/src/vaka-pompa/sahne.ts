import { cevir } from '../../../src/dil/tercih';
import { bekleyenEl } from '../../../matematik/src/bekleyen-el';
import { baglam, kanalDuzeyi, sesiUyandir, sus } from '../ses';
import { TEST_MODU } from '../../../src/ui/dom';
import vakUrl from '../../../etkinlik/ses/efekt/ordek.mp3?url';
import elResmi from '../../../assets/ingilizce/ui/el.webp?url';
import { cevirUyarisi } from '../vaka-kit/cevir-uyarisi';
import { GERI_DUGMESI, YENIDEN_DUGMESI } from '../vaka-kit/dugme';
import '../vaka/vaka.css';
import './sahne.css';

const adres = import.meta.glob<string>('../../../assets/doktor/pompa/*.webp', {
  eager: true, query: '?url', import: 'default',
});
const sessiz = TEST_MODU && !new URLSearchParams(location.search).has('sesli');

export async function hazirla() {
  const resimler = new Map<string, HTMLImageElement>();
  await Promise.all(Object.entries(adres).map(async ([yol, src]) => {
    const im = Object.assign(new Image(), { src, alt: '', draggable: false });
    await im.decode();
    resimler.set(yol.split('/').pop()!.split('.')[0], im);
  }));
  return (kok: HTMLElement, don: () => void) => baslat(kok, don, resimler);
}

function baslat(kok: HTMLElement, don: () => void, resimler: Map<string, HTMLImageElement>) {
  const sahne = document.createElement('div');
  sahne.className = 'pm-sahne';
  const masa = document.createElement('div');
  masa.className = 'pm-masa';
  sahne.append(masa);
  function koy(ad: string, x: number, y: number, en: number) {
    const im = resimler.get(ad)!;
    im.className = 'pm-' + ad;
    Object.assign(im.style, { left: x / 16.72 + '%', top: y / 9.41 + '%', width: en / 16.72 + '%' });
    sahne.append(im);
    return im;
  }
  function dugme(sinif: string, ad: string, icerik = '') {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = sinif;
    d.setAttribute('aria-label', ad);
    d.innerHTML = icerik;
    return d;
  }
  koy('oda112', 0, 0, 1672);
  const kino = [koy('kino0', 145, 128, 618), koy('kino1', 147, 128, 615)];
  // Kulaklar açıldığında yüzün merkezi aynı yerde, çene yaka üzerinde kalır.
  const lokum = [
    koy('merak0', 907, 235, 500), koy('merak1', 860, 235, 632),
    koy('vak0', 835, 235, 669), koy('vak1', 890, 235, 544),
  ];
  koy('ibre', 999, 647, 16);
  const ordek = dugme('pm-ordek', cevir('Ördeğe basıp bırak', 'Press and release the duck'));
  const dur = resimler.get('ordek')!, sik = resimler.get('sik')!, gaga = resimler.get('gaga')!;
  sik.className = 'pm-sik';
  gaga.className = 'pm-gaga';
  ordek.append(dur, sik, gaga);
  sahne.append(ordek);
  const takip = Object.assign(new Image(), { src: elResmi, className: 'pm-takip', alt: '' });
  sahne.append(takip);
  function ipucunuKes() {
    takip.getAnimations().forEach(a => a.cancel());
  }
  const geri = dugme('vk-geri', cevir('Geri', 'Back'), GERI_DUGMESI);
  const tekrar = dugme('pm-tekrar', cevir('Yeniden oyna', 'Play again'), YENIDEN_DUGMESI);
  kok.replaceChildren(sahne, geri, tekrar);
  kok.dataset.oyun = 'pompa';
  kok.dataset.durum = 'hazir';
  cevirUyarisi(kok);
  sus();

  let tur = 0, id: number | undefined, baslangic = 0, kapali = false;
  let ses: AudioBuffer | undefined, calan: AudioBufferSourceNode | undefined;
  const iptal = new AbortController(), saatler = new Set<number>();
  if (!sessiz && kanalDuzeyi('efekt')) {
    void fetch(vakUrl, { signal: iptal.signal }).then(r => r.arrayBuffer())
      .then(b => baglam().decodeAudioData(b)).then(b => { ses = b; }).catch(() => {});
  }
  function sonra(ms: number, is: () => void) {
    const t = window.setTimeout(() => {
      saatler.delete(t);
      if (!kapali) is();
    }, ms);
    saatler.add(t);
  }
  function temizle() {
    ipucunuKes();
    for (const t of saatler) clearTimeout(t);
    saatler.clear();
    calan?.stop();
    calan = undefined;
    id = undefined;
  }
  // Arşivdeki dizinin ilk tek vak sesi. Aynı süre için ikincide perde hafif değişir.
  function vak(uzun: boolean, taklit: boolean) {
    const seviye = kanalDuzeyi('efekt');
    if (!ses || !seviye || kapali || document.hidden) return;
    const ctx = baglam();
    if (ctx.state !== 'running') return;
    calan?.stop();
    const kaynak = calan = ctx.createBufferSource(), gain = ctx.createGain();
    kaynak.buffer = ses;
    kaynak.playbackRate.value = (uzun ? .71 : 1.09) * (taklit ? 1.12 : 1);
    gain.gain.value = .7 * seviye;
    kaynak.connect(gain).connect(ctx.destination);
    kaynak.start(0, 0, .265);
  }
  function yuz(l: number, k: number) {
    lokum.forEach((r,i) => r.hidden = i !== l);
    kino.forEach((r,i) => r.hidden = i !== k);
  }
  function pompa(basili: boolean, acik = false) {
    dur.hidden = basili || acik;
    sik.hidden = !basili;
    gaga.hidden = !acik;
    sahne.classList.toggle('pm-basili', basili);
    ordek.setAttribute('aria-pressed', String(basili));
  }
  const hazir = () => kok.dataset.asama === 'bekle' && !kapali;
  const el = bekleyenEl(kok, () => hazir() ? { nereden: ordek } : null, 2300);
  function bekle() {
    kok.dataset.asama = 'bekle';
    kok.dataset.tur = String(tur);
    pompa(false);
    yuz(tur ? 1 : 0, 0);
    tekrar.hidden = true;
    el.duraklat(false);
  }
  function bas(parmak: number) {
    if (!hazir()) return;
    ipucunuKes();
    sesiUyandir();
    id = parmak;
    baslangic = performance.now();
    kok.dataset.asama = 'basili';
    el.duraklat(true);
    pompa(true);
    yuz(1, 0);
  }
  function saka() {
    kok.dataset.asama = 'surpriz';
    yuz(2, 0);
    vak(false, true);
    sonra(310, () => yuz(2, 1));
    sonra(640, () => {
      yuz(3, 1);
      kok.dataset.asama = 'son';
      tekrar.hidden = false;
    });
  }
  function birak(parmak: number) {
    if (kapali || id !== parmak) return;
    id = undefined;
    const sure = performance.now() - baslangic, uzun = sure >= 500, ara = uzun ? 490 : 335;
    kok.dataset.asama = 'ordek';
    vak(uzun, false);
    sonra(Math.max(70, 125 - sure), () => pompa(false, true));
    sonra(ara, () => {
      pompa(false);
      kok.dataset.asama = 'taklit';
      yuz(2, 1);
      vak(uzun, true);
    });
    sonra(ara * 2 + 100, () => {
      yuz(3, 1);
      tur++;
      if (tur === 1) sonra(520, bekle);
      else {
        sonra(530, () => yuz(1, 0));
        sonra(1270, saka);
      }
    });
  }
  function vazgec() {
    if (id === undefined) return;
    id = undefined;
    bekle();
  }
  ordek.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || !hazir()) return;
    bas(e.pointerId);
    try { ordek.setPointerCapture(e.pointerId); } catch { birak(e.pointerId); }
  };
  ordek.onpointerup = e => birak(e.pointerId);
  ordek.onpointercancel = ordek.onlostpointercapture = (e: PointerEvent) => {
    if (e.pointerId === id) vazgec();
  };
  ordek.onclick = e => {
    if (e.detail === 0 && hazir()) { bas(-1); birak(-1); }
  };
  sahne.onpointerdown = e => {
    if (!hazir() || ordek.contains(e.target as Node)) return;
    ipucunuKes();
    const r = sahne.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < .48 || x > .69 || y < .6 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.simdi();
      return;
    }
    takip.animate([
      { left: '60%', top: '73%', opacity: 1 }, { left: '60%', top: '82%', opacity: 1 },
      { left: '56%', top: '89%', opacity: 1 }, { left: '51%', top: '90%', opacity: 1 },
      { left: '43%', top: '87%', opacity: 1 }, { left: '37%', top: '84%', opacity: 1 },
      { left: '37%', top: '84%', opacity: 0 },
    ], { duration: 1350, easing: 'ease-in-out' });
  };
  window.addEventListener('blur', vazgec, {signal: iptal.signal});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { vazgec(); calan?.stop(); }
  }, {signal: iptal.signal});
  tekrar.onclick = () => {
    if (kapali) return;
    temizle();
    tur = 0;
    bekle();
  };
  geri.onclick = () => {
    if (kapali) return;
    kapali = true;
    temizle();
    iptal.abort();
    el.kapat();
    delete kok.dataset.tur;
    sus();
    don();
  };
  bekle();
}
