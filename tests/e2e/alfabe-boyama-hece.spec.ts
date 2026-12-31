import { expect, test, type Page } from '@playwright/test';
const dersler=Array.from('ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',(upper,i)=>({upper,id:String(i+1).padStart(2,'0')}));

// Harfi boya 2–3 yaşın dersindedir (18 Kasım 2026: ders kısaldı; alfabe/src/main.ts → dersAdimlari)
const ikiUcYas=(page:import('@playwright/test').Page)=>page.addInitScript(()=>{
  if(!sessionStorage.getItem('boy-yas')){localStorage.setItem('minkino-kartlar-v1',JSON.stringify({yas:3}));sessionStorage.setItem('boy-yas','1');}
});

test('29 harfin içi kalemle boyanır ve özel işaretler ayrı hedef olarak kalır',async({page})=>{
  await ikiUcYas(page);
  await page.addInitScript((adimlar)=>{
    localStorage.setItem('minkino-alfabe-v1-yas-2-3',JSON.stringify({adimlar}));
  },Object.fromEntries(dersler.map(d=>[d.id,6])));
  await page.goto('./alfabe/?test=1');
  for(const {id,upper} of dersler){
    await page.locator(':is(.at-harf,.hr-tas)[data-id="'+id+'"]').click();
    const yollar=page.locator('.boy-iz');
    for(let i=0;i<await yollar.count();i++){
      await yollar.nth(i).evaluate(el=>{
        const path=el as unknown as SVGPathElement, svg=document.querySelector<SVGSVGElement>('.boy-harf')!;
        const matrix=path.getScreenCTM()!,uzunluk=path.getTotalLength();
        // Sentetik pointer kimliğinin yerleşik bir capture hedefi yoktur.
        svg.setPointerCapture=()=>{};
        function firca(tip:string,uzaklik:number){
          const pt=path.getPointAtLength(uzaklik).matrixTransform(matrix);
          svg.dispatchEvent(new PointerEvent(tip,{pointerType:'mouse',pointerId:1,button:0,clientX:pt.x,clientY:pt.y}));
        }
        firca('pointerdown',0);
        for(let d=2;d<uzunluk;d+=2)firca('pointermove',d);
        firca('pointerup',uzunluk);
      });
      // 2–3 yaşın kalın fırçası işareti gövdeyle birlikte boyayabilir; işaret ipucu yalnız işaret boş kaldıysa gelir
      const isaretBos=await page.locator('.boy-tamam').count()===0&&await page.locator('.boy-harf.boy-isaret, .boy-isaret').count()>0;
      if('İÖÜĞÇŞ'.includes(upper)&&i+1<await yollar.count()&&isaretBos){
        await expect(page.locator('.boy-isaret'),upper+' işareti').toBeVisible();
        await expect(page.locator('.boy-tamam')).toHaveCount(0);
      }
    }
    await expect(page.locator('.boy-tamam'),upper).toBeVisible();
    await page.getByRole('button',{name:'Harflere dön'}).click();
  }
});

