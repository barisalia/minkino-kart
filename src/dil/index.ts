import { ingilizce } from './tercih';
import { ortak, ortakMetni } from './ortak';
import { oyun, oyunMetni } from './oyun';
import { etkinlik, etkinlikMetni } from './etkinlik';

export { cevir, dilOku, dilSec, ingilizce, type Dil } from './tercih';

// Aynı kelime (ör. bir malzeme adı) iki oyunda farklı anlam taşıyabilir.
const oyunSayfasi = typeof location !== 'undefined' && /\/(sef|pazar|giysin|pati|doktor)\/(index\.html)?$/.test(location.pathname);
const sozluk = ingilizce() ? new Map(Object.entries(oyunSayfasi
  ? { ...etkinlik, ...oyun, ...ortak }
  : { ...oyun, ...etkinlik, ...ortak })) : new Map<string, string>();

// h() ile çevrilen bir başlığı ya da hazır ses metnini HTML izleyicisi ikinci kez çevirmesin.
const hazirMetinler = new Set(ingilizce() ? Object.values(oyunSayfasi ? oyun : etkinlik) : []);

/** Yalnızca kullanıcıya sunulan metin. Oyun kimlikleri, adresler ve kayıt anahtarları çevrilmez. */
export function metinCevir(metin: string): string {
  if (!ingilizce() || !metin) return metin;
  const s = metin.trim();
  if (!s || hazirMetinler.has(s) || !/[a-zA-ZçÇşŞıİğĞüÜöÖ]/.test(s)) return metin;
  const en = sozluk.get(s) ?? ortakMetni(s) ?? (oyunSayfasi ? oyunMetni(s) ?? etkinlikMetni(s) : etkinlikMetni(s) ?? oyunMetni(s));
  return en === undefined || en === s ? metin : metin.replace(s, () => en);
}
