// Deneyler · Zincirleme Top Parkuru (Paket Deney-Y1, Deney-A1; yönetici 22–23 Kasım). Altı bölüm: her biri yeni bir parçayla
// (trambolin, kaykay, yay ve pota, su değirmeni, körük ve balon), sonda mega zincir ve çan kulesi. Bölümler küçük bir haritadan
// seçilir (harita.ts); sahne sahne.ts'te, fizik motor.ts ve mekanizmalar.ts'te, bölümlerin ölçüleri bolumler.ts'te.
// Çizimleri tamam olmayan bölüm uygulamada açılmaz; test kipinde (?test=1) çizimsiz denetim görünümüyle her şey açık.
// Adresler: ?bolum=N doğrudan bölüm; ?harita=1 harita (test). Test kipinde bölüm verilmezse 1. bölüm açılır.
import { sesiAc } from '../../../src/audio/ses';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { geriDinle } from '../../../src/kabuk/yon';
import { anaMenuyeDon } from '../../../src/uygulama';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import { labHazir } from '../lab/hazir';
import { dugmeCizimi } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { TOPLAM_BOLUM, bolum } from './bolumler';
import { cizim, var_ } from './cizimler';
import { haritaCizimleri, haritaKur, ilerleme } from './harita';
import { bolumCizimleri, sahneKur, type Sahne } from './sahne';
import { konusuyor, sesKaydi, sesleriYukle } from './ses';
import type { Yas } from './motor';
import { SERBEST_NO, serbestAyarla } from './serbest-model';
import { ikinciHalMi } from './ikinci-hal';
import { deneyMuzigi } from '../muzik';
// Ekranın müzik döngüsü (Barış'ın dosyası gelince; yoksa sessiz). Sayfa değişince kendiliğinden biter.
deneyMuzigi('dn-parkur');
import { serbestHazir, serbestKur } from './serbest';
import './stil.css';

const ARAMA = new URLSearchParams(location.search);
const TEST = ARAMA.has('test');
function yasi(): Yas {
  const a = ARAMA.get('yas');
  const y = a ? Number(a) : menuYasiOku() ?? 4;
  return y <= 3 ? 'minik' : y === 4 ? 'dort' : 'bes';
}
const YAS = yasi();
const kok = document.querySelector<HTMLElement>('#sahne')!;
/** Bölümün çizimleri tamam mı (uygulamada yalnız hazır bölüm açılır; test kipinde hepsi). */
// Yönetici 25 Kasım akşamı: Bahçe (13–18) karakter ön planı, kamera ve üç fon düzelene kadar uygulamada kapalı (test kipinde açık).
const DUZELTMEDE = new Set([13, 14, 15, 16, 17, 18]);
export const bolumHazir = (no: number) => TEST || (!DUZELTMEDE.has(no) && bolumCizimleri(bolum(no)).every(var_));
const haritaHazir = () => TEST || haritaCizimleri().every(var_);
if (!bolumHazir(1) && !TEST) anaMenuyeDon();

// Üst düğmeler: geri (haritaya, harita yoksa ana menüye) ve "tekrar dinle".
const dugme = (ad: 'geri' | 'dinle', etiket: string, sinif: string) => {
  const b = document.createElement('button');
  b.className = 'pk-nav ' + sinif;
  b.setAttribute('aria-label', etiket);
  b.innerHTML = dugmeCizimi(ad);
  document.body.append(b);
  return b;
};
canliDugmeSus(konusuyor);
const ev = dugme('geri', 'Geri', 'pk-ev');
const dinle = dugme('dinle', 'Tekrar dinle', 'pk-dinle');

let sahne: Sahne | null = null;
let haritaKapat: (() => void) | null = null;
let ekran: 'harita' | 'bolum' | 'serbest' = 'bolum';
let serbestKapat: (() => void) | null = null;
let acikBolum = 1;
/** Bölümü açar; dokunuşla açıldıysa (haritadan) Ceren hemen tanıtır. */
function bolumAc(no: number, hemen = false) {
  haritaKapat?.(); haritaKapat = null;
  serbestKapat?.(); serbestKapat = null;
  serbestGit.hidden = true;
  acikBolum = no;
  sahne?.kapat();
  ekran = 'bolum';
  document.body.dataset.ekran = 'bolum';
  sahne = sahneKur(kok, {
    no, yas: YAS, test: TEST, haritaVar: haritaHazir(),
    siradakiDogrudan: no + 1 <= TOPLAM_BOLUM && bolumHazir(no + 1),
    sonraki: () => {
      // Serbest parkurda "sıradaki" düzenleyiciye döner (parçalar yerinde).
      if (no === SERBEST_NO) { serbestAc(); return; }
      // İkinci hâlden sonra haritaya (yeni durak açılmaz); harita yoksa sıradaki ikinci hâle.
      if (ikinciHalMi(no)) { if (haritaHazir()) haritaAc(); else bolumAc(ikinciHalMi(no + 1) ? no + 1 : 1); return; }
      // Sıradaki (bağımsız denetim 3. tur): açılmış ve hazır sıradaki bölüme doğrudan (önceden haritaya dönüyordu, çocuk bir
      // daha dokunmak zorundaydı). Sıradaki bölüm henüz açılmadıysa (dünya sonu, Mutfak'a geçiş) harita, yeni durağıyla.
      if (no + 1 <= TOPLAM_BOLUM && no + 1 <= ilerleme().acik && bolumHazir(no + 1)) { bolumAc(no + 1, true); return; }
      if (haritaHazir()) { haritaAc(no + 1); return; }
      // Oyun Odası'nın sonundan Mutfak'a (çizimleri gelince), Mutfak'ın sonundan başa.
      const s = no + 1 <= TOPLAM_BOLUM && bolumHazir(no + 1) ? no + 1 : 1;
      bolumAc(s);
    },
  });
  if (hemen) void sahne.basla();
  if (TEST) window.__parkur = testKancasi();
}
function haritaAc(yeniAcilan?: number) {
  sahne?.kapat(); sahne = null;
  serbestKapat?.(); serbestKapat = null;
  ekran = 'harita';
  document.body.dataset.ekran = 'harita';
  haritaKapat = haritaKur(kok, { test: TEST, hazir: bolumHazir, ac: (no) => bolumAc(no, true), yeniAcilan });
  serbestGit.hidden = !(TEST || serbestHazir(ilerleme().yildiz));
  if (TEST) window.__parkur = testKancasi();
}
// Ev: bölümden haritaya; haritadan (ya da harita yoksa) Kino'nun Laboratuvarı'na (çizimleri tamsa), yoksa ana menüye.
const labaDon = () => location.assign(sayfaAdresi('./'));
/** Haritaya dönülür mü: harita hazır ve çocuk en az bir bölüm bitirmiş (ilk deneyde harita atlanır, ev Laboratuvar'a döner). */
const haritayaDon = () => haritaHazir() && (TEST || ilerleme().yildiz.length > 0);
const yukari = () => {
  if (ekran === 'bolum' && acikBolum === SERBEST_NO) { serbestAc(); return; }
  if ((ekran === 'bolum' || ekran === 'serbest') && haritayaDon()) haritaAc(); else if (labHazir()) labaDon(); else anaMenuyeDon();
};
ev.onclick = () => { sesiAc(); yukari(); };
dinle.onclick = () => { sesiAc(); void sesleriYukle()?.then(() => sahne?.tekrarDinle()); };
geriDinle(() => {
  if (ekran === 'bolum' && acikBolum === SERBEST_NO) { serbestAc(); return true; }
  if ((ekran === 'bolum' || ekran === 'serbest') && haritayaDon()) { haritaAc(); return true; }
  if (labHazir()) { labaDon(); return true; }
  return false;
});