test('Boyama aynı harfin rengini ve izlerini geri getirir, İ noktasına dokununca ders sürer', async ({page}) => {
  await ikiUcYas(page);
  await page.goto('./alfabe/');
  await page.evaluate(() => {
    localStorage.setItem('minkino-alfabe-v1-yas-2-3', JSON.stringify({
      son:'12', adimlar:{'12':6,'09':6}, renkler:{'12':{buyuk:1}}
    }));
  });
  await page.reload();
  const iHarfi = page.locator(':is(.at-harf,.hr-tas)[data-id="12"]');
  const geri = page.getByRole('button', {name:'Harflere dön'});
  const govde = page.locator('.boy-harf');
  await iHarfi.click();
  await govde.press('Enter');
  const iz = await page.locator('.boy-murekkep').innerHTML();
  const renk = await page.locator('.boy-murekkep').getAttribute('stroke');
  const yuzde = await page.locator('.boy-dolum').getAttribute('aria-valuenow');
  expect(Number(yuzde)).toBeGreaterThan(0);
  await geri.click();
  await page.locator(':is(.at-harf,.hr-tas)[data-id="09"]').click();
  await expect(page.locator('.boy-dolum')).toHaveAttribute('aria-valuenow','0');
  await geri.click();
  await page.reload();
  await iHarfi.click();
  expect(await page.locator('.boy-murekkep').innerHTML()).toBe(iz);
  await expect(page.locator('.boy-murekkep')).toHaveAttribute('stroke',renk!);
  await expect(page.locator('.boy-dolum')).toHaveAttribute('aria-valuenow',yuzde!);
  for(let i=0;i<16&&!await page.locator('.boy-isaret').count();i++) await govde.press('Enter');
  await expect(page.locator('.boy-isaret')).toBeVisible();
  const nokta = await page.locator('.boy-iz').nth(1).evaluate(el=>{
    const p=el as unknown as SVGPathElement;
    const pt=p.getPointAtLength(0).matrixTransform(p.getScreenCTM()!);
    return {x:pt.x, y:pt.y};
  });
  await page.touchscreen.tap(nokta.x+16,nokta.y);
  // 2–3 yaşta boyamadan sonra bulma oyunu gelir; öğrenme sırasında (harf-sirasi.ts) İ 5. harf: Resimde Bul
  await expect(page.locator('#atolye')).toHaveAttribute('data-adim','8',{timeout:15000});
  expect(await page.evaluate(()=>localStorage.getItem('minkino-harf-boyama-v1-İ'))).toBeNull();
});

// Hece Oyunu 31 Aralık 2026'dan beri "Dede'nin Karışık Salı"dır (alfabe/src/hece-sali.ts); 5+ yaşta ilk sözcük "tavşan".
async function salAc(page:Page){
  await page.locator('.at-hece-ac').click();
  await expect(page.locator('.hs-sahne')).toHaveAttribute('data-evre','oyna',{timeout:30000});
}
/** Kasalara sırayla dokunur (ilk boş göze atlarlar), sonra salı ipinden çeker. */
async function sozcukKur(page:Page,...heceler:string[]){
  const sahne=page.locator('.hs-sahne');
  for(const [i,h] of heceler.entries()){
    const kasa=page.locator('.hs-kasa[data-hece="'+h+'"]');
    // Parlayan kasa hep kıpırdar; kıpırtının durması beklenmez.
    await kasa.click({force:true});
    await expect(kasa).toHaveAttribute('data-goz',String(i));
    await page.waitForTimeout(450);
  }
  const t=(await page.locator('.hs-tutamak').boundingBox())!,en=(await sahne.boundingBox())!.width,x=t.x+t.width/2,y=t.y+t.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+en*.26,y,{steps:10});
  await expect(sahne).not.toHaveAttribute('data-evre','oyna',{timeout:10000});
  await page.mouse.up();
  await expect(sahne).toHaveAttribute('data-sonuc','dogru');
}

