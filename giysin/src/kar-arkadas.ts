import G from '../../content/giysin.json';
import { efekt } from '../../src/audio/efekt';
import { sus } from '../../src/audio/konusma';
import { cevir, ingilizce } from '../../src/dil';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { geriDinle, ARKA_PLAN_OLAYI } from '../../src/kabuk/yon';
import { h } from '../../src/ui/dom';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { cizim, karGorunumu } from './kar-ciz';
import { duetKur } from './kar-duet';
import { dugmeSesi, kinoKur, kusKur, sakin, tutBirak, zamanlayici } from './kar-hareket';
import { albumEkle, karOku, karYasi, ornek, secenekler, siradaki, type Parca } from './kar-veri';
import { erisimVarMi } from '../../src/abonelik/kilit';
import { kilitli } from '../../src/engine/erisim';
import { dugmeleriYukle, dugmeResmi, mevsimAgaci } from './dugme';
import { kaydet, kayit } from './kayit';
import { resim } from './resimler';
import { kinoSoyle, minoSoyle } from './soz';

const AD: Record<Parca, [string, string]> = {
  buyuk: ['Büyük kar topu', 'Large snowball'], orta: ['Orta kar topu', 'Medium snowball'],
  kucuk: ['Küçük kar topu', 'Small snowball'], havuc: ['Havuç', 'Carrot'],
  dal: ['Dal kollar', 'Twig arms'], atki: ['Atkı', 'Scarf'],
  dugme: ['Sarı düğme', 'Yellow button'], yildiz: ['Mavi yıldız', 'Blue star'],
  bere: ['Kırmızı bere', 'Red beanie'], sapka: ['Mavi şapka', 'Blue hat'],
};

/** ikon: ortak düğme çizimi; sonraki mevsimde boş gövdenin üstünde mevsimin ağacı */
function tus(ad: string, etiket: string, ikon: HTMLElement, fn: () => void) {
  return h(`button.ka-tus.ka-${ad}${ad === 'sonraki' ? '.od-yuvarlak-yazi' : ''}`, { type: 'button', 'aria-label': etiket, onclick: fn }, ikon);
}

