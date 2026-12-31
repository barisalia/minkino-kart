// Bölüm 1 · Sayı dersi — seslendirme kuyruğu, Ceren dudak senkronu ve sıcak ahşap/marimba oyun efektleri.
import { konus, sus } from '../../../src/audio/konusma';
import { ingilizce } from '../../../src/dil';
import { durum } from '../../../src/engine/ilerleme';
import cerenSozleri from '../ceren-sozler.json';
import sozler from '../sozler.json';
import { cerenSesi, matSesi } from './varliklar';

export type SesKaynagi = { tur: 'ceren'; ad: string } | { tur: 'mat'; no: number };
export const cSes = (ad: string): SesKaynagi => ({ tur: 'ceren', ad });
export const mSes = (no: number): SesKaynagi => ({ tur: 'mat', no });

/** On rakamının tanıtımı yeni kayıtta tanit_10b adıyla durur. */
const cerenAdi = (ad: string) => (ad === 'tanit_10' ? 'tanit_10b' : ad);
/** Kaydın sözü: İngilizcede ortak konuşma bu sözün İngilizce kaydını bulup çalar. */
const kaynakSozu = (s: SesKaynagi): string | undefined =>
  s.tur === 'ceren' ? (cerenSozleri as Record<string, string>)[cerenAdi(s.ad)] : sozler[s.no];

const PENTATONIK = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

export interface SesMotoru {
  soyle(liste: SesKaynagi | readonly SesKaynagi[]): Promise<void>;
  sustur(): void;
  konusuyorMu(): boolean;
  dinle(fn: (konusuyor: boolean) => void): () => void;
  nota(sayac: number): void;
  tik(): void;
  hop(): void;
  tebesir(): void;
  yanlis(): void;
  sepet(): void;
  firinDing(): void;
  alkis(): void;
  kapat(): void;
}

export function sesMotoruKur(): SesMotoru {
  let ctx: AudioContext | null = null;
  let aktifAudio: HTMLAudioElement | null = null;
  let token = 0;
  let konusuyor = false;
  let kapali = false;
  const dinleyiciler = new Set<(k: boolean) => void>();

  function ac(): AudioContext | null {
    if (kapali) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {});
      return ctx;
    } catch { return null; }
  }

  function durumYaz(k: boolean) {
    if (konusuyor === k) return;
    konusuyor = k;
    dinleyiciler.forEach(fn => fn(k));
  }

  function sustur() {
    token++;
    if (ingilizce()) sus();
    if (aktifAudio) {
      try { aktifAudio.pause(); aktifAudio.src = ''; } catch {}
      aktifAudio = null;
    }
    durumYaz(false);
  }

  function tekCal(url: string, myToken: number): Promise<void> {
    return new Promise(resolve => {
      if (kapali || myToken !== token) { resolve(); return; }
      const a = new Audio(url);
      a.preload = 'auto';
      a.volume = Math.max(0, Math.min(1, durum.i.ayarlar.seviye));
      aktifAudio = a;
      let bitti = false;
      const bit = () => {
        if (bitti) return;
        bitti = true;
        if (aktifAudio === a) aktifAudio = null;
        resolve();
      };
      a.addEventListener('ended', bit, { once: true });
      a.addEventListener('error', bit, { once: true });
      // Güvenlik: sessiz/engellenmiş tarayıcıda sonsuza dek takılma.
      const guvenlik = window.setTimeout(bit, 9500);
      const temizBit = () => { clearTimeout(guvenlik); bit(); };
      a.addEventListener('ended', temizBit, { once: true });
      a.addEventListener('error', temizBit, { once: true });
      const p = a.play();
      if (p) p.catch(() => { clearTimeout(guvenlik); bit(); });
    });
  }

  async function soyle(girdi: SesKaynagi | readonly SesKaynagi[]): Promise<void> {
    sustur();
    if (kapali || !durum.i.ayarlar.konusma) return;
    const myToken = token;
    const liste: readonly SesKaynagi[] = Array.isArray(girdi) ? girdi : [girdi];
    if (ingilizce()) {
      durumYaz(true);
      await konus(liste.map(kaynakSozu));
      if (myToken === token) durumYaz(false);
      return;
    }
    const urller = liste
      .map(s => (s.tur === 'ceren' ? cerenSesi(cerenAdi(s.ad)) : matSesi(s.no)))
      .filter((u): u is string => !!u);
    if (!urller.length) return;
    durumYaz(true);
    for (const u of urller) {
      if (kapali || myToken !== token) break;
      await tekCal(u, myToken);
    }
    if (myToken === token) durumYaz(false);
  }

  function ton(frek: number, sure: number, tip: OscillatorType = 'triangle', kazanc = 0.16, gecikme = 0) {
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + gecikme;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = tip;
    osc.frequency.setValueAtTime(frek, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(kazanc, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + sure + 0.02);
  }

  return {
    soyle,
    sustur,
    konusuyorMu: () => konusuyor,
    dinle(fn) { dinleyiciler.add(fn); return () => { dinleyiciler.delete(fn); }; },
    nota(sayac: number) {
      const f = PENTATONIK[Math.max(0, Math.min(PENTATONIK.length - 1, sayac - 1))];
      ton(f, 0.24, 'triangle', 0.19);
      ton(f * 2, 0.11, 'sine', 0.06);
    },
    tik() { ton(420, 0.07, 'triangle', 0.13); ton(640, 0.05, 'sine', 0.06, 0.01); },
    hop() {
      const c = ac(); if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(280, t0);
      o.frequency.exponentialRampToValueAtTime(580, t0 + 0.11);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.16);
    },
    tebesir() { ton(1180 + Math.random() * 240, 0.04, 'sine', 0.035); },
    yanlis() {
      const c = ac(); if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(270, t0);
      o.frequency.exponentialRampToValueAtTime(185, t0 + 0.22);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.27);
    },
    sepet() {
      const c = ac(); if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(190, t0);
      o.frequency.exponentialRampToValueAtTime(95, t0 + 0.16);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.2);
    },
    firinDing() {
      ton(1318.5, 0.55, 'sine', 0.18, 0);
      ton(1975.5, 0.45, 'sine', 0.1, 0.03);
      ton(2637.0, 0.35, 'sine', 0.05, 0.06);
    },
    alkis() {
      ton(523.25, 0.18, 'triangle', 0.16, 0);
      ton(659.25, 0.18, 'triangle', 0.16, 0.09);
      ton(783.99, 0.22, 'triangle', 0.17, 0.18);
      ton(1046.5, 0.42, 'triangle', 0.2, 0.28);
    },
    kapat() {
      kapali = true;
      sustur();
      dinleyiciler.clear();
      if (ctx) { void ctx.close().catch(() => {}); ctx = null; }
    },
  };
}
