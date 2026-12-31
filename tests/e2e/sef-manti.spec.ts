import {expect,test} from '@playwright/test';
import {mantiDuzeltme,mantiPuan,type Manti} from '../../sef/src/manti-tarifi';
// Kayıp bir düğme 120 sn beklemesin: Şef'te her eylem en çok 15 sn, her sayfa açılışı en çok 30 sn bekler.
test.use({actionTimeout:15_000,navigationTimeout:30_000});

test('Mantı tadımı erken ve geç haşlamayı, iç seçimini ve sos kapsamını ayrı değerlendirir',()=>{
  const iyi:Manti={evre:'sun',ic:'peynir',kat:[4,4,4],tencerede:[0,1,2],sure:5000,tabakta:[0,1,2],sos:'yogurt',soslar:[0,1,2]};
  for(const sure of [2399,8001]){
    const erkenVeyaFazla={...iyi,sure};
    expect(mantiPuan(erkenVeyaFazla,'peynir-manti')).toBe(2);
    expect(mantiDuzeltme(erkenVeyaFazla,'peynir-manti')).toMatchObject({evre:'hasla',ic:'peynir',kat:[4,4,4],sure:0});
  }
  for(const sure of [2400,8000])expect(mantiPuan({...iyi,sure},'peynir-manti')).toBe(3);
  const eksik={...iyi,soslar:[1]};
  expect(mantiPuan(eksik,'peynir-manti')).toBe(2);
  expect(mantiPuan({...eksik,sure:9000},'peynir-manti')).toBe(1);
  expect(mantiDuzeltme({...iyi,ic:'havuc'},'peynir-manti').evre).toBe('doldur');
});
