import { efekt, konus, konusuyorMu } from '../audio/ses';
import { onYukle } from '../audio/kayit';
import { metin } from '../audio/metin';
import { durum, kaydetDurum } from '../engine/ilerleme';
import { sorular as tumSorular, temaBul } from '../engine/katalog';
import { odulKartiSec, yildizHesapla, yeniAcilanlar } from '../engine/odul';
import { premiumMu } from '../engine/erisim';
import { soruHazirla, tekrarSirasi, turOlustur } from '../engine/tur';
import type { Soru, Yas } from '../engine/types';
import { bekle, h, sure, TEST_MODU } from '../ui/dom';
import { CIZIM } from '../ui/ortak-dugme';
import { kartEl, kartResimleriniYukle } from '../ui/kart';
import { konfetiPatlat } from '../ui/konfeti';
import { azHareket, dagit, koy, merkez, parlat, sinifOynat, topla, ucurKavis, yanYanaSigdir } from '../ui/hareket';
import { ipucuMerdiveni, type Merdiven } from '../ui/ipucu-merdiveni';
import { albumDugmesi, yuvarlakDugme } from '../ui/ortak';
import type { Ekran, Uygulama } from '../uygulama';
import { eslestirCiz } from './sorular/eslestir';
import { hafizaCiz } from './sorular/hafiza';
import { secmeliCiz } from './sorular/secmeli';
import { kartResmi, kinoKur, metniSigdir } from './bil-bakalim';

export interface SoruBaglam {
  app: Uygulama;
  soru: Soru;
  yas: Yas;
  alan: HTMLElement;
  gosterge: HTMLElement;
  secenek: HTMLElement;
  /** Doğru cevap. `el`: ödül kartının uçacağı yer; `aciklama`: övgüden sonra söylenecek cümle. */
  dogru(el: HTMLElement | null, aciklama: string[]): void;
  /** Yanlış kart küçüklerde solar, büyüklerde tüm seçenekler yer değiştirir. */
  yanlis(el: HTMLElement, dogruEl: HTMLElement): void;
  /** Doğru kart (ipucu merdiveni: kart vurgulanır, en son hafifçe parlar). Çizici kurar; hafızada yok. */
  ipucuHedef?: () => HTMLElement | null;
  /** Ara başarı (hafızada bir çift bulundu): Kino sevinir. */
  sevin(): void;
  /** Kartların giriş (dağıtma) animasyonu bitince çözülür. */
  hazir: Promise<void>;
  temizlik(fn: () => void): void;
}

const CIZICILER: Record<Soru['tip'], (b: SoruBaglam) => void> = {
  BUL: secmeliCiz,
  SAY: secmeliCiz,
  FARKLI: secmeliCiz,
  SIRADAKI: secmeliCiz,
  ESLESTIR: eslestirCiz,
  HAFIZA: hafizaCiz,
};

/** Aynı olaya farklı duygularla karşılık verilebilir. Ayıcığın yüzünü de tarif et. */
function yuzTarifi(s: Soru): string | undefined {
  if (s.tip === 'BUL' && s.soru_ses && s.soru_ses !== s.soru_metni
    && s.kartlar.every(k => typeof k === 'string' && k.startsWith('duygu-'))) return s.ipucu;
}

/** Kartı dinleyicileri ve ipucu hedefiyle birlikte taşı. */
async function yerDegistir(kartlar: HTMLElement[], sira: number[]) {
  const izgara = kartlar[0].parentElement!;
  const yerler = kartlar.map(k => [k.offsetLeft, k.offsetTop]);
  const yeni = sira.map(i => kartlar[i]);
  izgara.append(...yeni);
  yeni.forEach((k, i) => k.dataset.sira = String(i));
  if (TEST_MODU || azHareket()) return;
  await Promise.all(yeni.map((k, i) => {
    const [x, y] = yerler[sira[i]];
    const kayma = `${x - k.offsetLeft}px ${y - k.offsetTop}px`;
    return k.animate([{ translate: kayma }, { translate: '0px 0px' }], {
      duration: 300, easing: 'ease-in-out',
    }).finished.catch(() => undefined);
  }));
}

export interface TurSonucu {
  tema: string;
  yildiz: 1 | 2 | 3;
  yeniKartlar: string[];
  acilanTemalar: string[];
}

