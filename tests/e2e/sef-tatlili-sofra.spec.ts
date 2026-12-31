import {expect,test} from '@playwright/test';
import {kazanc} from './sef-el';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Tatlılı sofralar kendi tarif kilidini ve bağımsız tatlı ziyaretini korur',async({page})=>{
  test.setTimeout(105_000);
  await page.goto('./sef/?test=1');
  await page.getByRole('button',{name:'Restoranı aç'}).waitFor({timeout:60000});
  const durum=await page.evaluate(async()=>{
    const yol=performance.getEntriesByType('resource').find(r=>new URL(r.name).pathname==='/sef/src/tepsi-fisleri.ts')!.name;
    const {aktifMenu,bosTepsiler,menuAcik,menuBul,sonrakiMenu}=await import(yol);
    const t=bosTepsiler();
    const ziyaretler=[aktifMenu(t).id,sonrakiMenu(t).id];
    const k=menuBul('makarna-kurabiye'),d=menuBul('pizza-dondurma');
    const kilitler=[menuAcik(k,0),menuAcik(k,1),menuAcik(d,1),menuAcik(d,2)];
    t.tatliSeviye=2;t.restoran={sira:5,menuId:'fiyonk-tavuk',evre:'mutfak'};
    ziyaretler.push(sonrakiMenu(t).id);t.rekorlar={kurabiye:3,dondurma:3};
    ziyaretler.push(sonrakiMenu(t).id);t.rekorlar['makarna-kurabiye']=6;
    ziyaretler.push(sonrakiMenu(t).id);
    return {kilitler,ziyaretler};
  });
  expect(durum.kilitler).toEqual([false,true,false,true]);
  expect(durum.ziyaretler).toEqual(['corba-sofrasi','fiyonk-tavuk','dondurma','makarna-kurabiye','pizza-dondurma']);
});

test('Küçük ekranda sipariş balonunda istenen dondurma, tepside hazırlanan tat görünür',async({page})=>{
  await page.setViewportSize({width:568,height:320});
  await page.goto('./sef/?test=1');
  await page.evaluate(()=>{
    const id='pizza-dondurma';
    const pizza={tarifId:'pizza',no:1,ust:[{cesit:'biber',x:62,y:52}],fis:{malzemeler:['biber']},kivam:'tam',puan:3};
    localStorage.setItem('minkino-sef-v1',JSON.stringify({sessiz:true,tepsiler:{
      secili:id,ekran:'masa',tatliSeviye:2,restoranda:true,restoran:{sira:7,menuId:id,evre:'mutfak'},
      masalar:{[id]:{siraliMasada:true,sunumSirasi:1,tabaklar:{pizza,dondurma:true},dondurmaIstegi:'cilek',dondurmaTadi:'cikolata',tatliPuani:2,sunuldu:false}}
    }}));
  });
  await page.reload();
  const balon=page.getByRole('img',{name:'Şimdi Çilekli Dondurma'});
  const kulah=balon.locator('img');
  await expect(kulah).toHaveAttribute('src',/dondurma-cilek/);
  const dis=await balon.boundingBox(),ic=await kulah.boundingBox();
  expect(ic!.y).toBeGreaterThanOrEqual(dis!.y);
  expect(ic!.y+ic!.height).toBeLessThanOrEqual(dis!.y+dis!.height);
  const cikolata=page.getByRole('button',{name:'Çikolatalı Dondurma sun'});
  await expect(cikolata.locator('img[src*="dondurma-cikolata"]')).toBeVisible();
  await cikolata.tap();
  await kazanc(page,9);
});
