// VUbot Odds als iPhone-app (op het beginscherm). Gemaakt door maak_ios.py: niet met de hand aanpassen.
window.ODDS_CONFIG = {"apiKey": "AIzaSyBSPETkuMwQzEZQXJjmv_4nt6w_0s7VFDA", "db": "https://vubot-odds-default-rtdb.europe-west1.firebasedatabase.app", "vapid": "BKzRKqhO0MOYDc-f-Mj_4vTH2e1IxktrQtHzdrmFM-XBXFlrEeWV2tV4PvKedX-Pm5l__jBPVCGuQshRCGLjk0I"};
(function () {
  'use strict';
  var KOP = "<link rel=\"manifest\" href=\"manifest.json\"><link rel=\"apple-touch-icon\" href=\"icon-180.png\"><meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\"><meta name=\"apple-mobile-web-app-title\" content=\"VUbot Odds\"><meta name=\"theme-color\" content=\"#0a0e1a\"><script>window.SCHERM_VERSIE=%VERSIE%</script><script src=\"ios.js\"></script>", CACHE = 'vubot-scherm', nieuw = false;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () { });

  function huidig() { return Math.max(window.SCHERM_VERSIE || 0, +localStorage.getItem('schermVersie') || 0); }
  // Nieuwe schermen staan in Firebase (app/webhtml, via --publiceer-app); de service worker toont ze
  // vanaf de volgende keer openen, zoals de Android-app.
  async function schermUpdate() {
    try {
      if (typeof App === 'undefined' || !App.fbVerzoek || !App.code() || !('caches' in window)) return;
      var info = await App.fbVerzoek('GET', 'app/webinfo');
      if (!info || !(info.versie > huidig())) return;
      var html = await App.fbVerzoek('GET', 'app/webhtml');
      if (typeof html !== 'string' || html.indexOf('</head>') < 0 || html.indexOf('function webApp') < 0) return;
      html = html.replace('</head>', KOP.replace('%VERSIE%', info.versie + ';window.SCHERM_UIT_CACHE=true') + '</head>');
      var c = await caches.open(CACHE);
      await c.put('scherm', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      localStorage.setItem('schermVersie', info.versie);
      nieuw = true;
    } catch (e) { }
  }
  function openMelding(d) {
    if (!d) return;
    if (d.w && window.openWedstrijd) window.openWedstrijd(d.c, d.w);
    else if (d.lijst && window.openMeldingen) window.openMeldingen();
  }
  window.addEventListener('DOMContentLoaded', function () {
    if (typeof teken !== 'function') {          // schermen uit de cache werken niet: terug naar de meegeleverde
      if (window.SCHERM_UIT_CACHE && !sessionStorage.getItem('herstel')) {
        sessionStorage.setItem('herstel', '1');
        localStorage.removeItem('schermVersie');
        caches.delete(CACHE).then(function () { location.reload(); });
      }
      return;
    }
    var q = new URLSearchParams(location.search);
    if (q.get('w') || q.get('lijst')) {
      history.replaceState(null, '', location.pathname);
      setTimeout(function () { openMelding({ c: q.get('c'), w: q.get('w'), lijst: !!q.get('lijst') }); }, 300);
    }
    setTimeout(schermUpdate, 3000);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (nieuw) { nieuw = false; location.reload(); } else schermUpdate();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.open) openMelding(e.data.open);
  });
})();
