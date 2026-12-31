// Ceren'in Deney Masası · masa ekranının ön planı (yönetici, 26 Kasım: "alt yarı boş turuncu masa; çocuk rafa bakıyor").
// Masada sıradaki deneyin ana nesneleri büyük durur ve hafifçe kıpırdar (leğende elma yüzer, taş dipte; buzlar tabaklarda);
// dokununca o deney açılır. Raftaki bir kutuya dokununca kutu masaya iner, ön plan çekilir, deney başlar.
// Yalnız var olan çizimler; yerleşim deney sahnelerinin kendi ölçüleri (anahtar kare).
import { sepetIci, sepetBoyu, buzMerkezi, gununDeneyi, halSec, KALIP, BUZ_BOY, BUZ_YER, KUM_SAATI, LEGEN, GOLGELIK, SEPET, SU_TABANI, SU_YUZEYI, type Kutu, type MasaDeneyi, type MasaGunKaydi } from './kurallar';
import { parca, suZemini, yer } from './cizimler';

const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
/** Ön plan parçası: çizim, yer, istenirse sınıf (cm-yuzuyor: suda salınır) ve boya. */
type Parca = { ad: string; k: Kutu; sinif?: string; boya?: string; arka?: boolean; seviye?: number };

export const ONE_CIKAN: Record<MasaDeneyi, readonly Parca[]> = {
  // Anahtar karenin kendisi: ortada su dolu leğen (elma yüzer, taş dipte), sağda sepet (ördek, kaşık, anahtar).
  'batar-yuzer': [
    { ad: 'by-legen-arka', k: LEGEN },
    { ad: 'by-su', k: K(LEGEN.x + 20, SU_YUZEYI, LEGEN.w - 40, SU_TABANI - SU_YUZEYI + 30), sinif: 'cm-mo-su', arka: true },
    { ad: 'by-elma', k: K(730, SU_YUZEYI - 95, 150, 150), sinif: 'cm-yuzuyor' },
    { ad: 'by-tas', k: K(730, SU_TABANI - 110, 150, 115) },
    { ad: 'by-legen-on', k: LEGEN },
    { ad: 'by-sepet', k: SEPET },
    ...(['by-tahta-kasik', 'by-oyuncak-ordek', 'by-anahtar'] as const).map((ad, i) => { const m = sepetIci(SEPET, i, 3), b = sepetBoyu(SEPET); return { ad, k: K(m.x - b / 2, m.y - b / 2, b, b) }; }),
  ],
  // Buz deneyinin masası: güneşli ve gölgeli tabak, ılık su kâsesi, her birinde bir buz; solda buzluk, sağda kum saati.
  buz: [
    { ad: 'bz-kalip', k: KALIP },
    { ad: 'bz-golgelik', k: GOLGELIK },
    { ad: 'bz-tabak', k: BUZ_YER.gunes },
    { ad: 'bz-tabak', k: BUZ_YER.golge },
    { ad: 'bz-ilik-su-kabi', k: BUZ_YER.su },
    ...(['gunes', 'golge', 'su'] as const).map((y) => { const m = buzMerkezi(BUZ_YER[y], y === 'su'); return { ad: 'bz-buz-tam', k: K(m.x - BUZ_BOY / 2, m.y - BUZ_BOY / 2, BUZ_BOY, BUZ_BOY), sinif: y === 'su' ? 'cm-yuzuyor' : undefined }; }),
    { ad: 'bz-kum-saati', k: KUM_SAATI },
  ],
  renkler: [
    { ad: 'rk-cicek', k: K(353, 610, 175, 285) }, { ad: 'rk-su', k: K(683, 710, 314, 156), boya: '#84d327' }, { ad: 'rk-bardak', k: K(674, 590, 332, 288) },
    { ad: 'rk-sise-sari', k: K(1080, 690, 120, 190) }, { ad: 'rk-sise-mavi', k: K(1230, 690, 120, 190) }, { ad: 'rk-sise-kirmizi', k: K(1380, 690, 120, 190) },
  ],
  miknatis: [{ ad: 'mk-miknatis', k: K(700, 650, 260, 230) }, { ad: 'mk-teneke-kutu', k: K(1000, 720, 150, 150) }, { ad: 'mk-metal-kova', k: K(520, 720, 150, 150) }],
  golge: [{ ad: 'gl-tavsan', k: K(610, 602, 170, 293) }, { ad: 'gl-fener-kapali', k: K(850, 765, 287, 130) }],
  tohum: [{ ad: 'th-saksi', k: K(700, 706, 260, 181) }, { ad: 'th-filiz-3', k: K(744, 460, 172, 283) }, { ad: 'th-sulama-kabi', k: K(1010, 645, 280, 248) }],
  rampa: [{ ad: 'rp-top', k: K(560, 740, 140, 140) }, { ad: 'rp-oyuncak-araba', k: K(740, 740, 160, 140) }, { ad: 'rp-kup-kutu', k: K(940, 740, 140, 140) }],
  muzik: [
    { ad:'mz-surahi', k:K(216,686,210,200) },
    ...[0,1,2,3].map(i=>({ad:'mz-bardak', k:K(533+i*160,680,122,204), sinif:'cm-mz-bardak', seviye:i+1})),
    { ad:'mz-cubuk', k:K(1231,768,246,57) },
  ],
};

