(function () {
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('scrolled', document.body.classList.contains('doc') || window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }

  var nums = document.querySelectorAll('.num[data-count]');
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { count(en.target); io2.unobserve(en.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io2.observe(n); });
  } else { nums.forEach(count); }

  // home page project rail: arrow buttons scroll by one card
  document.querySelectorAll('.rail-wrap').forEach(function (w) {
    var rail = w.querySelector('.rail'), prev = w.querySelector('.rail-prev'), next = w.querySelector('.rail-next');
    var dots = w.parentNode.querySelector('.rail-dots');
    function gap() { return parseFloat(getComputedStyle(rail).columnGap) || 0; }
    function step() { return rail.clientWidth + gap(); }
    function pages() { return Math.max(1, Math.round((rail.scrollWidth + gap()) / step())); }
    function buildDots() {
      if (!dots) return; dots.innerHTML = '';
      for (var k = 0; k < pages(); k++) (function (k) {
        var b = document.createElement('button'); b.type = 'button';
        b.addEventListener('click', function () { rail.scrollTo({ left: k * step(), behavior: 'smooth' }); });
        dots.appendChild(b);
      })(k);
    }
    function upd() {
      prev.disabled = rail.scrollLeft < 5;
      next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 5;
      if (dots) { var cur = Math.round(rail.scrollLeft / step()); [].forEach.call(dots.children, function (b, j) { b.classList.toggle('on', j === cur); }); }
    }
    window.addEventListener('resize', function () { buildDots(); upd(); }); buildDots();
    prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  });

  // project slideshows: autoplay, arrows, thumbnails, swipe, keyboard
  document.querySelectorAll('.slider').forEach(function (sl) {
    var track = sl.querySelector('.sl-track'), slides = sl.querySelectorAll('.slide');
    var thumbs = sl.querySelectorAll('.sl-thumbs button'), bar = sl.querySelector('.sl-bar i');
    var play = sl.querySelector('.sl-play'), n = slides.length, i = 0, DELAY = 5000;
    var playing = !reduce && n > 1, hover = false, timer = null, t0 = 0, raf = null;
    function go(k) {
      i = (k + n) % n;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      thumbs.forEach(function (b, j) { b.classList.toggle('on', j === i); });
      var tb = thumbs[i];
      if (tb) { var box = tb.parentNode; box.scrollLeft = tb.offsetLeft - box.clientWidth / 2 + tb.clientWidth / 2; }
      restart();
    }
    function tick(ts) {
      if (!playing || hover || document.hidden) { t0 = ts; bar.style.width = '0'; }
      else {
        if (!t0) t0 = ts;
        var p = (ts - t0) / DELAY; bar.style.width = Math.min(p, 1) * 100 + '%';
        if (p >= 1) { go(i + 1); return; }
      }
      raf = requestAnimationFrame(tick);
    }
    function restart() { cancelAnimationFrame(raf); t0 = 0; bar.style.width = '0'; raf = requestAnimationFrame(tick); }
    function setPlay(on) { playing = on && n > 1; play.textContent = playing ? '❚❚' : '▶'; play.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow'); restart(); }
    sl.querySelector('.sl-prev').addEventListener('click', function () { go(i - 1); });
    sl.querySelector('.sl-next').addEventListener('click', function () { go(i + 1); });
    play.addEventListener('click', function () { setPlay(!playing); });
    thumbs.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });
    sl.addEventListener('mouseenter', function () { hover = true; });
    sl.addEventListener('mouseleave', function () { hover = false; });
    sl.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { go(i - 1); ev.preventDefault(); }
      if (ev.key === 'ArrowRight') { go(i + 1); ev.preventDefault(); }
    });
    var x0 = null;
    track.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; hover = true; }, { passive: true });
    track.addEventListener('touchend', function (ev) {
      hover = false; if (x0 === null) return;
      var dx = ev.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
    });
    if (n < 2) { sl.querySelectorAll('.sl-btn,.sl-play,.sl-bar,.sl-thumbs').forEach(function (el) { el.style.display = 'none'; }); }
    setPlay(playing); go(0);
  });
})();
