import fil from '../../assets/alfabe/07.webp';
import dag from '../../assets/alfabe/09.webp';
import havuc from '../../assets/alfabe/10.webp';
import nar from '../../assets/alfabe/17.webp';
import ordek from '../../assets/alfabe/19.webp';
import vazo from '../../assets/alfabe/27.webp';
import pil from '../../assets/alfabe/macera/sahne-pil.webp';
import zil from '../../assets/alfabe/macera/sahne-zil.webp';
import at from '../../assets/alfabe/macera/kelime-at.webp';
import bal from '../../assets/alfabe/macera/kelime-bal.webp';
import lale from '../../assets/hazirlik/etkinlik/bahce-0.webp';
import un from '../../assets/alfabe/obur-kartlar/un.webp';
import ceviz from '../../assets/alfabe/03.webp';
import inek from '../../assets/alfabe/12.webp';
import jeton from '../../assets/alfabe/13.webp';
import ucak from '../../assets/alfabe/25.webp';
import kapi from '../../assets/ingilizce/kelime/door.webp';
import top from '../../assets/pati-yeni/nesneler/top.webp';

// Harf Atölyesi'ne özel sözcük resimleri (Astra, 17 Kasım denetimi): assets/alfabe/kelime/<ad>.webp.
// Klasöre gelen çizim kendiliğinden bağlanır; dosya adı ASCII, sözcük Türkçe.
const kelimeKlasoru = import.meta.glob('../../assets/alfabe/kelime/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const DOSYA_SOZCUK: Record<string, string> = { cay: 'çay', gol: 'göl', uc: 'üç' };

// Anahtar, ekranda kurulan sözcüktür. Çizimi olmayan sözcük harfleriyle gösterilir.
const sozcukler = new Map<string, string>([
  ['at', at],
  ['bal', bal],
  ['ceviz', ceviz],
  ['dağ', dag],
  ['fil', fil],
  ['havuç', havuc],
  ['inek', inek],
  ['jeton', jeton],
  ['kapı', kapi],
  ['lale', lale],
  ['nar', nar],
  ['ördek', ordek],
  ['pil', pil],
  ['top', top],
  ['uçak', ucak],
  ['un', un],
  ['vazo', vazo],
  ['zil', zil],
]);
for (const [yol, resim] of Object.entries(kelimeKlasoru)) {
  const ad = yol.split('/').pop()!.replace(/\.webp$/, '');
  sozcukler.set(DOSYA_SOZCUK[ad] ?? ad, resim);
}

const ASCII: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
export function kelimeResmi(sozcuk: string): string | undefined {
  const k = sozcuk.trim().normalize('NFC').toLocaleLowerCase('tr');
  // Dosya adları ASCII (kus.webp = kuş): Türkçe adın kendisi yoksa ASCII hâli aranır.
  return sozcukler.get(k) ?? sozcukler.get([...k].map((c) => ASCII[c] ?? c).join('').replace(/\s+/g, '-'));
}
