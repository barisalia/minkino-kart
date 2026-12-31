/**
 * Selam ve veda: her dersin açılış ve kapanış töreni. "Hello!" ve "Goodbye!" her derste yinelenerek öğrenilir.
 * 26 Kasım 2026 (1.2 planı madde 1, ders sahnesi): ayrı "Hello!" / "Goodbye!" ekranları kalktı. Ders adanın sahnesinde
 * başlar ve biter: Ceren el sallar, Polly tahtanın köşesine konar ve "Hello!" der; tahtada adanın adı durur. Çocuktan dokunma beklenmez, söz bitince ders kendiliğinden başlar (vedada ödüle geçer).
 * Üst seviye derslerinde selamdan sonra günlük bir söz gelir (plan.ts → Rutin): Polly sorar ("How are you?"), ilk
 * karşılaşmalarda Ceren Türkçe açıklar ve Polly cevabı örnek olarak söyler ("I'm fine, thank you!"), çocuk kendi
 * sesiyle cevaplar. Üç söz dersten derse döner; alışınca açıklama ve örnek kalkar, Polly sorar ve çocuk cevaplar.
 */
import { h } from '../../../src/ui/dom';
import type { Kelime, Unite } from '../icerik';
import { adaSahnesi } from '../ekranlar/adalar';
import { asama } from '../harita-veri';
import { oku } from '../ilerleme';
import { hareket, kelimeResmi, pollyKutukte } from '../kit';
import { adaResmi, kelimeResmiAdresi, sesAdresi } from '../varlik';
import type { Rutin, RutinAdi } from '../plan';
import { ovgu, soylet, yasam, yuzYuze, type AdimKurucu, type Yasam } from './ortak';

/** Günlük sözler: soru, Polly'nin örnek cevabı, Ceren'in açıklaması. `beklenen`: söz tanıyan cihazda aranacak söz (ad ve yaş çocuğa göre değişir, aranmaz). */
export const RUTIN_SOZLERI: Record<RutinAdi, { soru: string; soruSes: string; cevap: string; cevapSes: string; aciklama: string; beklenen?: string }> = {
  nasilsin: { soru: 'How are you?', soruSes: 'en/g-how-are-you', cevap: "I'm fine, thank you!", cevapSes: 'en/g-im-fine', aciklama: 'tr/c-rutin-nasilsin', beklenen: "I'm fine" },
  adin: { soru: "What's your name?", soruSes: 'en/g-whats-your-name', cevap: 'My name is Polly.', cevapSes: 'en/g-my-name-is-polly', aciklama: 'tr/c-rutin-adin' },
  yasin: { soru: 'How old are you?', soruSes: 'en/g-how-old-are-you', cevap: "I'm three.", cevapSes: 'en/g-im-three', aciklama: 'tr/c-rutin-yasin' },
};
export const rutinSesleri = (r: Rutin): string[] => { const s = RUTIN_SOZLERI[r.ad]; return [s.soruSes, s.cevapSes, s.aciklama]; };

/** Selamda tahtanın ortasında dersin adası durur (haritadaki canlı ada; en az bir sakiniyle) */
function adaKur(unite: Unite): HTMLElement | '' {
  const sahne = adaSahnesi(unite.id, Math.max(1, asama(oku(), unite)));
  if (!sahne) return '';
  const zemin = adaResmi('kasaba-ada');
  return h('div.ing-acilis-ada', { 'aria-hidden': 'true' }, h('div.ing-panel-ada', {}, zemin ? h('img.ing-ada-zemin', { src: zemin, alt: '', draggable: 'false' }) : null, sahne));
}

/** Vedada öğrenilen sözcükler: resim ve adı, en çok on iki kart, tahtayı dolduran düzgün sıralarda */
function kartlariKur(dolu: readonly Kelime[]): HTMLElement {
  const liste = dolu.filter((w) => kelimeResmiAdresi(w)).slice(0, 12), n = liste.length;
  const kap = h('div.ing-acilis-yuvalar', { 'aria-hidden': 'true', 'data-adet': n },
    ...liste.map((w, i) => { const k = h('span.ing-yuva', {}, kelimeResmi(w), h('small', { lang: 'en-US' }, w.en)); k.style.setProperty('--n', String(i)); k.style.setProperty('--harf', String(w.en.length)); return k; }));
  // sütun sayısı: tablette kareye yakın, telefonda enine (tahta-dolu.css)
  kap.style.setProperty('--sutun', String(n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4));
  kap.style.setProperty('--sutun-genis', String(n <= 4 ? n : Math.ceil(n / 2)));
  return kap;
}

