import {expect,test} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

for(const puan of [3,1]){
  test('Mino kendi lokmasını alır ve '+(puan===3?'tabağı beğenir':'fazla pişmiş tavuğu nazikçe değerlendirir'),async({page})=>{
    await page.setViewportSize({width:844,height:390});
    await page.routeWebSocket(url=>url.port==='5173',()=>{});
    await page.goto('./sef/?test=1');await page.getByRole('button',{name:'Sesi kapat'}).tap();
    await page.evaluate(s=>{
      const kayit=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
      Object.assign(kayit.tepsiler,{restoranda:true,ekran:'masa',secili:'fiyonk-tavuk',
        restoran:{sira:1,menuId:'fiyonk-tavuk',evre:'mutfak',sayildi:true},
        masalar:{'fiyonk-tavuk':{sunuldu:true,tabaklar:{tavuk:true},tavukPuani:s}}});
      localStorage.setItem('minkino-sef-v1',JSON.stringify(kayit));
    },puan);
    await page.reload();
    const konuk=page.locator('.salon-figur[data-karakter=mino]');
    const pozlar=await konuk.evaluateHandle(el=>{
      const pozlar:string[]=[];
      new MutationObserver(()=>pozlar.push(el.getAttribute('data-yuz')!)).observe(el,{attributes:true,attributeFilter:['data-yuz']});
      return pozlar;
    });
    const tabak=page.getByRole('button',{name:'Tavada Tavuk tattır'});
    await tabak.tap();
    await expect.poll(()=>pozlar.jsonValue()).toContain('ye-3');
    await expect.poll(()=>pozlar.jsonValue()).toContain(puan===3?'ye-9':'eksi');
    await expect(tabak).toHaveAttribute('data-lokma-adedi','1');
    await expect(konuk).not.toHaveAttribute('data-tadim',/./);
    await expect(konuk).toHaveAttribute('data-yuz',puan===3?'kapali':'eksi-kapali');
    // Kötü lokmada konuk hiçbir anda gülümsemez.
    if(puan===1)for(const sevinc of ['mutlu','ye-9'])expect(await pozlar.jsonValue()).not.toContain(sevinc);
  });
}
