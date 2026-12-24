/* Experimental cyberpunk edition. Loads the same content as the main site (../content/*.json, edited in /admin), then starts main.js. */
(function () {
  var ver = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
  var get = function (u) {
    return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  };
  var rel = function (p) { return String(p || '').trim().replace(/^\/+/, ''); };
  var str = function (v) { return v == null ? '' : String(v).trim(); };
  var list = function (v) { return Array.isArray(v) ? v.filter(Boolean) : []; };
  Promise.all([
    get('../content/works.json'),
    get('../content/site.json').catch(function () { return {}; }),
    get('../content/image-sizes.json').catch(function () { return {}; })
  ]).then(function (r) {
    var sizes = r[2] || {}, seen = {};
    window.SITE = r[1] || {};
    window.WORKS = list(r[0] && r[0].works).filter(function (w) {
      var ok = /^[a-z0-9-]+$/.test(str(w.id)) && str(w.cover) && !seen[w.id];
      seen[w.id] = true; return ok;
    }).map(function (w) {
      var o = {};
      ['id', 'title', 'icon', 'cat', 'year', 'date', 'medium', 'size', 'desc', 'video', 'more'].forEach(function (k) { o[k] = str(w[k]); });
      o.cover = rel(w.cover);
      o.imgs = list(w.images).map(function (p) { var q = rel(p); return [q, sizes['/' + q]]; });
      o.boards = list(w.boards).map(rel);
      o.featured = parseInt(w.featured, 10) || 0;
      return o;
    });
  }).catch(function (e) {
    console.error('Could not load content', e);
    window.SITE = window.SITE || {}; window.WORKS = window.WORKS || [];
  }).then(function () {
    var s = document.createElement('script');
    s.src = 'main.js' + (ver ? '?' + ver : '');
    document.body.appendChild(s);
  });
})();
