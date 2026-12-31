import { durum } from '../../src/engine/ilerleme';
import { cevir } from '../../src/dil';

/** Şef'in yerel sessiz tercihi ebeveynin izin verdiği kanalları daraltabilir. */
export function sesIzni(kanal?:'muzik'|'efekt'|'konusma'){
  const a=durum.i.ayarlar;
  return a.seviye>0&&(kanal?a[kanal]:a.muzik||a.efekt||a.konusma);
}

export function veliKilidi(b:HTMLButtonElement){
  if(sesIzni())return;
  b.disabled=true;
  b.setAttribute('aria-pressed','false');
  b.setAttribute('aria-label',cevir('Ses kapalı','Sound is off'));
}