// Bir harf dersinin resimli sözcükleri: Keşfet'in iki sözcüğü ve küçük harf yazmanın ("Harf canlanır") resmi aynı kaynaktan.
// Sözcük havuzunun bu harfe ait, bu yaşa uygun ve resmi gelmiş ders sözcükleri ikinci sözcük adaylarına katılır
// (sozcuk-havuzu.ts → havuzDersKartlari); ikinci sözcük gün içinde aynı kalır, günden güne sırayla değişir.
import { kutuTurlari } from './harf-kutusu-kartlari';
import { havuzDersKartlari } from './sozcuk-havuzu';
import { yasGrubu } from './yas-grubu';
import { yeniIcerikSirasi } from './ikinci-tur';

type Ders = Parameters<typeof kutuTurlari>[0];
// Yeni tur (harf Keşfet'i bir kez bitirince, ikinci-tur.ts 'kesfet'): Keşfet, Ses Balonları ve "Harf canlanır" başka iki sözcükle.
export const dersKutuTurlari = (ders: Ders) => kutuTurlari(ders, 3, Math.random, havuzDersKartlari(ders.upper, yasGrubu), undefined, yeniIcerikSirasi('kesfet', ders.id));
