// Her parça için tür ve ilk açı. Önceden takılmış parça hareket etmez.
export function kopruPlani(big){
 const L='yarim-sol',R='yarim-sag'
 const K='b-kare',D='b-dikdortgen',T='b-ucgen'
 const taban=[D,0,70,0],cati=[[T,-70,-70,270],[T,70,-70,0]]
 const ev=[taban,...cati]
 const ikiKare=y=>[[K,-70,y,0],[K,70,y,0]]
 const tek=kind=>[[kind,0,0,0]]
 const yarim=[[L,-62.5,0,0],[R,62.5,0,0]]
 return [
  {hole:'daire',slots:tek('daire'),rack:['ucgen','daire','kare'],soz:'basla'},
  {hole:'kare',slots:tek('kare'),rack:['kare','dikdortgen','daire'],soz:'basla'},
  {hole:'ucgen',slots:tek('ucgen'),rack:['daire','kare','ucgen'],soz:'basla'},
  {hole:'dikdortgen',slots:tek('dikdortgen'),rack:[['dikdortgen',90]],turn:true,soz:'dondur'},
  {hole:'ucgen',slots:tek('ucgen'),rack:[['ucgen',180]],turn:true,soz:'dondur'},
  {hole:'kare',slots:yarim,rack:['daire',R,'ucgen'],sabit:[0]},
  {hole:'kare',slots:yarim,rack:[R,'dikdortgen',L],soz:'yarim'},
  {hole:'dikdortgen',slots:ikiKare(0),rack:[K,T,K],cift:true},
  {hole:'ev',slots:ev,rack:big?[[T,90],K,[T,180]]:[[T,270],T],sabit:[0],rotate:true},
  {hole:'tekne',slots:[[D,0,0,0],[T,-210,0,180],[T,210,0,90]],rack:big?[K,T,[D,90],[T,270]]:[[T,90],D,[T,180]],rotate:true,soz:'tekne'},
  {hole:'ev',slots:ev,rack:big?[T,T,[D,90],K]:[[T,270],T,K],sabit:big?[]:[0],rotate:true,soz:big?'ev':null},
  {hole:'ev',slots:[...ikiKare(70),...cati],rack:big?[[T,90],K,[T,180],K,T]:[T,K,[T,270],K],rotate:true,soz:'baska'}
 ]
}
