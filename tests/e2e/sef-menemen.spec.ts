import {expect,test,type Locator,type Page} from '@playwright/test';
import {menemenOku,menemenPuani,yeniMenemen} from '../../sef/src/menemen-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

async function parmak(page:Page,hedef:Locator,noktalar:number[][]){
  const r=(await hedef.boundingBox())!;
  const c=await page.context().newCDPSession(page);
  try{
    for(const [i,[x,y]] of noktalar.entries())await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:r.x+r.width*x,y:r.y+r.height*y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }finally{await c.detach();}
}
test('Menemen kaydı eksik adımları atlayamaz ve iki bağımsız müşteri tercihi puanlanır',()=>{
  const t=yeniMenemen();
  expect(menemenOku({...t,evre:'sun',sure:7500,yumurta:2})?.evre).toBe('dogra');
  const tabak=menemenOku({...t,evre:'sun',sebzeler:['domates','biber'],sote:1,yumurta:2,sure:6300})!;
  expect(menemenPuani(tabak,'biberli-menemen')).toBe(3);expect(menemenPuani(tabak,'sade-menemen')).toBe(1);
  expect(menemenPuani({...tabak,sure:2200,sebzeler:['domates']},'sade-menemen')).toBe(3);
});
