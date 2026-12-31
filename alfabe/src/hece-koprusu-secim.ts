// "Lokum'un Hece Köprüsü"nün sözcük seçimi (saf; tests/unit/alfabe-hece-koprusu.test.ts sınar).
// Sözcükler sozcuk-kaynagi.ts'ten; yalnız bütün harfleri çocuğun bitirdiği harflerden olanlar. 4 yaş iki heceli ve resmi çok
// tanıdık sözcükler; 5+ üç heceli, yetmezse iki heceli. Bir oturumda 3 sözcük, hiçbiri iki kez gelmez.
import type { HavuzSozcugu } from './sozcuk-havuzu';

export type KopruYasi = '4' | '5+';
export const OTURUM_SOZCUK = 3;

/** Çocuk heceleri istediği sırayla dizer, Lokum çıkan sözü okur. Bir sırası ayıp, kaba, başka anlamlı ya da söylenemez bir söz
 *  veren sözcük köprüye girmez (yönetici, 23 Aralık). Liste sözcüğün küçük harfli adıdır; yanında çıkan söz. */
export const KOPRU_DISI: ReadonlySet<string> = new Set([
  // başka anlamlı söz: teke, dike, ne ki, tapas, balam, deren, cin, şeşi, obüs, halana, pağan, reçeten
  'etek', 'kedi', 'inek', 'pasta', 'lamba', 'rende', 'inci', 'şişe', 'otobüs', 'lahana', 'papağan', 'tencere',
  // kulağa ayıp ya da kaba: kulo, tüü, dizorno, sişemye, kenyelli
  'okul', 'ütü', 'dinozor', 'şemsiye', 'yelkenli',
  // tek nefeste söylenemez: ğaça, jaargu, taıskoz, paısnak; civciv'in iki hecesi aynı
  'ağaç', 'jaguar', 'ıstakoz', 'ıspanak', 'civciv',
]);
/** 4 yaşta resmi ya da adı yeterince tanıdık olmayan sözcükler. */
const DORT_YAS_DISI: ReadonlySet<string> = new Set(['cüzdan', 'ırmak', 'nota', 'iplik', 'jeton', 'raket', 'hamak', 'incir', 'jöle', 'lale', 'leylek']);

/** Hecelerin, sözcüğün kendisi dışındaki bütün dizilişleri. */
export function bozukDizilisler(heceler: readonly string[]): string[][] {
  const hepsi = (k: readonly string[]): string[][] => k.length < 2 ? [[...k]] : k.flatMap((h, i) => hepsi([...k.slice(0, i), ...k.slice(i + 1)]).map(o => [h, ...o]));
  const gorulen = new Set([heceler.join('-')]);
  return hepsi(heceler).filter(d => !gorulen.has(d.join('-')) && gorulen.add(d.join('-')));
}
/** Ceren'in bozuk sözcüğü tek nefeste söylediği kayıt: ce-viz → "vizce" → kopru-ters-vizce. */
export const tersSesi = (dizili: readonly string[]) => 'kopru-ters-' + dizili.join('');

/** Bu yaşta ve bu harflerle kurulabilecek sözcükler. bilinen: çocuğun bitirdiği küçük harfler. */
export function kopruAdaylari(havuz: readonly HavuzSozcugu[], bilinen: ReadonlySet<string>, yas: KopruYasi): HavuzSozcugu[] {
  return havuz.filter(s => {
    const ad = s.heceler.join('').toLocaleLowerCase('tr'), n = s.heceler.length;
    return s.pano && !KOPRU_DISI.has(ad) && (yas === '4' ? n === 2 && !DORT_YAS_DISI.has(ad) : n === 2 || n === 3) && [...ad].every(h => bilinen.has(h));
  });
}

/** Oturumun sözcükleri: önce en uzun (5+ yaşta üç heceliler), sonra hiç görülmemişler, sonra en eski görülenler.
 *  gorulen: sözcük → son görüldüğü oturum. */
export function kopruOturumu(adaylar: readonly HavuzSozcugu[], gorulen: Readonly<Record<string, number>>, adet = OTURUM_SOZCUK, rastgele = Math.random): HavuzSozcugu[] {
  return adaylar.map(s => ({ s, r: rastgele() }))
    .sort((a, b) => b.s.heceler.length - a.s.heceler.length || (gorulen[a.s.id] ?? -1) - (gorulen[b.s.id] ?? -1) || a.r - b.r)
    .slice(0, adet).map(x => x.s);
}

/** Çocuğun önüne gelen iki resim: sıradaki sözcük ve varsa hece sayısı farklı ilk sözcük (kısa ya da uzun köprü seçilsin). */
export function secenekler(kalan: readonly HavuzSozcugu[]): HavuzSozcugu[] {
  const [ilk, ...oteki] = kalan;
  if (!ilk) return [];
  const diger = oteki.find(s => s.heceler.length !== ilk.heceler.length) ?? oteki[0];
  return diger ? [ilk, diger] : [ilk];
}
