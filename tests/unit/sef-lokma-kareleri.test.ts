import {describe,expect,it} from 'vitest';
import {lokmaDizisi,lokmaSirasi} from '../../sef/src/lokma-kareleri';
import type {Parca} from '../../sef/src/tepsi-fisleri';
import type {RestoranKarakteri} from '../../sef/src/restoran-karakterleri';

describe('Lokmanın elden ağza geçişi',()=>{
  const yemekler:Partial<Record<RestoranKarakteri,Parca[]>>={
    mino:['pizza','simit','tost','kurabiye','sutlac','menemen','icecek'],
    lokum:['pizza','simit','tost','kumpir','corba','icecek'],
    dede:['pizza','simit','tost','sutlac','menemen','icecek'],
    kino:['tost','icecek'],anne:['simit','icecek'],baba:['pizza'],babaanne:['simit']
  };
  it('her gerçek eşleşmeye sekiz ayrı oturuş bağlar, başka nesne vermez',()=>{
    const tumu=new Set<string>();
    for(const [kim,tabaklar] of Object.entries(yemekler))for(const p of tabaklar){
      const dizi=lokmaDizisi(kim as RestoranKarakteri,p)!;
      expect(new Set(dizi).size,kim+' '+p).toBe(8);
      const tur=['kumpir','sutlac','menemen','corba'].includes(p)?'kasik':p==='icecek'?'bardak':p;
      dizi.forEach((src,i)=>{
        expect(src).toContain(kim+'-'+(i<4?tur:p==='icecek'?'in':'son')+'-'+i%4+'.webp');
        tumu.add(src);
      });
    }
    expect(tumu.size).toBe(136);
    expect(lokmaDizisi('baba','simit')).toBeUndefined();
    expect(lokmaDizisi('mino','durum')).toBeUndefined();
    expect(lokmaDizisi('zipzip','makarna')).toBeUndefined();
  });
  it('ilk ve tek temas sürüklemede 90, dokunmada 780 ms olur',()=>{
    for(const elde of [false,true])for(const puan of [1,2,3]){
      const {adimlar,tepki}=lokmaSirasi('tost',puan,elde);
      expect(adimlar.filter(([i])=>i===3)).toEqual([[3,elde?90:780]]);
      expect(tepki).toBe((elde?90:780)+340+240);
      expect(adimlar.at(-1)?.[0]).toBe(puan===1?5:7);
      expect(adimlar[0][0]).toBe(elde?2:0);
    }
  });
});
