import {describe,it,expect} from 'vitest';
import {konserDaveti,tefPozu,zipzipSelami,selamKaresi} from '../../muzik-odasi/src/vurus';
import {yerler} from '../../muzik-odasi/src/konser';

describe('Müzik Odası konseri',()=>{
  it('el yüzün yanından çıkar ve her çalgıya ulaşır',()=>{
    for(const {x,y} of yerler.slice(1)){
      const ilk=konserDaveti(0,x,y);
      expect(Math.abs(ilk.x-1024)).toBeGreaterThan(150);
      expect(konserDaveti(1500,x,y)).toMatchObject({x,y:y-74});
      expect(konserDaveti(2200,x,y)).toEqual(ilk);
    }
  });
  it('çocuğun vuruşu otomatik hazırlık ve geri sekmeyi keser',()=>{
    for(const d of [-200,-50,175,3000]) expect(tefPozu(0,d)).toBe(4);
    expect([0,90,166,256,360].map(t=>tefPozu(t,3000))).toEqual([4,5,6,7,0]);
    expect([-215,-120,-40,0,100].map(t=>tefPozu(Infinity,t))).toEqual([1,2,3,4,5]);
  });
  it('ikinci selamda bere Lokum’un elinde kalır',()=>{
    expect([750,900,985,1100,1185,1449].map(zipzipSelami)).toEqual([0,1,2,1,3,3]);
    for(let t=650;t<1450;t+=10)expect(selamKaresi(t,true)).toBe(3);
  });
});
