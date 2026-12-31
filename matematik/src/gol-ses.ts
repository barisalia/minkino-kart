import { baglam, efektCikisi, muzikCikisi } from '../../src/audio/motor';
import type { Solist } from './gol-ritim';

// Üç ayrı tını aynı pentatonik dizide. Ritmik eşlik ve oyuncu sesleri ayrı veli ayarlarına bağlı.
const akort:Record<Solist,number>={kurbaga:60,ordek:64,baykus:67};
type Renk='su'|'tahta'|'duet'|'bas'|'cik'|'alkis';
export function golSesi() {
  const canli=new Set<OscillatorNode>();
  let son=0;
  function ses(renk:Renk,midi:number,gecikme:number,sure:number,guc:number,eslik=false) {
    const ctx=baglam(), c=eslik?muzikCikisi():efektCikisi();
    if(!ctx||!c||canli.size>48)return;
    const t=ctx.currentTime+gecikme,hz=440*2**((midi-69)/12);
    const ton=ctx.createOscillator(),zarf=ctx.createGain();
    ton.type=renk==='tahta'||renk==='cik'?'triangle':'sine';
    const f=ton.frequency;
    if(renk==='su'){
      f.setValueAtTime(hz*.61,t);f.exponentialRampToValueAtTime(hz*1.07,t+.044);
      f.exponentialRampToValueAtTime(hz,t+.077);
    }else if(renk==='cik'){
      f.setValueAtTime(hz*.96,t);f.exponentialRampToValueAtTime(hz*1.09,t+.032);
      f.exponentialRampToValueAtTime(hz,t+.079);
    }else if(renk==='duet'){
      f.setValueAtTime(hz*1.13,t);f.exponentialRampToValueAtTime(hz,t+.073);
    }else if(renk==='alkis'){
      f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(hz*.29,t+.099);
    }else f.setValueAtTime(hz,t);
    const a=renk==='duet'?.031:.007;
    zarf.gain.setValueAtTime(.00001,t);
    zarf.gain.exponentialRampToValueAtTime(guc,t+a);
    zarf.gain.exponentialRampToValueAtTime(guc*.45,t+sure*.47);
    zarf.gain.exponentialRampToValueAtTime(.00001,t+sure);
    ton.connect(zarf);zarf.connect(c);canli.add(ton);
    ton.onended=()=>{canli.delete(ton);ton.disconnect();zarf.disconnect();};
    ton.start(t);ton.stop(t+sure+.01);
  }
  function soyle(kim:Solist,nota=akort[kim],hafif=false){
    const g=hafif?.45:1;
    if(kim==='kurbaga'){
      ses('su',nota,0,.32,.19*g);ses('tahta',nota-12,0,.19,.092*g);
      ses('su',nota+12,.035,.168,.045*g);
    }else if(kim==='ordek'){
      ses('cik',nota+12,0,.16,.096*g);ses('cik',nota+12,.109,.188,.083*g);
      ses('tahta',nota,0,.28,.09*g);
    }else{
      ses('duet',nota,0,.39,.17*g);ses('duet',nota+12,.014,.35,.049*g);
      ses('duet',nota-12,0,.378,.079*g);
    }
  }
  function ritim(i:number){
    const ctx=baglam(); if(!ctx)return;
    if(ctx.currentTime<son)return;
    son=ctx.currentTime+.105;
    ses('bas',i%2?43:48,0,.32,.14,true);
    ses('alkis',i%2?73:51,0,.13,.055,true);
    ses('tahta',i%2?74:72,.14,.12,.037,true);
  }
  function armoni(k:Solist,i:number){
    const n=akort[k];
    ses('tahta',n+12,.08,.25,.058,true);
    ses('duet',i%2?55:60,.13,.28,.049,true);
    ses('su',i%2?74:72,.22,.19,.049,true);
  }
  function vurgu(k:Solist){
    ses('tahta',akort[k]+12,.1,.18,.065);
  }
  function zil(){
    ses('bas',76,0,.51,.115);
    ses('bas',88,0,.23,.04);
    ses('tahta',95,0,.127,.024);
  }
  function bitir(){
    [60,64,67,72].forEach((n,i)=>ses('tahta',n,i*.081,.4,.083));
    ses('bas',48,.23,.48,.12,true);
  }
  function dur() {
    for(const ton of canli) {ton.stop();ton.disconnect();}
    canli.clear();son=0;
  }
  return {soyle,ritim,bitir,dur,armoni,vurgu,zil};
}

