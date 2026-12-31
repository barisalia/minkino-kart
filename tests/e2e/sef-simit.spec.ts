import {expect,test,type Page,type Locator} from '@playwright/test';
import {simitFisleri,simitPuani,simitOku,yeniSimit,type SimitFisi} from '../../sef/src/simit-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

const defter=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler);
async function merkez(el:Locator){const r=(await el.boundingBox())!;return {x:r.x+r.width/2,y:r.y+r.height/2};}
async function tasi(page:Page,el:Locator,hedef:Locator){
  const a=await merkez(el),b=await merkez(hedef);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:15});await page.mouse.up();
}
async function ac(page:Page,fis:SimitFisi){
  await page.setViewportSize({width:740,height:380});await page.goto('./sef/?test=1');
  await page.getByRole('button',{name:'Sesi kapat'}).click();
  await page.evaluate(id=>{
    const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
    Object.assign(k.tepsiler,{secili:id,restoranda:true,ekran:'masa',restoran:{sira:6,menuId:id,sonYemek:id,evre:'siparis'},masalar:{[id]:{tabaklar:{},sunuldu:false}}});
    localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
  },fis);await page.reload();await page.getByRole('button',{name:'Siparişi al ve mutfağa geç'}).click();
  await page.getByRole('button',{name:'Simit hazırla',exact:true}).click();
}
test.beforeEach(async({page})=>{
  await page.routeWebSocket(url=>url.hostname==='localhost',socket=>socket.connectToServer().onMessage(m=>{if(typeof m==='string'&&m.includes('full-reload'))return;socket.send(m);}));
});
test('Pişirme ve farklı sipariş seçimi ile puan değişir; bozuk kayıt aşamayı atlayamaz',()=>{
  for(const [id,hedef] of Object.entries(simitFisleri)){
    const t={...yeniSimit(),kaplama:hedef.kaplama,isi:3000};
    expect(simitPuani(t,id as SimitFisi)).toBe(3);t.isi=8000;expect(simitPuani(t,id as SimitFisi)).toBe(2);
    t.kaplama=t.kaplama==='susam'?'hashas':'susam';expect(simitPuani(t,id as SimitFisi)).toBe(1);
  }
  expect(simitOku({evre:'sun',isi:8000})?.evre).toBe('uzat');
});
