import { afterEach, expect, it, vi } from 'vitest';
import { konus, konusuyor } from '../../doktor/src/ses';

vi.mock('../../src/ui/dom', () => ({ TEST_MODU: false }));
vi.mock('../../doktor/src/vaka-kit/el', () => ({ doktorEli: () => ({ duraklat() {} }) }));
vi.mock('../../doktor/src/ses', () => ({
  efekt: vi.fn(), konusuyor: vi.fn(() => false),
  konus: vi.fn(async (_ad: string, basladi?: () => void) => { basladi?.(); }),
}));

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function hazirla(saat: () => number, yakinda = () => false) {
  vi.resetModules();
  const { ipucuMerdiveni } = await import('../../doktor/src/vaka-kit/ipucu');
  vi.stubGlobal('document', { hidden: false });
  vi.spyOn(performance, 'now').mockImplementation(saat);
  const kino = vi.fn();
  const hedef = {
    isConnected: true, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }),
    addEventListener() {}, classList: { toggle() {} },
  } as unknown as HTMLElement;
  const kur = () => ipucuMerdiveni({
    sahne: hedef, olcek: () => 1, kapali: () => false, mesgul: () => false,
    yakinda, hedefler: () => [hedef], varis: () => ({ x: 0, y: 0 }),
    ornek: () => true, ziplat() {}, parilti() {}, kinoGosterir: kino,
  });
  return { kur, kino };
}

it('dokunmadan beklerken iki masa sözü de sınıra ulaşır, görsel döngü sürer', async () => {
  let an = 0;
  const { kur, kino } = await hazirla(() => an);
  const m = kur();
  let sira = 0;
  vi.spyOn(Math, 'random').mockImplementation(() => sira++ % 2 ? 0.9 : 0.1);
  for (an = 0; an < 300000; an += 20) m.kare(an);
  expect(vi.mocked(konus).mock.calls.map(([ad]) => ad)).toEqual([
    'kl-ipucu-1', 'kl-ipucu-3', 'kl-ipucu-1', 'kl-ipucu-3', 'kl-ipucu-1', 'kl-ipucu-3',
  ]);
  expect(kino.mock.calls.length).toBeGreaterThan(60);
});

it('otomatik söz başına son beş dakikada üç başlangıç, görsel yardım ve elle dinleme kesilmez', async () => {
  let an = 0, yakin = false;
  const { kur, kino } = await hazirla(() => an, () => yakin);
  const secim = vi.spyOn(Math, 'random').mockReturnValue(0);
  let merdiven = kur();
  const dene = (baslangic: number) => {
    an = baslangic - 5001;
    merdiven.etkilesti();
    for (an of [baslangic - 3800, baslangic - 2600, baslangic]) merdiven.kare(an);
  };
  vi.mocked(konusuyor).mockReturnValueOnce(true);
  dene(6000);
  expect(konus).not.toHaveBeenCalled();
  dene(12000); dene(30000); dene(48000);
  merdiven = kur();
  dene(54000);
  expect(konus).toHaveBeenCalledTimes(3);
  expect(kino).toHaveBeenCalledTimes(5);
  void konus('kl-ipucu-1');
  expect(konus).toHaveBeenCalledTimes(4);
  secim.mockReturnValue(0.9);
  dene(60000);
  expect(konus).toHaveBeenLastCalledWith('kl-ipucu-3', expect.any(Function));
  yakin = true;
  dene(66000);
  expect(konus).toHaveBeenLastCalledWith('kl-ipucu-2', expect.any(Function));
  yakin = false;
  secim.mockReturnValue(0);
  dene(306999);
  expect(konus).toHaveBeenCalledTimes(6);
  // İlk kayıt tam 300000 ms yaşında silinir, diğer ikisi pencere içinde kalır.
  dene(312000);
  expect(konus).toHaveBeenCalledTimes(7);
  dene(318000);
  expect(konus).toHaveBeenCalledTimes(7);
  dene(330000);
  expect(konus).toHaveBeenCalledTimes(8);
  expect(kino).toHaveBeenCalledTimes(11);
});
