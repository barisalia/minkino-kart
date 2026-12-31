// Kalın konturlu, yuvarlak hatlı arayüz ikonları (currentColor kullanır).
const s = (ic: string, vb = '0 0 48 48') =>
  `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;

export const IKON = {
  mikrofon: s('<rect x="18" y="5" width="12" height="24" rx="6"/><path d="M11 21v3a13 13 0 0 0 26 0v-3M24 37v6m-7 0h14"/>'),
  oyna: `<svg viewBox="0 0 48 48"><path d="M17 11.5c0-2.3 2.5-3.7 4.5-2.5l17 10.5c1.9 1.2 1.9 3.9 0 5.1l-17 10.5c-2 1.2-4.5-.2-4.5-2.5z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  ev: s('<path d="M8 22 24 9l16 13"/><path d="M13 19v18a2 2 0 0 0 2 2h6V29h6v10h6a2 2 0 0 0 2-2V19"/>'),
  hoparlor: s('<path d="M8 19v10h7l10 8V11l-10 8z" fill="currentColor"/><path d="M31 18a8 8 0 0 1 0 12"/><path d="M36 13a15 15 0 0 1 0 22"/>'),
  album: s('<rect x="9" y="7" width="30" height="34" rx="4"/><path d="M9 14h30"/><path d="m24 23 2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.4-4.4 2.4.8-5-3.6-3.5 5-.7z" fill="currentColor" stroke-width="2.5"/>'),
  yildiz: `<svg viewBox="0 0 48 48"><path d="m24 4 5.9 12 13.2 1.9-9.5 9.3 2.2 13.1L24 34.1l-11.8 6.2 2.2-13.1-9.5-9.3L18.1 16z" fill="currentColor" stroke="#5a3617" stroke-width="3" stroke-linejoin="round"/></svg>`,
  tekrar: s('<path d="M38 24a14 14 0 1 1-4.1-9.9"/><path d="M36 6v9h-9" /> '),
  geri: s('<path d="M29 10 15 24l14 14"/>'),
  kalem: s('<path d="M31 9l8 8-21 21-10 2 2-10z" fill="currentColor" stroke-width="4"/><path d="M27 13l8 8"/>'),
  geriAl: s('<path d="M18 13 9 22l9 9"/><path d="M10 22h17a10 10 0 0 1 0 20h-5"/>'),
  silgi: s('<path d="m21 38-9-9a3 3 0 0 1 0-4l14-14a3 3 0 0 1 4 0l9 9a3 3 0 0 1 0 4L27 38z" fill="currentColor" stroke-width="4"/><path d="M21 38h17"/>'),
  goz: s('<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="5" fill="currentColor"/>'),
  kapat: s('<path d="m13 13 22 22M35 13 13 35"/>'),
  onay: s('<path d="m11 25 9 9 17-19"/>'),
  el: s('<path d="M18 26V11a3 3 0 0 1 6 0v12m0-2a3 3 0 0 1 6 0v3m0-1a3 3 0 0 1 6 0v8c0 7-5 12-11 12s-9-3-12-8l-5-8a3 3 0 0 1 5-3l5 5"/>'),
};
