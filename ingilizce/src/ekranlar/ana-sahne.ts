/**
 * Ana ekran, sahne hâli (23 Kasım 2026): "Polly'nin İngilizce Okulu". Astra'nın ekran örneği `ekip/ui-secenek/ing-ui-ana.png`,
 * parçaları Paket ING-UI-A (`assets/ingilizce/sahne-ana/`). Ağaç ev sınıfında dört köşe bölümlerdir:
 *   - ada haritası panosu → Dersler · oyuncak sandığı → Oyunlar · kitap rafı → Masallar · çıkartma albümü → Kelimelerim
 *   - ortadaki büyük sarı minder: sıradaki derse başla (minder çöker, ders açılır)
 * Ceren Öğretmen karşılar (ağzı konuşmayı izler, el sallar), Polly kütükte, sınıfta Kino, Lokum, Mino ve Zıpzıp okuyor;
 * dokunulunca her biri kendi karesiyle tepki verir. Parçaların hepsi gelmeden eski ana ekran açılır (taslakta yer tutucuyla).
 */
import { sinifGosterileri } from './sinif-gosteri';
import { sinifYukleme } from './sinif-yukleme';
import { h, TEST_MODU } from '../../../src/ui/dom';
import { ipucuKur, isaret } from '../kit';
import { konus, ortamCal, sesAcikMi, tik } from '../ses';
import { resim } from '../varlik';
import { BANT, sahneKur, type Kutu, type SahneNesnesi } from '../sahne-ekran';

const p = (ad: string) => `sahne-ana/${ad}`;
const kareler = (ad: string, n: number) => Array.from({ length: n }, (_, i) => p(`${ad}-${i}`));

export interface AnaSahneSecimi {
  dersler(): void;
  oyunlar(): void;
  masallar: (() => void) | null;
  kelimeler(): void;
  devam: { yazi: string; alt: string; ac(): void } | null;
  /** Ceren'in selam kaydı */
  selam: string;
  /** karaktere dokununca: sohbeti hazırsa sohbet, değilse el sallayıp "Hi!" (23 Kasım; Barış: "tıklayınca bir şey olmuyor") */
  karakter(id: 'polly' | 'mino' | 'zipzip' | 'lokum' | 'kino' | 'ceren'): void;
  /** sohbeti olan karakterler (başlarının üstünde "Hi!" balonu ipucu) */
  sohbetVar: readonly string[];
  /**
   * Kino'nun Çiftliği (1.2 planı madde 3): büyük pencereden bahçe görünür; çocuğun tanıştığı hayvanlar sırayla pencereden
   * içeri bakar. İsteği olan hayvan varsa pencerede ünlem balonu atar.
   */
  ciftlik?: { ac(): void; hayvanlar: readonly string[]; istek: number };
}

/**
 * Sahne nesneleri (kutu: çizimin yeri, alan: dokunulan yer; ikisi de bant pikseli). 24 Aralık: telefonda komşu iki alan arasında
 * en az 8 px kalır (bantta 24): arka sıra y ≤ 576, sıralar 600–945, başla düğmesi 968'den aşağıda.
 */
