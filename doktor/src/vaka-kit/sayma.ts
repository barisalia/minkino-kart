// Minik Doktor · 5+ yaşın düşünme katmanı, sayma ve gözlem (Yönetici, 26 Kasım: "Kaç leke kaldı?", "Kaç buz küpü?" sahnede zaten olan
// nesnelerle). Kino sorar ("Kaç leke var? Birlikte sayalım!"); sayılacak her nesnenin çevresinde yumuşak bir halka atar. Çocuk her
// birine dokundukça halka dolar, Kino sayıyı söyler ("Bir!", "İki!"…). Sayılmış nesneye yeniden dokunmak sayıyı artırmaz, yalnız
// halka kıpırdar (birebir eşleme). Sonuncusunda Kino toplamı söyler ("Dört leke!"), küçük bir ödül (çın, parıltı) ve akış sürer.
// Ekranda yazı ve rakam yok. Ceza yok. 2–3 ve 4 yaşta açılmaz (vaka, DUSUNME_YASI'nda kurar). Sözler vakanın DUSUNME_SOZLER'inde;
// sayı sözleri (kd-say-1…) Y4'ün klasöründe (ses.ts adları bütün klasörlerde arar). Bu dosya Doktor-Klinik'in (Y3, Y4); öbür vakalar da kullanabilir.
// Halkaların görünüşü sayma.css (vaka kendi sahnesinde yükler; veri.ts bu dosyayı CSS olmadan da içe alabilsin).
import type { Nokta } from '../vaka/veri';


/** sayının sözü: kd-say-bir "Bir!" … (en çok SAYI_EN_COK). Adlarda rakam yok: kayıt aracı "-2" sonekini ikinci söyleyiş sayar.
 *  "Dört!" tek başına klonda çoğu alışta "dirt" çıkıyor (Klinik, altı alış); 26 Kasım'da Harf'ın alışını Scribe "Dört" duydu, o kayıtlı.
 *  Sayım sekize kadar (Y12'de 5+'ta sekiz kar tanesi). */
const SAYI_ADLARI = ['bir', 'iki', 'uc', 'dort', 'bes', 'alti', 'yedi', 'sekiz'] as const;
export const SAYI_EN_COK = SAYI_ADLARI.length;
export const sayiSozu = (n: number): string => `kd-say-${SAYI_ADLARI[n - 1]}`;
export const SAYI_SOZLERI = {
  'kd-say-bir': 'Bir!', 'kd-say-iki': 'İki!', 'kd-say-uc': 'Üç!', 'kd-say-dort': 'Dört!', 'kd-say-bes': 'Beş!', 'kd-say-alti': 'Altı!', 'kd-say-yedi': 'Yedi!', 'kd-say-sekiz': 'Sekiz!',
} as const;

/** bir vakanın sayma sorusu: hangi aşamanın başında, kaç nesne, Kino'nun sorusu ve toplamı söyleyen sözü */
export interface SaymaSorusu {
  tur: 'say';
  /** sorunun açıldığı aşama; o aşamanın kendi işi sayma bitince başlar */ asama: string;
  /** Kino'nun sorusu ve toplam sözü (DUSUNME_SOZLER'deki adlar) */ soru: string; son: string;
}
/** sayma sorusunun önceden yüklenecek sesleri */
export const saymaSesleri = (d: readonly SaymaSorusu[], adet: number): string[] =>
  d.length ? [...d.flatMap(x => [x.soru, x.son]), ...Array.from({ length: Math.min(adet, SAYI_EN_COK) }, (_, i) => sayiSozu(i + 1))] : [];

/** sayılacak nesne: sahne pikseliyle ortası ve halkanın yarıçapı */
export interface SayilanNesne { ortasi: Nokta; yaricap: number; }
export interface SaymaOrtami {
  /** halkaların katmanı (sahne pikseliyle) */ kat: HTMLElement;
  soyle: (ad: string) => void;
  ses: (ad: string, kazanc?: number, hiz?: number) => void;
  kinoTepki: (poz: 'sasir' | 'sevin', ms?: number, px?: number) => void;
  parilti: (p: Nokta, boy?: number) => void;
  sure: (ms: number) => number;
  /** biri konuşuyor mu: soru, aşamanın kendi sözünü kesmesin */ konusuyor?: () => boolean;
  /** sayılan nesnenin kendi tepkisi (hasta kıkırdar, küp zıplar) */ dokunuldu?: (i: number) => void;
}

