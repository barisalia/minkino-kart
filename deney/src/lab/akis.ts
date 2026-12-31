// Tek odada her makine kendi en az tamamlanan deneyini açar.
// Eşitlikte yaşa ve tarihe bakmadan ortak sıradaki ilk deney seçilir.
export const DENEYLER = [
  ['parkur','p1'], ['ceren','batar-yuzer'], ['volkan','v1'], ['pano','m1'],
  ['ceren','buz'], ['parkur','p2'], ['ceren','miknatis'], ['volkan','v2'],
  ['ceren','golge'], ['pano','m2'], ['ceren','muzik'], ['parkur','p3'],
  // Dört maceranın on altı deneyi (30 Aralık): Maceralar düğmesi kalkınca açıkta kalmışlardı; her macera bir makinede.
  ['parkur','roket'], ['volkan','sut'], ['pano','prizma'], ['ceren','buz-kapak'],
  ['ceren','renkler'], ['parkur','evre'], ['volkan','lahana'], ['pano','kopru'],
  ['ceren','yagmur'], ['ceren','tohum'], ['parkur','dusus'], ['volkan','gaz'],
  ['pano','cark'], ['ceren','ruzgar'], ['ceren','rampa'], ['parkur','parasut'],
  ['volkan','karisim'], ['pano','hortum'], ['ceren','dongu'],
] as const;
const MACERA = new Set<string>(['prizma','kopru','cark','hortum','buz-kapak','yagmur','ruzgar','dongu','sut','lahana','gaz','karisim','roket','evre','dusus','parasut']);
/** Macera deneyleri makinenin kendi ekranında değil, ortak deney ekranında (?ekran=acik) açılır. */
export const maceraMi = (id:string|null) => id!==null && MACERA.has(id);
export type Makine = typeof DENEYLER[number][0];
export type Deney = typeof DENEYLER[number][1];
export type Gelis = Partial<Record<Deney, number>>;
export const ANAHTAR = 'minkino-deney-akis-v1';
export function oku(): Gelis {
  try {
    const ham = JSON.parse(localStorage.getItem(ANAHTAR) ?? '{}');
    return Object.fromEntries(DENEYLER.map(([,id])=>[id, Number.isSafeInteger(ham?.[id]) && ham[id]>0 ? ham[id] : 0]));
  } catch { return {}; }
}
export function siradaki(g:Gelis, makine?:Makine) {
  const liste = DENEYLER.filter(([m])=>!makine || m===makine);
  return liste.reduce((a,b)=>(g[a[1]]??0)<=(g[b[1]]??0)?a:b);
}
export function tamamla(g:Gelis,id:Deney): Gelis {
  return {...g,[id]:(g[id]??0)+1};
}
export function sec(m:Makine, id:string|null, g=oku()):Deney {
  // Makinenin kendi ekranı yalnız kendi deneylerini kurabilir.
  const liste = DENEYLER.filter(x=>x[0]===m&&!maceraMi(x[1]));
  return (liste.find(x=>x[1]===id)??liste.reduce((a,b)=>(g[a[1]]??0)<=(g[b[1]]??0)?a:b))[1];
}
export const UCRETSIZ = {parkur:'roket',volkan:'sut',pano:'prizma',ceren:'buz-kapak'} as const;

