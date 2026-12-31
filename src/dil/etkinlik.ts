import { deney } from './etkinlik/deney';
import { matematik } from './etkinlik/matematik';
import { okul } from './etkinlik/okul';
import { oyku } from './etkinlik/oyku';
import { ek } from './etkinlik/ek';

export const etkinlik: Record<string, string> = {
  ...oyku, ...matematik, ...deney, ...okul, ...ek,
  'Limon ağacı': 'Lemon tree',
  'Kâğıdın ucunu yıldıza götür': 'Drag the corner of the paper to the star',
  'Çizim yardımını aç veya kapat': 'Turn drawing help on or off',
  'Önceki resimler': 'Previous pictures', 'Sonraki resimler': 'More pictures',
  'Zıpzıp’ın ışıkları': 'Zıpzıp’s lights',
  'Anne bardaklara bakar': 'Mom looks at the glasses',
  elma: 'apple', armut: 'pear', boncuk: 'bead', tas: 'stone', muz: 'banana', mandalina: 'tangerine',
  mavi: 'blue', mor: 'purple', turuncu: 'orange', daire: 'circle', kare: 'square', kalp: 'heart',
  davul: 'drum', karpuz: 'watermelon', kedi: 'cat', penguen: 'penguin', sahne: 'stage',
  top: 'ball', saat: 'clock', kitap: 'book', pencere: 'window', kalem: 'pencil', tabak: 'plate',
  ters: 'upside down', bilye: 'marble', gemi: 'ship', tren: 'train', oval: 'oval',
  rampa: 'ramp', trambolin: 'trampoline', huni: 'funnel', kaykay: 'skateboard', yay: 'spring',
  kova: 'bucket', pota: 'hoop', takoz: 'stop block', tepsi: 'tray', hortum: 'hose',
  koruk: 'bellows', balon: 'balloon', zil: 'bell', saatAnahtari: 'clock key', tahta: 'board',
  kart: 'card', nar: 'pomegranate', limon: 'lemon', kulak: 'ear', kuyruk: 'tail',
  'İlk deneme': 'First try', 'Büyükler için': 'For grown-ups',
  'Mino için armut kartı yaz': 'Write an apple card for Mino',
  'Mino için limon kartı yaz': 'Write a lemon card for Mino',
  'Apple seç': 'Choose Apple', 'Egg seç': 'Choose Egg',
  'Apple al': 'Pick up an apple', 'Egg al': 'Pick up an egg',
  'Mino’dan yardım al': 'Ask Mino for help',
  'Yıldız Rotası': 'Star Trail', 'Roketimle Yıldız Rotası’na git': 'Fly my rocket on the Star Trail',
  'Sol yarım': 'Left half', 'Sağ yarım': 'Right half',
  'Sol tabak': 'Left plate', 'Orta tabak': 'Middle plate', 'Sağ tabak': 'Right plate',
  'ekmek': 'bread', 'simit': 'sesame ring', 'kâse': 'bowl', 'bardak': 'glass', orta: 'medium',
  'ev': 'house', 'roket': 'rocket', 'ev govde': 'house walls', 'ev cati': 'roof', 'ev kapi': 'door',
  'ev pencere': 'house window', 'roket govde': 'rocket body', 'roket burun': 'nose cone',
  'roket pencere': 'rocket window', 'roket kanat sol': 'left fin', 'roket kanat sag': 'right fin',
  'semsiye': 'umbrella', 'ucurtma': 'kite', 'kardan-adam': 'snowman', 'kardan adam': 'snowman',
  'Kino cingirak': 'Kino shakes the rattle', 'Kino alkis': 'Kino claps', 'Kino davul': 'Kino plays the drum',
  'bardak yarim': 'half-full glass', 'bardak bos': 'empty glass', 'bardak dolu': 'full glass',
  'Taze limonu sürahiye sık': 'Squeeze the fresh lemon into the pitcher',
  'Taze limonu sol bardağa sık': 'Squeeze the fresh lemon into the glass on the left',
  'Taze limonu sağ bardağa sık': 'Squeeze the fresh lemon into the glass on the right',
  'Kolyeyi Mino’ya hediye et': 'Give Mino the necklace',
  'Kolyeyi Zıpzıp’a hediye et': 'Give Zıpzıp the necklace',
  // Şekil, örüntü ve gün sırası kartları, nesne adlarını çizim kimliklerinden türetiyor.
  'ucgen': 'triangle', 'dikdortgen': 'rectangle', 'cubuk': 'rod', 'yildiz': 'star', 'altigen': 'hexagon',
  'tabela': 'sign', 'yumurta': 'egg', 'oval ayna': 'oval mirror', 'deniz yildizi': 'starfish',
  'yildiz kurabiye': 'star cookie', 'kalp yastik': 'heart pillow', 'kalp balon': 'heart balloon',
  'bal petegi': 'honeycomb', 'altigen fayans': 'hexagonal tile',
  'kirmizi ucgen': 'red triangle', 'mavi kare': 'blue square', 'sari daire': 'yellow circle', 'yesil ucgen': 'green triangle',
  'uyanma': 'Waking up', 'oyun': 'Playtime', 'uyku': 'Bedtime', 'kar yagiyor': 'It’s snowing', 'eriyor': 'Melting',
  'zurafa': 'giraffe', 'tavsan': 'rabbit', 'ordek': 'duck', 'kaplumbaga': 'turtle',
  'oluk': 'gutter', 'kanal': 'channel', 'teleferik': 'cable car', 'fiskiye': 'fountain',
  'anahtar': 'clock key', 'agirlik': 'counterweight', 'sarkac': 'pendulum', 'raf': 'shelf',
  'asansor': 'elevator', 'tahterevalli': 'seesaw', 'tahterevalli-2': 'second seesaw', 'davlumbaz': 'extractor fan',
};

