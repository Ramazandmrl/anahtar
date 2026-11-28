/* Anahtar · Gece / gündüz görünümü. Seçim bu cihazda saklanır ve her ekranda (Şirketsel dahil) geçerlidir.
   Sayfa çizilmeden önce çalışır ki açılışta renk parlaması olmasın. Açılıştaki sahne yine saate göre boyanır. */
(() => {
  'use strict';
  const KEY = 'anahtar.tema';
  let tema = 'acik';
  try { if (localStorage.getItem(KEY) === 'koyu') tema = 'koyu'; } catch { /* yok say */ }
  const kok = document.documentElement;
  kok.dataset.tema = tema;
  function uygula() {
    const koyu = tema === 'koyu';
    kok.dataset.tema = tema;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = koyu ? '#12122a' : '#1b1e4c';
    const cerceve = document.getElementById('ym-frame'); // Şirketsel
    try { const d = cerceve && cerceve.contentDocument; if (d && d.documentElement && d.documentElement.hasAttribute('data-theme')) d.documentElement.dataset.theme = koyu ? 'dark' : 'light'; } catch { /* yok say */ }
    const ad = koyu ? 'Gündüz görünümüne geç' : 'Gece görünümüne geç';
    for (const b of document.querySelectorAll('[data-tema-dugme]')) {
      b.setAttribute('aria-label', ad);
      b.title = ad;
    }
  }
  function degistir() {
    tema = tema === 'koyu' ? 'acik' : 'koyu';
    try { localStorage.setItem(KEY, tema); } catch { /* yok say */ }
    uygula();
  }
  document.addEventListener('DOMContentLoaded', () => {
    uygula();
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-tema-dugme]')) degistir(); });
    const cerceve = document.getElementById('ym-frame');
    if (cerceve) cerceve.addEventListener('load', uygula);
  });
  window.AnahtarTema = Object.freeze({ mevcut: () => tema, degistir, uygula });
})();
