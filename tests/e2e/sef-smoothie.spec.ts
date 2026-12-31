import {expect,test,type Locator,type Page} from '@playwright/test';
import {meyveler,renkAdi,renkSesi,smoothieOku,smoothiePuani,type SmoothieKaydi} from '../../sef/src/smoothie/tarif';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});
test.describe.configure({timeout:90000});
test.beforeEach(async({page})=>{
  await page.routeWebSocket(url=>url.hostname==='localhost',socket=>socket.connectToServer().onMessage(message=>{
    if(typeof message==='string'&&message.includes('full-reload'))return;
    socket.send(message);
  }));
});

test('Eski içecek kayıtları korunur ve sekiz malzemenin bütün çiftleri iki sırada da aynı rengi verir',()=>{
  const eski:SmoothieKaydi={evre:'servis',karisim:100,bardak:85,buzlu:false,meyveler:['muz','cilek'],denemeler:[['kivi','kivi']]};
  expect(smoothieOku(eski)).toEqual(eski);
  expect(smoothiePuani(eski,['cilek','muz'],false)).toBe(3);
  for(const [sira,a] of meyveler.entries())for(const b of meyveler.slice(sira)){
    expect(renkAdi([a,b])).toBeTruthy();expect(renkAdi([a,b])).toBe(renkAdi([b,a]));
    expect(renkSesi([a,b])).toBeTruthy();
  }
  const ikiTarif=smoothieOku({denemeler:[['portakal','portakal'],['muz','portakal'],['portakal','muz']]});
  expect(ikiTarif.denemeler).toEqual([['portakal','portakal'],['muz','portakal']]);
  const meyveCiftleri=meyveler.flatMap((a,i)=>meyveler.slice(i).map(b=>[a,b] as const));
  for(const ad of ['Şeftali','Koyu mor','Leylak','Pembe','Açık yeşil','Ahududu','Turuncu']){
    const tarifler=meyveCiftleri.filter(c=>renkAdi(c)===ad);
    expect(tarifler.length).toBeGreaterThan(0);
    for(const c of tarifler)expect(smoothiePuani({...eski,meyveler:[...c]},tarifler[0])).toBe(3);
  }
  for(const [a,b,renk] of [['muz','yabanmersini','Açık yeşil'],['cilek','sut','Pembe'],['cilek','yabanmersini','Koyu mor'],['cilek','muz','Turuncu']] as const){
    expect(renkAdi([a,b])).toBe(renk);
    expect(renkAdi([b,a])).toBe(renk);
  }
});

async function merkez(el:Locator){
  const r=await el.boundingBox();if(!r)throw Error('Tezgâhtaki araç görünmüyor.');
  return {x:r.x+r.width/2,y:r.y+r.height/2};
}
async function surukle(page:Page,kaynak:Locator,hedef:Locator){
  const a=await merkez(kaynak),b=await merkez(hedef);
  const dokunma=await page.context().newCDPSession(page);
  try{
    await dokunma.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
    for(const t of [.25,.5,.75,1])await dokunma.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}]});
    await dokunma.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }finally{await dokunma.detach();}
}
async function tut(page:Page,el:Locator,sure:number){
  const nokta=await merkez(el),cdp=await page.context().newCDPSession(page);
  try{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[nokta]});
    await page.waitForTimeout(sure);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }finally{await cdp.detach();}
}
