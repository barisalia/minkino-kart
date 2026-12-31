import { efekt, konus } from '../audio/ses';
import { buyukHarfBas, metin, sayiAdi } from '../audio/metin';
import { temaBul } from '../engine/katalog';
import { durum, kaydetDurum } from '../engine/ilerleme';
import { kutlanacakTemalar } from '../engine/odul';
import { premiumMu } from '../engine/erisim';
import { bekle, h, sure, TEST_MODU } from '../ui/dom';
import { konfetiPatlat } from '../ui/konfeti';
import { azHareket } from '../ui/hareket';
import { Mino, type Tepki } from '../mino/mino';
import { buyukYildiz, yuvarlakDugme } from '../ui/ortak';
import { CIZIM } from '../ui/ortak-dugme';
import type { Ekran, Uygulama } from '../uygulama';
import { albumSayfasi } from './album';
import type { TurSonucu } from './oyun';
import { paketEl } from './temalar';

export function turSonuEkrani(app: Uygulama, p: TurSonucu): Ekran {
  const tema = temaBul(p.tema)!;
  let kapandi = false;
  const yildizlar = h('div.yildizlar');
  const yildizEl = [0, 1, 2].map(() => buyukYildiz());
  yildizlar.append(...yildizEl);

  const sayfa = albumSayfasi(tema, { yeni: p.yeniKartlar });
  const kaydir = h('div.kaydir', {}, sayfa.el);

  const tekrar = yuvarlakDugme(CIZIM.yeniden, 'Tekrar oyna', () => app.git('oyun', { tema: tema.id }));
  const yeniTema = yuvarlakDugme(CIZIM.oynat, 'Yeni tema', () => app.git('temalar', { yeniAcilan: p.acilanTemalar[0] }));

  // Ödül anı: Mino yıldızların yanında her yıldızda sevinir, sonunda dans eder; dokununca yine oynar
  const mino = new Mino();
  mino.agizSus = true;
  const minoKap = h('div.ts-mino', { 'aria-hidden': 'true' }, mino.el);
  const MINO_SIRA: Tepki[] = ['zipla', 'kolac', 'gidik', 'dans'];
  let minoSira = 0;
  minoKap.addEventListener('pointerdown', () => {
    efekt.dokunma();
    if (!azHareket()) mino.tepki(MINO_SIRA[minoSira++ % MINO_SIRA.length]);
  });

  const el = h('div.tur-sonu', {}, h('div.ts-ust', {}, minoKap, yildizlar), kaydir, h('div.alt-dugmeler', {}, tekrar, yeniTema));

  void (async () => {
    await bekle(sure(250));
    if (kapandi) return;
    const r = yildizlar.getBoundingClientRect();
    konfetiPatlat(app.kok, r.left + r.width / 2, r.top + r.height / 2, 120, 1.2);
    efekt.konfeti();
    const konusma = konus([
      metin('tur_sonu'),
      buyukHarfBas(metin('yildiz', { yildiz: sayiAdi(p.yildiz) })),
      p.yeniKartlar.length ? metin('yeni_kartlar') : '',
    ]);
    // gizli duran pembe yıldız çözülmeden gösterilince bir an boş kare görünüyordu
    await Promise.all(yildizEl.flatMap((y) => [...y.querySelectorAll('img')]).map((im) => im.decode().catch(() => undefined)));
    if (kapandi) return;
    for (let i = 0; i < p.yildiz; i++) {
      await bekle(sure(380));
      if (kapandi) return;
      yildizEl[i].classList.add('dolu');
      efekt.yildiz(i);
      if (!azHareket()) mino.tepki(i === p.yildiz - 1 ? 'dans' : 'sevinc');
    }
    // Yeni kartlar albüme yapışıyor
    const oturt = async () => {
      for (const { yaprak, adet } of sayfa.yeniYapraklar()) {
        sayfa.yapragaGit(yaprak);
        for (let i = 0; i < adet; i++) setTimeout(() => !kapandi && efekt.yapis(), sure(500 + i * 260 + 380));
        await bekle(sure(1000 + adet * 260));
        if (kapandi) return;
      }
    };
    await Promise.all([konusma, oturt()]);
    if (kapandi) return;
    // bu turda açılanlar ve önceki turlarda kutlaması kaçırılanlar (erken "Tekrar oyna", tur ortasında çıkış)
    for (const id of kutlanacakTemalar(p.acilanTemalar, durum.i.album.length, premiumMu(), durum.i.kutlananTemalar)) {
      if (durum.i.kutlananTemalar.includes(id)) continue;
      durum.i.kutlananTemalar.push(id);
      kaydetDurum();
      await paketKutla(app, id);
      if (kapandi) return;
    }
    // sıradaki düğme kendini gösterir: yeni paket açıldıysa paketler, yoksa tekrar (14 Aralık)
    if (!TEST_MODU) (p.acilanTemalar.length ? yeniTema : tekrar).classList.add('sirada');
  })();

  return {
    el,
    kapat() {
      kapandi = true;
      mino.kapat();
      app.kok.querySelector('.kutlama')?.remove();
    },
  };
}

/** Yeni paket açıldı kutlaması. Dokununca kapanır. */
export function paketKutla(app: Uygulama, temaId: string): Promise<void> {
  const t = temaBul(temaId);
  if (!t) return Promise.resolve();
  return new Promise((coz) => {
    const paket = paketEl(t);
    const perde = h(
      'div.kutlama',
      { role: 'dialog', 'aria-label': 'Yeni paket açıldı' },
      h('div.kutlama-ic', {}, h('div', {}, 'Yeni paket açıldı!'), paket, h('div', { style: 'font-size:.7em;opacity:.7' }, 'Dokun ve devam et')),
    );
    app.kok.append(perde);
    efekt.kilitAcildi();
    const r = paket.getBoundingClientRect();
    konfetiPatlat(app.kok, r.left + r.width / 2, r.top + r.height / 2, 160, 1.4);
    void konus(metin('tema_acildi', { tema: t.ad }));
    const kapat = () => {
      clearTimeout(kendi);
      perde.remove();
      coz();
    };
    // okuyamayan çocuk perdede kalmasın: dokunmasa da birkaç saniye sonra açılır
    const kendi = TEST_MODU ? 0 : window.setTimeout(kapat, 6000);
    perde.addEventListener('click', kapat);
  });
}
