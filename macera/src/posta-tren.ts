import './posta-tren.css';
import { h, karistir, sure } from '../../src/ui/dom';
import { cevir } from '../../src/dil';
import { Ipucu, parmak } from './ege-surukle';
import { nota, yildiz, gicirti, hop } from './salincak-ses';
import type { BolumArayuz } from './dogumgunu';
import { ad, cagri, type postaPlani } from './posta-plan';
import { adres, ahir, kalpler, oyuncular, resim, tus } from './posta-sahne';
import { ucur } from './posta-dokun';

type Plan = ReturnType<typeof postaPlani>;
type Kart = Plan['mektuplar'][number];

function lokomotif() {
  return tus('pt-lok',cevir('Tren düdüğü','Train whistle'),resim('tren-lokomotif'),
    resim('tren-teker-0'),resim('tren-biyel-0'),resim('tren-buhar-0','pt-buhar'));
}

/** Yalnız piknik bittikten sonra açılır. Bütün kartlar bu turdaki gerçek eşleşmeleri taşır. */
export function tesekkurTreni(alan: HTMLElement, plan: Plan, ui: BolumArayuz,
  anlat: (s: string) => Promise<unknown>, omur: AbortSignal) {
  const baslat = lokomotif();
  baslat.classList.add('pt-baslat');
  baslat.setAttribute('aria-label',cevir('Teşekkür treni','Thank-you train'));
  alan.append(baslat);
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sayi = plan.mektuplar.length;
  const yerler = Array.from(alan.querySelectorAll<HTMLButtonElement>('.ps-yer'));
  const ekip = oyuncular(omur);
  let son = () => {};
  const bekle = (ms:number) => new Promise<void>(coz => {
    const id = window.setTimeout(coz,sure(ms));
    son = () => { clearTimeout(id); coz(); };
  });
  omur.addEventListener('abort',() => son(),{once:true});
  const lok = lokomotif();
  const [teker,biyel,buhar] = Array.from(lok.querySelectorAll('img')).slice(1);
  const vTeker = resim('tren-vagon-teker-0');
  const vagon = h('div.pt-vagon',{},resim('tren-vagonlar'),vTeker);
  const kasa = h('div.pt-kasa',{},vagon);
  const tren = h('div.pt-tren',{},kasa,lok);
  const ray = h('div.pt-ray',{},resim('tren-ray'),resim('tren-ray'));
  const yol = h('div.pt-yol',{'data-adet':String(sayi)},ray,tren);
  const sira: Kart[] = [];
  const zarflar = new Map<Kart,HTMLButtonElement>();
  const vagonlar = karistir(plan.mektuplar.map((_,i) => i));
  let donus = 0;
  let ev: HTMLButtonElement | undefined;
  let durak = 0;
  let hazir = false;
  let ip: Ipucu | undefined;
  let duyuru = 0;
  let ileri = false;
  function temizle() {
    ip?.kapat();
    ip = undefined;
    clearTimeout(duyuru);
  }
  omur.addEventListener('abort',temizle,{once:true});
  function adim(id:string, hedef?:HTMLElement) {
    temizle();
    alan.dataset.adim = id;
    ui.ipucu(id ? id + '-' + (sira.length+durak) : '');
    if (hedef) ip = new Ipucu(() => parmak(alan,() => hedef.getBoundingClientRect()));
  }
  function puf() {
    if (sakin) return;
    buhar.getAnimations().forEach(a=>a.cancel());
    buhar.src = adres('tren-buhar-'+donus++%3);
    buhar.animate([{opacity:0,translate:'0 12%'},{opacity:1,offset:.22},{opacity:0,translate:'-62% -64%'}],
      {duration:sure(660),easing:'ease-out'});
  }
  function duduk() {
    nota(74,.084);
    nota(81,.046);
    puf();
  }
  function yuru(ms:number, veda = false) {
    if (sakin) return;
    const zaman = sure(ms);
    const once = performance.now();
    // Dikey ray hizası CSS'teki translate ile korunur. Vedada kamera durakta kalır.
    if (!veda) ray.animate([{transform:'translateX(0)'},{transform:'translateX(-50%)'}],{duration:zaman,easing:'ease-in-out'});
    const agac = resim('agac','pt-agac');
    if (!veda) yol.prepend(agac);
    if (!veda) agac.animate([{left:'105%'},{left:'-32%'}],{duration:zaman,easing:'ease-in-out',fill:'forwards'});
    let kare = -1;
    const dondur = () => {
      if (omur.aborted || !yol.isConnected) {
        agac.remove();
        return;
      }
      const t = Math.min(1,(performance.now()-once)/Math.max(1,zaman));
      const i = Math.floor((1-Math.cos(Math.PI*t))*12);
      if (kare !== i) {
        kare = i;
        teker.src = adres('tren-teker-'+i%3);
        biyel.src = adres('tren-biyel-'+i%2);
        vTeker.src = adres('tren-vagon-teker-'+i%3);
        if (i%4 === 0) { puf(); nota(i%8 ? 42 : 45,.052); }
      }
      if (t < 1) requestAnimationFrame(dondur);
      else agac.remove();
    };
    dondur();
  }
  function hatirlat(k:Kart) {
    if (!ev || !hazir) return;
    void anlat(cagri[k.dost]);
    const kalp = ev.querySelectorAll<HTMLElement>('.ps-kalpler img');
    kalp.forEach((el,i) => {
      el.getAnimations().forEach(a=>a.cancel());
      if (!sakin) el.animate([{scale:'1'},{scale:'1.4'},{scale:'1'}],{duration:sure(370),delay:sure(330*i)});
    });
    ev.classList.add('pt-ipucu');
  }
  async function sur() {
    if (!ileri || omur.aborted) return;
    ileri = false;
    lok.classList.remove('pt-hazir');
    adim('yolda');
    duduk();
    const eski = ev;
    if (eski && !sakin) eski.animate([{translate:'0 0'},{translate:'-80cqw 0'}],
      {duration:sure(1120),easing:'ease-in',fill:'forwards'});
    yuru(2300);
    await bekle(1190);
    if (omur.aborted) return;
    eski?.remove();
    const k = sira[durak];
    ev = ahir(k.sayi);
    ev.classList.add('pt-durak');
    ev.setAttribute('aria-label',cevir('İpucunu tekrar dinle','Repeat the clue'));
    ev.append(resim(k.dost+'-0','pt-golge golge'),resim(k.meyve,'pt-animsat'));
    ev.onclick = () => hatirlat(k);
    yol.prepend(ev);
    if (!sakin) ev.animate([{translate:'80cqw 0'},{translate:'0 0'}],{duration:sure(1110),easing:'ease-out'});
    await bekle(1140);
    if (omur.aborted) return;
    hazir = true;
    const dogru = zarflar.get(k)!;
    for (const z of zarflar.values()) z.disabled = false;
    adim('istasyon',dogru);
    void anlat(cagri[k.dost]);
    if (!plan.farkliDiz) ev.classList.add('pt-ipucu');
    else duyuru = window.setTimeout(()=>ev?.classList.add('pt-ipucu'),sure(4500));
  }
  function kalkis() {
    ileri = true;
    lok.classList.add('pt-hazir');
    adim('kalkis',lok);
    void anlat(cevir('Tren! Çuf çuf!','Train! Choo choo!'));
  }
  async function ver(k:Kart) {
    if (!hazir || !ev || omur.aborted) return;
    const z = zarflar.get(k)!;
    const hedef = sira[durak];
    if (hedef !== k) {
      ip?.yanlis();
      hop(.18);
      if (!sakin) z.animate([{rotate:'0deg'},{rotate:'-8deg'},{rotate:'7deg'},{rotate:'0deg'}],{duration:sure(360)});
      hatirlat(hedef);
      return;
    }
    hazir = false;
    adim('tesekkur');
    zarflar.delete(k);
    for (const el of zarflar.values()) el.disabled = true;
    const ilk = z.getBoundingClientRect();
    const alindi = h('div.pt-alindi',{},...Array.from(z.children));
    z.remove();
    ev.append(alindi);
    ucur(alindi,ilk,680);
    yildiz(durak);
    await bekle(710);
    if (omur.aborted) return;
    alindi.remove();
    ev.querySelector('.pt-golge')?.remove();
    ev.querySelector('.pt-animsat')?.remove();
    ev.classList.add('acik');
    gicirti(.3);
    const dost = resim(k.dost+'-0','ps-konuk');
    ev.append(dost);
    await bekle(490);
    if (omur.aborted) return;
    ekip.oyna(dost,k.dost);
    ui.ilerleme(++durak,sayi);
    void anlat(ad[k.dost]+'!');
    await bekle(1250);
    if (omur.aborted) return;
    if (durak < sayi) kalkis();
    else {
      duduk();
      const cikis = sakin ? null : tren.animate([{transform:'translateX(0)'},{transform:'translateX(115cqw)'}],
        {duration:sure(1830),easing:'ease-in',fill:'forwards'});
      yuru(1830,true);
      await bekle(1870);
      if (omur.aborted) return;
      cikis?.cancel();
      ekip.kapat();
      yol.remove();
      alan.classList.remove('pt-aktif','pt-sefer');
      alan.dataset.adim='senlik';
      ui.ipucu('');
      void anlat(cevir('Harika oynadın!','Great job!'));
      baslat.hidden = false;
      for (const b of yerler) ekip.oyna(b.querySelector('img')!,b.dataset.dost as Kart['dost']);
      yildiz(3);
      sira.length=0;
      durak=0;
      ev=undefined;
      yol.replaceChildren(ray,tren);

    }
  }
  async function sec(b:HTMLButtonElement) {
    if (!hazir || b.disabled || omur.aborted) return;
    hazir = false;
    adim('yukle');
    const k = plan.mektuplar.find(m=>m.dost===b.dataset.dost)!;
    const i = vagonlar[sira.length];
    sira.push(k);
    const z = tus('pt-kart',ad[k.meyve],resim('zarf','pt-zarf'),resim(k.meyve,'pt-pul'),kalpler(k.sayi,plan.farkliDiz));
    z.dataset.dost=k.dost;
    z.style.left=(i+.5)*100/sayi+'%';
    z.disabled = true;
    z.onclick = ()=>void ver(k);
    zarflar.set(k,z);
    kasa.append(z);
    ucur(z,b.querySelector('.ps-pay')!.getBoundingClientRect(),610);
    b.disabled = true;
    ekip.oyna(b.querySelector('img')!,k.dost);
    void anlat(ad[k.meyve]+'!');
    nota(60+sira.length*3,.08);
    await bekle(670);
    if (omur.aborted) return;
    if (sira.length < sayi) {
      hazir = true;
      adim('rota',yerler.find(el=>!el.disabled));
    } else {
      alan.classList.add('pt-sefer');
      ui.ilerleme(0,sayi);
      kalkis();
    }
  }
  lok.onclick = () => {
    if (ileri) void sur();
    else if (hazir && ev) hatirlat(sira[durak]);
    else duduk();
  };
  baslat.onclick = () => {
    if (omur.aborted || baslat.hidden) return;
    baslat.hidden = true;
    alan.classList.add('pt-aktif');
    alan.append(yol);
    for (const b of yerler) {
      b.disabled = false;
      b.onclick = () => void sec(b);
    }
    hazir = true;
    adim('rota',yerler[0]);
    void anlat(cevir('Sırada hangisi var?','Which one comes next?'));
  };
}
