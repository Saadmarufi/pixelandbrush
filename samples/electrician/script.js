// Bytown Bright Electric — sample site interactions (front-end only)
(function () {
  'use strict';

  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var list = document.getElementById('nav-list');
  if (toggle && list) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      list.classList.toggle('open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    list.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && list.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
  }

  // Sector links preselect property type
  document.querySelectorAll('[data-type]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('input[name="type"][value="' + a.getAttribute('data-type') + '"]');
      if (r) r.checked = true;
    });
  });

  // Quote form (no network; sample only)
  var form = document.getElementById('quote-form');
  if (!form) return;
  var success = document.getElementById('form-success');

  function check(input, errId, ok) {
    var err = document.getElementById(errId);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (ok) { input.removeAttribute('aria-describedby'); err.hidden = true; }
    else { input.setAttribute('aria-describedby', errId); err.hidden = false; }
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name, phone = form.elements.phone, email = form.elements.email;
    var okName = check(name, 'e-name', name.value.trim().length > 1);
    var okPhone = check(phone, 'e-phone', phone.value.replace(/\D/g, '').length >= 10);
    var okEmail = check(email, 'e-email', !email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
    if (!(okName && okPhone && okEmail)) {
      (!okName ? name : !okPhone ? phone : email).focus();
      return;
    }
    form.reset();
    success.hidden = false;
    success.focus();
  });
})();
