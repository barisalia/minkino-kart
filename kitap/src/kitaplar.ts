import { cevir, ingilizce } from '../../src/dil/tercih';
import okul from '../../content/kitap-okul.json';
import doktor from '../../content/kitap-doktor.json';
import kurabiye from '../../content/kitap-kurabiye.json';
import alisveris from '../../content/kitap-alisveris.json';
import ustkat from '../../content/kitap-ustkat.json';
import ucurtma from '../../content/kitap-ucurtma.json';
import dizim from '../../content/kitap-dizim.json';
import kumkale from '../../content/kitap-kumkale.json';
import cadir from '../../content/kitap-cadir.json';
import okulEn from './en/okul.json';
import doktorEn from './en/doktor.json';
import kurabiyeEn from './en/kurabiye.json';
import ingilizceRaf from './raf-en.json';
import ucurtmaEn from './en/ucurtma.json';
import type { RafKitabi } from './kitap';
import { OKUL_CANLI } from './okul-canli';
import type { KitapIcerik } from './tipler';

// JSON yüklenirken konuşmacı kimliği Kim yerine string olarak gelir.
type DosyaSatiri = { kim: string; metin: string };
type KitapDosyasi = Omit<KitapIcerik, 'kapak' | 'sayfalar'> & {
  kapak: Omit<KitapIcerik['kapak'], 'satirlar'> & { satirlar: DosyaSatiri[] };
  sayfalar: (Omit<KitapIcerik['sayfalar'][number], 'satirlar'> & { satirlar: DosyaSatiri[] })[];
};

// Aynı resim, animasyon ve ilerleme iki dilde de aynı sayfaya aittir.
function kitap(tr: KitapDosyasi, renk: string): RafKitabi {
  const icerik = tr as KitapIcerik;
  return { id: tr.id, baslik: icerik.baslik, renk, icerik };
}

const ceviriler: Record<string, KitapDosyasi> = { okul: okulEn, kurabiye: kurabiyeEn, doktor: doktorEn, ucurtma: ucurtmaEn };
const turkceRaf: RafKitabi[] = [
  { ...kitap(okul, '#E2683C'), canli: OKUL_CANLI },
  kitap(kurabiye, '#B56836'),
  kitap(alisveris, '#407C70'),
  kitap(ustkat, '#46877D'),
  kitap(cadir, '#4F83A4'),
  kitap(kumkale, '#368D99'),
  kitap(ucurtma, '#398B98'),
  kitap(doktor, '#58B9A5'),
  kitap(dizim, '#478F86'),
  // Barış 2026-11-09 yayın: çizimleri gelene kadar "yakında" (metni content/kitap-kuzu-kulak.json; yer tutucu yayına çıkmaz)
  { id: 'kuzu-kulak', baslik: cevir("Kuzu'nun Kulağı", 'Lamb’s Ear'), renk: '#7FB3D5' },
  { id: 'hasta', baslik: cevir('Kino Hasta', 'Kino Feels Sick'), renk: '#9B8BD6' },
  { id: 'havuz', baslik: cevir('Mino Havuza Girmiyor', 'Mino Won’t Get in the Pool'), renk: '#4FB9A8' },
  { id: 'karanlik', baslik: cevir('Karanlıkta Kim Var?', 'Who’s in the Dark?'), renk: '#4C5C8A' },
  { id: 'kus', baslik: cevir('Küs müyüz?', 'Are We Still Friends?'), renk: '#E57373' },
  { id: 'bebek', baslik: cevir('Ben de Bebeğim!', 'I’m a Baby, Too!'), renk: '#F48FB1' },
  { id: 'piknik', baslik: cevir('Piknik Yarına Kaldı', 'A Picnic Tomorrow'), renk: '#8BC34A' },
  { id: 'market', baslik: cevir('Markette Kayboldum', 'Lost at the Store'), renk: '#FFB74D' },
];

// Menü, kitaplık, doğrudan bağlantılar ve dublaj aynı İngilizce rafı kullanır.
export const KITAPLAR: RafKitabi[] = ingilizce() ? ingilizceRaf.map(id => {
  const kaynak = turkceRaf.find(k => k.id === id)!;
  return { ...kaynak, ...kitap(ceviriler[id], kaynak.renk) };
}) : turkceRaf;
