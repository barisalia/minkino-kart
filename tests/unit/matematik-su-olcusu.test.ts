import {describe,expect,it} from 'vitest';
import {
  birOlcuTasi, esitPayMumkun, paySayisi, payTuru, suAnahtari,
  suCevabi, suKaydi, suSayisi, suTuru, suYolu, type SuYolu,
} from '../../matematik/src/su-olcusu-mantik';

const don=(yol:SuYolu,veri:unknown)=>suKaydi(yol,JSON.stringify(veri));

describe('Su Ölçüsü • ölçme ve ördeklerin buluşması',()=>{
  it('aynı yaş yoluna geri döner ve diğer yaşın kaydını ayırır',()=>{
    expect([2,3,4,5,6].map(suYolu)).toEqual(['minik','minik','dort','bes','bes']);
    expect(suAnahtari('bes')).toBe('minkino-su-olcusu-v1-bes');
    expect(new Set((['minik','dort','bes'] as const).map(suAnahtari)).size).toBe(3);
  });

  for(const yol of ['minik','dort','bes'] as const){
    it(yol+' • her turda ikinci musluktan önce ilk ölçüyü ve tahmini korur',()=>{
      for(let tur=0;tur<suSayisi(yol);tur++){
        const miktar=suTuru(yol,tur),[sol,sag,enSol,enSag]=miktar;
        expect(suCevabi(miktar)).toBe(sol>sag?'sol':sol<sag?'sag':'esit');
        expect(Math.max(sol/enSol,sag/enSag)).toBeLessThanOrEqual(4);
        if(yol==='minik'&&tur<4)expect(sol).not.toBe(sag);
        for(const olculen of [1,2]){
          const kayit=don(yol,{tur,olculen,tahmin:'sag',bitirilen:suSayisi(yol)});
          expect(kayit).toMatchObject({tur,olculen,tahmin:'sag',bitti:false,bitirilen:suSayisi(yol)});
          expect(kayit.pay).toBeUndefined();
        }
        if(esitPayMumkun(sol,sag)){
          const kayit=don(yol,{tur,bitti:true,pay:{tur:0,sol,deneyden:true}});
          expect(kayit.pay).toEqual({tur:0,sol,toplam:sol+sag,deneyden:true});
        }
      }
    });
    it(yol+' • izinli her hamleden sonra suyu kaybetmeden eşitliğe dönmek mümkün',()=>{
      for(let tur=0;tur<paySayisi(yol);tur++){
        const [a,b]=payTuru(yol,tur),toplam=a+b;
        expect(toplam%2).toBe(0);
        for(let sol=Math.max(0,toplam-4);sol<=Math.min(4,toplam);sol++){
          const oku=don(yol,{tur:0,bitti:true,pay:{tur,sol,toplam:99}});
          expect(oku.pay).toEqual({tur,sol,toplam});
          for(const yon of [-1,1] as const){
            const tasinan=birOlcuTasi(sol,toplam,yon);
            const izinli=sol+yon>=0&&sol+yon<=4&&toplam-sol-yon>=0&&toplam-sol-yon<=4;
            expect(tasinan).toBe(izinli?sol+yon:sol);
            let kalan=tasinan;
            for(let n=0;n<4&&kalan*2!==toplam;n++)kalan=birOlcuTasi(kalan,toplam,kalan*2>toplam?-1:1);
            expect(kalan*2).toBe(toplam);
          }
        }
      }
    });
  }

  it('suyun görünen yüksekliğine aldanmaz, miktarları karşılaştırır',()=>{
    const tur=suTuru('bes',2);
    const [sol,sag,enSol,enSag]=tur;
    expect(sol/enSol).toBeGreaterThan(sag/enSag);
    expect(suCevabi(tur)).toBe('sag');
    expect(esitPayMumkun(sol,sag)).toBe(false);
    expect(suCevabi(suTuru('bes',1))).toBe('esit');
  });

  it('eski kayıtta ters hamleyi ve daha önce bitirilmiş deneyleri korur',()=>{
    const eski={tur:0,olculen:3,bitti:true,bitirilen:5,pay:{tur:1,sol:0,toplam:4}};
    expect(don('bes',eski)).toMatchObject(eski);
    expect(don('bes',{...eski,pay:{...eski.pay,sol:-1}}).pay).toBeUndefined();
    expect(suKaydi('bes','{bozuk')).toEqual({tur:0,olculen:0,bitti:false,bitirilen:0});
  });

  it('yarım eşleşmeye, yedek suya ve seçilen geniş kaba doğru aşamadan döner',()=>{
    const olcum={tur:0,bitti:true,tahmin:'sol'};
    const fark={eslenen:1,ilkTaraf:1,buldu:false};
    expect(don('dort',{...olcum,fark}).fark).toEqual(fark);
    const yedek={eklenen:1,onaylandi:false};
    expect(don('dort',{...olcum,fark,tamamlama:yedek}).tamamlama).toBeUndefined();
    expect(don('dort',{...olcum,tamamlama:yedek}).tamamlama).toEqual(yedek);
    for(const ters of [true,false]){
      for(let aktarilan=0;aktarilan<=4;aktarilan++){
        const kap={ters,aktarilan,buldu:true};
        const veri=don('bes',{...olcum,tamamlama:{eklenen:2,onaylandi:true,kap}});
        expect(veri.tamamlama?.kap).toEqual({ters,aktarilan,buldu:aktarilan===4});
      }
    }
  });
});

