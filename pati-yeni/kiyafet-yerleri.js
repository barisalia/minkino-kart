// Çizilmiş kıyafetlerin gövde üstündeki yeri: [sol, üst, en, boy], gövde çiziminin yüzdesi. Boyunluklar her dostun çenesinin
// altına ölçülerek kondu; üst kenarları başın arkasında kalır.
const yerler={
 'kopek-0-fular':[20.8,29.8,66,46.1],'kopek-1-fular':[28.0,19.6,49.8,36.7],'kopek-2-fular':[26.3,22.9,51.7,34.8],'kopek-3-fular':[8.8,16.0,66,66.3],'kopek-4-fular':[19.4,5.8,48,41.6],'kopek-5-fular':[10.1,8.6,48,26.4],
 'kedi-0-fular':[21.9,27.8,34.9,26.1],'kedi-1-fular':[30.7,15.3,34,22.2],'kedi-2-fular':[22.2,22.5,43.5,34.3],'kedi-3-fular':[22.4,36.5,41.9,23.6],'kedi-4-fular':[46.0,24.2,44,30.7],'kedi-5-fular':[26.9,25.7,34,20.3],
 'tavsan-0-fular':[15.0,17.3,56,48.6],'tavsan-1-fular':[24.3,0.1,42,33.3],'tavsan-2-fular':[43.0,1.8,42,31.7],'tavsan-3-fular':[36.0,13.4,56,44.7],'tavsan-4-fular':[36.4,8.4,47.2,36.8],'tavsan-5-fular':[31.9,0.1,42,28.6],
 'kus-0-atki':[25.1,27.0,37.4,28.4],'kus-1-atki':[15.1,6.4,30,27.8],'kus-2-atki':[36.9,9.6,31.5,23.7],'kus-3-atki':[16.4,6.6,30,26.0],'kus-4-atki':[25.0,5.7,31.1,24.3],'kus-5-atki':[25.6,4.0,30,21.8],
 'ordek-0-atki':[46.5,17.9,38.9,35.5],'ordek-1-atki':[42.0,6.8,40,26.1],'ordek-2-atki':[46.2,7.8,31.6,21.0],'ordek-3-atki':[40.0,8.6,40,27.2],'ordek-4-atki':[55.0,7.4,30,22.8],'ordek-5-atki':[46.5,8.7,31.1,21.3],
 'civciv-0-atki':[22.6,27.4,40,23.4],'civciv-1-atki':[22.6,27.4,40,23.4],'civciv-2-atki':[22.6,27.4,40,23.4],
 'kaplumbaga-0-imza':[6.0,37.6,32,33.5],'kaplumbaga-1-imza':[6.0,37.6,32,33.5],'kaplumbaga-2-imza':[6.0,37.6,32,33.5],
 'kaplumbaga-0-fular':[8.0,40.7,28,26.5],'kaplumbaga-1-fular':[8.0,40.7,28,26.5],'kaplumbaga-2-fular':[8.0,40.7,28,26.5],
 'kopek-0-imza':[0,-3,100,80],'kopek-1-imza':[0,-3,100,80],'kopek-2-imza':[0,-3,100,80],'kopek-3-imza':[3,-3,92,80],'kopek-4-imza':[4,1,72,62],'kopek-5-imza':[0,-3,100,80],
 'kedi-0-imza':[2,1,82,64],'kedi-3-imza':[6,15,84,62],
 'tavsan-0-imza':[16,7,66,56],'tavsan-1-imza':[9,1,70,56],
};
export const kiyafetYeri=(model,id)=>yerler[model.tur+'-'+model.temel+'-'+id]||[10,1,80,62];
// yürürken, iki adımın yandan gövdesinde
const yan={
 'kopek-0-fular':[25.7,31.5,56.1,39.2],'kopek-1-fular':[31.7,20.9,42.3,31.2],'kopek-2-fular':[30.2,24.1,43.9,29.6],'kopek-3-fular':[13.7,18.4,56.1,56.4],'kopek-4-fular':[23.0,7.3,40.8,35.4],'kopek-5-fular':[13.7,9.6,40.8,22.4],
 'kedi-0-fular':[40.6,43.5,31.5,23.6],'kedi-1-fular':[43.3,40.4,37.8,24.7],'kedi-2-fular':[35.1,43.1,31.4,24.7],'kedi-3-fular':[24.5,37.0,37.7,21.2],'kedi-4-fular':[64.7,19.0,39.6,27.6],'kedi-5-fular':[28.6,26.1,30.6,18.2],
};
export const yanYeri=(model,id)=>yan[model.tur+'-'+model.temel+'-'+id]||[8,0,84,72];
