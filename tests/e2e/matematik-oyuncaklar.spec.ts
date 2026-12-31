import {test,expect} from '@playwright/test';
// Tezgâhtaki oyuncaklar sürekli "nefes alır" (yalnız hareket azaltılmamışken); Playwright kımıldayan öğeye tıklamaz.
// Oyun, hareket azaltılınca nefesi durdurur (stil.css · prefers-reduced-motion): testler bu ayarla koşar.
test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ page })=>{
  const ekran = page.viewportSize();
  if (ekran && ekran.width < 600 && ekran.height > ekran.width) await page.setViewportSize({width: ekran.height, height: ekran.width});
  await page.addInitScript(()=>{if(!localStorage.getItem('minkino-kartlar-v1')) localStorage.setItem('minkino-kartlar-v1',JSON.stringify({yas:5,ayarlar:{muzik:false}}));});
  // Ceren Öğretmen'in Sayılar dersi bitmiş say: bu testler Sayı masasının sonraki oyunlarını dener (ders: matematik-ceren.spec.ts).
  await page.addInitScript(()=>{if(!localStorage.getItem('minkino-matematik-ceren-sayilar-v1')) localStorage.setItem('minkino-matematik-ceren-sayilar-v1',JSON.stringify({ biten: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], simdi: 10, tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-sekiller-v1')) localStorage.setItem('minkino-matematik-ceren-sekiller-v1', JSON.stringify({ biten: ['daire', 'kare', 'ucgen', 'dikdortgen'], simdi: 'dikdortgen', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-olcu-v1')) localStorage.setItem('minkino-matematik-ceren-olcu-v1', JSON.stringify({ biten: ['buyuk-kucuk', 'uzun-kisa', 'cok-az', 'agir-hafif'], simdi: 'agir-hafif', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-oruntu-v1')) localStorage.setItem('minkino-matematik-ceren-oruntu-v1', JSON.stringify({ biten: ['renk', 'sekil', 'ses', 'kendi'], simdi: 'kendi', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-onluk-v1')) localStorage.setItem('minkino-matematik-ceren-onluk-v1', JSON.stringify({ biten: ['onluk', 'on-uc', 'abakus', 'yirmi'], simdi: 'yirmi', tanitildi: true, bitti: true })); if (!localStorage.getItem('minkino-matematik-ceren-topla-v1')) localStorage.setItem('minkino-matematik-ceren-topla-v1', JSON.stringify({ biten: ['fazla', 'doldur', 'eksik', 'on'], simdi: 'on', tanitildi: true, bitti: true }));});
  // Uygulamada Sayı masası artık yeni Sayı dersini açar (main.ts · oyuncakAc → bolum-sayi). Kule ve boncuklar test kipinde (?test=1) oynanır.
  await page.goto('/matematik/?test=1'); await page.locator(':is(.tezgah-oyuncak.k0, .tr-istasyon[data-kose="sayi"])').click({ force: true });
});
test('Kule gerçek bırakış yerinde devrilir, sağlam katlar kalır ve on kat tamamlanır',async({page:p})=>{

  await expect(p.locator('.raf-kutusu')).toHaveCount(10);
  const hedef=p.getByLabel('Kutuyu buraya bırak');
  const koy=async(n:number)=>{
    // Sıradaki kutuya tek dokunuş onu kuleye koyar (eskiden önce kutu, sonra boş yer seçilirdi).
    await p.getByLabel(n+' numaralı kutu',{exact:true}).click();await expect(p.locator('.kule-kutu')).toHaveCount(n);
  };
  await p.getByLabel('3 numaralı kutu').click();await expect(p.locator('.kule-kutu')).toHaveCount(0);
  await koy(1);await koy(2);
  const b=p.getByLabel('3 numaralı kutu'),r=(await b.boundingBox())!,h=(await hedef.boundingBox())!;
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2); await p.mouse.down();
  await p.mouse.move(h.x+1.25*h.width,h.y+h.height/2,{steps:8});await p.mouse.up();
  await expect(p.locator('.devrildi')).toHaveCount(1);await expect(p.locator('.kule-kutu')).toHaveCount(2);
  await p.reload();await p.locator(':is(.tezgah-oyuncak.k0, .tr-istasyon[data-kose="sayi"])').click({ force: true });
  for(let n=3;n<=10;n++) await koy(n);
  // Kule bitince önce Ceren'in sözü, sonra kule şarkısı; ardından boncuklar (söz yarıda kesilmez).
  await expect(p.locator('.kule-parla')).toHaveCount(0);
  await expect(p.locator('.boncuk').first()).toBeVisible({ timeout: 15_000 });
  await p.reload(); await p.locator(':is(.tezgah-oyuncak.k0, .tr-istasyon[data-kose="sayi"])').click({ force: true });
  await expect(p.locator('.boncuk').first()).toBeVisible();
});
test('Kule kutuları köşe düğmelerine değmez, ekranda kalır; kule uzarken de',async({page:p})=>{
  // En üst sıradaki yerler (sol .12/.41, sağ .70/.38) en çok sola ve yukarı kaymış hâlde: düğmelere en yakın dağılım.
  await p.evaluate(()=>{
    const yer=[[.70,.36],[.10,.39],[.28,.46],[.11,.63],[.26,.75],[.10,.83],[.88,.48],[.69,.61],[.89,.72],[.73,.82]];
    localStorage.setItem('minkino-matematik-oyuncak-buyukkule-masa',JSON.stringify({yerler:yer.map(([x,y])=>({x,y,aci:8})),katlar:[],taban:.88}));
  });
  await p.reload();await p.locator(':is(.tezgah-oyuncak.k0, .tr-istasyon[data-kose="sayi"])').click({ force: true });
  await expect(p.locator('.raf-kutusu')).toHaveCount(10);
  for(let n=0;n<=9;n++){
    if(n){await p.getByLabel(n+' numaralı kutu',{exact:true}).click();await expect(p.locator('.kule-kutu')).toHaveCount(n);}
    const kusur=()=>p.evaluate(()=>{
      const dugmeler=[...document.querySelectorAll('#sahne > .nav')].map(e=>e.getBoundingClientRect());
      return [...document.querySelectorAll<HTMLElement>('.raf-kutusu,.kule-hedef')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
          dugmeler.some(q=>r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top);
      }).map(e=>e.getAttribute('aria-label'));
    });
    expect(await kusur()).toEqual([]);
    // Ekran yerine oturduktan sonra da (telefon kamerası kendi ölçüsünü en geç 0,7 sn'de alır).
    if(n<2){await p.waitForTimeout(1500);expect(await kusur()).toEqual([]);}
  }
});
test('Beş boncuk sürüklenirken beş ayrı tahta sesi çıkar ve geri dönüşte sıra tersine döner',async({page:p})=>{
  await p.evaluate(()=>localStorage.setItem('minkino-matematik-1-sayi',JSON.stringify({kuleTamam:true,adim:8,yer:0,secimler:[0,0,0],boncukHazir:false,surum:4})));
  // Sürüm 3 kaydı: boncuk turunun ortası (sürüm 2'de bu yer Zıpzıp'ındı; taşıma oradaki yarım hareketleri siler).
  await p.goto('/matematik/?test=1'); await p.locator(':is(.tezgah-oyuncak.k0, .tr-istasyon[data-kose="sayi"])').click({ force: true });
  await p.evaluate(()=>{
    const sesler:number[]=[];
    Object.assign(window,{boncukTestSesleri:sesler});
    const harmonikler: number[]=[];
    const asil=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(t){harmonikler.push(this.frequency.value);
      if(harmonikler.length>3) harmonikler.shift();
      const [temel,orta,ust]=harmonikler;
      if(Math.abs(orta/temel-3.98)<.001 && Math.abs(ust/temel-9.1)<.001) sesler.push(Math.round(temel));
      return asil.call(this,t);};
  });
  const oku=()=>p.evaluate(()=>(window as unknown as {boncukTestSesleri:number[]}).boncukTestSesleri.filter(n=>[262,294,330,392,440,523,587,659,784,880].includes(n)));
  const son=p.locator('.boncuk').nth(4),r=(await son.boundingBox())!,ray=(await p.locator('.boncuk-teli').first().boundingBox())!;
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(ray.x+ray.width*.25,r.y+r.height/2,{steps:12});
  await expect.poll(oku).toEqual([262,294,330,392,440]);await p.mouse.up();
  await p.evaluate(()=>{(window as unknown as {boncukTestSesleri:number[]}).boncukTestSesleri.length=0;});
  await p.locator('.boncuk').first().click();await expect.poll(oku).toEqual([440,392,330,294,262]);
  await p.evaluate(()=>{(window as unknown as {boncukTestSesleri:number[]}).boncukTestSesleri.length=0;});
  await p.locator('.boncuk').nth(9).click(); await expect.poll(oku).toEqual([523,587,659,784,880]);
});

