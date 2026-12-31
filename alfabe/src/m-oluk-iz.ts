// Çekiş, iki uç konumu arasında boyutsuz olarak saklanır.
export function mIziOku(iz:unknown):number {
  return typeof iz==='number' && iz>=0 && iz<=1 ? iz : 0;
}

export function olukCek(ilk:number, dx:number, dy:number, yardim:boolean):number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || dy<.04) return ilk;
  if (Math.abs(dx) > dy*(yardim?1.5:1)+.13) return ilk;
  const konum=ilk+dy;
  return konum>=(yardim?.79:.93)?1:konum;
}