test('gömülü ses oynatıcısı takıldığında hece sırası sürer, arka planda beklenen süre sayılmaz',async({page})=>{
  await page.addInitScript(()=>{
    // Bazı cihazlar oynamaya başladıklarını bildirip sesi sabit zamanda bırakıyor.
    Object.defineProperty(window,'AudioContext',{value:undefined});
    Object.defineProperty(HTMLMediaElement.prototype,'play',{value:function(this:HTMLMediaElement){
      this.dispatchEvent(new Event('playing'));
      return Promise.resolve();
    }});
  });
  await page.goto('./alfabe/');
  await salAc(page);
  // Takılan kayıt salı durdurmaz: sözcük kurulur ve sıradaki sefer gelir.
  await sozcukKur(page,'tav','şan');
  await expect(page.locator('.hs-sahne')).toHaveAttribute('data-is','sec',{timeout:30000});
  await page.locator('header .at-geri').click();
  await expect(page.locator('.hr-tas').first()).toBeVisible();
  // Ceren'in takılan kaydı 5 saniyede bırakılır (konusma-dersi.ts); arka planda geçen süre sayılmaz.
  await page.evaluate(async()=>{
    const {cerenKonus}=await import(/* @vite-ignore */ '/alfabe/src/konusma-dersi.ts' as string);
    const w=window as unknown as {sozBitti:boolean};w.sozBitti=false;
    cerenKonus('sinif-giris',()=>{w.sozBitti=true;});
  });
  const sozBitti=()=>page.evaluate(()=>(window as unknown as {sozBitti:boolean}).sozBitti);
  await page.waitForTimeout(1000);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(5500);
  expect(await sozBitti()).toBe(false);
  await page.evaluate(()=>{
    delete (document as {hidden?:boolean}).hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(sozBitti,{timeout:14000}).toBe(true);
});

test('depolama dolunca rafa dönüp açılan derste ve hece oyununda son hamle korunur',async({page})=>{
  const hatalar:string[]=[];page.on('pageerror',e=>hatalar.push(e.message));
  await page.addInitScript(()=>{
    // Her yaşta ders altı adımdır (14 Aralık 2026, main.ts → DERS_SIRASI); defterde yazma artık bir ders adımı değil.
    // Yarım kalan işi saklayan adım "Harfi boya"dır (6).
    localStorage.setItem('minkino-alfabe-v1',JSON.stringify({akisSurumu:2,adimlar:{'01':6,'17':6}}));
    Storage.prototype.setItem=()=>{throw new DOMException('Depolama dolu','QuotaExceededError');};
  });
  await page.goto('./alfabe/');
  const geri=page.locator('header .at-geri'), atolye=page.locator('#atolye');
  const harf=page.locator('.boy-harf'), izler=page.locator('.boy-murekkep path'), dolum=page.locator('.boy-dolum');
  // Geri düğmesi ekran değiştikten sonra 0,6 sn içindeki ikinci basışı saymaz (canli-dugme.ts → CIFT_BASIS); çocuk gibi yeniden bas.
  const haritayaDon=()=>expect(async()=>{
    if(!await page.locator('.hr-tas').count())await geri.click();
    await expect(page.locator('.hr-tas').first()).toBeVisible({timeout:900});
  }).toPass({timeout:10000});
  const kayitlar:string[]=[];
  // İki harf (A ve N; telefonda haritanın ilk ekranında ikisi de durur) ayrı ayrı yarım bırakılır; her biri kendi izleriyle geri gelir.
  for(const [id,vurus] of [['01',3],['17',2]] as const){
    await page.locator('.hr-tas[data-id="'+id+'"]').click();
    await expect(atolye).toHaveAttribute('data-adim','6');
    for(let i=0;i<vurus;i++)await harf.press('Enter');
    await expect(izler).toHaveCount(vurus);
    const iz=await page.locator('.boy-murekkep').innerHTML(), yuzde=await dolum.getAttribute('aria-valuenow');
    expect(Number(yuzde)).toBeGreaterThan(0);
    kayitlar.push(iz);
    await haritayaDon();await page.locator('.hr-tas[data-id="'+id+'"]').click();
    await expect(dolum).toHaveAttribute('aria-valuenow',yuzde!);
    expect(await page.locator('.boy-murekkep').innerHTML()).toBe(iz);
    await haritayaDon();
  }
  await page.locator('.hr-tas[data-id="01"]').click();
  expect(await page.locator('.boy-murekkep').innerHTML()).toBe(kayitlar[0]);
  // Boyama bitince ders ilerler; ilerleme de rafa dönünce kaybolmaz.
  for(let i=0;i<40&&!await page.locator('.boy-tamam').count();i++)await harf.press('Enter');
  await expect(atolye).toHaveAttribute('data-adim','8',{timeout:20000});
  await haritayaDon();await page.locator('.hr-tas[data-id="01"]').click();
  await expect(atolye).toHaveAttribute('data-adim','8');
  await haritayaDon();await salAc(page);
  await sozcukKur(page,'tav','şan');
  // Kurtulan arkadaş kayda geçer; oyundan çıkıp yeniden girince de durur (diske yazılamadığı için oturum belleğinde).
  await expect(page.locator('.hs-arkadas[data-id="tavsan"]')).toBeAttached({timeout:15000});
  const salKaydi=()=>page.evaluate(async()=>{
    const {dersKaydiniOku}=await import(/* @vite-ignore */ '/alfabe/src/ders-kaydi.ts' as string);
    return JSON.parse(dersKaydiniOku('minkino-hece-sal-v1')??'{}').gorulen;
  });
  await expect.poll(salKaydi,{timeout:15000}).toEqual({tavsan:1});
  await haritayaDon();await salAc(page);
  expect(await salKaydi()).toEqual({tavsan:1});
  expect(hatalar).toEqual([]);
});
