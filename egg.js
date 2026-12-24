/* Easter egg: a door into the experimental cyberpunk edition (/cyber).
   Ways in: the glitching tag on the first screen, the pixel in the footer, or typing 2077 anywhere on the page. */
(function () {
  var TARGET = 'cyber/index.html';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  try { console.log('%c> unknown signal under this page. click the signal on the first screen, or type 2077.', 'color:#ff4f4a;font-family:monospace;font-size:12px'); } catch (e) {}

  /* ---- the footer pixel glitches the copyright line now and then ---- */
  var egg = $('.foot .egg'), heroEgg = $('.egg-hero');
  // the hero tag scrambles its text for a moment every few seconds, so it reads as a glitch
  if (heroEgg && !RM) {
    var ht = $('.egg-t', heroEgg), orig = ht.textContent, CH = '!<>-_/[]{}=+*^?#01';
    (function scr() {
      setTimeout(function () {
        if (!document.hidden && !heroEgg.matches(':hover')) {
          heroEgg.classList.add('egg-glitch'); var n = 0;
          var iv = setInterval(function () {
            ht.textContent = orig.replace(/[^ /]/g, function (c) { return Math.random() < 0.35 ? CH[Math.random() * CH.length | 0] : c; });
            if (++n > 5) { clearInterval(iv); ht.textContent = orig; heroEgg.classList.remove('egg-glitch'); }
          }, 55);
        }
        scr();
      }, 3500 + Math.random() * 4000);
    })();
  }
  if (egg && !RM) {
    var line = egg.previousElementSibling;
    (function twitch() {
      setTimeout(function () {
        if (line && !document.hidden) {
          var keep = line.textContent;
          line.classList.add('egg-twitch'); line.textContent = keep.replace('2026', '2077');
          setTimeout(function () { line.textContent = keep; line.classList.remove('egg-twitch'); }, 260);
        }
        twitch();
      }, 6000 + Math.random() * 6000);
    })();
  }

  /* ---- hovering the footer pixel glitches the whole contact section: every letter scrambles for a moment ---- */
  var ct = $('.contact');
  if (egg && ct && !RM) {
    var busyG = false, GL = '!<>-_/[]{}=+*^?#01ABXZ';
    egg.addEventListener('mouseenter', function () {
      if (busyG) return; busyG = true;
      var w = document.createTreeWalker(ct, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
        return n.nodeValue.trim() && !(n.parentNode && n.parentNode.closest('.egg')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
      var nodes = [], n; while ((n = w.nextNode())) nodes.push([n, n.nodeValue]);
      ct.classList.add('ct-glitch');
      var k = 0, iv = setInterval(function () {
        nodes.forEach(function (p) { p[0].nodeValue = p[1].replace(/\S/g, function (c) { return Math.random() < 0.55 ? GL[Math.random() * GL.length | 0] : c; }); });
        if (++k > 6) {
          clearInterval(iv);
          nodes.forEach(function (p) { p[0].nodeValue = p[1]; });
          ct.classList.remove('ct-glitch');
          setTimeout(function () { busyG = false; }, 1200);
        }
      }, 60);
    });
  }

  /* ---- jack in: go straight to /cyber, whose boot screen plays the loading lines and bar ---- */
  function open() {
    try { sessionStorage.setItem('xh-breach', '1'); } catch (e) {}
    location.href = TARGET;
  }

  /* ---- triggers ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.egg'), function (b) { b.addEventListener('click', open); });
  var typed = '';
  addEventListener('keydown', function (e) {
    if (/input|textarea|select/i.test((e.target && e.target.tagName) || '')) return;
    if (e.key.length === 1) { typed = (typed + e.key).slice(-4); if (typed === '2077') { typed = ''; open(); } }
  });
})();
