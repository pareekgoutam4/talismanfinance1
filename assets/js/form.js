/* Quote form: same fields, validation, payload and endpoint as the live LP
   (Finance LP; same backend as https://talismanindia.com/lp/custom-trophies -> POST https://talisman-mail.vercel.app/api/send-email). */
(function () {
  'use strict';
  var ENDPOINT = 'https://talisman-mail.vercel.app/api/send-email';
  var form = document.getElementById('qform');
  if (!form) return;
  var $ = function (s) { return form.querySelector(s); };
  var status = document.getElementById('q-status'), btn = $('.qf__submit'), busy = false, eventId = null;

  function newId() { return 'lead-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8); }
  function phone(v) {                     // identical rules to the live LP
    if (/[A-Za-z]/.test(v || '')) return { ok: false, formatted: '' };
    var t = (v || '').replace(/\D/g, ''), n = '';
    if (/^[6-9]\d{9}$/.test(t)) n = t; else if (/^0[6-9]\d{9}$/.test(t)) n = t.slice(1); else if (/^91[6-9]\d{9}$/.test(t)) n = t.slice(2);
    return n ? { ok: true, formatted: '+91 ' + n.slice(0, 5) + ' ' + n.slice(5) } : { ok: false, formatted: '' };
  }
  function setErr(id, msg) {
    var p = document.getElementById(id), inp = p.previousElementSibling;
    p.hidden = !msg; p.textContent = msg || '';
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function show(kind, msg) {
    status.hidden = false; status.className = 'qf__status qf__status--' + kind;
    status.textContent = (kind === 'success' ? '✓ ' : '') + msg;
    status.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }
  ['name', 'phone'].forEach(function (f) {
    $('[name=' + f + ']').addEventListener('input', function () { setErr('q-' + f + '-err', ''); if (status.classList.contains('qf__status--error')) status.hidden = true; });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var name = $('[name=name]').value.trim(), ph = phone($('[name=phone]').value), bad = false;
    setErr('q-name-err', !name ? 'Please enter your name.' : name.length > 100 ? 'Name must be 100 characters or less.' : '');
    setErr('q-phone-err', ph.ok ? '' : 'Please enter a valid Indian mobile number (starts with 6-9).');
    if (!name || name.length > 100) { bad = true; $('[name=name]').focus(); }
    else if (!ph.ok) { bad = true; $('[name=phone]').focus(); }
    if (bad) { show('error', 'Please fix the highlighted fields and try again.'); return; }

    busy = true; btn.disabled = true; btn.classList.add('is-loading'); status.hidden = true;
    eventId = eventId || newId();
    var payload = {                         // exact shape the live LP sends
      name: name,
      phone: ph.formatted,
      trophy_type: $('[name=trophy_type]').value.trim(),
      quantity: $('[name=quantity]').value.trim(),
      needed_by: $('[name=needed_by]').value.trim(),
      organisation: '',
      purpose: '',
      message: '',
      landing_page: $('[name=landing_page]').value,
      company: $('[name=company]').value,   // honeypot
      source: location.href,
      event_id: eventId,
      attribution: window.TalTracking ? window.TalTracking.attribution() : {}   // utm_*, gclid, gbraid, wbraid, fbclid, landing, referrer...
    };
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (r) {
          if (!res.ok) { show('error', res.status === 400 ? 'Server rejected the request. Please review your details.' : "Couldn't submit right now. Please try again."); return; }
          if (r.accepted === false || r.success === false) { show('error', 'Submission was not accepted by the server. Please review details and try again.'); return; }
          if (r.success !== true && r.accepted !== true) { show('error', 'The server response could not confirm submission status. Please contact our team to confirm before retrying.'); return; }
          if (window.TalTracking) window.TalTracking.convert('form', { event_id: eventId });
          eventId = null; form.reset(); form.classList.add('is-sent');
          show('success', 'Thanks! Your quote request has been sent.');
        });
      })
      .catch(function () { show('error', "Couldn't reach the server. Please check your connection and try again."); })
      .then(function () { busy = false; btn.disabled = false; btn.classList.remove('is-loading'); });
  });
})();
