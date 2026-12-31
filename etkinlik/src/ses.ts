import { ingilizce } from '../../src/dil/tercih';
import { speak, stopSpeech, speaking } from './english';
import { sessizModuAs } from '../../src/audio/motor';
import sesler from 'virtual:etkinlik-sesler';
/** Bütün sesler tek bağlamda çalar: konuşma tek sıra, efektler konuşurken kısılır. Kayıt yoksa sessiz kalır. */
const adi = (yol: string): string => yol.slice(yol.lastIndexOf('/') + 1, -4);
/** Kino ekibiyle yenilenen cümleler `son` klasöründedir (ham kayıt `kadro`) ve aynı adlı eski kaydın yerine geçer. */
const konusmalar: Record<string, string> = ingilizce() ? {} : Object.fromEntries(Object.entries(sesler).map(([y, u]) => [adi(y), u]));
const efektler = import.meta.glob('../ses/efekt/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
type Ayar = { seviye?: number; konusma?: boolean; efekt?: boolean };
let ayar: Ayar = {};
try { ayar = (JSON.parse(localStorage.getItem('minkino-kartlar-v1') ?? '{}') as { ayarlar?: Ayar }).ayarlar ?? {}; } catch { /* ayar yoksa varsayılan */ }
const seviye = Math.max(0, Math.min(ayar.seviye ?? 1, 1));
const bag = new AudioContext();
const hazir = new Map<string, AudioBuffer>();
let soz: AudioBufferSourceNode | null = null, sozSes: GainNode | null = null;
/** Süren cümle birden kopmaz, kısa bir sönmeyle biter. */
const sozKes = (): void => { if (soz && sozSes) { sozSes.gain.setTargetAtTime(0, bag.currentTime, .03); soz.stop(bag.currentTime + .14); } soz = null; };
let sozBitti: () => void = () => {};
let bekleyen: string | null = null;
let ortam: GainNode | null = null;
let ortamPay = 1;

async function al(ad: string, yol: string): Promise<void> {
  for (let i = 1; i < 4; i++) { // bir kez gelmeyen ses yeniden istenir; hiç gelmezse oyunu durdurmaz
    try { hazir.set(ad, await bag.decodeAudioData(await (await fetch(yol)).arrayBuffer())); return; } catch { await new Promise((r) => { setTimeout(r, 250 * i); }); }
  }
}
/** Cümlenin sayfası adının başındaki ektir (kr-bal → kr); eksiz adlar ilk sayfanındır. */
const EKLER = new Set<string>();
const ek = (a: string): string => { const e = a.split('-')[0]; return a.includes('-') && EKLER.has(e) ? e : ''; };
export function sesEkleri(l: string[]): void { l.forEach((a) => { if (a.includes('-')) EKLER.add(a.split('-')[0]); }); }
// Önden hazırlanan kayıt henüz çözümlenmemiş olabilir. Sayfa da aynı işi
// bekler. Başarısız istek kalıcı bir "hazır" işareti bırakmaz.
const yukleniyor = new Map<string, Promise<void>>();
function hazirla(ad: string, yol: string): Promise<void> {
  if (hazir.has(ad)) return Promise.resolve();
  const is = yukleniyor.get(ad);
  if (is) return is;
  const yeni = al(ad, yol).finally(() => { yukleniyor.delete(ad); });
  yukleniyor.set(ad, yeni);
  return yeni;
}
/** Açılış cümleleri (ve ilk dokunuşun efektleri) hemen, kalanı `once2` bitince arkadan gelir: yüz ses dosyası ilk ekranın resimlerinin önüne geçmez. bellekte yalnız açık ve sıradaki sayfanın cümleleri durur. */
export async function sesleriYukle(once: string[], kalsin: string[] = [], ilkEfekt: string[] = [], once2: Promise<unknown> = Promise.resolve()): Promise<void> {
  // Sözsüz sayfalar ilk kitabın öneksiz seslerini de indirmesin.
  const e = once.length ? ek(once[0]) : null, tut = new Set([e, ...kalsin.map(ek)]), adla = new Set([...once, ...kalsin]);
  for (const a of [...hazir.keys()]) if (a.startsWith('s-') && !tut.has(ek(a.slice(2))) && !adla.has(a.slice(2))) hazir.delete(a);
  // Başka sayfanın ekiyle başlayan ödünç söz, sayfanın listesinde adıyla yazılıysa yüklenir.
  const l = Object.entries(konusmalar).map(([y, u]) => ['s-' + y, u] as const).filter(([a]) => ek(a.slice(2)) === e || once.includes(a.slice(2))), ilk = new Set(once.map((a) => 's-' + a));
  const efAl = (sec: (ad: string) => boolean) => Promise.all(Object.entries(efektler)
    .filter(([y]) => sec(adi(y))).map(([y, u]) => hazirla('e-' + adi(y), u)));
  if (ilkEfekt.length) void efAl((a) => ilkEfekt.includes(a));
  await Promise.all(l.filter(([a]) => ilk.has(a)).map(([a, u]) => hazirla(a, u)));
  void once2.then(() => {
    void Promise.all(l.filter(([a]) => !ilk.has(a)).map(([a, u]) => hazirla(a, u)));
    void efAl(() => true).then(ortamBaslat);
  });
}
function ortamBaslat(): void {
  const b = hazir.get('e-bahce');
  if (!b || ortam || ayar.efekt === false) return;
  ortam = bag.createGain(); ortam.gain.value = .9 * seviye * ortamPay; ortam.connect(bag.destination);
  const k = bag.createBufferSource(); k.buffer = b; k.loop = true; k.connect(ortam); k.start();
}
/** Cümleyi söyler; bitince (ya da yeni cümle onu kesince) çözülür. */
/** Kaç ses istendi: dokunuşa hiçbir ses karşılık vermediyse sahne kendisi tepki verir. */
export const istenen = { ses: 0 };
export function soyle(cumle: string): Promise<void> {
  istenen.ses++;
  if (ingilizce()) return speak(cumle, ayar.konusma !== false ? seviye : 0);
  sozKes(); sozBitti(); sozBitti = () => {};
  const b = hazir.get('s-' + cumle);
  // Konuşma kapalıyken de cümle kadar beklenir; sahneler birbirinin üstüne binmez.
  if (!b || ayar.konusma === false || !seviye || document.hidden) return new Promise((r) => { setTimeout(r, 1100); });
  if (bag.state !== 'running') { bekleyen = cumle; void bag.resume(); return Promise.resolve(); }
  return new Promise((bitti) => {
    const k = bag.createBufferSource(), g = bag.createGain();
    k.buffer = b; g.gain.value = seviye; k.connect(g).connect(bag.destination);
    soz = k; sozSes = g; sozBitti = bitti;
    k.onended = () => { if (soz === k) { soz = null; bitti(); } };
    k.start();
  });
}
const kuklalar = new Set<AudioBufferSourceNode>();
/** Kuklanın sözü: iki kukla aynı anda konuşabilsin diye cümle sırasının dışında çalar. hiz: sesin inceliği. */
export function kuklaSoz(cumle: string, hiz = 1): Promise<void> {
  if (ingilizce()) return speak(cumle, ayar.konusma !== false ? seviye : 0);
  const b = hazir.get('s-' + cumle); if (!b || ayar.konusma === false || !seviye || document.hidden || bag.state !== 'running') return new Promise((r) => { setTimeout(r, 1100); });
  return new Promise((bitti) => { const k = bag.createBufferSource(), g = bag.createGain(); k.buffer = b; k.playbackRate.value = hiz; g.gain.value = seviye * (kuklalar.size ? .75 : .95); k.connect(g).connect(bag.destination); kuklalar.add(k); k.onended = () => { kuklalar.delete(k); bitti(); }; k.start(); });
}
export function kuklaSus(): void { for (const k of kuklalar) k.stop(); }
/** Sayfa çevrilirken konuşma susar. */
export function sus(): void { stopSpeech(); kuklaSus(); bekleyen = null; sozKes(); sozBitti(); sozBitti = () => {}; }
/** Kuş sesleri evin içinde kısılır. */
export function ortamSes(v: number): void { ortamPay = v; ortam?.gain.setTargetAtTime(.9 * seviye * v, bag.currentTime, .3); }
export const konusuyor = (): boolean => speaking() || soz !== null || kuklalar.size > 0;
/** kis: bu çalışın yüksekliği (1 = olağan). */
export function efekt(isim: string, hiz = 1, kis = 1): void {
  istenen.ses++;
  const b = hazir.get('e-' + isim);
  if (!b || ayar.efekt === false || !seviye || bag.state !== 'running' || document.hidden) return;
  const k = bag.createBufferSource(), g = bag.createGain();
  k.buffer = b; k.playbackRate.value = hiz; g.gain.value = seviye * (soz ? .55 : .9) * kis;
  k.connect(g).connect(bag.destination); k.start();
}
const sesAc = (): void => {
  sessizModuAs();
  if (bag.state === 'running') return;
  void bag.resume().then(() => { const b = bekleyen; bekleyen = null; if (b && !soz) void soyle(b); });
};
// iPhone sesi yalnız dokunuş biterken açtırır; sessiz anahtarı açıkken de kitabın sesi duyulsun.
for (const olay of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(olay, sesAc, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) void bag.suspend(); else void bag.resume(); });
addEventListener('pagehide', () => void bag.suspend());
