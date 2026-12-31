/**
 * Kitaplar bölümü: kitaplık → kitabı alma (3D) → okuma.
 *
 * - Kitaplık: rafta düz kapaklar (hazır kitaplar); öbür fikirler "yakında" sırtları.
 * - Kitabı alma: kapağa dokununca kitap öne gelir; sırt, sayfa kalınlığı, gölge ve hafif eğilme belirir. Okuma modu
 *   seçilir ("Bana oku" / "Kendim bakayım"), kitap düzleşir ve kapak açılır.
 * - Okuma (tasarım: ekip/kitap/TASARIM-ONERILERI.md, öneri C): yatayda açık iki sayfa; sol sayfanın üstünde resim
 *   kenardan kenara (çerçevesiz), yazı resmin altından başlar, sağ sayfada sürer. Dikeyde tek sayfa (üstte resim, altta
 *   yazı). Kapak, raf ve tutulan kitap aynı dille: üstte çizim, altta kitabın renginde başlık. Sayfa parmakla sürüklenerek kıvrılır
 *   ve çevrilir (yaprak.ts) ya da alt köşedeki okla; sayfa okununca ileri oku nabız gibi büyüyüp küçülür. "Bana oku"da sayfa okunur, otomatik çevrilmez.
 * - Kaldığı yer, mod ve bulunan sürprizler cihazda (kayit.ts).
 */
import { erisimVarMi, kilitGoster } from '../../src/abonelik/kilit';
import { sesMotorunuAc } from '../../src/audio/motor';
import { efekt, konus, konusuyorMu, sesiAc, sus } from '../../src/audio/ses';
import kinoSevinir from '../../assets/etkinlik/pazar/kino-sevin.webp?url';
import minoSevinir from '../../assets/etkinlik/teker/mino-sevinir.webp?url';
import noktaBos from '../../assets/ortak/dugme/ilerleme-bos.webp?url';
import noktaDolu from '../../assets/ortak/dugme/ilerleme-dolu.webp?url';
import hangiKitap from '../../etkinlik/ses/son/rf-basla.mp3?url';
import { cevir, ingilizce } from '../../src/dil/tercih';
import { geriDinle } from '../../src/kabuk/yon';
import { TEST_MODU } from '../../src/ui/dom';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { Sahne } from './canli';
import { HazirResimler } from './hazir-resim';
import { ilerleme, kayitOku, kayitYaz, type OkumaModu } from './kayit';
import { MetinSayfasi, ebeveynSayfasi } from './metin';
import { kitapSesleriniHazirla, kitapSesleriTam } from './kitap-ses';
import { Okuyucu } from './okuyucu';
import type { KitapIcerik, Kim, SayfaCanli } from './tipler';
import { kitapVarliklari, sayfaAnahtari, type KitapVarliklari } from './varlik';
import { kitapOlcusu, resimEnCok, SON_SAYFA, VARSAYILAN_KAYNAK, type KitapOlcu } from './yerlesim';
import { Yaprak } from './yaprak';

/** Kitaplığın dikey ölçüleri (kitap.css): .kt-raf-ekran üst + alt dolgusu, .kt-raflar satır arası, raf tahtası */
const RAF_DIKEY = { pay: 92, ara: 30, tahta: 9 };

export interface RafKitabi {
  id: string;
  baslik: string;
  renk: string;
  /** Hazır kitap (yoksa "yakında" sırtı) */
  icerik?: KitapIcerik;
  canli?: Record<number, SayfaCanli>;
  /** Rafta ve menüde gösterilmez (Barış 2026-11-10: Kino Okula Başlıyor kaldırıldı); çizimleri öbür kitapların yedeği */
  gizli?: boolean;
}

/** Dik kapağın altındaki seri adı */
function seriAdi(): HTMLElement {
  const s = document.createElement('div');
  s.className = 'kt-seri';
  s.textContent = cevir('Mino ile Kino', 'Mino and Kino');
  return s;
}

const sure = (ms: number) => (TEST_MODU ? Math.min(ms, 40) : ms);
/** Çevirme, hedef sayfanın resmi hazır değilse en çok bu kadar bekler (ms) */
const RESIM_BEKLE = 1200;
const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const kare = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const sesliOkuma = { ikon: CIZIM.dinle, isaret: ISARET.dinle, ad: cevir('Bana oku', 'Read to me') };
const ilkOkuma = ingilizce() ? { ikon: CIZIM.album, isaret: ISARET.album, ad: 'Follow the words' } : sesliOkuma;
const tekBasinaOku = cevir('Kendim bakayım', 'Read on my own');

function dugme(sinif: string, ikon: string, etiket: string, tik: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `yuvarlak kucuk ${sinif}`;
  b.setAttribute('aria-label', etiket);
  b.innerHTML = `<span class="ikon" aria-hidden="true">${ikon}</span>`;
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    efekt.dokunma();
    tik();
  });
  return b;
}

/** Bir sayfa yüzü: kitabın sol / sağ sayfası ya da dikeyde tek sayfa */
interface Yuz {
  el: HTMLElement;
  sahne?: Sahne;
  /** Sayfanın metni (okuma bundan); yatayda sağ sayfanın yüzünde */
  metin?: MetinSayfasi;
  /** Yatayda sol sayfa: aynı metnin resim altındaki parçası (solEl) bu yüzde durur */
  metinSol?: MetinSayfasi;
}

export class Kitaplik {
  readonly el: HTMLElement;
  private raf: HTMLElement;
  private sahneEl: HTMLElement;
  private geriBtn: HTMLButtonElement;
  private menuden = false;
  private modBtn: HTMLButtonElement;
  private rafIleriBtn: HTMLButtonElement;
  private rafGeriBtn: HTMLButtonElement;
  private okuma = ilkOkuma;
  private durum: 'raf' | 'tutuluyor' | 'acik' = 'raf';
  private kitap: RafKitabi | null = null;
  /** Son sayfa (ebeveyn sayfası + Son): 0 kapak, 1..n sayfalar, n + 1 son; kitaba göre (1. kitap 15, 2. kitap 14) */
  private get son() {
    return (this.kitap?.icerik?.sayfalar.length ?? SON_SAYFA - 1) + 1;
  }
  private varlik: KitapVarliklari = kitapVarliklari('');
  private olcu: KitapOlcu = kitapOlcusu(innerWidth, innerHeight);
  /** Sayfa resimlerinin kaynak boyu (yerlesim.json → kapak.boy); resim alanı bunu aşmaz */
  private kaynak(): [number, number] {
    return this.varlik.yerlesim.sayfalar.kapak?.boy ?? VARSAYILAN_KAYNAK;
  }
  private okuyucu = new Okuyucu();
  /** Okuyucu henüz başlamadan, sayfanın yerleşmesini bekleyen isteği de iptal edebilmek için. */
  private okumaNo = 0;
  private mod: OkumaModu = 'oku';
  private sayfa = 0;
  // açık kitap
  private kitapEl: HTMLElement | null = null;
  private sol: Yuz | null = null;
  private sag: Yuz | null = null;
  private yaprak: Yaprak | null = null;
  private cevriliyor = false;
  /** Rafa çıkınca artar: sürmekte olan çevirme kendi numarasını eskimiş bulur ve hiçbir şey yapmadan biter */
  private cevirmeNo = 0;
  private hazirResim = new HazirResimler();
  private suruklendi = false;
  private tutulan: { el: HTMLElement; yuz: Yuz; golge: HTMLElement; modlar: HTMLElement } | null = null;
  /** Son sayfada sevinç bitene kadar hedef parlamaz */
  private sonHazir = 0;
  private modAcikZamanlayici = 0;
  /** Raftaki hazır kitapların kapakları: kitap id → kapak düğmesi, kapak sahnesi, resim kaynağının boyu */
  private rafKapaklar = new Map<string, { kapak: HTMLElement; sahne: Sahne; kaynak: [number, number] }>();
  /** Tutulan / açılan kitabın raftaki kapağı (geri uçuş, rafa dönüş) */
  private get rafKapak(): HTMLElement | null {
    return (this.kitap && this.rafKapaklar.get(this.kitap.id)?.kapak) || null;
  }

