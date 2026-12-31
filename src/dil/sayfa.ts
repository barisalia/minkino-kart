import { ingilizce, metinCevir } from './index';

const alanlar = ['aria-label', 'aria-description', 'aria-valuetext', 'title', 'alt', 'placeholder'];
const secici = alanlar.map(ad => '[' + ad + ']').join(',');

function etiketiCevir(el: Element) {
  for (const ad of alanlar) {
    const s = el.getAttribute(ad);
    if (!s) continue;
    const en = metinCevir(s);
    if (s !== en) el.setAttribute(ad, en);
  }
}

function yaziyiCevir(node: Node) {
  const s = node.nodeValue;
  if (!s || node.parentElement?.closest('script, style, textarea, [translate="no"], [contenteditable]')) return;
  const en = metinCevir(s);
  if (s !== en) node.nodeValue = en;
}

// Bazı eski oyunlar içeriği h() yerine HTML şablonlarıyla veya textContent ile kuruyor.
// Yalnız eklenen düğümleri ve kullanıcıya dönük nitelikleri işle. Dinleyiciler ve odak korunur.
function icerigiCevir(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) return yaziyiCevir(node);
  if (!(node instanceof Element) || node.matches('script, style, [translate="no"]')) return;
  if (node.matches(secici)) etiketiCevir(node);
  node.querySelectorAll(secici).forEach(etiketiCevir);
  const metinler = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (metinler.nextNode()) yaziyiCevir(metinler.currentNode);
}

if (ingilizce() && typeof document !== 'undefined') {
  document.documentElement.lang = 'en';
  function basligiCevir() {
    const yeni = document.title.split(' · ').map(metinCevir).join(' · ');
    if (document.title !== yeni) document.title = yeni;
  }
  basligiCevir();
  const baslik = document.querySelector('title');
  if (baslik) new MutationObserver(basligiCevir).observe(baslik, { childList: true, characterData: true, subtree: true });
  const uygulamaAdi = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
  if (uygulamaAdi) uygulamaAdi.content = metinCevir(uygulamaAdi.content);
  const tanim = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (tanim) tanim.content = document.title === 'Minkino' ? 'Minkino games, activities and books for children' : document.title;
  icerigiCevir(document.body);
  new MutationObserver(kayitlar => {
    for (const k of kayitlar) {
      if (!k.target.isConnected) continue;
      if (k.type === 'attributes') etiketiCevir(k.target as Element);
      else if (k.type === 'characterData') yaziyiCevir(k.target);
      else k.addedNodes.forEach(icerigiCevir);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: alanlar });
}
