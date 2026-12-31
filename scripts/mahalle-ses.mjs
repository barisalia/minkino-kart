// Mahalle Hat 1 sesleri: ekip/uygulama/CLAUDE-MATEMATIK-KALITE-VE-SES.md tablosu A. Yeni hesapta olmayan klonlar: duru->ceren, babaanne->anne, arda->baba.
import fs from 'node:fs'; import path from 'node:path';
const oku=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const sesler=oku('content/film2/sesler.json').sesler, hesap=oku('content/elevenlabs-hesap.json'), ceren=oku('content/kitap-ses.json').kimler.ogretmen.ses;
const harita={duru:'CEREN',ceren:'CEREN',babaanne:'anne',arda:'baba',dede:'baba',zipzip:'zipzip-erkek'};
const bul=ad=>{ad=harita[ad]??ad; if(ad==='CEREN') ad=ceren; if(ad==='pamuk'){return JSON.stringify(hesap).match(/(\w{20}) \(Pamuk/)[1]} const a=sesler[ad]; if(!a) throw new Error('ses yok '+ad); return hesap.esleme[a]??a};
const md=fs.readFileSync('ekip/uygulama/CLAUDE-MATEMATIK-KALITE-VE-SES.md','utf8');
const satir=[...md.matchAll(/^\| `(\w+)` \| (\w+) \| (.+?) \| (.+?) \|$/gm)];
const izYolu='matematik/mahalle/ses/metinler.json', iz=fs.existsSync(izYolu)?oku(izYolu):{}; let n=0;
for(const [,ad,kim,tr,en] of satir) for(const [dil,metin] of [['tr',tr],['en',en]]){ const k=dil+'/'+ad, f=`matematik/mahalle/ses/${k}.mp3`; if(iz[k]===metin&&fs.existsSync(f)) continue;
 const id=bul(kim); const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`,{method:'POST',headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({text:metin,model_id:'eleven_v4',language_code:dil,voice_settings:{stability:.5,similarity_boost:.8,style:.4,use_speaker_boost:true}})});
 if(!r.ok) throw new Error(k+' ElevenLabs '+r.status+' '+(await r.text()).replaceAll(id,'<ses>').slice(0,200)); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,Buffer.from(await r.arrayBuffer())); iz[k]=metin; fs.writeFileSync(izYolu,JSON.stringify(iz,null,1)); n++; }
console.log(n,'yeni kayıt,',satir.length,'satır');