function sahne(alan: HTMLElement, yazi: string, unite: Unite | null, dolu?: readonly Kelime[]) {
  const { tahta } = yuzYuze(alan, 'ing-selam ing-sahne-acilis');
  const balon = h('div.ing-soz-balonu', { lang: 'en-US' }, yazi);
  const polly = pollyKutukte('ing-polly-kose');
  const baslik = unite ? h('h2.ing-acilis-baslik', { 'data-uzun': unite.en.length > 8 ? 'true' : null }, h('strong', { lang: 'en-US' }, unite.en), h('small', {}, unite.tr)) : null;
  // selamda üç boş kutu duruyordu ve hiç dolmuyordu (14 Aralık): kartlar yalnız vedada, öğrenilen sözcüklerle görünür
  // 22 Aralık: tahtanın çoğu boştu; selamda dersin adası, vedada öğrenilen bütün sözcükler tahtayı doldurur
  const orta = dolu ? (dolu.some((w) => kelimeResmiAdresi(w)) ? kartlariKur(dolu) : unite ? adaKur(unite) : '') : unite ? adaKur(unite) : '';
  const altlik = h('div.ing-selam-alt');
  tahta.append(h('div.ing-acilis-polly', {}, balon, polly), baslik ?? '', orta, altlik);
  return { balon, altlik, tahta };
}

function balonaYaz(balon: HTMLElement, yazi: string) {
  balon.textContent = yazi;
  balon.classList.toggle('ing-uzun', yazi.length > 14);
  balon.classList.remove('ing-gorunur'); void balon.offsetWidth; balon.classList.add('ing-gorunur');
}

/** Günlük söz: Polly sorar, (ilk karşılaşmalarda Ceren açıklar ve Polly örnek cevap verir), çocuk cevaplar */
async function rutinOyna(r: Rutin, y: Yasam, balon: HTMLElement, altlik: HTMLElement): Promise<boolean> {
  const s = RUTIN_SOZLERI[r.ad];
  balonaYaz(balon, s.soru);
  if (!(await y.soyle(s.soruSes))) return false;
  if (r.aciklamali) {
    if (!(await y.soyle(s.aciklama))) return false;
    balonaYaz(balon, s.cevap);
    if (!(await y.soyle(s.cevapSes))) return false;
  }
  await soylet(altlik, y, { beklenen: s.beklenen, ornek: s.cevapSes });
  if (!y.acik) return false;
  void hareket('polly', 'sevin');
  return y.soyle(ovgu());
}

export const selamKur: AdimKurucu<'selam'> = (b, a) => {
  const y = yasam();
  const { balon, altlik } = sahne(b.alan, 'Hello!', b.unite);

  // 26 Kasım (denetçi: "Derse başla"dan ilk dokunuşa 26 sn): giriş yalnız "Hello!"; hoş geldin, Polly'nin tanıtımı ve ünite
  // girişi derse girişte çalınmaz (ünite girişi adanın panelinde, Polly'nin tanıtımı ana ekrandaki sohbette). İlk dokunuş 5 sn'nin altında.
  async function akis() {
    const surer = y.yeniAkis();
    balon.classList.add('ing-gorunur');
    void hareket('ceren', 'selam');
    void hareket('polly', 'selam', 2);
    // ses hazırken selam 0,7 sn'de geçiyor, adanın resmi görünmeden kayboluyordu (ölçüm, 23 Aralık): en az 2,2 sn durur
    await Promise.all([y.soyle('en/g-hello'), y.dur(2200)]); if (!surer()) return;
    if (a.rutin && !(await rutinOyna(a.rutin, y, balon, altlik))) return;
    if (surer()) b.bitti();
  }

  b.tekrarla(() => void akis());
  void akis();
  return () => y.kapat();
};

export const vedaKur: AdimKurucu<'veda'> = (b) => {
  const y = yasam();
  const { balon, tahta } = sahne(b.alan, 'Goodbye!', b.unite, b.dersinKelimeleri ?? []);

  async function akis() {
    const surer = y.yeniAkis();
    await y.soyle('tr/c-veda'); if (!surer()) return;
    balon.classList.add('ing-gorunur');
    tahta.classList.add('ing-veda-sevinc');
    // Ceren ve Polly el sallar; Polly "Goodbye!" ve "See you soon!" der, ders ödüle geçer
    void hareket('ceren', 'selam');
    void hareket('polly', 'selam', 2);
    await y.soyle('en/g-goodbye'); if (!surer()) return;
    if (sesAdresi('en/g-see-you-soon') && !(await y.soyle('en/g-see-you-soon'))) return;
    if (surer()) b.bitti();
  }

  b.tekrarla(() => void akis());
  void akis();
  return () => y.kapat();
};
