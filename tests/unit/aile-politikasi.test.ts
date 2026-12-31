/**
 * Aile bekçileri (kaynak taraması + saf mantık). Barış'ın 24 Aralık 2026 kararı: soru soran kapı yok, tek dokunuş.
 * - Hiçbir yerde ebeveyn sorusu yok; "Anne Baba" düğmesi doğrudan, kilitli kart kaydırmalı açıklama ekranıyla Premium
 *   sayfasını açar (31 Aralık 2026, src/abonelik/kilit-ekrani.ts).
 * - Yalnız iki küçük çocuk freni var, ikisi de sorusuz: Uyku odasından çıkış ve resim paylaşma, iki saniye basılı tutulur.
 * - Satış dürüst: geri sayım ve baskı sözü yok; fiyat, dönem, iptal, gizlilik, koşullar ve geri yükleme sayfada.
 * - Dış bağlantılar yalnız Premium ve Anne Baba sayfalarında.
 * - Reklam / analitik SDK'sı yok; tek satın alma SDK'sı RevenueCat; ses kaydı yok.
 */
import { describe, expect, it } from 'vitest';
import paket from '../../package.json';
import metinler from '../../content/metinler.json';
import { tumCumleler } from '../../src/audio/cumleler';
import { DOKUNUS_KORUMASI_MS, KILIT_SES_ARALIGI, kilitSesiSoylensinMi } from '../../src/abonelik/koruma';
import { KAYDIRMA_ESIGI, kaydirmaOrani } from '../../src/abonelik/kilit-ekrani';
import { BASILI_TUT_MS } from '../../src/ui/basili-tut';

/** Uygulamaya giren kaynaklar (orman, ses-testi, sunucu uygulama derlemesinde yok) */
const KAYNAK = import.meta.glob<string>(
  ['../../{src,uygulama,kartlar,pazar,canlan,macera,film,pasta,dedektif,alfabe,matematik,ingilizce,doktor,deney,giysin}/**/*.ts', '!../../**/*.d.ts'],
  { eager: true, query: '?raw', import: 'default' },
);
const dosyalar = Object.entries(KAYNAK).map(([yol, metin]) => ({ yol: yol.replace('../../', ''), metin }));
const dosya = (yol: string) => dosyalar.find((d) => d.yol === yol)!.metin;
/** Sitenin gizlilik ve şartlar sayfaları (mağaza kayıtlarında bağlantısı var) */
const SAYFA = import.meta.glob<string>(['../../gizlilik/index.html', '../../sartlar/index.html'], { eager: true, query: '?raw', import: 'default' });