function nesneler(s: AnaSahneSecimi, selamla: () => void): SahneNesnesi[] {
  return [
    { id: 'harita', kareler: kareler('harita', 3), kutu: [20, 30, 490, 500], alan: [42, 78, 446, 450], ad: 'Dersler', tikla: s.dersler, canlilik: 'sallan', golge: false, dokunus: [[1, 160], [2, 160], [1, 140]] },
    { id: 'sandik', kareler: kareler('sandik', 4), kutu: [520, 206, 395, 370], alan: [562, 346, 312, 228], ad: 'Oyunlar', tikla: s.oyunlar, dokunus: [[1, 110], [2, 110], [3, 300]] },
    { id: 'raf', kareler: kareler('raf', 3), kutu: [1220, 70, 360, 500], alan: [1231, 78, 338, 490], ad: 'Masallar', ...(s.masallar ? { tikla: s.masallar, dokunus: [[1, 160], [2, 260]] as const } : {}) },
    { id: 'mor-minder', kareler: [p('mor-minder')], kutu: [1330, 440, 210, 140] },
    { id: 'zipzip', kareler: kareler('zipzip', 3), kutu: [930, 230, 270, 345], alan: [964, 232, 200, 343], ad: 'Zıpzıp', tikla: () => s.karakter('zipzip'), canlilik: 'nefes', dokunus: [[0, 0]] },
    { id: 'album', kareler: kareler('album', 3), kutu: [1616, 222, 405, 505], alan: [1636, 230, 364, 496], ad: 'Kelimelerim', tikla: s.kelimeler, dokunus: [[1, 160], [2, 260]] },
    { id: 'kino', kareler: kareler('kino', 3), kirp: p('kino-kirp'), kutu: [577, 598, 297, 346], alan: [590, 600, 272, 344], ad: 'Kino', tikla: () => s.karakter('kino'), canlilik: 'nefes', dokunus: [[1, 120]] },
    { id: 'lokum', kareler: kareler('lokum', 3), kutu: [868, 588, 297, 315], alan: [896, 600, 240, 303], ad: 'Lokum', tikla: () => s.karakter('lokum'), canlilik: 'nefes', dokunus: [[1, 160], [2, 220]] },
    { id: 'mino', kareler: kareler('mino', 2), kirp: p('mino-kirp'), kutu: [1255, 598, 315, 346], alan: [1290, 600, 246, 345], ad: 'Mino', tikla: () => s.karakter('mino'), canlilik: 'nefes', dokunus: [[0, 0]] },
    { id: 'polly', kim: 'polly', kareler: kareler('polly', 5), kirp: p('polly-kirp'), kutu: [308, 642, 260, 423], alan: [312, 642, 252, 423], ad: 'Polly', tikla: () => s.karakter('polly'), dokunus: [[0, 0]] },
    { id: 'ceren', kim: 'ceren', kareler: kareler('ceren', 5), kirp: p('ceren-kirp'), kutu: [10, 536, 280, 555], alan: [52, 648, 236, 443], ad: 'Ceren Öğretmen’i dinle', tikla: () => (s.sohbetVar.includes('ceren') ? s.karakter('ceren') : selamla()), canlilik: 'nefes', dokunus: [[3, 200], [4, 200], [3, 200], [0, 0]] },
    { id: 'minder', kareler: kareler('minder', 2), kutu: [590, 900, 860, 252], alan: [735, 968, 570, 134], ad: s.devam?.yazi ?? 'Derse başla', ...(s.devam ? { tikla: s.devam.ac, dokunus: [[1, 200], [0, 90]] as const } : {}) },
  ];
}

