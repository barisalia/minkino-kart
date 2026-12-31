import {test,expect,type Page} from '@playwright/test';
import {tostKalitesi,tostFisleri,tostPisme,yeniTost,type TostFisi} from '../../sef/src/tost-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

async function rezervasyon(page:Page,fis:TostFisi){
  await page.goto('./sef/?test=1');
  await page.getByRole('button',{name:'Sesi kapat'}).click();
  await page.evaluate(id=>{
    const k=JSON.parse(localStorage.getItem('minkino-sef-v1')!);
    Object.assign(k.tepsiler,{
      secili:id,restoranda:true,ekran:'masa',
      restoran:{sira:4,menuId:id,sonYemek:id,evre:'siparis'},
      masalar:{[id]:{tabaklar:{},sunuldu:false}},
    });
    localStorage.setItem('minkino-sef-v1',JSON.stringify(k));
  },fis);
  await page.reload();
  await page.getByRole('button',{name:'Siparişi al ve mutfağa geç'}).click();
  await page.getByRole('button',{name:'Sıcak Tost hazırla',exact:true}).click();
  await page.getByRole('button',{name:'Tost ekmeğini aç'}).click();
}
const durum=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler);
async function tezgahResmi(page:Page,ad:string){
  if(process.env.TOST_ONIZLEME)await page.screenshot({path:process.env.TOST_ONIZLEME+'/'+ad+'.png',animations:'allow'});
}
test.beforeEach(async({page})=>{
  await page.setViewportSize({width:780,height:390});
  await page.routeWebSocket(url=>url.hostname==='localhost',socket=>socket.connectToServer().onMessage(m=>{
    if(typeof m==='string'&&m.includes('full-reload'))return;
    socket.send(m);
  }));
});
test('Üç müşterinin malzeme ve kızarma tercihleri gerçekte puanı değiştirir',()=>{
  for(const [fis,istek] of Object.entries(tostFisleri)){
    const t=yeniTost();t.katlar=istek.icindekiler.map(tur=>({tur,x:50,y:50}));t.kizartma=istek.kizartma;
    expect(tostKalitesi(t,fis as TostFisi)).toBe(3);
    t.katlar.pop();expect(tostKalitesi(t,fis as TostFisi)).toBe(2);
    t.kizartma=tostPisme(8600);expect(tostKalitesi(t,fis as TostFisi)).toBe(1);
  }
});
