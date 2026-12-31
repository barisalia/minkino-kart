import { describe, it, expect } from 'vitest';
import { ilkYol, ilerle, yolKur, yolOku } from '../../matematik/src/gol-yol';
import { oyuncular } from '../../matematik/src/gol-ritim';

describe('Pırpır ve üç fener',()=>{
  for(const grup of ['minik','dort','buyuk'] as const){
    it(grup+' her fenerin ışığı farklıdır ve son çağrıya bağlıdır',()=>{
      const rotalar=new Set<string>();
      for(let tur=0;tur<6;tur++){
        const rota=yolKur(grup,tur);
        expect(rota.map(r=>r.length)).toEqual(grup==='minik'?[1,1,1]:grup==='dort'?[1,2,2]:[1,2,3]);
        const lambalar=rota.map(r=>r.at(-1));
        expect(new Set(lambalar)).toEqual(new Set(oyuncular));
        rotalar.add(lambalar.join(','));
      }
      expect(rotalar.size).toBe(6);
    });
    it(grup+' hatalı çağrıda önceki fener ve aynı fenerin doğru adımı saklanır',()=>{
      for(let tur=0;tur<6;tur++){
        const rota=yolKur(grup,tur);
        let y=ilkYol(tur);
        for(const [f,dizi] of rota.entries())for(const [s,k] of dizi.entries()){
          expect([y.fener,y.sira]).toEqual([f,s]);
          const yanlis=oyuncular.find(a=>a!==k)!;
          expect(ilerle(y,grup,yanlis)).toBe(y);
          y=ilerle(y,grup,k);
          expect(yolOku(JSON.stringify(y),grup)).toEqual(y);
        }
        expect(y.fener).toBe(3);
        expect(ilerle(y,grup,'ordek')).toBe(y);
        for(const lamba of [0,1,2])for(const uyudu of [false,true]){
          const oda={...y,lamba,oda:true,uyudu};
          expect(yolOku(JSON.stringify(oda),grup)).toEqual(oda);
        }
      }
    });
  }
  it('geçersiz aşamalar ve bozuk kayıt güvenle başa döner',()=>{
    for(const v of [{tur:-1},{sira:1},{fener:4},{oda:true},{lamba:2},{fener:3,oda:true,uyudu:true},{fener:3,oda:true,lamba:3}]){
      expect(yolOku(JSON.stringify({...ilkYol(5),...v}),'buyuk')).toEqual(ilkYol());
    }
    expect(yolOku('{','dort')).toEqual(ilkYol());
  });
});

