// Bölüm 1 · Sayı dersi — tüm görsel ve ses varlıklarının tek, tip-güvenli kaynağı.
// Bütün çizimler mevcut Minkino varlıklarından (assets/matematik, assets/alfabe/ceren-konus, assets/ortak/dugme) alınır.

import geriDugme from '../../../assets/ortak/dugme/geri.webp?url';
import evDugme from '../../../assets/ortak/dugme/ev.webp?url';
import dinleDugme from '../../../assets/ortak/dugme/yeniden-dinle.webp?url';
import yenidenDugme from '../../../assets/ortak/dugme/yeniden-dene.webp?url';
import onayDugme from '../../../assets/ortak/dugme/onay.webp?url';
import ileriDugme from '../../../assets/ortak/dugme/ileri.webp?url';
import oynatDugme from '../../../assets/ortak/dugme/oynat.webp?url';
import yildizSimge from '../../../assets/ortak/dugme/katman/uc-yildiz.webp?url';
import elSimge from '../../../assets/ortak/dugme/el.webp?url';

import cerenKonus0 from '../../../assets/alfabe/ceren-konus/0.webp?url';
import cerenKonus1 from '../../../assets/alfabe/ceren-konus/1.webp?url';
import cerenKonus2 from '../../../assets/alfabe/ceren-konus/2.webp?url';
import cerenKonus3 from '../../../assets/alfabe/ceren-konus/3.webp?url';

import sinifFon from '../../../assets/matematik/ceren/sinif.webp?url';
import dersMasasi from '../../../assets/matematik/ceren/ders-masasi.webp?url';
import cerenGoster from '../../../assets/matematik/ceren/ceren-goster.webp?url';
import cerenParmak from '../../../assets/matematik/ceren/ceren-parmak-say.webp?url';
import cerenSenDene from '../../../assets/matematik/ceren/ceren-sen-dene.webp?url';
import cerenAlkis from '../../../assets/matematik/ceren/ceren-alkis.webp?url';

import elmaBahcesi from '../../../assets/matematik/elma-sandik/elma-bahcesi.webp?url';
import dedeElma0 from '../../../assets/matematik/elma-sandik/dede-elma-0.webp?url';
import dedeElma1 from '../../../assets/matematik/elma-sandik/dede-elma-1.webp?url';
import besliSepet from '../../../assets/matematik/elma-sandik/besli-sepet.webp?url';
import onlukSandik from '../../../assets/matematik/elma-sandik/onluk-sandik.webp?url';
import elmaResim from '../../../assets/matematik/elma-sandik/elma.webp?url';

import piknikMasasi from '../../../assets/matematik/iki-kase/piknik-masasi.webp?url';
import kinoKase0 from '../../../assets/matematik/iki-kase/kino-kase-0.webp?url';
import kinoKase1 from '../../../assets/matematik/iki-kase/kino-kase-1.webp?url';
import lokumKase0 from '../../../assets/matematik/iki-kase/lokum-kase-0.webp?url';
import lokumKase1 from '../../../assets/matematik/iki-kase/lokum-kase-1.webp?url';
import lokumSaskin from '../../../assets/matematik/iki-kase/lokum-kase-0-saskin.webp?url';
import kaseKino from '../../../assets/matematik/iki-kase/kase-kino.webp?url';
import kaseLokum from '../../../assets/matematik/iki-kase/kase-lokum.webp?url';
import mandalinaResim from '../../../assets/matematik/iki-kase/mandalina.webp?url';

import agacDibi from '../../../assets/matematik/sakli-findik/agac-dibi.webp?url';
import zipzipSakla0 from '../../../assets/matematik/sakli-findik/zipzip-sakla-0.webp?url';
import zipzipSakla1 from '../../../assets/matematik/sakli-findik/zipzip-sakla-1.webp?url';
import zipzipSakla2 from '../../../assets/matematik/sakli-findik/zipzip-sakla-2.webp?url';
import hasirSepet from '../../../assets/matematik/sakli-findik/hasir-sepet.webp?url';
import findikResim from '../../../assets/matematik/sakli-findik/findik.webp?url';

import mutfakFirin from '../../../assets/matematik/kek-firini/mutfak-firin.webp?url';
import anneFirin0 from '../../../assets/matematik/kek-firini/anne-firin-0.webp?url';
import anneFirin1 from '../../../assets/matematik/kek-firini/anne-firin-1.webp?url';
import kekResim from '../../../assets/matematik/kek-firini/kek.webp?url';
import artiResim from '../../../assets/matematik/kek-firini/arti.webp?url';
import eksiResim from '../../../assets/matematik/kek-firini/eksi.webp?url';
import esittirResim from '../../../assets/matematik/kek-firini/esittir.webp?url';

