/** Süreler milisaniye. Çocuk ilk vuruşuyla kendi ölçüsünü başlatır.
 * Örnekten sonra okumayı veya belli bir sürede başlamayı gerektirmez. */
export type Yas = '2-3' | '4' | '5+';
export type Ses = 0 | 1 | 2;
export type Calgi = 'davul' | 'ksilofon';
export type Prova = Calgi | 'heykel' | 'canlar' | 'flut' | 'perde' | 'kayit' | 'sahne';
export type Vurus = {
  ses:number; an:number; ikinci?:number; sure?:number; oncekiAra?:number;
  kenar?:boolean; ikinciKenar?:boolean;
};

/** Yüzeyden ölçülen göreli konum yalnızca o anki halkayı yerleştirir.
 * Kayıtta parmak konumu yok. Her baget için tek bir tını seçimi saklanır. */
export function davulTemasi(x:number,y:number,cx:number,ust:number,en:number,boy:number){
  const u=(x-cx)/(en*.46),v=(y-ust-boy*.265)/(boy*.23);
  const r=Math.hypot(u,v);
  // Küçük ellerin gövdeye, hatta tuşun boşluğuna vurması da tam ses verir.
  if(r>1.12)return {u:0,v:0,kenar:false};
  const k=r>.88?.88/r:1;
  return {u:u*k,v:v*k,kenar:r>=.68};
}
export type DavulTemasi=ReturnType<typeof davulTemasi>;
/** İki elin birbirini izlediği trampe. Her hızda iki el aynı süreye sahip.
 * En fazla on iki çift, takılı kalan bir dokunuş sonsuz döngü kurmaz. */
export const ruloBaslangic=390;
export function ruloAni(basiliMs:number) {
  let kalan=basiliMs-ruloBaslangic;
  if(kalan<0)return;
  for(let cift=0;cift<12;cift++){
    const ara=Math.max(137,252-23*cift);
    if(kalan<2*ara){
      const sag=kalan>=ara;
      const pay=kalan-(sag?ara:0);
      return {sira:2*cift+Number(sag),poz:(sag?200:0)+200*pay/ara,gecikme:pay,ara};
    }
    kalan-=2*ara;
  }
}
/** Tek vuruşta iki ayrı parmak. Hızlı tek el geçişini akora dönüştürme. */
export function ikiBaget(son:Vurus|undefined, ses:number, ara:number, temas:number, kenar=false){
  if(!son||temas<2||son.ses===ses||son.ikinci!==undefined||ara<0||ara>75)return false;
  son.ikinci=ses;
  if(kenar)son.ikinciKenar=true;
  return true;
}
export const davullar = ['bas', 'trampet', 'zil'] as const;
export const adlar = ['Bas davul', 'Trampet', 'Zil'];
export const notalar = ['do5', 're5', 'mi5', 'fa5', 'sol5', 'la5', 'si5', 'do6'];
export const renk = ['#ed4051','#ff8924','#ffe134','#62b345','#18c5c3','#177ce3','#8843d1','#f787b5'];
export const tempo = {
  '2-3': { adim: 850, pay: .58, kukla: 4 },
  '4':   { adim: 695, pay: .39, kukla: 5 },
  '5+':  { adim: 565, pay: .30, kukla: 6 },
} as const;

/** Ritim büyür (Barış, 27 Aralık 2026: "3 ritim verip geçiyorsun, biraz uzun çalsın"): her tur aynı cümlenin devamını
 * ekler, çocuk çaldığını tanır ve sonunda bütününü çalar. Sayılar her turdaki vuruş sayısı; oyunu bir kez bitiren çocuğa
 * sonraki gelişte bir tur daha uzun cümle gelir. En çok sekiz vuruş: nota şeridi sekiz yerlidir. */
const vuruslar: Record<Yas, readonly number[]> = {
  '2-3': [2, 3, 4, 5, 6], '4': [3, 4, 5, 6, 7], '5+': [4, 5, 6, 7, 8],
};
export const turVuruslari = (yas: Yas, tur: number): readonly number[] =>
  tur ? vuruslar[yas] : vuruslar[yas].slice(0, -1);
