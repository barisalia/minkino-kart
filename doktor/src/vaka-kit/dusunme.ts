// Minik Doktor · 5+ yaşın düşünme katmanı (Yönetici, 26 Kasım: "5–6 yaştaki çocuk 2–3 yaşla aynı akışı oynuyor; büyük çocuk çabuk
// sıkılır"). Bugün her vakada bir "Hangi alet?" sorusu: Kino aleti söylemez, derdi anlatır ("Patisine sivri bir şey batmış, neyle
// çıkaralım?"); doğru alet ve bir iki yanlış seçenek şeritte tam renkli durur. Yanlış alet cezasız: hastaya uçar, komik biçimde işe
// yaramaz ("bonk"), yerine döner; Kino ipucu verir. Doğru alet seçilince küçük bir ödül (çın, parıltı) ve akış olağan sürer.
// 2–3 ve 4 yaşta hiçbir şey değişmez. Vakalar sorularını veri.ts'te `DUSUNME_5` olarak bildirir (birim testi buradan sınar),
// sözler `DUSUNME_SOZLER`'de (kayıt: doktor/araclar/yeni-vaka-ses.mts, SOZ_SUZGEC=kd-).
import { TEST_MODU } from '../../../src/ui/dom';
import type { Nokta, Yas } from '../vaka/veri';

/** soru bu kadar bekler; çocuk seçmezse doğru alet kendini gösterir, öbürlerinin işareti söner (14 Aralık: kimse takılı kalmaz) */
export const SORU_BEKLEME_MS = 4200;

/**
 * Düşünme katmanının açıldığı yaş. 14 Aralık (Barış: "ne oynadığımı ben bile anlamıyorum", "hepsini mantığa bağlayın"): işin başında lekeleri
 * saydırmak ve birkaç aleti birden parlatmak nereye dokunulacağını belirsizleştiriyordu. Oyunda kapalı: her adımda tek alet, tek hedef.
 * Akış testleri (?test) ve deneme (?dusun) için durur.
 */
export const DUSUNME_YASI: Yas | null = typeof location === 'undefined' || TEST_MODU || new URLSearchParams(location.search).has('dusun') ? '5+' : null;

/** "Hangi alet?" (tur 'alet'): bir aşamada aleti çocuk seçer. "Önce hangisi?" (tur 'sira'): iki gerçek alet, biri bu aşamanın,
 *  öbürü sonraki bir aşamanın (`sonra`); sonrakini önce seçmek işe yaramaz, Kino sırayı ipucuyla söyler. Denetim ikisinde aynı. */
export interface AletSorusu {
  tur: 'alet' | 'sira';
  /** yalnız 'sira': yanlış seçeneğin (sonraki aletin) asıl aşaması; `asama`dan sonra gelir */ sonra?: string;
  /** sorunun sorulduğu aşama (vakanın ASAMALAR'ından) */ asama: string;
  /** doğru aletin aletDugmesi adı ve Türkçe adı (Kino'nun sorusunda bu ad geçmez) */ dogru: string; dogruAdi: string;
  /** yanlış seçenekler: şeritteki başka aletlerin aletDugmesi adları */ yanlislar: readonly string[];
  /** Kino'nun derdi anlatan sorusu ve yanlış seçimden sonraki ipucu (DUSUNME_SOZLER'deki adlar) */ soru: string; ipucu: string;
}
export type Dusunme = AletSorusu;

/** bütün vakalarda ortak söz (Dikenli Pati'nin ses klasöründe): ilk seferde doğru alet seçilince */
export const DUSUNME_ORTAK_SOZLER = { 'kd-evet': 'Evet! İşte bu alet!' } as const;
export const DUSUNME_ORTAK_SESLER: readonly string[] = Object.keys(DUSUNME_ORTAK_SOZLER);

/** bir vakanın düşünme sözleri (önceden yüklenecek ses adları) */
export const dusunmeSesleri = (d: readonly Dusunme[] | undefined): string[] => (d && d.length ? [...d.flatMap(x => [x.soru, x.ipucu]), ...DUSUNME_ORTAK_SESLER] : []);

/** sorunun çalıştığı ortam (kit ya da Dikenli Pati verir) */
export interface SoruOrtami {
  /** uçan aletin katmanı (sahne pikseliyle) */ kat: HTMLElement;
  /** öğenin ortası (sahne pikseli) */ merkez: (e: Element) => Nokta;
  soyle: (ad: string) => void;
  ses: (ad: string, kazanc?: number, hiz?: number) => void;
  kinoTepki: (poz: 'sasir' | 'sevin', ms?: number, px?: number) => void;
  ziplat: (e: HTMLElement) => void;
  parilti: (p: Nokta, boy?: number) => void;
  sure: (ms: number) => number;
  /** hasta kıkırdar (kısa zıplama) */ kikir?: () => void;
  /** biri konuşuyor mu: soru, aşamanın kendi sözünü kesmesin diye bitmesini bekler */ konusuyor?: () => boolean;
}