const ad = (s: string) => Object.prototype.hasOwnProperty.call(etkinlik, s) ? etkinlik[s] : s;
const adet = (n: string, konu: string) => n + ' ' + konu + (n === '1' ? '' : 's');
const merdiven = (sayi: string) => 'Count together as you go upstairs. Let your child say ' + sayi + '.';
const gozlem = (s: string) => s === 'Bulut' ? 'Cloud' : s === 'Yay' ? 'Arc' : ad(s);
const nesne = (s: string) => ad(s).toLowerCase();

export function etkinlikMetni(tr: string): string | undefined {
  let m;
  if (tr.endsWith('!')) {
    const nesne = tr.slice(0, -1);
    if (ad(nesne) !== nesne) return ad(nesne) + '!';
  }
  // Sayı ve ölçü dersleri, çıkartma albümü, aile özeti.
  if ((m = /^(Sol|Sağ) kapta (\d+) ölçü$/.exec(tr))) return (m[1] === 'Sol' ? 'Left' : 'Right') + ' cup, ' + adet(m[2], 'scoop');
  if ((m = /^(.+) tamamlandı\. Başka bir oyuncak seçebilirsin\.$/.exec(tr))) return 'You finished ' + ad(m[1]) + '! You can choose another toy.';
  if ((m = /^(\d+) ve (\d+) benek(li taş|, sayıyı dinle)$/.exec(tr))) {
    return 'Domino with ' + m[1] + ' and ' + m[2] + ' dots' + (m[3] === 'li taş' ? '' : '. Listen to the number.');
  }
  if ((m = /^(\d+) vuruş( çalındı\.)?$/.exec(tr))) return (m[2] ? 'Played ' : '') + adet(m[1], 'beat') + (m[2] ? '.' : '');
  if ((m = /^(\d+) \/ (\d+) ezgiyi eşleştirdi\.$/.exec(tr))) return 'Matched ' + m[1] + ' of ' + adet(m[2], 'tune') + '.';
  if ((m = /^(ev|roket) taslağı$/.exec(tr))) return ad(m[1]) + ' outline';
  if ((m = /^(ev|roket) canlandı$/.exec(tr))) return 'The ' + ad(m[1]) + ' came to life';
  if ((m = /^Yer: (.+)$/.exec(tr))) return 'Space for the ' + ad(m[1]);
  if ((m = /^(ev|roket)-(.+)$/.exec(tr)) && ad(tr.replace(/-/g, ' ')) !== tr.replace(/-/g, ' ')) return ad(tr.replace(/-/g, ' '));
  if ((m = /^Bütün (.+)$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Whole ' + nesne(m[1]);
  if ((m = /^(elma|armut|simit|ekmek) (sol|sag)$/.exec(tr))) return (m[2] === 'sol' ? 'Left' : 'Right') + ' half of the ' + ad(m[1]);
  if ((m = /^(küçük|orta|büyük) (kâse|bardak|kaşık)$/.exec(tr))) return ad(m[1]) + ' ' + ad(m[2]);
  if ((m = /^(Benek yeri|Kart|Tabak|Fener|Bitkinin gelişim resmi|Bardak|Su oluğu|Köpük birikintisi) (\d+)$/.exec(tr))) {
    const adlar: Record<string, string> = { 'Benek yeri': 'Dot space', Kart: 'Card', Tabak: 'Plate', Fener: 'Lantern',
      'Bitkinin gelişim resmi': 'Plant growth picture', Bardak: 'Glass', 'Su oluğu': 'Water channel', 'Köpük birikintisi': 'Foam puddle' };
    return adlar[m[1]] + ' ' + m[2];
  }
  if ((m = /^(.+) kayıyor$/.exec(tr))) return ad(m[1]) + ' is sliding';
  if ((m = /^(.+) sevinir$/.exec(tr))) return ad(m[1]) + ' is happy';
  if ((m = /^(.+) deliği$/.exec(tr))) return ad(m[1]) + ' slot';
  if ((m = /^(.+) meyvesini rafa taşı$/.exec(tr))) return 'Move the ' + nesne(m[1]) + ' to the shelf';
  if ((m = /^(\d+) (yıldız|fındık|gün üst üste|deney tamamlandı)$/.exec(tr))) {
    if (m[2] === 'gün üst üste') return adet(m[1], 'day') + ' in a row';
    if (m[2] === 'deney tamamlandı') return adet(m[1], 'experiment') + ' completed';
    return adet(m[1], m[2] === 'yıldız' ? 'star' : 'hazelnut');
  }
  if ((m = /^(.+), (\d+) çıkartma$/.exec(tr))) return ad(m[1]) + ', ' + adet(m[2], 'sticker');
  if ((m = /^(.+)(, (?:öğrenildi|şimdi|hazır|sıradaki iş|yakında|henüz kapalı))$/.exec(tr))) return ad(m[1]) + ad(m[2]);
  if ((m = /^(\d+): (öğrendi|sırada|henüz değil)$/.exec(tr))) return m[1] + ', ' + ad(m[2]);
  if ((m = /^(\d+) numaralı kutu$/.exec(tr))) return 'Box number ' + m[1];
  if ((m = /^(\d+) rakamının yolunu (?:parmağınla )?izle$/.exec(tr))) return 'Trace the number ' + m[1];
  if ((m = /^(.+) şeklini parmağınla çiz$/.exec(tr))) return 'Trace the ' + ad(m[1]);
  if ((m = /^Masaya bir (.+) koy$/.exec(tr))) return 'Put one ' + ad(m[1]) + ' on the table';
  if ((m = /^(.+) otobüse binsin$/.exec(tr))) return 'Let the ' + ad(m[1]) + ' get on the bus';
  if ((m = /^(.+), (\d+(?: \/ \d+)?)$/.exec(tr)) && ad(m[1]) !== m[1]) return ad(m[1]) + ', ' + m[2];
  if ((m = /^(\d+)\. meyveyi say$/.exec(tr))) return 'Count fruit ' + m[1];
  if ((m = /^(\d+)\. sıradaki (\d+)\. rayı çıkar$/.exec(tr))) return 'Remove track ' + m[2] + ' in row ' + m[1];
  if ((m = /^(\d+)\. sıra (\d+)\. boş bağlantı$/.exec(tr))) return 'Row ' + m[1] + ', empty slot ' + m[2];
  if ((m = /^(\d+) birimlik ray takıldı\.$/.exec(tr))) return 'Added a ' + m[1] + '-unit track.';
  if ((m = /^Matematik · (.+)$/.exec(tr))) return 'Math · ' + (/^\d+ yaş$/.test(m[1]) ? 'Age ' + parseInt(m[1]) : ad(m[1]));
  if ((m = /^1'den (\d+)'[a-z]+ kadar bütün sayıları öğrendi\.$/.exec(tr))) return 'Learned all the numbers from 1 to ' + m[1] + '.';
  if ((m = /^(\d+) sayı öğrendi\. Sırada (\d+) var\.$/.exec(tr))) return 'Learned ' + adet(m[1], 'number') + '. Next up is ' + m[2] + '.';
  if ((m = /^Ceren Öğretmen'le tanıştı\. Sırada (\d+) var\.$/.exec(tr))) return 'Met Ms. Ceren. Next up is ' + m[1] + '.';
  if ((m = /^Bitirdi · (yeni turlar|yeniden oynuyor) (\(\d+\/\d+\))$/.exec(tr))) return 'Complete · ' + (m[1] === 'yeni turlar' ? 'New rounds ' : 'Playing again ') + m[2];
  if ((m = /^(Bitirdi · )?(\d+(?: \/ \d+)?) tur$/.exec(tr))) return (m[1] ? 'Complete · ' : '') + m[2] + ' rounds';
  if ((m = /^(.+) dersini bitirdi$/.exec(tr))) return 'Completed ' + ad(m[1]);
  if ((m = /^Ceren'le (\d+)'[a-z]+ kadar saydı(?:\. Merdiven çıkarken birlikte sayın; (\d+)'\S+ çocuğunuz söylesin\.)?$/.exec(tr))) {
    return 'Counted to ' + m[1] + ' with Ms. Ceren' + (m[2] ? '. ' + merdiven(m[2]) : '');
  }
  if ((m = /^Merdiven çıkarken birlikte sayın; (\d+)'\S+ çocuğunuz söylesin\.$/.exec(tr))) return merdiven(m[1]);
  if ((m = /^Birkaç nesnenin kaç tane olduğunu saymadan, bir bakışta söylemek \((\d+)'[a-z]+ kadar(, beşli gruplarla)?\)\.$/.exec(tr))) {
    return 'Recognize up to ' + m[1] + ' objects at a glance without counting' + (m[2] ? ', in groups of five' : '') + '.';
  }

  // Deneyler, sesli maceralar ve okulun nesneye göre değişen yönergeleri.
  if ((m = /^(Oyun Odası|Mutfak|Bahçe|Çatı Katı) (\d+\/\d+)$/.exec(tr))) return ad(m[1]) + ' ' + m[2];
  if ((m = /^Tahminim: (.+)\. Gözlemim: (.+)\.$/.exec(tr))) return 'My guess: ' + gozlem(m[1]) + '. I saw: ' + gozlem(m[2]) + '.';
  if ((m = /^Tahminim: (.+)$/.exec(tr))) return 'My guess: ' + gozlem(m[1]);
  if ((m = /^(.+) için hedef$/.exec(tr))) return 'Target: ' + (etkinlikMetni(m[1]) ?? ad(m[1]));
  if ((m = /^(.+) kâğıt köprüyü kaldır$/.exec(tr))) return 'Remove the ' + nesne(m[1]) + ' paper bridge';
  if ((m = /^(.+) gıda boyasını damlat$/.exec(tr))) return 'Add a drop of ' + nesne(m[1]) + ' food coloring';
  if ((m = /^(.+) (şişe|boya)$/.exec(tr)) && ad(m[1]) !== m[1]) return ad(m[1]) + (m[2] === 'şişe' ? ' bottle' : ' paint');
  if ((m = /^(Kalp|Yıldız|Ay) çanı$/.exec(tr))) return ad(m[1]) + ' bell';
  if ((m = /^(Kalp|Yıldız|Ay) çanını çal$/.exec(tr))) return 'Ring the ' + nesne(m[1]) + ' bell';
  if ((m = /^(Davul|Marakas|Tef|Çan|Ksilofon|Flüt) (ekle|çal)$/.exec(tr))) return (m[2] === 'çal' ? 'Play the ' : 'Add ') + nesne(m[1]);
  if ((m = /^(Yavaş|Orta|Hızlı) tempo, değiştirmek için dokun$/.exec(tr))) return ad(m[1]) + ' tempo. Tap to change.';
  if ((m = /^(\d+)\. hareket(i kaldır)?, (.+)$/.exec(tr))) return (m[2] ? 'Remove move ' : 'Move ') + m[1] + ', ' + ad(m[3]);
  if ((m = /^İşaret (\d+): (.+)$/.exec(tr))) return 'Cue ' + m[1] + ', ' + ad(m[2]);
  if ((m = /^(Mino|Bulut), 10 üzerinden (\d+) puan$/.exec(tr))) return m[1] + ', ' + m[2] + ' out of 10';
  if ((m = /^(\d+) puan$/.exec(tr))) return adet(m[1], 'point');
  if ((m = /^(\d+)\. gün, (dans|şiir|şarkı) gösterisi, (\d+) puan$/.exec(tr))) {
    return 'Day ' + m[1] + ', ' + (m[2] === 'dans' ? 'dance' : m[2] === 'şiir' ? 'poetry' : 'singing') + ' show, ' + adet(m[3], 'point');
  }
  if ((m = /^(.+) bugün ne yapmak istiyor\?$/.exec(tr))) return 'What does ' + ad(m[1]) + ' want to do today?';
  if ((m = /^(.+) ile derse katıl$/.exec(tr))) return 'Join the lesson with ' + ad(m[1]);
  if ((m = /^(.+), sayfayı dinle$/.exec(tr))) return ad(m[1]) + '. Listen to this page.';
  if ((m = /^Hikâyenin (\d+)\. resmi$/.exec(tr))) return 'Story picture ' + m[1];
  if ((m = /^(.+) sayfası$/.exec(tr)) && ad(m[1]) !== m[1]) return ad(m[1]) + ' page';
  if ((m = /^(.+) siparişini tekrarlasın$/.exec(tr))) return 'Ask ' + m[1] + ' to repeat the order';
  if ((m = /^(.+) siparişini söylüyor$/.exec(tr))) return m[1] + ' is placing an order';
  if ((m = /^(.+) buket(e ekle|ten çıkar)$/.exec(tr))) return m[2] === 'e ekle' ? 'Add ' + nesne(m[1]) + ' to the bouquet' : 'Remove ' + nesne(m[1]) + ' from the bouquet';
  if ((m = /^(\d+) çiçek kartı$/.exec(tr))) return 'Card with ' + adet(m[1], 'flower');
  if ((m = /^Buketi (.+) için ver$/.exec(tr))) return 'Give the bouquet to ' + m[1];
  if ((m = /^(.+) için tabağı hazırla$/.exec(tr))) return 'Prepare a plate for ' + m[1];
  if ((m = /^(.+) geri al$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Take back the ' + nesne(m[1]);
  if ((m = /^(.+) al, arkadaşının tabağına koy$/.exec(tr))) return 'Put the ' + nesne(m[1]) + ' on your friend’s plate';
  if ((m = /^(.+) tepsiye geri koy$/.exec(tr))) return 'Put the ' + nesne(m[1]) + ' back on the tray';
  if ((m = /^(.+) (yeri|yuvası)$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Space for the ' + nesne(m[1]);
  if ((m = /^(.+) (?:parçasını )?(tak|yerleştir)$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Fit the ' + nesne(m[1]) + ' in place';
  if ((m = /^(.+) gövde boyası$/.exec(tr))) return ad(m[1]) + ' car paint';
  if ((m = /^(.+) boyayı sık$/.exec(tr))) return 'Squeeze out the ' + nesne(m[1]) + ' paint';
  if ((m = /^(.+), gözlemini dinle$/.exec(tr))) return ad(m[1]) + '. Listen to what you found.';
  if ((m = /^Deneyeceğin (.+)$/.exec(tr))) return 'Test the ' + nesne(m[1]);
  if ((m = /^Sudaki (.+)$/.exec(tr))) return ad(m[1]) + ' in the water';
  if ((m = /^(.+) suya bırak$/.exec(tr))) return 'Drop the ' + nesne(m[1]) + ' into the water';
  if ((m = /^(.+) damgasını bas$/.exec(tr))) return 'Use the ' + nesne(m[1]) + ' stamp';
  if ((m = /^(.+) kâğıt seç$/.exec(tr))) return 'Choose ' + nesne(m[1]) + ' paper';
  if ((m = /^(.+) (yarısı|parçası)$/.exec(tr)) && ad(m[1]) !== m[1]) return (m[2] === 'yarısı' ? 'Half of the ' : 'Piece of the ') + nesne(m[1]);
  if ((m = /^(Kelebek|Balık|Tavşan|Tırtıl) isteği$/.exec(tr))) return 'Wish: a ' + nesne(m[1]);
  if ((m = /^(.+) örneği$/.exec(tr)) && ad(m[1]) !== m[1]) return ad(m[1]) + ' example';
  if ((m = /^Asılı resim (\d+), büyüt$/.exec(tr))) return 'Enlarge picture ' + m[1];
  if ((m = /^(.+) kartına (.+) yaz$/.exec(tr))) return 'Write ' + m[2] + ' on the ' + nesne(m[1]) + ' card';
  if ((m = /^(.+) kalem$/.exec(tr)) && ad(m[1]) !== m[1]) return ad(m[1]) + ' pencil';
  if ((m = /^(.+) say (\d+)$/.exec(tr))) return 'Count ' + nesne(m[1]) + ' number ' + m[2];
  if ((m = /^(\d+) nokta$/.exec(tr))) return adet(m[1], 'dot');
  if ((m = /^(.+) dubası$/.exec(tr))) return ad(m[1]) + ' buoy';
  if ((m = /^Sıradaki duba, (.+)$/.exec(tr))) return 'Next buoy, ' + nesne(m[1]);
  if ((m = /^Parkur (\d+)(, kilitli|, yeni tur)?$/.exec(tr))) return 'Track ' + m[1] + (m[2] === ', kilitli' ? ', locked' : m[2] ? ', new round' : '');
  if ((m = /^Kayıt (\d+)$/.exec(tr))) return 'Recording ' + m[1];
  if ((m = /^Parça: (.+)$/.exec(tr))) return 'Part, ' + ad(m[1]);
  if ((m = /^Tahmin: (.+)$/.exec(tr))) return 'Guess, ' + ad(m[1]);
  if ((m = /^(.+) bardağı$/.exec(tr))) return ad(m[1]) + ' glass';
  if ((m = /^(.+): başla$/.exec(tr))) return 'Start ' + ad(m[1]);
  if ((m = /^(.+) deneyini dinle$/.exec(tr))) return 'Listen to ' + ad(m[1]);
  if ((m = /^Bu deneyi (\d+) kez yaptın$/.exec(tr))) return 'You tried this experiment ' + m[1] + ' times';
  if ((m = /^Orası (.+)!$/.exec(tr))) return 'That’s ' + ad(m[1]) + '!';
  if ((m = /^(.+) rafı$/.exec(tr))) return ad(m[1]) + ' shelf';
  if ((m = /^(.+) kartını oku$/.exec(tr))) return 'Read the ' + ad(m[1]) + ' card';
  if ((m = /^(.+) yazma kâğıdı$/.exec(tr))) return 'Practice writing ' + m[1];
  if ((m = /^(.+) sesiyle başlayan nesneyi seç$/.exec(tr))) return 'Choose the object that starts with ' + m[1];
  if ((m = /^(.+) sözcüğünü dinle$/.exec(tr))) return 'Listen to the word ' + ad(m[1]);
  if ((m = /^(?:Kendi yazdığın|Yazdığın) (.+)$/.exec(tr))) return 'Your ' + ad(m[1]);
  if ((m = /^(.+) yazılışı$/.exec(tr))) return 'How to write ' + m[1];
  if ((m = /^(.+) seç$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Choose ' + ad(m[1]);
  if ((m = /^(\d+) (cep|tabak), (\d+) dolu$/.exec(tr))) return adet(m[1], m[2] === 'cep' ? 'pocket' : 'plate') + ', ' + m[3] + ' full';
  if ((m = /^(\d+) (.+) olan tepsiyi dene$/.exec(tr))) return 'Try the tray with ' + adet(m[1], ad(m[2]).toLowerCase().replace('maracas', 'maraca'));
  if ((m = /^(.+) al$/.exec(tr)) && ad(m[1]) !== m[1]) return 'Pick up ' + ad(m[1]);
  if ((m = /^(.+) ile konuş$/.exec(tr))) return 'Talk to ' + m[1];
  if ((m = /^(.+) annene anlat$/.exec(tr))) return 'Tell Mom about ' + ad(m[1]);
  if ((m = /^(\d+)\. vuruşu değiştir$/.exec(tr))) return 'Change beat ' + m[1];
  if ((m = /^(\d+)\. yavru ördeği bul$/.exec(tr))) return 'Find duckling ' + m[1];
  if ((m = /^(\d+)\. fındık$/.exec(tr))) return 'Hazelnut ' + m[1];
  if ((m = /^(\d+)\. elmayı say$/.exec(tr))) return 'Count apple ' + m[1];
  if ((m = /^3 · Tebeşirle (\d+) Yaz$/.exec(tr))) return '3 · Write ' + m[1] + ' with Chalk';
  if ((m = /^(\d+)\. (Tahtada Ders|Elma Bahçesi|Piknik Masası|Saklı Fındıklar|Kek Fırını)$/.exec(tr))) return m[1] + '. ' + ad(m[2]);
  if ((m = /^(.+) deneyine git$/.exec(tr))) return 'Go to ' + (etkinlikMetni(m[1]) ?? ad(m[1])) + ' experiment';
  if ((m = /^([^:·]+)(: | · )(.+)$/.exec(tr)) && ad(m[1]) !== m[1] && ad(m[3]) !== m[3]) return ad(m[1]) + m[2] + ad(m[3]);
}
