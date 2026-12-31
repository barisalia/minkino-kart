export const agirlik={lokum:1,mila:1,zipzip:2,mino:2,kino:2,bulut:3,dede:4,babaanne:4}
export function denge(small,guest,...rest){return {small,guest,rest,is:'gel'}}
export function uc(small,target,cap,...aday){
 const guest=aday.pop()
 return {small,target,cap,rest:aday,guest,is:'uc'}
}
export const oyunlar=[
 denge('lokum','dede','zipzip','bulut'),
 denge('mila','babaanne','lokum','zipzip','mino'),
 denge('mila','dede','lokum','mino','bulut'),
 uc('mila','kum',1,'lokum','zipzip','bulut'),
 uc('lokum','kaydirak',1,'mino','bulut','dede'),
 uc('mila','yuva',1,'lokum','mino','bulut','dede'),
 {...denge('lokum','dede','mino','zipzip','bulut'),kino:true},
 uc('lokum','kaydirak',2,'mila','mino','bulut'),
 uc('lokum','yuva',2,'mila','mino','zipzip','bulut'),
 uc('mila','bulut',2,'lokum','mino','bulut','babaanne'),
 {is:'beraber',small:'lokum',guest:'dede',rest:['mila','zipzip','mino']},
 [
  {...denge('lokum','dede','mino','zipzip','bulut'),kino:true},
  uc('lokum','kaydirak',2,'mino','zipzip','bulut'),
  {is:'beraber',small:'lokum',guest:'dede',rest:['mino','zipzip','bulut']}
 ]
]
/** Fark uçanı nereye atar. */
export const varis=d=>d<1?'esit':['kum','kaydirak','yuva','bulut'][Math.min(d,4)-1]
// İngilizce akış: her sette önce denge, sonra uçuş, en sonda hep beraber.
// small: havada kalan ve uçan · guest: ağır misafir · rest: kaldırımdakiler · target: uçmak istediği yer.
export const ingilizce={
 buyuk:[
  {small:'lokum',guest:'dede',rest:['mila','zipzip','mino'],target:'yuva'},
  {small:'mila',guest:'babaanne',rest:['lokum','zipzip','mino'],target:'bulut'},
  {small:'lokum',guest:'dede',rest:['zipzip','mino','bulut'],target:'kaydirak',kino:true}
 ],
 kucuk:[
  {small:'lokum',guest:'dede',rest:['zipzip','bulut'],target:'kaydirak',guestRides:true},
  {small:'mila',guest:'babaanne',rest:['lokum','zipzip','mino'],target:'kum'},
  {small:'mila',guest:'dede',rest:['lokum','zipzip','mino'],target:'yuva'}
 ]
}
