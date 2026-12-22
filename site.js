// The squeegee pass: once, on load, unless the visitor asked for less motion
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add(still ? 'no-motion' : 'is-wiping');
})();

// Service explorer: tabs, plus the cards above jump straight to their tab
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.x-tab'));
  if (!tabs.length) return;
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) {                                   // replay the checklist ticking in
        panel.querySelectorAll('.checks li').forEach(function (li) { li.style.animation = 'none'; void li.offsetWidth; li.style.animation = ''; });
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (ev) {
      var step = (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') ? 1 : (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') ? -1 : 0;
      if (!step) return;
      ev.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  document.querySelectorAll('.card[data-service]').forEach(function (card) {
    card.addEventListener('click', function () {
      var tab = document.getElementById('xtab-' + card.getAttribute('data-service'));
      if (tab) select(tab);
    });
  });
  // "Get a quote for this" pre-selects the closest service type in the form
  document.querySelectorAll('[data-prefill]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var want = btn.getAttribute('data-prefill').toLowerCase().split(/[ &]/)[0];
      var sel = document.getElementById('q-type');
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text.toLowerCase().indexOf(want) === 0) { sel.selectedIndex = i; break; }
      }
    });
  });
})();

// Quote form. This concept has no server behind it: it checks the fields and says so plainly.
(function () {
  var form = document.getElementById('quote-form');
  if (!form) return;
  var note = document.getElementById('form-note');
  // Each field that must be filled has its own message underneath, tied to it for screen readers.
  var need = [['q-name', 'Please add your name.'], ['q-phone', 'Please add a phone number so we can reach you.']].map(function (n) {
    return { el: document.getElementById(n[0]), err: document.getElementById(n[0] + '-err'), say: n[1] };
  });
  function check(n) {
    var ok = n.el.value.trim().length > 1;
    n.el.classList.toggle('is-bad', !ok);
    if (ok) n.el.removeAttribute('aria-invalid'); else n.el.setAttribute('aria-invalid', 'true');
    n.err.textContent = ok ? '' : n.say;
    return ok;
  }
  need.forEach(function (n) { n.el.addEventListener('input', function () { if (n.el.classList.contains('is-bad')) check(n); }); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = need.filter(function (n) { return !check(n); });
    if (bad.length) {
      note.textContent = '';
      bad[0].el.focus();   // the field's own message is read out with it
      return;
    }
    note.textContent = 'Concept only: nothing was sent. On the live site this goes straight to the owner.';
  });
})();
