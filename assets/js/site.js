// adityalingawar.com – mobile menu and image viewer. No cookies, no tracking, no third-party code.
(function () {
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }
})();

// layout 4: hero + grid lightbox (click, arrows, Esc, swipe)
(function () {
  var gals = document.querySelectorAll('[data-gallery]');
  if (!gals.length) return;
  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML = '<span class="lb-c"></span><img alt=""><p></p>' +
    '<button type="button" class="lb-x" aria-label="Close">&#10005;</button>' +
    '<button type="button" class="lb-p" aria-label="Previous image">&#8249;</button>' +
    '<button type="button" class="lb-n" aria-label="Next image">&#8250;</button>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('p'), cnt = box.querySelector('.lb-c');
  var links = [], i = 0, back = null;
  function show(k) {
    i = (k + links.length) % links.length;
    var a = links[i]; img.src = a.getAttribute('href'); img.alt = a.dataset.cap || '';
    cap.textContent = a.dataset.cap || ''; cnt.textContent = (i + 1) + ' / ' + links.length;
  }
  function open(list, k, from) { links = list; back = from; show(k); box.classList.add('open'); document.body.style.overflow = 'hidden'; box.querySelector('.lb-x').focus(); }
  function close() { box.classList.remove('open'); document.body.style.overflow = ''; if (back) back.focus(); }
  gals.forEach(function (g) {
    var list = Array.prototype.slice.call(g.querySelectorAll('a[data-lb]'));
    list.forEach(function (a, k) { a.addEventListener('click', function (ev) { ev.preventDefault(); open(list, k, a); }); });
  });
  box.querySelector('.lb-x').addEventListener('click', close);
  box.querySelector('.lb-p').addEventListener('click', function () { show(i - 1); });
  box.querySelector('.lb-n').addEventListener('click', function () { show(i + 1); });
  box.addEventListener('click', function (ev) { if (ev.target === box) close(); });
  document.addEventListener('keydown', function (ev) {
    if (!box.classList.contains('open')) return;
    if (ev.key === 'Escape') close();
    if (ev.key === 'ArrowLeft') show(i - 1);
    if (ev.key === 'ArrowRight') show(i + 1);
  });
  var x0 = null;
  box.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (ev) {
    if (x0 === null) return; var dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
  });
})();