// ----- Serbest Parkur (serbest.ts): haritadan ya da ?ekran=serbest ile; kolu çekince kendi zinciri sahnede çalışır. -----
function serbestAc() {
  sahne?.kapat(); sahne = null;
  haritaKapat?.(); haritaKapat = null;
  serbestKapat?.();
  ekran = 'serbest';
  serbestGit.hidden = true;
  document.body.dataset.ekran = 'serbest';
  serbestKapat = serbestKur(kok, { test: TEST, bitenler: ilerleme().yildiz, calistir: (y, fon) => { serbestAyarla(y, fon); bolumAc(SERBEST_NO, true); } });
  if (TEST) window.__parkur = testKancasi();
}
const serbestGit = document.createElement('button');
serbestGit.className = 'pk-serbest-git';
serbestGit.setAttribute('aria-label', 'Serbest parkur');
serbestGit.innerHTML = var_('dugme-serbest') ? '<img src="' + cizim('dugme-serbest') + '" alt="" draggable="false">' : '<span>Serbest</span>';
serbestGit.hidden = true;
serbestGit.onclick = () => { sesiAc(); serbestAc(); };
document.body.append(serbestGit);

// Başlangıç: ?bolum=N; test kipinde bölüm yoksa 1 (harita ?harita=1 ile); uygulamada harita hazırsa harita, değilse 1. bölüm.
const istenen = Number(ARAMA.get('bolum'));
if (ARAMA.get('ekran') === 'serbest' && (TEST || serbestHazir(ilerleme().yildiz))) serbestAc();
else if (((istenen >= 1 && istenen <= TOPLAM_BOLUM) || ikinciHalMi(istenen)) && bolumHazir(istenen)) bolumAc(istenen);
// Harita yalnız çizimleri tamamsa (uygulamada adresle de açılmaz); test kipinde ?harita=1 ile.
// İlk deney (hiç bölüm bitmemiş): harita atlanır, 1. bölüm hemen açılır; kararsız çocuk bir ekran daha beklemesin (yönetici
// 26 Kasım: ilk deney 20 sn içinde). Harita, ilk bölüm bitince "sıradaki" ile gelir.
else if (ARAMA.has('harita') && haritaHazir()) haritaAc();
else if (!TEST && haritaHazir() && ilerleme().yildiz.length > 0) haritaAc();
// Uygulamada (çocuk Laboratuvar'da düğmeye dokunarak geldi) bölüm hemen başlar: tanıtım ve çekmece dokunuş beklemez.
else bolumAc(1, !TEST);
// Uygulamanın web görünümünde ses dokunuş beklemeden açılabilir: sahne kendisi tanıtır; tarayıcıda ilk dokunuşu bekler.
kok.addEventListener('pointerdown', () => { void sahne?.basla(); }, { capture: true });

declare global { interface Window { __parkur?: unknown } }
function testKancasi() {
  return {
    get parkur() { return sahne?.motor; },
    sesKaydi,
    basla: () => sahne?.basla(),
    kolCek: () => sahne?.kolCek(),
    yerlestir: (id: string) => sahne?.yerlestir(id),
    durum: () => (ekran === 'harita' ? 'harita' : sahne?.durum()),
    bolumAc, haritaAc, ilerleme, serbestAc,
    /** Video eşitleme işareti: sol üstte 150 ms siyah kare; zamanı döner. */
    isaret: () => {
      const e = document.createElement('div');
      e.style.cssText = 'position:fixed;left:0;top:0;width:80px;height:80px;background:#000;z-index:99';
      document.body.append(e);
      setTimeout(() => e.remove(), 150);
      return performance.now();
    },
    cizimHazir: sahne?.hazir ?? false,
  };
}
if (TEST) window.__parkur = testKancasi();
