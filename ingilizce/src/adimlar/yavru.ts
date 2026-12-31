import { h } from '../../../src/ui/dom';
import { kelimeBul } from '../icerik';
import { cizim, dugme, ipucuKur, isaret, kareleriHazirla, kareZipla, salla, DUGME } from '../kit';
import { konusmaDuyulur, tik } from '../ses';
import { yasam, type AdimKurucu } from './ortak';
import { figur, yolcuAtla } from './vapur-hareket';
import { hedefeSurukle } from './vapur-surukle';
import './yavru.css';

const kelime = (id: string, yavas = false) => 'en/w-' + id + (yavas ? '-yavas' : '');
const ad = (id: string) => kelimeBul(id)?.en ?? id;

export const yavruKur: AdimKurucu<'yavru'> = (b, a) => {
  const y = yasam();
  const sahne = h('section.ing-aile', { 'aria-label': 'Yavru İskelesi' });
  const tekne = h('div.ing-aile-tekne', {}, cizim('oyun/vapur/vapur'));
  const kiyi = h('div.ing-aile-kiyi');
  const soz = h('strong', {lang:'en', 'aria-live':'polite'});
  const ipucuResmi = h('span.ing-aile-ipucu-resim');
  const yazi = h('div.ing-aile-soz', {}, soz, ipucuResmi);
  const bulunan = h('div.ing-aile-iz', { 'aria-label':'Buluşan aileler' });
  let no = 0, yanlis = 0, yardim = false, etkin = false, ogretiyor = true;
  let suruklemeyiBirak: (() => void) | undefined;
  let yolcu: HTMLButtonElement | undefined;
  let tanitimiTekrarla: (() => void) | undefined;
  const tur = () => a.turlar[no];
  const sira = () => a.aileler.find(x => x.buyuk === tur().hedef || x.yavru === tur().hedef)!;
  const ipucu = dugme('ing-aile-ipucu', 'Aileyi yavaş dinle', () => {
    if (!etkin) return;
    yardim = true; ipucunuGoster();
    void y.soyle(kelime(tur().yolcu,true),kelime(tur().hedef,true));
  }, h('span', { html: DUGME.yavas }));
  const oyna = dugme('ing-aile-basla od-genis', 'Aileleri bulmaya başla', () => { if (ogretiyor) void soru(); }, isaret('oynat'), 'Oyna');
  const balon = h('div.ing-aile-balon', {}, yazi, ipucu, oyna);
  sahne.append(cizim('oyun/vapur/piknik','ing-aile-fon')!, tekne, kiyi, balon, bulunan);
  b.alan.replaceChildren(sahne);
  for (const aile of a.aileler) bulunan.append(h('i',{'aria-hidden':'true','data-aile':aile.yavru}));
  const durum = (ad: string) => { sahne.dataset.asama = ad; };
  function ipucunuGoster() {
    ipucuResmi.replaceChildren(cizim('kelime/' + tur().hedef)!);
  }
  function tekrar() {
    if (ogretiyor) { tanitimiTekrarla?.(); return; }
    if (!etkin) return;
    if (!konusmaDuyulur()) { yardim = true; ipucunuGoster(); }
    void y.soyle(kelime(tur().yolcu,true));
  }
  b.tekrarla(tekrar);

  async function tanit() {
    durum('tanisma'); ipucu.hidden = true;
    kareleriHazirla(a.aileler.flatMap(aile => [kelimeBul(aile.buyuk)!, kelimeBul(aile.yavru)!]));
    for (const aile of a.aileler) {
      if (!ogretiyor || !y.acik) return;
      let elleDinleme: Promise<boolean> | undefined;
      const buyuk = dugme('ing-aile-ornek-buyuk', ad(aile.buyuk), () => dinle(aile.buyuk), figur(aile.buyuk));
      const yavru = dugme('ing-aile-ornek-yavru', ad(aile.yavru), () => dinle(aile.yavru), figur(aile.yavru));
      kiyi.replaceChildren(buyuk,yavru);
      function goster(id: string) {
        const el = id === aile.buyuk ? buyuk : yavru;
        buyuk.classList.toggle('goster', el === buyuk);
        yavru.classList.toggle('goster', el === yavru);
        soz.textContent = ad(id);
        void kareZipla(el, kelimeBul(id));
        tanitimiTekrarla = () => dinle(id);
      }
      function dinle(id: string) {
        if (!ogretiyor) return;
        goster(id);
        elleDinleme = y.soyle(kelime(id,true));
      }
      for (const id of [aile.buyuk,aile.yavru]) {
        goster(id);
        if (!(await y.soyle(kelime(id)))) return;
        for (;;) {
          const son = elleDinleme;
          if (son && !(await son)) return;
          if (!ogretiyor || !(await y.dur(360)) || !ogretiyor) return;
          if (son === elleDinleme) break;
        }
      }
    }
    void soru();
  }
  async function soru() {
    ogretiyor = false; etkin = false; yanlis = 0; yardim = !konusmaDuyulur();
    tanitimiTekrarla = undefined;
    suruklemeyiBirak?.(); yolcu?.remove();
    const t = tur();
    durum('cagri'); oyna.hidden = true; ipucu.hidden = false; ipucuResmi.replaceChildren();
    soz.textContent = ad(t.yolcu);
    if (yardim) ipucunuGoster();
    yolcu = dugme('ing-aile-yolcu', ad(t.yolcu) + ', yavaş dinle', tekrar, figur(t.yolcu));
    yolcu.dataset.yolcu = t.yolcu;
    yolcu.disabled = true;
    sahne.append(yolcu);
    kiyi.replaceChildren(...t.secimler.map(id => {
      const dug = dugme('ing-aile-durak', ad(id), () => void sec(id), figur(id));
      dug.dataset.es = id;
      dug.disabled = true;
      return dug;
    }));
    suruklemeyiBirak = hedefeSurukle(yolcu,kiyi,sahne,fark => {
      const es = document.elementFromPoint(fark.clientX,fark.clientY)?.closest<HTMLElement>('[data-es]');
      if (es && kiyi.contains(es)) void sec(es.dataset.es!,fark);
    });
    if (!(await y.soyle(kelime(t.yolcu)))) return;
    if (b.yas === '2-3' && !(await y.soyle('en/q-' + t.hedef))) return;
    hazirla();
  }
  function hazirla() {
    etkin = true; durum('secim');
    yolcu!.disabled = false;
    kiyi.querySelectorAll('button').forEach(d => d.disabled = false);
    ipucuKur(() => (etkin ? kiyi.querySelector('[data-es="' + tur().hedef + '"]') : null), 5000, () => { yardim = true; });
  }
  async function sec(id: string, fark?: {x:number;y:number}) {
    if (!etkin) return;
    etkin = false; yolcu!.disabled = true;
    const t = tur(), dug = kiyi.querySelector<HTMLButtonElement>('[data-es="' + id + '"]')!;
    kiyi.querySelectorAll('button').forEach(d => d.disabled = true);
    if (id !== t.hedef) {
      durum('yeniden'); if (yanlis++ === 0) b.hata();
      salla(dug);
      if (yanlis >= 2) { yardim = true; ipucunuGoster(); }
      if (await y.soyle(kelime(id),kelime(t.yolcu))) hazirla();
      return;
    }
    ipucuKur(undefined);
    durum('bulusma');
    if (b.yas === '2-3' && (yanlis || !yardim)) b.cevap(id,!yanlis);
    const yuva = h('span.ing-aile-es',{},figur(t.yolcu));
    yuva.style.visibility = 'hidden'; dug.append(yuva);
    const aile = sira();
    soz.textContent = ad(aile.buyuk) + ' · ' + ad(aile.yavru);
    ipucuResmi.replaceChildren(); tik.yapis();
    const [geldi] = await Promise.all([yolcuAtla(y,t.yolcu,yolcu!,yuva,fark), y.soyle(kelime(t.hedef))]);
    if (!geldi || !y.acik) return;
    void kareZipla(dug,kelimeBul(id));
    bulunan.querySelector('[data-aile="' + aile.yavru + '"]')!.replaceChildren(cizim('kelime/' + aile.yavru)!);
    if (!(await y.soyle(kelime(t.yolcu))) || !(await y.dur(450))) return;
    if (++no === a.turlar.length) { b.bitti(); return; }
    void soru();
  }
  void tanit();
  return () => { ogretiyor = false; suruklemeyiBirak?.(); y.kapat(); };
};

