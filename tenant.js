/* Ballr — organisations.
   Loaded right after the Firebase scripts on every page. Every database path a page uses
   ("matches/table-1", "tournaments/…", "admins/…") is sent into the current organisation's own space:
   orgs/<org>/matches/table-1. Pages keep their code; the security rules keep organisations apart.

   Which organisation:  ?org=<name> in the address (remembered on this device)  →  /o/<name>/ in the path
                        →  the one this device used last.  None at all = the old single-organiser layout. */
(function (w) {
  'use strict';
  if (!w.firebase || !firebase.database) return;
  var ok = function (s) { return /^[a-z0-9][a-z0-9-]{1,39}$/.test(s || '') ? s : null; };
  var q = null; try { q = new URLSearchParams(location.search).get('org'); } catch (e) { }
  var m = /\/o\/([a-z0-9-]+)(\/|$)/.exec(location.pathname);
  var saved = null; try { saved = localStorage.getItem('ballr_org'); } catch (e) { }
  var ORG = ok(q && q.toLowerCase()) || ok(m && m[1]) || ok(saved);
  if (ORG) { try { localStorage.setItem('ballr_org', ORG); } catch (e) { } }

  /* paths that belong to Ballr itself, never to one organisation */
  var GLOBAL = /^(\.info|orgs|ballr)(\/|$)/;
  var base = ORG ? 'orgs/' + ORG : '';
  function scoped(p) {
    p = p == null ? '' : String(p).replace(/^\/+|\/+$/g, '');
    if (!base || GLOBAL.test(p)) return p;
    return p ? base + '/' + p : base;
  }
  var orig = firebase.database, seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function wrap(db) {
    if (!db || (seen ? seen.has(db) : db.__ballr)) return db;
    var ref = db.ref.bind(db);
    db.ref = function (p) { return ref(scoped(p)); };
    if (seen) seen.add(db); else db.__ballr = true;
    return db;
  }
  var replaced = function () { return wrap(orig.apply(this, arguments)); };
  /* keep firebase.database.ServerValue, .Reference, .Query … that pages and the sign-in script use */
  Object.getOwnPropertyNames(orig).forEach(function (k) { if (!(k in replaced) || k === 'prototype') try { replaced[k] = orig[k]; } catch (e) { } });
  firebase.database = replaced;

  /* add ?org=<name> to a link to another Ballr page, so a phone, OBS screen or viewer that has never
     opened Ballr lands in the right organisation */
  function url(href) {
    if (!ORG || !href) return href;
    var h = String(href);
    if (/^(#|mailto:|tel:|javascript:|data:|blob:)/i.test(h)) return h;
    try { var u = new URL(h, location.href); if (u.origin !== location.origin || u.searchParams.has('org')) return h; } catch (e) { return h; }
    var i = h.indexOf('#'), hash = i >= 0 ? h.slice(i) : '', rest = i >= 0 ? h.slice(0, i) : h;
    return rest + (rest.indexOf('?') >= 0 ? '&' : '?') + 'org=' + encodeURIComponent(ORG) + hash;
  }
  /* every page link on screen carries the organisation, including ones drawn later */
  function fix(a) {
    var h = a.getAttribute('href'); if (!h || h.charAt(0) === '#' || /[?&]org=/.test(h)) return;
    var n = url(h); if (n !== h) a.setAttribute('href', n);
  }
  function sweep(root) { if (!ORG || !root || !root.querySelectorAll) return; if (root.tagName === 'A') fix(root); root.querySelectorAll('a[href]').forEach(fix); }
  if (ORG) {
    var start = function () {
      sweep(document);
      new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(sweep); }); })
        .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    var wo = w.open; w.open = function (u) { var a = [].slice.call(arguments); if (typeof u === 'string') a[0] = url(u); return wo.apply(w, a); };
  }

  w.BALLR = { org: ORG, path: scoped, url: url };
})(window);
