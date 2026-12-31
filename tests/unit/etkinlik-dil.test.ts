import { describe, expect, it, vi } from 'vitest';
import { etkinlik, etkinlikMetni } from '../../src/dil/etkinlik';
import { okulSozleri } from '../../hazirlik/src/ingilizce-sozler';
import { defterSesMetinleri } from '../../deney/src/defter/sozler';
import { bolum, TOPLAM_BOLUM } from '../../deney/src/parkur/bolumler';
import { BAYRAK_TURLERI, SEKIL_NESNESI } from '../../matematik/src/yeni-turlar';
import dogumGunu from '../../assets/muzik/dogumgunu.json';

// Adları sınamak için deneyin tüm görsel paketini yüklemeye gerek yok.
vi.mock('../../deney/src/maceralar/gorseller', () => ({ resimKur: vi.fn() }));

// Kayıtlar değiştiğinde çevirisi eksik olan yönergeleri dosya ve kimlikle bildir.
const kayitlar = import.meta.glob<Record<string, string>>([
  '../../matematik/src/*sozler.json',
  '../../deney/src/**/*sozler.json',
], { eager: true, import: 'default' });
const maceralar = import.meta.glob(['../../content/macera*.json', '../../content/canlan.json'], { eager: true, import: 'default' });
const okulKayitlari = import.meta.glob('../../assets/hazirlik/ses/*.mp3', { query: '?url' });

