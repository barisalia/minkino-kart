import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { ABC, ikinciOrnek, abcPlani, abcSesleri, abcSesMetinleri, sesKaydi, sozKaydi, trenEksikTurlari, trenSesleri, abcBul, ornekler, digerOrnek, kayitliOrnek, hatirlatmaCifti, ornekKaydi } from '../../ingilizce/src/ekranlar/abc-veri';

// Polly's ABC: 26 harf, her harfin sözcüğü o harfle başlar (X: içinde), insan figürü yok, plan ve kayıtlar.
const tohum = (n: number) => { let x = n * 9301 + 49297; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
const INSAN = ['queen', 'king', 'boy', 'girl', 'man', 'woman', 'baby', 'mom', 'dad', 'teacher', 'friend', 'sister', 'grandma', 'grandpa'];

describe("Polly's ABC · veri", () => {
  it('26 harf a…z, her sözcük harfiyle başlar (X: fox içinde); insan yok, çilek yok', () => {
    expect(ABC.map((x) => x.id).join('')).toBe('abcdefghijklmnopqrstuvwxyz');
    for (const x of ABC) {
      if (x.sonda) expect(x.soz.includes(x.id), x.id).toBe(true); else expect(x.soz.startsWith(x.id), x.id).toBe(true);
      expect(INSAN).not.toContain(x.soz);
      expect(x.soz).not.toBe('strawberry');
    }
  });
  it('ikinci örneklerin harf konumu, çizimi ve ayrı sözcük kaydı doğru', () => {
    const sozler = ABC.map(ikinciOrnek);
    expect(sozler[0].soz).toBe('ant');
    expect(sozler[15].soz).toBe('pear');
    expect(sozler[23].soz).toBe('box');
    for (const h of sozler) {
      expect(h.sonda ? h.soz.endsWith(h.id) : h.soz.startsWith(h.id)).toBe(true);
      expect(existsSync('assets/ingilizce/' + h.resim + '.webp')).toBe(true);
      expect(existsSync('assets/ingilizce/ses/' + sozKaydi(h) + '.mp3')).toBe(true);
    }
  });
  it('var olan kelime resimleri diskte; yeni resimler Paket 27 adlarıyla', () => {
    for (const x of ABC) if (x.resim.startsWith('kelime/')) expect(existsSync('assets/ingilizce/' + x.resim + '.webp'), x.resim).toBe(true);
    expect(ABC.filter((x) => x.resim.startsWith('abc/')).map((x) => x.resim)).toEqual(['abc/igloo', 'abc/quilt', 'abc/umbrella', 'abc/van', 'abc/yo-yo']);
  });
});

describe("Polly's ABC · plan", () => {
  it('2–3 yaş yalnız yerleştirme ve hatırlama; 4 yaş + üç resimden bul; 5+ + büyük-küçük eşleştir (benzer harf çeldirici)', () => {
    for (let n = 0; n < 100; n++) {
      const bas = n % 26;
      expect(abcPlani('2-3', bas, 3, tohum(n)).every((t) => !t.bul && !t.eslestir)).toBe(true);
      for (const t of abcPlani('4', bas, 3, tohum(n))) { expect(t.bul).toHaveLength(3); expect(t.bul).toContain(t.harf); expect(new Set(t.bul).size).toBe(3); expect(t.eslestir).toBeUndefined(); }
      for (const t of abcPlani('5+', bas, 3, tohum(n))) { expect(t.eslestir).toHaveLength(3); expect(t.eslestir).toContain(t.harf); expect(new Set(t.eslestir).size).toBe(3); }
    }
    expect(abcPlani('5+', 1, 1, tohum(1))[0].eslestir).toContain('d'); // b'nin çeldiricisi d
    expect(abcPlani('4', 25, 3).map((t) => t.harf)).toEqual(['z', 'a', 'b']); // sona gelince başa döner
  });
  it('her kayıt ayrı ve diskte: harf adı, sesi, cümlesi, sözcüğü, yönergeler', () => {
    for (const s of abcSesMetinleri()) expect(existsSync('assets/ingilizce/ses/' + s.id + '.mp3'), s.id).toBe(true);
    for (const x of ABC) for (const id of [sesKaydi(x), sozKaydi(x)]) expect(existsSync('assets/ingilizce/ses/' + id + '.mp3'), id).toBe(true);
    for (const yas of ['2-3', '4', '5+'] as const) for (const id of abcSesleri(abcPlani(yas, 0, 26))) expect(existsSync('assets/ingilizce/ses/' + id + '.mp3'), id).toBe(true);
  });
});

describe('Alphabet Train', () => {
  it('P için eski kaydı okur, armut seçimini aynen taşır, iki örneğin de kendi sesini çalar', () => {
    expect(kayitliOrnek('p',undefined)?.soz).toBe('penguin');
    expect(kayitliOrnek('p','pig')?.soz).toBe('penguin');
    expect(kayitliOrnek('p','apple')?.soz).toBe('penguin');
    expect(kayitliOrnek('?', 'pear')).toBeUndefined();
    const pear=kayitliOrnek('p','pear')!;
    expect(pear.resim).toBe('kelime/pear');
    expect(digerOrnek(pear).soz).toBe('penguin');
    expect(ornekKaydi(pear)).toBe('en/w-pear');
    expect(ornekKaydi(digerOrnek(pear))).toBe('en/w-penguin');
    for (const soz of ['penguin','pear']) expect(existsSync('assets/ingilizce/ses/en/q-'+soz+'.mp3')).toBe(true);
  });
  it('iki örnekli 20 harfte tercih, diğer sözcük ve tek tam sözcük yanıtı tutarlı', () => {
    expect(ABC.filter(x=>ornekler(x).length===2)).toHaveLength(20);
    for(const x of ABC) for(const o of ornekler(x)) {
      expect(kayitliOrnek(x.id,o.soz)).toEqual(o);
      expect(digerOrnek(digerOrnek(o))).toEqual(o);
      if(x.soz!==o.soz)expect(ornekKaydi(o)).toBe(sozKaydi(o));
      for(const n of [1,2,3]){
        const cift=hatirlatmaCifti(o,tohum(n));
        expect(cift).toHaveLength(2);
        expect(cift.filter(d=>d.soz===o.soz)).toEqual([o]);
        // "Which one is yellow?": yanında sarı görünen bir şey (yo-yo, güneş, şapka, aslan) durursa iki cevap da doğru olur
        if(o.soz==='yellow')expect(cift.some(d=>['yo-yo','sun','hat','lion'].includes(d.soz))).toBe(false);
        else if(ornekler(x).length===2)expect(cift).toContainEqual(digerOrnek(o));
      }
    }
  });
  it('resim sorusunda harf sesi için geçerli iki şık çıkmaz, X sonda aranır',()=>{
    const ses=(id:string)=>'ckq'.includes(id)?'k':id;
    for(let n=1;n<=30;n++)for(const t of abcPlani('4',0,26,tohum(n))){
      const hedef=abcBul(t.harf)!;
      expect(t.bul!.filter(id=>id!=='x'||hedef.sonda)).toHaveLength(3);
      if (hedef.id==='n') expect(t.bul).not.toContain('d');
      if (hedef.id==='d') expect(t.bul).not.toContain('n');
      for(const secim of ornekler(hedef)){
        const adaylar=t.bul!.map(id=>id===hedef.id?digerOrnek(secim):abcBul(id)!);
        expect(adaylar.filter(o=>hedef.sonda?o.soz.endsWith('x'):ses(o.soz[0])===ses(hedef.id))).toEqual([digerOrnek(secim)]);
      }
    }
  });
  it('eksik vagon: beş ardışık harf, eksik uçlarda değil, üç seçenek (biri doğru, ikisi dizide yok)', () => {
    for (let n = 0; n < 100; n++) {
      for (const t of trenEksikTurlari(3, tohum(n))) {
        const i = ABC.findIndex((x) => x.id === t.dizi[0]);
        expect(t.dizi).toEqual(ABC.slice(i, i + 5).map((x) => x.id));
        expect(t.dizi.indexOf(t.eksik)).toBeGreaterThan(0);
        expect(t.dizi.indexOf(t.eksik)).toBeLessThan(4);
        expect(t.secenekler).toContain(t.eksik);
        expect(t.secenekler.filter((x) => t.dizi.includes(x))).toEqual([t.eksik]);
      }
    }
  });
  it('trenin bütün kayıtları diskte', () => {
    for (const id of trenSesleri()) expect(existsSync('assets/ingilizce/ses/' + id + '.mp3'), id).toBe(true);
  });
});
