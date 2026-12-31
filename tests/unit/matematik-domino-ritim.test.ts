import { describe, expect, it } from 'vitest';
import { adimSayisi, beste, calimSirasi, eserSayisi, kayitOku, soruKur, ucDegeri, yerlestir, type Grup } from '../../matematik/src/muzikli-domino-mantik';
import { vurusSayisi, vurusSorusu } from '../../matematik/src/domino-vuruslari';

const yaslar: Grup[] = ['minik','dort','buyuk'];

describe('Mino’nun Müzikli Dominosu', () => {
  for (const grup of yaslar) {
    it(grup + ' · bütün dizilerde her boşluğa tek bir taş uyuyor', () => {
      for(let tur=0;tur<eserSayisi(grup);tur++){
        const seri=beste(grup,tur);
        for(let adim=0;adim<adimSayisi(grup,tur);adim++){
          const soru=soruKur(grup,tur,adim);
          const olasiliklar=soru.secenekler.map(t=>yerlestir(soru,t)).filter(Boolean);
          expect(olasiliklar).toEqual([[seri[soru.yer],seri[soru.yer+1]]]);
        }
      }
    });

    it(grup + ' · ezgiye katılan ritim komşu taşta iki kez sayılmaz',()=>{
      for(let tur=0;tur<eserSayisi(grup);tur++){
        const seri=beste(grup,tur);
        expect(calimSirasi(grup,tur).map(v=>v.nota)).toEqual(seri);
        for(let uc=0;uc<(seri.length-1)*2;uc++){
          const sira=calimSirasi(grup,tur,uc);
          const yer=Math.ceil(uc/2), sayi=seri[yer];
          const katki=sira.filter(v=>v.katki);
          expect(katki.map(v=>v.nota)).toEqual(Array(Math.max(1,sayi)).fill(sayi));
          expect(katki.every((v,i)=>v.yer===yer && v.vurus===i+1)).toBe(true);
          expect(sira.filter(v=>v.vurus===1).map(v=>v.nota)).toEqual(seri);
          const kayit=kayitOku(grup,JSON.stringify({tur,uc,adim:adimSayisi(grup,tur),ekli:true}));
          expect(kayit.ekli).toBe(true);
        }
      }
      expect(kayitOku(grup,JSON.stringify({tur:0,adim:0,uc:1,ekli:true})).ekli).toBeUndefined();
    });

    it(grup + ' · sağ ve sol uç tekrar açıldığında kendi ritim sorusunu getiriyor', () => {
      for(let tur=0;tur<eserSayisi(grup);tur++){
        const seri=beste(grup,tur);
        const yuzler=seri.slice(1).flatMap((n,i)=>[seri[i],n]);
        yuzler.forEach((sayi,uc)=>{
          const ritim={tur:tur%vurusSayisi(grup),buldu:true,calinan:Math.floor(sayi/2)};
          const kayit=kayitOku(grup,JSON.stringify({tur,uc,adim:adimSayisi(grup,tur),ritim}));
          expect(kayit.uc).toBe(uc);
          expect(kayit.ritim).toEqual(ritim);
          const soru=vurusSorusu(grup,ritim.tur,ucDegeri(grup,kayit.tur,kayit.uc));
          expect(soru.sayi).toBe(sayi);
          expect(soru.adaylar).toContain(sayi);
          expect(new Set(soru.adaylar).size).toBe(grup==='minik'?2:3);
        });
      }
    });
  }

  it('Sıfır bir dinlenme süresidir, yanlışlıkla ilk sesin yerine geçmez',()=>{
    expect(ucDegeri('buyuk',4,1)).toBe(0);
    expect(vurusSorusu('buyuk',0,0).sayi).toBe(0);
    expect(vurusSorusu('buyuk',0).sayi).toBe(3);
  });

  it('Eski ve geçersiz uçları yoksayar, yarım kalan ölçüden seçimi taşımaz',()=>{
    const tur=0, adim=adimSayisi('buyuk',tur);
    for(const uc of [-1,8,'2',1.5,null,undefined]){
      expect(kayitOku('buyuk',JSON.stringify({tur,adim,uc})).uc).toBeUndefined();
    }
    const acik=kayitOku('buyuk',JSON.stringify({tur,adim:1,uc:0,ritim:{tur:0,buldu:true}}));
    expect(acik.uc).toBeUndefined();
    expect(acik.ritim).toBeUndefined();
  });
});