export const MASA_GELIS_ANAHTARI = 'minkino-ceren-masa-v1';
export const MASA_GUN_ANAHTARI = 'minkino-ceren-masa-gun-v1';
const gunKodu = (t = new Date()) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
const okuJson = <T>(k: string, bos: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v as T : bos; } catch { return bos; } };

/**
 * Laboratuvar ve masa için tek arayüz: bugünün deneyi (kurallar.ts → gununDeneyi). İlk soran günü sabitler (kayıt yazılır);
 * Laboratuvar önerisi ve masanın öne çıkanı aynı deneyi söyler. `yeni`: bugün ilk kez mi seçildi (masaya iniş anı ve
 * Ceren'in adıyla önerisi bu ilk görüşte). `hal2`: bir sonraki oynayışı ikinci hâl mi (Ceren "yeni hâli var" der).
 *   acik: açık deneyler (uygulamada deneyHazir, test kipinde hepsi). bugun: YYYY-AA-GG (test kipi ?gun=).
 */
export function masaGununDeneyi(acik: readonly MasaDeneyi[], bugun = gunKodu()): { id: MasaDeneyi; yeni: boolean; hal2: boolean } | null {
  const gelis = okuJson<Partial<Record<MasaDeneyi, number>>>(MASA_GELIS_ANAHTARI, {});
  const gunler = okuJson<MasaGunKaydi>(MASA_GUN_ANAHTARI, {});
  const id = gununDeneyi(acik, gelis, gunler, bugun);
  if (!id) return null;
  const n = gelis[id] ?? 0, eski = gunler[bugun];
  const yeni = !(eski && eski.id === id && eski.gelis === n && eski.goruldu);
  if (!eski || eski.id !== id || eski.gelis !== n) {
    gunler[bugun] = { id, gelis: n };
    // Son 30 gün tutulur.
    for (const g of Object.keys(gunler).sort().slice(0, -30)) delete gunler[g];
    try { localStorage.setItem(MASA_GUN_ANAHTARI, JSON.stringify(gunler)); } catch { /* kayıt yoksa gün içinde de değişebilir */ }
  }
  return { id, yeni, hal2: halSec(id, n) === 2 };
}
/** Masa ekranı bugünkü deneyi gösterdi: iniş anı ve öneri sözü gün içinde yinelenmez. */
export function masaGununDeneyiGoruldu(bugun = gunKodu()) {
  const gunler = okuJson<MasaGunKaydi>(MASA_GUN_ANAHTARI, {});
  const g = gunler[bugun];
  if (!g || g.goruldu) return;
  g.goruldu = true;
  try { localStorage.setItem(MASA_GUN_ANAHTARI, JSON.stringify(gunler)); } catch { /* kayıt yok */ }
}

/** Eski kural (Laboratuvar bugün bunu kullanıyor; masaGununDeneyi'ne geçince kalkar): açık olanlardan henüz bitirilmemiş ilki; hepsi bittiyse en az oynanan. */
export function siradaki(acik: readonly MasaDeneyi[], gelis: Partial<Record<MasaDeneyi, number>>): MasaDeneyi | null {
  if (!acik.length) return null;
  return acik.find((id) => !gelis[id]) ?? [...acik].sort((a, b) => (gelis[a] ?? 0) - (gelis[b] ?? 0))[0];
}

/** Ön planı kurar: sahne boyunda, dokunulmayan bir katman; parçalara dokununca ac() çağrılır. */
export function onPlanKur(kok: HTMLElement, id: MasaDeneyi, ad: string, ac: () => void): HTMLElement {
  const kat = document.createElement('div');
  kat.className = 'cm-one-cikan';
  kat.dataset.deney = id;
  kat.setAttribute('role', 'button'); kat.tabIndex = 0;
  kat.setAttribute('aria-label', ad + ': başla');
  for (const p of ONE_CIKAN[id]) {
    if (p.arka) kat.append(suZemini(p.k));
    const e = yer(parca(p.ad, 'cm-mo-parca' + (p.sinif ? ' ' + p.sinif : '')), p.k);
    if (p.seviye) {
      const su = document.createElement('i');
      su.className = 'cm-mz-su';
      su.style.height = (11 + p.seviye*17)+'%';
      e.style.setProperty('--ton', ['#53d4ea','#24bfea','#169fed','#3578e8'][p.seviye-1]);
      e.append(su);
    }
    if (p.boya) { const url=e.querySelector('img')?.src; if(url)e.style.mask='url("'+url+'") center/contain no-repeat'; e.classList.add('cm-boyali'); e.style.setProperty('--boya', p.boya); }
    kat.append(e);
  }
  kat.onclick = ac;
  kat.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); } };
  kok.append(kat);
  return kat;
}
