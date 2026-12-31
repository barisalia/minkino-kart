/**
 * Sözcüğü kullan (veri ve kurallar: kullan-veri.ts). Üstte iş yeri (tepsi, bavul, tren, vapur, balonlar, resim çerçeveleri),
 * altta raf. Polly "Apple! Put it on the tray!" der; çocuk resmi sürükler ya da dokunur, resim yerine uçar. Yanlışta resim
 * sallanır, adı duyulur, Polly yeniden ister. Dersin son işinde araç yola çıkar.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import { kelimeMetni, type Kelime } from '../icerik';
import { cizim, dugme, hayvanSesi, ipucuKur, kareleriHazirla, kelimeResmi, kutla, salla, tabanaKoy, ucur, ziplat } from '../kit';
import { efektCal, tik } from '../ses';
import { resim, sesAdresi, TASLAK } from '../varlik';
import { balonYaz, oyunDuzeni, soruBalonu, yasam, type AdimKurucu } from './ortak';
import { BOYALAR, KULLAN_CIZIMLERI, kullanSesleri, type KullanPlani } from './kullan-veri';
import { hedefeSurukle } from './vapur-surukle';
import './vapur.css';
import './kullan.css';

/** Çizimi ve sesi tamam mı (test kipinde sesler aranmaz) */
export const kullanHazir = (p: KullanPlani): boolean =>
  KULLAN_CIZIMLERI[p.is].every((y) => !!resim(y)) && (TASLAK || TEST_MODU || kullanSesleri(p).every((id) => !!sesAdresi(id)));

