// Polly’s ABC. Harfi dinle, eksik parçayı yerleştir, sesini ayırt et ve üçlüde hatırla.
import { h, TEST_MODU } from '../../../src/ui/dom';
import { DUGME, bekle, cizim, dugme, hareket, ipucuKur, isaret, kareleriHazirla, kareZipla, kisi, kutla, noktalar, salla, simgeDugme } from '../kit';
import { konus, konusmaDuyulur, sesHazirla, sus, tik } from '../ses';
import { kucukYol, resim, sesAdresi, TASLAK } from '../varlik';
import { kelimeBul } from '../icerik';
import type { Yas } from '../plan';
import { ABC, abcBul, ikinciOrnek, ornekler, digerOrnek, abcSesleri, abcSesMetinleri, ornekKaydi, sesKaydi, sozKaydi, type AbcHarf, type AbcTuru } from './abc-veri';
import { abcOturumu } from './abc-oturum';
import { dokunDaveti } from '../../../hazirlik/src/parlat';
import './abc.css';
import { alfabeTreni, trenHazir } from './abc-tren';
import { oyuncak, rayDose } from './abc-vagon';

const yeniResimler = ['igloo', 'quilt', 'umbrella', 'van', 'yo-yo'];

/** Ana ekranda görünür mü: Paket 27'nin çizimleri ve bütün kayıtlar diskte (taslak ve testte her zaman) */
export function abcHazir(): boolean {
  if (TASLAK || TEST_MODU) return true;
  return ABC.every((x) => !!resim(`abc/harf-${x.id}`) && !!resim(x.resim) && !!resim(ikinciOrnek(x).resim) && !!sesAdresi(sozKaydi(ikinciOrnek(x))) && !!sesAdresi(sesKaydi(x)) && !!sesAdresi(sozKaydi(x))) &&
    yeniResimler.every((w) => !!resim(`abc/${w}`)) && abcSesMetinleri().every((s) => !!sesAdresi(s.id));
}

/** `kart`: vagonun üstünde küçük basılır, kalın konturlu çizim gelir */
function sozResmi(x: AbcHarf, sinif = 'ing-abc-soz-resim', kart = false): HTMLElement {
  const img = cizim(kart ? kucukYol(x.resim) : x.resim, sinif);
  return img ?? h(`span.${sinif}.ing-abc-yer`, {}, x.soz);
}

function harfiGoster(x: AbcHarf): HTMLElement {
  const i = x.sonda ? x.soz.lastIndexOf(x.id) : x.soz.indexOf(x.id);
  const ad = h('span.ing-abc-soz-yazi', {lang:'en'});
  if (i < 0) ad.textContent = x.soz;
  else ad.append(x.soz.slice(0,i), h('b.ing-abc-soz-harfi', {}, x.soz[i]), x.soz.slice(i+1));
  return ad;
}

export interface AbcGezinme { ana(): void; yas: Yas }

