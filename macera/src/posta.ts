import './posta.css';
import { mola, sil } from './ara';
import { tesekkurTreni } from './posta-tren';
import { h, karistir, sure } from '../../src/ui/dom';
import { cevir } from '../../src/dil';
import { konus, MACERA_SESI } from '../../src/audio/ses';
import { durum } from '../../src/engine/ilerleme';
import { Alkis } from './gorev';
import { kulak } from './kulak';
import { Ipucu, parmak } from './ege-surukle';
import { gicirti, hop, nota, patiler, pop, vuus, yildiz } from './salincak-ses';
import type { BolumArayuz } from './dogumgunu';
import { ad, cagri, postaPlani, type Dost } from './posta-plan';
import { adres, ahir, kalpler, oyuncular, resim, tus } from './posta-sahne';
import { pulSec, tasi, ucur } from './posta-dokun';
import { tokmak } from './posta-ses';

export function postaKarti(basla: () => void) {
  const baslik = cevir('Kino’nun Sesli Postası','Kino’s Sound Mail');
  return h('button.ps-kart', {type:'button','data-bolum':'posta','aria-label':baslik,onclick:basla},
    resim('kapak','at-kapak'),h('span',{},h('small',{},cevir('Yeni bölüm','New episode')),h('b',{},baslik)));
}

