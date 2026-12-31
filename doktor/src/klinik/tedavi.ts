import { BAL_DOSYALAR, PAYLASILAN as BAL_ORTAK } from '../vaka-bal/veri';
import { KON_DOSYALAR, PAYLASILAN as KON_ORTAK } from '../vaka-kontrol/veri';
import { PLN_DOSYALAR, PAYLASILAN as PLN_ORTAK } from '../vaka-polen/veri';
import { USU_DOSYALAR, PAYLASILAN as USU_ORTAK } from '../vaka-usume/veri';
import { FINCAN_BUHARI } from '../vaka-kit/fincan';
import { ORTAK_DOSYALAR, cizimKlasoru } from '../vaka-kit/ortak';
import { VAKASI, type IKINCI_DALGA } from './veri';

// Oda ile tedavi ayrı teslim ediliyor. İskeleti ve resimleri indirmeden,
// eksikCizimleri ile aynı klasör ve paylaşım kurallarına göre kontrol et.
type Ikinci = (typeof IKINCI_DALGA)[number];
const setler: Partial<Record<Ikinci, [readonly string[], readonly string[]]>> = {
  'lokum-usume': [USU_DOSYALAR, [...USU_ORTAK, ...FINCAN_BUHARI]],
  'pamuk-kontrol': [KON_DOSYALAR, KON_ORTAK],
  'bulut-bal': [BAL_DOSYALAR, BAL_ORTAK],
  'mila-polen': [PLN_DOSYALAR, PLN_ORTAK],
};

export function tedaviHazir(v: Ikinci, varMi: (klasor: string, ad: string) => boolean): boolean {
  const set = setler[v];
  if (!set) return true; // Mevcut Hıçkırık ve Sakız'ın açılışını değiştirme.
  const [dosyalar, ortak] = set;
  return [...dosyalar, ...ORTAK_DOSYALAR, ...ortak].every(ad => varMi(cizimKlasoru(ad, VAKASI[v], ortak), ad));
}
