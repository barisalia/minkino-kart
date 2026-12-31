import { describe, expect, it } from 'vitest';
import { Nefes } from '../../muzik-odasi/src/nefes';
import { yerler } from '../../muzik-odasi/src/konser';
import poz from '../../muzik-odasi/src/flut-sureler.json';
import { kareler } from '../../muzik-odasi/src/cizimler.json';
import { zaman } from '../../muzik-odasi/src/sureler.json';

const ileri=(h:Nefes,an:number,ms:number)=>{for(let t=an;t<=an+ms;t+=16)h.ilerlet(t,()=>{});return an+ms;};
describe('Duru’nun flütü',()=>{
  it('konser ve sınıfta Duru aynı çalgıyla ve eksiksiz şeritlerle yer alır',()=>{
    expect(yerler.filter(y=>y.ad==='flut').map(y=>y.kim)).toEqual(['Duru']);
    expect([poz.normal.ad,poz.sis.ad]).toEqual(['duru-flut','duru-puf']);
    for(const p of [poz.normal,poz.sis]){
      expect(p.temas).toHaveLength(6);
      expect(p.ms).toHaveLength(6);
      expect(p.temas.every(([,y])=>y===493)).toBe(true);
    }
    for(const ad of ['duru-alkis','duru-kikir','duru-dinle','duru-salla'] as const){
      expect(zaman[ad].map(([i])=>i)).toEqual([0,1,2,3,4,5,6,7]);
      for(const [i,ms] of zaman[ad]){
        expect(ms).toBeLessThanOrEqual(100);
        expect(kareler[`${ad}-${i}` as keyof typeof kareler]?.[0]).toBe(ad);
      }
    }
  });
  it.each(['2-3','4','5+'] as const)('%s: parlayan deliğe dokunan çocuk oyunu bitirir',yas=>{
    const h=new Nefes(yas,0);let t=0;
    for(let i=0;i<200&&h.bolge!=='bitti';i++){
      if(h.bolge==='cocuk'){h.bas(t,h.olcu[h.hedef]);t=ileri(h,t,60);h.birak(t);}
      t=ileri(h,t,320);
    }
    expect(h.bolge).toBe('bitti');
  });
  it('kısa dokunuş ile uzun basış aynı sayılır',()=>{
    for(const ms of [40,3000]){
      const h=new Nefes('4',0);
      h.bas(100,0);h.birak(100+ms);
      expect(h.hedef).toBe(1);
    }
  });
  it('yanlış delik oyunu durdurmaz ve parlayan yer değişmez',()=>{
    const h=new Nefes('4',0);
    expect(h.bas(100,2)).toBe('baska');h.birak(200);
    expect(h.hedef).toBe(0);
    expect(h.parlayan(300)).toBe(0);
    expect(h.bas(400,0)).toBe('dogru');
  });
});
