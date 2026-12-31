import { expect, test, type Page, type Locator } from '@playwright/test';
import sharp from 'sharp';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

async function merkez(el: Locator) {
  await expect(el).toBeVisible();
  const r=await el.boundingBox();
  if(!r) throw new Error('Krep etkileşim alanına erişilemedi');
  return {x:r.x+r.width/2,y:r.y+r.height/2};
}
type Nokta={x:number;y:number};
async function parmak(page:Page,a:Nokta,b:Nokta,iptal=false) {
  const c=await page.context().newCDPSession(page);
  try{
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
    for(let i=1;i<=7;i++) await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(b.x-a.x)*i/7,y:a.y+(b.y-a.y)*i/7}]});
    await c.send('Input.dispatchTouchEvent',{type:iptal?'touchCancel':'touchEnd',touchPoints:[]});
  }finally{await c.detach();}
}
test.beforeEach(async({page},info)=>{
  if(new URL(info.project.use.baseURL!).port==='5173') await page.routeWebSocket(u=>u.port==='5173',()=>{});
  await page.setViewportSize(info.project.name==='ipad'?{width:1024,height:768}:{width:740,height:360});
  await page.goto('./sef/?test');
  await page.locator('[data-tarif=krep]').tap();
  await expect(page.locator('.krep-oyunu')).toHaveAttribute('data-krep-adim','karisim');
});

test('Krep hamuru tek sürekli hareketle karışır ve tamamlanmış çırpmada kayıt kilitlenmez',async({page})=>{
  const hazirHamur=async(cirpma:number)=>{
    await page.evaluate(tur=>{
      const anahtar='minkino-sef-krep-v1';
      const kayit=JSON.parse(localStorage.getItem(anahtar)!);
      Object.assign(kayit,{adim:'karisim',icerik:['sut','un','yumurta'],cirpma:tur});
      localStorage.setItem(anahtar,JSON.stringify(kayit));
    },cirpma);
    await page.reload();
  };
  await hazirHamur(0);
  const cirpici=page.locator('[data-krep-cirp]'),m=await merkez(cirpici);
  await page.mouse.move(m.x+22,m.y);await page.mouse.down();
  for(let n=1;n<=36;n++){
    const aci=n*Math.PI/8;
    await page.mouse.move(m.x+22*Math.cos(aci),m.y+22*Math.sin(aci));
  }
  await page.mouse.up();
  await expect(page.locator('.krep-oyunu')).toHaveAttribute('data-krep-adim','dok');
  await hazirHamur(2);
  await expect(page.locator('.krep-oyunu')).toHaveAttribute('data-krep-adim','dok');
});