// 0 bas, 1 trampet, 2 zil. Her tire bir vuruş kadar es.
const kalip: Record<Yas, readonly string[]> = {
  '2-3': ['001100', '010101', '002200', '011011'],
  '4': ['0010-012', '0101-221', '0-12-0122', '0021-002'],
  '5+': ['0010-0122', '01-201-201', '0-102-1021', '0012-10-12'],
};
/** Cümlenin ilk `adet` vuruşu, esleriyle. */
function bas(cumle: string, adim: number, adet: number): Vurus[] {
  return [...cumle].flatMap((s, i) => s === '-' ? [] : [{ ses: Number(s), an: i * adim }]).slice(0, adet);
}
export function ritimler(yas: Yas, tur: number): Vurus[][] {
  const cumle = kalip[yas][tur % kalip[yas].length];
  return turVuruslari(yas, tur).map(n => bas(cumle, tempo[yas].adim, n));
}
// Tanınan ezgilerin ilk sekiz notası (hepsinin telif süresi dolmuş):
// Neşeye Övgü, Parla Parla Küçük Yıldız, Tembel Çocuk (Frère Jacques), Mary'nin Kuzusu.
const cumleler = ['22344321', '00445543', '01200120', '21012221'];
export function ezgiler(yas: Yas, tur: number): Vurus[][] {
  const cumle = cumleler[tur % cumleler.length];
  return turVuruslari(yas, tur).map(n => bas(cumle, tempo[yas].adim + 60, n));
}
export type Tepki = 'dinle' | 'farkli' | 'acele' | 'gec' | 'tam' | 'birlikte';
/** Aynı ritmin temposunu koru. Acelede kalan sırayı sıfırlama.
 * Geç kalana beklenen notayı göster ve vuruşu yeni başlangıç say. */
export class Taklit {
  sira = 0;
  son = -1;
  isabet = 0;
  acele = 0;
  deneme = 0;
  yardim = false;
  private agir = 1;
  readonly dizi: Vurus[];
  readonly yas: Yas;
  readonly melodik: boolean;
  constructor(dizi: Vurus[], yas: Yas, melodik=false) {
    this.dizi=dizi;this.yas=yas;this.melodik=melodik;
  }
  get bitti() { return this.sira >= this.dizi.length; }
  get beklenen() { return this.dizi[this.sira]?.ses; }
  get adim() { return tempo[this.yas].adim * this.agir; }
  get ara() { return this.sira && !this.bitti ? (this.dizi[this.sira].an - this.dizi[this.sira - 1].an)*this.agir : 0; }
  get hedef() { return this.son + this.ara; }
  get tekrarlar() { return this.dizi.map(v=>({...v,an:Math.round(v.an*this.agir)})); }
  get es() { return this.ara > this.adim * 1.6; }
  hatirlat(){
    this.acele=0;
    this.son=-1;
    this.yardim=true;
    // Tekrar istenmişse gösterimi ve yanıt süresini aynı ölçüde aç.
    // İlk vuruşu başlatacağı ana çocuk karar verir.
    this.agir=this.melodik?1:this.yas==='2-3'?1.08:1.17;
  }
  private esBitmedi(an:number){
    return this.es && this.son>=0 && this.hedef-an>this.adim*.49;
  }
  dinleniyor(an:number){
    return this.esBitmedi(an) && an-this.son>=this.adim*.52;
  }
  vur(ses: number, an: number): Tepki {
    if (this.bitti) return 'dinle';
    // Hızlı çift dokunuş da esi atlamasın. Son doğru vuruş zamanını koru.
    if (this.esBitmedi(an)) return 'acele';
    if (ses !== this.beklenen){
      this.deneme++;
      if(this.deneme>=2)this.yardim=true;
      return 'farkli';
    }
    const pay = this.adim * tempo[this.yas].pay;
    const fark = !this.sira || this.son<0 || this.melodik ? 0 : an - this.hedef;
    // Doğru çalgıya dokunan çocuk hızı tutturamadı diye bekletilmez. Hız yalnız alkışı belirler.
    const yanit = fark < -pay ? 'birlikte' : fark > pay ? 'gec' : 'tam';
    if (yanit === 'tam') this.isabet++;
    this.son = an;
    this.sira++;
    this.acele = 0;
    this.deneme = 0;
    return yanit;
  }
}

