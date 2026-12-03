/* Ballr Studio shell: draws the same sidebar on every organiser page.
   Use: <body data-studio="room|events|players|tables|broadcast|settings|system"> with the page inside <main class="st-main">.
   Needs firebase (app + database + auth) and upbsa-auth.js loaded first.
   STUDIO.toast(text) shows a short message; STUDIO.isOwner() resolves true for the Ballr owner. */
(function (w, d) {
  'use strict';
  var I = {
    room: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
    events: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    players: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>',
    tables: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="3.5" cy="6.5" r="1"/><circle cx="20.5" cy="6.5" r="1"/><circle cx="3.5" cy="17.5" r="1"/><circle cx="20.5" cy="17.5" r="1"/>',
    broadcast: '<rect x="2" y="5" width="20" height="13" rx="2"/><path d="M8 21h8"/><circle cx="12" cy="11.5" r="2.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    live: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    system: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="1.5"/><circle cx="16" cy="12" r="1.5"/><circle cx="10" cy="18" r="1.5"/>'
  };
  /* where each section lives; Tables and Broadcast point at the current tools until their own pages are built */
  var NAV = [
    { h: 'Match day' },
    { k: 'room', t: 'Control Room', u: 'room.html' },
    { k: 'events', t: 'Events', u: 'manager.html' },
    { k: 'players', t: 'Players', u: 'players.html' },
    { h: 'Setup' },
    { k: 'tables', t: 'Tables', u: 'referee-hub.html' },
    { k: 'broadcast', t: 'Broadcast', u: 'builder.html' },
    { k: 'settings', t: 'Settings', u: 'settings.html' },
    { k: 'system', t: 'System', u: 'diagnostic.html', owner: true }
  ];
  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link(u) { return w.BALLR && BALLR.url ? BALLR.url(u) : u; }
  var cur = '';
  var S = w.STUDIO = {};

  function build() {
    var main = d.querySelector('main.st-main'); if (!main || d.querySelector('.st-side')) return;
    cur = S.page = d.body.getAttribute('data-studio') || '';
    var h = '<a class="b-logo" href="' + link('room.html') + '" aria-label="Ballr Studio home"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#E3242B"/><circle cx="16" cy="16" r="9" fill="#fff"/><circle cx="16" cy="16" r="4.5" fill="#0B0B0C"/></svg>Ballr</a>' +
      '<div class="st-org"><i id="st-org-i">U</i><div><b id="st-org-n">UPBSA.TV</b><small id="st-org-p">Studio</small></div></div>';
    NAV.forEach(function (n) {
      if (n.h) { h += '<h6>' + n.h + '</h6>'; return; }
      h += '<a class="st-nv' + (n.k === cur ? ' on' : '') + (n.owner ? ' st-owner' : '') + '" href="' + link(n.u) + '"' + (n.owner ? ' hidden' : '') + (n.k === cur ? ' aria-current="page"' : '') + '>' + svg(n.k) + n.t + '</a>';
    });
    h += '<span class="st-sp"></span><a class="st-nv st-hide-m" href="' + link('bracket.html') + '" target="_blank" rel="noopener">' + svg('live') + 'Live page<span class="ext">↗</span></a>' +
      '<div class="st-me"><i id="st-me-i">·</i><div><b id="st-me-n">Signed in</b><small id="st-me-r">Staff</small></div><button type="button" id="st-out">Sign out</button></div>';
    var side = d.createElement('aside'); side.className = 'st-side'; side.setAttribute('aria-label', 'Studio menu'); side.innerHTML = h;
    var app = d.createElement('div'); app.className = 'st-app';
    main.parentNode.insertBefore(app, main); app.appendChild(side); app.appendChild(main);
    var t = d.createElement('div'); t.className = 'st-toast'; t.id = 'st-toast'; t.setAttribute('role', 'status'); d.body.appendChild(t);
    d.getElementById('st-out').onclick = function () { if (w.UA && UA.signOut) UA.signOut(); else firebase.auth().signOut().then(function () { location.reload(); }); };
    org(); me();
    var on = side.querySelector('.st-nv.on'); if (on && w.innerWidth <= 900 && on.offsetLeft + on.offsetWidth > w.innerWidth - 16) side.scrollLeft = on.offsetLeft - 80;
  }
  S.toast = function (text) { var e = d.getElementById('st-toast'); if (!e) return; e.textContent = text; e.style.display = 'block'; clearTimeout(e._t); e._t = setTimeout(function () { e.style.display = 'none'; }, 2600); };

  /* organisation name + plan */
  function org() {
    var o = w.BALLR && BALLR.org; if (!o || !w.firebase) return;
    var db = firebase.database();
    db.ref('ballr/orgs/' + o).on('value', function (s) { var v = s.val() || {}, n = v.name || o; d.getElementById('st-org-n').textContent = n; d.getElementById('st-org-i').textContent = String(n).charAt(0).toUpperCase(); });
    db.ref('ballr/plans/' + o).on('value', function (s) { var v = s.val() || {}, p = d.getElementById('st-org-p');
      if (!v.until) { p.textContent = 'No active plan'; return; }
      var days = Math.ceil((v.until - Date.now()) / 864e5);
      p.textContent = days > 0 ? (v.plan || 'Plan') + ' · ' + days + (days === 1 ? ' day left' : ' days left') : 'Plan ended'; });
  }
  /* who is signed in, and whether they own Ballr (sees System) */
  /* the Ballr owner's account (Devank). On Ballr organisations, anyone listed under ballr/admins counts too. */
  var OWNERS = ['GB5PyEJFxpYXrsH1eb3zqSSYfv72'];
  var ownerP = null;
  S.isOwner = function () {
    if (ownerP) return ownerP;
    ownerP = new Promise(function (res) {
      function chk() { var u = w.UA && UA.user || (w.firebase && firebase.auth().currentUser); if (!u) return res(false);
        if (OWNERS.indexOf(u.uid) >= 0) return res(true);
        if (!(w.BALLR && BALLR.org)) return res(false);
        firebase.database().ref('ballr/admins/' + u.uid).once('value').then(function (s) { res(s.val() === true); }, function () { res(false); }); }
      if (w.UA && UA.ready) chk(); else d.addEventListener('ua-ready', chk, { once: true });
    });
    return ownerP;
  };
  function me() {
    function fill() { var u = w.UA && UA.user; if (!u) return;
      d.getElementById('st-me-n').textContent = u.email || 'Staff'; d.getElementById('st-me-i').textContent = String(u.email || 'S').charAt(0).toUpperCase();
      S.isOwner().then(function (yes) { if (!yes) return; d.getElementById('st-me-r').textContent = 'Ballr owner';
        Array.prototype.forEach.call(d.querySelectorAll('.st-owner'), function (a) { a.hidden = false; }); }); }
    if (w.UA && UA.ready) fill(); d.addEventListener('ua-ready', fill);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();
})(window, document);
