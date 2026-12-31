import type {RestoranKarakteri} from './restoran-karakterleri';
import type {Parca} from './tepsi-fisleri';

// İlk dört poz nesneyi kaldırır. İkinci dörtlü yutma ya da bardağı indirme hareketidir.
// Başkasına ikramda o yemek için poz yoksa serbest tattırma devam eder.
const pozlar=import.meta.glob<string>('../../assets/sef/salon/lokma/*.webp',{eager:true,query:'?url&no-inline',import:'default'});
const kasikla=new Set<Parca>(['menemen','sutlac','corba','kumpir']);
const elden=new Set<Parca>(['simit','tost','pizza','kurabiye']);
export function lokmaDizisi(kim:RestoranKarakteri,parca:Parca){
  const bardak=parca==='icecek';
  const nesne=bardak?'bardak':kasikla.has(parca)?'kasik':elden.has(parca)?parca:undefined;
  if(!nesne)return;
  const devam=bardak?'in':'son';
  const kareler=Array.from({length:8},(_,i)=>pozlar['../../assets/sef/salon/lokma/'+kim+'-'+(i<4?nesne:devam)+'-'+(i%4)+'.webp']);
  if(kareler.every(Boolean))return kareler;
}

// Baba'nın onaylı pizzasında her ana poz çiftinin arasına bir çizim girer.
export function babaPizzaLokmasi(ana:string[],elde:boolean){
  const kareler=ana.concat(Array.from({length:4},(_,i)=>pozlar['../../assets/sef/salon/lokma/baba-pizza-ara-'+i+'.webp']));
  const temas=elde?145:870;
  const adimlar:[number,number][]=elde?[[2,0],[9,73]]:[[0,480],[8,572],[1,647],[2,724],[9,796]];
  adimlar.push([3,temas],[4,temas+78],[10,temas+161],[5,temas+240],[6,temas+323],[11,temas+419],[7,temas+516]);
  return {kareler,adimlar,temas,geri:240,tepki:temas+610};
}

// İlk 8 kare eski anahtarlar. Yemekte boş ellerin dönüşü tüm tabaklarda
// ortak, içecekte ise bardak elden bırakılmadan iner.
export function akiciLokma(kim:RestoranKarakteri,p:Parca,puan:number,elde:boolean,ana:string[]){
  if(kim==='baba'&&p==='pizza'&&puan>=2)return babaPizzaLokmasi(ana,elde);
  const eski=()=>({...lokmaSirasi(p,puan,elde),kareler:ana});
  if(kim==='baba')return eski();
  const bardak=p==='icecek';
  const ek=Array.from({length:4},(_,i)=>pozlar['../../assets/sef/salon/lokma/'+kim+'-'+(bardak?'bardak':'son')+'-ara-'+i+'.webp']);
  if(!ek.every(Boolean))return eski();
  const once=bardak?[0,1,8,2,9]:[0,1,2];
  // Bardak merkezinin yüksekliği: son ara poz bu üçünde dizlere daha yakın.
  const inis=kim==='kino'||kim==='anne'||kim==='lokum'?[6,11]:[11,6];
  const sonra=bardak?[3,4,10,5,...inis,7]:[3,4,8,5,9,10,6,11,7];
  // Ekşimeye geçerken keyifli yutma ve gülümseme oynatılmaz.
  const sira=once.concat(puan<2?(bardak?[3,4,5]:[3,4,8,5,9]):sonra);
  const sureler=puan<2?[96,86,76,72,74,78,88,96]:[96,86,76,72,72,76,79,81,84,88,94,96];
  let ms=elde?0:480;
  const adimlar:[number,number][]=[];
  for(let j=elde?sira.indexOf(2):0;j<sira.length;j++){
    adimlar.push([sira[j],ms]);
    ms+=sureler[j];
  }
  const temas=adimlar.find(([i])=>i===3)![1];
  return {kareler:ana.concat(ek),adimlar,temas,geri:Math.min(240,ms-temas-80),tepki:ms};
}

// İlk pozdaki iki patinin arası, 640 × 640 oturuş tuvalinde.
export const tutus:Partial<Record<RestoranKarakteri,[number,number]>>={
  mino:[.58,.65],lokum:[.56,.64],dede:[.45,.56],kino:[.55,.55],
  anne:[.53,.59],babaanne:[.56,.68],baba:[.43,.57]
};

export function lokmaSirasi(p:Parca,puan:number,elde:boolean){
  // Mevcut servis süreleri. Parmağıyla ağza getiren çocuk aynı lokmayı tekrar kaldırmaz.
  const temas=elde?90:780;
  const geri=p==='simit'||p==='tost'?340:240;
  const adimlar:[number,number][]=elde?[[2,0]]:[[0,480],[1,580],[2,680]];
  adimlar.push([3,temas],[4,temas+100],[5,temas+200]);
  // Kötü lokmada çiğnemeden doğrudan ekşimeye geçilir. Gülümseyen yutma karesi yüklenmez.
  if(puan>=2)adimlar.push([6,temas+300],[7,temas+400]);
  return {adimlar,temas,geri,tepki:temas+geri+240};
}
