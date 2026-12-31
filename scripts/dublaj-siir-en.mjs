// Okul gösterisi ve evdeki tekrar için, aynı 64 vuruşluk zaman çizelgesi.
// Önce "node scripts/dublaj-en.mjs oyun-hazirlik" ile eksikleri kontrol edin.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import ffmpeg from 'ffmpeg-static';
import {execFileSync} from 'node:child_process';
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sahne=process.argv.includes('--sahne');
const dizeler=json('hazirlik/src/'+(sahne?'sahne':'siir')+'-en.json');
const sesler=json('public/ses/en/manifest.json').oyunlar;
const ff=(args,input)=>execFileSync(ffmpeg,['-v','error',...args],{windowsHide:true,input,maxBuffer:10e6});
const tur=['-ar','44100','-ac','1','-f','s16le'];
const bayt=ms=>2*Math.round(ms*44.1);
const siir=Buffer.alloc(bayt(40000));
const iz={kino:'',zip:'',adimMs:80};
const etkin=new Array(500).fill('');
const kisalt=pcm=>{
  let ilk=0,son=pcm.length;
  while(ilk<son&&Math.abs(pcm.readInt16LE(ilk))<130)ilk+=2;
  while(son>ilk&&Math.abs(pcm.readInt16LE(son-2))<130)son-=2;
  return pcm.subarray(Math.max(0,ilk-bayt(55)),son+bayt(105));
};
for(const [i,{kim,metin,ms}] of dizeler.entries()){
  const dosya=sesler['hazirlik/'+kim].dosyalar[metin];
  assert.ok(dosya,metin);
  let ses=kisalt(ff(['-i','public/ses/en/'+dosya,...tur,'pipe:1']));
  const bitis=sahne?ms+4320:i%2===0?dizeler[i+1].ms-220:Math.floor(ms/10000)*10000+6380;
  const tempo=ses.length/bayt(bitis-ms);
  console.log(kim,ms,Math.round(ses.length/88.2),'ms',tempo.toFixed(2));
  assert.ok(tempo<1.25&&ses.length>bayt(320),'Dizeyi dinleyin ve süreyi düzeltin: '+metin);
  if(tempo>1)ses=ff([...tur,'-i','pipe:0','-af','atempo='+tempo.toFixed(4),...tur,'pipe:1'],ses);
  assert.ok(ms+ses.length/88.2<bitis+80);
  ses.copy(siir,bayt(ms));
  for(let j=Math.floor(ms/80);j<Math.ceil((ms+ses.length/88.2)/80);j++)etkin[j]=kim==='kino'?'kino':'zip';
}
for(let j=0;j<500;j++){
  let guc=0;
  for(let p=bayt(j*80);p<bayt((j+1)*80);p+=2)guc+=siir.readInt16LE(p)**2;
  const rms=Math.sqrt(guc/3528);
  for(const k of ['kino','zip'])iz[k]+=etkin[j]!==k||rms<145?'0':rms<1900?'1':'2';
}
for(const k of sahne?['kino']:['kino','zip'])assert.ok(iz[k].includes('2')&&iz[k].length===500);
const cikti='assets/hazirlik/gosteri-muzik/'+(sahne?'kino-sahne-vokal':'cebimdeki-tohum')+'-en.flac';
ff([...tur,'-i','pipe:0','-c:a','flac','-y',cikti],siir);
assert.ok(ff(['-i',cikti,...tur,'pipe:1']).equals(siir));
const ad=sahne?'sahne-vokal-ritmi':'siir-agiz';
fs.writeFileSync('hazirlik/src/'+ad+'-en.json',JSON.stringify(sahne?{adimMs:80,pozlar:iz.kino}:iz)+'\n');
ff([...tur,'-i','pipe:0','-b:a','128k','-y','output/dil-ses/'+(sahne?'Curtain-Up':'A-Seed-in-My-Pocket')+'.mp3'],siir);
