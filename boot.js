// Arayüz yüklenemezse (eski WebView2, beklenmeyen hata) boş pencere yerine nedeni göster.
// Bilerek eski JavaScript: modül sözdizimini anlamayan motorlarda da çalışmalı.
(function () {
  var first = null;
  function note(m) { if (!first) first = String(m || 'bilinmeyen hata'); }
  window.addEventListener('error', function (e) { note(e && (e.message || (e.error && e.error.message))); });
  window.addEventListener('unhandledrejection', function (e) { note(e && e.reason && (e.reason.message || e.reason)); });
  setTimeout(function () {
    if (window.__novaOk) return;
    var ua = navigator.userAgent.match(/(Edg|Chrome)\/(\d+)/);
    var telefon = window.__TAURI_INTERNALS__ && /Android/.test(navigator.userAgent);
    var neden = telefon
      ? '<p>Büyük olasılıkla telefonundaki <b>Android System WebView</b> eski. Play Store\'da "Android System WebView"i (ve Chrome\'u) güncelle, sonra Nova\'yı yeniden aç.</p>' +
        '<p style="opacity:.7;font-size:13px">WebView sürümü: ' + (ua ? ua[2] : '?') + ' (en az 111 gerekli)<br>Hata: ' + (first || 'yanıt yok') + '</p></div>'
      : '<p>Büyük olasılıkla bu bilgisayardaki <b>Microsoft Edge WebView2</b> eski. Windows Update\'i çalıştır ya da ' +
        'developer.microsoft.com/microsoft-edge/webview2 adresinden "Evergreen" sürümünü kur, sonra NOVA\'yı yeniden aç.</p>' +
        '<p style="opacity:.7;font-size:13px">WebView2 sürümü: ' + (ua ? ua[2] : '?') + ' (en az 120 gerekli)<br>Hata: ' + (first || 'yanıt yok') + '<br>Kayıt: %LOCALAPPDATA%\\NOVA2\\nova.log</p>' +
        '<p style="opacity:.7;font-size:13px">Kapatmak için sağ alttaki NOVA simgesine sağ tıklayıp Çıkış\'ı seç.</p></div>';
    var d = document.createElement('div');
    d.setAttribute('style', 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b0d10;color:#eee;font:15px system-ui,sans-serif;padding:32px;z-index:99999;-webkit-app-region:drag');
    d.innerHTML = '<div style="max-width:560px;line-height:1.5"><h2 style="margin:0 0 12px;color:#ff5727">NOVA arayüzü yüklenemedi</h2>' + neden;
    (document.body || document.documentElement).appendChild(d);
    // Yalnız yavaş açıldıysa uyarı arayüzün üstünde kalmasın
    var w = setInterval(function () { if (window.__novaOk) { clearInterval(w); d.parentNode.removeChild(d); } }, 300);
    // Telefonun soğuk açılışı daha uzun sürebilir
  }, /Android/.test(navigator.userAgent) ? 12000 : 4000);
})();
