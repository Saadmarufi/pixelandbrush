// Rideau Flow Plumbing — sample site by Pixel and Brush (front-end only)
(function () {
  'use strict';

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Service "Book" links pre-select the service in the form
  var select = document.getElementById('f-service');
  document.querySelectorAll('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!select) return;
      var value = link.getAttribute('data-service');
      Array.prototype.forEach.call(select.options, function (opt) {
        if (opt.text === value) select.value = opt.text;
      });
    });
  });

  // Booking form: client-side validation only, nothing is submitted
  var form = document.getElementById('book-form');
  var status = document.getElementById('form-status');
  if (!form) return;

  function setError(input, message) {
    var err = document.getElementById(input.id + '-err');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', input.id + '-err');
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    if (err) err.textContent = message || '';
  }

  function validate() {
    var firstInvalid = null;
    var checks = [
      ['f-name', function (v) { return v.trim().length > 1 ? '' : 'Please enter your name.'; }],
      ['f-phone', function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Please enter a 10-digit phone number.'; }],
      ['f-email', function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please check your email address.'; }],
      ['f-postal', function (v) { return /^[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d$/.test(v.trim()) ? '' : 'Please enter a postal code like K1A 0A0.'; }],
      ['f-service', function (v) { return v ? '' : 'Please choose a service.'; }]
    ];
    checks.forEach(function (c) {
      var input = document.getElementById(c[0]);
      var msg = c[1](input.value);
      setError(input, msg);
      if (msg && !firstInvalid) firstInvalid = input;
    });
    return firstInvalid;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = validate();
    if (invalid) {
      status.textContent = '';
      invalid.focus();
      return;
    }
    status.textContent = 'Thanks! This is a sample site, so no request was sent — but a real customer would get a confirmation text here.';
    form.reset();
  });
})();