const rakamGlob = import.meta.glob<string>('../../../assets/matematik/ceren/rakam-*.webp', {
  eager: true, query: '?url', import: 'default',
});
const kinoDilimGlob = import.meta.glob<string>('../../../assets/matematik/iki-kase/kino-dilim-*.webp', {
  eager: true, query: '?url', import: 'default',
});
const lokumDilimGlob = import.meta.glob<string>('../../../assets/matematik/iki-kase/lokum-dilim-*.webp', {
  eager: true, query: '?url', import: 'default',
});
const cerenSesGlob = import.meta.glob<string>('../../../assets/matematik/ceren/ses/*.mp3', {
  eager: true, query: '?url', import: 'default',
});
const matSesGlob = import.meta.glob<string>('../../../assets/matematik/ses/ses-*.mp3', {
  eager: true, query: '?url', import: 'default',
});

export const DUGME = {
  geri: geriDugme,
  ev: evDugme,
  dinle: dinleDugme,
  yeniden: yenidenDugme,
  onay: onayDugme,
  ileri: ileriDugme,
  oynat: oynatDugme,
  yildiz: yildizSimge,
  el: elSimge,
} as const;

export const CEREN = {
  sinif: sinifFon,
  masa: dersMasasi,
  konus: [cerenKonus0, cerenKonus1, cerenKonus2, cerenKonus3] as const,
  poz: {
    goster: cerenGoster,
    parmak: cerenParmak,
    davet: cerenSenDene,
    alkis: cerenAlkis,
  },
} as const;

export const BAHCE = {
  fon: elmaBahcesi,
  dedeBekle: dedeElma0,
  dedeSevin: dedeElma1,
  besli: besliSepet,
  onluk: onlukSandik,
  elma: elmaResim,
} as const;

export const PIKNIK = {
  fon: piknikMasasi,
  kinoBekle: kinoKase0,
  kinoSevin: kinoKase1,
  lokumBekle: lokumKase0,
  lokumSevin: lokumKase1,
  lokumSaskin,
  kaseKino,
  kaseLokum,
  mandalina: mandalinaResim,
  kinoYe: [0, 1, 2, 3, 4, 5].map(i => kinoDilimGlob[`../../../assets/matematik/iki-kase/kino-dilim-${i}.webp`]),
  lokumYe: [0, 1, 2, 3, 4, 5].map(i => lokumDilimGlob[`../../../assets/matematik/iki-kase/lokum-dilim-${i}.webp`]),
} as const;

export const FINDIK = {
  fon: agacDibi,
  zipzipKapat: zipzipSakla0,
  zipzipBekle: zipzipSakla1,
  zipzipSevin: zipzipSakla2,
  sepet: hasirSepet,
  findik: findikResim,
} as const;

export const FIRIN = {
  fon: mutfakFirin,
  anneBekle: anneFirin0,
  anneSevin: anneFirin1,
  kek: kekResim,
  arti: artiResim,
  eksi: eksiResim,
  esittir: esittirResim,
} as const;

export function rakamResmi(n: number): string {
  const k = Math.max(1, Math.min(10, Math.round(n)));
  return rakamGlob[`../../../assets/matematik/ceren/rakam-${k}.webp`] ?? '';
}

export function cerenSesi(ad: string): string | undefined {
  return cerenSesGlob[`../../../assets/matematik/ceren/ses/${ad}.mp3`];
}

export function matSesi(no: number): string | undefined {
  const padded = String(no).padStart(3, '0');
  return matSesGlob[`../../../assets/matematik/ses/ses-${padded}.mp3`]
    ?? matSesGlob[`../../../assets/matematik/ses/ses-${no}.mp3`];
}

export function resimEl(src: string, cls = '', alt = ''): HTMLImageElement {
  const i = new Image();
  i.src = src;
  i.alt = alt;
  i.draggable = false;
  if (cls) i.className = cls;
  return i;
}

/** Sahnenin fonu. Uzun telefonda 16:9 çerçevenin iki yanını aynı çizimin aynadaki hâli sürdürür: çit, dolap ve ağaç yarım kalmaz. */
export function fonEl(src: string): DocumentFragment {
  const f = document.createDocumentFragment();
  f.append(resimEl(src, 'bs-fon bs-fon-yan sol'), resimEl(src, 'bs-fon bs-fon-yan sag'), resimEl(src, 'bs-fon bs-fon-ust'), resimEl(src, 'bs-fon'));
  return f;
}
