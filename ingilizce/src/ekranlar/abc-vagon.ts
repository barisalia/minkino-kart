import { h } from '../../../src/ui/dom';
import { resim } from '../varlik';
import { abcBul } from './abc-veri';
import './abc-vagon.css';

// N'nin yükü "nose": kelime resminde Kino burnunu gösteriyor, vagonda köpek gibi okunuyor. Yalnız burun çizimi
// (FLOW-ISTEKLERI, 23 Aralık) gelince ABC ve tren onu kullanır.
if (resim('abc/nose')) abcBul('n')!.resim = 'abc/nose';

// Şeffaf tuvalin altından ilk dolu satıra uzaklık, kare alana sığdırılmış resmin yüzdesi.
const TABAN: Record<string, number> = {
  elephant:9.9, fish:16.6, goat:10, hat:22, igloo:24.2, jacket:8.5, kite:18.4, lion:7.5,
  nose:3, octopus:10, penguin:10, quilt:27.3, robot:5, sun:12.5, train:18.9, umbrella:14.2,
  van:33.1, whale:10, fox:10, 'yo-yo':28.6, zebra:10, ant:10, bear:10, egg:5, frog:5,
  goose:10, jellyfish:10, kitten:10, lemon:20.9, moon:12.5, otter:10, rabbit:10,
  socks:18.5, turtle:10, wolf:10, box:14.9, yellow:2.2,
};
export function tabanaOturt(el: HTMLElement, soz: string) {
  el.style.setProperty('--abc-pay',(TABAN[soz] ?? 0)+'%');
}

const VAGON_RENKLERI = ['turuncu', 'turkuaz', 'mercan', 'yesil'] as const;

/** Aynı oyuncak, derste harf taşır, peronda yük taşır. Etiket ve resim ayrı kalır. */
export function oyuncak(dugme: HTMLButtonElement, soz?: string) {
  if (soz) tabanaOturt(dugme,soz);
  dugme.classList.add('ing-abc-vagon');
  const sasi = h('span.ing-abc-sasi', { 'aria-hidden': 'true' });
  for (const r of VAGON_RENKLERI) sasi.style.setProperty(`--vagon-${r}`, `url("${resim(`abc/yuk-vagon-${r}`)}")`);
  dugme.append(sasi);
  return dugme;
}

export function rayDose(yer: HTMLElement) {
  // yük vagonlarının kısa rayı: iki ucu kapalı çizim, ortası uzar (abc-vagon.css)
  const ray = resim('abc/yuk-ray');
  if (ray) yer.style.setProperty('--abc-ray', 'url("'+ray+'")');
}
