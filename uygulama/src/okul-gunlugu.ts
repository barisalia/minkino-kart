import {cevir, ingilizce} from '../../src/dil';
import {h} from '../../src/ui/dom';
import {kresOku,type Kose,type KresKaydi} from '../../hazirlik/src/kres-kaydi';
import {kupaKazandi} from '../../hazirlik/src/gosteri-kaydi';

const isler:Record<Kose,string>=ingilizce() ? {
  beste: 'Chose instruments and created a rhythm.',
  'serbest-resim': 'Hung an original drawing on the classroom board.',
  cember: 'Passed the talking stone around the morning circle and chose an activity.',
  blok: 'Fitted three shapes into place, added wheels and drove the car.',
  boyahane: 'Mixed two primary colors and painted a picture.',
  'su-masasi': 'Compared a floating object with a stone that sank.',
  kagit: 'Folded a paper boat to try at the water table.',
  bahce: 'Watered the plant by the window.',
  cicekci: 'Counted out the flowers a friend asked for and added a number tag to the bouquet.',
  'meyve-hayvan': 'Cut fruit into halves and pieces, built an animal out of them and shared it with a friend.',
  gosteri: 'Performed with a friend in the end-of-year show.',
  paylas: 'Counted out the fruit Mino and Zıpzıp asked for and put it on their plates.',
  muzik: 'Repeated three rhythms in the order Mino played them.',
  kolye: 'Strung six shells on a thread and gave the necklace to a friend.',
  pano: 'Made a picture for the classroom board.',
  harf: 'Worked with number and letter labels for the class exhibition.',
  beslenme: 'Opened a homemade lunch, ate and tidied up the leftovers.',
  lavabo: 'Wet both paws, scrubbed with soap, rinsed and dried them.',
  oyku: 'Put three events from The Missing Wheel in order.',
} : {
  beste:'Çalgıları seçip kendi ritmini oluşturdu.',
  'serbest-resim':'Kendi çizdiği resmi sınıf panosuna astı.',
  cember:'Sabah çemberinde konuşma taşını sırayla arkadaşlarına verdi ve bir köşe seçti.',
  blok:'Üç şekli yuvasına yerleştirdi, tekerlekleri takıp arabayı sürdü.',
  boyahane:'İki ana rengi karıştırdı ve kendi fırça izleriyle bir resim yaptı.',
  'su-masasi':'Suda kalan bir nesne ile suyun dibine inen taşı karşılaştırdı.',
  kagit:'Kâğıdı katlayarak su masasında kullanabileceği bir kayık yaptı.',
  bahce:'Pencere önündeki saksıyı suladı.',
  cicekci:'Arkadaşının istediği kadar çiçeği saydı ve buketine sayı kartı taktı.',
  'meyve-hayvan':'Meyveleri parmağıyla kesti, parçalardan bir hayvan kurdu ve arkadaşına dilim dilim yedirdi.',
  gosteri:'Arkadaşıyla birlikte yıl sonu gösterisinde sahne aldı.',
  paylas:'Mino ve Zıpzıp’ın istediği meyveleri tabaklarına sayarak koydu.',
  muzik:'Mino’nun çaldığı üç ritmi sırayla tekrar etti.',
  kolye:'Altı kabuğu ipe dizdi ve kolyeyi bir arkadaşına verdi.',
  pano:'Sınıf panosu için bir resim çalışması yaptı.',
  harf:'Sınıf sergisinin sayı ve harf etiketleriyle çalıştı.',
  beslenme:'Evde hazırladığı beslenme kutusunu açtı, yedi ve artanları topladı.',
  lavabo:'Patilerini ıslattı, sabunla ovaladı, durulayıp kuruladı.',
  oyku:'Kayıp Tekerlek öyküsünün üç olayını oluş sırasına koydu.',
};
function gozlem(s:KresKaydi){
  const onceki=s.biten.length?null:s.oncekiGun;
  const giris=onceki?onceki.biten:s.biten;
  if(!giris.length)return [];
  const gun=onceki?.gun??s.gun;
  const sonuc=onceki?onceki.sonGosterisi??s.evAlbumu.find(h=>h.gun===gun):s.gosteri.sonuc;
  const gununKupasi=onceki?onceki.kupaKazandi:!!s.bugununKupasi;
  return [h('details.ug-okul-gunlugu',{},h('summary',{},cevir('Anaokulunda '+gun+'. gün', 'Preschool · Day '+gun)),
    h('ul',{},...giris.map(k=>{
      if (ingilizce() && k === 'gosteri' && sonuc) {
        const dal = sonuc.dal === 'dans' ? 'dance' : sonuc.siir ? 'recite a poem' : 'sing';
        const kupa = kupaKazandi(sonuc) ? ' They won the trophy together.' : gununKupasi ? ' They won the trophy earlier that day.' : '';
        return h('li', {}, `Chose to ${dal} with Zıpzıp. Last performance scored ${sonuc.puan}/10.${kupa}`);
      }
      const satir=k==='gosteri'&&sonuc?'Zıpzıp ile '+(sonuc.dal==='dans'?'dans etmeyi':sonuc.siir?'şiir okumayı':'şarkı söylemeyi')+' seçti. Son gösteri: '+sonuc.puan+'/10.'+(kupaKazandi(sonuc)?' Birlikte kupayı kazandılar.':gununKupasi?' Aynı gün önceki gösterilerinde kupayı kazandılar.':''):
        isler[k];
      return h('li',{},satir);
    })))];
}
export function anaokuluGunlugu():HTMLElement[]{
  try{
    const veri=JSON.parse(localStorage.getItem('minkino-hazirlik-sabah-v1')??'null');
    return veri?.kres?gozlem(kresOku(veri.kres)):[];
  }catch{return []}
}
