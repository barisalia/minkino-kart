/** Konuşma kayıtları: dosya yolu → adres (etkinlik/vite-dosyalar.ts verir). */
declare module 'virtual:etkinlik-sesler' {
  const sesler: Record<string, string>;
  export default sesler;
}
