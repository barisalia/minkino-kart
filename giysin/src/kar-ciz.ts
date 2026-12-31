import { cevir } from '../../src/dil';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { h } from '../../src/ui/dom';
import { TOPLAR, karYasi, type Parca } from './kar-veri';
import { kayit } from './kayit';
import { resim } from './resimler';
import './kar-arkadas.css';

export const parcaResmi = (ad: string) => resim('kar-arkadas/' + (TOPLAR.some((p) => p === ad) ? 'buz' : ad));
export const cizim = (ad: string) => h('img', { src: parcaResmi(ad), alt: '', draggable: 'false' });

/** Tek koordinat sistemi. Albüm, yapım ve bitişte şapka, düğmeler ve tünek aynı yerde. */
export function karGorunumu(adimlar: readonly Parca[], beklenen: readonly Parca[] = [], adet = 0) {
  const el = h('div.ka-kardan', { 'aria-hidden': 'true' });
  const varMi = (p: Parca) => adimlar.includes(p);
  function koy(id: Parca, x: number, y: number, w: number, hgt: number, kat: number, sol = false) {
    const eksik = !varMi(id);
    if (eksik && !beklenen.includes(id)) return;
    const g = cizim(id);
    g.dataset.parca = id;
    g.style.cssText = `left:${x / 2.4}%;top:${y / 3}%;width:${w / 2.4}%;height:${hgt / 3}%;z-index:${kat}`;
    if (sol) g.classList.add('ka-sol');
    if (eksik) g.classList.add('ka-hayal');
    el.append(g);
  }
  koy('buyuk', 64, 188, 112, 112, 1);
  koy('orta', 75, 120, 90, 90, 2);
  koy('kucuk', 84, 65, 72, 72, 3);
  koy('dal', 24, 138, 67, 19, 0, true);
  koy('dal', 149, 138, 67, 19, 0);
  if (varMi('kucuk')) {
    el.append(h('div.ka-yuz', {}, h('i'), h('i'),
      h('span', { html: '<svg viewBox="0 0 40 13"><path d="M3 2 Q20 18 37 2" fill="none" stroke="#151321" stroke-width="3.5" stroke-linecap="round"/></svg>' })));
  }
  koy('atki', 82, 124, 76, 41.3, 5);
  koy('havuc', 115, 101, 34, 12, 6);
  if (varMi('bere')) koy('bere', 83, 16.5, 74, 67.4, 5);
  if (varMi('sapka')) koy('sapka', 73, 22, 94, 61.75, 5);
  const dugmeler = adimlar.slice(6).filter((d) => d === 'dugme' || d === 'yildiz');
  const toplam = adet || dugmeler.length;
  const merkezler = toplam === 4 ? [160, 184, 226, 251] : toplam === 3 ? [165, 189, 228] : [166, 191];
  for (const [i, y] of merkezler.entries()) {
    if (i >= toplam) break;
    const d = dugmeler[i];
    const g = d ? cizim(d) : h('i.ka-ilik');
    if (d) g.dataset.dugme = String(i);
    g.style.cssText = `left:45.83%;top:${(y - 10) / 3}%;width:8.34%;height:6.67%;z-index:6`;
    el.append(g);
  }
  return el;
}

export function karGirisi(ac: () => void) {
  const hatira = kayit.kar?.[karYasi(menuYasiOku())]?.fotograf;
  const ornek: Parca[] = ['buyuk', 'orta', 'kucuk', 'havuc', 'dal', 'atki', 'dugme', 'yildiz', 'bere'];
  const isim = cevir('Kardan Arkadaş', 'Snow Friend');
  return h('button.od-genis.ka-giris', { type: 'button', 'aria-label': isim, onclick: ac, 'data-hatira': hatira ? '1' : '0' },
    h('span.ka-minik', {}, karGorunumu(hatira ?? ornek)), h('span', {}, isim));
}
