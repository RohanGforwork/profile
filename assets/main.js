/* Rohan G — personal site
   Three small things: a drifting point field behind the hero, scroll reveals,
   and a top bar that knows where you are. No dependencies. */
(function () {
  'use strict';

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── top bar: border appears once you leave the top, nav marks the section ── */
  var bar = document.getElementById('bar');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      if (bar) bar.classList.toggle('is-stuck', window.scrollY > 8);

      var line = window.scrollY + window.innerHeight * 0.34;
      var current = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= line) current = i;
      }
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === current); });

      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Safety net: if the letter animation is throttled or never runs, show the name anyway.
     A hero that depends on an animation to be legible is a hero that can fail silently. */
  var name = document.querySelector('.name');
  if (name) setTimeout(function () { name.classList.add('is-shown'); }, 2000);

  /* ── scroll reveal ── */
  var hidden = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || calm.matches) {
    Array.prototype.forEach.call(hidden, function (el) { el.classList.add('is-in'); });
  } else {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        seen.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(hidden, function (el) {
      /* stagger siblings so a grid of cards arrives in sequence, not all at once */
      var kin = el.parentNode ? el.parentNode.querySelectorAll(':scope > .reveal') : [];
      var i = Array.prototype.indexOf.call(kin, el);
      if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
      seen.observe(el);
    });
  }

  /* ── the point field ──
     Points drift, near ones join up, and the pointer pushes them around.
     Cheap on purpose: ~60 points, capped at 2x pixel ratio, paused off-screen. */
  var cv = document.getElementById('field');
  if (!cv || calm.matches || !cv.getContext) return;

  var ctx = cv.getContext('2d');
  var pts = [];
  var w = 0, h = 0, dpr = 1;
  var pointer = { x: -9999, y: -9999 };
  var running = false;
  var raf = null;

  function size() {
    var box = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(box.width, 1);
    h = Math.max(box.height, 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var want = Math.max(28, Math.min(64, Math.round((w * h) / 17000)));
    pts = [];
    for (var i = 0; i < want; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.5 + 0.7
      });
    }
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    var reach = Math.min(170, Math.max(110, w * 0.12));

    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];

      var dx = p.x - pointer.x, dy = p.y - pointer.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < 19000 && d2 > 0.01) {
        var push = (19000 - d2) / 19000 * 0.55;
        var d = Math.sqrt(d2);
        p.vx += (dx / d) * push * 0.1;
        p.vy += (dy / d) * push * 0.1;
      }

      p.vx *= 0.995; p.vy *= 0.995;
      p.x += p.vx; p.y += p.vy;

      if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;

      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j];
        var lx = p.x - q.x, ly = p.y - q.y;
        var dist = Math.sqrt(lx * lx + ly * ly);
        if (dist > reach) continue;
        ctx.strokeStyle = 'rgba(212,255,63,' + (0.17 * (1 - dist / reach)).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(212,255,63,.5)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (running) raf = requestAnimationFrame(frame);
  }

  function start() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

  size();
  start();

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(size, 160);
  });

  window.addEventListener('pointermove', function (e) {
    var box = cv.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  }, { passive: true });

  window.addEventListener('pointerleave', function () { pointer.x = pointer.y = -9999; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0 }).observe(cv);
  }

  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });
})();