/** Önce tabanı kur, burnu / kolları / atkıyı istediğin sırayla tak, örneği çal ve şapkanı seç. */
export function karEkrani(app: Uygulama): Ekran {
  const yas = karYasi(menuYasiOku());
  let durum = karOku(yas, kayit.kar?.[yas]);
  let ani = false;
  let kapali = false;
  let kus: ReturnType<typeof kusKur> | undefined;
  let duet: ReturnType<typeof duetKur> | undefined;
  const kino = kinoKur();
  const saat = zamanlayici();
  const ipucuSaat = zamanlayici();
  const zemin = h('picture', {},
    // az önce çıkılan kış bahçesinin aynısı: çocuk aynı yerde oynadığını görür
    h('source', { media: '(orientation: portrait)', srcset: resim('dis-kis-dikey') }),
    h('img.ka-fon', { src: resim('dis-kis-yatay'), alt: '', draggable: 'false' }));
  const geri = tus('geri', cevir('Albüme dön', 'Back to album'), dugmeResmi('geri'), album);
  const geriAl = tus('geri-al', cevir('Son parçayı çıkar', 'Undo last piece'), dugmeResmi('geriAl'), cikar);
  const hatira = tus('hatira', cevir('Son fotoğrafı göster', 'Show last photo'), dugmeResmi('album'), () => {
    if (durum.fotograf && !kapali) {
      ani = true;
      sus();
      efekt.sayfa();
      guncelle();
    }
  });
  const gorev = h('div.ka-gorev', { role: 'status' });
  let sonGorev = '';
  let ilkGiris = !durum.adimlar.length;
  function goreviOku() {
    if (!ingilizce() || kapali || document.hidden || ilkGiris) return;
    const soz = gorev.textContent;
    if (!soz || sonGorev === soz) return;
    sonGorev = soz;
    void minoSoyle(soz);
  }
  const kural = h('div.ka-kural');
  const tepsi = h('div.ka-tepsi');
  const taraf = h('div.ka-taraf', {}, gorev, kural, tepsi);
  const oyun = h('div.ka-oyun');
  const kar = h('div.ka-kar', { 'aria-hidden': 'true' });
  if (!sakin()) {
    for (let i = 0; i < 23; i++) {
      kar.append(h('i', { style: `left:${(i * 43) % 101}%;--sure:${8 + i % 7}s;--gec:-${(i * 7.9) % 13}s;--boy:${3 + (i * 3) % 6}px` }));
    }
  }
  const yer = h('div.ka-yer', {}, geri, geriAl, hatira, kino.el, oyun, taraf);
  const el = h('div.gy-ekran.ka', { 'data-yas': yas }, zemin, kar, yer);
  const surukle = tutBirak(el, oyun);
  const geriBirak = geriDinle(() => { album(); return true; });

  function yaz() {
    (kayit.kar ??= {})[yas] = durum;
    kaydet();
  }

  function album() {
    if (kapali) return;
    efekt.dokunma();
    if (duet) {
      duet.kapat();
      duet = undefined;
      geri.setAttribute('aria-label', cevir('Albüme dön', 'Back to album'));
      taraf.hidden = false;
      guncelle();
      return;
    }
    app.git('album');
  }

  function cikar() {
    if (kapali || ani || !durum.adimlar.length) return;
    durum.adimlar.pop();
    yaz();
    efekt.cevir();
    guncelle();
  }

  function ipucu() {
    if (kapali || ani || document.hidden) return;
    kino.goster();
    if (kus) return;
    ipucuSaat.dur();
    const uygun = siradaki(yas, durum.tur, durum.adimlar);
    const b = tepsi.querySelector<HTMLButtonElement>('[data-sec="' + uygun[0] + '"]');
    if (b && uygun.length === 1) b.classList.add('ka-ipucu');
    kural.classList.add('ka-goster');
    ipucuSaat.sonra(2200, () => {
      b?.classList.remove('ka-ipucu');
      kural.classList.remove('ka-goster');
    });
  }
  kino.el.onclick = () => {
    if (duet) duet.goster();
    else { efekt.tink(); ipucu(); }
  };

  function sec(id: Parca, b: HTMLButtonElement, ilk: DOMRect) {
    if (kapali || ani || !tepsi.contains(b)) return;
    if (!siradaki(yas, durum.tur, durum.adimlar).includes(id)) {
      if (!sakin()) b.animate([{ translate: '0' }, { translate: '0 -8px' }, { translate: '0' }], 320);
      efekt.baloncuk();
      ipucu();
      return;
    }
    const klavye = document.activeElement === b;
    durum.adimlar.push(id);
    yaz();
    if (id === 'dugme' || id === 'yildiz') dugmeSesi(id);
    else if (durum.adimlar.length <= 3) efekt.nota(durum.adimlar.length - 1);
    else efekt.yapis();
    guncelle();
    if (klavye) tepsi.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    if (sakin()) return;
    const hedefler = [...oyun.querySelectorAll<HTMLElement>('[data-parca="' + id + '"]')];
    if (id === 'dugme' || id === 'yildiz') {
      const d = oyun.querySelector<HTMLElement>('[data-dugme="' + (durum.adimlar.length - 7) + '"]');
      if (d) hedefler.push(d);
    }
    for (const g of hedefler) {
      const son = g.getBoundingClientRect();
      const dx = (ilk.left + ilk.width / 2) - (son.left + son.width / 2);
      const dy = (ilk.top + ilk.height / 2) - (son.top + son.height / 2);
      const s = Math.min(2, Math.max(0.5, ilk.width / Math.max(son.width, 1)));
      g.animate([
        { translate: `${dx}px ${dy}px`, scale: String(s) },
        { translate: `${dx * 0.38}px ${dy * 0.38 - 18}px`, scale: '1.05', offset: 0.55 },
        { translate: '0 0', scale: '1' },
      ], { duration: 330, easing: 'ease-out' });
    }
  }

  /** Silik duran parçanın yerine dokunmak da onu götürür: çocuk nereye konacağını göstermiş olur. */
  oyun.addEventListener('click', (e) => {
    if (kapali || ani || duet) return;
    const pay = 10;
    const yakin = [...oyun.querySelectorAll<HTMLElement>('.ka-hayal')]
      .map((g) => ({ id: g.dataset.parca as Parca, r: g.getBoundingClientRect() }))
      .filter(({ r }) => e.clientX > r.left - pay && e.clientX < r.right + pay && e.clientY > r.top - pay && e.clientY < r.bottom + pay)
      .sort((a, b) => Math.hypot(a.r.x + a.r.width / 2 - e.clientX, a.r.y + a.r.height / 2 - e.clientY) - Math.hypot(b.r.x + b.r.width / 2 - e.clientX, b.r.y + b.r.height / 2 - e.clientY))[0];
    const b = yakin && tepsi.querySelector<HTMLButtonElement>('[data-sec="' + yakin.id + '"]');
    const g = b?.querySelector('img');
    if (yakin && b && g) sec(yakin.id, b, g.getBoundingClientRect());
  });

  function fotograf() {
    if (kapali || ani || siradaki(yas, durum.tur, durum.adimlar).length) return;
    durum = albumEkle(yas, durum);
    ani = true;
    yaz();
    kus?.dur();
    efekt.secim();
    if (!ingilizce()) void minoSoyle(G.mino.albume);
    if (!sakin()) {
      const flas = h('div.ka-flas');
      el.append(flas);
      void flas.animate([{ opacity: 0 }, { opacity: 0.72 }, { opacity: 0 }], 420).finished.then(() => flas.remove(), () => flas.remove());
    }
    guncelle();
  }

  function guncelle() {
    surukle.iptal();
    kus?.dur();
    kus = undefined;
    saat.dur();
    ipucuSaat.dur();
    tepsi.replaceChildren();
    kural.replaceChildren();
    kural.classList.remove('ka-goster');
    const adimlar = (ani && durum.fotograf) || durum.adimlar;
    const n = adimlar.length;
    const tur = ani ? durum.tur - 1 : durum.tur;
    const desen = ornek(yas, tur);
    const uygun = siradaki(yas, tur, adimlar);
    const bitti = !uygun.length;
    const adim = ani ? 'album' : bitti ? 'konuyor' : n < 3 ? 'top' : n < 6 ? 'sus' : n < desen.length + 6 ? 'desen' : 'sapka';
    el.dataset.adim = adim;
    el.dataset.sira = String(n);
    geriAl.hidden = !n || ani;
    hatira.hidden = ani || !durum.fotograf;
    const govde = karGorunumu(adimlar, uygun, n >= 6 ? desen.length : 0);
    oyun.replaceChildren(govde);

    if (bitti) {
      kino.goster();
      gorev.textContent = ani ? cevir('Albümde!', 'In your album!') : cevir('Kim geldi?', 'Who’s here?');
      goreviOku();
      kus = kusKur(desen, govde, () => {
        gorev.textContent = cevir('Gülümse!', 'Smile!');
        el.dataset.adim = 'foto';
        dugmeleriYukle('ilkbahar');
        tepsi.replaceChildren(tus('foto', cevir('Fotoğraf çek', 'Take a photo'), dugmeResmi('kamera'), fotograf));
        saat.sonra(desen.length * 440 + 200, () => {
          if (ingilizce()) goreviOku();
          else if (!document.hidden) void minoSoyle(G.mino.gulumse);
        });
      });
      oyun.append(kus.el);
      if (ani) {
        kus.dur();
        kus.el.disabled = false;
        const sarki = tus('sarki', cevir('Kuşlarla çal', 'Play with the birds'), dugmeResmi('nota'), () => {
          if (kapali || !kus || duet || !ani || !tepsi.contains(sarki)) return;
          sus();
          kus.dur();
          taraf.hidden = true;
          geri.setAttribute('aria-label', cevir('Fotoğrafa dön', 'Back to photo'));
          duet = duetKur(el, yer, oyun, kus, kino, desen, durum.ezgi, (ezgi) => {
            durum.ezgi = [...ezgi];
            yaz();
          });
        });
        // albüm zaten geri düğmesinde: burada sıradaki adım (ilkbahar) durur
        const ileri = tus('sonraki', cevir('Sonraki mevsim', 'Next season'), mevsimAgaci('ilkbahar'), () => {
          if (kapali) return;
          efekt.dokunma();
          if (!erisimVarMi('giysin/ilkbahar', app.kok)) return;
          app.git('gecis', { den: 'kis', ye: 'ilkbahar' });
        });
        ileri.toggleAttribute('data-kilitli', kilitli('giysin/ilkbahar'));
        tepsi.append(sarki, ileri,
          tus('tekrar', durum.adimlar.length ? cevir('Kaldığın yerden devam et', 'Continue building') :
            cevir('Yeni arkadaş yap', 'Make a new friend'), dugmeResmi(durum.adimlar.length ? 'oynat' : 'yenidenDene'), () => {
            ani = false;
            efekt.sayfa();
            guncelle();
          }));
      } else {
        const yolcu = kus;
        yolcu.el.hidden = true;
        saat.sonra(sakin() ? 0 : 350, () => {
          yolcu.el.hidden = false;
          yolcu.gel();
        });
      }
      return;
    }
    if (adim === 'top') {
      gorev.textContent = n === 0 ? cevir('Önce en büyük', 'Biggest first') : n === 1 ? cevir('Şimdi ortanca', 'Now the middle one') : cevir('En küçük üste', 'Smallest on top');
    } else if (adim === 'sus') {
      gorev.textContent = cevir('Birlikte süsleyelim', 'Let’s decorate');
    } else if (adim === 'desen') {
      gorev.textContent = cevir('Sırayı izle', 'Follow the pattern');
      const goster = tus('dinle', cevir('Diziyi dinle', 'Hear the pattern'), dugmeResmi('yenidenDinle'), () => {
        saat.dur();
        ipucu();
        [...kural.querySelectorAll('img')].forEach((g, i) => {
          g.classList.remove('ka-yandi');
          saat.sonra(i * 430, () => {
            if (!document.hidden) dugmeSesi(desen[i]);
            g.classList.add('ka-yandi');
          });
          saat.sonra(i * 430 + 290, () => g.classList.remove('ka-yandi'));
        });
      });
      kural.append(goster);
      desen.forEach((d, i) => {
        const g = cizim(d);
        g.alt = cevir(...AD[d]);
        const ornek = h('span', { 'data-sira': i < n - 6 ? 'oldu' : i === n - 6 ? 'simdi' : 'sonra' }, g);
        if (yas === 5 && n >= 8 && i >= n - 6) ornek.classList.add('ka-sakli');
        kural.append(ornek);
      });
    } else {
      gorev.textContent = cevir('Hangisini taksın?', 'Choose a hat');
    }

    if (n) ilkGiris = false;
    goreviOku();
    for (const id of secenekler(yas, tur, adimlar)) {
      const g = cizim(id);
      const b = h('button.ka-parca', { 'aria-label': cevir(...AD[id]), 'data-sec': id, type: 'button' }, g);
      if (yas === 3 && uygun.length === 1 && uygun[0] === id) b.classList.add('ka-minik-ipucu');
      b.toggleAttribute('data-sirada', uygun[0] === id);
      tepsi.append(b);
      surukle.bagla(b, g, (r) => sec(id, b, r));
    }
    saat.sonra(6500, ipucu);
  }

  function durakla(e: Event) {
    surukle.iptal();
    if (duet) {
      duet.beklet(document.hidden || (e.type === ARKA_PLAN_OLAYI && (e as CustomEvent).detail?.arkada === true));
      return;
    }
    if (document.hidden && (ani || el.dataset.adim === 'foto')) kus?.dur();
  }
  window.addEventListener('blur', surukle.iptal);
  window.addEventListener('resize', surukle.iptal);
  document.addEventListener('visibilitychange', durakla);
  window.addEventListener(ARKA_PLAN_OLAYI, durakla);
  guncelle();
  if (!durum.adimlar.length) {
    saat.sonra(540, () => {
      if (document.hidden) return;
      kino.goster();
      if (!ingilizce()) void kinoSoyle(G.kino.istek);
      else {
        ilkGiris = false;
        void kinoSoyle('I’m going to build a snowman!').then(() => {
          if (!ani && !durum.adimlar.length) goreviOku();
        });
      }
    });
  }
  return {
    el,
    kapat() {
      kapali = true;
      if (ingilizce()) sus();
      duet?.kapat();
      geriBirak();
      surukle.iptal();
      saat.dur();
      ipucuSaat.dur();
      kus?.dur();
      kino.dur();
      window.removeEventListener('blur', surukle.iptal);
      window.removeEventListener('resize', surukle.iptal);
      document.removeEventListener('visibilitychange', durakla);
      window.removeEventListener(ARKA_PLAN_OLAYI, durakla);
    },
  };
}
