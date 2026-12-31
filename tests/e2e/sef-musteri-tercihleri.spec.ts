import {expect,test,type Locator,type Page} from '@playwright/test';
import {bardakUyuyor,bosSmoothie,meyveler,renkAdi,smoothieOku,smoothiePuani,tezgahRenkleri,type Meyve} from '../../sef/src/smoothie/tarif';
import {tostKalitesi,yeniTost} from '../../sef/src/tost-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

const boy={width:667,height:375};
test.beforeEach(async({page})=>{
  await page.setViewportSize(boy);
  await page.routeWebSocket(url=>url.hostname==='localhost',s=>s.connectToServer().onMessage(m=>{
    if(typeof m!=='string'||!m.includes('full-reload'))s.send(m);
  }));
});
async function ac(page:Page,id:string){
  await page.goto('./sef/?test=1&giris=tepsiler&siparis='+id,{waitUntil:'domcontentloaded'});
  await expect(page.locator('.tepsi-yuva').first()).toBeVisible();
}
async function karistir(page:Page,secim:[Meyve,Meyve],parcali:boolean){
  for(const m of secim)await page.locator('[data-meyve='+m+']').tap();
  await page.locator('.sm-kapak').tap();
  // The keyboard path is stepped, giving the same deterministic pour on a busy renderer.
  const bas=async(el:Locator,n:number)=>{
    for(let i=0;i<n;i++)await el.evaluate(b=>(b as HTMLButtonElement).click());
  };
  await bas(page.locator('.sm-motor-tusu'),parcali?2:4);
  if(parcali)await page.getByRole('button',{name:'Bu kıvamda dökmeye geç'}).tap();
  await expect(page.locator('.sm-tezgah')).toHaveAttribute('data-evre','dok');
  await page.reload({waitUntil:'domcontentloaded'});
  await bas(page.locator('.sm-dok-tusu'),2);
  await page.getByRole('button',{name:'Bardağı servise al'}).tap();
  await expect(page.locator('.sm-servis-bardagi .sm-bardak-parcalari')).toHaveCount(parcali?1:0);
}
const masa=(page:Page,id:string)=>page.evaluate(id=>JSON.parse(localStorage.getItem('minkino-sef-v1')!).tepsiler.masalar[id],id);

// Barış, 14 Kasım (KULLANICI-KURALLARI · Minik Şef): tezgâhta seçilebilen dört renk kırmızı, sarı, mavi ve beyaz;
// sarı ile mavi yeşil, kırmızı ile beyaz pembe olur. Eski kayıtlar için veri 8 meyveyi tanımaya devam eder.
test('Tezgâhın dört renginde on karışım ve on ayrı renk; renk, kıvam ve doluluk ayrı ayrı ölçülür',()=>{
  expect([...tezgahRenkleri]).toEqual(['cilek','muz','yabanmersini','sut']);
  expect(meyveler).toEqual(expect.arrayContaining([...tezgahRenkleri]));
  let ciftSayisi=0;
  const renkler=new Set<string>();
  for(const [i,a] of tezgahRenkleri.entries())for(const b of tezgahRenkleri.slice(i)){
    ciftSayisi++;expect(renkAdi([a,b])).toBeTruthy();renkler.add(renkAdi([a,b]));expect(renkAdi([a,b])).toBe(renkAdi([b,a]));
  }
  expect(ciftSayisi).toBe(10);expect(renkler.size).toBe(10);
  expect(renkAdi(['muz','yabanmersini'])).toBe('Açık yeşil');
  expect(renkAdi(['cilek','sut'])).toBe('Pembe');
  const t={...bosSmoothie(),evre:'servis' as const,meyveler:['cilek','sut'] as Meyve[],bardak:50,karisim:55};
  const hedef={yarim:true,kivam:'taneli' as const};
  expect(smoothiePuani(t,['cilek','sut'],undefined,hedef)).toBe(3);
  for(const s of [{...t,bardak:90},{...t,karisim:100}]){
    expect(smoothiePuani(s,['cilek','sut'],undefined,hedef)).toBe(2);
  }
  // Yakın renk (krem) yarım puan alır, bambaşka renk (açık yeşil) en düşük puanı.
  expect(smoothiePuani({...t,meyveler:['muz','sut']},['cilek','sut'],undefined,hedef)).toBe(2);
  expect(smoothiePuani({...t,meyveler:['muz','yabanmersini']},['cilek','sut'],undefined,hedef)).toBe(1);
  expect(smoothieOku(t)).toMatchObject({karisim:55,bardak:50,evre:'servis'});
  expect([39,40,65,66].map(d=>bardakUyuyor(d,hedef))).toEqual([false,true,true,false]);
  const tost=yeniTost();tost.kizartma='citir';tost.katlar=[{tur:'kasar',x:30,y:50},{tur:'kasar',x:60,y:50},{tur:'domates',x:50,y:60}];
  expect(tostKalitesi(tost,'cift-kasar')).toBe(3);
  tost.katlar.push({...tost.katlar[0]});expect(tostKalitesi(tost,'cift-kasar')).toBe(2);
});
