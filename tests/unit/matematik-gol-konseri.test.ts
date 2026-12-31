import {describe,expect,it} from 'vitest';
import { eslikVurusu, beklenen, boy, ekle, minonunSirasi, oyuncular, partiOku, yanitla, yeniParti, zaman } from '../../matematik/src/gol-ritim';

describe('Mino ile Göl Konseri',()=>{
  for(const grup of ['minik','dort','buyuk'] as const){
    it(grup+' · ezginin içinden sorar, yanlış dokunuşla kaydı unutmaz',()=>{
      for(let tur=0;tur<12;tur++){
        let p=yeniParti(tur);
        for(let i=0;i<boy(grup);i++){
          p=ekle(p,grup,oyuncular[(i+tur)%3],i*112);
          expect(partiOku(JSON.stringify(p),grup)).toEqual(p);
        }
        expect(p.asama).toBe('bul');
        const k=p.dizi[beklenen(p)].ses;
        for(const yanlis of oyuncular.filter(s=>s!==k))expect(yanitla(p,yanlis)).toBe(p);
        const konser=yanitla(p,k);
        expect(konser.asama).toBe('konser');
        expect(konser.dizi).toEqual(p.dizi);
        expect(partiOku(JSON.stringify(konser),grup)).toEqual(konser);
        expect(beklenen(konser)).toBe(-1);
      }
    });
    it(grup+' · örneklerin hepsinde yarım kalan ezgiyi kaldığı sesten sürdürür',()=>{
      for(let tur=0;tur<6;tur++){
        let p=minonunSirasi(grup,tur);
        for(const [i,v] of p.dizi.entries()){
          expect(beklenen(p)).toBe(i);
          const yeni=partiOku(JSON.stringify(p),grup);
          const deneme=yanitla(yeni,oyuncular.find(k=>k!==v.ses)!);
          expect(deneme.dogru).toBe(i);
          p=yanitla(deneme,v.ses);
        }
        expect(p.asama).toBe('konser');
      }
    });
  }
  it('uzun arayı kaydetmez ve ritmi anlaşılır aralıkta tutar',()=>{
    expect([0,280,445,639,949,92000,Infinity,NaN].map(zaman)).toEqual([280,280,420,630,840,560,560,560]);
  });
  it('eski, tutarsız veya taşmış kayıttan güvenle döner',()=>{
    const ornek=minonunSirasi('minik',1);
    for(const bozuk of [null,'{','false',JSON.stringify({...ornek,dogru:7}),JSON.stringify({...ornek,asama:'bul',eksik:-1}),
      JSON.stringify({...ornek,dizi:[{ses:'marti',ara:430}]}),JSON.stringify({...ornek,dizi:[{ses:'ordek',ara:510000}]})])
      expect(partiOku(bozuk,'minik')).toEqual(yeniParti());
  });
  it('geç veya erken gelen vuruşu tek bir fenere bağlar',()=>{
    const {dizi}=minonunSirasi('buyuk',0);
    expect(eslikVurusu(1000,1000,0,dizi,'buyuk')).toBe(0);
    expect(eslikVurusu(1100,1000,0,dizi,'buyuk')).toBe(0);
    expect(eslikVurusu(1260,1000,0,dizi,'buyuk')).toBe(-1);
    expect(eslikVurusu(1315,1000,0,dizi,'buyuk')).toBe(1);
    expect(eslikVurusu(1420,1000,0,dizi,'buyuk')).toBe(1);
  });
  it('miniklerin vuruşunu daha uzun bekler, bitişte hayalî bir fener açmaz',()=>{
    const {dizi}=minonunSirasi('minik',0);
    expect(eslikVurusu(1330,1000,1,dizi,'minik')).toBe(1);
    expect(eslikVurusu(1330,1000,1,dizi,'dort')).toBe(-1);
    expect(eslikVurusu(1770,1000,2,dizi,'minik')).toBe(-1);
    expect(eslikVurusu(0,0,-1,dizi,'buyuk')).toBe(-1);
  });
  it('hızlı ezgide bir sonraki vuruşa öncelik verir',()=>{
    const {dizi}=minonunSirasi('minik',0);
    dizi[1].ara=280;
    expect(eslikVurusu(1150,1000,0,dizi,'minik')).toBe(0);
    expect(eslikVurusu(1230,1000,0,dizi,'minik')).toBe(1);
  });
});
