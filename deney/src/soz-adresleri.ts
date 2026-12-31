// Paketlenmiş uygulamada Vite'ın ürettiği adresler tek modülde.
// Dosyaları ancak ilk Türkçe konuşma istendiğinde çöz.
export const adresler = import.meta.glob<string>([
  '../../assets/deney/{maceralar,ceren,defter}/ses/*.mp3',
  '../../assets/deney/ses/*.mp3',
  '../../assets/deney/parkur/ses/c-bilim-*.mp3',
], {eager:true, query:'?url', import:'default'});
