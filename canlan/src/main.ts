import '@fontsource/fredoka/latin-ext-500.css';
import '@fontsource/fredoka/latin-ext-600.css';
import '@fontsource/fredoka/latin-ext-700.css';
import '../../src/styles/ana.css';
import './canlan.css';
import { sesKokuAyarla } from '../../src/audio/kayit';
import { durum, kaydetDurum } from '../../src/engine/ilerleme';
import type { Yas } from '../../src/engine/types';
import { yasEkrani } from '../../src/screens/yas';
import { anaMenuyeDon, ekranKaydet, Uygulama } from '../../src/uygulama';
import { geriDinle } from '../../src/kabuk/yon';
import { konusuyorMu } from '../../src/audio/ses';
import { canliDugmeleriBagla, canliDugmeSus } from '../../src/ui/canli-dugme';
import { acilisEkrani, cizEkrani, listeEkrani, sonucEkrani } from './ekranlar';
import { muzeEkrani } from './muze';
import { yildizRotasi } from './yildiz-rotasi';
import { yolEli } from './yol-eli';
import { resim, yasModu, type Mod } from './resimler';

// Seslendirme kayıtları kart oyunuyla ortak (site kökündeki ses/ klasörü)
sesKokuAyarla('../ses/', './ses/');

ekranKaydet('acilis', acilisEkrani);
ekranKaydet('yas', (app, param) => yasEkrani(app, param as Parameters<typeof yasEkrani>[1]));
ekranKaydet('liste', listeEkrani);
ekranKaydet('ciz', cizEkrani);
ekranKaydet('sonuc', sonucEkrani);
ekranKaydet('muze', muzeEkrani);
ekranKaydet('yildiz-rotasi', yildizRotasi);

const kok = document.getElementById('ciz-canlansin');
if (kok) {
  // açılıştaki geri düğmesi ana menüye (site kökü) döner
  const app = new Uygulama(kok, { cikis: anaMenuyeDon });
  geriDinle(() => {
    if (!app.aktifAd || app.aktifAd === 'acilis') return false;
    if (app.aktifAd === 'ciz' || app.aktifAd === 'sonuc' || app.aktifAd === 'muze') app.git('liste');
    else app.git('acilis');
    return true;
  });
  kok.classList.add('cc-kok');
  canliDugmeSus(konusuyorMu);
  canliDugmeleriBagla();
  yolEli(kok);
  const q = new URLSearchParams(location.search);
  // ?onizleme=1: test gibi doğrudan ekrana gider ama gerçek hızda (animasyon kaydı / gösterim için)
  const kisayol = q.has('test') || q.has('onizleme');
  if (kisayol) {
    const y = Number(q.get('yas'));
    if (y >= 3 && y <= 6) {
      durum.i.yas = y as Yas;
      kaydetDurum();
    }
    (window as unknown as { __canlan: unknown }).__canlan = { app, resim };
  }
  const ekran = kisayol ? q.get('ekran') : null;
  if (ekran === 'ciz') app.git('ciz', { id: q.get('resim') ?? 'top', mod: (q.get('mod') as Mod) ?? yasModu(durum.i.yas) });
  else app.git(ekran ?? 'acilis');
}
if (kok?.dataset.acik !== 'acilis' || !kok.querySelector('.cc-acilis')) document.getElementById('cc-acilis')?.remove();