describe('tek dokunuş: soru yok', () => {
  it('hiçbir kaynakta ebeveyn kapısı ya da kilit anı ekranı kalmadı', () => {
    for (const d of dosyalar) expect(d.metin, d.yol).not.toMatch(/ebeveynKapisi|ebeveyn-kapisi|kapi-soru|kilitAniAc|kilit-ani'/);
    expect(dosyalar.map((d) => d.yol)).not.toContain('src/ui/ebeveyn-kapisi.ts');
    expect(dosyalar.map((d) => d.yol)).not.toContain('src/abonelik/kilit-ani.ts');
  });

  it('Premium sayfası yalnız ortak yollardan açılır (kilitliIcerik, premiumDugmesi, Anne Baba sayfaları)', () => {
    const cagiranlar = dosyalar.filter((d) => /abonelikEkrani\(/.test(d.metin.replace('export function abonelikEkrani(', ''))).map((d) => d.yol);
    expect(cagiranlar.sort()).toEqual(['src/abonelik/ekran.ts', 'src/screens/ebeveyn.ts', 'uygulama/src/ekranlar.ts']);
    expect(dosya('uygulama/src/yatay-menu.ts')).toMatch(/anneBabaDugmesi\(\(\) => app\.git\('ayarlar'\)\)/);
  });

  it('kilit ekranı: dokunmak yetmez, düğme yolun sonuna kaydırılır; soru yok', () => {
    expect(kaydirmaOrani(0, 400)).toBe(0);
    expect(kaydirmaOrani(-50, 400)).toBe(0);
    expect(kaydirmaOrani(200, 400)).toBe(0.5);
    expect(kaydirmaOrani(900, 400)).toBe(1);
    expect(kaydirmaOrani(10, 0)).toBe(0);
    expect(KAYDIRMA_ESIGI).toBeGreaterThan(0.7);
    const k = dosya('src/abonelik/kilit-ekrani.ts');
    expect(k).toContain("metin('kilit_cocuk')");
    expect(k).toContain('Premium’a gitmek için kaydırın');
    // premiumDugmesi bu ekrandan geçmez
    expect(dosya('src/abonelik/ekran.ts').match(/kilitEkrani\(/g)).toHaveLength(1);
  });

  it('kilitli içeriğe giden yollar kilitliIcerik / erisimVarMi üzerinden', () => {
    const cagiranlar = dosyalar.filter((d) => /kilitliIcerik\(/.test(d.metin) && d.yol !== 'src/abonelik/ekran.ts').map((d) => d.yol);
    expect(cagiranlar.sort()).toEqual(['deney/src/giris.ts', 'deney/src/maceralar/main.ts', 'doktor/src/giris.ts', 'src/abonelik/kilit.ts', 'src/screens/temalar.ts']);
  });
});

describe('dış bağlantılar', () => {
  it('http(s), mailto ve mağaza bağlantıları yalnız Premium ve Anne Baba sayfalarının kodunda', () => {
    const baglantili = dosyalar
      .filter((d) => d.yol !== 'src/kabuk/ayar.ts')
      .filter((d) => /href:\s*[`'"](https?:|mailto:)|GIZLILIK_ADRESI|SARTLAR_ADRESI|ABONELIK_YONETIM|ILETISIM_EPOSTA|window\.open\(/.test(d.metin))
      .map((d) => d.yol);
    expect(baglantili.sort()).toEqual(['src/abonelik/ekran.ts', 'uygulama/src/ekranlar.ts']);
    // ana menünün kendisinde dış bağlantı yok (hepsi ayarlarEkrani = Anne Baba sayfası içinde)
    const menuGovde = dosya('uygulama/src/yatay-menu.ts');
    expect(menuGovde).not.toMatch(/GIZLILIK_ADRESI|SARTLAR_ADRESI|ABONELIK_YONETIM|ILETISIM_EPOSTA|mailto:|https?:\/\//);
  });
});

describe('iki küçük çocuk freni: iki saniye basılı tutma, sorusuz', () => {
  it('navigator.share yalnız kartPaylas içinde; kartPaylas yalnız basılı tutulan düğmeden çağrılır', () => {
    expect(BASILI_TUT_MS).toBe(2000);
    const paylasan = dosyalar.filter((d) => /\.share\(|\.canShare\b/.test(d.metin)).map((d) => d.yol);
    expect(paylasan).toEqual(['canlan/src/kart.ts']);
    const cagiranlar = dosyalar.filter((d) => /kartPaylas\(/.test(d.metin.replace('export async function kartPaylas(', ''))).map((d) => d.yol);
    expect(cagiranlar).toEqual(['canlan/src/ekranlar.ts']);
    const ekran = dosya('canlan/src/ekranlar.ts');
    const bas = ekran.indexOf('const kart = basiliTutDugmesi(');
    expect(bas).toBeGreaterThan(0);
    expect(ekran.indexOf('kartPaylas(', bas)).toBeGreaterThan(bas);
    expect(ekran.slice(0, bas)).not.toMatch(/kartPaylas\(/);
  });
  it('basılı tutma yalnız Uyku odasından çıkışta ve paylaşmada', () => {
    const kullanan = dosyalar.filter((d) => /basiliTutDugmesi\(/.test(d.metin) && d.yol !== 'src/ui/basili-tut.ts').map((d) => d.yol);
    expect(kullanan.sort()).toEqual(['canlan/src/ekranlar.ts', 'uygulama/src/uyku.ts']);
  });
  it('gizlilik politikası Kartım\'ı anlatır (TR + EN); gizlilik ve şartlarda kişisel ad yok, iletişim minkinokids', () => {
    const gizlilik = SAYFA['../../gizlilik/index.html'];
    const sartlar = SAYFA['../../sartlar/index.html'];
    expect(gizlilik).toContain('<h2>Çiz Canlansın: "Kartım"</h2>');
    expect(gizlilik).toContain('<h2>Draw It to Life: "My Card"</h2>');
    for (const s of [gizlilik, sartlar]) {
      expect(s.toLowerCase()).not.toContain('barisalidogan');
      expect(s).toContain('info@minkinokids.com');
    }
  });
});

describe('reklam, analitik, üçüncü taraf SDK yok', () => {
  it('bağımlılıklarda yalnız Capacitor, yazı tipi ve RevenueCat', () => {
    const adlar = Object.keys(paket.dependencies);
    for (const ad of adlar) expect(ad, ad).toMatch(/^(@capacitor\/|@fontsource\/|@revenuecat\/purchases-capacitor$)/);
    const yasak = /admob|google-ads|analytics|firebase|sentry|amplitude|mixpanel|segment|appsflyer|adjust|facebook|crashlytics|onesignal/i;
    for (const ad of [...adlar, ...Object.keys(paket.devDependencies)]) expect(ad, ad).not.toMatch(yasak);
  });

  it('kaynakta ses kaydı (MediaRecorder) ve veri gönderme (sendBeacon) yok', () => {
    for (const d of dosyalar) expect(d.metin, d.yol).not.toMatch(/new MediaRecorder|navigator\.sendBeacon/);
  });
});

describe('kilitli kart ("Bunu anne babanla açabilirsin")', () => {
  it('cümle kısa ve seslendirme listesinde (CI seslendirir)', () => {
    const c = metinler.kilit_cocuk;
    expect(c).toBe('Bunu anne babanla açabilirsin.');
    expect(c.length).toBeLessThanOrEqual(30);
    expect(tumCumleler()).toContain(c);
  });

  it('art arda dokunuşta cümle tekrarlanmaz (ısrar yok)', () => {
    expect(kilitSesiSoylensinMi(1000, Number.NEGATIVE_INFINITY)).toBe(true);
    expect(kilitSesiSoylensinMi(5000, 1000)).toBe(false);
    expect(kilitSesiSoylensinMi(1000 + KILIT_SES_ARALIGI, 1000)).toBe(true);
  });

  it('çift dokunuşun ikincisi yeni açılan sayfaya geçmez', () => {
    expect(DOKUNUS_KORUMASI_MS).toBeGreaterThanOrEqual(500);
    for (const y of ['src/abonelik/ekran.ts', 'src/abonelik/kutlama.ts']) expect(dosya(y), y).toContain('dokunusKorumasi(el)');
  });
});

describe('Premium sayfası dürüst', () => {
  const kod = dosya('src/abonelik/ekran.ts').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  it('geri sayım ve baskı sözü yok', () => {
    expect(kod).not.toMatch(/setInterval|kaçırma|son fırsat|acele|hemen al/i);
  });
  it('mağazanın istediği bilgiler sayfada: iptal, geri yükleme, gizlilik, koşullar', () => {
    for (const x of ['iptal edebilirsin', 'Satın alımları geri yükle', 'GIZLILIK_ADRESI', 'SARTLAR_ADRESI', 'YENILEME_METNI']) expect(kod, x).toContain(x);
  });
  it('fiyatlar değişmedi', () => {
    expect(dosyalar.some((d) => d.yol.startsWith('src/abonelik/') && d.metin.includes('239,99') && d.metin.includes('1.799,99') && d.metin.includes('799,99') && d.metin.includes('5.999,99'))).toBe(true);
  });
});