/** Bütün parçalar varsa sahne hâlini kurar; yoksa null (eski ana ekran açılır) */
export function anaSahne(s: AnaSahneSecimi): { kok: HTMLElement; geldi: Promise<void>; birak(): void } | null {
  const selamla = () => { void konus(s.selam); };
  const yukleme = sinifYukleme();
  const parcalar = nesneler({
    ...s,
    dersler: yukleme.gec('harita', s.dersler),
    kelimeler: yukleme.gec('album', s.kelimeler),
    masallar: s.masallar && yukleme.gec('raf', s.masallar),
    karakter(id) {
      if (id === 'mino' || id === 'zipzip' || id === 'polly') gosteriler.oyna(id, () => s.karakter(id));
      else s.karakter(id);
    },
  }, selamla);
  const sahne = sahneKur('ing-ana-sahne', p('ana-fon'), parcalar, true, yukleme);
  if (!sahne.hazir) { sahne.birak(); return null; }
  yukleme.bagla(sahne.kok);
  const gosteriler = sinifGosterileri(sahne);

  // bölüm adları: nesnenin altında küçük tabela (çocuk okumasa da büyük için)
  const ad = (id: string, yazi: string, alt?: string) => sahne.nesne(id)?.tam.append(h('span.ing-sh-ad', {}, yazi, ...(alt ? [h('small', {}, alt)] : [])));
  ad('harita', 'Dersler'); ad('sandik', 'Oyunlar'); if (s.masallar) ad('raf', 'Masallar'); ad('album', 'Kelimelerim');
  // Polly ile sohbet: başının üstünde nabız gibi atan küçük konuşma balonu ("dokun, konuşalım")
  // 26 Kasım (oturtma): altı balon birden sahneyi kalabalıklaştırıyor, Ceren'inki "Dersler" tabelasını örtüyordu: aynı anda yalnız
  // bir karakterin balonu görünür, sırayla dolaşır
  const balonlar = s.sohbetVar.map((id) => { const b = h('span.ing-sh-konus', { 'aria-hidden': 'true' }, 'Hi!'); sahne.nesne(id)?.tam.append(b); return b; });
  let balonNo = 0;
  const balonDondur = () => { balonlar.forEach((b, i) => { b.hidden = i !== balonNo % balonlar.length; }); balonNo++; };
  balonDondur();
  // sohbeti olmayan karaktere dokununca da boş kalmasın: el sallar (dokunuş kareleri), "Hi!" der, kısa bir an sonra duruşa döner
  for (const id of ['kino', 'lokum']) {
    const n = sahne.nesne(id);
    n?.el.addEventListener('click', () => { if (!s.sohbetVar.includes(id)) window.setTimeout(() => n.kare(0), 1400); });
  }
  if (s.devam) { ad('minder', s.devam.yazi, s.devam.alt); const minder = sahne.nesne('minder')!.el; minder.classList.add('ing-sh-basla'); minder.querySelector('.ing-sh-ad')!.prepend(isaret('oynat')); }
  // 14 Aralık: tanışılmış hayvan yokken çiftlik boştur ve yalnız "Derse git" der; aynı kapı iki kez görünmesin
  const pencere = s.ciftlik?.hayvanlar.length ? ciftlikPenceresi({ ...s.ciftlik, ac: yukleme.gec('ciftlik', s.ciftlik.ac) }) : null;
  if (pencere) sahne.bant.append(pencere.el);

  // açılışta Ceren el sallar ve selam verir (ses açıldıysa); sınıf boşta canlı: Lokum ara ara parmak kaldırır
  // açılış selamı: çocuk o arada Polly'ye dokunup sohbeti açtıysa Ceren sözünü kesmez
  let canli = true;
  if (sesAcikMi()) window.setTimeout(() => {
    if (!canli || document.querySelector('.ing-shb')) return; void sahne.nesne('ceren')?.oyna([[3, 220], [4, 220], [3, 220], [0, 0]]); selamla(); }, 350);
  // kısık ortam sesi (denetçi: "ana ekran sessiz"): ses açıksa hemen, değilse çocuğun ilk dokunuşuyla başlar; ekrandan çıkınca
  // ya da uygulama arka plana geçince durur
  let ortamDur: (() => void) | null = null;
  const ortamBasla = () => { if (canli && !ortamDur && !document.hidden) ortamDur = ortamCal('efekt/ortam-sinif'); };
  const ortamBitir = () => { ortamDur?.(); ortamDur = null; };
  const gorunurluk = () => { if (document.hidden) ortamBitir(); else ortamBasla(); };
  // ses kilidi açılmadan da kurulur (bağlam uykuda); ilk dokunuş bağlamı uyandırır (ses.ts → sesKilidiAc), kuş sesi o an gelir
  ortamBasla();
  // açılış ilk dokunuştan önceyse (tarayıcı ses çalmaz) selam ilk dokunuşla gelir: Polly el sallar ve "Hello!" der, Ceren
  // karşılar. Dokunuş bir düğmeye geldiyse (çocuk hemen bir bölüme girdi) selam çalmaz: o bölümün kendi sözü var.
  const selamBekliyor = !sesAcikMi();
  const ilkDokunus = (e: PointerEvent) => {
    if (!selamBekliyor || !canli) return;
    if ((e.target as Element | null)?.closest?.('button, a')) return;
    window.setTimeout(() => {
      if (!canli || document.querySelector('.ing-shb')) return;
      void sahne.nesne('polly')?.oyna([[3, 260], [0, 120], [3, 260], [0, 0]]);
      void sahne.nesne('ceren')?.oyna([[3, 220], [4, 220], [3, 220], [0, 0]]);
      void konus('en/g-hello', s.selam);
    }, 60);
  };
  document.addEventListener('pointerdown', ilkDokunus, { once: true });
  document.addEventListener('visibilitychange', gorunurluk);
  // boşta kıpırtı: 2,5–4,5 sn arayla bir karakter küçük bir hareket yapar (kulak, el, baş eğme); konuşurken beklenir
  const KIPIR: Record<string, readonly (readonly [number, number])[]> = {
    kino: [[1, 260], [0, 0]], mino: [[1, 420], [0, 0]], zipzip: [[1, 300], [0, 0]], polly: [[4, 700], [0, 0]], lokum: [[1, 300], [0, 0]],
  };
  let oncekiKipir = '';
  const kipirDongu = () => {
    if (!canli) return;
    if (!document.documentElement.dataset.konusan && !document.querySelector('.ing-shb')) {
      const adaylar = Object.keys(KIPIR).filter((x) => x !== oncekiKipir && !sahne.nesne(x)?.el.classList.contains('ing-gosteride'));
      const id = adaylar[Math.floor(Math.random() * adaylar.length)];
      oncekiKipir = id;
      void sahne.nesne(id)?.oyna(KIPIR[id]);
    }
    window.setTimeout(kipirDongu, 2500 + Math.random() * 2000);
  };
  window.setTimeout(kipirDongu, 1800);
  const balonDongu = () => { if (!canli) return; balonDondur(); window.setTimeout(balonDongu, 2600); };
  if (balonlar.length > 1) window.setTimeout(balonDongu, 2600);
  const lokumDongu = () => { if (!canli) return; void sahne.nesne('lokum')?.oyna([[1, 260], [0, 260], [1, 260], [0, 0]]); window.setTimeout(lokumDongu, 6000 + Math.random() * 4000); };
  window.setTimeout(lokumDongu, 4000);
  // ilk bakışta tek hedef: sıradaki ders minderi. Çocuk beklerse el onu gösterir (sohbet açıkken susar)
  const basla = s.devam ? sahne.nesne('minder')?.el : null;
  const yazi = basla?.querySelector<HTMLElement>('.ing-sh-ad');
  if (yazi) yazi.dataset.elY = '0.9';
  const basEli = () => ipucuKur(() => (canli && !document.querySelector('.ing-shb') ? yazi ?? basla : null), 3000);
  if (basla) { basEli(); document.addEventListener('ing-sohbet-bitti', basEli); }
  return { kok: sahne.kok, geldi: sahne.geldi, birak() { canli = false; yukleme.birak(); gosteriler.birak(); ipucuKur(undefined); document.removeEventListener('ing-sohbet-bitti', basEli); ortamBitir(); document.removeEventListener('pointerdown', ilkDokunus); document.removeEventListener('visibilitychange', gorunurluk); pencere?.birak(); sahne.birak(); } };
}