export class SaymaDenetimi {
  acik = false;
  bitti = false;
  readonly sayilan: number[] = [];
  private halkalar: HTMLElement[] = [];
  private bitince: (() => void) | null = null;
  constructor(readonly d: SaymaSorusu, private readonly nesneler: () => readonly SayilanNesne[], private readonly o: SaymaOrtami) {}
  get adet(): number { return this.nesneler().length; }
  /** sayma açılır: halkalar belirir, Kino sorar; bitince `sonra` çağrılır */
  baslat(sonra: () => void): void {
    if (this.acik || this.bitti) { if (this.bitti) sonra(); return; }
    const n = this.nesneler();
    if (!n.length) { this.bitti = true; sonra(); return; }
    this.acik = true; this.bitince = sonra;
    this.halkalar = n.map((x, i) => {
      const h = document.createElement('div'); h.className = 'vk-say-halka';
      const r = x.yaricap;
      Object.assign(h.style, { left: `${x.ortasi.x - r}px`, top: `${x.ortasi.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px`, animationDelay: `${(i * 0.18).toFixed(2)}s` });
      this.o.kat.append(h);
      h.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: this.o.sure(320), delay: this.o.sure(i * 110), easing: 'ease-out', fill: 'backwards' });
      return h;
    });
    const sor = (kalan: number) => {
      if (!this.acik) return;
      if (kalan > 0 && this.o.konusuyor?.()) { setTimeout(() => sor(kalan - 1), this.o.sure(250)); return; }
      this.o.soyle(this.d.soru);
    };
    setTimeout(() => sor(16), this.o.sure(350));
  }
  /** sayılmamış nesnelerin halkaları (ipucu merdiveni bunları zıplatır) */
  hedefler(): HTMLElement[] { return this.halkalar.filter((_, i) => !this.sayilan.includes(i)); }
  /** sahnedeki bir dokunuş: bir nesneye denk gelirse sayar (true döner: dokunuş tüketildi) */
  dokun(p: Nokta): boolean {
    if (!this.acik) return false;
    const n = this.nesneler();
    let en = -1, enUzak = Infinity;
    n.forEach((x, i) => { const d = Math.hypot(p.x - x.ortasi.x, p.y - x.ortasi.y); if (d <= x.yaricap * 1.15 && d < enUzak) { en = i; enUzak = d; } });
    if (en < 0) return false;
    const h = this.halkalar[en];
    if (this.sayilan.includes(en)) {
      // sayılmış olanı yeniden saymayız: halka kıpırdar
      h?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(0)' }], { duration: this.o.sure(260), easing: 'ease-in-out' });
      this.o.ses('e-tik', 0.4, 0.9);
      return true;
    }
    this.sayilan.push(en);
    const kac = this.sayilan.length;
    h?.classList.add('vk-sayildi');
    h?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: this.o.sure(280), easing: 'ease-out' });
    this.o.ses('e-tik', 0.55, 1 + kac * 0.08);
    this.o.parilti(n[en].ortasi, Math.max(120, n[en].yaricap * 1.2));
    this.o.dokunuldu?.(en);
    if (kac <= SAYI_EN_COK) this.o.soyle(sayiSozu(kac));
    if (kac >= n.length) {
      this.acik = false; this.bitti = true;
      setTimeout(() => {
        this.o.ses('e-cin', 0.55, 1.3); this.o.kinoTepki('sevin', 800, 18);
        for (const x of n) this.o.parilti(x.ortasi, 150);
        this.o.soyle(this.d.son);
        const halkalar = this.halkalar; this.halkalar = [];
        for (const x of halkalar) x.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: this.o.sure(380), easing: 'ease-in', fill: 'forwards' }).finished.then(() => x.remove(), () => x.remove());
        const b = this.bitince; this.bitince = null;
        setTimeout(() => b?.(), this.o.sure(900));
      }, this.o.sure(650));
    }
    return true;
  }
  /** vaka kapanırken (geri) halkaları kaldırır */
  kapat(): void { this.acik = false; for (const h of this.halkalar) h.remove(); this.halkalar = []; this.bitince = null; }
}
