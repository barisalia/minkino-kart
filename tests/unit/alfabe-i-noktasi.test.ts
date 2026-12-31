import {describe, it, expect, vi} from 'vitest';
import {iIziOku, iOlcu, iYakin} from '../../alfabe/src/i-noktasi';
vi.mock('../../src/audio/motor',()=>({}));
vi.mock('../../alfabe/src/oyun-sesi',()=>({}));

describe('İ’nin Noktası',()=>{
  it('sadece denenmiş adayları, seçildikleri sırada korur',()=>{
    expect(iIziOku(null)).toEqual([]);
    expect(iIziOku(['ip',null,'ip','incir','nokta',12,'inek'])).toEqual(['ip','incir','inek']);
  });
  it.each([[816,314,390],[1152,731,820],[792,1084,1180]])('%i×%i avlusunda temas ve uzak bırakma',(w,h,ekran)=>{
    const m=iOlcu(w,h,ekran);
    expect(m.x).toBe(w/2);
    expect(m.ev.nokta.boy).toBe(m.en);
    expect(m.ev.inek.boy).toBeGreaterThan(ekran*.25);
    expect(m.tepe-m.ev.inek.boy).toBeGreaterThan(0);
    expect(m.tepe-m.ev.incir.boy).toBeGreaterThan(0);
    expect(m.ev.nokta.y-m.en).toBeGreaterThan(m.taban);
    expect(iYakin(m.x+m.en*.4,m.tepe,m)).toBe(true);
    expect(iYakin(m.x,m.tepe-m.en*.52,m)).toBe(true);
    expect(iYakin(m.x,m.taban,m)).toBe(false);
    for(const a of Object.values(m.ev)){
      expect(iYakin(a.x,a.y-a.boy*.5,m)).toBe(false);
    }
  });
});
