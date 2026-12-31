# Müzik Odası · Çalgı hareketleri

Bu dizindeki WebP dosyaları doğrudan kullanılan hareket sayfalarıdır. Her sayfada tek karakter vardır. Hücreleri sol üstten başlayıp satır satır oku. Hücre numaraları sıfırdan başlar. Arşivdeki hazır kaldırma ve dinleme pozlarının kaynağı `assets/muzik-odasi/konser-net/` dizinidir.

## Zaman ve konum

`../src/vurus.ts` içindeki `vurusKaresi` saniyede 15 poz gösterir. Otomatik örnekte -4 ile -1 arası hazırlık, 0 temas, 1 ile 7 arası geri sekme ve dinlenmedir. Dokununca doğrudan 0 ile başlanır. Sonraki notaya geçişte yeni temas önceliklidir. `../src/cizim.ts` sahneyi 2048 × 1152 birimde yerleştirir.

| Karakter | Sayfa ve sıra | Bakış, ölçek ve temas |
| --- | --- | --- |
| Kino | `vurus-kino.webp` hücre 0, 0, 1, 1, 2, 3 ardından `vurus-uzan.webp` hücre 0, 1 | Elindeki tokmağa bakar. Çubuk merkezleri x 747, 841, 925, 1007, 1087, 1165, 1242, 1316. Tokmak merkezi yler dizisindeki değerin 24 birim üstünde. Her pozun sap ve uç ölçüsü tokmaklar dizisinde. Bacaklar masanın arkasında kalır. |
| Mino | `vurus-mino.webp` hücre 0, sonra hedef davulun kendi 0–5 pozları, yeni 3, 2, 1, 0 ve başlangıç | Öne ve davula bakar. Pati tabanı y 836. Yeni sayfa ölçeği 0,95. Eski sayfalarda temas pozu 3. Aynı anda iki yüzeye dokunulursa arşivdeki çift vuruş kullanılır. |
| Zıpzıp | `vurus-zipzip.webp` hücre 1, 2, 1, 0 dönüşümlü, hücre 3 geri çekilme | Öne bakar. Oturduğu eksen x 965. Ölçek 0,82. Darbuka derisinin üstündeki pati, aynı hücreden kesilmiştir. Sıra yalnız darbukaya vurunca değişir. |
| Lokum | `vurus-lokum.webp`, `vurus-lokumsag.webp` | Önden tuşlara bakar. Seçilen tarafın 3, 2, 1, 0 pozlarından sonra karşı tarafın 0, 1, 2 ve dinlenme pozu. Gövde ve piyano aynı ölçekte. Pati tuşun üstünde. |
| Lokum, oda | `vurus-tabure.webp` 0–3 ve `vurus-pati.webp` 4–7 | Sola dönük. Sabit taburede sıra 6, 0, 3, 2, 7, 0, 1, 6, 0, 6, 5, 4. Ölçek 0,408. Tuş teması ikinci sayfanın son hücresinde. |

`vurus-on.webp` aynı pozlardan ayrılan yedi ön parçayı içerir. Soldan sağa üç darbuka patisi, iki tokmak ve iki piyano patisi yer alır. Sahneye eklenirken aynı koordinatlar ve aynı ölçek kullanılır. Ön parçaları ayrıca oynatma.