export function abcEkrani(kok: HTMLElement, git: AbcGezinme): () => void {
  // ?ekran=abc&tren=1: doğrudan Alphabet Train
  if (new URLSearchParams(location.search).get('tren') === '1' && trenHazir()) return alfabeTreni(kok, git);
  let acik = true;
  const oturum = abcOturumu(git.yas);
  const {bas,turlar,secimler,evreler}=oturum;
  if (konusmaDuyulur()) sesHazirla(abcSesleri(turlar));
  const soyle = async (...idler: string[]) => {
    if (!acik) return false;
    if (konusmaDuyulur()) await konus(...idler);
    return acik;
  };
  const dur = async (ms: number) => { await bekle(ms); return acik; };
  const yanitla = (...idler: string[]) => konusmaDuyulur() ? soyle(...idler) : dur(620);
  const iz = (x: string) => { if (TEST_MODU) ((window as unknown as { __abc?: string[] }).__abc ??= []).push(x); };

  const ilerleme = h('div.ing-ust-sag');
  const ust = h('header.ing-ust', {},
    simgeDugme('geri', 'Ana ekrana dön', () => { tik.dokun(); git.ana(); }, 'ing-geri'),
    h('div.ing-ust-orta', {}, h('h1.ing-baslik', {}, 'Polly’s ABC')),
    ilerleme);
  // Paket 27 fonu (abc/fon) kullanılmıyor: ekranın kendi panosu var; fonun düzeltilmişi gelince yeniden bakılır.
  const sahne = h('section.ing-abc');
  rayDose(sahne);
  const cayir = resim('sahne/ciftlik');
  if (cayir) sahne.style.backgroundImage = `url("${cayir}")`;
  const pollyResmi = cizim('abc/polly-goster', 'ing-abc-polly-resim') ?? kisi('polly');
  const polly = dugme('ing-abc-polly', 'Polly’yi yeniden dinle', () => { tik.dokun(); void tekrar?.(); }, pollyResmi);
  const pano = h('div.ing-abc-pano', {}, h('div.ing-abc-acilis', { 'aria-hidden': 'true' }, h('b', {}, 'A'), h('b', {}, 'B'), h('b', {}, 'C')));
  sahne.append(polly, pano);
  ust.classList.add('ing-abc-ust');
  kok.append(ust, sahne);
  let tekrar: (() => Promise<unknown>) | undefined;

  const sevin = () => {
    if (pollyResmi instanceof HTMLImageElement) {
      const goster = pollyResmi.src;
      const mutlu = resim('abc/polly-sevin');
      if (mutlu && !pollyResmi.dataset.sevinc) {
        pollyResmi.dataset.sevinc = '1';
        pollyResmi.src = mutlu;
        window.setTimeout(() => {
          pollyResmi.src = goster;
          delete pollyResmi.dataset.sevinc;
        }, 850);
      }
    } else void hareket('polly','sevin');
  };

  const secilen = (x: AbcHarf) => secimler.get(x.id) ?? x;
  function bagajGoster() {
    const x = oturum.bagaj;
    const tren = ust.querySelector<HTMLElement>('.ing-abc-tren-kisayol');
    if (!tren || !x) return;
    tren.dataset.soz = x.soz;
    tren.querySelector('.ing-abc-bagaj')?.remove();
    tren.prepend(sozResmi(x,'ing-abc-bagaj',true));
  }
  const treneGit = () => {
    if (!acik) return;
    birak();
    kok.replaceChildren();
    birak = alfabeTreni(kok, git, oturum.treneVer());
  };
  if (trenHazir()) {
    const trenDugmesi = dugme('ing-abc-tren-kisayol', 'Alfabe Treni', treneGit, cizim('abc/tren-lokomotif'));
    ust.append(trenDugmesi);
    bagajGoster();
  }

  let davetiKapat: (() => void) | undefined;
  let ilk = oturum.adim===0;
  async function tanit(x: AbcHarf, adaylar: string[]) {
    pano.dataset.evre = 'tanit';
    pano.dataset.bekliyor = 'false';
    const buyuk = x.id.toUpperCase();
    const cift = ornekler(x);
    let etkin = cift.find(k=>k.soz===secilen(x).soz) ?? x;
    for (const k of cift) {
      const w = kelimeBul(k.soz);
      if (w) kareleriHazirla([w]);
    }
    const ad = 'en/abc-ad-' + x.id;
    const ses = sesKaydi(x);
    const harf = dugme('ing-abc-harf-dugme', buyuk + ' harfi', () => void dinlet(adDugme, ad), h('span.ing-abc-ikili',{lang:'en'},h('b',{},buyuk),h('b',{},x.id)));
    const adDugme = dugme('ing-abc-ad od-genis', buyuk + ' harfinin adı', () => void dinlet(adDugme, ad),
      h('b',{lang:'en'},buyuk), 'Adı');
    const sesDugme = dugme('ing-abc-ses od-genis', buyuk + ' harfinin sesi', () => void dinlet(sesDugme, ses, ses),
      isaret('dinle'), 'Sesi');
    const ipucu = h('div.ing-abc-iz');
    const kaplumbaga = dugme('ing-abc-yavas','Yavaş söyle',()=>void dinlet(kaplumbaga,sozKaydi(etkin)+'-yavas'),h('span', { html: DUGME.yavas }));
    let hedef: HTMLElement, bosluk = false;
    const resimler = cift.map(k => {
      const resim = dugme('ing-abc-ornek-sec',k.soz,()=>{
        if (kilit || !acik) return;
        oturum.ayir(k);
        bagajGoster();
        kelimeyiGoster(k);
        void kareZipla(resim,kelimeBul(k.soz));
        void dinlet(resim,sozKaydi(k));
      },sozResmi(k));
      resim.dataset.soz=k.soz;
      return resim;
    });
    const ornek = h('div.ing-abc-soz-alani',{},...resimler,kaplumbaga);
    function kelimeyiGoster(k: AbcHarf) {
      etkin = k;
      const ad = harfiGoster(k);
      ipucu.replaceChildren(ad);
      hedef = ad.querySelector('b')!;
      if (bosluk) {
        hedef.textContent = oturum.hata >= 2 ? k.id : '';
        hedef.classList.add('ing-abc-bos');
      }
      for (const resim of resimler) {
        const secili = resim.dataset.soz === k.soz;
        resim.classList.toggle('ing-abc-soz',secili);
        resim.setAttribute('aria-pressed',String(secili));
      }
      const yavas=sozKaydi(k)+'-yavas';
      kaplumbaga.hidden=!konusmaDuyulur() || !sesAdresi(yavas);
      if (!kaplumbaga.hidden) sesHazirla([yavas]);
    }
    kelimeyiGoster(etkin);
    const sol = h('div.ing-abc-model',{},harf,h('div.ing-abc-dinle',{},adDugme,sesDugme));
    const sag = h('div.ing-abc-ornek',{},ornek,ipucu);
    const taslar = h('div.ing-abc-taslar.ing-abc-hat');
    pano.replaceChildren(sol,sag,taslar);
    let kilit = false;
    let sira = 0;
    async function dinlet(el: HTMLElement,...kayit: string[]) {
      if (kilit || !acik) return false;
      const no = ++sira;
      pano.querySelector('.ing-abc-cal')?.classList.remove('ing-abc-cal');
      el.classList.add('ing-abc-cal');
      const sessiz = !konusmaDuyulur();
      if (sessiz && bosluk) hedef.textContent=etkin.id;
      const ok = sessiz ? await dur(520) : await soyle(...kayit);
      if (sira === no) {
        el.classList.remove('ing-abc-cal');
        if (sessiz && bosluk && oturum.hata<2) hedef.textContent='';
      }
      return ok && no === sira;
    }
    async function goster() {
      if (!(await dinlet(adDugme,ad))) return;
      if (!(await dinlet(sesDugme,ses,ses))) return;
      const resim = resimler[cift.indexOf(etkin)];
      void kareZipla(resim,kelimeBul(etkin.soz));
      await dinlet(resim,ornekKaydi(etkin));
    }
    tekrar = goster;
    const selam = ilk && konusmaDuyulur();
    ilk = false;
    if (selam) await soyle('en/g-abc-hello');
    if (!konusmaDuyulur()) await dur(1400);
    if (!sira && acik && konusmaDuyulur()) await goster();
    if (!acik) return false;
    iz('tanit ' + x.id);
    bosluk = true;
    kelimeyiGoster(etkin);
    const yon = x.sonda ? 'Son' : 'İlk';
    taslar.append(h('span.ing-abc-istek',{},yon + ' harfi koy'));
    if (konusmaDuyulur()) sesHazirla(adaylar.map(id=>'en/abc-ad-'+id));
    pano.dataset.bekliyor = 'true';
    // 14 Aralık: bekleyen çocuğa el doğru vagonu gösterir
    ipucuKur(()=>taslar.querySelector(`[data-parca="${x.id}"]`),5000);
    return new Promise<boolean>(coz=>{
      for (const id of adaylar) {
        const tas = dugme('ing-abc-tas',id + ' parçası',async()=>{
          if (!acik || kilit) return;
          kilit = true;
          ++sira;
          if (oturum.hata<2) hedef.textContent='';
          pano.querySelector('.ing-abc-cal')?.classList.remove('ing-abc-cal');
          pano.dataset.bekliyor = 'false';
          if (id !== x.id) {
            oturum.yanlis();
            salla(tas);
            tas.classList.add('ing-abc-dene');
            adDugme.classList.add('ing-abc-cal');
            await yanitla('en/abc-ad-'+id,ad);
            tas.classList.remove('ing-abc-dene');
            adDugme.classList.remove('ing-abc-cal');
            if (!acik) { coz(false); return; }
            if (oturum.hata>=2) hedef.textContent=x.id;
            kilit=false;
            pano.dataset.bekliyor='true';
            return;
          }
          ipucuKur(undefined);
          tik.yapis(); sevin();
          bosluk = false;
          if (git.yas==='2-3') { oturum.ayir(etkin,false); bagajGoster(); }
          oturum.dogru();
          hedef.textContent=x.id;
          hedef.classList.remove('ing-abc-bos');
          tas.classList.add('ing-abc-dogru');
          const r=tas.getBoundingClientRect(), d=hedef.getBoundingClientRect();
          taslar.classList.add('ing-abc-tamam');
          taslar.querySelector('.ing-abc-istek')?.remove();
          for (const diger of taslar.querySelectorAll('button')) {
            if (diger !== tas) diger.remove();
          }
          taslar.append(h('span',{},cizim('ui/yildiz')),h('strong',{lang:'en'},buyuk+' · '+etkin.soz),h('span',{},cizim('ui/yildiz')));
          const taban=taslar.getBoundingClientRect();
          tas.style.left=(r.left-taban.left)+'px';
          tas.style.top=(r.top-taban.top)+'px';
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            tas.animate([{transform:'none'},{transform:'translate('+(d.x+d.width/2-r.x-r.width/2)+'px,'+(d.y+d.height/2-r.y-r.height/2)+'px) scale(.65)',opacity:0}],{duration:340,fill:'forwards'});
          }
          tas.style.pointerEvents='none';
          void kareZipla(resimler[cift.indexOf(etkin)],kelimeBul(etkin.soz));
          await yanitla(ses,sozKaydi(etkin));
          coz(acik);
        },h('b',{lang:'en'},id));
        tas.dataset.parca=id;
        taslar.append(oyuncak(tas));
      }
    });
  }

  /** İlk yanlışta kendi başına yeniden dener. İkinci yanlışta ya da tekrar isteyince örneği görür. */
  function sec(secenekler: { id: string; el: HTMLButtonElement; ses: string; ornek?: AbcHarf }[], dogru: string, soru: () => Promise<unknown>, buldu?: () => void): Promise<boolean> {
    return new Promise((coz) => {
      let kilit = false, soruSuruyor = false, soruNo = 0;
      let bekleyen: HTMLButtonElement | undefined;
      const hedef = secenekler.find(s=>s.id===dogru)!;
      const ipucuVer = () => {
        const tabela = pano.querySelector('.ing-abc-ses-tasi');
        if (!tabela) return;
        if (hedef.ornek && !tabela.querySelector('img')) {
          tabela.querySelector('i')?.remove();
          tabela.append(sozResmi(hedef.ornek,'ing-abc-sessiz-ornek'));
        }
        if (!hedef.ornek && !tabela.querySelector('em')) {
          tabela.append(h('em',{lang:'en'},dogru));
        }
        if (oturum.hata>=2) hedef.el.classList.add('ing-abc-ipucu');
      };
      if (oturum.hata>=2) ipucuVer();
      async function soruyuDinlet() {
        if (kilit || !acik) return;
        const no = ++soruNo;
        soruSuruyor = true;
        pano.dataset.bekliyor = 'false';
        await soru();
        if (!acik) { coz(false); return; }
        if (no !== soruNo) return;
        soruSuruyor = false;
        pano.dataset.bekliyor = 'true';
        ipucuKur(()=>hedef.el,5000);
        const secilen = bekleyen;
        bekleyen = undefined;
        secilen?.removeAttribute('aria-pressed');
        secilen?.click();
      }
      tekrar = () => {
        if ((oturum.hata || !konusmaDuyulur()) && !kilit && acik) ipucuVer();
        return soruyuDinlet();
      };
      for (const s of secenekler) {
        s.el.onclick = async () => {
          if (!acik || !pano.contains(s.el)) return;
          if (soruSuruyor) {
            bekleyen?.removeAttribute('aria-pressed');
            bekleyen = s.el;
            bekleyen.setAttribute('aria-pressed','true');
            return;
          }
          if (kilit) return;
          if (s.id !== dogru) {
            kilit = true; oturum.yanlis(); pano.dataset.bekliyor = 'false';
            salla(s.el); tik.dokun();
            s.el.classList.add('ing-abc-dene');
            s.el.classList.remove('ing-abc-ortulu');
            const yanit = s.ornek && dogru!=='x' ? [sesKaydi(s.ornek),s.ses] : [s.ses];
            if (!(await yanitla(...yanit))) { coz(false); return; }
            s.el.classList.remove('ing-abc-dene');
            if (oturum.hata>=2) ipucuVer();
            kilit = false;
            await soruyuDinlet();
            return;
          }
          kilit = true; pano.dataset.bekliyor = 'false';
          ipucuKur(undefined);
          buldu?.();
          oturum.dogru();
          tik.yapis(); kutla(s.el); sevin();
          s.el.classList.remove('ing-abc-ortulu','ing-abc-ipucu');
          s.el.classList.add('ing-abc-dogru');
          if (s.ornek) void kareZipla(s.el, kelimeBul(s.ornek.soz));
          await yanitla('en/g-yes', s.ses);
          coz(acik);
        };
      }
      void soruyuDinlet();
    });
  }

  async function bul(x: AbcHarf, t: AbcTuru) {
    pano.dataset.evre = 'bul';
    pano.dataset.bekliyor = 'false';
    const soruId = x.sonda ? 'en/g-abc-which-x' : 'en/g-abc-which';
    const hedef = digerOrnek(secilen(x));
    const hatirlat = hedef.soz===secilen(x).soz;
    const secenekler = t.bul!.map((id) => {
      const y = id === x.id ? hedef : abcBul(id)!;
      const el = dugme('ing-abc-secenek', y.soz, () => {}, sozResmi(y,undefined,true), harfiGoster(y));
      // Tek örnekte resmi sesinden bulsun. Dokunduğu vagondaki yazı açılır.
      if (hatirlat && konusmaDuyulur()) el.classList.add('ing-abc-ortulu');
      el.dataset.harf = id;
      return { id, el, ses: sozKaydi(y), ornek:y };
    });
    const tas = dugme('ing-abc-ses-tasi','Soruyu tekrar dinle',()=>void tekrar?.(),h('b',{lang:'en'}, x.id.toUpperCase()+' '+x.id), h('span',{}, hatirlat ? 'Hangisiydi?' : x.sonda ? 'Sonda bul' : 'Başta bul'));
    if (!konusmaDuyulur()) tas.append(sozResmi(hedef,'ing-abc-sessiz-ornek'));
    else tas.append(h('i',{html:DUGME.hoparlor}));
    pano.replaceChildren(tas, h('div.ing-abc-secenekler.ing-abc-hat', {}, ...secenekler.map((s) => oyuncak(s.el,s.ornek.soz))));
    const soru = () => soyle(soruId, sesKaydi(x), sesKaydi(x));
    iz('bul ' + x.id);
    return sec(secenekler, x.id, soru, () => {
      if (!secimler.has(x.id)) {
        oturum.ayir(hedef,false);
        bagajGoster();
      }
    });
  }

  async function eslestir(x: AbcHarf, t: AbcTuru) {
    pano.dataset.evre = 'eslestir';
    pano.dataset.bekliyor = 'false';
    const secenekler = t.eslestir!.map((id) => {
      const el = dugme('ing-abc-kucuk', `küçük ${id}`, () => {}, h('b', {}, id));
      el.dataset.harf = id;
      return { id, el, ses: `en/abc-ad-${id}` };
    });
    pano.replaceChildren(dugme('ing-abc-ses-tasi ing-abc-buyuk', 'Büyük '+x.id.toUpperCase()+' harfini tekrar dinle',()=>void tekrar?.(),sozResmi(secilen(x),'ing-abc-sessiz-ornek'), h('b', {}, x.id.toUpperCase()),h('i',{html:DUGME.hoparlor})), h('div.ing-abc-secenekler.ing-abc-harfler.ing-abc-hat', {}, ...secenekler.map((s) => oyuncak(s.el))));
    const soru = () => soyle('en/g-abc-small', `en/abc-ad-${x.id}`);
    iz('eslestir ' + x.id);
    return sec(secenekler, x.id, soru);
  }

  // Son soruda da her kart seçilebilsin. Önceki doğru yanıt hedefi ele vermesin.
  async function hatirla() {
    pano.dataset.evre = 'hatirla';
    iz('hatirla');
    const harfler = turlar.map(t=>secilen(abcBul(t.harf)!));
    const kartlar = harfler.map(x=>{
      const el = dugme('ing-abc-ozet-harf',x.soz,()=>{},sozResmi(x,undefined,true),h('small',{lang:'en'},x.soz));
      el.dataset.harf=x.id;
      return {id:x.id,el,ses:sozKaydi(x),ornek:x};
    });
    const istek = dugme('ing-abc-ses-tasi','Soruyu tekrar dinle',()=>void tekrar?.());
    pano.replaceChildren(istek,h('div.ing-abc-secenekler.ing-abc-hat',{},...kartlar.map(k=>oyuncak(k.el,k.ornek.soz))));
    const biten = oturum.adim - evreler.length*turlar.length;
    for (const i of oturum.sira.slice(biten)) {
      const x=harfler[i];
      pano.dataset.hedef=x.id;
      pano.dataset.bekliyor='false';
      istek.replaceChildren(h('b',{lang:'en'},x.id.toUpperCase()+' '+x.id),h('span',{},'Hangisiydi?'));
      if (git.yas==='2-3' || !konusmaDuyulur()) istek.append(sozResmi(x,'ing-abc-sessiz-ornek'));
      else istek.append(h('i',{html:DUGME.hoparlor}));
      for (const k of kartlar) k.el.classList.remove('ing-abc-dogru','ing-abc-ipucu');
      if (!(await sec(kartlar,x.id,()=>soyle('en/abc-ad-'+x.id,sesKaydi(x))))) return false;

    }
    delete pano.dataset.hedef;
    return true;
  }

  function bitir() {
    pano.dataset.evre = 'bitti';
    const harfler = turlar.map((t) => secilen(abcBul(t.harf)!));
    tekrar = async () => {
      const k=oturum.bagaj;
      if (!k) { sevin(); return soyle('en/g-great-job'); }
      const el=ozet.querySelector<HTMLElement>('[aria-pressed=true]');
      void kareZipla(el,kelimeBul(k.soz));
      return soyle('en/abc-ad-'+k.id,sesKaydi(k),sozKaydi(k));
    };
    const ozet = h('div.ing-abc-ozet.ing-abc-hat');
    for (const x of harfler) {
      const kart = dugme('ing-abc-ozet-harf', `${x.id.toUpperCase()}, ${x.soz}`, () => {
        oturum.ayir(x);
        bagajGoster();
        for (const d of ozet.querySelectorAll('button')) d.setAttribute('aria-pressed', String(d === kart));
        tik.dokun();
        void tekrar?.();
      }, sozResmi(x,undefined,true), harfiGoster(x));
      kart.setAttribute('aria-pressed', String(oturum.bagaj?.soz === x.soz));
      ozet.append(oyuncak(kart,x.soz));
    }
    const yeniden = dugme('ing-abc-devam od-genis', 'Sonraki harfler', () => { tik.sec(); kok.replaceChildren(); birak(); birak = abcEkrani(kok, git); });
    yeniden.append(...[0,1,2].map(i=>h('b',{},ABC[(bas+turlar.length+i)%ABC.length].id.toUpperCase())),isaret('oynat'));
    pano.replaceChildren(
      h('h2.ing-abc-bitti', {}, 'Harika! Üç harf öğrendin.'),
      ozet,
      h('div.ing-abc-dugmeler', {}, yeniden));
    kok.classList.add('ing-abc-bitiste');
    sevin();
    // Polly sevinir, ardından yalnız "Sonraki harfler" parlar; boş yere dokununca yeniden (parlat.ts)
    davetiKapat = dokunDaveti(sahne, () => [yeniden], { ilk: 2300, ara: 2100, dursun: () => !acik });
    ipucuKur(()=>yeniden,7000);
    void soyle('en/g-great-job');
    iz('bitti');
  }

  void (async () => {
    // Açılış kısa: ilk harf hemen ekranda, Polly "Let's learn the ABCs!" cümlesini onun üstünde söyler (Ceren'in uzun girişi yok).
    for (let i = Math.floor(oturum.adim/evreler.length); i < turlar.length; i++) {
      ilerleme.replaceChildren(noktalar(turlar.length, i));
      const t = turlar[i], x = abcBul(t.harf)!;
      for (const evre of evreler.slice(oturum.adim % evreler.length)) {
        const sonuc = evre==='tanit' ? tanit(x,oturum.parcalar[i]) : evre==='bul' ? bul(x,t) : eslestir(x,t);
        if (!(await sonuc)) return;
      }
      if (!(await dur(400))) return;
    }
    ilerleme.replaceChildren(noktalar(turlar.length, turlar.length));
    if (await hatirla()) bitir();
  })();
  let birak = () => { acik = false; davetiKapat?.(); kok.classList.remove('ing-abc-bitiste'); ipucuKur(undefined); sus(); };
  return () => birak();
}

/** Ana ekran başlığındaki giriş düğmesi ("ABC"); ana.ts bunu tek satırla koyar */
export function abcGirisi(ac: () => void): HTMLButtonElement {
  const d = dugme('ing-abc-giris od-yuvarlak-yazi', 'Polly’s ABC', () => { tik.sec(); ac(); },
    h('span.ing-abc-giris-simge', { 'aria-hidden': 'true' }, h('b', {}, 'A'), h('b', {}, 'B'), h('b', {}, 'C')));
  d.dataset.bolum = 'abc';
  return d;
}
