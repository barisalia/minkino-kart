import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { Akis } from '../../resim/src/boya-karistir/akis';
import { karisimBul, type AnaBoya } from '../../resim/src/boya-karistir/renkler';
import { ilk, ilerle, yeniden, kaydet, oku, ANAHTAR } from '../../resim/src/bahce-kayit';
import { ipucu, oyna } from '../../resim/src/boya-karistir/bolumler';

const akisKur=()=>new Akis(30,30,1,()=>[0,0,0]);
function sur(a:Akis,b:AnaBoya,serbest=true) {
  a.basla([b],serbest);
  a.daire(14,14,7);
  a.bitir();
  return karisimBul(a.boyasi(14,14)!)?.id;
}
describe('Serbest kâğıt',()=>{
  it('özgür çizimde yeni renk eskisini örter, kendiliğinden karışmaz; silinen resim geri gelir',()=>{
    const a=new Akis(30,30,1,()=>[0,0,0],false);
    for(const b of ['kirmizi','sari','mavi','beyaz'] as const){
      a.basla([b]);a.daire(14,14,7);a.bitir();
      expect(a.boyasi(14,14)).toEqual([b]);
    }
    expect(a.boyasi(1,1)).toBeUndefined();
    const once=a.kaydet();
    a.sil();expect(a.boyasi(14,14)).toBeUndefined();
    expect(a.yukle(once)).toBe(true);expect(a.boyasi(14,14)).toEqual(['beyaz']);
  });
  it('eski dik kâğıdın resmi yatay kâğıda oranı bozulmadan taşınır',()=>{
    const eski=new Akis(40,60,1,()=>[0,0,0],false);
    eski.basla(['mavi']);eski.daire(20,30,10);eski.bitir();
    const y=new Akis(100,40,1,()=>[0,0,0],false);
    expect(y.gom(eski.kaydet(),40,60,40,0,.5)).toBe(true);
    for(const [a,b] of [[50,15],[46,15],[54,15],[50,11],[50,19]])expect(y.boyasi(a,b)).toEqual(['mavi']);
    for(const [a,b] of [[44,15],[56,15],[50,8],[50,22],[20,15]])expect(y.boyasi(a,b)).toBeUndefined();
    expect(y.gom(eski.kaydet(),41,60,0,0,1)).toBe(false);
  });
  it('üç boya karışınca çamur olur, kayıttan dönünce temiz boya örter',()=>{
    const a=akisKur();
    expect(sur(a,'kirmizi')).toBe('kirmizi');
    expect(sur(a,'sari')).toBe('turuncu');
    expect(sur(a,'mavi')).toBe('camur');
    const b=akisKur();
    expect(b.yukle(a.kaydet())).toBe(true);
    expect(karisimBul(b.boyasi(14,14)!)?.id).toBe('camur');
    expect(sur(b,'sari')).toBe('sari');
  });
  it('öteki oyunlar çamur kuralını kullanmaz',()=>{
    const a=akisKur();
    sur(a,'kirmizi',false);sur(a,'sari',false);
    expect(sur(a,'mavi',false)).toBe('mavi');
  });
});
describe('Dört kâğıt · eski kayıt biçimi',()=>{
  beforeEach(()=>{
    const depo=new Map<string,string>();
    vi.stubGlobal('localStorage',{getItem:(k:string)=>depo.get(k),setItem:(k:string,v:string)=>depo.set(k,v)});
  });
  afterEach(()=>vi.unstubAllGlobals());
  for(const buyuk of [true,false])it('yeniden açma ve tek kâğıdı diğer takımla oynama '+buyuk,()=>{
    const k=ilk(buyuk);
    for(let no=1;no<=12;no++){
      expect(k.d.no).toBe(no);
      if(no===12){
        expect(k.d.canaklar).toHaveLength(4);
        k.d.bitti=true;
      }else for(let i=0;i<40&&!k.d.bitti;i++){
        oyna(k.d,ipucu(k.d));
        if(!k.d.bitti){kaydet(k);expect(oku(buyuk)).toEqual(k)}
      }
      expect(k.d.bitti).toBe(true);
      ilerle(k);
      expect(oku(buyuk).tamam.filter(Boolean)).toHaveLength(Math.floor(no/3));
    }
    k.pano[0]={tac:'turuncu'};
    yeniden(k,2,buyuk);
    expect(oku(buyuk).tamam).toEqual([true,true,false,true]);
    expect(k.d.no).toBe(7);expect(k.d.takim).toBe('B');
    expect(k.pano[0]).toEqual({tac:'turuncu'});
  });
  it('eski bozuk kayıt oyunu durdurmaz',()=>{
    localStorage.setItem(ANAHTAR,'{"d":');
    expect(oku(true)).toEqual(ilk(true));
  });
});
