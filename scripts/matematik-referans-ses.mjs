// Mino'nun Bahçe Sineması: replikler.md tablosundaki cümleleri Ceren'in sesiyle kaydeder (tr + en).
// Yalnız metni değişen ya da eksik olanı üretir.  . ./scripts/elevenlabs-ortam.ps1; node scripts/matematik-referans-ses.mjs [--yeniden tr/ad,en/ad]
import fs from 'node:fs'; import path from 'node:path';
const kok='matematik/referans', izYolu=kok+'/ses/metinler.json', oku=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const id0=oku('content/film2/sesler.json').sesler[oku('content/kitap-ses.json').kimler.ogretmen.ses]; const id=oku('content/elevenlabs-hesap.json').esleme[id0]??id0;
const iz=fs.existsSync(izYolu)?oku(izYolu):{}; const y=process.argv.indexOf('--yeniden'); for(const k of y<0?[]:process.argv[y+1].split(',')) delete iz[k];
const satir=fs.readFileSync(kok+'/replikler.md','utf8').split(/\r?\n/).map(s=>/^\|\s*([\w-]+)\.mp3\s*\|[^|]*\|([^|]+)\|([^|]+)\|/.exec(s)).filter(Boolean);
let n=0; for(const [,ad,tr,en] of satir) for(const [dil,metin] of [['tr',tr.trim()],['en',en.trim()]]){ const k=dil+'/'+ad, f=`${kok}/ses/${k}.mp3`; if(iz[k]===metin&&fs.existsSync(f)) continue;
 const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`,{method:'POST',headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({text:metin,model_id:'eleven_v4',language_code:dil,voice_settings:{stability:.5,similarity_boost:.8,style:.4,use_speaker_boost:true}})});
 if(!r.ok) throw new Error('ElevenLabs '+r.status+' '+(await r.text()).replaceAll(id,'<ses>').slice(0,200)); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,Buffer.from(await r.arrayBuffer())); iz[k]=metin; fs.writeFileSync(izYolu,JSON.stringify(iz,null,1)); n++; console.log(k); }
console.log(n,'yeni kayıt,',satir.length,'cümle');
