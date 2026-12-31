import {test,expect,type Page} from '@playwright/test';
import {siparisBaslat,tabakTadimi,type MalzemeId} from '../../sef/src/tarif';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test.setTimeout(100_000);

test('Çorba ve salata müşterileri seçilen sebzenin gerçek dokusunu puanlar',()=>{
  const corba={...siparisBaslat('corba','patates'),aktarilan:['havuc','patates','domates'] as MalzemeId[]};
  expect(tabakTadimi({...corba,ezilen:['patates']},true)).toBe(3);
  for(const ezilen of [[],['havuc'],['patates','domates']] as MalzemeId[][])expect(tabakTadimi({...corba,ezilen},true)).toBe(2);
  const salata={...siparisBaslat('salata'),aktarilan:['salatalik','domates','marul'] as MalzemeId[],salatalikBoyu:6 as const};
  expect(tabakTadimi({...salata,kesimBoylari:{salatalik:6}},true)).toBe(3);
  expect(tabakTadimi({...salata,kesimBoylari:{salatalik:2}},true)).toBe(2);
  expect(tabakTadimi({...salata,aktarilan:['domates','marul']},true)).toBe(2);
  expect(tabakTadimi({...salata,salatalikBoyu:undefined},true)).toBe(3);
});

async function tezgah(page:Page,id:'salata'|'corba'){
  await page.routeWebSocket(url=>url.hostname==='localhost',s=>s.connectToServer().onMessage(m=>{if(typeof m!=='string'||!m.includes('full-reload'))s.send(m);}));
  await page.setViewportSize({width:568,height:320});
  await page.addInitScript(id=>{
    if(localStorage.getItem('minkino-sef-v1'))return;
    const corba=id==='corba', malzemeler=corba?['domates','havuc','patates']:['marul','salatalik','domates'];
    const siparis={tarifId:id,alinan:malzemeler,aktarilan:malzemeler,eskiHazir:[],kesimler:Object.fromEntries(malzemeler.map(m=>[m,m==='salatalik'?2:4])),
      ...(corba?{istenenKivam:'patates'}:{salatalikBoyu:6,kesimBoylari:{salatalik:2}}),karistirma:3,servisEdildi:false};
    const masa=corba?'corba-sofrasi':'bahce-tabagi';
    localStorage.setItem('minkino-sef-v1',JSON.stringify({secili:id,ekran:corba?'ocak':'servis',sessiz:false,siparisler:{[id]:siparis},
      porsiyonlar:{[id]:{adet:corba?0:2}},ozelIstekler:{[id]:corba?'domates':'feslegen'},tepsiler:{secili:masa,oynanan:id,ekran:'kapali',masalar:{[masa]:{tabaklar:{},adim:{}}}}}));
  },id);
  await page.goto(id==='salata'?'./sef/':'./sef/?test=1',{waitUntil:'domcontentloaded'});
  await page.locator('.fis').waitFor({timeout:45_000});
}
