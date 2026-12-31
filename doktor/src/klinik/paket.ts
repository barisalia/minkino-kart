// Uygulama paketindeki resimlerin Vite tarafından üretilen adresleri.
export const paket = import.meta.glob<string>('../../../assets/doktor/{klinik,vaka,karne}/*.webp', { eager: true, query: '?url', import: 'default' });