/** Tur ortasında albüme bakılınca turun kaldığı yer: albümden geri dönülünce tur baştan başlamaz, buradan sürer */
export interface TurDevam {
  yas: Yas;
  sorular: Soru[];
  /** sıradaki (henüz çözülmemiş) soru */
  sira: number;
  ilkDenemede: number;
  yeniKartlar: string[];
  albumOnce: number;
  /** sıradaki soruda yanlış yapılmıştı (dönünce ilk denemede sayılmaz) */
  yanlisVar: boolean;
}

export function oyunEkrani(app: Uygulama, param: { tema: string; devam?: TurDevam }): Ekran {
  const yas = (durum.i.yas ?? 3) as Yas;
  const tema = temaBul(param.tema) ?? temaBul('hayvanlar')!;
  kartResimleriniYukle();
  const devam = param.devam && param.devam.yas === yas && param.devam.sorular.length ? param.devam : null;
  const sorular = devam ? devam.sorular : turOlustur(yas, tema.id);
  // Test kısayolu: ?test=1&tip=SAY → tur o tipteki bir soruyla başlar
  const testTip = TEST_MODU && !devam ? new URLSearchParams(location.search).get('tip') : null;
  if (testTip) {
    const havuz = tumSorular(yas, tema.id).filter((q) => q.tip === testTip);
    if (havuz.length) sorular[0] = soruHazirla(havuz[Number(new URLSearchParams(location.search).get('n') ?? 0) % havuz.length]);
  }
  const albumOnce = devam ? devam.albumOnce : durum.i.album.length;

  let sira = devam ? Math.min(devam.sira, sorular.length) : 0;
  let ilkDenemede = devam?.ilkDenemede ?? 0;
  const yeniKartlar: string[] = devam ? [...devam.yeniKartlar] : [];
  /** devam edilen soruda önceden yanlış yapılmıştı (yalnız ilk gösterilen soru için) */
  let devamYanlis = devam?.yanlisVar ?? false;
  /** Şu anki soru: çözüldü mü, yanlış yapıldı mı (albüme bakılırken turun yerini kaydetmek için) */
  let anlik = { cozuldu: false, yanlis: false };
  let temizlikler: (() => void)[] = [];
  let kapandi = false;
  let merdiven: Merdiven | null = null;
  /** yanlış kartların komik tepkileri sırayla değişir (hapşırık, sersem, irkilme) */
  let komikSira = Math.floor(Math.random() * 3);

  const album = albumDugmesi(() => {
    // geri dönülünce tur kaldığı yerden sürsün (src/uygulama.ts → donusParametresi; kartlar zaten albümde kayıtlı)
    if (sorular.length) {
      const yer: TurDevam = {
        yas,
        sorular,
        sira: anlik.cozuldu ? sira + 1 : sira,
        ilkDenemede,
        yeniKartlar: [...yeniKartlar],
        albumOnce,
        yanlisVar: !anlik.cozuldu && anlik.yanlis,
      };
      app.donusParametresi({ tema: tema.id, devam: yer });
    }
    app.git('album', { tema: tema.id });
  });
  const ilerleme = h('div.ilerleme', { 'aria-hidden': 'true' });
  sorular.forEach((_, i) => ilerleme.append(h(i < sira ? 'i.tamam' : 'i')));

  const hop = yuvarlakDugme(CIZIM.dinle, 'Soruyu tekrar dinle', () => void soruyuSoyle());
  hop.classList.add('soru-hop');
  const balon = h('div.soru-balon', {}, hop);
  const alan = h('div.oyun-alan');
  const kino = kinoKur();

  const el = h(
    'div.oyun.bil-ekran',
    { style: `--tema:${tema.renk}`, 'data-tema': tema.id },
    h('div.ust-cubuk', {}, yuvarlakDugme(CIZIM.geri, 'Paketlere dön', () => app.git('temalar')), h('div.orta', {}, ilerleme), album.el),
    h('div.soru-satir', {}, kino.el, balon),
    alan,
  );

  // Dokunulan karta basılma hissi (bırakınca yaylanarak geri gelir)
  el.addEventListener('pointerdown', (e) => {
    merdiven?.dokunuldu();

    const k = (e.target as Element).closest<HTMLElement>('.secenek, .hafiza-kart');
    if (!k || k.classList.contains('soluk')) return;
    k.classList.add('basili');
    const birak = () => {
      k.classList.remove('basili');
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', birak);
    };
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', birak);
  });

  async function soruyuSoyle() {
    const s = sorular[sira];
    if (!s) return;
    balon.classList.add('konusuyor');
    const soru = s.soru_ses ?? s.soru_metni;
    const tarif = yas >= 5 && yuzTarifi(s);
    await konus(tarif ? [soru, tarif] : soru);
    balon.classList.remove('konusuyor');
  }

  function temizle() {
    merdiven?.dur();
    merdiven = null;
    temizlikler.forEach((f) => f());
    temizlikler = [];
  }

  function soruGoster() {
    temizle();
    const s = sorular[sira];
    [...ilerleme.children].forEach((n, i) => n.classList.toggle('simdi', i === sira));

    kino.hazirla(s);
    balon.replaceChildren(hop);
    if (s.ikon) balon.append(kartEl(s.ikon, { sinif: 'soru-ikon' }));
    const tarif = yas >= 5 && yuzTarifi(s);
    const yazi = h('div.soru-metin', {}, tarif ? `${s.soru_ses} ${tarif}` : s.soru_metni);
    balon.append(yazi);
    temizlikler.push(metniSigdir(balon, yazi));

    const gosterge = h('div.gosterge-alan');
    const secenek = h('div.secenek-alan');
    alan.className = 'oyun-alan';
    alan.dataset.tip = s.tip;
    alan.replaceChildren(gosterge, secenek);

    let yanlisVar = devamYanlis;
    devamYanlis = false;
    anlik = { cozuldu: false, yanlis: yanlisVar };
    const buSoru = anlik;
    let yanlisSayisi = 0;
    let cozuldu = false;
    let hazirOl: () => void = () => undefined;
    const hazir = new Promise<void>((r) => (hazirOl = r));
    const b: SoruBaglam = {
      app,
      soru: s,
      yas,
      alan,
      gosterge,
      secenek,
      temizlik: (f) => temizlikler.push(f),
      dogru: (hedefEl, aciklama) => {
        if (cozuldu || kapandi) return;
        cozuldu = true;
        merdiven?.dur();
        buSoru.cozuldu = true;
        if (!yanlisVar) ilkDenemede++;
        void dogruAkisi(s, hedefEl, aciklama);
      },
      yanlis: (yEl, dogruEl) => {
        if (cozuldu || kapandi || secenek.inert) return;
        if (yas >= 5) {
          secenek.inert = true;
          dogruEl.classList.remove('isilti-hafif');
          dogruEl.removeAttribute('data-el');
        }
        yanlisVar = true;
        buSoru.yanlis = true;
        yanlisSayisi++;
        merdiven?.dokunuldu();
        const tur = komikSira++ % 3;
        // Büyüklerde yer değiştirme de (300 ms) ilk saniyeye sığar.
        const tepkiMs = yas >= 5 ? 500 : 870;
        kino.tepki('yanlis', yEl, tepkiMs);
        [efekt.pof, efekt.yanlis, efekt.cevir][tur]();
        setTimeout(async () => {
          if (kapandi || cozuldu || anlik !== buSoru) return;
          if (yas < 5) {
            yEl.classList.add('soluk');
            return;
          }
          const kartlar = [...secenek.querySelectorAll<HTMLElement>('.secenek')];
          const dogru = kartlar.indexOf(dogruEl);
          const dizilis = tekrarSirasi(kartlar.length, dogru, kartlar.indexOf(yEl));
          // Çizici ilk soruyu ve aynı kartları tutar. Albümden dönüş ise son dizilişi kurar.
          const simdiki = sorular[sira];
          sorular[sira] = { ...simdiki, kartlar: dizilis.map(i => simdiki.kartlar[i]), dogru: dizilis.indexOf(dogru) };
          try {
            await yerDegistir(kartlar, dizilis);
          } finally {
            secenek.inert = false;
          }
        }, sure(tepkiMs));
        // söz de cevabı söylemez; ikinci yanlıştan sonra (en az 10 sn geçtiyse) dolaylı ipucu cümlesi gelir
        const ipucuVakti = !!s.ipucu && yanlisSayisi >= 2 && !!merdiven && merdiven.gecen() >= 10_000 && !merdiven.geldi('soz');
        void konus(ipucuVakti ? s.ipucu : metin('tekrar_dene'));
      },
      sevin: () => kino.tepki('dogru', null, 660),
      hazir,
    };
    CIZICILER[s.tip](b);
    if (s.tip === 'BUL' && !s.gosterge?.length) alan.querySelectorAll<HTMLElement>('.secenek').forEach(kartResmi);
    temizlikler.push(yanYanaSigdir(alan));
    void girisOynat(s).then(hazirOl);
    void soruyuSoyle();
    // İpuçları dağıtımdan sonra başlar ve güncel hedefi izler.
    void hazir.then(() => {
      if (kapandi || cozuldu || anlik !== buSoru) return;
      const hedef = () => secenek.inert ? null : b.ipucuHedef?.() ?? null;
      // Oyunda bekleyen çocuğa hedef kendini gösterir (14 Aralık): soru bittikten 4 sn sonra doğru kart parlayıp zıplar,
      // sonra her 7 sn'de bir görsel ipucu yinelenir. İlk soruya ek olarak beş dakikada iki sesli hatırlatma.
      if (!TEST_MODU) {
        let son = performance.now();
        const dokundu = () => (son = performance.now());
        const basti = () => {
          dokundu();
          alan.querySelectorAll('[data-el]').forEach((x) => x.removeAttribute('data-el'));
        };
        el.addEventListener('pointerdown', basti);
        let kacinci = 0;
        const sesliHatirlatmalar: number[] = [];
        const saat = window.setInterval(() => {
          if (kapandi || cozuldu || document.hidden) return;
          if (konusuyorMu()) return void dokundu();
          if (performance.now() - son < (kacinci ? 7000 : yanlisSayisi >= 2 ? 1200 : 4000)) return;
          const k = hedef();
          if (!k) return;
          dokundu();
          alan.querySelectorAll('[data-el]').forEach((x) => x.removeAttribute('data-el'));
          k.setAttribute('data-el', '');   // ortak el buraya gelir
          while (sesliHatirlatmalar.length && son - sesliHatirlatmalar[0] >= 300_000) sesliHatirlatmalar.shift();
          if (kacinci++ && sesliHatirlatmalar.length < 2) {
            sesliHatirlatmalar.push(son);
            void soruyuSoyle();
          }

          if (k.classList.contains('hafiza-kart')) return void sinifOynat(k, 'hk-sirada', 2600);   // hafıza: kapalı kart kendini gösterir
          k.classList.add('isilti-hafif');
          if (!azHareket()) k.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.04)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out', iterations: 2 });
        }, 250);
        temizlikler.push(() => {
          clearInterval(saat);
          el.removeEventListener('pointerdown', basti);
        });
        return;
      }
      merdiven = ipucuMerdiveni(
        {
          bak: () => hedef()?.classList.add('isilti-hafif'),
          soz: () => void (s.ipucu ? konus(s.ipucu) : soruyuSoyle()),
          parla: () => hedef()?.classList.add('isilti-hafif'),
          tekrar: () => void soruyuSoyle(),
        },
        { mesgul: konusuyorMu },
      );
    });
  }

  /** Soru girişi: balon tazelenir, gösterge kartları sahneye konur, seçenekleri Kino dağıtır. */
  async function girisOynat(s: Soru) {
    if (!TEST_MODU && !azHareket()) {
      balon.animate([{ transform: 'scale(.94)', opacity: 0.6 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    }
    const gosterge = [...alan.querySelectorAll<HTMLElement>('.gosterge-alan .izgara > *')];
    const secenekler = [...alan.querySelectorAll<HTMLElement>('.secenek-alan .izgara > *')];
    [...gosterge, ...secenekler].forEach((k) => k.classList.remove('giris'));
    // resimler hazır olmadan dağıtılmaz (kartlar bomboş geliyordu); en çok 1,2 sn beklenir, oyun hiç takılmaz
    if (!TEST_MODU) {
      const resimler = [...gosterge, ...secenekler].flatMap((k) => [...k.querySelectorAll('img')]).filter((r) => !r.complete);
      if (resimler.length) {
        const kartlar = [...gosterge, ...secenekler];
        kartlar.forEach((k) => (k.style.visibility = 'hidden'));
        await Promise.race([Promise.all(resimler.map((r) => r.decode().catch(() => undefined))), bekle(1200)]);
        kartlar.forEach((k) => (k.style.visibility = ''));
        if (kapandi || !alan.contains(kartlar[0])) return;
      }
    }
    koy(gosterge);

    await dagit(secenekler, kino.patiNoktasi(), {
      bas: gosterge.length ? 160 + gosterge.length * 60 : 60,
      aralik: secenekler.length > 6 ? 55 : 95,
      arkaDon: s.tip !== 'HAFIZA',
      ses: () => efekt.dagit(),
    });
  }

  async function dogruAkisi(s: Soru, hedefEl: HTMLElement | null, aciklama: string[]) {
    efekt.dogru();
    kino.tepki('dogru', hedefEl, 0);
    const m = merkez(hedefEl ?? alan);
    konfetiPatlat(app.kok, m.x, m.y, 60);
    parlat(app.kok, m.x, m.y, 12, Math.max(60, m.w * 0.8));
    setTimeout(() => efekt.konfeti(true), 90);
    const nokta = ilerleme.children[sira];
    nokta?.classList.add('tamam');

    const sahip = new Set([...durum.i.album, ...yeniKartlar]);
    const odul = odulKartiSec(s, tema.id, sahip);
    // Çan ve konfeti sesi önce, övgü hemen ardından (üst üste binip cızırdamasın)
    const konusma = bekle(sure(250)).then(() => (kapandi ? undefined : konus(aciklama)));
    let ucus: Promise<void> = Promise.resolve();
    if (odul) {
      yeniKartlar.push(odul);
      durum.i.album.push(odul);
      kaydetDurum();
      ucus = bekle(sure(600)).then(async () => {
        if (kapandi) return;
        efekt.ucus();
        const kaynak = hedefEl ?? alan;
        await ucurKavis(app.kok, kartEl(odul, { ornek: true }), kaynak, album.el, { sonOlcek: 0.3, ms: 920, iz: true });
        if (kapandi) return;
        efekt.yapis();
        album.artir(app.kok);
      });
    }
    await Promise.all([konusma, ucus, bekle(sure(1100))]);
    if (kapandi) return;
    sira++;
    // sıradaki soru henüz gösterilmedi (geçiş sırasında albüme bakılırsa o sorudan sürer)
    anlik = { cozuldu: false, yanlis: false };
    if (sira < sorular.length) {
      // soru geçişi: kalan kartlar sırayla düşüp kaybolur, yenilerini Kino dağıtır
      await topla([...alan.querySelectorAll<HTMLElement>('.izgara > *')]);
      if (kapandi) return;
      soruGoster();
    } else bitir();
  }

  function bitir() {
    const yildiz = yildizHesapla(ilkDenemede, sorular.length);
    const i = durum.i;
    const anahtar = `${yas}-${tema.id}`;
    i.enIyi[anahtar] = Math.max(i.enIyi[anahtar] ?? 0, yildiz);
    i.toplamYildiz += yildiz;
    i.turSayisi++;
    i.album = [...new Set(i.album)];
    const acilan = yeniAcilanlar(albumOnce, i.album.length, premiumMu()).map((t) => t.id);
    kaydetDurum();
    const sonuc: TurSonucu = { tema: tema.id, yildiz, yeniKartlar, acilanTemalar: acilan };
    app.git('turSonu', sonuc);
  }

  onYukle(sorular.flatMap((q) => [q.soru_ses ?? q.soru_metni, q.ipucu]));

  if (sorular.length === 0) {
    alan.append(h('div.yukleniyor', {}, 'Bu paket yakında!'));
  } else {
    // albümden dönülen tur bitmişse (son doğru cevaptan hemen sonra albüme bakıldı) doğrudan tur sonu
    requestAnimationFrame(() => {
      if (kapandi) return;
      if (sira < sorular.length) soruGoster();
      else bitir();
    });
  }

  return {
    el,
    kapat() {
      kapandi = true;
      temizle();
      kino.sifirla();
    },
  };
}
