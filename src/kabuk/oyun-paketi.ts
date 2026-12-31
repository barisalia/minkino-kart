/**
 * Arkadan inen üç oyun: Minik Dostlarım, Minik Şef, Minik Doktor (Barış, 31 Aralık 2026: "hemen uygulamayı açar, sonra
 * arkada insin"). Uygulama derlemesinde kabuk (yerel.ts) her sayfada çağırır:
 * - inmemiş oyunların indirilmesini başlatır, sırayla;
 * - oyunun kendisi açıldıysa ve inmediyse "hazırlanıyor" ekranını gösterir, inince oyunu açar.
 * Derlemede `oyun-paketi.json` yoksa (web, deneme APK'sı) her şey paketin içindedir, hiçbir şey yapılmaz.
 */

export type PaketOyunu = 'pati' | 'sef' | 'doktor';
export const PAKET_OYUNLARI: readonly PaketOyunu[] = ['pati', 'sef', 'doktor'];
export type Neden = '' | 'internet' | 'yer' | 'wifi' | 'hata';
export interface PaketDurumu { oyun: PaketOyunu; hazir: boolean; yuzde: number; neden: Neden }
export interface PaketEklentisi {
  durum(o: { oyun: PaketOyunu }): Promise<PaketDurumu>;
  indir(o: { oyun: PaketOyunu; izin?: boolean }): Promise<PaketDurumu>;
  addListener(olay: 'ilerleme', fn: (d: PaketDurumu) => void): unknown;
}

/** Sayfanın yolu üç oyundan biri mi: "/doktor/" → doktor */
export function yoldakiOyun(yol: string): PaketOyunu | null {
  const ad = yol.replace(/^\//, '').split('/')[0] as PaketOyunu;
  return PAKET_OYUNLARI.includes(ad) ? ad : null;
}

/** Ekranda ne yazar; `dugme` varsa çocuk ya da ebeveyn yeniden başlatabilir */
export function paketYazisi(d: PaketDurumu): { baslik: string; aciklama: string; dugme: string } {
  if (d.neden === 'internet') return { baslik: 'İnternet yok', aciklama: 'Bu oyun bir kez iniyor. İnternete bağlanınca kaldığı yerden devam eder.', dugme: 'Yeniden dene' };
  if (d.neden === 'yer') return { baslik: 'Telefonda yer kalmadı', aciklama: 'Biraz yer açıp yeniden deneyin.', dugme: 'Yeniden dene' };
  if (d.neden === 'wifi') return { baslik: 'Wi-Fi bekleniyor', aciklama: 'İsterseniz mobil internetle de indirebilirsiniz.', dugme: 'Şimdi indir' };
  if (d.neden === 'hata') return { baslik: 'Oyun inemedi', aciklama: 'Bir kez daha deneyelim.', dugme: 'Yeniden dene' };
  return { baslik: 'Oyun hazırlanıyor', aciklama: 'Bir kez iniyor, sonra internetsiz de oynanır.', dugme: '' };
}

export interface PaketOrtami {
  eklenti: PaketEklentisi;
  yol: string;
  /** Hangi oyunların arkadan indiği (oyun-paketi.json); null: hepsi paketin içinde */
  liste: () => Promise<Partial<Record<PaketOyunu, number>> | null>;
  menuye: () => void;
  yenile: () => void;
}

export async function oyunPaketiKur(o: PaketOrtami): Promise<void> {
  const oyun = yoldakiOyun(o.yol);
  const liste = await o.liste();
  if (!liste) return;
  const inecek = PAKET_OYUNLARI.filter((a) => (liste[a] ?? 0) > 0);
  if (!inecek.length) return;
  const sor = (a: PaketOyunu) => o.eklenti.durum({ oyun: a }).catch((): PaketDurumu => ({ oyun: a, hazir: false, yuzde: 0, neden: 'hata' }));
  const indir = (a: PaketOyunu, izin = false) => o.eklenti.indir({ oyun: a, izin }).catch((): PaketDurumu => ({ oyun: a, hazir: false, yuzde: 0, neden: 'hata' }));

  if (oyun && inecek.includes(oyun)) {
    const ilk = await sor(oyun);
    if (!ilk.hazir) {
      const ekran = (await import('./oyun-paketi-ekrani')).hazirlaniyor(o, oyun, () => void baslat(true));
      let bitti = false;
      const goster = (d: PaketDurumu) => {
        if (bitti || d.oyun !== oyun) return;
        if (d.hazir) {
          bitti = true;
          ekran.koy({ ...d, yuzde: 100, neden: '' });
          setTimeout(o.yenile, 350);
        } else ekran.koy(d);
      };
      const baslat = async (izin = false) => {
        ekran.koy({ oyun, hazir: false, yuzde: ekran.yuzde(), neden: '' });
        goster(await indir(oyun, izin));
      };
      o.eklenti.addListener('ilerleme', goster);
      window.addEventListener('online', () => void baslat());
      ekran.koy(ilk);
      if (ilk.neden !== 'wifi') await baslat();
    }
  }
  // Açılan oyun önce, öbürleri arkasından: uygulamanın hangi sayfasında olunursa olunsun iner
  for (const a of inecek) if (a !== oyun && !(await sor(a)).hazir) await indir(a);
}
