// Mıknatıslar'ın yeni tur sözcüğü (TURKCE-PLAN.md · yeni tur): harf bu adımı bir kez bitirince sıradaki açılışta bu sözcük
// harf harf kurulur (ikinci-tur.ts 'miknatis'; ilk ve ikinci sözcük sırayla döner). Seçim: resmi olan (kelime-resmi.ts),
// en çok 4 harfli, dersin sözcüğünden başka (J'nin "jip"i Ceren'in kaydında "zip" duyulduğu için çıkarıldı). Resmi olmayan harfler Paket Türkçe-H2 bölüm A ile gelecek; o zamana kadar ilk sözcük.
export const MIKNATIS_IKINCI: Readonly<Record<string, string>> = {
  '01': 'arı', '06': 'erik', '07': 'fare', '09': 'ağaç', '12': 'inek', '14': 'kapı',
  '16': 'mum', '18': 'okul', '19': 'ödül', '23': 'şişe', '25': 'uçak', '26': 'ütü',
};
/** Ceren'in yeni tur kayıtları (metin): hedef ve birleşti, dersin ilk sözcüğündeki kalıpla. */
export const miknatisIkinciMetinleri = (id: string, s: string) => {
  const b = s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  return { ['mik-hedef-2-' + id]: b + '. Şimdi ' + s + ' yazalım. İlk sesle başla.', ['mik-birlesti-2-' + id]: s + '. Birlikte okuyalım: ' + s + '!' };
};

// Yalnız Türkçe tam derste. Doğru yazımı bozmadan, cevapların yerini değiştir.
// Bir önceki yanlışın yerine doğruyu taşımayalım. Aynı yere üst üste basmak çözüm olmasın.
export function yerDegistir<T>(liste: readonly T[], hedef: (oge:T)=>boolean, son: number) {
  const dogrular = liste.filter(hedef);
  const digerleri = karistir(liste.filter(oge => !hedef(oge)));
  const boslar = karistir(liste.map((_,i)=>i).filter(i => i !== son && !hedef(liste[i])));
  // İki eş parça varsa ikisi de yer değiştirebilsin (ör. mum, ütü).
  if (boslar.length < dogrular.length) return [...liste.slice(1),liste[0]];
  const yeni = new Set(boslar.slice(0,dogrular.length));
  return liste.map((_,i) => yeni.has(i) ? dogrular.pop()! : digerleri.pop()!);
}

export function karistir<T>(parcalar: readonly T[]) {
  const sonuc = [...parcalar];
  for (let i = sonuc.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [sonuc[i], sonuc[n]] = [sonuc[n], sonuc[i]];
  }
  return sonuc;
}

const harfler = [...'abcçdefgğhıijklmnoöprsştuüvyz'];
// Heceli sözcükte tek harfli çeldirici şekliyle cevabı ele verirdi.
const heceler = ['la','le','ma','sa','ce','ka','ko','ro','el','al','ta','su','nar','dal','fil','top','bal','göl'];

export function golEkleri(parcalar: readonly string[], heceli: boolean) {
  const adaylar = (heceli ? heceler : harfler).filter(h => !parcalar.includes(h));
  return karistir(adaylar).slice(0,4);
}

// Sözcüğün kendisi resmin altında kalır. Tuşlarda yalnızca bir doğru ses bulunur.
export function kesifTuslari(ad: string, hedef: string, tur: number) {
  const diger = [...new Set(ad.toLocaleLowerCase('tr'))].filter(h => h !== hedef && harfler.includes(h));
  const ek = karistir(harfler.filter(h => h !== hedef && !diger.includes(h)));
  return karistir([hedef, ...[...karistir(diger), ...ek].slice(0, tur === 1 ? 2 : 3)]);
}
