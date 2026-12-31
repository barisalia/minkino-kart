/**
 * Oyunun söyleyebileceği tüm cümleler. Seslendirme betiği (scripts/seslendir.ts) bu listeyi kullanır;
 * oyun da cümleleri aynı parçalara bölerek söyler, böylece her parça için bir kayıt dosyası olur.
 */
import { cevir, ingilizce } from '../dil/tercih';
import minoJson from '../../content/mino.json';
import canlanJson from '../../content/canlan.json';
import maceraJson from '../../content/macera.json';
import maceraBanyoJson from '../../content/macera-banyo.json';
import maceraEgeJson from '../../content/macera-ege.json';
import maceraElektrikJson from '../../content/macera-elektrik.json';
import maceraSalincakJson from '../../content/macera-salincak.json';
import maceraAnlaticiJson from '../../content/macera-anlatici.json';
import { pazarCumleleri } from '../../pazar/src/istek';
import { pastaCumleleri, pastaKinoCumleleri } from '../../pasta/src/model';
import { dedektifCumleleri, dedektifKinoCumleleri, dedektifMinoCumleleri } from '../../dedektif/src/cumleler';
import { kinoOtobusCumleleri, kinoOtobusKinoCumleleri, kinoOtobusMusteriCumleleri } from '../../kino-otobus/src/model';
import giysinJson from '../../content/giysin.json';
import uykuJson from '../../content/uyku.json';

import { kart, KARTLAR, refCoz, TEMALAR, tumIcerikDosyalari } from '../engine/katalog';
import type { KartGirdi, Soru } from '../engine/types';
import { buyukHarfBas, sayiAdi, seciliMetinler } from './metin';

export const MINO = ingilizce() ? {
  ...minoJson, selam: ['Hi! I’m Mino!', 'Let’s play!'], istek: 'Can you find the {ad}?',
  yedi_yiyecek: 'Yum! {Ad}!', yedi_diger: 'Hooray! {Ad}!', yanlis: ['Not that one!', 'Try another!', 'Oops, not that one!'],
  kutlama: ['Hooray!', 'Great job!', 'Time to dance!'], esne: 'I’m sleepy…', uyan: 'Good morning!',
  tepki: { kafa: ['Purr, purr!', 'That’s nice!'], gobek: ['Hee hee!', 'That tickles!'], burun: ['Achoo!'],
    kuyruk: ['Meow! My tail!', 'Oh!'], ayak: ['Let’s dance!', 'Hop, hop!'] },
} : minoJson;
const kucuk = (t: string) => t.toLocaleLowerCase(cevir('tr','en'));
/** Mino cümlesinde {ad}/{Ad} yerine kartın adını koyar. */
export function minoCumle(kalip: string, kartId: string): string {
  const ad = kart(kartId)?.ad ?? kartId;
  return kalip.replaceAll('{Ad}', buyukHarfBas(kucuk(ad))).replaceAll('{ad}', kucuk(ad));
}

/** Kayıt anahtarı: boşlukları sadeleştirilmiş metin. */
export const normal = (t: string) => t.replace(/\s+/g, ' ').trim();

/** Doğru cevaptan sonra övgünün ardından söylenecek parçalar. */
export function aciklamaParcalari(s: Soru, g: KartGirdi | undefined): string[] {
  if (s.dogru_ses) return [s.dogru_ses];
  if (!g) return [];
  const r = refCoz(g);
  if (r.yazi) return [`${buyukHarfBas(kucuk(r.yazi))}!`];
  const k = r.kart ? kart(r.kart) : undefined;
  if (!k) return [];
  if (k.tur === 'sayi') return [`${k.ad}!`];
  if (r.adet && r.adet > 1) return [`${buyukHarfBas(sayiAdi(r.adet))} ${kucuk(k.ad)}!`];
  if (k.tur === 'harf') return [k.ses ?? `${k.ad}!`];
  return k.ses && k.tur === 'resim' ? [`${k.ad}!`, k.ses] : [`${k.ad}!`];
}

