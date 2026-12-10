(function () {
  // mobile nav
  var nav = document.getElementById('nav'), b = document.getElementById('burger');
  if (b) {
    b.addEventListener('click', function () {
      var o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o);
    });
    document.querySelectorAll('#navlinks a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); b.setAttribute('aria-expanded', false); });
    });
  }
  // scroll reveal (fade + slide-up), skipped for reduced motion
  var els = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); setupMbar(); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { var t = en.target; t.classList.add('in'); io.unobserve(t); setTimeout(function(){ t.style.transitionDelay = ''; }, 1500); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (e, i) {
    // light stagger for siblings in the same row
    var sib = e.parentElement ? Array.prototype.indexOf.call(e.parentElement.children, e) : 0;
    if (e.classList.contains('shot') || e.classList.contains('mat')) e.style.transitionDelay = (sib % 3) * 0.09 + 's';
    io.observe(e);
  });

  // mobile sticky CTA bar: slide away while the quote form card is on screen,
  // so it never covers the form's submit button
  setupMbar();
  function setupMbar() {
  var bar = document.querySelector('.mbar'), card = document.querySelector('.qcard');
  if (bar && card && 'IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (en) {
      var r = en[0];
      // hide while any part of the card is inside the viewport above the bar (~70px tall)
      document.body.classList.toggle('mbar-off', r.isIntersecting && r.boundingClientRect.bottom > 0);
    }, { rootMargin: '0px 0px -72px 0px', threshold: 0 });
    bio.observe(card);
  }
  }
})();

/* materials: one-line scroller with arrows + mouse drag (t362) */
(function () {
  var rail = document.querySelector('.mat-rail'); if (!rail) return;
  var track = rail.querySelector('.mat-grid'), prev = rail.querySelector('.mat-arrow--prev'), next = rail.querySelector('.mat-arrow--next');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step() {
    var t = track.querySelector('.mat');
    return t ? t.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0) : track.clientWidth * 0.8;
  }
  function update() {
    var max = track.scrollWidth - track.clientWidth, x = track.scrollLeft;
    rail.classList.toggle('is-static', max <= 2);
    prev.disabled = x <= 2; next.disabled = x >= max - 2;
  }
  function go(dir) {
    var s = step(), n = Math.max(1, Math.floor(track.clientWidth / s) - 1);
    track.scrollBy({ left: dir * s * n, behavior: reduce ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
  // mouse drag (touch already swipes natively)
  var down = false, sx = 0, sl = 0;
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add('is-drag');
    try { track.setPointerCapture(e.pointerId); } catch (_) {}
  });
  track.addEventListener('pointermove', function (e) { if (down) track.scrollLeft = sl - (e.clientX - sx); });
  function end() { if (!down) return; down = false; track.classList.remove('is-drag'); }
  track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end); track.addEventListener('lostpointercapture', end);
})();
