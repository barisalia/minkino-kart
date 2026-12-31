// Son oynanan tur saklanır: oyun her açılışta ve her "bir daha"da sıradaki takımla başlar. Kayıt yoksa ya da bozuksa baştan başlar.
const KEY='minkino-yeni-matematik-tur'
export function nextTurn(name,count){
 let all={}
 try{
  const read=JSON.parse(localStorage.getItem(KEY))
  if(read&&typeof read==='object'&&!Array.isArray(read))all=read
 }catch{}
 const last=all[name], turn=Number.isInteger(last)&&last>=0&&last<count?(last+1)%count:0
 try{localStorage.setItem(KEY,JSON.stringify({...all,[name]:turn}))}catch{}
 return turn
}
