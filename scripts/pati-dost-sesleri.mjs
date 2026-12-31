// Minik Dostlarım: gülme, mırlama, esneme, nefes ve hapşırık kayıtları (ElevenLabs Sound Effects).
// PowerShell: . ./scripts/elevenlabs-ortam.ps1; node scripts/pati-dost-sesleri.mjs uret <hamKlasor> [ad ...]
// Sonra anahtarsız: node scripts/pati-dost-sesleri.mjs isle <hamKlasor>   → assets/pati-yeni/ses/*.mp3 + ölçüm tablosu
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
// Tarifler gerçek yavru hayvan sesidir: "cartoon", "giggle", "voice", "achoo" yazılmaz, insan taklidi çıkar.
const sesler={ // [sevinç, huzur, esneme, hapşırık]
 kopek:['happy excited puppy, two quick soft playful yips with light panting','sleepy puppy, one long contented soft sigh through the nose with a tiny low grumble','puppy yawning, one short high whine sliding down as the mouth opens','puppy sneezing once, short wet snort through the nose'],
 kedi:['tiny kitten playing, two short bright chirping trills','small kitten purring steadily, close and soft','kitten yawning, one tiny squeaky breathy mew fading out','kitten sneezing once, tiny quick tss through the nose'],
 tavsan:['happy baby rabbit, a run of five quick soft little honking grunts, continuous','content baby rabbit softly grinding its teeth, gentle quiet tooth purr','baby rabbit yawning, one tiny soft breathy squeak','baby rabbit sneezing once, tiny quick puff of air through the nose'],
 hamster:['happy baby hamster, three tiny very high quick squeaks','content hamster, soft tiny quiet chattering and nibbling','tiny baby mouse, one long thin very high-pitched soft squeak sliding down','hamster sneezing once, extremely tiny short high tick of air'],
 kus:['happy budgerigar parakeet, quick cheerful warbling chirps','sleepy budgerigar parakeet, soft quiet beak grinding and low warble','budgerigar parakeet, one soft sleepy falling chirp','budgerigar parakeet sneezing once, tiny dry click of air'],
 civciv:['happy newborn chick, three quick bright peeps','sleepy newborn chick under a warm wing, soft low trembling trill','newborn chick, one long soft sleepy peep falling in pitch','newborn chick sneezing once, one tiny sharp chip of air'],
 ordek:['happy baby duckling, quick cheerful whistling peeps','sleepy baby duckling, soft low murmuring peeps','baby duckling, one long soft sleepy whistle falling in pitch','baby duckling sneezing once, short wet puff through the beak'],
 kirpi:['happy baby hedgehog, quick little snuffling and soft chirps','content hedgehog, soft slow snuffling purr','hedgehog yawning, one small soft breathy squeak','hedgehog sneezing once, short sharp puff and snuffle'],
 kaplumbaga:['large tortoise, two short deep low throaty grunts','tortoise, one slow long soft breath out through the nose','tortoise opening its mouth, one slow soft low creaky breath','tortoise sneezing once, short dry low puff of air'],
 geko:['small gecko lizard, three quick bright chirping clicks','small gecko lizard, soft slow quiet clicking','small gecko lizard, one soft slow falling croak','small gecko lizard sneezing once, tiny dry puff of air'],
 balik:['underwater, a quick happy burst of round bubbles rising','underwater, soft slow gentle bubbles gurgling','underwater, one big slow lazy bubble rising and stretching','underwater, a sudden splashy burst of many small bubbles rushing out, lasting half a second'],
 beta:['underwater, a quick light trickle of tiny high bubbles','underwater, very soft tiny fizzing bubbles','underwater, one small slow wobbling bubble rising','underwater, one tiny quick bubble pop'],
};
const sureler={gul:1.2,miril:1.3,esne:1.2,hapsu:.7};
const L={};
for(const [t,d] of Object.entries(sesler))Object.entries(sureler).forEach(([i,s],n)=>{L[`${t}-${i}`]=[d[n],s];});
L['nefes-kalin']=['puppy sniffing in quickly through the nose, two short sniffs',.6];
L['nefes-ince']=['tiny baby hamster sniffing quickly, two very small light sniffs',.6];
const [,,is,ham,...istenen]=process.argv;
if(is==='uret'){
 if(!process.env.ELEVENLABS_API_KEY)throw new Error('anahtar yok');
 fs.mkdirSync(ham,{recursive:true});let sn=0;
 for(const [ad,[metin,sure]] of Object.entries(L)){
  const f=path.join(ham,ad+'.mp3');
  if(istenen.length?!istenen.includes(ad):fs.existsSync(f))continue;
  const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({text:'Real close-up wildlife recording: '+metin+'. Animal sound only, no human, no person, no speech, no music, clean and quiet background',duration_seconds:sure,prompt_influence:.7})});
  if(!r.ok)throw new Error(ad+' HTTP '+r.status+' '+(await r.text()).slice(0,200));
  fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));sn+=sure;process.stdout.write(ad+' ');
 }
 console.log('\n'+sn.toFixed(1)+' sn, yaklaşık '+Math.round(sn*40)+' kredi');
}else{
 const cik='assets/pati-yeni/ses';fs.mkdirSync(cik,{recursive:true});
 const oku=(f,ham=false)=>{const b=execFileSync(ffmpeg,['-v','error','-i',f,...(ham?['-af','pan=mono|c0=.5*c0+.5*c1']:[]),'-ar','44100','-f','f32le','-'],{maxBuffer:1e8});return new Float32Array(b.buffer,b.byteOffset,b.length/4).slice();};
 const HZ=44100,P=441; // 10 ms
 const zarf=v=>{const o=[];for(let i=0;i+P<=v.length;i+=P){let t=0;for(let k=0;k<P;k++)t+=v[i+k]**2;o.push(Math.sqrt(t/P));}return o;};
 // Sesin ağırlık merkezi: ince mi kalın mı duyulduğunu sayıyla söyler (sıfır geçişi).
 const incelik=v=>{let n=0;for(let i=1;i<v.length;i++)if(v[i-1]<0!==v[i]<0)n++;return Math.round(n/2/(v.length/HZ));};
 const rapor=[];
 for(const ad of Object.keys(L)){
  const f=path.join(ham,ad+'.mp3');if(!fs.existsSync(f)){rapor.push({ad,sorun:'ham yok'});continue;}
  let v=oku(f,true);const hamTepe=v.reduce((a,x)=>Math.max(a,Math.abs(x)),0);
  const z=zarf(v),tz=Math.max(...z),esik=Math.max(.004,tz*.06);
  const bas=z.findIndex(x=>x>esik);let son=z.length-1;while(son>bas&&z[son]<=esik)son--;
  v=v.slice(Math.max(0,(bas-1)*P),Math.min(v.length,(son+3)*P));
  // Kırpılmış dalgada örnekler tavanda yığılır (doğal sinüste oran .79; temiz seste çok altında kalır).
  let ust=0,alt=0;for(const x of v){const b=Math.abs(x)/hamTepe;if(b>.96)ust++;else if(b>.8)alt++;}
  const yigilma=+(ust/(alt+1)).toFixed(2);
  let t=0,n=0,tepe=0;for(const x of v){const b=Math.abs(x);tepe=Math.max(tepe,b);if(b>.01*hamTepe){t+=x*x;n++;}}
  const hedef=ad.endsWith('miril')?.085:ad.startsWith('nefes')?.06:.11,k=Math.min(hedef/Math.sqrt(t/Math.max(1,n)),.8/tepe);
  const g1=Math.round(HZ*.006),g2=Math.round(HZ*.05);
  v=v.map((x,i)=>x*k*Math.min(1,i/g1,(v.length-1-i)/g2));
  const d=path.join(cik,ad+'.mp3');
  execFileSync(ffmpeg,['-v','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','64k',d],{input:Buffer.from(v.buffer,v.byteOffset,v.byteLength)});
  // Biten dosya yeniden ölçülür.
  const s=oku(d),zs=zarf(s);let rt=0,rn=0,rp=0;for(const x of s){const b=Math.abs(x);rp=Math.max(rp,b);if(b>.01){rt+=x*x;rn++;}}
  let sess=0,enS=0;for(const x of zs.slice(3,-4)){sess=x<.006?sess+1:0;enS=Math.max(enS,sess);}
  rapor.push({ad,sn:+(s.length/HZ).toFixed(2),guc:+Math.sqrt(rt/rn).toFixed(3),tepe:+rp.toFixed(2),bosluk_ms:enS*10,ilk_ms:zs.findIndex(x=>x>.01)*10,yigilma,incelik:incelik(v),kb:Math.round(fs.statSync(d).size/1024)});
 }
 console.table(rapor);fs.writeFileSync(path.join(ham,'olcum.json'),JSON.stringify(rapor));
}