describe('İngilizce etkinlikler', () => {
  it('matematik ve deney kayıtlarının tümünde İngilizce yönerge var', () => {
    const eksikler = Object.entries(kayitlar).flatMap(([dosya, sozler]) =>
      Object.entries(sozler).filter(([, tr]) => tr && !etkinlik[tr]).map(([id]) => dosya + ' ' + id));
    expect(Object.keys(kayitlar).length).toBeGreaterThan(10);
    expect(eksikler).toEqual([]);
    expect(defterSesMetinleri().filter(k => !etkinlik[k.metin]).map(k => k.id)).toEqual([]);
  });

  it('tüm etkin okul repliklerinin İngilizce karşılığı var', () => {
    // İlki yalnızca gülüş, ikincisi kullanılmayan eski bir kayıt.
    const istisna = new Set(['kino_kikirdi', 'kres_gosteri_lokum']);
    const sesler = Object.keys(okulKayitlari).map(yol => yol.split('/').pop()!.slice(0, -4));
    expect(sesler.length).toBeGreaterThan(480);
    expect(sesler.filter(id => !istisna.has(id) && !okulSozleri[id]?.trim())).toEqual([]);
  });

  it('çizim ve macera içeriklerinde replik, ipucu ve şarkı satırlarını kapsar', () => {
    // Resim adı Bulut sayfada doğrudan çevrilir. Ünlemler iki dilde ortaktır.
    const ortakSes = new Set(['Brrr!', 'Hahaha!', 'Ooh!', 'Ooo?', 'Zzz', 'Ba! Ba!', 'Ha… ha… haa…', 'Ohh…', 'Hop!', 'Pop!']);
    const eksik: string[] = [];
    function tara(deger: unknown, yol: string) {
      if (typeof deger === 'string') {
        if (!etkinlik[deger] && !ortakSes.has(deger) && !yol.endsWith('canlan.json.resimler.bulut')) eksik.push(yol);
      } else if (deger && typeof deger === 'object') {
        for (const [k, v] of Object.entries(deger)) if (k !== 'aciklama') tara(v, yol + '.' + k);
      }
    }
    expect(Object.keys(maceralar).length).toBeGreaterThanOrEqual(6);
    for (const [dosya, veri] of Object.entries(maceralar)) tara(veri, dosya);
    expect(eksik).toEqual([]);
  });

  it('alt sahnelerin dinamik düğme ve sonuçları ikinci kez çevrilince de değişmez', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === 'minkino-dil' ? 'en' : null });
    try {
      const { metinCevir } = await import('../../src/dil');
      const ornekler = [
        ['Yeniden dene', 'Try again'],
        ['Ateş Böceğinin Şarkısı', 'The Firefly’s Song'],
        ['Kalp çanını çal', 'Ring the heart bell'],
        ['İşaret 3: Patiler yukarı', 'Cue 3, Paws up'],
        ['4. gün, şarkı gösterisi, 10 puan', 'Day 4, singing show, 10 points'],
        ['Kivi parçası', 'Piece of the kiwi'],
        ['Elma yarısı', 'Half of the apple'],
        ['Tırtıl isteği', 'Wish: a caterpillar'],
        ['Yaban mersini göz', 'Blueberry eye'],
        ['Tahminim: Yay. Gözlemim: Bulut.', 'My guess: Arc. I saw: Cloud.'],
        ['Sarı kâğıt köprüyü kaldır', 'Remove the yellow paper bridge'],
        ['Su oluğu 3', 'Water channel 3'],
        ['2 ve 3 benek, sayıyı dinle', 'Domino with 2 and 3 dots. Listen to the number.'],
        ['Sol kapta 1 ölçü', 'Left cup, 1 scoop'],
        ['Sağ kapta 4 ölçü', 'Right cup, 4 scoops'],
        ['Sol ölçü kabını seç', 'Choose the left measuring cup'],
        ['Sağ kaptan bir ölçü al', 'Take one scoop from the right cup'],
        ['3 / 12 ezgiyi eşleştirdi.', 'Matched 3 of 12 tunes.'],
        ['Mino’dan yardım al', 'Ask Mino for help'],
      ];
      for (const [tr, en] of ornekler) {
        expect(metinCevir(tr), tr).toBe(en);
        expect(metinCevir(en), en).toBe(en);
      }
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('düzey, albüm, ders ve veli metinlerindeki sayıları korur', () => {
    expect(etkinlikMetni('2 numaralı kutu')).toBe('Box number 2');
    expect(etkinlikMetni('Çıkartma albümü, 1 çıkartma')).toBe('Sticker album, 1 sticker');
    expect(etkinlikMetni('0 deney tamamlandı')).toBe('0 experiments completed');
    expect(etkinlikMetni("Ceren'le 3'e kadar saydı")).toBe('Counted to 3 with Ms. Ceren');
  });

  it('tüm yaş gruplarında parkur parçalarını ve şekil kartlarını İngilizce adlandırır', () => {
    const adlar = new Set<string>();
    for (let i = 1; i <= TOPLAM_BOLUM; i++) {
      for (const id of Object.values(bolum(i).eksik).flat()) adlar.add(id);
    }
    for (const id of adlar) {
      expect(etkinlik[id], id).toBeTruthy();
      expect(etkinlikMetni('Parça: ' + id)).toBe('Part, ' + etkinlik[id]);
    }
    for (const id of [...BAYRAK_TURLERI, ...Object.values(SEKIL_NESNESI).flat()]) {
      expect(etkinlik[id.replaceAll('-', ' ')], id).toBeTruthy();
    }
  });

  it('tahminde yay ve bulutu parça ve karakter adlarından ayırır, Türkçe seçilince ilk adları korur', async () => {
    try {
      for (const dil of ['en', 'tr']) {
        vi.resetModules();
        vi.stubGlobal('localStorage', { getItem: () => dil });
        const { tahminAdi } = await import('../../deney/src/maceralar/tahmin');
        const { metinCevir } = await import('../../src/dil');
        expect(tahminAdi('buz-kapak', 'cloud')).toBe(dil === 'en' ? 'Cloud' : 'Bulut');
        expect(tahminAdi('gokkusagi', 'arc')).toBe(dil === 'en' ? 'Arc' : 'Yay');
        expect(metinCevir('Bulut')).toBe('Bulut');
        expect(metinCevir('Yay')).toBe(dil === 'en' ? 'Spring' : 'Yay');
      }
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('A ve E yazı etkinliğinde görseller, sesler ve harfler aynı sözcüğe aittir', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === 'minkino-dil' ? 'en' : null });
    try {
      const { sergi, sesCiftleri } = await import('../../hazirlik/src/sergi-defteri');
      expect(sergi.slice(0, 2).map(k => k.isim)).toEqual(['Apple', 'Egg']);
      for (const [i, kart] of sergi.slice(0, 2).entries()) {
        const secim = sesCiftleri[i].find(s => s.es)!;
        expect(kart.harf).toBe(kart.isim[0]);
        expect(secim.sanat).toBe(kart.sanat);
        expect(okulSozleri['yazi_ad_' + secim.ses]).toBe(kart.isim + '.');
      }
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('karaoke çevirisinde nota sayısı ve vuruş süreleri korunur', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => 'en' });
    try {
      const { melodi } = await import('../../macera/src/sarki');
      const notalar = melodi();
      expect(notalar.map(n => n.basMs)).toEqual(dogumGunu.heceler.map(n => n.basla_ms));
      expect(notalar.every(n => !!n.hece)).toBe(true);
      expect(melodi(2)).toHaveLength(14);
      expect(notalar.map(n => n.hece).join('')).toBe('SingahappysongtodayBlowthecandlesouthoorayHappybirthdaydearAdaWeallloveyouAda');
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });
});
