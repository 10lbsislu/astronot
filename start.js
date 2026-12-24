// Runs before anything is drawn: tells the App Store banner which note to open, and hides the page until its language is there.
(function () {
  var d = document.documentElement, note = location.hash.length > 9, m = document.querySelector('meta[name="apple-itunes-app"]');
  if (note && m) m.content += ', app-argument=' + location.href;
  if (note || !/^en\b/i.test(navigator.language || 'en') || location.search) { d.classList.add('wait'); setTimeout(function () { d.classList.remove('wait'); }, 4000); }
})();