function ozet(t: string): number {
  let h = 0;
  for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
const dizi = (a: string) => [M[a]].flat() as string[];

/** Soruya sabit bir övgü seçer (her soru için tek, bütün hâlinde kaydedilebilsin diye). */
export function ovgu(s: Soru): string {
  const d = dizi('dogru');
  return d[ozet(s.soru_metni + (s.soru_ses ?? '')) % d.length];
}

/** Doğru cevapta söylenen: sadece kısa bir övgü ("Aferin!") — uzatmadan sonraki soruya geçilir. */
export function dogruCumlesi(s: Soru, _g?: KartGirdi): string[] {
  return [ovgu(s)];
}

/** Hafızada eşleşme cümlesi: karta göre sabit bir övgü + kart adı. */
export function eslestiCumlesi(ad: string): string[] {
  const d = dizi('hafiza_eslesti');
  return [d[ozet(ad) % d.length], `${ad}!`];
}

/** Bir kartın adı + sesi (albümde dokununca). */
export function kartSesi(id: string): string[] {
  const k = kart(id);
  if (!k) return [];
  return k.ses ? [`${k.ad}!`, k.ses] : [`${k.ad}!`];
}

const M = seciliMetinler as Record<string, string | string[]>;

/** metinler.json'daki değişkenlerin alabileceği tüm değerler. */
const DEGISKENLER: Record<string, (string | number)[]> = {
  yas: [3, 4, 5, 6],
  tema: TEMALAR.map((t) => t.ad),
  kalan: Array.from({ length: 40 }, (_, i) => i + 1),
  yildiz: [1, 2, 3].map(sayiAdi),
};

/** İç içe JSON değerindeki bütün metinler. */
const topla = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(topla) : v && typeof v === 'object' ? Object.values(v).flatMap(topla) : []);

