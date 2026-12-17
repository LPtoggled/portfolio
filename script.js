(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme toggle */
  var themeBtn = document.getElementById('theme');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function labelTheme() {
    themeBtn.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  labelTheme();
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncMeta() { themeMeta.setAttribute('content', currentTheme() === 'dark' ? '#0F1216' : '#E6E9ED'); }
  syncMeta();
  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    function apply() {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      labelTheme();
      syncMeta();
    }
    if (reduce) { apply(); return; }
    if (document.startViewTransition) {
      // Grow the new theme out of the toggle as a circle
      var r = themeBtn.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
      root.style.setProperty('--tx', cx + 'px');
      root.style.setProperty('--ty', cy + 'px');
      root.style.setProperty('--tr', radius + 'px');
      document.startViewTransition(apply);
    } else {
      root.classList.add('theme-fade');
      apply();
      setTimeout(function () { root.classList.remove('theme-fade'); }, 500);
    }
  });

  /* Header border once scrolled */
  var top = document.querySelector('.top');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Autonomous path in the left margin: the robot follows your scroll position */
  var auto = document.querySelector('.auto');
  var autoPath = document.getElementById('auto-path');
  var autoDone = document.getElementById('auto-done');
  var autoBot = document.getElementById('auto-bot');
  var stopLinks = Array.prototype.slice.call(document.querySelectorAll('.auto-stops a'));
  var autoLen = autoPath.getTotalLength();
  autoDone.style.strokeDasharray = autoLen;
  var stops = [];

  function scrollMax() { return Math.max(1, document.documentElement.scrollHeight - innerHeight); }
  function layoutStops() {
    if (!auto.offsetParent && getComputedStyle(auto).display === 'none') return;
    var max = scrollMax(), h = auto.clientHeight;
    stops = stopLinks.map(function (a) {
      var el = a.dataset.stop === 'top' ? null : document.getElementById(a.dataset.stop);
      var f = el ? Math.min(1, (el.getBoundingClientRect().top + scrollY - 80) / max) : 0;
      var p = autoPath.getPointAtLength(f * autoLen);
      var li = a.parentNode;
      li.style.top = (p.y / 600 * h) + 'px';
      li.style.left = (p.x - 7) + 'px';
      return { a: a, f: f };
    });
    updateAuto();
  }
  function updateAuto() {
    if (!stops.length) return;
    var f = Math.min(1, scrollY / scrollMax());
    var s = f * autoLen, h = auto.clientHeight, k = h / 600;
    var p = autoPath.getPointAtLength(s);
    var a = autoPath.getPointAtLength(Math.max(0, s - 2));
    var b = autoPath.getPointAtLength(Math.min(autoLen, s + 2));
    var ang = Math.atan2(b.x - a.x, -((b.y - a.y) * k)) * 180 / Math.PI;
    autoBot.style.transform = 'translate(' + p.x + 'px,' + (p.y * k) + 'px) rotate(' + ang + 'deg)';
    autoDone.style.strokeDashoffset = autoLen - s;
    var current = 0;
    stops.forEach(function (st, i) { if (f + 0.002 >= st.f) current = i; });
    stops.forEach(function (st, i) {
      st.a.classList.toggle('passed', i <= current);
      st.a.classList.toggle('on', i === current);
    });
  }
  window.addEventListener('scroll', updateAuto, { passive: true });
  window.addEventListener('resize', layoutStops);
  window.addEventListener('load', layoutStops);
  layoutStops();

  /* Scoreboard numbers count up the first time they come into view */
  var counters = document.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    counters.forEach(function (el) { el.textContent = '0'; });
    var io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      var t0 = null;
      function tick(t) {
        if (t0 === null) t0 = t;
        var u = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - u, 4);
        counters.forEach(function (el) { el.textContent = Math.round(+el.dataset.count * e); });
        if (u < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(document.querySelector('.board'));
  }

  /* Copy email */
  var copy = document.getElementById('copy');
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText(copy.dataset.email).then(function () {
      var t = copy.querySelector('.copy-t');
      t.textContent = 'Copied';
      copy.setAttribute('data-done', '');
      setTimeout(function () { t.textContent = 'Copy email'; copy.removeAttribute('data-done'); }, 2000);
    }, function () { location.href = 'mailto:' + copy.dataset.email; });
  });

  /* Local time in Waterloo */
  var clock = document.getElementById('clock');
  var fmt = new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' });
  function tickClock() { clock.textContent = fmt.format(new Date()); }
  tickClock();
  setInterval(tickClock, 30000);

  /* Robot version switcher */
  var versions = {
    v1: { src: 'image/ftc-v1.webp', alt: "FTC 19498's DECODE robot, version 1", w: 1600, h: 900 },
    v2: { src: 'image/ftc-v2.webp', alt: "FTC 19498's DECODE competition robot, version 2", w: 1600, h: 878 }
  };
  var ftcImg = document.getElementById('ftc-img');
  document.querySelectorAll('.versions button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = versions[btn.dataset.v];
      if (btn.parentNode.dataset.v === btn.dataset.v) return;
      btn.parentNode.dataset.v = btn.dataset.v;
      function swap() { ftcImg.src = v.src; ftcImg.alt = v.alt; ftcImg.width = v.w; ftcImg.height = v.h; ftcImg.classList.remove('swap'); }
      if (reduce) swap();
      else { ftcImg.classList.add('swap'); setTimeout(swap, 220); }
      document.querySelectorAll('.versions button').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });
  new Image().src = versions.v1.src;

  /* Build log dialog */
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    var dlg = document.getElementById(btn.dataset.open);
    btn.addEventListener('click', function () { dlg.showModal(); });
    function shut() {
      if (reduce) { dlg.close(); return; }
      dlg.classList.add('closing');
      setTimeout(function () { dlg.classList.remove('closing'); dlg.close(); }, 190);
    }
    dlg.addEventListener('click', function (e) { if (e.target === dlg) shut(); });
    dlg.querySelector('[data-close]').addEventListener('click', shut);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
  });

  /* Field: drive the robot along a smooth path to wherever you click */
  var svg = document.getElementById('field');
  var robot = document.getElementById('robot');
  var trail = document.getElementById('trail');
  var target = document.getElementById('target');
  var rx = document.getElementById('rx'), ry = document.getElementById('ry'), rh = document.getElementById('rh');

  var IN_PER_UNIT = 144 / 600; // 12 ft field drawn 600 units wide
  var pose = { x: 90, y: 510, h: 0 }; // h in degrees, 0 = facing the far wall
  var anim = null;

  function render() {
    robot.setAttribute('transform', 'translate(' + pose.x.toFixed(1) + ' ' + pose.y.toFixed(1) + ') rotate(' + pose.h.toFixed(1) + ')');
    rx.textContent = ((pose.x - 300) * IN_PER_UNIT).toFixed(1) + ' in';
    ry.textContent = ((300 - pose.y) * IN_PER_UNIT).toFixed(1) + ' in';
    var deg = ((pose.h % 360) + 360) % 360;
    rh.textContent = Math.round(deg) + '°';
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function driveTo(tx, ty, done) {
    if (anim) cancelAnimationFrame(anim);
    tx = Math.max(40, Math.min(560, tx));
    ty = Math.max(40, Math.min(560, ty));
    var dx = tx - pose.x, dy = ty - pose.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 4) { if (done) done(); return; }

    var hr = pose.h * Math.PI / 180;
    var k = Math.min(dist * 0.3, 90);
    var c1x = pose.x + Math.sin(hr) * k, c1y = pose.y - Math.cos(hr) * k;
    var c2x = tx - dx / dist * dist * 0.25, c2y = ty - dy / dist * dist * 0.25;
    trail.setAttribute('d', 'M' + pose.x + ' ' + pose.y + ' C' + c1x + ' ' + c1y + ' ' + c2x + ' ' + c2y + ' ' + tx + ' ' + ty);
    target.setAttribute('cx', tx); target.setAttribute('cy', ty);

    var len = trail.getTotalLength();
    trail.style.strokeDasharray = len;

    function headingAt(s) {
      var a = trail.getPointAtLength(Math.max(0, s - 1));
      var b = trail.getPointAtLength(Math.min(len, s + 1));
      return Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI;
    }
    function place(s) {
      var p = trail.getPointAtLength(s);
      var h = headingAt(s);
      // keep heading continuous so the readout never jumps by 360
      while (h - pose.h > 180) h -= 360;
      while (h - pose.h < -180) h += 360;
      pose.x = p.x; pose.y = p.y; pose.h = h;
      trail.style.strokeDashoffset = len - s;
      render();
    }

    if (reduce) { place(len); if (done) done(); return; }

    var duration = Math.min(1700, 500 + dist * 2.2);
    var start = null;
    function step(t) {
      if (start === null) start = t;
      var u = Math.min(1, (t - start) / duration);
      place(ease(u) * len);
      if (u < 1) anim = requestAnimationFrame(step);
      else { anim = null; if (done) done(); }
    }
    anim = requestAnimationFrame(step);
  }

  svg.addEventListener('click', function (e) {
    var pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    svg.focus({ preventScroll: true });
    driveTo(p.x, p.y);
  });

  /* Teleop: focus the field and drive with WASD or the arrow keys */
  var keys = {}, teleop = null, trace = [];
  var KEYMAP = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' };
  function drive() {
    var v = (keys.f ? 4 : 0) - (keys.b ? 3 : 0);
    var w = (keys.r ? 3.5 : 0) - (keys.l ? 3.5 : 0);
    if (!v && !w) { teleop = null; return; }
    pose.h += w;
    var hr = pose.h * Math.PI / 180;
    pose.x = Math.max(30, Math.min(570, pose.x + Math.sin(hr) * v));
    pose.y = Math.max(30, Math.min(570, pose.y - Math.cos(hr) * v));
    trace.push(pose.x.toFixed(1) + ' ' + pose.y.toFixed(1));
    if (trace.length > 240) trace.shift();
    trail.setAttribute('d', 'M' + trace.join(' L'));
    render();
    teleop = requestAnimationFrame(drive);
  }
  svg.addEventListener('keydown', function (e) {
    var k = KEYMAP[e.key.toLowerCase()];
    if (!k) return;
    e.preventDefault();
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    if (!teleop) {
      trail.style.strokeDasharray = 'none';
      trail.style.strokeDashoffset = 0;
      target.setAttribute('cx', -50);
      trace = [pose.x.toFixed(1) + ' ' + pose.y.toFixed(1)];
    }
    keys[k] = true;
    if (!teleop) teleop = requestAnimationFrame(drive);
  });
  svg.addEventListener('keyup', function (e) {
    var k = KEYMAP[e.key.toLowerCase()];
    if (k) keys[k] = false;
  });
  svg.addEventListener('blur', function () { keys = {}; });

  render();
  // Opening autonomous: drive out, then line up on the blue goal
  setTimeout(function () {
    driveTo(330, 330, function () {
      setTimeout(function () { driveTo(160, 190); }, reduce ? 0 : 350);
    });
  }, reduce ? 0 : 500);
})();
