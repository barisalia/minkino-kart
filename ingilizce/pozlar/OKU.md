# İngilizce sınıfı · Dokunma gösterileri

Her karakter için iki sayfa var. Her sayfada sol üstten başlayarak satır satır dört poz okunur. İlk sayfa 0–3, ikincisi 4–7. Her sayfa ayrı bir ImageGen üretimidir. Sınıftaki sabit minder, kütük ve sıra orijinal sınıf parçalarından alınarak son yerleşime eklendi. Kaynak görseller `assets/ingilizce/sahne-ana/` altında duruyor. Mino’nun yüz ve oran referansları yayın arşivindeki 05-ikili-eller-yuzler.jpg ve 12-pasta-092.jpg kareleridir.

| Hareket | Sayfalar | Temas noktası ve yön |
| --- | --- | --- |
| Zıpzıp kitabı ters çevirir | kitap1.webp ve kitap2.webp | Önden, bakış kitaba. 270×345 hücrede patiler y=304, minder tabanı y=345. Yıldız kapakta sağdan sola geçer. Sıra 0 1 2 3 4 5 6 7 4 3 2 1. |
| Polly şapkayı yakalar | polly1.webp ve polly2.webp | Sağ çapraz. 420×475 hücrede kütük tabanı y=475 ve ayaklar y=375. Şapka 4’te kanada değer ve 7’de başa döner. |
| Mino kâğıt uçak atar | mino1.webp ve mino2.webp | Önden sola bakar. 488×405 hücrede sıra üstü y=251. Uçak 3’te patide, 4’te ucak.webp parçası olarak uçar. |

Ölçek 2048×1152 sınıf yerleşimine göre sabittir. Polly ve Mino hücrelerinde soldan ve sağdan 70, üstten 20 piksel hareket payı var. Her iki gösteri 0–7 sırasındadır. Etkin geçişler 100 ms sürer. Polly’nin şapkayı yakaladığı poz 180 ms, son ifade 310 ms, Mino’nun son ifadesi uçuşun tamamlanması için 440 ms tutulur. Zamanlama ve kesme davranışı [sinif-gosteri.ts](../src/ekranlar/sinif-gosteri.ts) içinde.

Dik sınıf için sinif-dik.webp ve geniş telefon için sinif-genis.webp ayrı tam sahne çizimleridir.

## Üretim kaydı

Kaynak PNG dosyaları yerel ImageGen arşivindedir. Aşağıdaki dizin oyunun çalışması için gerekmez.

`C:/Users/Minkex/.codex/generated_images/01a1add2-d3de-7d51-8b27-6be1a5cac4ce/`

- oda · exec-f6462676-9a64-4ee2-98e8-7ce6e2587e73.png
- kitap1 · exec-b8f80929-998c-4ccf-9b7a-28dd741c99b9.png
- kitap2 · exec-557e4fe9-8478-4e5c-997d-21a92304a68a.png
- mino1 · exec-50bd695e-de9b-453d-ae18-f7ad1030bcfe.png
- mino2 · exec-9e95ae60-79b7-4437-bf89-6e778e91aeb0.png
- polly1 · exec-0dc4a758-be15-4b59-b6c5-506ca677f85c.png
- polly2 · exec-7689e548-9de6-404e-8459-ed3a3892b28e.png
- ucak · exec-5127956d-14b6-4165-b61e-bc54a208475d.png
- yatay · exec-30e8c0ff-4174-4dce-884b-2c538f6b6d9d.png