export function tumCumleler(): string[] {
  const set = new Set<string>();
  const ekle = (t?: string | null) => {
    if (t && normal(t)) set.add(normal(t));
  };

  for (const [anahtar, v] of Object.entries(M)) {
    for (const cumle of Array.isArray(v) ? v : [v]) {
      const degisken = cumle.match(/\{(\w+)\}/)?.[1];
      if (!degisken) ekle(cumle);
      else if (DEGISKENLER[degisken]) {
        for (const d of DEGISKENLER[degisken]) {
          const s = cumle.replaceAll(`{${degisken}}`, String(d));
          ekle(anahtar === 'yildiz' ? buyukHarfBas(s) : s);
        }
      }
    }
  }
  for (const t of TEMALAR) ekle(`${t.ad}.`);
  for (const k of KARTLAR) kartSesi(k.id).forEach(ekle);
  for (const d of tumIcerikDosyalari()) {
    for (const s of d.sorular) {
      ekle(s.soru_ses ?? s.soru_metni);
      ekle(s.ipucu);
      if (s.tip === 'HAFIZA') {
        for (const g of s.kartlar) {
          const r = refCoz(g);
          ekle(r.yazi ? `${r.yazi}!` : `${kart(r.kart ?? '')?.ad ?? ''}!`);
        }
      }
    }
  }
  // Birleşik cümleler: oyun bunları varsa tek parça çalar (doğal tonlama, parçalar arası boşluk yok)
  const birlesik = (p: (string | undefined | null)[]) => {
    const parcalar = p.filter((x): x is string => !!x && !!normal(x));
    if (parcalar.length > 1) ekle(parcalar.join(' '));
  };
  for (const k of KARTLAR) birlesik(kartSesi(k.id));
  for (const t of dizi('tekrar_dene')) birlesik([t, M.ipucu_genel as string]);
  birlesik([M.acilis as string, M.yas_sor as string]);
  for (const t of TEMALAR) birlesik([`${t.ad}.`, M.album_bos as string]);
  for (const t of dizi('tur_sonu'))
    for (const y of [1, 2, 3])
      for (const yeni of [true, false]) birlesik([t, buyukHarfBas((M.yildiz as string).replace('{yildiz}', sayiAdi(y))), yeni ? (M.yeni_kartlar as string) : '']);
  for (const d of tumIcerikDosyalari()) {
    for (const s of d.sorular) {
      if (s.tip === 'HAFIZA') {
        for (const g of s.kartlar) {
          const r = refCoz(g);
          birlesik(eslestiCumlesi(r.yazi ?? kart(r.kart ?? '')?.ad ?? ''));
        }
        for (const t of dizi('hafiza_eslesti')) ekle(t);
      }
    }
  }
  // Mino (kedi karakteri) konuşmaları
  const m = MINO;
  for (const t of [...m.selam, ...m.yanlis, ...m.kutlama, m.esne, m.uyan, ...Object.values(m.tepki).flat()]) ekle(t);
  for (const id of [...m.yiyecekler, ...m.digerleri]) {
    ekle(minoCumle(m.istek, id));
    ekle(minoCumle(m.yiyecekler.includes(id) ? m.yedi_yiyecek : m.yedi_diger, id));
    ekle(`${kart(id)?.ad ?? id}!`);
  }
  // Çiz Canlansın konuşmaları (puan ayarları hariç)
  const cz = canlanJson as Record<string, unknown>;
  for (const [k, v] of Object.entries(cz)) {
    if (k === 'aciklama' || k === 'puan' || k === 'mod_ad' || k === 'benim') continue;
    if (k === 'resimler') for (const ad of Object.values(v as Record<string, string>)) ekle(`${ad}!`);
    else topla(v).forEach(ekle);
  }
  // Yıldız Rotası'nda biten şeklin adı (canlan/src/rota.ts) ve Doktor'un raf oyunu (doktor/src/ses.ts, 'kr-iki')
  for (const t of ['Merdiven!', 'Dağlar!', 'Bu bir taç!', 'Bu bir ok!', 'Kayık!', 'Ağaç!', 'İki eşyayı bul!']) ekle(t);
  // Sesli Maceralar (başlık, şarkı sözü ve tepki balonları okunmaz)
  for (const [k, v] of Object.entries(maceraJson as Record<string, unknown>)) {
    if (['aciklama', 'baslik', 'bolumler', 'sarki', 'tepki'].includes(k)) continue;
    topla(v).forEach(ekle);
  }
  // Sesli Maceralar: Mino Banyo Yapmıyor! (başlık, kart adı, balon tepkileri ve ipuçları okunmaz)
  for (const [k, v] of Object.entries(maceraBanyoJson as Record<string, unknown>)) {
    if (['aciklama', 'baslik', 'kart', 'balon', 'ipucu'].includes(k)) continue;
    topla(v).forEach(ekle);
  }
  // Sesli Maceralar: Şşş, Ege Uyuyor! (başlık, kart adı, balon tepkileri, ninni sözü ve ipuçları okunmaz)
  for (const [k, v] of Object.entries(maceraEgeJson as Record<string, unknown>)) {
    if (['aciklama', 'baslik', 'kart', 'balon', 'ipucu', 'ninni_baslik'].includes(k)) continue;
    topla(v).forEach(ekle);
  }
  // Sesli Maceralar: Elektrikler Kesildi! (başlık, kart adı, balon tepkileri, ipuçları, düğme yazısı ve şarkı sözü okunmaz)
  for (const [k, v] of Object.entries(maceraElektrikJson as Record<string, unknown>)) {
    if (['aciklama', 'baslik', 'kart', 'balon', 'ipucu', 'dugme', 'sarki'].includes(k)) continue;
    topla(v).forEach(ekle);
  }
  // Sesli Maceralar: Salıncak Kimin? (başlık, kart adı, balon tepkileri, ipuçları ve tekerleme sözü okunmaz)
  for (const [k, v] of Object.entries(maceraSalincakJson as Record<string, unknown>)) {
    if (['aciklama', 'baslik', 'kart', 'balon', 'ipucu', 'sarki'].includes(k)) continue;
    topla(v).forEach(ekle);
  }
  // Mino'nun Pazarı konuşmaları (kalıplar ürün/sayı/renk ile açılmış hâlde)
  pazarCumleleri().forEach(ekle);
  // Mino ile Kino'nun Pasta Otobüsü: Mino, müşteriler, sipariş parçaları; Kino'nun cümleleri anlatıcı yedeği olarak da
  pastaCumleleri().forEach(ekle);
  pastaKinoCumleleri().forEach(ekle);
  // Dedektif Mino: Mino (anlatıcı), kart hayvanları ve Pamuk (tonlu); Kino'nun cümleleri anlatıcı yedeği olarak da
  dedektifCumleleri().forEach(ekle);
  dedektifKinoCumleleri().forEach(ekle);
  // Kino Ne Giysin?: Mino (anlatıcı) ve giysi adları; Kino'nun cümleleri anlatıcı yedeği olarak da
  for (const k of ['mino', 'giysi', 'kino'] as const) topla(giysinJson[k]).forEach(ekle);
  // Kino'nun Otobüsü: Mino (anlatıcı) ve istek parçaları; Kino'nun cümleleri anlatıcı yedeği olarak da
  kinoOtobusCumleleri().forEach(ekle);
  kinoOtobusKinoCumleleri().forEach(ekle);
  // Uyku Vakti (uygulama/src/uyku.ts): Mino (anlatıcı) ve hazır kayıtlar; Kino'nun cümleleri anlatıcı yedeği olarak da
  for (const k of ['mino', 'hazir', 'kino'] as const) topla(uykuJson[k]).forEach(ekle);
  return [...set];
}

