import { baglam, konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { ingilizce } from '../../src/dil/tercih';
import { durum } from '../../src/engine/ilerleme';
import parladi from '../../assets/matematik/ses/ses-183.mp3?url';
import taklit from '../../assets/hazirlik/ses/okul_muzik.mp3?url';
import sira from '../../assets/matematik/ses/ses-55.mp3?url';
import tekrar from '../../assets/deney/ses/mz-kulak-tekrar.mp3?url';
import zil from '../../assets/hazirlik/ses/kres_zil.mp3?url';
import son from '../../assets/deney/parkur/ses/k-cinn.mp3?url';
import listen from '../../assets/ingilizce/ses/en/g-listen.mp3?url';
import turn from '../../assets/ingilizce/ses/en/g-your-turn.mp3?url';
import again from '../../assets/ingilizce/ses/en/g-listen-again.mp3?url';

import light from '../../assets/ingilizce/ses/en/g-ev-gece-lambasi-1.mp3?url';
import night from '../../assets/ingilizce/ses/en/p-good-night.mp3?url';

type An = 'yol' | 'dokun' | 'taklit' | 'parladi' | 'lamba' | 'gece' | 'giris' | 'dinle' | 'sira' | 'tekrar' | 'zil' | 'son';
type Cumle = { yol: string; bas?: number; son?: number };

// Ortak konuşmalar public/ses altında, Matematik girişinin bir üst dizininde.
// Zil sorusundan sonraki okul cümlesi ve kutlama kaydındaki ikinci zil taklidi çalmaz.
const tr: Record<An, Cumle> = {
  yol: { yol: '../ses/9194b40ebad9b6.mp3' },   // Yolu takip et.
  dokun: { yol: '../ses/9472d60290caa7.mp3' }, // Hayvanlara dokun!
  taklit: { yol: taklit, bas: 2.82 },         // İyi dinle, sonra aynısını sen çal.
  parladi: { yol: parladi },
  lamba: { yol: '../ses/68ae3ef97f6683.mp3' }, // Gece lambasını yakar mısın?
  gece: { yol: '../ses/d3c466f46c9cfe.mp3' },  // İyi geceler.
  giris: { yol: '../ses/ba002cf0355d16.mp3' }, // Hazır mısın?
  dinle: { yol: '../ses/cd666ca89d5f42.mp3' }, // Önce bir dinle.
  sira: { yol: sira },                         // Şimdi sıra sende!
  tekrar: { yol: tekrar },                     // Bir daha dinle.
  zil: { yol: zil, son: 1.58 },                // Zili çalmak ister misin?
  son: { yol: son, bas: .91 },                 // Başardık!
};
const en: Record<An, Cumle> = {
  yol: { yol: '../ses/en/ortak/ed6dfc8840738d112b82.mp3' },
  dokun: { yol: '../ses/en/ortak/a8f0f4ffdf6fe6b1a0d0.mp3' },
  taklit: { yol: '../ses/en/ogretmen/9220454844139f56a779.mp3', bas: 2.6 },
  parladi: { yol: '../ses/en/ogretmen/b4de81a5fcecc0196209.mp3' },
  lamba: { yol: light },
  gece: { yol: night },
  giris: { yol: '../ses/en/ortak/ffcd0fae66ff60687c1a.mp3' }, // Are you ready?
  dinle: { yol: listen },
  sira: { yol: turn },
  tekrar: { yol: again },
  zil: { yol: '../ses/en/mutfak/dd04141d83abbc520d9f.mp3' }, // Ring the bell.
  son: { yol: '../ses/en/kino/596e9aac605a3148b084.mp3', bas: .76 }, // We did it!
};

export function golAnlati() {
  const cumleler = ingilizce() ? en : tr;
  const tamponlar = new Map<An, AudioBuffer>();
  let kapali = false;
  let bitir: (() => void) | undefined;
  const acik = () => !kapali && !document.hidden && durum.i.ayarlar.konusma && durum.i.ayarlar.seviye > 0;
  function dur() { bitir?.(); }

  function soyle(id: An): Promise<void> {
    dur();
    if (!acik()) return Promise.resolve();
    const ctx = baglam() ?? sesMotorunuAc();
    const kanal = konusmaCikisi();
    if (!ctx || !kanal || ctx.state === 'closed') return Promise.resolve();
    const { yol, bas = 0, son } = cumleler[id];
    return new Promise<void>(coz => {
      const istek = new AbortController();
      let kaynak: AudioBufferSourceNode | undefined;
      // İndirme sürerken de dur() bekleyeni hemen serbest bırakır.
      const tamam = () => {
        if (bitir !== tamam) return;
        bitir = undefined;
        clearTimeout(bekci);
        clearInterval(ayar);
        istek.abort();
        if (kaynak) {
          kaynak.onended = null;
          kaynak.stop();
          kaynak.disconnect();
        }
        coz();
      };
      bitir = tamam;
      let bekci = window.setTimeout(tamam, 4500);
      const ayar = window.setInterval(() => {
        if (!acik() || ctx !== baglam() || (kaynak && ctx.state !== 'running')) tamam();
      }, 80);
      const baslat = async () => {
        if (ctx.state !== 'running') await ctx.resume();
        if (bitir !== tamam) return;
        let tampon = tamponlar.get(id);
        if (!tampon) {
          const cevap = await fetch(yol, { signal: istek.signal });
          if (!cevap.ok) return tamam();
          tampon = await ctx.decodeAudioData(await cevap.arrayBuffer());
          if (bitir !== tamam) return;
          tamponlar.set(id, tampon);
        }
        const sure = Math.min(son ?? tampon.duration, tampon.duration) - bas;
        if (!acik() || ctx !== baglam() || sure <= 0) return tamam();
        const ses = ctx.createBufferSource();
        ses.buffer = tampon;
        ses.connect(kanal);
        ses.onended = tamam;
        ses.start(0, bas, sure);
        kaynak = ses;
        // Normal bitişi onended belirler. Yalnızca donmuş bir motor oyunu kilitlemesin.
        clearTimeout(bekci);
        bekci = window.setTimeout(tamam, Math.ceil(sure * 1000) + 1200);
      };
      void baslat().catch(tamam);
    });
  }

  const gizlendi = () => { if (document.hidden) dur(); };
  document.addEventListener('visibilitychange', gizlendi);
  window.addEventListener('pagehide', dur);
  function kapat() {
    kapali = true;
    dur();
    tamponlar.clear();
    document.removeEventListener('visibilitychange', gizlendi);
    window.removeEventListener('pagehide', dur);
  }
  return { soyle, dur, kapat };
}
