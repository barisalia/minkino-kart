import {describe,expect,it} from 'vitest';
import {giy,giyindi,obur,pabucOku,ters,type Pabuclar} from '../../hazirlik/src/pabuclar';

describe('Kino’nun pabuçları',()=>{
  for(const ilk of ['sol','sag'] as const){
    for(const yer of ['sol','sag'] as const){
      it(ilk+' pabuç önce '+yer+' patiye bırakılır',()=>{
        const tek=giy({},ilk,yer);
        expect(tek).toEqual({[yer]:ilk});
        expect(ters(tek)).toBe(yer!==ilk);
        expect(giyindi(tek)).toBe(false);
        expect(giy(tek,obur(ilk),yer)).toBe(tek);
        expect(giy(tek,ilk,yer)).toBe(tek);
        const ikisi=giy(pabucOku(tek)!,obur(ilk),obur(yer));
        expect(giyindi(ikisi)).toBe(ilk===yer);
        if(ilk!==yer){
          expect(giyindi(giy(ikisi,ilk,ilk))).toBe(true);
          expect(giyindi(giy(ikisi,obur(ilk),obur(ilk)))).toBe(true);
          expect(giy(tek,ilk,ilk)).toEqual({[ilk]:ilk});
        }
      });
    }
  }
  it('Eski ve bozuk kaydı kurtarır',()=>{
    expect(pabucOku(undefined)).toBeUndefined();
    expect(pabucOku(null)).toBeUndefined();
    expect(pabucOku({sag:'sag',sol:'yok'})).toEqual({sag:'sag'});
    expect(pabucOku({sol:'sag',sag:'sag'})).toEqual({sol:'sag'});
  });
  it('Her ara kayıttan her iki pabucun giydirilmesine bir yol vardır',()=>{
    const sirada:Pabuclar[]=[{}];
    const ziyaret=new Set<string>();
    for(const p of sirada){
      const kod=[p.sol,p.sag].join(',');
      if(ziyaret.has(kod))continue;
      ziyaret.add(kod);
      const q=pabucOku(p)!;
      expect(q).toEqual(p);
      if(q.sol)expect(q.sag).not.toBe(q.sol);
      for(const yon of ['sol','sag'] as const){
        sirada.push(giy(q,yon,'sol'),giy(q,yon,'sag'));
      }
      const ilk=q.sol==='sag'?'sag':'sol';
      const son=giy(giy(q,ilk,ilk),obur(ilk),obur(ilk));
      expect(giyindi(son)).toBe(true);
    }
    expect(ziyaret.size).toBe(7);
  });
});
