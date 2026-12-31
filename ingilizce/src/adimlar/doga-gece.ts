/**
 * Doğa adası · Day and Night (6. ders): gökyüzü sırayla gündüz ve gece olur ("It's daytime!" / "It's nighttime!"). Polly o
 * vakitte görülen şeyi sorar ("Where is the moon?"); çocuk seçer, seçtiği göğe çıkar ve orada kalır. Çeldiriciler öbür
 * vaktin şeyleri (gündüz soruda ay ve yıldız). Sonunda "Good night, moon and stars!". Fon iki ayrı çizim (gündüz, gece) ve
 * onların ön tepeleri: güneş ile ay tepelerin arkasından doğar, vakit değişince yine oraya iner. Çiçek ile ağaç gece de yerinde
 * durur, yalnız gece rengini alır. Yanlış seçilen ay gündüz tepenin arkasından başını uzatıp geri düşer, çiçek gece uyuya kalır. Parçalar kelime resimlerinin kalın çizgili hâli (assets/ingilizce/gece-gunduz).
 */
import { h } from '../../../src/ui/dom';
import { cizim, kutla, ucur } from '../kit';
import { kelimeBul, kelimeMetni, soru } from '../icerik';
import type { AdaOyunu2 } from './ada-oyunlari-veri2';
import { kelimeKarti, secimBaslat, type Kart } from './ada-secim';
import { oyunDuzeni, yasam, type AdimBaglami } from './ortak';

export function dogaGeceKur(b: AdimBaglami, o: Extract<AdaOyunu2, { ad: 'gece' }>): () => void {
  const y = yasam();
  const { masa } = oyunDuzeni(b.alan, 'ing-ao ing-ao-gece');
  const gok = h('div.ing-ao-gok', { 'data-vakit': 'day' });
  const G = 'gece-gunduz/';
  const katman = (ad: string, sinif: string) => cizim(G + ad, sinif);
  /** gündüz çiziminin üstünde gece hâli: vakit değişince yavaşça belirir */
  const ikiHal = (ad: string, sinif: string) => {
    const el = h('div', {}, katman(ad, 'ing-ao-gok-hal'), katman(ad + '-gece', 'ing-ao-gok-hal ing-ao-gok-aksam'));
    el.className = sinif;
    return el;
  };
  const gokyuzu = h('div.ing-ao-gok-cisimler');
  const yerde = h('div.ing-ao-gok-cimen', {}, ikiHal('agac', 'ing-ao-gok-agac'));
  gok.append(...[katman('gunduz', 'ing-ao-gok-fon'), katman('gece', 'ing-ao-gok-fon ing-ao-gok-aksam'), gokyuzu,
    katman('gunduz-on', 'ing-ao-gok-tepe'), katman('gece-on', 'ing-ao-gok-tepe ing-ao-gok-aksam'), yerde].filter((x) => !!x));
  const vakitYap = (vakit: 'day' | 'night') => {
    gok.dataset.vakit = vakit;
    // güneş batar, ay ve yıldız iner; kendi vakitleri gelince yeniden doğarlar
    gokyuzu.querySelectorAll<HTMLElement>('.ing-ao-gok-sey').forEach((el) => { el.dataset.batti = String(el.dataset.vakit !== vakit); });
  };
  const CIZIM: Record<string, string> = { sun: 'gunes', moon: 'ay', star: 'yildiz', flower: 'cicek' };
  const gokCizimi = (id: string) => katman(CIZIM[id], 'ing-ao-gok-hal');
  /** kartta da göğe çıkanın aynı kalın çizgili resmi durur: uçarken başka bir çizime dönüşmez */
  const gokKarti = (id: string): Kart => {
    const k = kelimeKarti(id), r = katman(CIZIM[id], '');
    if (r) k.el.replaceChildren(r);
    return k;
  };
  /** Yanlış seçilen şey kendi vaktinde değil: gök cismi tepenin arkasından başını uzatır, sallanır ve geri düşer; çiçek uykuya devrilir */
  const saka = (id: string) => {
    if (id === 'flower') {
      const var_ = yerde.querySelector<HTMLElement>('.ing-ao-gok-cicek');
      const c = var_ ?? ikiHal('cicek', 'ing-ao-gok-cicek');
      c.classList.remove('ing-ao-gok-uyur'); void c.offsetWidth; c.classList.add('ing-ao-gok-uyur');
      if (!var_) yerde.append(c);
      c.onanimationend = () => { if (var_) c.classList.remove('ing-ao-gok-uyur'); else c.remove(); };
      return;
    }
    const s = h('div.ing-ao-gok-sey.ing-ao-gok-saka', {}, gokCizimi(id));
    s.dataset.kelime = id;
    s.dataset.vakit = 'saka';
    s.onanimationend = () => s.remove();
    gokyuzu.append(s);
  };
  const yazi = h('p.ing-ao-yazi', { lang: 'en-US', 'aria-live': 'polite' });
  const kartlar = h('div.ing-secenekler.ing-ao-kartlar');
  masa.append(gok, yazi, kartlar);

  secimBaslat({
    b, y, kutu: kartlar, turSayisi: o.turlar.length, sabirsiz: true,
    tur: (i) => {
      const t = o.turlar[i];
      return {
        hedef: t.hedef, kelime: t.hedef, soru: [`en/q-${t.hedef}`], kartlar: t.secenekler.map(gokKarti),
        hazirla: async () => {
          vakitYap(t.vakit);
          yazi.textContent = t.vakit === 'day' ? 'It’s daytime!' : 'It’s nighttime!';
          if (!(await y.dur(500)) || !(await y.soyle(t.vakit === 'day' ? 'en/g-its-day' : 'en/g-its-night'))) return false;
          // sıradaki söz soru: ekranda da soru yazar
          yazi.textContent = soru(kelimeBul(t.hedef)!);
          return true;
        },
      };
    },
    yanlis: (id) => { saka(id); return [`en/w-${id}`, 'en/g-not-that']; },
    dogru: async (i, d, t) => {
      const cicek = t.hedef === 'flower';
      const sey = cicek ? ikiHal('cicek', 'ing-ao-gok-cicek') : h('div.ing-ao-gok-sey', {}, gokCizimi(t.hedef));
      sey.dataset.kelime = t.hedef;
      sey.dataset.vakit = o.turlar[i].vakit;
      // uçan resim konana dek yerinde görünmez; yoksa iki tane olur
      sey.style.opacity = '0';
      (cicek ? yerde : gokyuzu).append(sey);
      await ucur(d, sey);
      sey.style.opacity = '';
      kutla(sey);
      yazi.textContent = `Yes! ${kelimeMetni(kelimeBul(t.hedef)!)}`;
      if (!(await y.soyle('en/g-yes', `en/w-${t.hedef}`))) return false;
      return y.dur(300);
    },
    giris: async () => {
      if (!b.ilkKez('ao-gece')) return true;
      // Ceren "Bazen gündüz, bazen gece!" derken gök de öyle olur
      y.sonra(() => vakitYap('night'), 1300);
      y.sonra(() => vakitYap('day'), 3600);
      return y.soyle('tr/c-gece-giris');
    },
    bitis: async () => {
      vakitYap('night');
      yazi.textContent = 'Good night, moon and stars!';
      return y.soyle('en/g-good-night-moon');
    },
  });
  return () => y.kapat();
}
