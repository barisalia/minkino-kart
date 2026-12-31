export type Taraf='sol'|'sag';
// Anahtar ekrandaki pati, değer pabucun burnunun baktığı yön.
export type Pabuclar=Partial<Record<Taraf,Taraf>>;
export const obur=(yer:Taraf):Taraf=>yer==='sol'?'sag':'sol';
export const ters=(p:Pabuclar)=>p.sol==='sag'||p.sag==='sol';
export const giyindi=(p:Pabuclar)=>p.sol==='sol'&&p.sag==='sag';

export function pabucOku(veri:unknown):Pabuclar|undefined {
  if(!veri||typeof veri!=='object')return;
  const p:Pabuclar={};
  for(const yer of ['sol','sag'] as const){
    const yon=(veri as Pabuclar)[yer];
    if(yon==='sol'||yon==='sag')p[yer]=yon;
  }
  if(p.sag===p.sol)delete p.sag;
  return p;
}

export function giy(p:Pabuclar,yon:Taraf,yer:Taraf):Pabuclar {
  if(p[yer]===yon)return p;
  const diger=obur(yer);
  // Tek ters pabucu da, burun buruna gelmiş çifti de elle düzeltebilir.
  if(p[diger]===yon)return p[yer]?{[yer]:yon,[diger]:p[yer]}:{[yer]:yon};
  if(p[yer])return p;
  return {...p,[yer]:yon};
}