/**
 * Bahçe kapısı: sınıfın büyük penceresinin camı (sandık ile raf arasında görünen kısmı). Pencereden çiftliğin hayvanları
 * dokununca çiftlik açılır. Tabela ve ünlem balonu CSS; camdaki bahçe Astra'nın çizimi (gelene dek cam boş).
 */
function ciftlikPenceresi(c: NonNullable<AnaSahneSecimi['ciftlik']>): { el: HTMLElement; birak(): void } {
  // 26 Kasım (oturtma; Barış: "üstüne tam oturtamamışsın"): camın ortasında yarım kesilen hayvan kaldırıldı. Astra'nın pencere
  // çizimi (ciftlik/pencere-0, -1: bahçede çitin ardında hayvanlar, camın tuvalinde) gelince camda iki kare oynar.
  const kareler = [0, 1].map((i) => resim(`ciftlik/pencere-${i}`)).filter((x): x is string => !!x);
  const cam = h('span.ing-sh-pencere-cam', {}, ...(kareler.length ? [h('img.ing-sh-pencere-bahce', { src: kareler[0], alt: '', draggable: 'false' })] : []));
  const el = h('button.ing-sh-pencere', { type: 'button', 'aria-label': 'Kino’nun Çiftliği', 'data-istek': String(c.istek), 'data-hayvan': String(c.hayvanlar.length) },
    cam,
    h('span.ing-sh-ad.ing-sh-pencere-ad', {}, 'Çiftlik'),
    ...(c.istek ? [h('span.ing-sh-pencere-istek', { 'aria-hidden': 'true' }, '!')] : []));
  const k: Kutu = [925, 6, 290, 222];
  el.style.cssText = `left:${(k[0] / BANT.en) * 100}%;top:${(k[1] / BANT.boy) * 100}%;width:${(k[2] / BANT.en) * 100}%;height:${(k[3] / BANT.boy) * 100}%`;
  let acilis: number | undefined;
  el.addEventListener('click', () => {
    if (acilis !== undefined) return;
    tik.sec(); el.classList.add('ing-sh-pencere-acil');
    acilis = window.setTimeout(() => {
      acilis = undefined;
      el.classList.remove('ing-sh-pencere-acil');
      if (el.isConnected) c.ac();
    }, TEST_MODU ? 0 : 260);
  });
  let no = 0, zaman = 0;
  const img = cam.querySelector<HTMLImageElement>('img');
  if (img && kareler.length > 1) {
    const don = () => { if (!img.isConnected) return; no = (no + 1) % kareler.length; img.src = kareler[no]; zaman = window.setTimeout(don, no ? 500 : 2400); };
    zaman = window.setTimeout(don, 2400);
  }
  return { el, birak() { window.clearTimeout(zaman); window.clearTimeout(acilis); } };
}

