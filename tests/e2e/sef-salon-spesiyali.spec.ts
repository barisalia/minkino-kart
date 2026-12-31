import {test,expect} from '@playwright/test';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Fotoğraf albümden çıktığında spesiyal kalır; 1 yıldız, kapalı tatlı ve art arda aynı müşteri uygun değildir',async({page})=>{
  await page.routeWebSocket(url=>url.port==='5173',()=>{});await page.goto('./sef/');
  const sonuc=await page.evaluate(async()=>{
    const mod=(p:string)=>import(/* @vite-ignore */p);
    const {bosTepsiler,bosMasa,menuBul,spesiyalMenusu,panoyaUygun,tepsileriOku}=await mod('/sef/src/tepsi-fisleri.ts');
    const t=bosTepsiler();t.tatliSeviye=5;t.gun.no=3;t.gun.ziyaret=2;t.restoran={sira:5,menuId:'peynirli-tost',evre:'mutfak'};
    const masa={...bosMasa(),sunuldu:true,tabaklar:{dondurma:true},tatliPuani:1,dondurmaIstegi:'vanilya'};
    const ani={menuId:'dondurma',gun:2,sira:2,masa};
    const zayif=panoyaUygun(ani);masa.tatliPuani=2;t.spesiyal=ani;t.rekorlar.dondurma=2;
    const normal=menuBul('dondurma');const siparis=()=>spesiyalMenusu(t,normal)?.id??null;
    const acik=siparis();t.spesiyalGunu=3;const ikinci=siparis();delete t.spesiyalGunu;t.tatliSeviye=0;const kilit=siparis();
    t.tatliSeviye=5;t.restoran.menuId='corba-sofrasi';const arkaArkaya=siparis();
    const kayit=tepsileriOku(t,(s:unknown)=>s);return {zayif,acik,ikinci,kilit,arkaArkaya,kalan:kayit.spesiyal.menuId};
  });
  expect(sonuc).toMatchObject({zayif:false,acik:'dondurma',ikinci:null,kilit:null,arkaArkaya:null,kalan:'dondurma'});
});