/**
 * Kendi sesi olabilecek karakterlerin cümleleri (content/seslendirme.json → karakter_sesleri).
 * Bunlar tumCumleler() içinde de vardır (anlatıcı sesiyle, kalın tonla çalınan yedek kayıt);
 * karakterin ses kimliği doluysa seslendirme betiği ayrıca karakterin kendi sesiyle üretir.
 */
export function karakterCumleleri(): Record<string, string[]> {
  const kino = new Set<string>();
  const ekle = (t?: string | null) => {
    if (t && normal(t)) kino.add(normal(t));
  };
  // Mino Banyo Yapmıyor!: "kino" bölümü
  topla((maceraBanyoJson as Record<string, unknown>).kino).forEach(ekle);
  // Banyo: kendi kuyruğuna dokunulunca Mino'nun sözünü Kino da söyler
  ekle(maceraBanyoJson.mino.kuyrugum);
  // Elektrikler Kesildi!: "kino" bölümü
  topla((maceraElektrikJson as Record<string, unknown>).kino).forEach(ekle);
  // Salıncak Kimin?: "kino" bölümü
  topla((maceraSalincakJson as Record<string, unknown>).kino).forEach(ekle);
  // Mino ile Kino'nun Pasta Otobüsü: Kino'nun cümleleri
  pastaKinoCumleleri().forEach(ekle);
  // Dedektif Mino: Kino'nun cümleleri
  dedektifKinoCumleleri().forEach(ekle);
  // Kino Ne Giysin?: Kino'nun cümleleri
  topla(giysinJson.kino).forEach(ekle);
  // Kino'nun Otobüsü: Kino'nun cümleleri
  kinoOtobusKinoCumleleri().forEach(ekle);
  // Uyku Vakti: Kino'nun cümleleri
  topla(uykuJson.kino).forEach(ekle);
  const sonuc: Record<string, string[]> = { kino: [...kino] };
  // Seri 2 sesleriyle konuşanlar (content/seslendirme.json → seri2; eleven_v4): konuşanı listenin anahtarı belirtir
  const kisiEkle = (kim: string, l: string[]) => {
    const s = new Set(sonuc[kim] ?? []);
    for (const t of l) if (t && normal(t)) s.add(normal(t));
    sonuc[kim] = [...s];
  };
  // Kino'nun Otobüsü: 36 müşteri cümlesi (ses gelene dek balonda yazı)
  for (const [kim, l] of Object.entries(kinoOtobusMusteriCumleleri())) kisiEkle(kim, l);
  // Dedektif Mino: Vaka 1'de Mino kendi sesiyle
  kisiEkle('mino', dedektifMinoCumleleri());
  // Sesli Maceralar: Mino kendi sesiyle, anlatıcı Ceren (nehir); anne ve doğum günü çocuğu kendi sesleriyle
  const sl = maceraSalincakJson as Record<string, unknown>;
  for (const l of [maceraBanyoJson.mino, maceraElektrikJson.mino, maceraEgeJson.mino, sl.mino, sl.sayilar, sl.mirr, maceraAnlaticiJson.salincak_mino, maceraAnlaticiJson.ege_mino]) kisiEkle('mino', topla(l));
  for (const l of [maceraAnlaticiJson.menu, maceraJson.dogumgunu, maceraAnlaticiJson.posta, maceraAnlaticiJson.dogumgunu]) kisiEkle('nehir', topla(l));
  kisiEkle('anne', topla(maceraEgeJson.anne));
  kisiEkle('lokumun-arkadasi', topla(maceraJson.ada));
  return sonuc;
}
