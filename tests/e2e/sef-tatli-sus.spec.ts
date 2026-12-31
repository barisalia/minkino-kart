import {expect,test} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

// Artwork is published to the shared running Vite server while this suite plays.
// Keep the running game on the same page until the player explicitly reloads it.
test.beforeEach(async({page})=>{
  await page.routeWebSocket(url=>url.hostname==='localhost',socket=>socket.connectToServer().onMessage(message=>{
    if(typeof message==='string'&&message.includes('full-reload'))return;
    socket.send(message);
  }));
});


test('Yeni tatlı sade istenir, sonraki siparişte görsel tercih kayıtla birlikte gelir',async({page})=>{
  await page.setViewportSize({width:844,height:390});
  await page.goto('./sef/?test=1');
  await page.getByRole('button',{name:'Sesi kapat'}).click();
  for(const tanidik of [false,true]){
    await page.evaluate(tanidik=>{
      const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
      Object.assign(k.tepsiler,{
        jeton:8,tatliSeviye:1,ekran:'masa',restoranda:true,secili:'corba-sofrasi',
        restoran:{sira:2,menuId:'corba-sofrasi',sonYemek:'corba-sofrasi',evre:'mutfak',sayildi:true},
        gun:{no:2,ziyaret:1,kazanc:3,kapandi:false},
        rekorlar:tanidik?{kurabiye:3}:{},
        masalar:{'corba-sofrasi':{tabaklar:{icecek:true},sunuldu:true,odenen:3,sonKazanc:3},
          ...(tanidik?{kurabiye:{tabaklar:{kurabiye:true},sunuldu:true,tatliPuani:3,odenen:6}}:{})},
        pastane:{acik:false,taslaklar:{},vitrin:{}}
      });
      localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
    },tanidik);
    await page.reload();
    await page.getByRole('button',{name:'Sıradaki müşteriyi karşıla'}).click();
    await expect(page.getByRole('button',{name:'Siparişi al ve mutfağa geç'})).toBeVisible({timeout:15000});
    const rozet=page.locator('.restoran-siparis .sus-istek-rozeti');
    await expect(rozet).toHaveCount(tanidik?1:0);
    if(tanidik){
      const id=await rozet.getAttribute('data-sus');
      await page.reload();await expect(rozet).toHaveAttribute('data-sus',id!);
      await page.getByRole('button',{name:'Siparişi al ve mutfağa geç'}).click();
      await expect(page.locator('.tepsi-istek .sus-istek-rozeti')).toHaveAttribute('data-sus',id!);
    }
  }
});
