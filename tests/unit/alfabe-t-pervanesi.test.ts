import {describe,it,expect,vi} from 'vitest';
import {tHareket,tIziOku,tOlcu} from '../../alfabe/src/t-pervanesi';
vi.mock('../../src/audio/motor',()=>({}));
vi.mock('../../alfabe/src/oyun-sesi',()=>({}));
describe('T Pervanesi',()=>{
 it('tanınmayan kayıtları ve tekrarlanan yolcuları atar',()=>{
   expect(tIziOku(null)).toEqual([]);
   expect(tIziOku(['tavuk',{},'top','top','nane','tavsan'])).toEqual(['tavuk','top','tavsan']);
 });
 it('iki yönde savurur, yalnız aşağı iner, kısa ve çapraz hareketi kabul etmez',()=>{
   expect(tHareket(80,2,400)).toBe('savur');
   expect(tHareket(-85,3,400)).toBe('savur');
   expect(tHareket(-5,70,400)).toBe('cek');
   for(const [x,y] of [[4,4],[3,-90],[52,52],[30,20]])expect(tHareket(x,y,400)).toBe('');
 });
 it('dik tablette top konduğunda kol Kino üzerinde boşluk bırakır',()=>{
   const m=tOlcu(792,1084,1180);
   const altKenar=m.boy+10+m.kanat*.226;
   expect(m.kino[1]-m.kino[2]-altKenar).toBeGreaterThan(0);
   expect(m.sepet).toBeGreaterThan(m.boy);
 });
 it.each([[800,314,390],[1152,731,820],[792,1084,1180]])('%i × %i kadrajında üç yolcu, oturak, yükselme ve üst boşluk',(w,h,H)=>{
   const m=tOlcu(w,h,H);
   expect(m.x).toBe(w/2);
   expect(m.sepet).toBeGreaterThan(m.boy);
   expect(m.yuk).toBeGreaterThan(0);
   expect(m.bas+m.kanat*.114-m.yuk).toBeCloseTo(m.ust);
   expect(m.ust).toBeGreaterThanOrEqual(48);
   expect(m.alt-m.bas-m.kanat*.226-m.sepet*.155*.68).toBeGreaterThan(m.boy*1.16);
   for(const [i,[x,y,b]] of m.ev.entries()){
     const en=b*[228/470,376/380,330/380][i];
     expect(b).toBeGreaterThan(H*.2);
     expect(x-en/2).toBeGreaterThan(0);
     expect(x+en/2).toBeLessThan(w);
     expect(y).toBeLessThan(h);
   }
 });
});
