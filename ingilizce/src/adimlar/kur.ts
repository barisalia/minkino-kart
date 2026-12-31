/**
 * Cümle Kur (Seviye 2 ve 3): Polly bir cümle söyler, taşlar karışık durur; çocuk taşlara cümledeki sırayla dokunur.
 * Her taş dokununca kendi sesini söyler (okuma bilmeyen çocuk taşı resminden ve sesinden tanır). Doğru taş şeride
 * yerleşir; yanlış taş sallanır ve adını söyler, ceza yoktur. Cümle tamamlanınca Polly bütününü söyler ve sözcükler
 * sırayla yanar. Adımın son cümlesini çocuk kendi sesiyle de söyler.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import type { Parca } from '../icerik2';
import { cumleBandi, gorselCiz, tasIcerigi } from '../gorsel';
import { cizim, dugme, harfleriYak, hareket, ipucuKur, kutla, salla } from '../kit';
import { kelimeMakinesi, makineyeUygun } from './kelime-makinesi';
import { manavTorbasi } from './manav-torba';
import { hedefeSurukle } from './vapur-surukle';
import { resim } from '../varlik';
import type { KurTuru } from '../plan';
import { tik } from '../ses';
import { ovgu, sira as soyleSirasi, soylet, yasam, oyunDuzeni, type AdimKurucu } from './ortak';

const ayni = (a: Parca, b: Parca) => a.en.toLowerCase() === b.en.toLowerCase();

export const kurKur: AdimKurucu<'kur'> = (b, a) => {
  const y = yasam();
  const turlar = [...a.turlar];
  let no = 0, kilit = true, yanlis = 0, siradaki = 0, tur: KurTuru = turlar[0];
  const tekrarSoz = () => { if (!kilit) void y.soyle(tur.ifade.ses); };
  const { masa, kok } = oyunDuzeni(b.alan, 'ing-kur', tekrarSoz);
  const resimYeri = h('div.ing-kur-resim');
  const serit = h('div.ing-kur-serit', { 'aria-label': 'Cümle' });
  const taslar = h('div.ing-kur-taslar');
  let tasimalar: (() => void)[] = [];
  const altlik = h('div.ing-kur-alt');
  const parcayiDinle = () => {
    if (kilit) return;
    const parca = tur.ifade.parcalar[siradaki];
    if (parca) void y.soyle(parca.ses);
  };
  const makine = b.unite?.id === 'sayilar' && a.turlar.every(t => makineyeUygun(t.ifade)) ? kelimeMakinesi(serit, tekrarSoz, parcayiDinle) : null;
  const manav = b.unite?.id === 'meyve' && a.turlar.every(t => t.ifade.id.startsWith('meyve-a')) ? manavTorbasi() : null;
  const urunSecimi = h('nav.ing-manav-digerleri', { 'aria-label': 'Almak istediğin ürünü seç' });
  if (makine) {
    kok.classList.add('ing-makineli');
    kok.style.backgroundImage = 'url("' + makine.fon + '")';
    masa.append(makine.kok, taslar, altlik);
  } else {
    masa.append(resimYeri, serit, taslar, altlik);
    if (manav) {
      kok.classList.add('ing-manav-istek');
      kok.style.backgroundImage = 'url("' + resim('oyun/manav/tezgah') + '")';
      masa.append(manav.torba, urunSecimi);
    }
  }
  const dogruTas = () => [...taslar.querySelectorAll<HTMLElement>('.ing-tas:not(.ing-kullanildi)')].find((d) => d.dataset.en === tur.ifade.parcalar[siradaki]?.en.toLowerCase());
  function kilitle(deger: boolean) {
    kilit = deger;
    taslar.setAttribute('aria-busy', String(deger));
    for (const d of taslar.querySelectorAll('button')) {
      d.setAttribute('aria-disabled', String(deger || d.classList.contains('ing-kullanildi')));
    }
  }

  async function turGoster() {
    tasimalar.forEach(birak => birak());
    tasimalar = [];
    tur = turlar[no];
    kilit = true; yanlis = 0; siradaki = 0;
    altlik.replaceChildren();
    taslar.hidden = false;
    if (makine) makine.hazirla(tur.ifade);
    else if (manav) {
      const istek = dugme('ing-manav-alisveris-listesi', 'İstediğin ürünü ve cümlesini dinle', tekrarSoz,
        cizim('kelime/' + tur.ifade.g.k), h('small', {}, 'Alışveriş listem'));
      resimYeri.replaceChildren(istek);
      urunSecimi.hidden = false;
      urunSecimi.replaceChildren(...turlar.slice(no + 1).map((diger, i) => {
        const urun = diger.ifade.g.k!;
        return dugme('ing-manav-liste-sec', diger.ifade.en, () => {
          if (kilit || siradaki) return;
          const konum = no + i + 1;
          [turlar[no], turlar[konum]] = [turlar[konum], turlar[no]];
          tik.sec();
          void turGoster();
        }, cizim('kelime/' + urun));
      }));
    } else resimYeri.replaceChildren(gorselCiz(tur.ifade.g));
    serit.classList.remove('ing-tamam');
    serit.replaceChildren(...tur.ifade.parcalar.map(() => h('span.ing-kur-yuva')));
    taslar.replaceChildren(...tur.taslar.map((p, i) => {
      const d = dugme('ing-tas', p.en, () => void dokun(p, d), ...tasIcerigi(p));
      tasimalar.push(hedefeSurukle(d, serit, kok, nokta => {
        const yuva = serit.children[siradaki]?.getBoundingClientRect();
        if (!yuva || nokta.clientX < yuva.left - 6 || nokta.clientX > yuva.right + 6 ||
            nokta.clientY < yuva.top - 8 || nokta.clientY > yuva.bottom + 8) return;
        void dokun(p, d);
      }, () => {
        void y.soyle(p.ses);
        return h('span.ing-tas.ing-kur-tasinan', {}, ...tasIcerigi(p));
      }));
      d.dataset.en = p.en.toLowerCase();
      d.style.setProperty('--n', String(i));
      // testte doğru sıra okunabilsin: taşın cümledeki yeri (fazladan taş -1)
      if (TEST_MODU) d.dataset.sira = String(tur.ifade.parcalar.findIndex((x) => ayni(x, p)));
      return d;
    }));
    kilitle(true);
    if (!(await y.soyle(tur.ifade.ses))) return;
    kilitle(false);
    ipucuKur(() => dogruTas(), 5000, () => { yanlis ||= 1; });
  }

  async function dokun(p: Parca, d: HTMLButtonElement) {
    if (kilit || d.classList.contains('ing-kullanildi')) return;
    const beklenen = tur.ifade.parcalar[siradaki];
    if (!ayni(p, beklenen)) {
      if (yanlis === 0) b.hata();
      yanlis++;
      salla(d);
      kilitle(true);
      // dokunduğu taşın sesini duyar; iki yanlıştan sonra sıradaki taş parlar
      if (!(await y.soyle(p.ses))) return;
      if (yanlis >= 2) dogruTas()?.classList.add('ing-parla');
      kilitle(false);
      return;
    }
    kilitle(true);
    if (manav) urunSecimi.hidden = true;
    ipucuKur(undefined);
    tik.yapis();
    taslar.querySelectorAll('.ing-parla').forEach((x) => x.classList.remove('ing-parla'));
    d.classList.add('ing-kullanildi');
    const yuva = serit.children[siradaki] as HTMLElement;
    const kopya = h('span.ing-tas.ing-yerinde', {}, ...tasIcerigi(p));
    yuva.replaceChildren(kopya);
    yuva.classList.add('ing-dolu');
    siradaki++;
    if (!(await y.soyle(p.ses))) return;
    if (siradaki < tur.ifade.parcalar.length) { kilitle(false); ipucuKur(() => dogruTas(), 5000, () => { yanlis ||= 1; }); return; }
    await tamamla();
  }

  async function tamamla() {
    serit.classList.add('ing-tamam');
    kutla(serit);
    void hareket('polly', 'sevin');
    // cümle kuruldu: artan taş kalkar, resim küçülmez, cümle taşın üstüne binmez
    taslar.hidden = true;
    if (manav) {
      const urun = tur.ifade.g.k!;
      manav.koy(urun, resimYeri.querySelector('img')!.getBoundingClientRect());
      b.torbayaKoydu?.(urun);
    }
    const bant = cumleBandi(tur.ifade, 'ing-kur-bant');
    altlik.replaceChildren(bant);
    harfleriYak(bant, 1200);
    const [konustu] = await Promise.all([y.soyle(tur.ifade.ses), makine?.bas(y)]);
    if (!konustu || !y.acik) return;
    // adımın son cümlesini çocuk da söyler
    if (no === a.turlar.length - 1) {
      if (!(await y.soyle(soyleSirasi()))) return;
      await soylet(altlik, y, { beklenen: tur.ifade.en, ornek: tur.ifade.yavas });
      if (!y.acik) return;
      if (!(await y.soyle(ovgu()))) return;
    } else if (!(await y.dur(350))) return;
    no++;
    if (no >= a.turlar.length) { b.bitti(); return; }
    void turGoster();
  }

  b.tekrarla(tekrarSoz);
  void (async () => {
    if (!a.turlar.length) { b.bitti(); return; }
    if (b.ilkKez('kur') && !(await y.soyle('tr/c-kur-giris'))) return;
    void turGoster();
  })();
  return () => { tasimalar.forEach(birak => birak()); y.kapat(); };
};
