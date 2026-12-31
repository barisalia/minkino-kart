// Derslerin "canlanma anları" için ortak parçalar (Keşfet, Mıknatıslar, Boyama). Paket H7, CLAUDE-ASTRA-MESAJLAR.md, 19 Kasım.
// Astra'nın çizimleri assets/alfabe/{kesif,miknatis,boyama}/ altından kendiliğinden kullanılır (boya damlası 26 Aralık'ta geldi);
// çizimi olmayan an yalnız ışık, renk ve hareketle yaşanır. Test kipinde test kendi yer tutucusunu verebilir.
import { TEST_MODU } from '../../src/ui/dom';
import yildiz0 from '../../assets/alfabe/kesfet-efekt/yildiz-0.webp';
import yildiz1 from '../../assets/alfabe/kesfet-efekt/yildiz-1.webp';
import yildiz2 from '../../assets/alfabe/kesfet-efekt/yildiz-2.webp';
import './canlanma.css';

const cizimler = import.meta.glob<string>('../../assets/alfabe/{kesif,miknatis,boyama,odul,hece-koprusu,posta-kutusu,kurabiye}/*.webp', { eager: true, query: '?url', import: 'default' });
/** 'kesif/buyutec' gibi bir ad: dosya varsa adresi, yoksa undefined. */
export function canlanmaCizimi(ad: string): string | undefined {
  const deneme = TEST_MODU ? (window as { __canlanma?: Record<string, string> }).__canlanma?.[ad] : undefined;
  return deneme ?? cizimler['../../assets/alfabe/' + ad + '.webp'];
}
/** Sıralı kareler (ör. 'miknatis/kivilcim-0…2'): üçü de varsa liste, yoksa boş. */
export function canlanmaKareleri(ad: string, adet: number): string[] {
  const kareler = Array.from({ length: adet }, (_, i) => canlanmaCizimi(ad + '-' + i));
  return kareler.every(Boolean) ? kareler as string[] : [];
}
export const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bir anın bütün hareketlerini ve zamanlayıcılarını tutar; adım kapanınca hepsi birden durur, eklenen öğeler kalkar. */
export class An {
  private hareketler = new Set<Animation>();
  private zamanlar = new Set<number>();
  private ogeler = new Set<Element>();
  hareket(oge: Element, kareler: Keyframe[], ayar: KeyframeAnimationOptions): Animation {
    const a = oge.animate(kareler, ayar);
    this.hareketler.add(a);
    void a.finished.then(() => this.hareketler.delete(a), () => this.hareketler.delete(a));
    return a;
  }
  sonra(ms: number, is: () => void) {
    const z = window.setTimeout(() => { this.zamanlar.delete(z); is(); }, ms);
    this.zamanlar.add(z);
  }
  ekle<T extends Element>(kap: Element, oge: T): T { kap.append(oge); this.ogeler.add(oge); return oge; }
  kaldir(oge: Element) { oge.remove(); this.ogeler.delete(oge); }
  durdur() {
    for (const a of this.hareketler) a.cancel();
    for (const z of this.zamanlar) clearTimeout(z);
    for (const o of this.ogeler) o.remove();
    this.hareketler.clear(); this.zamanlar.clear(); this.ogeler.clear();
  }
}

/** Kabın içinde, (x, y) noktasında açılıp dağılan çizilmiş yıldızlar (kesfet-efekt/yildiz-0…2; an kendi karelerini verebilir). */
const YILDIZ_KARELERI = [yildiz0, yildiz1, yildiz2];
export function isikSac(an: An, kap: HTMLElement, x: number, y: number, ayar: { uzaklik?: number; boy?: number; kareler?: string[]; sure?: number } = {}) {
  const { uzaklik = 34, boy = 20, kareler = [], sure = 780 } = ayar, kendi = kareler.length > 0, liste = kendi ? kareler : YILDIZ_KARELERI;
  const img = an.ekle(kap, document.createElement('img')), b = kendi ? boy * 4 : Math.max(72, uzaklik * 2.3);
  img.className = kendi ? 'cn-kare' : 'cn-isik'; img.alt = ''; img.draggable = false; img.setAttribute('aria-hidden', 'true'); img.src = liste[0];
  Object.assign(img.style, { left: x - b / 2 + 'px', top: y - b / 2 + 'px', width: b + 'px', height: b + 'px' });
  const zaman = kendi ? liste.map((_, i) => sure / (liste.length + 1) * i) : [0, sure * .16, sure * .72];
  liste.forEach((k, i) => an.sonra(zaman[i], () => { img.src = k; }));
  an.hareket(img, [{ opacity: 1, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)', offset: .7 }, { opacity: 0, transform: 'scale(1.05)' }],
    { duration: sure, easing: 'ease-out', fill: 'forwards' }).finished.then(() => an.kaldir(img), () => {});
}

/** Bir öğenin kaba göre yeri (kap position: relative olmalı). */
export function kabaGore(kap: HTMLElement, oge: Element) {
  const k = kap.getBoundingClientRect(), r = oge.getBoundingClientRect();
  return { x: r.left - k.left, y: r.top - k.top, w: r.width, h: r.height, cx: r.left - k.left + r.width / 2, cy: r.top - k.top + r.height / 2 };
}