export const kullanKur: AdimKurucu<'kullan'> = (b, a) => {
  const y = yasam();
  const p = a.plan;
  let no = 0, kilit = true, yanlis = 0;
  const hedef = () => p.hedefler[no];
  const istek = () => [`en/w-${hedef().id}`, `en/g-kl-${p.is}`];
  const sor = () => { if (!kilit) void y.soyle(...istek()); };
  const { masa } = oyunDuzeni(b.alan, `ing-kullan ing-kl-${p.is}`, sor);

  // ---- iş yeri: aracın çizimi ve sözcüklerin yerleri
  const toplam = p.onceki.length + p.hedefler.length;
  const arac = h('div.ing-kl-arac', { 'data-is': p.is });
  arac.style.setProperty('--adet', String(toplam));
  // sekiz gözlü tepside alt sıra hep boş kalıyordu: dört şeye kadar tek sıralı tepsi (Astra çizimi gelince)
  const tekSira = p.is === 'tepsi' && toplam <= 4 && !!resim('oyun/tepsi-dort');
  if (tekSira) arac.dataset.sira = '1';
  const yerler = Array.from({ length: toplam }, (_, i) => {
    const yer = h('span.ing-kl-yer');
    // sıra ve sütun: tepside dört, bavulda iki göz yan yana
    const sutun = p.is === 'tepsi' ? 4 : 2;
    yer.style.setProperty('--i', String(i));
    yer.style.setProperty('--s', String(i % sutun));
    yer.style.setProperty('--r', String(Math.floor(i / sutun)));
    return yer;
  });
  const tasiyan = () => {
    switch (p.is) {
      case 'tepsi': return [cizim(tekSira ? 'oyun/tepsi-dort' : 'oyun/tepsi', 'ing-kl-govde')];
      case 'bavul': return [cizim('oyun/bavul/bavul-acik', 'ing-kl-govde')];
      case 'vapur': return [cizim('oyun/vapur/vapur', 'ing-kl-govde')];
      case 'tren': return [cizim('abc/tren-lokomotif', 'ing-kl-loko')];
      default: return [];
    }
  };
  arac.append(...tasiyan().filter((x): x is HTMLImageElement => !!x), ...yerler);
  yerler.forEach((yer) => {
    if (p.is === 'tren') yer.append(cizim('abc/tren-vagon', 'ing-kl-vagon') ?? '');
    if (p.is === 'foto') yer.append(cizim('oyun/foto-cerceve', 'ing-kl-cerceve') ?? '');
    if (p.is === 'boya') {
      const maske = resim('oyun/balon-sari');
      const boya = h('i.ing-kl-renk');
      if (maske) { boya.style.maskImage = `url("${maske}")`; boya.style.webkitMaskImage = `url("${maske}")`; }
      yer.append(cizim('oyun/balon-sari', 'ing-kl-balon') ?? '', boya);
    }
  });
  const sahne = h('div.ing-kl-sahne', {}, arac);
  if (p.is === 'tren') { const ray = resim('abc/tren-ray'); if (ray) sahne.style.setProperty('--ray', `url("${ray}")`); }
  const raf = h('div.ing-secenekler.ing-kl-raf');
  masa.append(sahne, raf);
  const balon = soruBalonu(masa);

  function yerlestir(w: Kelime, i: number) {
    const yer = yerler[i];
    yer.dataset.kelime = w.id;
    yer.classList.add('ing-dolu');
    if (p.is === 'boya') { yer.style.setProperty('--renk', BOYALAR[w.id] ?? '#fff'); return; }
    const r = kelimeResmi(w, 'ing-kl-nesne');
    if (p.is === 'vapur') tabanaKoy(r);
    yer.append(r);
  }
  p.onceki.forEach(yerlestir);
  const siradakiYer = () => yerler[p.onceki.length + no];

  raf.dataset.adet = String(p.secenekler.length);
  const kartlar = p.secenekler.map((w, i) => {
    const d = dugme('ing-secim', w.tr, () => void sec(w, d), kelimeResmi(w));
    d.dataset.kelime = w.id;
    d.style.setProperty('--n', String(i));
    y.kapaninca(hedefeSurukle(d, sahne, masa, () => void sec(w, d, true)));
    return d;
  });
  raf.append(...kartlar);
  const dogruKart = () => kartlar.find((d) => d.dataset.kelime === hedef().id) ?? null;

  async function iste() {
    yanlis = 0;
    if (TEST_MODU) raf.dataset.hedef = hedef().id;
    yerler.forEach((yer) => yer.classList.toggle('ing-kl-sira', yer === siradakiYer()));
    balonYaz(balon, kelimeMetni(hedef()).replace('.', '!'));
    kilit = false;
    ipucuKur(dogruKart, 6000);
    await y.soyle(...istek());
  }

  async function sec(w: Kelime, d: HTMLButtonElement, suruklendi = false) {
    if (kilit || d.disabled) return;
    ipucuKur(undefined);
    if (w.id !== hedef().id) {
      if (yanlis === 0) b.hata();
      yanlis++;
      kilit = true;
      salla(d);
      tik.yanlis();
      if (!(await y.soyle(`en/w-${w.id}`))) return;
      kilit = false;
      if (yanlis >= 2) dogruKart()?.classList.add('ing-parla');
      ipucuKur(dogruKart, 3000);
      void y.soyle(...istek());
      return;
    }
    kilit = true;
    d.classList.remove('ing-parla');
    b.cevap(w.id, yanlis === 0);
    const yer = siradakiYer(), sira = p.onceki.length + no;
    // taşınan işte resim raftan ayrılır; boya kutusu ve fotoğrafı çekilen şey rafta kalır
    const kalir = p.is === 'boya' || p.is === 'foto';
    if (!kalir) { d.disabled = true; d.classList.add('ing-ucuyor', 'ing-kl-gitti'); }
    if (!suruklendi) await ucur(d, yer, { sure: 480 });
    if (!y.acik) return;
    yerlestir(w, sira);
    yer.classList.remove('ing-kl-sira');
    if (p.is === 'foto') sahne.append(Object.assign(h('i.ing-kl-flas', { 'aria-hidden': 'true' }), { onanimationend(this: HTMLElement) { this.remove(); } }));
    tik.yapis();
    kutla(yer);
    void ziplat(yer.querySelector<HTMLElement>('.ing-kl-nesne'), w);
    const ses = hayvanSesi(w);
    if (ses) { await efektCal(ses); if (!y.acik) return; }
    if (!(await y.soyle('en/g-yes', `en/w-${w.id}`))) return;
    no++;
    if (no < p.hedefler.length) { void iste(); return; }
    delete raf.dataset.hedef;
    // son iş: araç yüküyle yola çıkar, balonlar uçar; ara işte yalnız sallanır (ders sürüyor)
    arac.classList.add(p.son ? 'ing-kl-gider' : 'ing-kl-sevinc');
    if (p.son) tik.ucus();
    if (await y.dur(p.son ? 1500 : 650)) b.bitti();
  }

  kareleriHazirla(p.hedefler);
  b.tekrarla(sor);
  void (async () => {
    if (b.ilkKez('kullan') && !(await y.soyle(`tr/c-kl-${p.is}`))) return;
    void iste();
  })();
  return () => { ipucuKur(undefined); y.kapat(); };
};