export async function posta(kok: HTMLElement, ui: BolumArayuz, omur: AbortSignal) {
  const ara = mola('posta');
  const plan = postaPlani(durum.i.yas || 4,ara.rastgele);
  const sofraSirasi = karistir(plan.mektuplar,ara.rastgele);
  const servis = karistir(plan.mektuplar,ara.rastgele);
  type Mektup = typeof plan.mektuplar[number];
  const {oyna,bekle,dur,kapat} = oyuncular(omur);
  const vur = tokmak(omur);
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kino = resim('yesil-canta-yuru-0','ps-kino');
  const sepet = h('div.ps-sepet',{},resim('sepet','ps-hasir'));
  const masa = h('div.ps-masa');
  const alan = h('div.ps-alan',{},
    h('picture',{},h('source',{media:'(orientation:portrait)',srcset:adres('dikey')}),resim('cayir','ps-fon')),
    masa,kino,sepet);
  kok.append(alan);
  let son = () => {};
  let tur = ara.adet;
  const paylasilan = servis.slice(0,Math.max(0,tur-plan.mektuplar.length));
  const toplanan = plan.mektuplar.slice(0,tur).filter(m=>!paylasilan.includes(m));
  for (const m of toplanan) sepet.append(resim(m.meyve,'ps-birikim'));
  omur.addEventListener('abort',() => son(),{once:true});
  function beklet(ms: number) {
    if (omur.aborted) return Promise.resolve();
    return new Promise<void>(coz => {
      const timer = window.setTimeout(coz,sure(ms));
      son = () => { clearTimeout(timer); coz(); };
    });
  }
  function anlat(t: string) {
    ui.yazi(t);
    return konus(t,{...MACERA_SESI.ceren,cihazSesi:false});
  }
  function gorev(id: string, hedef: HTMLElement, kur: (bitir: () => void, sinyal: AbortSignal, ip: Ipucu) => void, kaynak?: HTMLElement) {
    if (omur.aborted) return Promise.resolve();
    alan.dataset.adim = id;
    ui.ipucu(id+'-'+tur);
    const olay = new AbortController();
    const yer = () => hedef.getBoundingClientRect();
    const ip = new Ipucu(() => kaynak ? parmak(alan,() => kaynak.getBoundingClientRect(),yer) : parmak(alan,yer));
    return new Promise<void>(coz => {
      son = () => {
        olay.abort();
        ip.kapat();
        alan.dataset.adim = 'gecis';
        coz();
      };
      kur(son,olay.signal,ip);
    });
  }
  function kipirda(el: HTMLElement) {
    if (!sakin) el.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'5deg'},{rotate:'0deg'}],
      {duration:sure(340),easing:'ease-out'});
  }
  function say(el: HTMLElement, sayi: number) {
    const kalp = el.querySelectorAll('img');
    kalp.forEach((k,i) => {
      for (const a of k.getAnimations()) a.cancel();
      if (!sakin) k.animate([{scale:'1'},{scale:'1.33'},{scale:'1'}],{duration:sure(300),delay:sure(270*i)});
    });
    nota(60+2*sayi,.075);
  }
  function yanlis(ip: Ipucu, el: HTMLElement) {
    ip.yanlis();
    kipirda(el);
    hop(.22);
  }

  async function bul(m: Mektup) {
    const pul = resim(m.dost+'-0','ps-pul golge');
    const zarf = tus('ps-zarf',cevir('Sesi yeniden dinle','Hear the sound again'),resim('zarf'),pul);
    // İlk pul da bir kazanım. Kapı seçimine dönünce aynı zarfı ve adresi göster.
    const konum = tur === ara.adet ? ara.konum : undefined;
    if (konum) {
      pul.classList.remove('golge');
      const damga = kalpler(m.sayi,plan.farkliDiz);
      zarf.append(damga);
      zarf.setAttribute('aria-label',cevir('Mektuptaki kalpleri say','Count the hearts on the letter'));
      return dagit(m,zarf,damga,konum.gorev==='tikla' ? konum.sayac : undefined);
    }
    const sirali = karistir(plan.alicilar);
    const hayvanlar = sirali.map(kim => {
      const b = tus('ps-dost',ad[kim],resim(kim+'-0'));
      b.dataset.dost = kim;
      return b;
    });
    const dogru = hayvanlar[sirali.indexOf(m.dost)];
    masa.replaceChildren(zarf,h('div.ps-sira',{},...hayvanlar));
    hayvanlar.forEach((b,i) => bekle(b.querySelector('img')!,sirali[i]));
    let sesSirasi = 0;
    const ipucu = () => {
      sesSirasi++;
      kipirda(zarf);
      void anlat(cagri[m.dost]);
    };
    if (tur === 0) {
      await anlat(cevir('O gölge ne? Sesini dinleyip bulalım.','Whose shadow is it? Listen and find out.'));
      if (omur.aborted) return;
    }
    ipucu();
    await gorev('pul',dogru,(bitti,signal,ip) => {
      zarf.addEventListener('click',ipucu,{signal});
      hayvanlar.forEach((b,i) => pulSec(b,resim(sirali[i]+'-0','ps-pul-elde'),zarf,signal,ilk => {
        const kim = sirali[i];
        const img = b.querySelector('img')!;
        oyna(img,kim);
        if (kim !== m.dost) {
          yanlis(ip,b);
          const sira = ++sesSirasi;
          const goster = new Promise<void>(coz => {
            const id = window.setTimeout(coz,sure(990));
            signal.addEventListener('abort',() => { clearTimeout(id); coz(); },{once:true});
          });
          void Promise.all([anlat(ad[kim]+'! '+cagri[kim]),goster]).then(() => {
            if (!signal.aborted && sesSirasi === sira) { bekle(img,kim); ipucu(); }
          });
          return;
        }
        ara.sakla(tur,0,{gorev:'ev',sayac:0});
        pul.classList.remove('golge');
        ucur(pul,ilk ?? img.getBoundingClientRect(),ilk ? 190 : 520);
        pop();
        bitti();
      }));
    });
    if (omur.aborted) return;
    await Promise.all([anlat(ad[m.dost]+'! '+cagri[m.dost]),beklet(850)]);
    hayvanlar.forEach(b => dur(b.querySelector('img')!));
    if (omur.aborted) return;
    // Pul yerinde kalır. Sağdaki boş alana o arkadaşın kapısındaki kadar kalp basılır.
    const damga = kalpler(m.sayi,plan.farkliDiz);
    zarf.append(damga);
    zarf.setAttribute('aria-label',cevir('Mektuptaki kalpleri say','Count the hearts on the letter'));
    say(damga,m.sayi);
    await beklet(320*m.sayi);
    if (!omur.aborted) await dagit(m,zarf,damga);
  }

  async function dagit(m: Mektup, zarf: HTMLButtonElement, damga: HTMLElement, onceki?: number) {
    const evler = plan.kapilar.map(ahir);
    const ev = evler[plan.kapilar.indexOf(m.sayi)];
    const koy = h('div.ps-sira.ps-koy',{},...evler);
    if (onceki === undefined) {
      masa.replaceChildren(zarf,koy);
      void anlat(cevir('Aynı sayıları bul!','Find the same number of hearts!'));
      await gorev('ev',ev,(bitti,signal,ip) => {
        tasi(zarf,evler,signal,(secim,ilk) => {
          if (secim !== ev) {
            yanlis(ip,secim);
            say(secim.querySelector('.ps-kalpler')!,Number(secim.dataset.kapi));
            say(damga,m.sayi);
            ucur(zarf,ilk,320);
            return;
          }
          ara.sakla(tur,0,{gorev:'tikla',sayac:0});
          const teslim = h('span.ps-zarf',{'aria-hidden':'true'},...Array.from(zarf.children) as HTMLElement[]);
          zarf.remove();
          ev.append(teslim);
          ucur(teslim,ilk,530);
          vuus(.4);
          bitti();
        },() => say(damga,m.sayi));
      },zarf);
      await beklet(560);
      if (omur.aborted) return;
      const ilk = ev.getBoundingClientRect();
      koy.replaceChildren(ev);
      koy.classList.add('yakin');
      ucur(ev,ilk,540);
    } else {
      ev.append(h('span.ps-zarf',{'aria-hidden':'true'},...Array.from(zarf.children) as HTMLElement[]));
      koy.replaceChildren(ev);
      koy.classList.add('yakin');
      masa.replaceChildren(koy);
    }
    const iz = Array.from(ev.querySelectorAll<HTMLImageElement>(':scope > .ps-kalpler img'));
    let i = Math.min(onceki ?? 0,m.sayi-1);
    iz.forEach((k,j) => k.classList.toggle('golge',j>=i));
    await beklet(570);
    if (omur.aborted) return;
    void anlat(cevir('Kapıya dokun!','Knock on the door!'));
    const kapilar = ev.querySelector<HTMLElement>('.ps-kapilar')!;
    await gorev('tikla',ev,(bitti,signal) => {
      const alkis = new Alkis(kulak.ayar);
      function tik() {
        if (signal.aborted || i === m.sayi) return;
        vur(i);
        kipirda(kapilar);
        const kalp = iz[i++];
        kalp.classList.remove('golge');
        if (!sakin) kalp.animate([{scale:'1.6'},{scale:'1'}],{duration:sure(270)});
        if (i === m.sayi) {
          // Kapı açılırken çıkılsa bile hediye ikinci kez istenmesin.
          ara.sakla(tur+1);
          bitti();
        } else ara.sakla(tur,0,{gorev:'tikla',sayac:i});
      }
      ev.addEventListener('click',tik,{signal});
      alkis.onAlkis = tik;
      kulak.dinle(o => alkis.kare(o));
      signal.addEventListener('abort',() => kulak.dinle(null),{once:true});
    });
    if (omur.aborted) return;
    // Son kapıdan sonra ses girişi gerekmiyor. Pikniğe açık akış taşımayalım.
    if (tur === plan.mektuplar.length-1 && kulak.acik) kulak.kapat();
    await beklet(220);
    if (omur.aborted) return;
    ev.disabled = true;
    ev.querySelector('.ps-zarf')?.remove();
    ev.classList.add('acik');
    gicirti(.37);
    const dost = resim(m.dost+'-0','ps-konuk');
    ev.append(dost);
    await beklet(550);
    if (omur.aborted) return;
    oyna(dost,m.dost);
    await Promise.all([anlat(cagri[m.dost]),beklet(810)]);
    if (omur.aborted) return;
    const meyve = resim(m.meyve,'ps-hediye');
    ev.append(meyve);
    yildiz(tur);
    await Promise.all([anlat(ad[m.meyve]+'!'),beklet(740)]);
    if (omur.aborted) return;
    const yer = meyve.getBoundingClientRect();
    meyve.className = 'ps-birikim';
    sepet.append(meyve);
    ucur(meyve,yer,710);
    await beklet(750);
    dur(dost);
  }

  async function piknik() {
    const kalabalik = sofraSirasi;
    const yerler = kalabalik.map(m => {
      const b = tus('ps-yer',ad[m.dost],resim(m.dost+'-0','ps-davetli'),resim(m.meyve,'ps-pay golge'));
      b.dataset.dost = m.dost;
      if (paylasilan.includes(m)) {
        b.disabled=true;
        b.querySelector('.ps-pay')!.classList.remove('golge');
      }
      return b;
    });
    const sofra = h('div.ps-sofra',{},resim('ortu','ps-ortu'),h('div.ps-sira',{},...yerler));
    masa.replaceChildren(sofra);
    alan.classList.add('piknik');
    yerler.forEach((b,i) => bekle(b.querySelector('img')!,kalabalik[i].dost));
    for (const m of servis.slice(paylasilan.length)) {
      const meyve = sepet.querySelector<HTMLImageElement>('.ps-birikim[src="'+adres(m.meyve)+'"]')!;
      const ilk = meyve.getBoundingClientRect();
      const elde = tus('ps-ikram',ad[m.meyve],meyve);
      meyve.className = '';
      masa.append(elde);
      ucur(elde,ilk,450);
      const dogru = yerler[kalabalik.indexOf(m)];
      const pay = dogru.querySelector<HTMLImageElement>('.ps-pay')!;
      const hatirlat = () => {
        pay.classList.remove('sakli');
        kipirda(pay);
      };
      if (plan.hafiza) for (const b of yerler) if (!b.disabled) b.querySelector('.ps-pay')!.classList.add('sakli');
      const ses = () => { void anlat(ad[m.meyve]+'!'); hatirlat(); };
      void anlat(ad[m.meyve]+'!');
      await gorev('meyve',dogru,(bitti,signal,ip) => {
        const hatirla = window.setTimeout(hatirlat,sure(4200));
        signal.addEventListener('abort',() => clearTimeout(hatirla),{once:true});
        tasi(elde,yerler,signal,(secim,ilkYer) => {
          const kim = secim.dataset.dost as Dost;
          oyna(secim.querySelector('img')!,kim);
          if (secim !== dogru) {
            yanlis(ip,secim);
            secim.querySelector('.ps-pay')!.classList.remove('sakli');
            hatirlat();
            ucur(elde,ilkYer,300);
            return;
          }
          dogru.disabled = true;
          pay.classList.remove('golge','sakli');
          ucur(pay,ilkYer,400);
          elde.remove();
          yildiz(tur-plan.mektuplar.length);
          bitti();
        },ses);
      },elde);
      if (omur.aborted) return;
      ui.ilerleme(++tur,plan.mektuplar.length*2);
      if (tur < plan.mektuplar.length*2) ara.sakla(tur);
      else sil('posta');
      await beklet(670);
      if (omur.aborted) return;
    }
    sepet.remove();
    alan.dataset.adim = 'senlik';
    ui.ipucu('');
    oyna(kino,'kino-dans',true);
    void anlat(cevir('Harika oynadın!','Great job!'));
    for (const sira of [0,1,2,1,0,1,2,3]) {
      const i = sira % yerler.length;
      if (sira === 3) yerler.forEach((b,j) => oyna(b.querySelector('img')!,kalabalik[j].dost));
      else oyna(yerler[i].querySelector('img')!,kalabalik[i].dost);
      nota([60,64,67,72][sira],.11);
      await beklet(420);
      if (omur.aborted) return;
    }
    kapat();
    kino.src = adres('kino-selam-yesil-5');
    yerler.forEach(b => b.querySelector('img')!.src = adres(b.dataset.dost+'-5'));
  }

  ui.ilerleme(tur,plan.mektuplar.length*2);
  ui.yazi(cevir('Merhaba!','Hello!'));
  oyna(kino,'yesil-canta-yuru',true);
  if (!sakin) {
    kino.animate([{translate:'-115% 0'},{translate:'0 0'}],{duration:sure(1576)});
    patiler(8,.19);
  }
  await beklet(1576);
  if (omur.aborted) return;
  oyna(kino,'kino-selam-yesil');
  for (const m of plan.mektuplar.slice(tur)) {
    await bul(m);
    if (omur.aborted) return;
    ui.ilerleme(++tur,plan.mektuplar.length*2);
    oyna(kino,'kino-selam-yesil');
  }
  await piknik();
  if (!omur.aborted) tesekkurTreni(alan,plan,ui,anlat,omur);
}
