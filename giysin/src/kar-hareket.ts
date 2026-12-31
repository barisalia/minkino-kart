import { efekt } from '../../src/audio/efekt';
import { cevir } from '../../src/dil';
import { h } from '../../src/ui/dom';
import { cizim } from './kar-ciz';
import type { Dugme } from './kar-veri';

export const sakin = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ekran kapanırken bir sonraki poza, notaya ve oyuna sarkma. */
export function zamanlayici() {
  const bekleyen = new Set<number>();
  function sonra(ms: number, is: () => void) {
    const id = window.setTimeout(() => {
      bekleyen.delete(id);
      is();
    }, ms);
    bekleyen.add(id);
  }
  function dur() {
    for (const id of bekleyen) window.clearTimeout(id);
    bekleyen.clear();
  }
  return { sonra, dur };
}

function pozlar(ad: string, adet: number) {
  const dizi = Array.from({ length: adet }, (_, i) => cizim(ad + '-' + i));
  function goster(i: number) {
    for (const [no, g] of dizi.entries()) g.hidden = no !== i;
  }
  goster(0);
  return { dizi, goster };
}

export function kinoKur() {
  const saat = zamanlayici();
  const poz = pozlar('kino', 6);
  const el = h('button.ka-kino', { 'aria-label': cevir('Kino, göster', 'Kino, show me'), type: 'button' }, ...poz.dizi);
  function goster() {
    saat.dur();
    if (sakin()) {
      poz.goster(3);
      saat.sonra(950, () => poz.goster(0));
      return;
    }
    let t = 0;
    for (const [no, sure] of [[1,120], [2,140], [3,480], [4,120], [3,150], [5,150], [0,540]]) {
      saat.sonra(t, () => poz.goster(no));
      t += sure;
    }
  }
  return { el, goster, dur: saat.dur };
}

export const dugmeSesi = (d: Dugme) => efekt.nota(d === 'dugme' ? 1 : 4);

export function kusKur(ezgi: readonly Dugme[], govde: HTMLElement, kondu: () => void, soldan = false) {
  const saat = zamanlayici();
  const poz = pozlar('kus', 8);
  const el = h('button.ka-kus', { 'aria-label': cevir('Kuşun şarkısını dinle', 'Listen to the robin'), type: 'button', disabled: true }, ...poz.dizi);
  const hedefler = govde.querySelectorAll<HTMLElement>('[data-dugme]');
  let ucus: Animation | undefined;
  let bitti = false;
  function dur() {
    saat.dur();
    ucus?.cancel();
    poz.goster(6);
    hedefler.forEach((g) => g.classList.remove('ka-yandi'));
  }
  function cal() {
    dur();
    if (document.hidden) return;
    ezgi.forEach((d, i) => {
      saat.sonra(100 + i * 440, () => {
        if (document.hidden) return;
        dugmeSesi(d);
        poz.goster(7);
        hedefler[i]?.classList.add('ka-yandi');
      });
      saat.sonra(330 + i * 440, () => {
        poz.goster(6);
        hedefler[i]?.classList.remove('ka-yandi');
      });
    });
  }
  function inis() {
    if (bitti) return;
    bitti = true;
    dur();
    el.disabled = false;
    kondu();
    cal();
  }
  el.onclick = cal;
  if (soldan) el.classList.add('ka-konuk');
  function gel() {
    if (sakin() || document.hidden) return inis();
    // Tam dalın üzerinde yavaşlar. Ayak teması başladığında ana katman artık sabit.
    const sure = [100, 95, 95, 100, 100, 95, 95, 100, 100, 95, 95, 100, 130];
    let t = 0;
    sure.forEach((ms, i) => {
      saat.sonra(t, () => poz.goster(i === 12 ? 4 : i % 4));
      t += ms;
    });
    const yon = soldan ? -1 : 1;
    ucus = el.animate([
      { transform: 'translate(' + (52 * yon) + 'vw,-22vh)' },
      { transform: 'translate(' + (19 * yon) + 'vw,-15vh)', offset: 0.5 },
      { transform: 'translate(' + (6 * yon) + 'vw,-8vh)', offset: 0.76 },
      { transform: 'translate(0,0)' },
    ], { duration: t, easing: 'ease-out' });
    saat.sonra(t, () => poz.goster(5));
    saat.sonra(t + 130, inis);
  }
  return { el, gel, dur, ot: (acik: boolean) => poz.goster(acik ? 7 : 6) };
}

/** Dokunma, fare ve klavye aynı seçimi yapar. İkinci parmak taşıyanı devralamaz. */
export function tutBirak(kok: HTMLElement, hedef: HTMLElement) {
  let tasima: { id: number; tus: HTMLElement; x: number; y: number; kopya?: HTMLElement } | undefined;
  function iptal() {
    if (!tasima) return;
    const { tus, id, kopya } = tasima;
    tasima = undefined;
    kopya?.remove();
    tus.classList.remove('ka-tutuldu');
    hedef.classList.remove('ka-yakin');
    if (tus.hasPointerCapture(id)) tus.releasePointerCapture(id);
  }
  function iceride(x: number, y: number) {
    const r = hedef.getBoundingClientRect();
    const pay = 14;
    return x >= r.left - pay && x <= r.right + pay && y >= r.top - pay && y <= r.bottom + pay;
  }
  function bagla(tus: HTMLButtonElement, resim: HTMLImageElement, sec: (kutu: DOMRect) => void) {
    tus.onpointerdown = (e) => {
      if (tasima || e.button !== 0 || !e.isPrimary || tus.disabled) return;
      e.preventDefault();
      tus.setPointerCapture(e.pointerId);
      tasima = { id: e.pointerId, tus, x: e.clientX, y: e.clientY };
    };
    tus.onpointermove = (e) => {
      if (!tasima || tasima.id !== e.pointerId) return;
      if (!tasima.kopya) {
        if (Math.hypot(e.clientX - tasima.x, e.clientY - tasima.y) < 9) return;
        const k = resim.getBoundingClientRect();
        const g = resim.cloneNode() as HTMLElement;
        g.className = 'ka-surukle';
        g.style.cssText = `width:${k.width}px;height:${k.height}px`;
        kok.append(g);
        tasima.kopya = g;
        tus.classList.add('ka-tutuldu');
      }
      const r = kok.getBoundingClientRect();
      tasima.kopya.style.left = e.clientX - r.left + 'px';
      tasima.kopya.style.top = e.clientY - r.top - 18 + 'px';
      hedef.classList.toggle('ka-yakin', iceride(e.clientX, e.clientY));
    };
    tus.onpointercancel = tus.onlostpointercapture = (e) => {
      if (e.pointerId === tasima?.id) iptal();
    };
    tus.onpointerup = (e) => {
      if (!tasima || e.pointerId !== tasima.id) return;
      const { kopya, x, y } = tasima;
      const uygun = (!kopya && Math.hypot(e.clientX - x, e.clientY - y) < 12) || iceride(e.clientX, e.clientY);
      const kutu = (kopya ?? resim).getBoundingClientRect();
      iptal();
      if (uygun) sec(kutu);
    };
    tus.onclick = (e) => {
      if (e.detail === 0 && !tasima) sec(resim.getBoundingClientRect());
    };
  }
  return { bagla, iptal };
}
