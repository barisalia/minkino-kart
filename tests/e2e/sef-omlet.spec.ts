import {expect,test} from '@playwright/test';
import {omletKivami,omletPuani,omletiOku,type Omlet} from '../../sef/src/omlet-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Omlette farklı malzemeler ve süre ayrı ayrı puanı değiştirir',()=>{
  const t:Omlet={evre:'sun',yumurta:2,cirpma:1,sure:5000,icler:[{tur:'domates',x:30,y:45},{tur:'peynir',x:30,y:65}]};
  expect(omletiOku(t)).toEqual(t);
  expect(omletPuani(t,'kino-omleti')).toBe(3);
  expect(omletPuani({...t,icler:t.icler.slice(0,1)},'kino-omleti')).toBe(2);
  expect(omletPuani({...t,icler:t.icler.slice(0,1),sure:9000},'kino-omleti')).toBe(1);
  expect([4399,4400,8499,8500].map(omletKivami)).toEqual(['yumusak','altin','altin','koyu']);
});
