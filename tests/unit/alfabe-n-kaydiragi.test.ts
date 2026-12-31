import {describe,expect,it,vi} from 'vitest';
import {nTirmanma,yerlesim} from '../../alfabe/src/n-kaydiragi';
vi.mock('../../src/audio/motor',()=>({}));
vi.mock('../../alfabe/src/oyun-sesi',()=>({}));

describe.each([[802,314,390],[1152,731,820],[792,1084,1180]])('N Kaydırağı · %i × %i alanı',(w,h,H)=>{
  const m=yerlesim(w,h,H);
  const mesafe=m.alt-m.ust;
  it('ilk dokunuşta sola kaçmayı ve tepede yol dışına bırakmayı reddeder',()=>{
    for(const [i,e] of m.ev.entries()){
      expect(nTirmanma(m,i,0,20,20-e.x,-mesafe*1.4)).toBeUndefined();
      expect(nTirmanma(m,i,.72,20,20-m.sol,-mesafe)).toBeUndefined();
    }
  });
  it('sola çapraz giderken ilk ara örnekleri basamak saymaz',()=>{
    const e=m.ev[0];
    const dx=20-e.x, dy=.4*h-(e.y-e.boy/2);
    for(let i=1;i<=8;i++){
      const p=i/8;
      expect(nTirmanma(m,0,0,e.x+dx*p,dx*p,dy*p)).toBeUndefined();
    }
  });
  it('her arkadaşı kendi yerinden dikey veya N dikmesine doğru taşıyabilir',()=>{
    for(const [i,e] of m.ev.entries()){
      expect(nTirmanma(m,i,0,e.x+6,6,-mesafe)).toBe(1);
      expect(nTirmanma(m,i,0,m.sol,m.sol-e.x,-mesafe)).toBe(1);
      expect(nTirmanma(m,i,0,m.sol,m.sol-e.x,0)).toBe(0);
    }
  });
  it('yarım kalmış basamağı yeni tutuşta korur ve tepeye kadar çıkarır',()=>{
    const p=nTirmanma(m,1,0,m.sol,0,-mesafe*.43)!;
    expect(p).toBeCloseTo(.43);
    expect(nTirmanma(m,1,p,m.sol,0,0)).toBeCloseTo(.43);
    expect(nTirmanma(m,1,p,m.sol,0,-mesafe*.45)).toBeCloseTo(.88);
    expect(nTirmanma(m,1,p,m.sol,0,-mesafe*.52)).toBe(1);
  });
});
