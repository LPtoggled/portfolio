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
  function syncMeta() { themeMeta.setAttribute('content', currentTheme() === 'dark' ? '#191a19' : '#f8f7f2'); }
  syncMeta();
  themeBtn.addEventListener('click', function () {
    if (root.classList.contains('vt-theme')) return;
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
      root.classList.add('vt-theme');
      var vt = document.startViewTransition(apply);
      function clear() { root.classList.remove('vt-theme'); }
      vt.finished.then(clear, clear);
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
  var autoSvg = document.querySelector('.auto-svg');
  // The path is drawn 60 units wide; the compact layout squeezes it horizontally
  function autoKx() { return (autoSvg.clientWidth || 60) / 60; }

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
      li.style.left = (p.x * autoKx() - 7) + 'px';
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
    var kx = autoKx();
    var ang = Math.atan2((b.x - a.x) * kx, -((b.y - a.y) * k)) * 180 / Math.PI;
    autoBot.style.transform = 'translate(' + (p.x * kx) + 'px,' + (p.y * k) + 'px) rotate(' + ang + 'deg)';
    autoDone.style.strokeDashoffset = autoLen - s;
    var current = 0;
    stops.forEach(function (st, i) { if (f + 0.002 >= st.f) current = i; });
    stops.forEach(function (st, i) {
      st.a.classList.toggle('passed', i <= current);
      st.a.classList.toggle('on', i === current);
    });
  }
  var autoQueued = false;
  window.addEventListener('scroll', function () {
    if (autoQueued) return;
    autoQueued = true;
    requestAnimationFrame(function () { autoQueued = false; updateAuto(); });
  }, { passive: true });
  window.addEventListener('resize', layoutStops);
  window.addEventListener('load', layoutStops);
  // Lazy images change the page height after load, which moves the section stops
  if ('ResizeObserver' in window) {
    var layoutQueued = false;
    new ResizeObserver(function () {
      if (layoutQueued) return;
      layoutQueued = true;
      requestAnimationFrame(function () { layoutQueued = false; layoutStops(); });
    }).observe(document.body);
  }
  layoutStops();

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

  var IN_PER_UNIT = 144 / 660;
  var home = { x: 333, y: 349, h: 225 };
  var pose = Object.assign({}, home);
  var bearing = document.getElementById('bearing');
  function driving() { svg.classList.add('driving'); }
  var anim = null;

  function render() {
    robot.setAttribute('transform', 'translate(' + pose.x + ' ' + pose.y + ')');
    bearing.setAttribute('transform', 'rotate(' + pose.h + ')');
    rx.textContent = ((pose.x - home.x) * IN_PER_UNIT).toFixed(1) + ' in';
    ry.textContent = ((home.y - pose.y) * IN_PER_UNIT).toFixed(1) + ' in';
    var deg = ((pose.h % 360) + 360) % 360;
    rh.textContent = Math.round(deg) % 360 + '°';
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function driveTo(tx, ty, done) {
    driving();
    if (anim) cancelAnimationFrame(anim);
    tx = Math.max(75, Math.min(580, tx));
    ty = Math.max(96, Math.min(462, ty));
    var dx = tx - pose.x, dy = ty - pose.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 4) { anim = null; if (done) done(); return; }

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
    if (teleop) cancelAnimationFrame(teleop);
    teleop = null;
    keys = {};
    driveTo(p.x, p.y);
  });

  /* Teleop: focus the field and drive with WASD or the arrow keys */
  var keys = {}, teleop = null, trace = [], joy = { v: 0, w: 0 };
  var KEYMAP = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' };
  var previous;
  function drive(now) {
    var dt = previous ? Math.min(2, (now - previous) * .06) : 1;
    previous = now;
    var v = (keys.f ? 4 : 0) - (keys.b ? 3 : 0) + joy.v * 4;
    var w = (keys.r ? 3.5 : 0) - (keys.l ? 3.5 : 0) + joy.w * 3.5;
    if (!v && !w) { teleop = null; return; }
    pose.h += w * dt;
    v *= dt;
    var hr = pose.h * Math.PI / 180;
    pose.x = Math.max(75, Math.min(580, pose.x + Math.sin(hr) * v));
    pose.y = Math.max(96, Math.min(462, pose.y - Math.cos(hr) * v));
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
    keys[k] = true;
    startTeleop();
  });
  function startTeleop() {
    driving();
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    if (teleop) return;
    previous = 0;
    trail.style.strokeDasharray = 'none';
    trail.style.strokeDashoffset = 0;
    target.setAttribute('cx', -50);
    trace = [pose.x.toFixed(1) + ' ' + pose.y.toFixed(1)];
    teleop = requestAnimationFrame(drive);
  }

  /* Touch joystick: push up to drive forward, sideways to turn */
  var joyEl = document.getElementById('joy');
  var knob = joyEl.querySelector('.joy-knob');
  var joyId = null, R = 34;
  function joyMove(e) {
    var r = joyEl.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    joy.v = -dy / R;
    joy.w = dx / R;
    if (Math.abs(joy.v) < 0.12) joy.v = 0;
    if (Math.abs(joy.w) < 0.12) joy.w = 0;
    if (joy.v || joy.w) startTeleop();
  }
  joyEl.addEventListener('pointerdown', function (e) {
    if (joyId !== null) return;
    joyId = e.pointerId;
    joyEl.setPointerCapture(joyId);
    joyEl.classList.add('active');
    joyMove(e);
  });
  joyEl.addEventListener('pointermove', function (e) { if (e.pointerId === joyId) joyMove(e); });
  function joyEnd(e) {
    if (e.pointerId !== joyId) return;
    joyId = null;
    joy.v = joy.w = 0;
    joyEl.classList.remove('active');
    knob.style.transform = '';
  }
  joyEl.addEventListener('lostpointercapture', joyEnd);
  joyEl.addEventListener('pointerup', joyEnd);
  joyEl.addEventListener('pointercancel', joyEnd);
  svg.addEventListener('keyup', function (e) {
    var k = KEYMAP[e.key.toLowerCase()];
    if (k) keys[k] = false;
  });
  svg.addEventListener('blur', function () { keys = {}; });

  render();
  document.querySelector('.reset').addEventListener('click', function () {
    cancelAnimationFrame(anim);
    cancelAnimationFrame(teleop);
    anim = teleop = null;
    keys = {};
    if (joyId !== null) joyEnd({pointerId: joyId});
    pose = Object.assign({}, home);
    svg.classList.remove('driving');
    trail.setAttribute('d', '');
    target.setAttribute('cx', -50);
    render();
  });
  window.addEventListener('blur', function () {
    keys = {};
    if (joyId !== null) joyEnd({pointerId: joyId});
  });

  /* ---------- Project pages that grow out of their cards ---------- */
  function icon(name) { return '<svg class="ic" width="18" height="18" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  var detail = document.getElementById('detail');
  var dImg = detail.querySelector('.detail-img');
  var dBody = detail.querySelector('.detail-body');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project, .builds > li:not(.earlier)'));
  var openCard = null, busy = false;

  function cardTitle(card) {
    var h = card.querySelector('h3').cloneNode(true);
    h.querySelectorAll('.tag').forEach(function (t) { t.remove(); });
    return h.textContent.trim();
  }

  cards.forEach(function (card, i) {
    var title = cardTitle(card);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more';
    btn.innerHTML = icon('expand') + '<span>Details</span>';
    btn.setAttribute('aria-label', 'Details for ' + title);
    btn.addEventListener('click', function () { openDetail(i); });
    var host = card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));
    (host.querySelector('.links') || host).appendChild(btn);
    var img = card.querySelector('img');
    if (img) {
      img.classList.add('zoomable');
      img.addEventListener('click', function () { openDetail(i); });
    }
  });

  function fill(card) {
    dBody.innerHTML = '';
    var src = card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));
    Array.prototype.forEach.call(src.children, function (el) {
      if (el.matches('img, .more, .browser')) return;
      var copyEl = el.cloneNode(true);
      if (el.tagName === 'H3') {
        copyEl = document.createElement('h2');
        copyEl.id = 'detail-title';
        copyEl.innerHTML = el.innerHTML;
      }
      copyEl.querySelectorAll('.more').forEach(function (btn) { btn.remove(); });
      dBody.appendChild(copyEl);
    });
  }

  // The card's photo morphs into the panel with a View Transition, which the browser
  // draws above everything, so nothing clips or stretches mid-flight.
  function morph(update, after, fallback) {
    if (reduce || !document.startViewTransition) {
      update();
      if (!reduce && fallback) fallback();
      if (after) after();
      return;
    }
    busy = true;
    root.classList.add('vt-detail');
    var ended = false;
    function finish() {
      if (ended) return;
      ended = true;
      clearTimeout(cap);
      root.classList.remove('vt-detail');
      busy = false;
      if (after) after();
      if (closeQueued) { closeQueued = false; closeDetail(); }
    }
    var cap = setTimeout(finish, 1500);
    var vt = document.startViewTransition(update);
    vt.finished.then(finish, finish);
  }

  var closeQueued = false;
  function openDetail(i) {
    if (busy || detail.open) return;
    var card = cards[i], img = card.querySelector('img');
    openCard = card;
    fill(card);
    detail.classList.toggle('no-img', !img);
    if (img) {
      dImg.src = img.currentSrc || img.src;
      dImg.alt = img.alt || cardTitle(card);
      dImg.style.aspectRatio = img.naturalWidth && img.naturalHeight ? img.naturalWidth + ' / ' + img.naturalHeight : '16 / 9';
      dImg.classList.toggle('contain', img.classList.contains('contain'));
      img.style.viewTransitionName = 'proj-img';
    }
    morph(function () {
      if (img) {
        img.style.viewTransitionName = '';
        img.style.visibility = 'hidden';
        dImg.style.viewTransitionName = 'proj-img';
      }
      detail.style.viewTransitionName = 'proj-panel';
      detail.showModal();
      detail.scrollTop = 0;
      root.classList.add('modal-open');
    }, function () {
      dImg.style.viewTransitionName = '';
      detail.style.viewTransitionName = '';
    }, function () {
      detail.animate([{ opacity: 0, transform: 'translateY(24px) scale(0.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' });
    });
  }

  function closeDetail() {
    if (!detail.open) return;
    if (busy) { closeQueued = true; return; }
    var img = openCard && openCard.querySelector('img');
    function shut() {
      dImg.style.viewTransitionName = '';
      detail.style.viewTransitionName = '';
      detail.close();
      root.classList.remove('modal-open');
      if (img) {
        img.style.visibility = '';
        img.style.viewTransitionName = 'proj-img';
      }
    }
    if (!reduce && !document.startViewTransition) {
      // Fallback: shrink and fade, then close
      busy = true;
      var an = detail.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px) scale(0.98)' }],
        { duration: 200, easing: 'ease-in', fill: 'forwards' });
      detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, pseudoElement: '::backdrop', fill: 'forwards' });
      setTimeout(function () {
        shut();
        if (img) img.style.viewTransitionName = '';
        detail.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
        an.cancel();
        busy = false;
      }, 210);
      return;
    }
    if (img) dImg.style.viewTransitionName = 'proj-img';
    detail.style.viewTransitionName = 'proj-panel';
    morph(shut, function () { if (img) img.style.viewTransitionName = ''; });
  }
  detail.querySelector('[data-detail-close]').addEventListener('click', closeDetail);
  detail.addEventListener('click', function (e) { if (e.target === detail) closeDetail(); });
  detail.addEventListener('cancel', function (e) { e.preventDefault(); closeDetail(); });

  /* ---------- Command menu (Ctrl+K, Cmd+K or /) ---------- */
  var cmdk = document.getElementById('cmdk');
  var cInput = document.getElementById('cmdk-input');
  var cList = document.getElementById('cmdk-list');
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelector('.cmdk-key').textContent = isMac ? '⌘K' : 'Ctrl K';

  function go(id) { return function () { document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }; }
  function visit(url) { return function () { window.open(url, '_blank', 'noopener'); }; }
  var commands = [
    { g: 'Sections', icon: 'hash', label: 'FTC DECODE', run: go('match'), k: 'FTC 323' },
    { g: 'Sections', icon: 'hash', label: 'Selected work', run: go('work'), k: 'projects' },
    { g: 'Sections', icon: 'hash', label: 'About', run: go('about'), k: 'toolbox record skills' },
    { g: 'Sections', icon: 'hash', label: 'Contact', run: go('contact'), k: 'email socials' },
    { g: 'Projects', icon: 'book', label: 'FTC DECODE robot build log', run: function () { document.getElementById('log-ftc').showModal(); }, k: 'robot first tech challenge' }
  ];
  cards.forEach(function (card, i) {
    commands.push({ g: 'Projects', icon: 'expand', label: cardTitle(card), k: card.textContent,
      run: function () {
        card.scrollIntoView({ block: 'center', behavior: 'instant' });
        requestAnimationFrame(function () { openDetail(i); });
      } });
  });
  commands.push(
    { g: 'Actions', icon: 'copy', label: 'Copy email address', run: function () { copy.click(); }, k: 'mail contact' },
    { g: 'Actions', icon: 'mail', label: 'Write me an email', run: function () { location.href = 'mailto:' + copy.dataset.email; }, k: 'contact' },
    { g: 'Actions', icon: 'moon', label: function () { return currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; }, run: function () { themeBtn.click(); }, k: 'theme dark light' },
    { g: 'Links', icon: 'play', label: 'Watch the record match', run: visit('https://www.youtube.com/watch?v=2yqwUCPhk14'), k: 'youtube video' },
    { g: 'Links', icon: 'github', label: 'GitHub', run: visit('https://github.com/lptoggled'), k: 'code' },
    { g: 'Links', icon: 'github', label: 'Robot code on GitHub', run: visit('https://github.com/LPtoggled/FTC-19498-DECODE'), k: 'ftc java' },
    { g: 'Links', icon: 'linkedin', label: 'LinkedIn', run: visit('https://www.linkedin.com/in/jerry-wong-251589347/'), k: 'resume' },
    { g: 'Links', icon: 'out', label: 'Open WeekFare', run: visit('https://weekfare.vercel.app/'), k: 'meal planner app' },
    { g: 'Links', icon: 'out', label: 'Explore Saitu competition map', run: visit('https://math-path-saitu-live.netlify.app/#map'), k: 'math path competitions universities' },
    { g: 'Links', icon: 'pad', label: 'ARISE simulator on itch.io', run: visit('https://iabai.itch.io/arise-sim'), k: 'fll lego unity' },
    { g: 'Links', icon: 'pad', label: 'itch.io games', run: visit('https://lptoggled.itch.io/'), k: 'unity game jam' },
    { g: 'Links', icon: 'twitter', label: 'X (Twitter)', run: visit('https://x.com/j444wong'), k: 'social j444wong twitter' }
  );

  var shown = [], active = 0;
  function labelOf(c) { return typeof c.label === 'function' ? c.label() : c.label; }
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function score(c, q) {
    if (!q) return 1;
    var label = labelOf(c).toLowerCase(), hay = (label + ' ' + c.g + ' ' + (c.k || '')).toLowerCase();
    if (label.indexOf(q) === 0) return 4;
    if (label.indexOf(q) > -1) return 3;
    if (q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; })) return 2;
    var j = 0;
    for (var n = 0; n < label.length && j < q.length; n++) if (label[n] === q[j]) j++;
    return j === q.length ? 1 : 0;
  }
  function renderList() {
    var q = cInput.value.trim().toLowerCase();
    shown = commands.map(function (c, i) { return { c: c, s: score(c, q), i: i }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return q ? b.s - a.s || a.i - b.i : a.i - b.i; })
      .map(function (x) { return x.c; });
    var html = '', last = null;
    shown.forEach(function (c, i) {
      if (!q && c.g !== last) { html += '<li class="cmdk-group" role="presentation">' + c.g + '</li>'; last = c.g; }
      html += '<li class="cmdk-item" role="option" id="cmdk-' + i + '" data-i="' + i + '">' + icon(c.icon) +
        '<span>' + esc(labelOf(c)) + '</span>' + (q ? '<small>' + c.g + '</small>' : '') + '</li>';
    });
    if (!shown.length) html = '<li class="cmdk-empty" role="presentation">Nothing matches “' + esc(q) + '”. Try a project name, “email” or “theme”.</li>';
    cList.innerHTML = html;
    setActive(0);
  }
  function setActive(i) {
    if (!shown.length) { cInput.removeAttribute('aria-activedescendant'); return; }
    active = (i + shown.length) % shown.length;
    cList.querySelectorAll('.cmdk-item').forEach(function (el) {
      var on = +el.dataset.i === active;
      el.classList.toggle('on', on);
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) el.scrollIntoView({ block: 'nearest' });
    });
    cInput.setAttribute('aria-activedescendant', 'cmdk-' + active);
  }
  function runCmd(i) {
    var c = shown[i];
    if (!c) return;
    cmdk.close();
    root.classList.remove('modal-open');
    c.run();
  }
  function openCmdk() {
    if (cmdk.open) return;
    if (busy) return;
    var log = document.getElementById('log-ftc');
    if (log.open) log.close();
    if (detail.open) {
      detail.close();
      if (openCard && openCard.querySelector('img')) openCard.querySelector('img').style.visibility = '';
    }
    cInput.value = '';
    renderList();
    cmdk.showModal();
    root.classList.add('modal-open');
    cInput.focus();
  }
  function closeCmdk() {
    if (!cmdk.open) return;
    function done() { cmdk.classList.remove('closing'); cmdk.close(); root.classList.remove('modal-open'); }
    if (reduce) { done(); return; }
    cmdk.classList.add('closing');
    setTimeout(done, 150);
  }
  cInput.addEventListener('input', renderList);
  cInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmd(active); }
  });
  cList.addEventListener('mousemove', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li && +li.dataset.i !== active) setActive(+li.dataset.i);
  });
  cList.addEventListener('click', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li) runCmd(+li.dataset.i);
  });
  cmdk.addEventListener('click', function (e) { if (e.target === cmdk) closeCmdk(); });
  cmdk.addEventListener('cancel', function (e) { e.preventDefault(); closeCmdk(); });
  document.getElementById('cmdk-open').addEventListener('click', openCmdk);
  document.addEventListener('keydown', function (e) {
    var el = document.activeElement;
    var typing = el && (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (cmdk.open) closeCmdk(); else openCmdk();
    } else if (e.key === '/' && !typing && !cmdk.open) {
      e.preventDefault();
      openCmdk();
    }
  });
})();
