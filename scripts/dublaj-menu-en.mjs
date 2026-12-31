// Menüde seslendirilen başlıklar üretim ve paket denetiminde aynı olmalı.
export function menuSozleri(kitapAdlari) {
  return [
    'How old are you?', 'Great!', ...[3,4,5,6].map(y=>y+' years old! Great!'),
    'Activities','Books','Games',
    'Math','Experiments','Music Room','Ready for School','Guess It!','Draw It to Life','Audio Adventures',
    'My Little Pets','Little Chef','Little Doctor','Mino’s Market','Dress Up Kino',
    ...kitapAdlari,
    // Kitap rafı açılınca Ceren sorar (kitap/src/kitap.ts).
    'Which book shall we open? You choose!',
  ];
}