  constructor(
    private kitaplar: RafKitabi[],
    private cikis: () => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'mk-kok kt-kok';
    this.el.dataset.durum = 'raf';
    this.raf = document.createElement('div');
    this.raf.className = 'kt-raf-ekran';
    this.sahneEl = document.createElement('div');
    this.sahneEl.className = 'kt-sahne';
    this.geriBtn = dugme('kt-geri', CIZIM.ev, cevir('Geri', 'Back'), () => this.geri());
    this.modBtn = dugme('kt-mod', this.okuma.ikon, this.okuma.ad, () => this.modDegistir(this.mod === 'oku' ? 'bak' : 'oku'));
    this.rafGeriBtn = document.createElement('button');
    this.rafGeriBtn.type = 'button';
    this.rafGeriBtn.className = 'kt-raf-ok kt-raf-ok-geri';
    this.rafGeriBtn.dataset.canli = 'onceki';
    this.rafGeriBtn.setAttribute('aria-label', cevir('Önceki kitaplar', 'Previous books'));
    this.rafGeriBtn.hidden = true;
    this.rafGeriBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      efekt.dokunma();
      this.raf.scrollBy({ left: -this.raf.clientWidth, behavior: 'smooth' });
    });
    this.rafIleriBtn = document.createElement('button');
    this.rafIleriBtn.type = 'button';
    this.rafIleriBtn.className = 'kt-raf-ok kt-raf-ok-ileri';
    this.rafIleriBtn.dataset.canli = 'sonraki';
    this.rafIleriBtn.setAttribute('aria-label', cevir('Sonraki kitaplar', 'More books'));
    this.rafIleriBtn.hidden = true;
    this.rafIleriBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      efekt.dokunma();
      this.raf.scrollBy({ left: this.raf.clientWidth, behavior: 'smooth' });
    });
    this.raf.addEventListener('scroll', () => this.rafOkGuncelle(), { passive: true });
    this.el.append(this.raf, this.rafGeriBtn, this.rafIleriBtn, this.sahneEl, this.geriBtn, this.modBtn);
    this.el.addEventListener('pointerdown', () => sesiAc(), { capture: true });
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
    const k = kayitOku();
    if (k.mod) this.mod = k.mod;
    this.modGoster();
    this.rafKur();
    dokunDaveti(this.raf, '.kt-raf-kapak', { ara: 2200, dursun: () => this.durum !== 'raf', ses: () => { if (!konusuyorMu()) this.rafSor(); } });
    // kitabın sonu: kısa sevinçten sonra tek hedef "Kitaplığa dön" parlar; boş yere dokununca yeniden (parlat.ts)
    dokunDaveti(this.el, '.kt-son .kt-rafa', {
      ilk: 1000, ara: 2100,
      dursun: () => this.durum !== 'acik' || this.sayfa !== this.son || this.cevriliyor || performance.now() < this.sonHazir || !!this.el.querySelector('.kt-eb-acik'),
    });
    addEventListener('resize', () => this.yenidenOlcu());
    addEventListener('pagehide', () => {
      if (this.menuden) this.menudenCik();
    });
    geriDinle(() => {
      if (this.durum === 'raf') return false;
      this.geri();
      return true;
    });
    // test / izleme
    (window as unknown as { __kitap: unknown }).__kitap = {
      durum: () => this.durum,
      sayfa: () => this.sayfa,
      mod: () => this.mod,
      cevriliyor: () => this.cevriliyor,
      sevinc: () => this.sevincSayisi,
      okunan: () => this.okuyucu.gecmis.slice(),
      okuyor: () => this.okuyucu.aktif,
      kaynak: () => ({ ...this.okuyucu.kaynak }),
      sahne: () => (this.sol?.sahne ?? this.sag?.sahne)?.durum() ?? null,
      olcu: () => this.olcu,
      cevir: (yon: 1 | -1) => this.cevir(yon),
    };
  }

  // ---------------------------------------------------------------- kitaplık

  /** Raf açılınca ve boş yere dokununca: "Hangi kitabı açalım? Sen seç!" (Etkinlik Kitapları rafının kaydı) */
  rafSor() {
    if (!TEST_MODU && this.durum === 'raf') void konus(ingilizce() ? 'Which book shall we open? You choose!' : hangiKitap);
  }

  private rafKur() {
    this.raf.replaceChildren();
    this.rafKapaklar.clear();
    const raflar = document.createElement('div');
    raflar.className = 'kt-raflar';
    const ustSatir = document.createElement('div');
    ustSatir.className = 'kt-raf-satir';
    const altSatir = document.createElement('div');
    altSatir.className = 'kt-raf-satir';
    const gorunenler = this.kitaplar.filter((k) => !k.gizli);
    const hazirSayi = gorunenler.filter((k) => Boolean(k.icerik)).length;
    const ustLimit = Math.ceil(hazirSayi / 2);
    let hazirNo = 0;
    for (const k of gorunenler) {
      const oge = document.createElement('div');
      oge.className = 'kt-raf-oge';
      if (k.icerik) {
        const kapak = document.createElement('button');
        kapak.type = 'button';
        kapak.className = 'kt-raf-kapak';
        kapak.dataset.kitap = k.id;
        kapak.setAttribute('aria-label', k.baslik);
        kapak.style.setProperty('--kapak', k.renk);
        const varlik = kitapVarliklari(k.id);
        const s = new Sahne({ no: 0, renk: k.icerik.kapak.renk, tarif: k.icerik.kapak.tarif, etiket: cevir('Kapak', 'Cover'), canli: k.canli?.[0], varlik });
        const ad = document.createElement('div');
        ad.className = 'kt-kapak-baslik';
        ad.textContent = k.baslik;
        kapak.append(s.el, ad, seriAdi());
        // 3 kitap ücretsiz (okul, doktor, kurabiye), diğerleri premium (src/engine/erisim.ts → kitap/<id>)
        kapak.addEventListener('click', () => { if (erisimVarMi('kitap/' + k.id, this.el)) this.tut(k, kapak); });
        kilitGoster(kapak, 'kitap/' + k.id);
        this.rafKapaklar.set(k.id, { kapak, sahne: s, kaynak: varlik.yerlesim.sayfalar.kapak?.boy ?? VARSAYILAN_KAYNAK });
        oge.append(kapak);
        (hazirNo++ < ustLimit ? ustSatir : altSatir).append(oge);
      } else {
        const sirt = document.createElement('button');
        sirt.type = 'button';
        sirt.className = 'kt-sirt-kitap';
        sirt.style.setProperty('--sirt', k.renk);
        sirt.style.setProperty('--uz', String(k.baslik.length));
        const durum = cevir('yakında', 'coming soon');
        sirt.setAttribute('aria-label', `${k.baslik} (${durum})`);
        const ad = document.createElement('span');
        ad.className = 'kt-sirt-ad';
        ad.textContent = k.baslik;
        const yakinda = document.createElement('span');
        yakinda.className = 'kt-yakinda';
        yakinda.textContent = durum;
        sirt.append(ad, yakinda);
        sirt.addEventListener('click', () => {
          efekt.tink();
          sirt.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-7%)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-2%)' }, { transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
        });
        oge.append(sirt);
        altSatir.append(oge);
      }
    }
    raflar.append(ustSatir, altSatir);
    this.raf.append(raflar);
    this.rafOlcu();
  }

  /**
   * Raf ölçüleri: kapak açık kitabın sayfa oranında (tutulunca aynı kitap öne gelir); sırtlar kapağın %80-98'i.
   * Kapakta çizim üstte kenardan kenara (netlik: kaynak eni / 3'ü aşmaz), altında kitabın renginde başlık.
   */
  private rafOlcu() {
    const w = innerWidth;
    const h = innerHeight;
    const yatay = w > h;
    const kisaYatay = yatay && h <= 500;
    const gorunenSayi = this.kitaplar.filter((k) => !k.gizli).length;
    const o = kitapOlcusu(w, h);
    const oran = o.pw / o.ph;
    let kapakH: number;
    let ikiRaf = false;
    if (kisaYatay) {
      // Yatay telefonda tam iki raf kesilmeden sığar; ek kitaplar sağa doğru kayar (çizilmiş okla).
      kapakH = Math.round(Math.max(122, Math.min((h - 70) / 2, 156)));
    } else if (yatay && gorunenSayi > 6 && h < 900) {
      // Tablette bütün raflar alt tahtasıyla birlikte kesilmeden sığar. Kısa ve geniş tablette (1280×720, 1024×600) iki uzun raf
      // daha büyük kapak verir; tek sırt kendi başına üçüncü rafa düşmez.
      const { pay, ara, tahta } = RAF_DIKEY;
      const uc = (h - pay - 2 * ara) / 3 - tahta;
      const enler = [...this.raf.querySelectorAll('.kt-raf-satir')].map((s) => {
        const kapak = s.querySelectorAll('.kt-raf-kapak').length, sirt = s.querySelectorAll('.kt-sirt-kitap').length;
        return (w * 0.96 - 20 * kapak - 6 * sirt) / (oran * kapak + 0.17 * sirt);
      });
      const iki = Math.min((h - pay - ara) / 2 - tahta, ...enler);
      ikiRaf = iki > uc;
      kapakH = Math.floor(Math.min(Math.max(uc, iki), 204));
    } else {
      // Dik tablette dört raf da kesilmeden sığsın.
      // Büyük tablette (1366×1024) bir rafa dört kapak sığar; son sırtlar rafsız dördüncü sıraya taşmaz.
      const dortlu = gorunenSayi > 6 ? (Math.min(w * 0.96, 1180) / 4 - 20) / oran : 240;
      kapakH = Math.floor(yatay ? Math.min(h * 0.42, 240, dortlu) : Math.min(w * 0.5, 260, w >= 600 ? (h - 250) / 4 : 260));
    }
    let kapakW = Math.round(kapakH * oran);
    if (kisaYatay) {
      // Kapaklar yandan yarım kalmaz (25 Aralık): okların arasına yalnız bütün sütunlar sığar, raf tam o kadar geniştir.
      const pay = 20; // rafın her kitaptaki yan payı (.kt-raf-oge dolgusu + kapağın kenar boşluğu)
      const yer = w - 2 * 74;
      const toplam = Math.max(1, ...[...this.raf.querySelectorAll('.kt-raf-satir')].map((s) => s.childElementCount));
      const sutun = Math.min(toplam, Math.max(2, Math.round(yer / (kapakW + pay))));
      if (sutun * (kapakW + pay) > yer) {
        kapakW = Math.floor(yer / sutun) - pay;
        kapakH = Math.round(kapakW / oran);
      }
      // çift sayı: 1,5 kat ekranda da tam piksele oturur, raf parçalarının arasında ince çizgi görünmez
      kapakW -= kapakW % 2;
      const en = sutun * (kapakW + pay);
      this.raf.style.setProperty('--raf-en', `${en}px`);
      this.raf.style.setProperty('--raf-yan', `${Math.floor((w - en) / 4) * 2}px`);
    }
    this.raf.classList.toggle('kt-raf-yatay', kisaYatay);
    this.raf.classList.toggle('kt-raf-iki', ikiRaf);
    this.raf.style.setProperty('--kapak-h', `${kapakH}px`);
    this.raf.style.setProperty('--kapak-w', `${kapakW}px`);
    for (const { sahne, kaynak } of this.rafKapaklar.values()) {
      const rw = Math.min(kapakW, resimEnCok(kaynak));
      const rh = Math.round(rw / sahne.oran);
      const pay = (kapakW - rw) / 2;
      // yatık kapak: resim üstte, başlık altta; dik kapak: başlık üstte, resim ortanın biraz üstünde
      const ust = yatay ? pay : Math.round((kapakH - rh) * 0.46);
      Object.assign(sahne.el.style, { left: `${pay}px`, top: `${ust}px`, width: `${rw}px`, height: `${rh}px` });
      const kap = sahne.el.parentElement;
      kap?.classList.toggle('kt-dik', !yatay);
      kap?.style.setProperty('--baslik-ust', yatay ? `${rh + 2 * pay}px` : '0px');
      kap?.style.setProperty('--baslik-alt', yatay ? '0px' : `${kapakH - ust}px`);
      sahne.boyutla(rw, rh);
    }
    requestAnimationFrame(() => this.rafOkGuncelle());
  }

  private rafOkGuncelle() {
    const yatayKayar = this.raf.classList.contains('kt-raf-yatay') && this.durum === 'raf';
    if (!yatayKayar) {
      this.rafGeriBtn.hidden = true;
      this.rafIleriBtn.hidden = true;
      return;
    }
    const tas = this.raf.scrollWidth - this.raf.clientWidth;
    this.rafGeriBtn.hidden = tas <= 8 || this.raf.scrollLeft <= 6;
    this.rafIleriBtn.hidden = tas <= 8 || this.raf.scrollLeft >= tas - 6;
  }

  /** Yazı tipi (Fraunces) paralel yüklendikten sonra açık sayfa veya tutulan kapağın yazı ölçüsünü tazeler. */
  yaziYuklendi() {
    if (this.durum === 'acik' && this.kitapEl) {
      this.yuzleriOlc();
    } else if (this.durum === 'tutuluyor' && this.tutulan) {
      const { pw, ph } = this.olcu;
      this.yuzBoyutla(this.tutulan.yuz, pw, ph);
    }
  }

  // ---------------------------------------------------------------- kitabı alma (3D)

  private kapakYuzu(k: RafKitabi, varlik: KitapVarliklari, canli: boolean): Yuz {
    const ic = k.icerik!;
    const el = document.createElement('div');
    el.className = 'kt-sayfa kt-kapak-yuz';
    el.style.setProperty('--kapak', k.renk);
    const sahne = new Sahne({ no: 0, renk: ic.kapak.renk, tarif: ic.kapak.tarif, etiket: cevir('Kapak', 'Cover'), canli: k.canli?.[0], varlik, soz: (kim, m) => this.okuyucu.anSozu(kim, m), bulundu: (id) => this.bulundu(0, id) });
    const metin = new MetinSayfasi(ic.kapak.satirlar, { baslik: ic.baslik, satirTik: (i) => this.satirOku(i, 0) });
    metin.el.classList.add('kt-kapak-metin');
    // dikey kapakta başlık resmin üstünde, kapak sözü altında (solEl); yatayda ikisi de resmin altında
    metin.solEl.classList.add('kt-kapak-metin', 'kt-kapak-alt');
    el.append(sahne.el, metin.el, metin.solEl, seriAdi());
    if (canli) sahne.okumaSuruyor = () => this.okuyucu.aktif;
    return { el, sahne, metin };
  }

  private tut(k: RafKitabi, kapakEl: HTMLElement) {
    if (this.durum !== 'raf' || !k.icerik) return;
    efekt.cevir();
    this.kitap = k;
    this.varlik = kitapVarliklari(k.id);
    this.durumYaz('tutuluyor');
    this.rafOkGuncelle();
    this.olcu = kitapOlcusu(innerWidth, innerHeight, this.kaynak());
    const { pw, ph } = this.olcu;
    // tutulan kitap: ön kapak + sırt + sayfa kalınlığı (üst, alt, yan) + arka kapak
    const kutu = document.createElement('div');
    kutu.className = 'kt-tutulan';
    kutu.style.setProperty('--kapak', k.renk);
    Object.assign(kutu.style, { width: `${pw}px`, height: `${ph}px` });
    const yuz = this.kapakYuzu(k, this.varlik, true);
    yuz.el.classList.add('kt-t-on');
    const parca = (s: string) => {
      const d = document.createElement('div');
      d.className = s;
      return d;
    };
    kutu.append(parca('kt-t-arka'), parca('kt-t-sirt'), parca('kt-t-kenar'), parca('kt-t-ust'), parca('kt-t-alt'), yuz.el);
    const golge = parca('kt-t-golge');
    Object.assign(golge.style, { width: `${pw}px`, height: `${Math.round(ph * 0.16)}px` });
    const modlar = document.createElement('div');
    modlar.className = 'kt-modlar';
    const modIcerik = (ikon: string, yazi: string) => `<span class="ikon" aria-hidden="true">${ikon}</span><span>${yazi}</span>`;
    const modDugme = (m: OkumaModu, ikon: string, yazi: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `od-genis kt-mod-sec kt-mod-${m}`;
      b.dataset.mod = m;
      b.innerHTML = modIcerik(ikon, yazi);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        efekt.secim();
        void this.ac(m);
      });
      return b;
    };
    this.okuma = ilkOkuma;
    const oku = modDugme('oku', this.okuma.isaret, this.okuma.ad);
    modlar.append(oku, modDugme('bak', ISARET.goz, tekBasinaOku));
    // Kısmen seslendirilmiş kitapta mevcut satırlar yine çalar. Düğme ancak kitap tamamlanınca değişir.
    if (ingilizce()) void kitapSesleriniHazirla().then(() => {
      if (this.kitap !== k || this.durum === 'raf' || !k.icerik || !kitapSesleriTam(k.icerik)) return;
      this.okuma = sesliOkuma;
      oku.innerHTML = modIcerik(this.okuma.isaret, this.okuma.ad);
      this.modGoster();
    });
    this.sahneEl.replaceChildren(golge, kutu, modlar);
    // yazı kitap sahnedeyken ölçülür (sığdırma için yüzün gerçek boyu gerekir)
    this.yuzBoyutla(yuz, pw, ph);
    const buTutulan = { el: kutu, yuz, golge, modlar };
    this.tutulan = buTutulan;
    yuz.sahne?.baslat();
    // FLIP: raftaki kapağın yerinden öne
    const r = kapakEl.getBoundingClientRect();
    const hedef = this.tutulanYeri();
    const s = r.height / ph;
    kutu.style.transition = 'none';
    kutu.style.transform = `translate3d(${r.left}px, ${r.top}px, 0) scale(${s})`;
    kapakEl.style.visibility = 'hidden';
    void kutu.offsetWidth;
    kutu.style.transition = `transform ${sure(700)}ms cubic-bezier(.25,.8,.3,1)`;
    kutu.style.transform = hedef.donusum;
    golge.style.transform = hedef.golge;
    window.clearTimeout(this.modAcikZamanlayici);
    this.modAcikZamanlayici = window.setTimeout(() => {
      if (this.durum === 'tutuluyor' && this.tutulan === buTutulan) this.el.classList.add('kt-mod-acik');
    }, sure(450));
  }

  /** Tutulan kitabın yeri: yatayda solda (modlar sağda), dikeyde üstte (modlar altta); hafif eğik */
  private tutulanYeri(egik = true) {
    const { pw, ph } = this.olcu;
    const w = innerWidth;
    const h = innerHeight;
    const yatay = w > h;
    const ustPay = 60;
    const s = yatay ? Math.min(1, (h - ustPay - 14) / ph, (w * 0.48) / pw) : Math.min(1, (h * 0.56) / ph, (w * 0.78) / pw);
    const x = yatay ? Math.max(24, w * 0.3 - (pw * s) / 2) : (w - pw * s) / 2;
    const y = yatay ? ustPay + Math.max(0, (h - ustPay - 14 - ph * s) / 2) : Math.max(ustPay + 8, h * 0.1);
    const don = egik ? ' rotateY(17deg) rotateX(-9deg)' : '';
    return {
      donusum: `translate3d(${x}px, ${y}px, 0) scale(${s})${don}`,
      golge: `translate3d(${x + pw * s * 0.1}px, ${y + ph * s * 0.93}px, 0) scale(${s})`,
    };
  }

  /**
   * Yüzün ölçüleri. Resim çizimin oranında ve netlik sınırında (kitapOlcusu), sayfanın üstünde kenardan kenara
   * (sayfa çizimden genişse eşit payla ortada). Yazı resmin altından başlar: yatayda sol sayfada resmin altına sığan
   * satırlar, kalanı sağ sayfada (MetinSayfasi.sigdir böler); dikeyde hepsi resmin altında. Kapakta resmin altında
   * başlık. Resim büyütülmez, kırpılmaz.
   */
  private yuzBoyutla(y: Yuz, w: number, h: number) {
    Object.assign(y.el.style, { width: `${w}px`, height: `${h}px` });
    const { resimW, resimH } = this.olcu;
    const kapak = y.el.classList.contains('kt-kapak-yuz');
    const resimSayfasi = this.varlik.yerlesim.sayfalar[y.sahne?.el.dataset.sayfa ?? ''];
    const kenaraKadar = !kapak && !!resimSayfasi?.tam && !this.kitap?.canli;
    const rw = kenaraKadar ? w : Math.min(resimW, w);
    y.el.classList.toggle('kt-tam-en', kenaraKadar);
    const rh = Math.round((rw * resimH) / resimW);
    const pay = Math.max(0, Math.round((w - rw) / 2));
    y.el.style.setProperty('--resim-h', `${y.sahne ? rh + 2 * pay : 0}px`);
    // dikey kapak (uzun): resim ortanın biraz üstünde, başlık üstünde, kapak sözü altında
    const dikKapak = kapak && h > w * 1.2;
    y.el.classList.toggle('kt-dik', dikKapak);
    const ust = dikKapak ? Math.round((h - rh) * 0.46) : pay;
    if (kapak && y.metin) {
      Object.assign(y.metin.el.style, dikKapak ? { top: '0px', bottom: 'auto', height: `${ust}px` } : { top: '', bottom: '', height: '' });
      Object.assign(y.metin.solEl.style, dikKapak ? { top: `${ust + rh}px`, height: `${h - ust - rh}px` } : { top: '', height: '' });
      y.metin.solEl.classList.toggle('kt-yok', !dikKapak);
    }
    if (y.sahne) {
      Object.assign(y.sahne.el.style, { left: `${pay}px`, top: `${ust}px`, width: `${rw}px`, height: `${rh}px` });
      y.sahne.el.classList.toggle('kt-pay', pay > 0);
      y.sahne.boyutla(rw, rh);
    }
    // yatay sol sayfa: metnin resim altındaki parçası (en az iki satırlık yer yoksa gizli)
    if (y.metinSol) y.metinSol.solEl.classList.toggle('kt-yok', h - rh - 2 * pay < 64);
    if (y.metin) {
      if (kapak) y.metin.sigdir(dikKapak ? Math.min(34, w * 0.1) : Math.min(30, h * 0.085), 11);
      // en büyük boy sayfa enine göre (telefonda 23-25 px, tablette 30-34 px)
      else y.metin.sigdir(this.olcu.yatay ? Math.max(23, Math.min(54, w * 0.058)) : Math.max(25, Math.min(34, w * 0.046)), ingilizce() ? 11 : 13);
    }
    const eb = y.el.querySelector<HTMLElement>('.kt-ebeveyn');
    if (eb) {
      const ic = eb.querySelector<HTMLElement>('.kt-metin-ic')!;
      for (let px = 17; px >= 11; px -= 0.5) {
        eb.style.setProperty('--yazi', `${px}px`);
        const cs = getComputedStyle(eb);
        if (ic.scrollHeight <= eb.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) break;
      }
    }
  }

  // ---------------------------------------------------------------- açma

  async baglantidanAc(id: string, sayfa: number) {
    const kitap = this.kitaplar.find((k) => k.id === id && k.icerik);
    if (!kitap?.icerik || this.durum !== 'raf') return;
    if (!erisimVarMi('kitap/' + id, this.el)) return;
    this.menuden = true;
    this.kitap = kitap;
    this.varlik = kitapVarliklari(kitap.id);
    this.olcu = kitapOlcusu(innerWidth, innerHeight, this.kaynak());
    this.modDegistir('oku', false);
    this.durumYaz('acik');
    this.rafOkGuncelle();
    // Menü her kapakta sayfa=1 gönderiyor. Kaldığı yeri acikKur kaydetmeden önce al.
    const kayit = ilerleme(id).sayfa;
    const devam = sayfa === 1 && kayit > 0 && kayit < this.son;
    const hedef = devam ? kayit : Math.min(kitap.icerik.sayfalar.length, Math.max(1, sayfa));
    this.acikKur(hedef);
    // Kayıtları tam olan İngilizce kitapta düğme "Read to me" olur (raftan açılışla aynı).
    if (ingilizce()) void kitapSesleriniHazirla().then(() => {
      if (this.kitap !== kitap || !kitap.icerik || !kitapSesleriTam(kitap.icerik)) return;
      this.okuma = sesliOkuma;
      this.modGoster();
    });
    // Menüdeki dokunuş önceki belgede kaldı. Okuma için bu sayfanın ses bağlamını aç.
    if (!TEST_MODU) sesMotorunuAc();
    this.cevrildi();
  }

  private async ac(mod: OkumaModu, baslangic?: number) {
    if (this.durum !== 'tutuluyor' || !this.tutulan || !this.kitap?.icerik) return;
    this.modDegistir(mod, false);
    const t = this.tutulan;
    window.clearTimeout(this.modAcikZamanlayici);
    this.el.classList.remove('kt-mod-acik');
    // Kapak sağa kayarken mod düğmeleri kapağın üstünde hayalet gibi kalmasın (anında kalkar)
    t.modlar.style.transition = 'none';
    t.modlar.style.opacity = '0';
    t.modlar.style.visibility = 'hidden';
    t.modlar.style.pointerEvents = 'none';
    // kitap düzleşir ve okuma yerine gelir (kapak sağ sayfanın yerinde)
    const { pw, x, y, yatay } = this.olcu;
    const kx = yatay ? x + pw : x;
    t.el.style.transition = `transform ${sure(600)}ms cubic-bezier(.4,.1,.3,1)`;
    t.el.style.transform = `translate3d(${kx}px, ${y}px, 0) scale(1)`;
    t.golge.style.opacity = '0';
    await bekle(sure(640));
    if ((this.durum as string) !== 'tutuluyor' || this.tutulan !== t) return; // bu arada rafa dönüldü
    const ilk = baslangic ?? ilerleme(this.kitap.id).sayfa;
    const hedef = ilk >= 1 && ilk < this.son ? ilk : 1;
    // açık kitaba geç: önce kapalı (sayfa 0), sonra kapak açılır
    t.yuz.sahne?.durdur();
    this.durumYaz('acik');
    this.tutulan = null;
    this.acikKur(0);
    await kare();
    // "Bana oku": anlatıcı kapaktaki sözü okur (kapalı kitabın kapağında), sonra kapak açılır
    if (this.mod === 'oku' && this.sag?.metin) {
      const okundu = await this.okuyucu.sayfaOku(this.sag.metin, 'kapak');
      if (!okundu || (this.durum as string) !== 'acik' || this.sayfa !== 0) return;
      await bekle(sure(250));
    }
    await this.cevir(1, hedef, sure(900));
  }

  /** Açık kitabın iskeleti: cilt, sayfa kalınlıkları, oluk gölgesi, köşeler */
  private acikKur(sayfa: number) {
    this.okumayiDurdur();
    this.sol?.sahne?.durdur();
    this.sag?.sahne?.durdur();
    const { pw, ph, x, y, yatay } = this.olcu;
    const k = document.createElement('div');
    k.className = `kt-kitap ${yatay ? 'kt-yatay' : 'kt-dikey'}`;
    k.style.setProperty('--kapak', this.kitap!.renk);
    Object.assign(k.style, { left: `${x}px`, top: `${y}px`, width: `${yatay ? pw * 2 : pw}px`, height: `${ph}px` });
    const cilt = document.createElement('div');
    cilt.className = 'kt-cilt';
    const kalinSol = document.createElement('div');
    kalinSol.className = 'kt-kalinlik kt-kalinlik-sol';
    const kalinSag = document.createElement('div');
    kalinSag.className = 'kt-kalinlik kt-kalinlik-sag';
    const oluk = document.createElement('div');
    oluk.className = 'kt-oluk';
    const ileri = document.createElement('button');
    ileri.type = 'button';
    ileri.className = 'kt-kose kt-kose-ileri';
    ileri.dataset.canli = 'sonraki';
    ileri.setAttribute('aria-label', cevir('Sonraki sayfa', 'Next page'));
    ileri.addEventListener('click', (e) => {
      e.stopPropagation();
      void this.cevir(1);
    });
    const geri = document.createElement('button');
    geri.type = 'button';
    geri.className = 'kt-kose kt-kose-geri';
    geri.dataset.canli = 'onceki';
    geri.setAttribute('aria-label', cevir('Önceki sayfa', 'Previous page'));
    geri.addEventListener('click', (e) => {
      e.stopPropagation();
      void this.cevir(-1);
    });
    const altGolge = document.createElement('div');
    altGolge.className = 'kt-alt-golge';
    k.append(cilt, kalinSol, kalinSag, oluk, altGolge, ileri, geri);
    this.kitapEl = k;
    this.surukleKur(k);
    this.sahneEl.replaceChildren(k);
    this.sayfaKur(sayfa);
  }

  /** Durağan açık sayfa(lar)ı kurar */
  private sayfaKur(sayfa: number) {
    const k = this.kitapEl!;
    this.sol?.sahne?.durdur();
    this.sag?.sahne?.durdur();
    this.sol?.el.remove();
    this.sag?.el.remove();
    this.sayfa = sayfa;
    const { yatay } = this.olcu;
    if (yatay) {
      this.sag = this.yuzYap(sayfa, 'sag');
      this.sol = this.yuzYap(sayfa, 'sol', this.sag.metin);
    } else {
      this.sol = null;
      this.sag = this.yuzYap(sayfa, 'tek');
    }
    const oluk = k.querySelector('.kt-oluk')!;
    for (const y of [this.sol, this.sag]) if (y) k.insertBefore(y.el, oluk);
    this.yuzleriOlc();
    k.dataset.sayfa = String(sayfa);
    k.classList.toggle('kt-kapali', sayfa === 0);
    k.classList.toggle('kt-sonda', sayfa === this.son);
    this.kalinlikGoster();
    for (const y of [this.sol, this.sag]) {
      if (y?.sahne) {
        y.sahne.okumaSuruyor = () => this.okuyucu.aktif;
        y.sahne.baslat();
      }
    }
    this.kaydet();
    this.komsuHazirla();
  }

  /** Açık sayfanın bir sonrası ile bir öncesi önceden iner ve çözülür */
  private komsuHazirla() {
    const s = this.sayfa;
    this.hazirResim.tut([s + 1, s - 1].filter((n) => n >= 0 && n <= this.son), (n) => this.sayfaResimleri(n));
  }

  /** Sayfanın ilk bakışta görünen resimleri: sahne, durağan pozlar ve konuşan yüzler */
  private sayfaResimleri(n: number): string[] {
    if (n === this.son) return [kinoSevinir, minoSevinir, this.varlik.url('arka.webp')].filter((u): u is string => !!u);
    const y = this.varlik.yerlesim.sayfalar[sayfaAnahtari(n)];
    const pozlar = Object.values(y?.katmanlar ?? {}).flatMap((k) => k.pozlar);
    const satirlar = n === 0 ? [] : this.kitap!.icerik!.sayfalar[n - 1].satirlar;
    return [...[y?.zemin ?? y?.tam, ...pozlar].map((a) => this.varlik.url(a)), ...satirlar.filter((l) => l.kim !== 'anlatici').map((l) => this.yuzResmi(l.kim))].filter((u): u is string => !!u);
  }

  private yuzleriOlc() {
    const { pw, ph, yatay } = this.olcu;
    if (this.sol) {
      this.sol.el.style.left = '0px';
      this.yuzBoyutla(this.sol, pw, ph);
    }
    if (this.sag) {
      this.sag.el.style.left = yatay ? `${pw}px` : '0px';
      this.yuzBoyutla(this.sag, pw, ph);
    }
  }

  /** Sayfa yüzü: yatayda sol = resim, sağ = yazı; dikeyde tek = resim + yazı. 0 = kapak, son = ebeveyn + son */
  private yuzYap(sayfa: number, yer: 'sol' | 'sag' | 'tek', ortak?: MetinSayfasi): Yuz {
    const ic = this.kitap!.icerik!;
    const el = document.createElement('div');
    el.className = `kt-sayfa kt-sayfa-${yer}`;
    if (sayfa === 0) {
      if (yer === 'sol') {
        el.classList.add('kt-bos');
        return { el };
      }
      const y = this.kapakYuzu(this.kitap!, this.varlik, true);
      y.el.classList.add(`kt-sayfa-${yer}`);
      return y;
    }
    if (sayfa === this.son) {
      if (yer === 'sol' || yer === 'tek') el.append(this.sevincSayfasi());
      if (yer === 'sag' || yer === 'tek') el.append(this.sonSayfasi());
      if (yer === 'sol' || yer === 'tek') this.ebeveynKur(el, ic.ebeveyn);
      el.classList.add('kt-son');
      return { el };
    }
    const s = ic.sayfalar[sayfa - 1];
    const y: Yuz = { el };
    if (yer !== 'sag') {
      y.sahne = new Sahne({
        kitapId: ic.id, no: sayfa, renk: s.renk, tarif: s.tarif, canli: this.kitap!.canli?.[sayfa], varlik: this.varlik, resim: (u) => this.hazirResim.al(sayfa, u),
        kutuYazisi: ingilizce() && ic.id === 'ustkat' && sayfa === 6 ? 'Pillows' : undefined,
        soz: (kim, m) => this.okuyucu.anSozu(kim, m), bulundu: (id) => this.bulundu(sayfa, id),
      });
      el.append(y.sahne.el);
    }
    if (yer === 'sol' && ortak) {
      // aynı sayfanın metni: resmin altına sığan satırlar burada durur (bölme sağ yüz ölçülürken)
      y.metinSol = ortak;
      el.append(ortak.solEl);
    }
    if (yer !== 'sol') {
      const no = ic.arkaKapak ? `${2 * sayfa - 1}–${2 * sayfa}` : sayfa;
      y.metin = new MetinSayfasi(s.satirlar, { no, satirTik: (i) => this.satirOku(i, sayfa), yuz: (kim) => this.yuzResmi(kim), resim: (u) => this.hazirResim.al(sayfa, u) });
      el.append(y.metin.el);
    }
    return y;
  }

  /** Konuşanın küçük yüzü: kitabın kendi çiziminden; yoksa (çizimi gelmemiş kitap) aynı karakterin ilk kitaptaki yüzü */
  private yuzResmi(kim: Kim): string | null {
    const ad = `yuz-${kim}.webp`;
    return this.varlik.url(ad) ?? kitapVarliklari('okul').url(ad);
  }

  /** Son sayfanın çocuğa ayrılan yanı: Kino ile Mino sevinir, "Son" yazar */
  private sevincSayfasi(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'kt-sevinc';
    const son = document.createElement('div');
    son.className = 'kt-son-yazi';
    son.textContent = cevir('Son', 'The End');
    const ikili = document.createElement('div');
    ikili.className = 'kt-sevinenler';
    for (const src of [kinoSevinir, minoSevinir]) {
      const i = this.hazirResim.al(this.son, src);
      i.alt = '';
      i.draggable = false;
      ikili.append(i);
    }
    el.append(son, ikili);
    return el;
  }

  /** Anne baba yazısı çocuğun ekranında durmaz: küçük yazıya dokununca sayfanın üstüne açılır */
  private ebeveynKur(sayfa: HTMLElement, e: KitapIcerik['ebeveyn']) {
    const kat = document.createElement('div');
    kat.className = 'kt-eb-kat';
    const ac = document.createElement('button');
    ac.type = 'button';
    ac.className = 'kt-eb-ac';
    ac.textContent = cevir('Anne babalar için', 'For parents');
    const goster = (acik: boolean) => {
      kat.classList.toggle('kt-eb-acik', acik);
      ac.setAttribute('aria-expanded', String(acik));
    };
    ac.setAttribute('aria-expanded', 'false');
    ac.addEventListener('click', (o) => {
      o.stopPropagation();
      efekt.dokunma();
      goster(true);
    });
    kat.append(ebeveynSayfasi(e), dugme('kt-eb-kapat', CIZIM.kapat, cevir('Kapat', 'Close'), () => goster(false)));
    sayfa.append(ac, kat);
  }

  /** Kitabın sonuna gelince: ikili kısaca zıplar, kutlama sesi çalar; ardından tek hedef parlar */
  /** Kaç kez sevinildi (test / izleme) */
  private sevincSayisi = 0;
  private sonSevinci() {
    this.sevincSayisi++;
    this.sonHazir = performance.now() + sure(2300);
    efekt.konfeti();
    this.kitapEl?.classList.add('kt-seviniyor');
    window.setTimeout(() => this.kitapEl?.classList.remove('kt-seviniyor'), sure(2300));
  }

  private sonSayfasi(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'kt-son-ic';
    // bulunan uğur böcekleri (her sayfada bir tane): çizilmiş ilerleme noktaları
    const ugur = document.createElement('div');
    ugur.className = 'kt-ugurlar';
    const bulunan = ilerleme(this.kitap!.id).bulunan;
    for (let i = 0; i < this.son; i++) {
      const n = new Image();
      n.className = 'kt-ug-nokta';
      n.alt = '';
      n.src = (bulunan[sayfaAnahtari(i)] ?? []).includes('ugur') ? noktaDolu : noktaBos;
      ugur.append(n);
    }
    const dugmeler = document.createElement('div');
    dugmeler.className = 'kt-son-dugmeler';
    const bastan = dugme('kt-bastan', CIZIM.yeniden, cevir('Baştan oku', 'Read again'), () => void this.bastan());
    const rafa = dugme('kt-rafa', CIZIM.album, cevir('Kitaplığa dön', 'Back to the bookshelf'), () => this.rafaDon());
    dugmeler.append(rafa, bastan);
    const arka = this.kitap?.icerik?.arkaKapak;
    const resim = arka && this.varlik.url('arka.webp');
    if (arka && resim) {
      el.classList.add('kt-arka-kapak');
      const cizim = new Image();
      cizim.src = resim;
      cizim.alt = cevir('Arka kapak', 'Back cover');
      const yazi = document.createElement('p');
      yazi.textContent = arka;
      el.append(cizim, yazi, dugmeler);
    } else {
      el.append(ugur, dugmeler);
    }
    return el;
  }

  private kalinlikGoster() {
    const k = this.kitapEl!;
    const oran = this.sayfa / this.son;
    k.style.setProperty('--sol-kalin', `${(this.sayfa === 0 ? 0 : 2 + 7 * oran).toFixed(1)}px`);
    k.style.setProperty('--sag-kalin', `${(2 + 7 * (1 - oran)).toFixed(1)}px`);
  }

  // ---------------------------------------------------------------- sayfa çevirme

  private izinli(yon: 1 | -1) {
    return yon === 1 ? this.sayfa < this.son : this.sayfa > (this.olcu.yatay ? 0 : 0);
  }

  /** Çevirme için yaprak kurar: alttaki sayfalar hedefe geçer, yaprak eski sayfanın kopyasını taşır */
  private yaprakKur(yon: 1 | -1, hedef: number): { bitir: () => void; iptal: () => void } {
    const k = this.kitapEl!;
    const no = this.cevirmeNo;
    const { pw, ph, yatay } = this.olcu;
    const eskiSol = this.sol;
    const eskiSag = this.sag;
    eskiSol?.sahne?.durdur();
    eskiSag?.sahne?.durdur();
    const yeniSag = this.yuzYap(hedef, yatay ? 'sag' : 'tek');
    const yeniSol = yatay ? this.yuzYap(hedef, 'sol', yeniSag.metin) : null;
    // ölç (kopyalar doğru boyda olsun)
    const olcBunu = (y: Yuz | null, sol: boolean) => {
      if (!y) return;
      y.el.style.left = sol || !yatay ? '0px' : `${pw}px`;
      this.yuzBoyutla(y, pw, ph);
    };
    const oluk = k.querySelector('.kt-oluk')!;
    // yer tutucu ölçümü için önce kitaba (görünmez) eklenir
    for (const [y, sol] of [[yeniSol, true], [yeniSag, false]] as const) {
      if (!y) continue;
      y.el.style.visibility = 'hidden';
      k.insertBefore(y.el, oluk);
      olcBunu(y, sol);
    }
    let yaprak: Yaprak;
    const altGolge = k.querySelector<HTMLElement>('.kt-alt-golge')!;
    if (yatay) {
      if (yon === 1) {
        // sağ sayfa (yazı) sola döner; arkasında hedefin sol sayfası (resim). Altta: sol eski kalır, sağ yeni.
        yaprak = new Yaprak({ x: pw, y: 0, w: pw, h: ph, omurga: 'sol', aci0: 0, aci1: -180, on: eskiSag!.el, arka: yeniSol!.el });
        eskiSag!.el.style.visibility = 'hidden';
        yeniSag.el.style.visibility = '';
        altGolge.className = 'kt-alt-golge kt-ag-sag';
      } else {
        yaprak = new Yaprak({ x: 0, y: 0, w: pw, h: ph, omurga: 'sag', aci0: 0, aci1: 180, on: eskiSol!.el, arka: yeniSag.el });
        eskiSol!.el.style.visibility = 'hidden';
        yeniSol!.el.style.visibility = '';
        altGolge.className = 'kt-alt-golge kt-ag-sol';
      }
    } else if (yon === 1) {
      yaprak = new Yaprak({ x: 0, y: 0, w: pw, h: ph, omurga: 'sol', aci0: 0, aci1: -180, on: eskiSag!.el, arka: null });
      eskiSag!.el.style.visibility = 'hidden';
      yeniSag.el.style.visibility = '';
      altGolge.className = 'kt-alt-golge kt-ag-tek';
    } else {
      // dikey geri: önceki sayfa soldan gelip üstü kapatır
      yaprak = new Yaprak({ x: 0, y: 0, w: pw, h: ph, omurga: 'sol', aci0: -180, aci1: 0, on: yeniSag.el, arka: null });
      altGolge.className = 'kt-alt-golge kt-ag-tek';
    }
    k.insertBefore(yaprak.el, altGolge.nextSibling);
    this.yaprak = yaprak;
    const temizle = () => {
      yaprak.kaldir();
      if (this.yaprak === yaprak) this.yaprak = null; // bu sırada başka kitap açıldıysa onun yaprağına dokunma
      altGolge.style.opacity = '0';
    };
    return {
      bitir: () => {
        temizle();
        // Sayfa dönerken kitap kapatıldıysa kurulacak sayfa yok (14 Aralık).
        if (this.kitapEl !== k || this.cevirmeNo !== no) {
          yeniSol?.sahne?.durdur();
          yeniSag.sahne?.durdur();
          return;
        }
        eskiSol?.el.remove();
        eskiSag?.el.remove();
        for (const y of [yeniSol, yeniSag]) if (y) y.el.style.visibility = '';
        this.sol = yeniSol;
        this.sag = yeniSag;
        this.sayfa = hedef;
        k.dataset.sayfa = String(hedef);
        k.classList.toggle('kt-kapali', hedef === 0);
        k.classList.toggle('kt-sonda', hedef === this.son);
        this.kalinlikGoster();
        for (const y of [this.sol, this.sag]) {
          if (y?.sahne) {
            y.sahne.okumaSuruyor = () => this.okuyucu.aktif;
            y.sahne.baslat();
          }
        }
        this.kaydet();
        this.komsuHazirla();
      },
      iptal: () => {
        temizle();
        yeniSol?.sahne?.durdur();
        yeniSag.sahne?.durdur();
        yeniSol?.el.remove();
        yeniSag.el.remove();
        for (const y of [eskiSol, eskiSag]) if (y) y.el.style.visibility = '';
        eskiSol?.sahne?.baslat();
        eskiSag?.sahne?.baslat();
        this.hazirResim.birak(hedef); // resimleri vazgeçilen sayfaya verildi, yeniden hazırlanır
        this.komsuHazirla();
      },
    };
  }

  private golgeAyarla(p: number) {
    const g = this.kitapEl?.querySelector<HTMLElement>('.kt-alt-golge');
    if (g) g.style.opacity = (Math.sin(Math.PI * p) * 0.55).toFixed(3);
  }

  /** Dokunarak (köşe) çevirme: yaprak kendiliğinden döner */
  async cevir(yon: 1 | -1, hedef = this.sayfa + yon, ms = 760, okuma = true) {
    if (this.durum !== 'acik' || this.cevriliyor || !this.izinli(yon)) return;
    this.cevriliyor = true;
    this.okumayiDurdur();
    const no = this.cevirmeNo;
    const k = this.kitapEl;
    await this.hazirResim.bekle(hedef, RESIM_BEKLE);
    // Beklerken rafa çıkıldıysa ya da ekran dönüp kitap yeniden kurulduysa çevirme başlamaz.
    if (no !== this.cevirmeNo || this.kitapEl !== k) return;
    efekt.sayfa();
    const c = this.yaprakKur(yon, hedef);
    await this.oynat(0, 1, sure(ms));
    c.bitir();
    if (no !== this.cevirmeNo) return; // rafa çıkıldı: bayrağı rafaDon sıfırladı, melodi ve okuma yok
    this.cevriliyor = false;
    if (okuma) this.cevrildi();
  }

  private oynat(p0: number, p1: number, ms: number): Promise<void> {
    const no = this.cevirmeNo;
    return new Promise((coz) => {
      const bas = performance.now();
      const adim = (t: number) => {
        if (no !== this.cevirmeNo) return coz();
        const u = Math.min(1, (t - bas) / Math.max(1, ms));
        // yumuşak başla, yumuşak dur
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const p = p0 + (p1 - p0) * e;
        this.yaprak?.ayarla(p);
        this.golgeAyarla(p);
        if (u < 1) requestAnimationFrame(adim);
        else coz();
      };
      requestAnimationFrame(adim);
    });
  }

  private cevrildi() {
    this.etkilesim();
    this.kitapEl?.classList.remove('kt-okundu');
    if (this.sayfa === this.son) this.sonSevinci();
    if (this.mod === 'oku') void this.sayfayiOku();
  }

  private okumayiDurdur() {
    this.okumaNo++;
    this.okuyucu.dur();
    this.sag?.metin?.vurgula(-1);
  }

  private async sayfayiOku() {
    const m = this.sag?.metin;
    if (!m || this.cevriliyor || this.sayfa === 0 || this.sayfa === this.son) return;
    const no = ++this.okumaNo;
    this.okuyucu.hazirla(m);
    await bekle(sure(450));
    if (no !== this.okumaNo || this.sag?.metin !== m || this.cevriliyor || this.mod !== 'oku') return;
    const okundu = await this.okuyucu.sayfaOku(m, sayfaAnahtari(this.sayfa));
    if (okundu && this.sag?.metin === m) this.kitapEl?.classList.add('kt-okundu');
  }

  private satirOku(i: number, sayfa: number) {
    if (this.cevriliyor) return;
    this.etkilesim();
    const m = this.durum === 'tutuluyor' ? this.tutulan?.yuz.metin : sayfa === this.sayfa ? this.sag?.metin : undefined;
    if (!m) return;
    this.okumaNo++;
    void this.okuyucu.tekSatir(m, sayfaAnahtari(sayfa), i);
  }

  /** Parmakla sürükleme: yatay hareket 10 px'i geçince yaprak parmağı izler */
  private surukleKur(k: HTMLElement) {
    let bas: { x: number; y: number; t: number; id: number } | null = null;
    let c: { bitir: () => void; iptal: () => void } | null = null;
    let yon: 1 | -1 = 1;
    let p = 0;
    let son = { x: 0, t: 0, v: 0 };
    let raf = 0;
    let bekleyenP = 0;
    let no = 0;
    const ciz = () => {
      raf = 0;
      this.yaprak?.ayarla(bekleyenP);
      this.golgeAyarla(bekleyenP);
    };
    k.addEventListener('pointerdown', (e) => {
      this.etkilesim();
      if (this.cevriliyor || !e.isPrimary) return;
      bas = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      this.suruklendi = false;
      son = { x: e.clientX, t: performance.now(), v: 0 };
    });
    k.addEventListener('pointermove', (e) => {
      if (!bas || e.pointerId !== bas.id) return;
      const dx = e.clientX - bas.x;
      const dy = e.clientY - bas.y;
      const simdi = performance.now();
      son = { x: e.clientX, t: simdi, v: (e.clientX - son.x) / Math.max(1, simdi - son.t) };
      if (!c) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        yon = dx < 0 ? 1 : -1;
        if (!this.izinli(yon) || this.cevriliyor) {
          bas = null;
          return;
        }
        // Resim hazır değilse yaprak kısa süre parmağın altında bekler.
        if (!this.hazirResim.hazirMi(this.sayfa + yon) && simdi - bas.t < RESIM_BEKLE) return;
        this.suruklendi = true;
        this.cevriliyor = true;
        this.okumayiDurdur();
        no = this.cevirmeNo;
        k.setPointerCapture(e.pointerId);
        efekt.sayfa();
        c = this.yaprakKur(yon, this.sayfa + yon);
      }
      p = Math.min(1, Math.max(0, (-dx * yon) / (this.olcu.pw * 1.15)));
      bekleyenP = p;
      if (!raf) raf = requestAnimationFrame(ciz);
    });
    const birak = async (e: PointerEvent) => {
      if (!bas || e.pointerId !== bas.id) return;
      bas = null;
      if (!c) return;
      const cc = c;
      c = null;
      if (raf) cancelAnimationFrame(raf), (raf = 0);
      const buNo = no;
      // hızlı fiske de çevirir
      const tamam = p > 0.33 || -son.v * yon > 0.45;
      await this.oynat(p, tamam ? 1 : 0, sure(Math.max(140, 420 * (tamam ? 1 - p : p))));
      if (buNo !== this.cevirmeNo) {
        cc.bitir(); // rafa çıkıldı: yalnız yaprak kaldırılır
        return;
      }
      if (tamam) {
        cc.bitir();
        this.cevriliyor = false;
        this.cevrildi();
      } else {
        cc.iptal();
        this.cevriliyor = false;
      }
    };
    k.addEventListener('pointerup', (e) => void birak(e));
    k.addEventListener('pointercancel', (e) => void birak(e));
    // sürüklemeden sonra gelen tıklama sahnede bir şey tetiklemesin
    k.addEventListener(
      'click',
      (e) => {
        if (this.suruklendi) {
          e.stopPropagation();
          e.preventDefault();
          this.suruklendi = false;
        }
      },
      { capture: true },
    );
  }

  // ---------------------------------------------------------------- mod, ses, kayıt

  private modDegistir(m: OkumaModu, oku = true) {
    this.mod = m;
    const k = kayitOku();
    k.mod = m;
    kayitYaz(k);
    this.modGoster();
    if (m === 'bak') this.okumayiDurdur();
    else if (oku && this.durum === 'acik') void this.sayfayiOku();
  }

  private modGoster() {
    this.modBtn.innerHTML = `<span class="ikon" aria-hidden="true">${this.mod === 'oku' ? this.okuma.ikon : CIZIM.goz}</span>`;
    this.modBtn.setAttribute('aria-label', ingilizce() ? this.okuma.ad : this.mod === 'oku' ? 'Bana oku açık' : tekBasinaOku);
    this.modBtn.setAttribute('aria-pressed', String(this.mod === 'oku'));
    this.modBtn.dataset.mod = this.mod;
  }

  private bulundu(sayfa: number, id: string) {
    if (!this.kitap) return;
    const i = ilerleme(this.kitap.id);
    const a = sayfaAnahtari(sayfa);
    const l = (i.bulunan[a] ??= []);
    if (!l.includes(id)) l.push(id);
    kayitYaz(kayitOku());
  }

  private kaydet() {
    if (!this.kitap) return;
    const i = ilerleme(this.kitap.id);
    if (this.sayfa === this.son) {
      if (i.sayfa !== 0) i.bitti++;
      i.sayfa = 0;
    } else if (this.sayfa > 0) i.sayfa = this.sayfa;
    kayitYaz(kayitOku());
  }

  private etkilesim() {
    this.sol?.sahne?.etkilesim();
    this.sag?.sahne?.etkilesim();
  }

  // ---------------------------------------------------------------- geri, ölçü

  private async bastan() {
    if (this.durum !== 'acik') return;
    this.okumayiDurdur();
    this.sayfaKur(1);
    this.cevrildi();
  }

  private rafaDon() {
    this.menuden = false;
    this.cevirmeNo++;
    this.hazirResim.birak();
    window.clearTimeout(this.modAcikZamanlayici);
    this.okumayiDurdur();
    this.sol?.sahne?.durdur();
    this.sag?.sahne?.durdur();
    this.tutulan?.yuz.sahne?.durdur();
    this.sol = this.sag = null;
    this.tutulan = null;
    this.kitapEl = null;
    this.yaprak = null;
    this.cevriliyor = false;
    this.durumYaz('raf');
    this.el.classList.remove('kt-mod-acik');
    this.rafOkGuncelle();
    this.sahneEl.replaceChildren();
    if (this.rafKapak) {
      this.rafKapak.style.visibility = '';
      this.rafKapak.animate([{ transform: 'translateY(-6%) scale(1.04)' }, { transform: 'none' }], { duration: sure(380), easing: 'ease-out' });
    }
  }

  /** Yalnız raftan seçilen kitapta geri oku gösterilir. */
  private durumYaz(d: 'raf' | 'tutuluyor' | 'acik') {
    const degisti = (d === 'raf') !== (this.durum === 'raf');
    this.durum = d;
    this.el.dataset.durum = d;
    if (degisti) {
      const ev = d === 'raf' || this.menuden;
      this.geriBtn.querySelector('.ikon')!.innerHTML = ev ? CIZIM.ev : CIZIM.geri;
      this.geriBtn.setAttribute('aria-label', ev ? cevir('Ana menü', 'Home') : cevir('Geri', 'Back'));
    }
  }

  private menudenCik() {
    this.cevirmeNo++;
    this.okumayiDurdur();
    this.sol?.sahne?.durdur();
    this.sag?.sahne?.durdur();
  }

  private geri() {
    if (this.durum === 'raf' || this.menuden) {
      if (this.menuden) this.menudenCik();
      else sus();
      this.cikis();
      return;
    }
    if (this.durum === 'tutuluyor' && this.tutulan && this.rafKapak) {
      // kitap rafa geri uçar
      window.clearTimeout(this.modAcikZamanlayici);
      const r = this.rafKapak.getBoundingClientRect();
      const t = this.tutulan;
      t.el.style.transition = `transform ${sure(450)}ms ease-in`;
      t.el.style.transform = `translate3d(${r.left}px, ${r.top}px, 0) scale(${r.height / this.olcu.ph})`;
      t.golge.style.opacity = '0';
      t.modlar.style.transition = 'none';
      t.modlar.style.opacity = '0';
      t.modlar.style.visibility = 'hidden';
      this.el.classList.remove('kt-mod-acik');
      window.setTimeout(() => this.rafaDon(), sure(460));
      return;
    }
    this.rafaDon();
  }

  private yenidenOlcu() {
    this.rafOlcu();
    const yeni = kitapOlcusu(innerWidth, innerHeight, this.kaynak());
    const degisti = yeni.yatay !== this.olcu.yatay || yeni.pw !== this.olcu.pw || yeni.ph !== this.olcu.ph;
    this.olcu = yeni;
    if (!degisti) return;
    if (this.durum === 'acik') {
      this.cevriliyor = false;
      this.cevirmeNo++;
      this.yaprak?.kaldir();
      this.yaprak = null;
      this.acikKur(this.sayfa);
    } else if (this.durum === 'tutuluyor' && this.tutulan) {
      const { pw, ph } = this.olcu;
      Object.assign(this.tutulan.el.style, { width: `${pw}px`, height: `${ph}px`, transition: 'none' });
      this.yuzBoyutla(this.tutulan.yuz, pw, ph);
      const h = this.tutulanYeri();
      this.tutulan.el.style.transform = h.donusum;
      this.tutulan.golge.style.transform = h.golge;
    }
  }
}
