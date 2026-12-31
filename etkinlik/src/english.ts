import lines from '../ses/en.json';
import { ingilizce } from '../../src/dil/tercih';

export { bookTitle } from './raf-veri';

const caption = document.createElement('div');
if (ingilizce()) {
  document.documentElement.lang = 'en';
  document.title = 'Activity Books';
  const labels = { ev: 'Exit', onceki: 'Previous page', dinle: 'Listen again', sonraki: 'Next page', tekrar: 'Play again', ileri: 'Turn the page' };
  for (const [id, label] of Object.entries(labels)) document.getElementById(id)?.setAttribute('aria-label', label);
  caption.id = 'en-caption';
  caption.hidden = true;
  caption.setAttribute('role', 'status');
  document.getElementById('kitap')?.append(caption);
}

let finish: (() => void) | undefined;
export const speaking = () => !!finish;
export function stopSpeech(): void {
  if (!finish) return;
  finish();
  window.speechSynthesis?.cancel();
}

// Keep instructions readable on devices without an English speech engine.
export function speak(id: string, volume: number): Promise<void> {
  stopSpeech();
  const text = (lines as Record<string, string>)[id];
  if (!text || document.hidden) return Promise.resolve();
  caption.textContent = text;
  caption.hidden = false;
  return new Promise(resolve => {
    const duration = Math.max(900, text.split(/\s+/).length * 390);
    const done = () => {
      if (finish !== done) return;
      clearTimeout(timer);
      caption.hidden = true;
      finish = undefined;
      resolve();
    };
    finish = done;
    let timer = window.setTimeout(done, duration);
    if (!volume || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'en-US';
    voice.rate = .91;
    voice.volume = volume;
    voice.onstart = () => {
      if (finish !== done) return;
      clearTimeout(timer);
      timer = window.setTimeout(stopSpeech, duration * 2 + 2000);
    };
    voice.onend = done;
    voice.onerror = () => {
      if (finish !== done) return;
      clearTimeout(timer);
      timer = window.setTimeout(done, duration);
    };
    try {
      window.speechSynthesis.speak(voice);
      clearTimeout(timer);
      timer = window.setTimeout(stopSpeech, Math.max(duration, 2500));
    } catch {
      // The caption and its timer remain available if native speech is disabled.
    }
  });
}