/** İki vuruşluk bir soru-cevap ölçüsünde ilk vuruş çalgıcıya,
 * ikinci vuruş çocuğa ait. Geçişteki en yakın vuruş tek kez sayılır. */
export function eslikHedefi(ms:number, adim:number, dizi:Vurus[]){
  const indis=Math.max(0,Math.floor(ms/(adim*2)));
  const kalan=adim*(2*indis+1)-ms;
  const not=dizi[indis%dizi.length];
  return {indis,kalan,ses:not?.ses,...(not?.ikinci!==undefined?{ikinci:not.ikinci}:{})};
}

/** En fazla 8 dokunuş. Çocuğun duraksamasını kısalt, kişisel ritmini koru. */
export function ekle(dizi: Vurus[], ses: number, fark: number, kenar=false) {
  if (dizi.length >= 8) return;
  dizi.push({ ses, an: dizi.length ? dizi[dizi.length - 1].an + Math.max(145, Math.min(1380, fark)) : 0, ...(kenar?{kenar:true}:{}) });
}
export function donguSuresi(dizi: Vurus[]) {
  if (dizi.length < 2) return 900;
  const aralar = dizi.slice(1).map((v, i) => v.an - dizi[i].an).sort((a,b)=>a-b);
  return dizi[dizi.length - 1].an + Math.max(315, aralar[Math.floor(aralar.length / 2)]);
}

/** Bitişik dokunuşların da seçilebildiği, çocuğun kendi güçlü ve zayıf
 * zamanlarını koruyan bir cevap. İki baget hareketi üst üste binmez. */
export function yankiDizisi(dizi: Vurus[], yas: Yas): Vurus[] {
  const enKisa = tempo[yas].adim * .68;
  let an=0;
  return dizi.map((v,i)=>{
    if(i)an+=Math.round(Math.max(enKisa,Math.min(tempo[yas].adim*2,v.an-dizi[i-1].an)));
    return {...v,an};
  });
}

/** Çocuğun bestesini kısa cümlelere ayır. Tek nota artıyorsa önceki
 * cümleden bir notayı giriş olarak tekrar et. Kaydın aslını değiştirme. */
export function besteProvalari(dizi:Vurus[],yas:Yas){
  const sonuc:Vurus[][]=[];
  const uzunluk={'2-3':2,'4':3,'5+':4}[yas];
  for(let i=0;i<dizi.length;i+=uzunluk){
    const son=Math.min(dizi.length,i+uzunluk);
    const bas=Math.max(0,Math.min(i,son-2));
    sonuc.push(yankiDizisi(dizi.slice(bas,son),yas));
  }
  return sonuc;
}

export function uzunAra(dizi:Vurus[],i:number,yas:Yas) {
  return i>0&&i<dizi.length&&dizi[i].an-dizi[i-1].an>tempo[yas].adim*1.6;
}

/** Seçilen notanın önünde bir vuruş sus. Bir daha dokunulduğunda
 * çocuğun kendi aralığını geri getir. Sonraki notaların iç ritmi aynı. */
export function esDegistir(dizi:Vurus[],i:number,yas:Yas) {
  if(i<1||i>=dizi.length)return;
  const v=dizi[i],ara=v.an-dizi[i-1].an;
  const yeni=v.oncekiAra??(uzunAra(dizi,i,yas)?1:2)*tempo[yas].adim;
  if(v.oncekiAra!==undefined)delete v.oncekiAra;
  else v.oncekiAra=ara;
  for(let j=i;j<dizi.length;j++)dizi[j].an+=yeni-ara;
}

/** Vuruş geri alındığında kalan notaları aynı aralıklarla sakla. */
export function geriAl(dizi: Vurus[], sira: number) {
  if(!dizi.length)return;
  const i = sira<0?dizi.length-1:sira;
  if(i>=dizi.length)return;
  const pay=(dizi[i+1]?.an??dizi[i].an)-dizi[i].an;
  const [silinen]=dizi.splice(i,1);
  if(dizi[i]){
    if(!i||silinen.oncekiAra===undefined)delete dizi[i].oncekiAra;
    else dizi[i].oncekiAra=silinen.oncekiAra;
  }
  for(let j=i;j<dizi.length;j++)dizi[j].an-=pay;
}
