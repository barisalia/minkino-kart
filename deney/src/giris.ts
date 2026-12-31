// Mağaza uygulamasında dört maceranın ilk deneyi ücretsiz. Açık maceralara
// girişten sonra her deney kendi erişim anahtarını kontrol eder. Laboratuvar ve
// eski istasyonların doğrudan girişleri mevcut abonelik kapısını kullanır.
import { kilitli } from '../../src/engine/erisim';
import { anaMenuyeDon } from '../../src/uygulama';
import { canliDugmeleriBagla } from '../../src/ui/canli-dugme';
import { labHazir } from './lab/hazir';
import { maceraMi } from './lab/akis';
import './cevir.css';

// Bütün Deneyler ekranlarının ortak düğmeleri canlıdır; sonradan eklenenleri de kendisi bulur.
canliDugmeleriBagla();

function kilitliGiris(): void {
  document.getElementById('sahne')?.replaceChildren();
  document.body.dataset.durum = 'kilitli';
  const katman = document.createElement('div');
  katman.className = 'mk-kok mk-kilit-katmani';
  document.body.append(katman);
  void Promise.all([import('../../src/abonelik/kilit'), import('../../src/abonelik/ekran')])
    .then(([, e]) => e.kilitliIcerik(katman))
    .then((alindi) => { katman.remove(); if (alindi && !kilitli('deney/lab')) location.reload(); else anaMenuyeDon(); }, () => anaMenuyeDon());
}
/**
 * Açılış: Kino'nun Laboratuvarı (ana ekran; çizimleri tamsa) ya da doğrudan Top Parkuru (bugün; laboratuvar çizimleri Astra'da).
 * ?ekran=parkur her zaman parkuru açar (laboratuvardan gelinir); test kipinde ?lab=1 çizimsiz laboratuvarı açar.
 */
/** Öbür ekiplerin ekranları (İngilizce oturumu: Deney Defteri ve Parça Dolabı); dosyaları gelmeden adres laboratuvara düşer. */
const ekranlar = import.meta.glob('./{defter,dolap}/main.ts');
function ac(): void {
  const p = new URLSearchParams(location.search);
  const ekran = p.get('ekran');
  const parkurAdresi = p.get('ekran') === 'parkur' || p.get('ekran') === 'serbest' || p.has('bolum') || p.has('harita');
  const lab = !parkurAdresi && (labHazir() || (p.has('test') && p.has('lab')));
  if (ekran==='lab'||ekran==='maceralar'||(!ekran && lab)) {
    void import('./lab/main'); return;
  }
  if (ekran==='acik' && maceraMi(p.get('deney')) && !kilitli('deney/'+p.get('deney'))) {
    void import('./maceralar/main'); return;
  }
  if (kilitli('deney/lab')) { kilitliGiris(); return; }
  if (ekran === 'su-bahcesi') { void import('./su-bahcesi/main'); return; }
  if ((ekran === 'defter' || ekran === 'dolap') && ekranlar['./' + ekran + '/main.ts']) { void ekranlar['./' + ekran + '/main.ts'](); return; }
  // Laboratuvarın öbür istasyonları aynı girişten (kilit önce): Köpüren Volkan ve Mucit Panosu.
  if (ekran === 'volkan') { const m = document.getElementById('sahne'); if (m) { m.className = ''; m.setAttribute('aria-label', 'Deneyler · Köpüren Renk Volkanı'); } void import('./volkan/main'); return; }
  if (ekran === 'ceren') { const m = document.getElementById('sahne'); if (m) { m.className = ''; m.setAttribute('aria-label', "Deneyler · Ceren Öğretmen'in Deney Masası"); } void import('./ceren/main'); return; }
  if (ekran === 'pano') { const m = document.getElementById('sahne'); if (m) { m.className = 'pk-sahne pn-sahne'; m.setAttribute('aria-label', 'Deneyler · Mucit Panosu'); } void import('./pano/main'); return; }
  if (ekran==='parkur'||(!ekran&&!parkurAdresi)) {void import('./parkur/sade');return;}
  if (ekran==='serbest'||p.has('bolum')||p.has('harita')) void import('./parkur/main');
  else void import('./lab/main');
}
ac();
