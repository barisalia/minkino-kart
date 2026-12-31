import { describe, expect, it, vi } from 'vitest';
import { eIziOku, eOlcu, karsilasma, type Cekmece } from '../../alfabe/src/e-cekmecesi';

// Gerçek Web Audio ve kayıt zamanları üç ekranlı oynanışta ölçülür.
vi.mock('../../src/audio/motor',()=>({}));
vi.mock('../../alfabe/src/oyun-sesi',()=>({}));

describe('E Çekmecesi',()=>{
  it('yarım derste geçerli kolları ilk açılış sırasıyla geri getirir',()=>{
    expect(eIziOku(undefined)).toEqual([]);
    expect(eIziOku(['esek','esek','armut',null,'elma',3,{}])).toEqual(['esek','elma']);
  });
  const kollar:Cekmece[]=['elma','eldiven','esek'];
  it.each([
    ['012','tik yakala kirt'],['021','tik kirt gidik'],
    ['102','cak tik kirt'],['120','cak bekle kirt'],
    ['201','bekle kirt gidik'],['210','bekle gidik kirt']
  ])('%s sırasındaki olaylar, geri dönüşte de aynı', (sira,beklenen)=>{
    const iz:Cekmece[]=[];
    const olaylar=Array.from(sira,i=>{
      const kol=kollar[Number(i)];
      const olay=karsilasma(eIziOku(JSON.parse(JSON.stringify(iz))),kol);
      iz.push(kol);
      return olay;
    });
    expect(olaylar.join(' ')).toBe(beklenen);
    expect(olaylar.filter(o=>o==='kirt')).toHaveLength(1);
  });
  it.each([[804,314,390],[1150,734,820],[790,1084,1180]])('sahne %i × %i', (w,h,ekran)=>{
    const m=eOlcu(w,h,ekran);
    expect(Math.min(m.b,m.lb,m.kb)).toBeGreaterThanOrEqual(ekran*.2);
    expect(m.yol[0]).toEqual(m.yol[2]);
    expect(m.yol[0]).toBeGreaterThan(m.yol[1]);
    expect(m.yol[1]).toBeGreaterThan(48);
    const cap=Math.max(48,m.kol*.59);
    expect(m.uc).toBeLessThan(w);
    expect(m.y[0]-cap/2).toBeGreaterThan(0);
    expect(m.y[1]-m.y[0]).toBeGreaterThan(cap);
    expect(m.y[2]+cap/2).toBeLessThan(h);
    // Oturan eşek ve daha geniş olan bekleme pozları aynı yere basar.
    expect(m.esekBoy).toBeCloseTo(1.4*m.b);
    expect(m.oturus-m.esekBoy*.35).toBeGreaterThan(m.orta);
    expect(m.oturus).toBeLessThan(m.uc);
    expect(m.oturus+m.esekBoy*.35).toBeLessThan(w);
    // En geniş el sallama pozu ve zıplamanın tepe noktası.
    expect(m.selamX-m.b*.48).toBeGreaterThan(m.uc-m.sola);
    expect(m.selamX+m.b*.48).toBeLessThan(w);
    expect(m.alt-m.boy-h*.045).toBeGreaterThan(0);
    expect(m.x-m.sola-m.boy*.125).toBeGreaterThan(0);
  });
});
