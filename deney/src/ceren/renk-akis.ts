// Düz duvarlı küçük bardak. Sıvı yüzeyi dünya koordinatında yatay
// kalır. Sağ dudak seviyesine ulaşınca dışa akar, sonra taban görünür.
// x ve y cam içindeki genişlik ve yükseklik oranları.
const sinir=(x:number)=>Math.max(0,Math.min(1,x));
export function siviKesiti(derece:number,en:number,boy:number){
  // Camın maskesinde üst ve alt elips boşlukları çıkınca net boyanın payı.
  const doluluk=.64;
  if(derece>=90)return {sol:1,sag:0,taban:1,kalan:0};
  const m=Math.tan(derece*Math.PI/180)*en/boy;
  const sag=Math.max(0,1-doluluk-m/2);
  const sol=sinir(sag+m);
  const taban=m>1?1-1/m:0;
  const kalan=sag>0?1:sinir((m<=1?1-m/2:.5/m)/doluluk);
  return {sol,sag,taban,kalan};
}
