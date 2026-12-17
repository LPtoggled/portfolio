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
  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    labelTheme();
  });

  /* Header border once scrolled */
  var top = document.querySelector('.top');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Robot version switcher */
  var versions = {
    v1: { src: 'image/ftc-v1.webp', alt: "FTC 19498's DECODE robot, version 1", w: 1600, h: 900 },
    v2: { src: 'image/ftc-v2.webp', alt: "FTC 19498's DECODE competition robot, version 2", w: 1600, h: 878 }
  };
  var ftcImg = document.getElementById('ftc-img');
  document.querySelectorAll('.versions button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = versions[btn.dataset.v];
      ftcImg.src = v.src; ftcImg.alt = v.alt; ftcImg.width = v.w; ftcImg.height = v.h;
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
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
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
    driveTo(p.x, p.y);
  });

  render();
  // Opening autonomous: drive out, then line up on the blue goal
  setTimeout(function () {
    driveTo(330, 330, function () {
      setTimeout(function () { driveTo(160, 190); }, reduce ? 0 : 350);
    });
  }, reduce ? 0 : 500);
})();
