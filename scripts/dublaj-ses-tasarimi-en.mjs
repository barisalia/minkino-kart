// Yalnız yeni İngilizce roller. Eski seslerin adı, modeli ve ayarları değiştirilmez.
import fs from 'node:fs';
import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
const roller={
  mutfak:{
    voiceName:'Minkino EN - Kitchen Guide',
    voiceDescription:'Native US English, neutral General American accent. A warm female cooking teacher in her early thirties with a clear, rounded mid-range voice and a smile you can hear. Calm and encouraging in a playful preschool cooking game. Conversational, easy to follow, with gently emphasized action words, unhurried pauses and crisp diction. Clean studio quality, close microphone, dry sound.',
    text:'Let’s make fruit crepes together! First, stir the batter until it looks smooth. Can you find the little red strawberries?'
  },
  pamuk:{
    voiceName:'Minkino EN - Pamuk',
    voiceDescription:'Native US English with a natural General American accent. A young adult female animation performer playing a curious fluffy talking kitten. Light, high, bright and sweet, with a tiny purring lilt. Expressive and bouncy but gentle, clear consonants and natural short pauses. Friendly animated comedy, clean studio quality, close microphone.',
    text:'Oh, that tickles my nose! I can breathe so much better now. My scarf feels so warm and cozy, I could just curl up and purr!'
  }
};
const [is,...secimler]=process.argv.slice(2);
const klasor='output/dil-ses/tasarim';
const dosya='content/ingilizce-sesler.json';
const oku=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hazir=fs.existsSync(dosya)?oku(dosya):{};
if(!['onizle','kaydet'].includes(is)||secimler.length!==2)throw Error('onizle mutfak pamuk veya kaydet mutfak=1 pamuk=2');
process.loadEnvFile('.env');
const client=new ElevenLabsClient();
const ayar={maxRetries:0,timeoutInSeconds:100};
const hata=e=>{throw Error('ElevenLabs '+(e.statusCode??e.name)+' '+String(e.body?.detail?.status??'').replace(/[^a-z_]/gi,'').slice(0,50));};
const kota=await client.user.subscription.get(ayar).catch(hata);
const bakiye=kota.characterLimit-kota.characterCount;
console.log('Başlangıç',bakiye,'boş yuva',kota.voiceLimit-kota.voiceSlotsUsed);
if(!(bakiye>1500&&kota.voiceLimit-kota.voiceSlotsUsed>=Object.keys(roller).filter(k=>!hazir[k]).length))throw Error('Kota veya yuva yetersiz.');
fs.mkdirSync(klasor,{recursive:true});
for(const secim of secimler){
  const [rol,sec]=secim.split('=');
  if(!(Object.hasOwn(roller,rol)))throw Error('Rol tanımsız.');
  if(hazir[rol])continue;
  const {voiceName,voiceDescription,text}=roller[rol],p=klasor+'/'+rol;
  if(is==='onizle'){
    if(fs.existsSync(p+'.json'))continue;
    if(text.length>135||text.length<100)throw Error('Deneme metnini düzelt.');
    const {previews}=await client.textToVoice.design({voiceDescription,text,modelId:'eleven_ttv_v3',outputFormat:'mp3_44100_128'},ayar).catch(hata);
    fs.writeFileSync(p+'.json',JSON.stringify(previews.map(x=>x.generatedVoiceId)),{flag:'wx'});
    for(const [i,x] of previews.entries()){
      fs.writeFileSync(p+'-'+(i+1)+'.mp3',Buffer.from(x.audioBase64,'base64'),{flag:'wx'});
      console.log(rol,i+1,x.durationSecs,x.language);
    }
  }else{
    const generatedVoiceId=oku(p+'.json')[Number(sec)-1];
    if(!generatedVoiceId)throw Error('Önizleme seçilmedi.');
    const {voiceId}=await client.textToVoice.create({voiceName,voiceDescription,generatedVoiceId,labels:{language:'en',accent:'American'}},ayar).catch(hata);
    if(!voiceId)throw Error('Yeni kimlik dönmedi.');
    hazir[rol]=voiceId;
    fs.writeFileSync(dosya,JSON.stringify(hazir,null,2)+'\n');
    console.log(rol,'kaydedildi');
  }
}
