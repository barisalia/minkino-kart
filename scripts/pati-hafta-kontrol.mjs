import assert from 'node:assert/strict';
import {durum, aksamOl, gunuBitir, urunAl, satinAl, hayvanSat, tedaviEt, topluYika} from '../pati-yeni/ilerleme.js';
const key='pati-yeni-ilerleme-v1',store=new Map();
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
for(const [gun,zam] of [[1,0],[7,0],[8,1],[14,1],[15,2]]){
 store.set(key,JSON.stringify({gun,para:200,hayvanlar:{kopek:{hastaGun:gun}},canta:{}}));
 let bakiye=200;
 for(const [id,taban] of [['biskuvi',1],['kurdele',4]]){
  assert.equal((await urunAl(id,taban+zam)).para,bakiye-=taban+zam);
 }
 assert.equal((await tedaviEt('kopek',true,3+zam)).para,bakiye-=3+zam);
 assert.equal((await satinAl('kedi',18+zam)).para,bakiye-=18+zam);
 assert.equal((await topluYika(gun)).para,bakiye-=10+zam);
 const kayit=durum();
 kayit.hayvanlar.kedi.ogrenilen=['su','mama'];store.set(key,JSON.stringify(kayit));
 assert.equal((await hayvanSat('kedi')).para,bakiye+=15+zam);
}
store.set(key,JSON.stringify({gun:7,para:24,hayvanlar:{kopek:{}},canta:{}}));
await aksamOl(7);await gunuBitir(7);
assert.equal(durum().gun,8);
assert.equal((await urunAl('biskuvi',1)).ok,false);
assert.equal(durum().para,24);
assert.equal((await urunAl('biskuvi',2)).para,22);
// Hasta bırakılan dost iki gün bekler, üçüncü gün ayrılır; tedavi edilen kalır.
store.set(key,JSON.stringify({gun:4,para:20,hayvanlar:{kopek:{hastaGun:4},hamster:{hastaGun:4}},canta:{ilac:1}}));
await tedaviEt('kopek',false);
for(const gun of [4,5,6]){
 assert.ok(durum().hayvanlar.hamster,gun+'. gün hâlâ evde');
 await aksamOl(gun);await gunuBitir(gun);
}
assert.ok(!durum().hayvanlar.hamster);assert.ok(durum().hayvanlar.kopek);
console.log('1, 7, 8, 14 ve 15. gün fiyatları ve eski etiketle alışveriş, tedavisiz dostun ayrılması doğrulandı.');
