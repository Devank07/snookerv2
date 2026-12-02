/* "Powered by Ballr" — a small badge on scoreboards and overlays, so people watching know who to contact.
   Shown only for Ballr organisations (tenant.js found one). The words come from ballr/brand in the database:
   { "line": "ballr.in · +91 …" }  — change them there, every screen updates live. */
(function (w) {
  if (!w.BALLR || !BALLR.org || !w.firebase) return;
  var el = document.createElement('div');
  el.id = 'ballr-mark';
  el.setAttribute('aria-label', 'Powered by Ballr');
  el.innerHTML = '<b>Powered by <i>Ballr</i></b><span></span>';
  var st = document.createElement('style');
  st.textContent = '#ballr-mark{position:fixed;right:clamp(8px,1.2vw,22px);bottom:clamp(8px,1.2vw,22px);z-index:2147483000;display:flex;align-items:center;gap:.6em;' +
    'padding:.42em .9em;border-radius:999px;background:rgba(10,13,16,.78);color:#E9EEF2;font:600 clamp(10px,.78vw,15px)/1 Inter,system-ui,sans-serif;' +
    'letter-spacing:.2px;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.25);}' +
    '#ballr-mark b{font-weight:700;}#ballr-mark i{font-style:normal;color:#FFC531;}#ballr-mark span:empty{display:none;}' +
    '#ballr-mark span{padding-left:.6em;border-left:1px solid rgba(255,255,255,.25);color:rgba(233,238,242,.85);font-weight:600;}' +
    '.ballr-mark.in-slot{position:static;display:inline-flex;align-items:center;gap:.6em;background:none;box-shadow:none;padding:0;font:inherit;letter-spacing:inherit;color:inherit;opacity:1;}' +
    '.ballr-mark.in-slot b{font-weight:inherit;}.ballr-mark.in-slot i{font-style:normal;color:#FFC531;}.ballr-mark.in-slot span:empty{display:none;}.ballr-mark.in-slot span{padding-left:.6em;border-left:1px solid currentColor;}';
  /* a screen with its own brand slot (data-ballr-slot) gets the mark there, in its place; otherwise a corner badge */
  function mount() {
    document.head.appendChild(st);
    var slots = document.querySelectorAll('[data-ballr-slot]');
    if (!slots.length) {
      /* a screen can pick its corner: <meta name="ballr-mark" content="top-right"> */
      var m = document.querySelector('meta[name="ballr-mark"]'), c = m ? m.content : 'bottom-right';
      if (/top/.test(c)) { el.style.top = 'clamp(8px,1.2vw,22px)'; el.style.bottom = 'auto'; }
      if (/left/.test(c)) { el.style.left = 'clamp(8px,1.2vw,22px)'; el.style.right = 'auto'; }
      document.body.appendChild(el); return;
    }
    el.classList.add('in-slot');
    slots.forEach(function (sl, i) { var c = i ? el.cloneNode(true) : el; c.removeAttribute('id'); c.classList.add('ballr-mark'); sl.textContent = ''; sl.appendChild(c); });
  }
  var LINE = '';
  function paint() { document.querySelectorAll('#ballr-mark span, .ballr-mark span').forEach(function (x) { x.textContent = LINE; }); el.querySelector('span').textContent = LINE; }
  var mount0 = mount; mount = function () { mount0(); paint(); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  try {
    firebase.database().ref('ballr/brand/line').on('value', function (s) { LINE = s.val() || ''; paint(); });
  } catch (e) { }
})(window);
