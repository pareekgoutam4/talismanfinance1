/* Talisman finance LP: Google Ads / GA4 tracking + attribution.
   IDs below are the REAL ones found on the live talismanindia.com LP.
   - ADS_ID / GA4_ID / GTM_ID : exact IDs from the live page head.
   - CONVERSIONS.form         : exact label the live form fires on a successful submit.
   - CONVERSIONS.whatsapp/call: PLACEHOLDERS (no label exists on the live LP).
     Create two conversion actions in Google Ads and paste "AW-1003130490/<label>" here.
     While a value still contains "XXXX", only GA4 events are sent for that click. */
(function () {
  'use strict';
  var ADS_ID = 'AW-1003130490';
  var GA4_ID = 'G-FNZQWRR7VY';
  var GTM_ID = 'GTM-M7G86H4H';            // set '' to disable GTM
  var CONVERSIONS = {
    form:     'AW-1003130490/VIzrCOTyyZoZEPqcqt4D',   // real (live LP)
    whatsapp: 'AW-1003130490/XXXXXXXXXXXXXXXXXXX',     // PLACEHOLDER
    call:     'AW-1003130490/XXXXXXXXXXXXXXXXXXX'      // PLACEHOLDER
  };
  var ATTR_KEY = 'tal_attr_v1', ATTR_TTL = 30 * 864e5;   // same key/TTL as the live LP
  var PARAMS = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','gclid','gbraid','wbraid','fbclid'];

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  // Only load the real tags on a real site (not file:// or localhost previews) so test traffic never pollutes Ads/GA.
  var live = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  gtag('js', new Date());
  gtag('config', GA4_ID);
  gtag('config', ADS_ID);
  if (live) {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID; document.head.appendChild(s);
    if (GTM_ID) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      var g = document.createElement('script'); g.async = true;
      g.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID; document.head.appendChild(g);
    }
  }

  // ---- attribution capture (utm_*, gclid, gbraid, wbraid, fbclid) ----
  function cookie(n) {
    var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + n + '=([^;]*)'));
    if (!m) return ''; try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }
  function store(o) { try { var j = JSON.stringify(o); localStorage.setItem(ATTR_KEY, j); sessionStorage.setItem(ATTR_KEY, j); } catch (e) {} }
  function load() {
    try {
      var t = localStorage.getItem(ATTR_KEY) || sessionStorage.getItem(ATTR_KEY), o = t ? JSON.parse(t) : {};
      return (o && typeof o === 'object' && Date.now() - Number(o.ts || 0) < ATTR_TTL) ? o : {};
    } catch (e) { return {}; }
  }
  function capture() {
    var e = load(), q = new URLSearchParams(location.search), n = {};
    PARAMS.forEach(function (k) { var v = q.get(k); if (v) n[k] = v.slice(0, 300); });
    if (Object.keys(n).length) {
      PARAMS.forEach(function (k) { delete e[k]; });
      Object.assign(e, n);
      e.landing = location.href.slice(0, 1000); e.referrer = document.referrer.slice(0, 1000); e.ts = String(Date.now());
    } else if (!e.landing) {
      e.landing = location.href.slice(0, 1000); e.referrer = document.referrer.slice(0, 1000); e.ts = String(Date.now());
    }
    store(e);
    var r = {};
    Object.keys(e).forEach(function (k) { if (k !== 'ts' && e[k]) r[k] = String(e[k]); });
    var fbc = cookie('_fbc'), fbp = cookie('_fbp'); if (fbc) r.fbc = fbc.slice(0, 300); if (fbp) r.fbp = fbp.slice(0, 300);
    try { r.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (x) {}
    r.screen = screen.width + 'x' + screen.height;
    return r;
  }
  capture();

  function usable(l) { return l && l.indexOf('XXXX') === -1; }
  function convert(kind, extra) {
    try {
      if (usable(CONVERSIONS[kind])) gtag('event', 'conversion', { send_to: CONVERSIONS[kind] });
      var ev = { form: 'generate_lead', whatsapp: 'whatsapp_click', call: 'call_click', quote: 'quote_cta_click' }[kind];
      gtag('event', ev, Object.assign({ event_category: 'lp_finance_trophies', send_to: GA4_ID }, extra || {}));
      window.dataLayer.push({ event: 'tal_' + kind });
    } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-track]');
    if (!a) return;
    var k = a.getAttribute('data-track');
    if (k === 'whatsapp' || k === 'call') convert(k, { link_url: a.href });
    else if (k === 'quote') { try { gtag('event', 'quote_cta_click', { send_to: GA4_ID }); } catch (e) {} }
  }, true);

  window.TalTracking = { attribution: capture, convert: convert, config: { ADS_ID: ADS_ID, GA4_ID: GA4_ID, GTM_ID: GTM_ID, CONVERSIONS: CONVERSIONS } };
})();
