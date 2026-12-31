/**
 * Deney Defteri ve Parça Dolabı'nın yeni sözleri (25 Kasım 2026). Her cümle ayrı ElevenLabs isteği, Ceren ve Kino kendi
 * sesleriyle; Scribe ile doğrulanır: scripts/ingilizce-ses.ts --deney-defter --stt --cikti assets/deney/defter/ses.
 * Bölüm 2–6'nın bilim cümleleri parkurun kendi kayıtlarıdır (assets/deney/parkur/ses/c-bilim-N).
 */
import type { SesMetni } from '../../../ingilizce/src/icerik';
import { PARCALAR } from '../dolap/parcalar';
import { TUM_IKINCI_HALLER } from '../parkur/ikinci-hal';
import { BILIM_1, BILIM_MUTFAK, PANO_BILIM, VOLKAN_BILIM } from './kayit';
import { volkanSayfaGirdileri, volkanKaydiTemiz } from '../volkan/karisim';

/** İkinci hâlin başında Ceren'in ipucu (parkur çalar: defter/ses.ts → soyle) */
export const ikinciHalSesi = (taban: number) => `df-c-ikinci-${taban}`;

export const DEFTER_SOZLERI = {
  'df-c-giris': 'Bu senin deney defterin. Her deney bir sayfa!',
  'df-c-bos': 'Bu sayfa boş. Bölümü bitirince dolacak!',
  'df-c-pano-bos': 'Bu sayfa boş. Devreyi kurunca dolacak!',
  'df-c-volkan-bos': 'Bu sayfa boş. Bu rengi volkanda yapınca dolacak!',
  'df-c-bilim-1': BILIM_1,
  'df-c-volkan': VOLKAN_BILIM.metin,
  'df-c-dolap-giris': "Bu Kino'nun parça dolabı. Bir parçaya dokun!",
  'df-c-dolap-tamam': 'Bütün parçaları buldun! Sen bir mucitsin!',
  'df-k-golge': 'Bunu parkurda bulacaksın!',
} as const;

const hece = (m: string) => Math.max(1, (m.toLowerCase().match(/[aeıioöuü]/g) ?? []).length);

/** Ses üretimi listesi: her söz ayrı kayıt (df-c-… Ceren, df-k-… Kino) */
export function defterSesMetinleri(): SesMetni[] {
  const l: SesMetni[] = Object.entries(DEFTER_SOZLERI).map(([id, metin]) => ({ id, kim: id.startsWith('df-k-') ? 'kino' : 'ceren', dil: 'tr', metin, hece: hece(metin) }));
  for (const x of PARCALAR) l.push({ id: x.ses, kim: 'kino', dil: 'tr', metin: x.soz, hece: hece(x.soz) });
  for (const [no, metin] of Object.entries(BILIM_MUTFAK)) l.push({ id: `df-c-bilim-${no}`, kim: 'ceren', dil: 'tr', metin, hece: hece(metin) });
  // Volkan karışım sayfaları: dört karışımın hepsi (kayıt dolu varsayılır ki hepsi listelensin)
  for (const v of volkanSayfaGirdileri(volkanKaydiTemiz({ renkler: ['turuncu', 'yesil', 'mor', 'kahve'] }))) l.push({ id: v.ses, kim: 'ceren', dil: 'tr', metin: v.bilim, hece: hece(v.bilim) });
  for (const x of Object.values(PANO_BILIM)) l.push({ id: x.ses, kim: 'ceren', dil: 'tr', metin: x.metin, hece: hece(x.metin) });
  for (const [no, x] of Object.entries(TUM_IKINCI_HALLER)) l.push({ id: ikinciHalSesi(Number(no)), kim: 'ceren', dil: 'tr', metin: x.ipucu, hece: hece(x.ipucu) });
  return l;
}