/** "Hangi alet?" sorusunun denetimi: düğmelere yakalama dinleyicisi takar; `baslat` aşama gelince çağrılır */
export class AletSorusuDenetimi {
  acik = false;
  cozuldu = false;
  yanlis = 0;
  private bekledi = false;
  /** doğru alet artık gösterilebilir: yanlış seçildi ya da çocuk bekledi */
  get gosterir(): boolean { return this.yanlis > 0 || this.bekledi; }
  private ucuyor = false;
  constructor(readonly d: AletSorusu, readonly dogru: HTMLElement, readonly yanlislar: readonly HTMLElement[], private readonly hedef: () => Nokta, private readonly o: SoruOrtami) {
    for (const b of yanlislar) b.addEventListener('pointerdown', e => this.yanlisSecildi(b, e), { capture: true });
    dogru.addEventListener('pointerdown', e => this.dogruSecildi(e), { capture: true });
  }
  /** soruyu açar: seçenekler tam renkli, Kino derdi anlatır */
  baslat(): void {
    if (this.acik || this.cozuldu) return;
    this.acik = true;
    for (const b of this.secenekler) b.classList.add('vk-soru-secenek');
    if (!TEST_MODU) setTimeout(() => {
      if (!this.acik || this.ucuyor) return;
      this.bekledi = true;
      for (const b of this.yanlislar) b.classList.remove('vk-soru-secenek');
    }, SORU_BEKLEME_MS);
    // aşamanın kendi sözü (hastanın ya da Kino'nun) kesilmesin: bitmesini en çok 4 sn bekler
    const sor = (kalan: number) => {
      if (!this.acik) return;
      if (kalan > 0 && this.o.konusuyor?.()) { setTimeout(() => sor(kalan - 1), this.o.sure(250)); return; }
      this.o.soyle(this.d.soru);
    };
    setTimeout(() => sor(16), this.o.sure(450));
  }
  get secenekler(): HTMLElement[] { return [this.dogru, ...this.yanlislar]; }
  /** ipucu merdiveni (zıplayan alet) yalnız bir yanlıştan sonra doğru aleti gösterir; önce bütün seçenekler */
  hedefler(): HTMLElement[] { return this.gosterir ? [this.dogru] : this.secenekler; }
  private kapat(): void {
    this.acik = false;
    for (const b of this.secenekler) b.classList.remove('vk-soru-secenek');
  }
  private dogruSecildi(e: PointerEvent): void {
    // yanlış alet uçarken de doğru alet seçilebilir: soru çözülür, uçuş biter, ipucu söylenmez
    if (!this.acik || this.cozuldu || e.button !== 0) return;
    this.cozuldu = true;
    this.kapat();
    const p = this.o.merkez(this.dogru);
    this.o.ses('e-cin', 0.55, 1.3); this.o.parilti(p, 170); this.o.kinoTepki('sevin', 600, 14);
    if (this.yanlis === 0) this.o.soyle('kd-evet');
    // aletin kalkması olağan dinleyiciyle sürer (yayılım durdurulmaz)
  }
  private yanlisSecildi(b: HTMLElement, e: PointerEvent): void {
    if (!this.acik || this.cozuldu || e.button !== 0) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (this.ucuyor) return;
    this.yanlis++;
    void this.ucur(b);
  }
  /** yanlış alet hastaya uçar, "bonk" der, işe yaramaz, yerine döner; Kino ipucu verir */
  private async ucur(b: HTMLElement): Promise<void> {
    const r0 = b.querySelector('img');
    if (!r0) return;
    this.ucuyor = true;
    const r = r0.cloneNode() as HTMLImageElement;
    const c = this.o.merkez(b), h = this.hedef(), g = b.offsetWidth || 200, y = b.offsetHeight || 200;
    r.className = 'vk-soru-ucan';
    Object.assign(r.style, { left: `${c.x - g / 2}px`, top: `${c.y - y / 2}px`, width: `${g}px`, height: `${y}px` });
    this.o.kat.append(r);
    b.classList.add('vk-kalkti');
    const dx = h.x - c.x, dy = h.y - c.y;
    this.o.ses('e-vuu', 0.5, 1.2);
    await r.animate([
      { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 220}px) rotate(160deg) scale(1.15)`, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) rotate(340deg) scale(1.05)`, offset: 0.7 },
      { transform: `translate(${dx}px, ${dy + 18}px) rotate(352deg) scale(1.25, .75)`, offset: 0.8 },
      { transform: `translate(${dx}px, ${dy}px) rotate(360deg) scale(1)`, offset: 1 },
    ], { duration: this.o.sure(900), easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => undefined);
    // bonk: işe yaramadı
    this.o.ses('e-pat', 0.7, 0.9); this.o.kinoTepki('sasir', 700, 16); this.o.kikir?.();
    setTimeout(() => this.o.ses('e-hihi', 0.5, 1.15), this.o.sure(180));
    await r.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(360deg) scale(1)` },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 140}px) rotate(250deg) scale(.95)`, offset: 0.45 },
      { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
    ], { duration: this.o.sure(700), easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => undefined);
    r.remove(); b.classList.remove('vk-kalkti');
    this.ucuyor = false;
    if (!this.acik) return;
    this.o.soyle(this.d.ipucu);
    if (this.yanlis >= 2) { this.o.ziplat(this.dogru); this.o.parilti(this.o.merkez(this.dogru), 150); }
  }
}
